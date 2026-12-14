import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const frontendDir = path.join(root, "frontend");
const backendDir = path.join(root, "backend");
const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";
const npxCmd = isWin ? "npx.cmd" : "npx";

function ensureDeps(dir, label) {
  if (fs.existsSync(path.join(dir, "node_modules"))) return;
  console.log(`Installing ${label} dependencies...`);
  const res = spawnSync(npmCmd, ["ci"], { cwd: dir, stdio: "inherit", shell: isWin });
  if (res.status !== 0) process.exit(res.status ?? 1);
}

export async function buildSite() {
  ensureDeps(backendDir, "backend");
  ensureDeps(frontendDir, "frontend");

  const apiUrl = process.env.API_URL ? process.env.API_URL.trim() : "";
  const tempContentFile = path.join(frontendDir, ".next-build-content.json");

  if (!apiUrl) {
    const exp = spawnSync(npxCmd, ["tsx", "src/exportBuildContent.ts", tempContentFile], {
      cwd: backendDir,
      stdio: "inherit",
      shell: isWin,
    });
    if (exp.status !== 0) process.exit(exp.status ?? 1);
  }

  try {
    const res = spawnSync(npmCmd, ["run", "build:cf"], {
      cwd: frontendDir,
      stdio: "inherit",
      shell: isWin,
      env: {
        ...process.env,
        NEXT_OUTPUT: "export",
        ...(apiUrl ? { API_URL: apiUrl } : { CMS_BUILD_FILE: tempContentFile }),
      },
    });
    if (res.status !== 0) process.exit(res.status ?? 1);
  } finally {
    if (fs.existsSync(tempContentFile)) fs.unlinkSync(tempContentFile);
  }

  const outIndex = path.join(frontendDir, "out", "index.html");
  if (!fs.existsSync(outIndex)) {
    throw new Error(`Expected static export at ${outIndex} but it was not generated.`);
  }
  console.log(`Static site built at ${path.join(frontendDir, "out")}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildSite().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
