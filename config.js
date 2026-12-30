/**
 * Central portfolio configuration for Franek Porombka (franek.idkserver.de).
 * Edit text, project links, screenshots, or optional profile photo here.
 */
window.FRANEK_CONFIG = {
  name: "Franek Porombka",
  initials: "FP",
  defaultTheme: "light", // "light" or "dark"

  // Optional: set to e.g. "assets/profile.jpg" once you add a photo (leave null to show the M3 emblem)
  photoUrl: null,

  // Network links
  domains: {
    hub: "https://idkserver.de",
    franek: "https://franek.idkserver.de",
    jarek: "https://jarek.idkserver.de",
  },

  // GitHub accounts
  github: {
    current: "DevF26",
    archive: "Franek2011",
    cacheMinutes: 30,
  },

  // Featured projects (set coverImage to e.g. "assets/warnworld.png" to replace the built-in vector art)
  projects: {
    warnworld: {
      title: "Warnworld: Picto's Oddyssee",
      category: "GAME DEV · 2.5D",
      description:
        "A 2.5D puzzle-adventure set in a world where everyday warning signs spring to life.",
      tags: ["Unity", "C#", "2.5D"],
      url: "https://github.com/DevF26",
      ctaLabel: "View on GitHub",
      coverImage: null,
    },
    idkcorp: {
      title: "idkCorp",
      category: "SOFTWARE",
      description:
        "A home for software tools, web apps, and whatever ambitious experiment gets built next.",
      tags: ["Software", "Web", "Code"],
      url: "https://github.com/DevF26",
      ctaLabel: "Explore @DevF26",
      coverImage: null,
    },
  },

  // Archive projects (each links to your archive GitHub or a specific repo URL)
  archive: [
    {
      name: "NeuralForge",
      summary: "Desktop AI playground and model tooling built with .NET and WPF.",
      tags: ["AI", ".NET", "WPF"],
      icon: "spark",
      url: "https://github.com/Franek2011",
    },
    {
      name: "YourWallet",
      summary: "Personal web-based finance and budget tracker experiment.",
      tags: ["Web", "Finance"],
      icon: "wallet",
      url: "https://github.com/Franek2011",
    },
    {
      name: "GTeens Wallet",
      summary: "Android companion app paired with a custom backend service.",
      tags: ["Android", "Backend"],
      icon: "phone",
      url: "https://github.com/Franek2011",
    },
    {
      name: "LapOS",
      summary: "Custom Linux-based operating system exploration and desktop build.",
      tags: ["OS", "Linux"],
      icon: "terminal",
      url: "https://github.com/Franek2011",
    },
  ],
};
