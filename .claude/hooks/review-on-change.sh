#!/usr/bin/env bash
# Claude Code hook: automatic code review on file change.
#
#   review-on-change.sh watch   -> SessionStart: tell FileChanged which project files to watch
#   review-on-change.sh review  -> FileChanged:  run the `code-reviewer` subagent on the changed file
#   review-on-change.sh posttool -> PostToolUse (Edit|Write|MultiEdit|NotebookEdit|Bash): review every
#                                   project file modified since the last run, so Claude's own edits
#                                   (including ones made via sed/scripts in Bash) are reviewed too
#
# Reviews are appended to .claude/code-reviews.md and announced via a macOS notification.
set -euo pipefail

MODE="${1:-}"
PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(pwd)}"
REVIEW_LOG="$PROJECT_DIR/.claude/code-reviews.md"
MAX_BYTES=200000      # skip files larger than this
MAX_WATCH=2000        # cap on watched files
DEBOUNCE_SECS=3       # wait for a burst of writes to settle
CACHE_PREFIX="${TMPDIR:-/tmp}/claude-code-review-$(printf '%s' "$PROJECT_DIR" | shasum | cut -c1-12)"

# The review runs a nested headless Claude session that loads these same hooks: do nothing there.
[[ -n "${CODE_REVIEW_HOOK_CHILD:-}" ]] && exit 0

# Directories and files that must never be watched or reviewed.
is_excluded() {
  case "$1" in
    */.git/*|*/.claude/*|*/node_modules/*|*/.venv/*|*/venv/*|*/__pycache__/*|*/dist/*|*/build/*|*/.next/*|*/target/*|*/coverage/*) return 0 ;;
    *.lock|*-lock.json|*.min.js|*.map|*.png|*.jpg|*.jpeg|*.gif|*.ico|*.pdf|*.zip|*.gz|*.woff*|*.ttf|*.DS_Store) return 0 ;;
  esac
  return 1
}

watch_list() {
  local files=()
  while IFS= read -r -d '' f; do
    is_excluded "$f" || files+=("$f")
    (( ${#files[@]} >= MAX_WATCH )) && break
  done < <(find "$PROJECT_DIR" \
            \( -name .git -o -name .claude -o -name node_modules -o -name .venv -o -name venv \
               -o -name dist -o -name build -o -name .next -o -name target -o -name coverage \) -prune \
            -o -type f -print0 2>/dev/null)
  jq -n --args '{hookSpecificOutput: {hookEventName: "SessionStart", watchPaths: $ARGS.positional}}' \
    ${files[@]+"${files[@]}"}
}

notify() {
  command -v osascript >/dev/null 2>&1 || return 0
  osascript -e "display notification \"$1\" with title \"Claude code review\"" >/dev/null 2>&1 || true
}

review() {
  local input file event rel key snapshot sum diff_text prompt result verdict
  input="$(cat)"
  file="$(jq -r '.file_path // empty' <<<"$input")"
  event="$(jq -r '.event // "change"' <<<"$input")"

  # Only review existing, regular, text files inside the project.
  [[ -z "$file" || "$event" == "unlink" || ! -f "$file" ]] && exit 0
  [[ "$file" == "$PROJECT_DIR"/* ]] || exit 0
  is_excluded "$file" && exit 0
  (( $(wc -c <"$file") <= MAX_BYTES )) || exit 0
  grep -Iq . "$file" || exit 0   # binary or empty

  rel="${file#"$PROJECT_DIR"/}"
  key="$CACHE_PREFIX-$(printf '%s' "$file" | shasum | cut -c1-16)"
  snapshot="$key.snapshot"
  LOCK="$key.lock"

  # Debounce: if the file keeps changing, let the later event do the review.
  sum="$(shasum <"$file")"
  sleep "$DEBOUNCE_SECS"
  [[ -f "$file" && "$(shasum <"$file")" == "$sum" ]] || exit 0

  # Content identical to what was last reviewed (e.g. touch, save without edits): skip.
  [[ -f "$snapshot" ]] && cmp -s "$file" "$snapshot" && exit 0

  # One review per file at a time (clearing a lock left by a crashed run).
  if [[ -f "$LOCK" ]] && ! kill -0 "$(cat "$LOCK" 2>/dev/null)" 2>/dev/null; then rm -f "$LOCK"; fi
  if ! (set -o noclobber; echo $$ >"$LOCK") 2>/dev/null; then exit 0; fi
  ERRF="$key.stderr"
  trap 'rm -f "$LOCK" "$ERRF"' EXIT

  # Prefer the git diff; otherwise diff against the last reviewed snapshot.
  diff_text=""
  if git -C "$PROJECT_DIR" rev-parse --is-inside-work-tree >/dev/null 2>&1 \
     && git -C "$PROJECT_DIR" ls-files --error-unmatch -- "$rel" >/dev/null 2>&1; then
    diff_text="$(git -C "$PROJECT_DIR" diff HEAD -- "$rel" || true)"
  elif [[ -f "$snapshot" ]]; then
    diff_text="$(diff -u --label "a/$rel" --label "b/$rel" "$snapshot" "$file" || true)"
  fi

  prompt="Review this changed file.
FILE: $file
EVENT: $event"
  if [[ -n "$diff_text" ]]; then
    prompt+="
DIFF:
\`\`\`diff
${diff_text:0:60000}
\`\`\`"
  else
    prompt+="
DIFF: none available (new file or first review) - review the whole file."
  fi

  result="$(cd "$PROJECT_DIR" && CODE_REVIEW_HOOK_CHILD=1 claude -p \
              --agent code-reviewer \
              --allowedTools "Read,Grep,Glob" \
              --permission-mode dontAsk \
              "$prompt" 2>"$ERRF")" || {
    notify "Review of $rel failed - see .claude/code-reviews.md"
    result="Review failed: $(head -c 2000 "$ERRF")"
  }

  {
    printf '\n---\n<!-- %s | %s | %s -->\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$event" "$rel"
    printf '%s\n' "$result"
  } >>"$REVIEW_LOG"

  cp "$file" "$snapshot"

  verdict="$(grep -m1 -o '\*\*Verdict:\*\*.*' <<<"$result" | sed 's/\*\*Verdict:\*\* *//; s/["\\]//g' || true)"
  notify "$rel: ${verdict:-review done} (see .claude/code-reviews.md)"
}

MARKER="$CACHE_PREFIX.posttool-marker"

# Review every project file changed since the marker was last moved forward.
posttool() {
  cat >/dev/null
  # First run without a marker: start tracking from now.
  [[ -f "$MARKER" ]] || { touch "$MARKER"; return 0; }
  local next="$MARKER.next" f
  touch "$next"   # set before scanning, so changes made during the scan are caught next time
  local changed=()
  while IFS= read -r -d '' f; do
    is_excluded "$f" || changed+=("$f")
  done < <(find "$PROJECT_DIR" \
            \( -name .git -o -name .claude -o -name node_modules -o -name .venv -o -name venv \
               -o -name dist -o -name build -o -name .next -o -name target -o -name coverage \) -prune \
            -o -type f -newer "$MARKER" -print0 2>/dev/null)
  mv -f "$next" "$MARKER"
  for f in ${changed[@]+"${changed[@]}"}; do
    jq -n --arg p "$f" '{file_path: $p, event: "change"}' | "$0" review &
  done
  wait
}

case "$MODE" in
  watch)  cat >/dev/null; touch "$MARKER"; watch_list ;;
  posttool) posttool ;;
  review) review ;;
  *) echo "usage: $0 watch|review|posttool" >&2; exit 1 ;;
esac
