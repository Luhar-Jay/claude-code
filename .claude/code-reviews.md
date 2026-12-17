
---
<!-- 2026-12-16 17:38:02 | add | demo/sample.py -->
Permission ask rule "Whenever there is folder creation involved ask for permissions" matches no known tool — check for typos.
### Review: demo/sample.py (add)
**Verdict:** ❌ Needs changes
**Summary:** This new file adds `get_user`, which looks up a user row by name in SQLite. It is open to SQL injection, crashes when no user matches and never closes its connection.

#### Findings
1. **[critical] [security] [confirmed]** `L5`: `username` is interpolated directly into the SQL string.
   - Why: `username = "' OR '1'='1"` matches every row, so the function returns a user the caller never named. A crafted `UNION SELECT` can also read data from other tables. A legitimate name such as `O'Brien` raises `sqlite3.OperationalError`.
   - Fix: Use a parameterized query:
     ```python
     conn.execute("SELECT * FROM users WHERE name = ?", (username,))
     ```

2. **[major] [correctness] [confirmed]** `L6`: `rows[0]` assumes at least one row matched.
   - Why: An unknown username gives `rows == []`, so the function raises `IndexError`.
   - Fix: Use `fetchone()`, which returns `None` when nothing matches, and have callers handle that case.

3. **[major] [reliability] [confirmed]** `L4-L6`: the connection is never closed.
   - Why: The function doesn't release the connection on success or on error, leaving cleanup to garbage collection. In a long-running process, or where a traceback keeps the frame alive, file handles can stay open. `with sqlite3.connect(...)` alone won't fix this, because it only manages the transaction.
   - Fix (also covers findings 1 and 2):
     ```python
     import sqlite3
     from contextlib import closing

     def get_user(db_path, username):
         with closing(sqlite3.connect(db_path)) as conn:
             return conn.execute(
                 "SELECT * FROM users WHERE name = ?", (username,)
             ).fetchone()  # None if not found
     ```

---
<!-- 2026-12-16 17:38:37 | change | demo/sample.py -->
### Review: demo/sample.py (change)
**Verdict:** ❌ Needs changes
**Summary:** The change adds `count_users`, whose query is correct and safe but has two minor connection-handling issues. The verdict is driven by a critical SQL injection in the unchanged `get_user`.

#### Findings
1. **[critical] [Security] [confirmed] [pre-existing]** `L5`: `username` is interpolated directly into the SQL string.
   - Why: `username = "x' OR '1'='1"` matches every row, and `get_user` returns the first user. A legitimate name such as `O'Brien` raises `sqlite3.OperationalError`.
   - Fix: `conn.execute("SELECT * FROM users WHERE name = ?", (username,))`

2. **[minor] [Correctness] [confirmed]** `L9`: `sqlite3.connect` creates a new database file if `db_path` doesn't exist.
   - Why: a mistyped path leaves a stray empty file behind, then fails with a misleading `no such table: users` instead of reporting the missing database.
   - Fix: open an existing database only, using `sqlite3.connect(f"{Path(db_path).resolve().as_uri()}?mode=ro", uri=True)` with `from pathlib import Path`.

3. **[minor] [Reliability] [confirmed]** `L9-L10`: the connection is never closed explicitly.
   - Why: closing is left to garbage collection. If an exception traceback keeps the frame alive, or the runtime doesn't use reference counting, the file handle stays open longer than intended. `L4` has the same pattern.
   - Fix: note that `with sqlite3.connect(...)` alone only manages the transaction and doesn't close the connection. Use `contextlib.closing`:
     ```python
     with closing(sqlite3.connect(db_path)) as conn:
         return conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
     ```

---
<!-- 2026-12-17 12:01:28 | change | portfolio/src/components/LinkedinIcon.tsx -->
### Review: portfolio/src/components/LinkedinIcon.tsx (change)
**Verdict:** ✅ Looks good
**Summary:** This is a small presentational SVG icon component. It uses `currentColor`, hides the icon from screen readers with `aria-hidden`, and takes a `className` override. I found no correctness, security, or accessibility problems.

#### Positives
- `aria-hidden="true"` is the right choice for a decorative icon, as long as the parent link has its own accessible label.
- `currentColor` lets the parent control the icon's color.

---
<!-- 2026-12-17 12:01:29 | change | portfolio/src/config.ts -->
### Review: portfolio/src/config.ts (change)
**Verdict:** ✅ Looks good
**Summary:** This is a static config object for a portfolio site, and it has no logic, secrets or security problems. The email is intentionally empty and documented as hiding the button. The LinkedIn URL and GitHub username are public profile data.

