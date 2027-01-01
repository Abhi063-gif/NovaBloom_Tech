import { img } from "./site";

export type Tier = { name: string; price: string; period: string; points: string[]; notes?: string[]; cta: string; featured?: boolean };

export const pricing = {
  hero: { label: "Pricing", title: "Clear packages, *honest* pricing", text: "Packages for every service, plus bundles. Final quotes depend on scope." },
};

export const about = {
  hero: { label: "About us", title: "The team behind the *bloom*", text: "Our story, values and the people who make growth happen." },
  story: { label: "Our story", title: "Growth that blooms", text: "NovaBloom started with one idea: small and mid-sized businesses deserve the same web, search and social firepower as the big players — delivered by one accountable team." },
  values: { label: "Mission & values", title: "What we believe" },
  team: { label: "The team", title: "Meet the team", image: img.team },
  tools: { label: "Tools we work with" },
  cta: { title: "Work with *us*", text: "Let’s talk about your next stage of growth." },
};

export const careers = {
  hero: { label: "Careers", title: "Grow your *career* with us", text: "Join a small, senior team doing meaningful work for ambitious brands." },
  values: { title: "Why Nova*Bloom*" },
  roles: { title: "Open *roles*" },
  cta: { title: "Don’t see your *role?*", text: "Send us your portfolio and tell us how you would help brands bloom.", button: "Introduce yourself" },
};
