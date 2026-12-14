import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildSite } from "./cf-build.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outIndex = path.join(root, "frontend", "out", "index.html");
const isWin = process.platform === "win32";
const npxCmd = isWin ? "npx.cmd" : "npx";

if (!fs.existsSync(outIndex)) {
  console.log("frontend/out not found; running build before deploy...");
  await buildSite();
}

// Apply D1 migrations automatically when the build token has D1 permissions (idempotent).
const mig = spawnSync(npxCmd, ["wrangler", "d1", "migrations", "apply", "novabloom-db", "--remote"], {
  cwd: root,
  stdio: "inherit",
  shell: isWin,
  env: { ...process.env, CI: "true" },
});
if (mig.status !== 0) {
  console.warn("Note: automatic D1 migration skipped/failed (if tables already exist in D1 Console, continuing deploy).");
}

const res = spawnSync(npxCmd, ["wrangler", "deploy"], { cwd: root, stdio: "inherit", shell: isWin });
process.exit(res.status ?? 0);
