import { defineConfig } from "@playwright/test";

// Test-only values for the in-memory API; nothing here is a real credential.
const WEB = process.env.E2E_WEB_PORT ?? "3000";
const API = process.env.E2E_API_PORT ?? "4000";
export const E2E_PASSWORD = "e2e-Test-Password-1";
const api = { JWT_SECRET: "e2e-secret-e2e-secret-e2e-secret-123456", SEED_ADMIN_EMAIL: "admin@novabloom.example", SEED_ADMIN_PASSWORD: E2E_PASSWORD, PORT: API, FORM_RATE_LIMIT: "500", LOGIN_RATE_LIMIT: "500" };

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  timeout: 60_000,
  retries: 0,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${WEB}`, channel: "chrome", trace: "retain-on-failure" },
  projects: [
    { name: "desktop-1440", use: { viewport: { width: 1440, height: 900 } } },
    { name: "mobile-390", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  ],
  webServer: [
    { command: "npm run dev:memory", cwd: "../backend", url: `http://localhost:${API}/api/health`, env: api, reuseExistingServer: true, timeout: 60_000 },
    { command: `npx next start -p ${WEB}`, url: `http://localhost:${WEB}`, env: { API_URL: `http://localhost:${API}`, NEXT_DIST_DIR: process.env.NEXT_DIST_DIR ?? ".next" }, reuseExistingServer: true, timeout: 60_000 },
  ],
});
