#!/usr/bin/env node
/**
 * Builds the static marketing site from the committed code and publishes it
 * to the `gh-pages` branch of `origin`. Your working tree is never touched:
 * the build runs in a temporary copy.
 *
 *   npm run deploy:pages
 *
 * The site is served at https://<owner>.github.io/<repo>/ ; the base path is
 * taken from the origin URL.
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const sh = (cmd, cwd = process.cwd(), env = {}) =>
  execSync(cmd, { cwd, stdio: "inherit", env: { ...process.env, ...env } });
const out = (cmd) => execSync(cmd, { encoding: "utf8" }).trim();

const remote = out("git remote get-url origin");
const repo = remote.replace(/\.git$/, "").split("/").pop();
if (!repo) throw new Error("origin remote bulunamadı");
const basePath = repo.endsWith(".github.io") ? "" : `/${repo}`;
const sha = out("git rev-parse --short HEAD");
if (out("git status --porcelain")) console.warn("! Commit edilmemiş değişiklikler yayına girmez (yalnızca HEAD derlenir).");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "fabro-pages-"));
console.log(`→ ${sha} derleniyor: ${tmp}`);
try {
  sh(`git archive HEAD | tar -x -C "${tmp}"`);
  try {
    sh(`cp -cR node_modules "${tmp}/node_modules"`); // APFS clone: instant on macOS
  } catch {
    sh("npm ci --no-audit --no-fund", tmp);
  }
  sh("node scripts/prepare-pages.mjs --i-know-this-deletes-routes", tmp);
  sh("npx next build", tmp, { FABRO_STATIC_EXPORT: "1", FABRO_BASE_PATH: basePath, NEXT_TELEMETRY_DISABLED: "1" });

  const dist = path.join(tmp, "out");
  fs.writeFileSync(path.join(dist, ".nojekyll"), "");
  sh("git init -q -b gh-pages", dist);
  sh("git add -A", dist);
  sh(`git -c user.name="FABRO deploy" -c user.email="deploy@users.noreply.github.com" commit -q -m "Deploy ${sha}"`, dist);
  sh(`git push -q --force "${remote}" gh-pages`, dist);
  console.log(`✓ Yayınlandı: gh-pages ← ${sha}`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
