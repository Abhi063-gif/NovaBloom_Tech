// Local development / E2E server with an in-memory store: no MySQL required. Data resets on restart.
import bcrypt from "bcryptjs";
import { createApp } from "./app.js";
import { config } from "./config.js";
import { createMailer } from "./mailer.js";
import { seedContent } from "./seedData.js";
import { createMemoryStore } from "./store.js";

const password = process.env.SEED_ADMIN_PASSWORD ?? "";
const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@novabloom.example").trim().toLowerCase();
if (config.jwtSecret.length < 32 || password.length < 11) {
  console.error("Set JWT_SECRET (32+ chars) and SEED_ADMIN_PASSWORD (11+ chars) first.");
  process.exit(1);
}
const store = createMemoryStore();
await store.create("users", { full_name: "Demo Admin", email: adminEmail, password_hash: await bcrypt.hash(password, 10), role: "admin", status: "active", is_main: 1 });
await store.create("users", { full_name: "Demo Editor", email: "editor@novabloom.example", password_hash: await bcrypt.hash(password, 10), role: "editor", status: "active", is_main: 0 });
await seedContent(store);
// Keep idle connections open longer than the Next.js proxy does, so it never reuses one that has just closed (that shows up as a random 500).
const server = createApp(store, createMailer()).listen(config.port, () => console.warn(`NovaBloom API (in-memory) on :${config.port}`));
server.keepAliveTimeout = 120_000;
