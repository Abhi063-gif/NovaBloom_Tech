// Contact details. Several phone numbers are separated with "; ". The admin Settings screen overrides these.
export const site = {
  name: "NovaBloom",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  tagline: "Websites that work. Brands that bloom.",
  description: "NovaBloom is a digital marketing agency in Jalandhar, India, for growing businesses: web development, SEO & AEO, social media management and brand kit design in one accountable team.",
  /** Used in structured data only, to tell this NovaBloom apart from other businesses with the same name. */
  disambiguation: "Web development and digital marketing agency in Jalandhar, Punjab, India (novabloomtech.in). Not a cosmetics or skincare brand.",
  email: "admin@novabloomtech.in",
  phone: "+91 628 453 3286; +91 708 718 5027",
  whatsapp: "+91 628 453 3286; +91 708 718 5027",
  booking: "https://cal.com/novabloom", // placeholder
  /** As published on the official Facebook and LinkedIn pages. Keep all profiles the same. */
  founded: "2026",
  address: { locality: "Jalandhar", region: "Punjab", country: "India", countryCode: "IN" },
  /** Lowest and highest published package price. */
  priceRange: "₹5,000–₹24,999",
  /** Other names people search for, used in structured data so "Nova Bloom" and "NovaBloom Tech" resolve to this brand. */
  alternateNames: ["Nova Bloom", "NovaBloom Tech", "Nova Bloom Tech", "NovaBloomTech", "novabloomtech", "Novabloom", "novabloom"],
  /** Official profiles: shown in the footer and used for the Organization "sameAs" list. `icon` is a name in components/Icon.tsx. */
  social: [
    { label: "Instagram", icon: "instagram", href: "https://www.instagram.com/novabloom.tech/" },
    { label: "Facebook", icon: "facebook", href: "https://www.facebook.com/people/NovaBloom-Tech/61598173017194/" },
    { label: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/company/novabloom-tech/" },
    { label: "Medium", icon: "medium", href: "https://medium.com/@novabloomtech6" },
  ],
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
  blurb: "Fast websites, search that gets you found on Google and in AI answers, and social that builds an audience. One accountable team to help your brand bloom.",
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
  brand: "/assets/service-brand.webp",
  atlas: "/assets/project-atlas.webp",
  verde: "/assets/project-verde.webp",
  nova: "/assets/project-nova.webp",
  team: "/assets/team.webp",
} as const;
