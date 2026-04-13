export const defaultRoadmaps = [
  {
    domain: "Frontend Developer",
    steps: [
      {
        id: "html-css",
        title: "HTML and CSS Fundamentals",
        description: "Build semantic layouts and responsive interfaces.",
        estimatedHours: 8,
        resources: [
          { title: "MDN HTML Guide", url: "https://developer.mozilla.org/en-US/docs/Learn/HTML" },
          { title: "MDN CSS Guide", url: "https://developer.mozilla.org/en-US/docs/Learn/CSS" }
        ]
      },
      {
        id: "javascript",
        title: "JavaScript Foundations",
        description: "Understand the language, DOM, and async behaviour.",
        estimatedHours: 12,
        resources: [
          { title: "javascript.info", url: "https://javascript.info/" }
        ]
      },
      {
        id: "react",
        title: "React and State Management",
        description: "Build reusable components and data-driven UIs.",
        estimatedHours: 14,
        resources: [
          { title: "React Docs", url: "https://react.dev/" }
        ]
      }
    ]
  },
  {
    domain: "Backend Developer",
    steps: [
      {
        id: "node-express",
        title: "Node.js and Express",
        description: "Learn routing, middleware, and service boundaries.",
        estimatedHours: 12,
        resources: [
          { title: "Express Guide", url: "https://expressjs.com/en/guide/routing.html" }
        ]
      },
      {
        id: "databases",
        title: "Databases and Caching",
        description: "Model data in MongoDB and use Redis for hot paths.",
        estimatedHours: 12,
        resources: [
          { title: "MongoDB University", url: "https://learn.mongodb.com/" }
        ]
      },
      {
        id: "auth-apis",
        title: "Auth and API Quality",
        description: "Implement JWT auth, validation, testing, and logging.",
        estimatedHours: 10,
        resources: [
          { title: "OWASP Authentication Cheat Sheet", url: "https://cheatsheetseries.owasp.org/" }
        ]
      }
    ]
  },
  {
    domain: "Full Stack Developer",
    steps: [
      {
        id: "frontend-core",
        title: "Frontend Architecture",
        description: "Ship typed interfaces with routing and server-state management.",
        estimatedHours: 10,
        resources: [
          { title: "React Router Docs", url: "https://reactrouter.com/en/main" }
        ]
      },
      {
        id: "backend-core",
        title: "Backend APIs",
        description: "Design secure services and persistence layers.",
        estimatedHours: 12,
        resources: [
          { title: "REST API Tutorial", url: "https://restfulapi.net/" }
        ]
      },
      {
        id: "deployment",
        title: "Deployment and Observability",
        description: "Prepare apps for production with logs, queues, and CI/CD.",
        estimatedHours: 8,
        resources: [
          { title: "Twelve-Factor App", url: "https://12factor.net/" }
        ]
      }
    ]
  }
];

export const defaultProjects = [
  {
    title: "Internship Tracker Dashboard",
    difficulty: "Beginner",
    techStack: ["React", "Node.js", "MongoDB"],
    outcome: "A dashboard that aggregates and filters internship opportunities.",
    problemStatement: "Build a dashboard that ingests internship listings, shows status filters, and lets users save roles.",
    domain: "Full Stack"
  },
  {
    title: "Company Process Explorer",
    difficulty: "Intermediate",
    techStack: ["Express", "Redis", "Gemini API"],
    outcome: "A search experience for company hiring timelines and interview steps.",
    problemStatement: "Create a service that generates and caches structured company insights with rate limiting.",
    domain: "Backend"
  },
  {
    title: "Roadmap Progress App",
    difficulty: "Intermediate",
    techStack: ["React Query", "Express", "JWT"],
    outcome: "An authenticated progress tracker for role-based learning roadmaps.",
    problemStatement: "Implement roadmap progress saving, protected profile views, and a clean user onboarding flow.",
    domain: "Frontend"
  }
];
