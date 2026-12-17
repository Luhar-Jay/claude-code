import { Mail } from 'lucide-react'
import { config } from '../config'
import { GithubIcon } from './GithubIcon'
import { LinkedinIcon } from './LinkedinIcon'
import { Section } from './Section'

const btn = 'inline-flex items-center gap-2 rounded-lg px-5 py-3 font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950'
const primary = `${btn} bg-brand-600 text-white hover:bg-brand-700`
const secondary = `${btn} border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800`

export function Contact() {
  // The main way to reach me gets the primary style: email, else LinkedIn, else GitHub.
  const main = config.email ? 'email' : config.linkedin ? 'linkedin' : 'github'
  const intro = config.email
    ? 'The fastest way to reach me is by email — I usually reply within a day.'
    : config.linkedin
      ? 'The best way to reach me is a message on LinkedIn.'
      : 'You can find me and my work on GitHub.'

  return (
    <Section id="contact" eyebrow="Contact" title="Let's build something together" className="bg-slate-50 dark:bg-slate-900/40">
      <div className="reveal max-w-2xl">
        <p className="text-lg text-slate-600 dark:text-slate-400">
          I'm open to freelance work, internships and full-time roles. {intro}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {config.email && (
            <a href={`mailto:${config.email}`} className={primary}>
              <Mail className="size-5" aria-hidden="true" /> Email me
            </a>
          )}
          <a
            href={`https://github.com/${config.username}`}
            target="_blank"
            rel="noreferrer"
            className={main === 'github' ? primary : secondary}
          >
            <GithubIcon /> @{config.username}
            <span className="sr-only"> (opens in new tab)</span>
          </a>
          {config.linkedin && (
            <a
              href={config.linkedin}
              target="_blank"
              rel="noreferrer"
              className={main === 'linkedin' ? primary : secondary}
            >
              <LinkedinIcon /> LinkedIn
              <span className="sr-only"> (opens in new tab)</span>
            </a>
          )}
        </div>
      </div>
    </Section>
  )
}
