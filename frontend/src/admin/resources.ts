export type FieldDef = { name: string; label: string; type?: "text" | "email" | "url" | "textarea" | "select" | "checkbox" | "number" | "image" | "password"; options?: readonly string[]; required?: boolean; placeholder?: string };
export type ColDef = { key: string; label: string; kind?: "pill" | "date" | "bool" | "text" | "sub" };
export type ResourceDef = {
  key: string; title: string; singular: string; intro?: string; cols: ColDef[]; createFields: FieldDef[]; editFields: FieldDef[];
  write: readonly ("admin" | "editor" | "viewer")[]; statusFilter?: readonly string[]; canCreate?: boolean; searchKeys: string[];
};

const leadStatus = ["new", "contacted", "won", "lost"] as const;
const bool: FieldDef["type"] = "checkbox";

export const resources: Record<string, ResourceDef> = {
  leads: {
    key: "leads", title: "Leads", singular: "lead", write: ["admin"], statusFilter: leadStatus, searchKeys: ["name", "email", "company", "service"],
    cols: [{ key: "name", label: "Lead", kind: "sub" }, { key: "service", label: "Service" }, { key: "budget", label: "Budget" }, { key: "status", label: "Status", kind: "pill" }, { key: "created_at", label: "Received", kind: "date" }],
    createFields: [{ name: "name", label: "Name", required: true }, { name: "email", label: "Email", type: "email", required: true }, { name: "phone", label: "Phone" }, { name: "company", label: "Company" }, { name: "service", label: "Service" }, { name: "budget", label: "Budget" }, { name: "message", label: "Message", type: "textarea" }],
    editFields: [{ name: "status", label: "Status", type: "select", options: leadStatus }, { name: "message", label: "Message", type: "textarea" }],
  },
  audits: {
    key: "audits", title: "Audit requests", singular: "audit request", write: ["admin"], statusFilter: ["queued", "done", "failed"], searchKeys: ["website_url", "email", "name"], canCreate: false,
    intro: "Requests from the free SEO & AEO audit tool. Rate-limited on the server.",
    cols: [{ key: "website_url", label: "Website", kind: "sub" }, { key: "name", label: "Requested by" }, { key: "status", label: "Status", kind: "pill" }, { key: "created_at", label: "Requested", kind: "date" }],
    createFields: [], editFields: [{ name: "status", label: "Status", type: "select", options: ["queued", "done", "failed"] }],
  },
  services: {
    key: "services", title: "Services", singular: "service", write: ["admin", "editor"], searchKeys: ["name", "slug"],
    intro: "Each visible service gets its own page, a card on the home and services pages, and a link in the footer. Prices live in Pricing plans.",
    cols: [{ key: "name", label: "Service", kind: "sub" }, { key: "billing", label: "Billing" }, { key: "display_order", label: "Order" }, { key: "visible", label: "Visible", kind: "bool" }],
    createFields: [
      { name: "name", label: "Service name", required: true }, { name: "slug", label: "Slug (the web address)", required: true }, { name: "tagline", label: "Headline (shown at the top of the service page)" },
      { name: "description", label: "Intro text", type: "textarea" }, { name: "includes", label: "Offerings: one per line, as Title: description | icon", type: "textarea" },
      { name: "icon", label: "Default icon" }, { name: "image", label: "Service image", type: "image" },
      { name: "billing", label: "Billing", type: "select", options: ["One-time", "Monthly"] }, { name: "best_for", label: "Best for (comparison table)" }, { name: "timeline", label: "Typical timeline (comparison table)" },
      { name: "starting_price", label: "Starting price (for your reference)" }, { name: "meta_title", label: "Search title (SEO)" }, { name: "meta_description", label: "Search description (SEO)", type: "textarea" },
      { name: "cta_title", label: "Closing banner title" }, { name: "cta_text", label: "Closing banner text" },
      { name: "visible", label: "Show on website", type: bool }, { name: "display_order", label: "Display order", type: "number" },
    ],
    editFields: [],
  },
  packages: {
    key: "packages", title: "Pricing plans", singular: "plan", write: ["admin", "editor"], searchKeys: ["name", "group_name"],
    intro: "Prices appear on the Pricing page and on the matching service page. Write them in rupees, for example ₹5,000, and say if GST is extra.",
    cols: [{ key: "name", label: "Plan", kind: "sub" }, { key: "group_name", label: "Service" }, { key: "price", label: "Price" }, { key: "visible", label: "Visible", kind: "bool" }],
    createFields: [
      { name: "group_name", label: "Service (exactly as named in Services) or Bundles", required: true, placeholder: "Web Development" }, { name: "name", label: "Plan name", required: true }, { name: "slug", label: "Slug", required: true },
      { name: "price", label: "Price", required: true, placeholder: "₹5,000" }, { name: "period", label: "Billing note", placeholder: "Per month" },
      { name: "points", label: "What is included: one point per line. Lines starting with “Best for” or “Not included” show as small notes", type: "textarea" }, { name: "cta", label: "Button text" },
      { name: "featured", label: "Mark as popular", type: bool }, { name: "visible", label: "Show on website", type: bool }, { name: "display_order", label: "Display order", type: "number" },
    ],
    editFields: [],
  },
  faqs: {
    key: "faqs", title: "FAQs", singular: "FAQ", write: ["admin", "editor"], searchKeys: ["question", "group_name"],
    intro: "Shown on the FAQ page, grouped by the group name. Tick “Short list” to also show a question on the service, services and pricing pages.",
    cols: [{ key: "question", label: "Question", kind: "sub" }, { key: "group_name", label: "Group" }, { key: "quick", label: "Short list", kind: "bool" }, { key: "visible", label: "Visible", kind: "bool" }],
    createFields: [
      { name: "group_name", label: "Group", required: true, placeholder: "Working with us" }, { name: "question", label: "Question", required: true }, { name: "answer", label: "Answer", type: "textarea", required: true },
      { name: "quick", label: "Short list", type: bool }, { name: "visible", label: "Show on website", type: bool }, { name: "display_order", label: "Display order", type: "number" },
    ],
    editFields: [],
  },
  numbers: {
    key: "numbers", title: "Numbers", singular: "number", write: ["admin", "editor"], searchKeys: ["group_name", "label", "value"],
    intro: "Headline numbers. Group “home” feeds the home page; use a service's slug (for example web-development) for the results on that service page.",
    cols: [{ key: "value", label: "Number", kind: "sub" }, { key: "label", label: "Label" }, { key: "group_name", label: "Group" }, { key: "visible", label: "Visible", kind: "bool" }],
    createFields: [
      { name: "group_name", label: "Group", required: true, placeholder: "home" }, { name: "value", label: "Number", required: true, placeholder: "120+" }, { name: "label", label: "Label", required: true, placeholder: "Projects delivered" },
      { name: "visible", label: "Show on website", type: bool }, { name: "display_order", label: "Display order", type: "number" },
    ],
    editFields: [],
  },
  team: {
    key: "team", title: "Team", singular: "team member", write: ["admin", "editor"], searchKeys: ["name", "role"],
    cols: [{ key: "name", label: "Name", kind: "sub" }, { key: "role", label: "Role" }, { key: "visible", label: "Visible", kind: "bool" }],
    createFields: [{ name: "name", label: "Name", required: true }, { name: "role", label: "Role" }, { name: "photo", label: "Photo", type: "image" }, { name: "visible", label: "Show on website", type: bool }, { name: "display_order", label: "Display order", type: "number" }],
    editFields: [],
  },
  jobs: {
    key: "jobs", title: "Open roles", singular: "role", write: ["admin", "editor"], searchKeys: ["title", "details"],
    intro: "Shown on the Careers page. Hide or delete a role when it is filled.",
    cols: [{ key: "title", label: "Role", kind: "sub" }, { key: "details", label: "Location and type" }, { key: "visible", label: "Visible", kind: "bool" }],
    createFields: [{ name: "title", label: "Role title", required: true }, { name: "details", label: "Location and type", placeholder: "Remote · Full-time" }, { name: "visible", label: "Show on website", type: bool }, { name: "display_order", label: "Display order", type: "number" }],
    editFields: [],
  },
  lists: {
    key: "lists", title: "Site lists", singular: "list item", write: ["admin", "editor"], searchKeys: ["group_name", "title", "text"],
    intro: "Small lists used around the site: trusted (client names on the home page), process and why (home page), stack, timeline (web service page), platforms, calendar (social service page) tools, about-values (About page) and careers-values (Careers page).",
    cols: [{ key: "title", label: "Title", kind: "sub" }, { key: "text", label: "Text" }, { key: "group_name", label: "List" }, { key: "visible", label: "Visible", kind: "bool" }],
    createFields: [
      { name: "group_name", label: "List", type: "select", options: ["trusted", "process", "why", "stack", "timeline", "platforms", "calendar", "tools", "about-values", "careers-values"], required: true }, { name: "title", label: "Title", required: true }, { name: "text", label: "Text (optional)" },
      { name: "visible", label: "Show on website", type: bool }, { name: "display_order", label: "Display order", type: "number" },
    ],
    editFields: [],
  },
  projects: {
    key: "projects", title: "Projects / Portfolio", singular: "project", write: ["admin", "editor"], searchKeys: ["title", "client", "industry"],
    cols: [{ key: "title", label: "Project", kind: "sub" }, { key: "industry", label: "Industry" }, { key: "headline_result", label: "Result" }, { key: "published", label: "Published", kind: "bool" }],
    createFields: [
      { name: "title", label: "Project title", required: true }, { name: "slug", label: "Slug", required: true }, { name: "client", label: "Client" }, { name: "industry", label: "Industry" },
      { name: "services_delivered", label: "Services delivered" }, { name: "challenge", label: "Challenge", type: "textarea" }, { name: "strategy", label: "Strategy & execution", type: "textarea" },
      { name: "headline_result", label: "Headline result" }, { name: "summary", label: "Short summary", type: "textarea" }, { name: "metrics", label: "Key numbers: one per line, as value | label", type: "textarea" }, { name: "quote", label: "Client quote", type: "textarea" }, { name: "quote_author", label: "Quote author" }, { name: "cover_image", label: "Cover image", type: "image" }, { name: "published", label: "Publish on website", type: bool },
    ],
    editFields: [],
  },
  reviews: {
    key: "reviews", title: "Reviews", singular: "review", write: ["admin", "editor"], searchKeys: ["client_name", "company", "review"],
    cols: [{ key: "client_name", label: "Client", kind: "sub" }, { key: "rating", label: "Rating" }, { key: "visible", label: "Visible", kind: "bool" }],
    createFields: [{ name: "client_name", label: "Client name", required: true }, { name: "company", label: "Company" }, { name: "avatar", label: "Client photo or logo", type: "image" }, { name: "rating", label: "Rating (1–5)", type: "number" }, { name: "visible", label: "Show on website", type: bool }, { name: "review", label: "Review text", type: "textarea", required: true }],
    editFields: [],
  },
  posts: {
    key: "posts", title: "Blog posts", singular: "post", write: ["admin", "editor"], statusFilter: ["published", "draft", "hidden"], searchKeys: ["title", "category", "author"],
    cols: [{ key: "title", label: "Post", kind: "sub" }, { key: "category", label: "Category" }, { key: "status", label: "Status", kind: "pill" }, { key: "created_at", label: "Created", kind: "date" }],
    createFields: [
      { name: "title", label: "Title", required: true }, { name: "slug", label: "Slug", required: true }, { name: "category", label: "Category", type: "select", options: ["Web Dev", "SEO", "AEO", "Social", "Case Insights"] },
      { name: "status", label: "Status", type: "select", options: ["draft", "published", "hidden"] }, { name: "author", label: "Author" }, { name: "cover_image", label: "Cover image", type: "image" }, { name: "meta_title", label: "Meta title" },
      { name: "excerpt", label: "Excerpt / meta description", type: "textarea" }, { name: "content", label: 'Article content. Leave an empty line between blocks: ## heading, ### smaller heading, - list, 1. steps, > quote, > Tip: box, **bold**, [link](/page), | table | cells |, ![what the photo shows](/address "caption"). "## Key takeaways" and "## Sources" get their own box', type: "textarea" }, { name: "faq", label: "FAQ (optional)", type: "textarea" },
    ],
    editFields: [],
  },
  subscribers: {
    key: "subscribers", title: "Subscribers", singular: "subscriber", write: ["admin"], searchKeys: ["email"],
    cols: [{ key: "email", label: "Email", kind: "sub" }, { key: "confirmed", label: "Confirmed", kind: "bool" }, { key: "created_at", label: "Joined", kind: "date" }],
    createFields: [{ name: "email", label: "Email", type: "email", required: true }, { name: "confirmed", label: "Confirmed (double opt-in)", type: bool }],
    editFields: [],
  },
  users: {
    key: "users", title: "Users & roles", singular: "user", write: ["admin"], searchKeys: ["full_name", "email"],
    intro: "Only the main admin can add, edit or remove users. Admins manage everything, editors manage content, and viewers are read-only.",
    cols: [{ key: "full_name", label: "User", kind: "sub" }, { key: "role", label: "Role", kind: "pill" }, { key: "status", label: "Status", kind: "pill" }],
    createFields: [
      { name: "full_name", label: "Full name", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "role", label: "Role", type: "select", options: ["viewer", "editor", "admin"] },
      { name: "password", label: "Password (10+ characters)", type: "password", required: true },
    ],
    editFields: [
      { name: "full_name", label: "Full name", required: true },
      { name: "role", label: "Role", type: "select", options: ["viewer", "editor", "admin"] },
      { name: "status", label: "Status", type: "select", options: ["active", "hidden"] },
      { name: "password", label: "New password (leave blank to keep)", type: "password" },
    ],
  },
};
// Resources without a separate edit form reuse the create form for editing.
for (const r of Object.values(resources)) if (!r.editFields.length) r.editFields = r.createFields;
