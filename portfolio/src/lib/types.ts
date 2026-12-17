export interface GithubProfile {
  login: string
  name: string | null
  avatar_url: string
  html_url: string
  bio: string | null
  location: string | null
  blog: string | null
  public_repos: number
  followers: number
  following: number
  created_at: string
}

export interface GithubRepo {
  id: number
  name: string
  description: string | null
  html_url: string
  homepage: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  topics: string[]
  fork: boolean
  updated_at: string
  pushed_at: string | null
}

/** Repo merged with local overrides from config. */
export interface Project extends GithubRepo {
  displayDescription: string
  tags: string[]
  featured: boolean
}
