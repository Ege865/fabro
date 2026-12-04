#!/usr/bin/env node
/**
 * Prepares a checkout for the static GitHub Pages build.
 *
 * DESTRUCTIVE: removes the server-only routes (auth, panel, API) from the
 * working tree and drops in the preview pages from /pages-preview. It is meant
 * for the throwaway CI checkout. Locally it refuses to run unless you pass
 * --i-know-this-deletes-routes (use a separate clone for that).
 *
 *   node scripts/prepare-pages.mjs && FABRO_STATIC_EXPORT=1 npx next build   → out/
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const ok = process.env.CI === "true" || process.argv.includes("--i-know-this-deletes-routes");
if (!ok) {
  console.error("Bu betik sunucu rotalarını siler; yalnızca CI'da ya da ayrı bir kopyada çalıştır.");
  process.exit(1);
}

const app = path.join(root, "src", "app");
for (const dir of ["(auth)", "panel", "api", "s"]) {
  fs.rmSync(path.join(app, dir), { recursive: true, force: true });
  console.log(`- kaldırıldı: src/app/${dir}`);
}

// Panel components import the removed server actions; the static site never uses them.
fs.rmSync(path.join(root, "src", "components", "panel"), { recursive: true, force: true });
console.log("- kaldırıldı: src/components/panel");

const previews = path.join(root, "pages-preview");
for (const route of ["giris", "kayit", "panel"]) {
  const target = path.join(app, "(site)", route);
  fs.mkdirSync(target, { recursive: true });
  fs.copyFileSync(path.join(previews, route, "page.tsx"), path.join(target, "page.tsx"));
  console.log(`+ önizleme: src/app/(site)/${route}/page.tsx`);
}