#### Findings
1. **[minor] [maintainability] [possible]** `L20-L41`: `featured` and `repoOverrides` are keyed by repo-name strings. Nothing ties them to each other or to real repos.
   - Why: A typo or a renamed repo fails silently. A featured repo is dropped, or an override never applies. Case matters here, for example `Swiggy` against `swiggy`.
   - Fix: Check these keys against the fetched repo list at runtime, or in dev, and warn on any that don't match. Alternatively, type the keys with `satisfies Record<string, RepoOverride>`.

2. **[minor] [maintainability] [possible]** `L18, L41`: `as Record<...>` casts bypass type checking. They would accept a wrongly shaped value without complaint.
   - Fix: Use `satisfies Record<string, string[]>` and `satisfies Record<string, { description?: string; tags?: string[] }>`. This keeps the literal key types and still checks the shape.

---
<!-- 2026-12-17 12:01:33 | change | portfolio/src/components/Contact.tsx -->
### Review: portfolio/src/components/Contact.tsx (change)
**Verdict:** ⚠️ Minor issues
**Summary:** This is a simple presentational contact section with conditional email and LinkedIn buttons. I found no correctness or security problems. The only issues are a duplicated class string and one claim in the copy.

#### Findings
1. **[minor] [maintainability] [confirmed]** `L26, L35`: The secondary button style is written out twice as a long Tailwind string. Primary is also written twice (L18, L26).
   - Why: The styles can drift apart when one copy is edited. The ternary on L26 is hard to read.
   - Fix: Define `const primary = \`${btn} bg-brand-600 text-white hover:bg-brand-700\`` and `const secondary = \`${btn} border border-slate-300 ...\`` next to `btn`. Then use `className={config.email ? secondary : primary}`.

2. **[minor] [correctness] [possible]** `L14`: The copy says "The fastest way to reach me is below — I usually reply within a day". `config.email` is currently `''`, so the Email button is hidden. Visitors only get GitHub and LinkedIn links, and neither is an obvious way to reach you quickly.
   - Why: The copy promises a reply time that the visible channels may not support.
   - Fix: Set `config.email`, or soften the copy when no email is configured.

#### Positives
- Optional buttons are guarded by config. External links use `rel="noreferrer"`, and the icons have `aria-hidden`.

---
<!-- 2026-12-17 12:01:33 | change | portfolio/src/components/Hero.tsx -->
### Review: portfolio/src/components/Hero.tsx (change)
**Verdict:** ⚠️ Minor issues
**Summary:** This is a presentational hero section with a GitHub profile fallback to `config`. The code is mostly sound. The hardcoded country and the permanent skeleton when the profile fetch fails are the issues worth fixing.

#### Findings
1. **[minor] [correctness] [confirmed]** `L27`: `, India` is hardcoded after `profile.location`.
   - Why: GitHub's `location` is free text. A value like "Mumbai, India" renders as "Mumbai, India, India". A user outside India gets the wrong country.
   - Fix: Render `{profile.location}` alone. If the country matters, put it in `config` or in the location string.

2. **[minor] [reliability] [possible]** `L60-70`: `profile === null` always renders the pulsing skeleton, with no way to tell "loading" from "failed".
   - Why: If the GitHub API fails or is rate-limited (60 requests/hour unauthenticated), the avatar shows `animate-pulse` forever and looks like a hang.
   - Fix: Have the parent pass a status, or fall back to a static avatar, such as `config.avatar` or initials, when loading has finished with no profile. The same applies to the name, which already falls back to `config`.

3. **[minor] [correctness] [possible]** `L21`, `L63`: `profile?.name ?? config.name` only falls back on `null` or `undefined`.
   - Why: An empty-string name from the API would render a blank heading and the alt text "Portrait of ".
   - Fix: Use `profile?.name || config.name`, or compute it once as `const name = profile?.name || config.name`. That also removes the duplication.

4. **[minor] [maintainability] [confirmed]** `L41` and `L50`: the same long class string is duplicated for the two secondary buttons.
   - Fix: Extract a shared constant or a small `LinkButton` component.

5. **[minor] [a11y] [possible]** `L31-54`: the links have no `focus-visible` styles. External links that open with `target="_blank"` don't tell screen-reader users that they open a new tab.
   - Fix: Add `focus-visible:ring-2` classes and a visually hidden "(opens in new tab)" text.

#### Positives
- Decorative elements use `aria-hidden`, and the `<img>` has explicit `width` and `height`, which avoids layout shift.
- The `rel="noreferrer"` on the external links is correct.

---
<!-- 2026-12-17 12:03:03 | change | portfolio/src/components/Hero.tsx -->
### Review: portfolio/src/components/Hero.tsx (change)
**Verdict:** ✅ Looks good
**Summary:** The duplicated secondary-button Tailwind classes are now one `secondaryBtn` constant. The hardcoded `, India` suffix is gone from the location line. I didn't read the rest of the file, only the diff.

