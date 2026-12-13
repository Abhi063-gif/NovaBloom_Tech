export type Project = {
  slug: string; title: string; client: string; industry: string; tags: string[]; services: string[]; cover: string;
  result: string; resultLabel: string; summary: string; challenge: string; solution: string; metrics: { value: string; label: string }[];
  quote?: { text: string; by: string }; ready: boolean;
};
