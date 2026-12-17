import { useMemo } from 'react'
import { About } from './components/About'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { Projects } from './components/Projects'
import { Skills } from './components/Skills'
import { useGithub } from './hooks/useGithub'
import { useReveal } from './hooks/useReveal'
import { toProjects } from './lib/github'

export default function App() {
  const { data, loading } = useGithub()
  const projects = useMemo(() => (data ? toProjects(data.repos) : []), [data])

  useReveal()

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:shadow"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero profile={data?.profile ?? null} loading={loading} />
        <About profile={data?.profile ?? null} projects={projects} />
        <Skills projects={projects} />
        <Projects projects={projects} loading={loading} />
        <Contact />
      </main>
      <Footer source={data?.source} />
    </>
  )
}