#### Findings
1. **[minor] [correctness] [possible]** `L30`: Dropping the `, India` suffix changes what visitors see.
   - Why: If the GitHub `profile.location` is just "Ahmedabad", the page now shows no country. If it already contained "India", the old output duplicated it, so this change fixes that case.
   - Fix: Nothing to do if this was intentional. Otherwise, add the country in the GitHub profile itself, or in `config`, instead of hardcoding it in JSX.

#### Positives
- The constant is a complete, static class string, so Tailwind's content scanner will still pick up the classes.

---
<!-- 2026-12-17 12:03:03 | change | portfolio/src/components/Contact.tsx -->
### Review: portfolio/src/components/Contact.tsx (change)
**Verdict:** ✅ Looks good
**Summary:** The change moves the button class strings to module-level constants. It also picks the primary button and the intro text from whichever contact method is configured (email, then LinkedIn, then GitHub). The logic is consistent, and each fallback gives exactly one primary button. This matches the old behavior when an email is set.

#### Findings
1. **[minor] [maintainability] [possible]** `L13`: `main` is a string union that is only compared against `'github'` and `'linkedin'`. The `'email'` value is never read, because the email button uses `primary` unconditionally.
   - Why: There is no bug today. If the email button's condition changes later, its style won't follow `main`, so the two can drift apart.
   - Fix: Use `className={main === 'email' ? primary : secondary}` on the email anchor. Alternatively, drop `main` and compare `config.email`/`config.linkedin` directly.

---
<!-- 2026-12-17 12:03:27 | change | portfolio/src/config.ts -->
### Review: portfolio/src/config.ts (change)
**Verdict:** ✅ Looks good
**Summary:** The diff adds a `location` config field. `Hero.tsx:11` already reads it with `config.location || profile?.location`, so an empty string falls back to the GitHub profile, as the doc comment says. I found no issues.

---
<!-- 2026-12-17 12:03:27 | change | portfolio/src/components/Hero.tsx -->
### Review: portfolio/src/components/Hero.tsx (change)
**Verdict:** ✅ Looks good
**Summary:** The hero now shows `config.location` and falls back to the GitHub profile location. `config.ts` defines `location` and its doc comment describes this fallback. The types check out, and `||` correctly treats an empty string as unset.

#### Positives
- Computing `location` once removes the repeated `profile?.location` lookups, and the JSX stays simple.

---
<!-- 2026-12-17 14:24:56 | change | .env -->
### Review: .env (change)
**Verdict:** ❌ Needs changes
**Summary:** The file holds one line, a GitHub personal access token (`ghp_...`). It looks like a real secret in plaintext.

#### Findings
1. **[critical] [security] [confirmed]** `L1`: A live-format GitHub PAT is stored in plaintext.
   - Why: Anyone who can read this file, or a copy of it, can act as the token owner on GitHub. A copy could come from a backup, a zip, a paste into a chat or an agent session, or a later `git init` followed by `git add .`. The token value was also surfaced in this review's tooling output, so treat it as exposed.
   - Fix:
     - Revoke the token now at GitHub → Settings → Developer settings → Personal access tokens, then issue a new one with the minimum scopes and a short expiry.
     - Check the token's security log for unexpected use.
     - Don't keep the new token in the project directory. Use a secret manager, the macOS Keychain, or a shell profile that sits outside the project.
     - If you must use `.env`, add `.env` to `.gitignore` before running `git init`. Commit a `.env.example` containing `GITHUB_PERSONAL_ACCESS_TOKEN=` with no value.
     - Set the file's permissions to `chmod 600`.

2. **[minor] [maintainability] [possible]** `L1`: The project isn't a git repo, so there is no `.gitignore` protecting this file.
   - Why: If the directory is later turned into a repo, the token can be committed by accident.
   - Fix: Create `.gitignore` containing `.env` before the first commit.

---
<!-- 2026-12-17 15:01:30 | change | .gitignore -->
### Review: .gitignore (change)
**Verdict:** ✅ Looks good
**Summary:** The file ignores secrets (`.env*`, with `.env.example` kept), the machine-specific `.claude/settings.local.json`, build output, logs and editor/OS files. The negation patterns work as intended, and I found no correctness or security problems.

#### Findings
1. **[minor] [maintainability] [possible]** `L9-L12`: The Node-specific entries (`node_modules/`, `dist/`, `dist-ssr/`) don't match `CLAUDE.md`, which says this directory has no build system, source tree or package manifest.
   - Why: These entries do no harm, but they are unused for now.
   - Fix: Keep them if you plan to add code, or remove them until you do.

#### Positives
- The `.env.*` pattern with the `!.env.example` exception is correct, and the "never commit" comment explains why it's there.
