#!/usr/bin/env node
/**
 * Production bundle for Cloudflare Pages: minify CSS/JS, omit dev-only assets (PNG masters, scripts/).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "dist");

function rmDir(dir) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) rmDir(p);
    else fs.unlinkSync(p);
  }
  fs.rmdirSync(dir);
}

function minifyCss(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>+~])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

function minifyJs(text) {
  return text.replace(/^\s+|\s+$/gm, "").replace(/\n{3,}/g, "\n\n");
}

function copyFile(rel, { transform } = {}) {
  const src = path.join(root, rel);
  const dest = path.join(out, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  let data = fs.readFileSync(src, "utf8");
  if (transform === "css") data = minifyCss(data);
  if (transform === "js") data = minifyJs(data);
  fs.writeFileSync(dest, data);
}

function copyAssetTree(relDir) {
  const skipExt = new Set([".png"]);
  const skipNames = new Set([
    "video-poster.svg",
    "video-poster-portrait.svg",
    "01-hero.svg",
    "02-invoice.svg",
    "03-installments.svg",
    "04-cheques.svg",
    "05-stock.svg",
    "06-reports.svg",
    "qr-placeholder.svg",
    "og-image.svg",
    "promo-video-poster.jpg",
  ]);
  function walk(from, toRel) {
    for (const name of fs.readdirSync(from)) {
      const src = path.join(from, name);
      const rel = path.join(toRel, name).replace(/\\/g, "/");
      if (fs.statSync(src).isDirectory()) {
        walk(src, rel);
        continue;
      }
      const ext = path.extname(name).toLowerCase();
      if (skipExt.has(ext)) continue;
      if (skipNames.has(name)) continue;
      if (name.endsWith(".mp4.bak")) continue;
      const dest = path.join(out, rel);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(src, dest);
    }
  }
  walk(path.join(root, relDir), relDir);
}

const htmlFiles = ["index.html", "about.html", "terms.html", "privacy.html"];
const rootFiles = ["robots.txt", "sitemap.xml", "llms.txt", "_headers", "CNAME", ".nojekyll"];

rmDir(out);
fs.mkdirSync(out, { recursive: true });

for (const f of htmlFiles) copyFile(f);
for (const f of rootFiles) {
  if (fs.existsSync(path.join(root, f))) copyFile(f);
}
copyFile("css/style.css", { transform: "css" });
copyFile("js/main.js", { transform: "js" });
copyAssetTree("assets");
copyAssetTree("images");

const mb = (p) => (fs.statSync(p).size / (1024 * 1024)).toFixed(2);
let bytes = 0;
function sumDir(d) {
  for (const name of fs.readdirSync(d)) {
    const p = path.join(d, name);
    if (fs.statSync(p).isDirectory()) sumDir(p);
    else bytes += fs.statSync(p).size;
  }
}
sumDir(out);
console.log(`dist ready: ${out}`);
console.log(`total: ${(bytes / (1024 * 1024)).toFixed(2)} MB (excludes PNG masters & dev scripts)`);