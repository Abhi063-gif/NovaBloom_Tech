import { spawn, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const frontendDir = path.join(root, "frontend");
const backendDir = path.join(root, "backend");
const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";
const npxCmd = isWin ? "npx.cmd" : "npx";

async function waitForHealth(url, timeoutMs = 20_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.ok) return;
    } catch {
      // Server still starting.
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for temporary build API at ${url}`);
}

async function main() {
  let apiUrl = process.env.API_URL ? process.env.API_URL.trim() : "";
  let child = null;

  if (!apiUrl) {
    const port = "4199";
    apiUrl = `http://127.0.0.1:${port}`;
    child = spawn(npxCmd, ["tsx", "src/serverMemory.ts"], {
      cwd: backendDir,
      stdio: "inherit",
      shell: isWin,
      env: {
        ...process.env,
        PORT: port,
        JWT_SECRET: crypto.randomBytes(24).toString("hex"),
        SEED_ADMIN_PASSWORD: `build-${crypto.randomBytes(12).toString("hex")}`,
      },
    });
    await waitForHealth(apiUrl);
  }

  try {
    const res = spawnSync(npmCmd, ["run", "build:cf"], {
      cwd: frontendDir,
      stdio: "inherit",
      shell: isWin,
      env: { ...process.env, API_URL: apiUrl, NEXT_OUTPUT: "export" },
    });
    if (res.status !== 0) process.exit(res.status ?? 1);
  } finally {
    if (child && !child.killed) child.kill("SIGTERM");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
