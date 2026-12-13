// Placeholder contact details from Figma. Replace before launch (CLAUDE.md §9).
export const site = {
  name: "NovaBloom",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  tagline: "Websites that work. Brands that bloom.",
  description: "NovaBloom is a digital marketing agency for growing businesses: web development, SEO & AEO and social media management in one accountable team.",
  email: "hello@novabloom.com", // placeholder
  phone: "+00 000 000 0000", // placeholder
  whatsapp: "+00 000 000 0000", // placeholder
  booking: "https://cal.com/novabloom", // placeholder
} as const;

export const nav = [
  { label: "Services", href: "/services" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Pricing", href: "/pricing" },
  { label: "Free Audit", href: "/free-audit" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about" },
] as const;

export const footer = {
  blurb: "Websites that work. Brands that bloom. Web development, SEO & AEO and social media management for growing businesses.",
  links: [
    { label: "Portfolio", href: "/portfolio" },
    { label: "Pricing", href: "/pricing" },
    { label: "Free Audit", href: "/free-audit" },
    { label: "Blog", href: "/blog" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "FAQ", href: "/faq" },
    { label: "Careers", href: "/careers" },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms", href: "/terms" },
    { label: "Cookie Policy", href: "/cookie-policy" },
  ],
} as const;

export const img = {
  hero: "/assets/hero-flower.webp",
  wave: "/assets/wave-backdrop.webp",
  web: "/assets/service-web.webp",
  seo: "/assets/service-seo.webp",
  social: "/assets/service-social.webp",
  atlas: "/assets/project-atlas.webp",
  verde: "/assets/project-verde.webp",
  nova: "/assets/project-nova.webp",
  team: "/assets/team.webp",
} as const;
