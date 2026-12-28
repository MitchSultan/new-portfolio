export const portfolioProjects = [
  {
    slug: "luxury-by-tina",
    title: "Luxury By Tina",
    summary: "An e-commerce platform built for Luxury By Tina.",
    year: 2025,
    liveUrl: "https://www.luxurybytina.com",
    intro: [
      "A fully responsive e-commerce platform built with modern web technologies.",
      "TODO: Add a second verified introduction paragraph.",
    ],
    services: ["Web development", "Web design", "Content creation", "SEO & audits"],
    cover: {
      src: "/projects/tina.webp",
      alt: "Website preview for Luxury By Tina",
    },
    blocks: [
      {
        type: "text",
        heading: "Project scope",
        paragraph:
          "The scope included product discovery, a shopping cart, payment processing, order management, and inventory tools.",
      },
      {
        type: "portrait",
        src: null,
        alt: "TODO: Supply a portrait project image for Luxury By Tina.",
      },
    ],
    closingStatement: "TODO: Add a verified closing statement.",
    portraitTint: "#f3ece7",
  },
  {
    slug: "evolve-sphere-consulting",
    title: "Evolve Sphere Consulting",
    summary: "TODO: Confirm this project's one-line summary.",
    year: null,
    liveUrl: "https://evolvesphereconsulting.com",
    intro: [
      "TODO: Verify the project description before publishing it.",
      "TODO: Add a second verified introduction paragraph.",
    ],
    services: ["TODO: Confirm the services delivered."],
    cover: {
      src: "/projects/evolve.webp",
      alt: "Website preview for Evolve Sphere Consulting",
    },
    blocks: [
      {
        type: "text",
        heading: "Project scope",
        paragraph: "TODO: Verify and describe the delivered project scope.",
      },
      {
        type: "portrait",
        src: null,
        alt: "TODO: Supply a portrait project image for Evolve Sphere Consulting.",
      },
    ],
    closingStatement: "TODO: Add a verified closing statement.",
    portraitTint: "#eaf0ef",
  },
  {
    slug: "the-otherguyske-organization",
    title: "The OtherguysKE Organization",
    summary: "A charity organization supporting youth.",
    year: null,
    liveUrl: "https://theotherguyske.org",
    intro: [
      "A charity organization supporting youth.",
      "TODO: Add a second verified introduction paragraph.",
    ],
    services: ["TODO: Confirm the services delivered."],
    cover: {
      src: "/projects/tog.webp",
      alt: "Website preview for The OtherguysKE Organization",
    },
    blocks: [
      {
        type: "text",
        heading: "Project scope",
        paragraph:
          "The project scope included responsive design, donation integration, and online shopping.",
      },
      {
        type: "portrait",
        src: null,
        alt: "TODO: Supply a portrait project image for The OtherguysKE Organization.",
      },
    ],
    closingStatement: "TODO: Add a verified closing statement.",
    portraitTint: "#f1eee5",
  },
  {
    slug: "mad-graphix",
    title: "Mad Graphix",
    summary: "A Nairobi design company focused on quality merchandise.",
    year: null,
    liveUrl: "https://madgraphix.co.ke",
    intro: [
      "A design company based in Nairobi, focused on quality merchandise.",
      "TODO: Add a second verified introduction paragraph.",
    ],
    services: ["TODO: Confirm the services delivered."],
    cover: {
      src: "/projects/madg.webp",
      alt: "Website preview for Mad Graphix",
    },
    blocks: [
      {
        type: "text",
        heading: "Project scope",
        paragraph:
          "The site includes responsive layouts and a content management system.",
      },
      {
        type: "portrait",
        src: null,
        alt: "TODO: Supply a portrait project image for Mad Graphix.",
      },
    ],
    closingStatement: "TODO: Add a verified closing statement.",
    portraitTint: "#f2e9e9",
  },
  {
    slug: "nesh-collections",
    title: "Nesh Collections",
    summary: "An e-commerce store for fashion products.",
    year: null,
    liveUrl: "https://neshcollections.com",
    intro: [
      "An e-commerce store selling fashion materials.",
      "TODO: Add a second verified introduction paragraph.",
    ],
    services: ["TODO: Confirm the services delivered."],
    cover: {
      src: "/projects/nesh.webp",
      alt: "Website preview for Nesh Collections",
    },
    blocks: [
      {
        type: "text",
        heading: "Project scope",
        paragraph:
          "The project includes responsive design and online shopping.",
      },
      {
        type: "portrait",
        src: null,
        alt: "TODO: Supply a portrait project image for Nesh Collections.",
      },
    ],
    closingStatement: "TODO: Add a verified closing statement.",
    portraitTint: "#e9eee8",
  },
  {
    slug: "teeside-management",
    title: "Teeside management",
    summary: "A Nairobi-based property management company.",
    year: null,
    liveUrl: "https://teesidemanagementltd.co.ke",
    intro: [
      "A Nairobi-based property management company.",
      "TODO: Add a second verified introduction paragraph.",
    ],
    services: ["TODO: Confirm the services delivered."],
    cover: {
      src: null,
      alt: "TODO: Supply a cover image for Teeside management.",
    },
    blocks: [
      {
        type: "text",
        heading: "Project scope",
        paragraph: "The project scope includes a dashboard and analytics.",
      },
      {
        type: "portrait",
        src: null,
        alt: "TODO: Supply a portrait project image for Teeside management.",
      },
    ],
    closingStatement: "TODO: Add a verified closing statement.",
    portraitTint: "#eeeae3",
  },
];

export function getPortfolioProject(slug) {
  return portfolioProjects.find((project) => project.slug === slug) ?? null;
}

export function getNextPortfolioProject(slug) {
  const index = portfolioProjects.findIndex((project) => project.slug === slug);
  if (index === -1) return null;
  return portfolioProjects[(index + 1) % portfolioProjects.length];
}
