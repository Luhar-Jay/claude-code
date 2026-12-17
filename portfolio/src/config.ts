export const config = {
  username: 'Luhar-Jay',
  name: 'Jay Luhar',
  role: 'Full-Stack JavaScript Developer',
  /** Shown in the hero. Leave empty to use the location from your GitHub profile. */
  location: 'Kadi, Gujarat, India',
  tagline:
    'I build fast, responsive web apps with React, TypeScript and Node.js — from pixel-perfect UIs to MERN-stack backends.',
  about: [
    "I'm a developer based in Kadi, Gujarat, focused on modern JavaScript. Most of my work lives in the React ecosystem: component-driven UIs, state management with Redux, and styling with Tailwind CSS.",
    "On the backend I work with Node.js, Express and MongoDB to ship complete MERN applications — authentication, e-commerce flows, and REST APIs. I learn by building, so my GitHub is full of clones, experiments and real projects.",
  ],
  /** Public contact email. Leave empty to hide the email button. */
  email: '',
  linkedin: 'https://www.linkedin.com/in/jay-luhar-202636269/',
  skills: {
    Frontend: ['React', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Redux Toolkit', 'Vite'],
    Backend: ['Node.js', 'Express', 'MongoDB', 'REST APIs', 'JWT Auth'],
    Tools: ['Git & GitHub', 'Vercel', 'Firebase', 'Postman', 'VS Code'],
  } as Record<string, string[]>,
  /** Repos shown in the "Featured" grid, in order. */
  featured: ['frontend', 'Swift-Mart', 'netflix-gpt-2', 'service-hub', 'my-youtube', 'Swiggy'],
  /** Repos hidden from the portfolio entirely. */
  hidden: [] as string[],
  /** Friendly descriptions and tags for repos that have none on GitHub. */
  repoOverrides: {
    'claude-code-demo': { description: 'React + TypeScript + Vite demo project.', tags: ['React', 'TypeScript', 'Vite'] },
    'service-hub': { description: 'Service marketplace web app built with TypeScript.', tags: ['TypeScript', 'React'] },
    frontend: { description: 'Production React frontend, deployed on Vercel.', tags: ['React', 'TypeScript', 'Vercel'] },
    backend: { description: 'Node.js + Express REST API powering the frontend app.', tags: ['Node.js', 'Express', 'API'] },
    Tailwindcss: { description: 'Practice layouts and components built with Tailwind CSS.', tags: ['Tailwind', 'HTML'] },
    'Grocery-Management': { description: 'Grocery inventory and list management interface.', tags: ['HTML', 'CSS', 'JavaScript'] },
    'netflix-gpt-2': { description: 'Netflix-style streaming UI with GPT-powered movie search.', tags: ['React', 'Redux', 'OpenAI', 'Firebase'] },
    'my-youtube': { description: 'YouTube-style video app with search suggestions and live chat.', tags: ['React', 'Redux', 'YouTube API'] },
    'e-commerce-app': { description: 'E-commerce storefront with cart and product listings.', tags: ['React', 'E-commerce'] },
    'Auth-Users': { description: 'User authentication flow: sign up, login and protected routes.', tags: ['Auth', 'JWT', 'Node.js'] },
    'React-Projects': { description: 'A collection of small React practice projects.', tags: ['React'] },
    Swiggy: { description: 'Food ordering app UI with restaurant listings and a cart.', tags: ['React', 'Redux', 'Tailwind'] },
    'online-shopping': { description: 'Online shopping site with product catalog and checkout flow.', tags: ['React', 'E-commerce'] },
    'explore-world': { description: 'Explore countries of the world with search and filters.', tags: ['React', 'REST API'] },
    'Swift-Mart': { description: 'Full MERN-stack e-commerce app with auth, cart and orders.', tags: ['MongoDB', 'Express', 'React', 'Node.js'] },
    'Movie-Web': { description: 'Movie browsing site with details and search.', tags: ['React', 'Movies API'] },
  } as Record<string, { description?: string; tags?: string[] }>,
}
