#!/usr/bin/env node
/**
 * Dependency-free SEO checks for the Pishfactor landing site (Node 18+).
 * Usage: node scripts/seo-check.mjs [siteRoot] [--live]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BAZAAR_APP = "https://cafebazaar.ir/app/ir.pishfactor.app";
const UTM_PREFIX =
  "?utm_source=website&utm_medium=organic&utm_campaign=";
const TITLE_MIN = 15;
const TITLE_MAX = 70;
const DESC_MIN = 70;
const DESC_MAX = 170;
const SUPPORT_WORD_MIN = 600;

const NOT_SHIPPED = [
  { re: /همگام.?سازی\s*ابری|cloud\s*sync|cloud backup/i, label: "cloud sync" },
  { re: /چند\s*گوشی|multi-device|چنددستگاه/i, label: "multi-device" },
  { re: /ورود\s*(با|از)\s*گوگل|google\s*login|حساب\s*گوگل/i, label: "Google login" },
  { re: /پرینتر\s*حرارتی|thermal\s*printer|چاپگر\s*حرارتی/i, label: "thermal printer" },
  { re: /بارکد|barcode/i, label: "barcode" },
  { re: /چند\s*کاربر|multi-user|کار\s*تیمی/i, label: "multi-user" },
  { re: /نسخه\s*وب|web\s*app|وب.?اپ/i, label: "web app" },
  { re: /\bSMS\b|پیامک/i, label: "SMS" },
  { re: /اکسل|excel/i, label: "Excel export" },
  { re: /اینستاگرام|instagram/i, label: "Instagram integration" },
  { re: /ترازنامه|دفتر\s*روزنامه|balance\s*sheet|journal/i, label: "formal accounting" },
];

const NEGATION =
  /ندارد|نمی.?شود|نمی‌شود|نمی.?کند|نیست|خیر|بدون|نه[\s،.]|no\s|not\s|without|does not|doesn't/i;

const errors = [];
const warns = [];

function err(msg) {
  errors.push(msg);
}
function warn(msg) {
  warns.push(msg);
}

function argRoot() {
  const args = process.argv.slice(2).filter((a) => a !== "--live");
  if (args[0]) return path.resolve(args[0]);
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
}

function read(root, rel) {
  const p = path.join(root, rel);
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p, "utf8");
}

function htmlFiles(root) {
  return fs
    .readdirSync(root)
    .filter((f) => f.endsWith(".html"))
    .map((f) => f);
}

function isNoindex(html) {
  return /<meta\s+name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html);
}

function attr(html, selectorRe) {
  const m = html.match(selectorRe);
  return m ? m[1].trim() : "";
}

function stripTags(s) {
  return s
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeBasic(s) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function jsonLdBlocks(html) {
  const re =
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  const out = [];
  let m;
  while ((m = re.exec(html))) out.push(m[1]);
  return out;
}

function parseJsonLd(raw, file) {
  try {
    return JSON.parse(raw);
  } catch (e) {
    err(`${file}: JSON-LD parse error: ${e.message}`);
    return null;
  }
}

function walkLd(node, visit) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    node.forEach((n) => walkLd(n, visit));
    return;
  }
  visit(node);
  if (node["@graph"]) walkLd(node["@graph"], visit);
  for (const v of Object.values(node)) {
    if (v && typeof v === "object") walkLd(v, visit);
  }
}

function visibleFaq(html) {
  const items = [];
  const re =
    /<details class="faq-item">\s*<summary>([\s\S]*?)<\/summary>\s*<div class="faq-item__body">([\s\S]*?)<\/div>/gi;
  let m;
  while ((m = re.exec(html))) {
    items.push({
      q: stripTags(m[1]),
      a: stripTags(m[2]),
    });
  }
  return items;
}

function faqFromLd(ld) {
  const items = [];
  walkLd(ld, (n) => {
    const t = n["@type"];
    const types = Array.isArray(t) ? t : [t];
    if (types.includes("FAQPage") && Array.isArray(n.mainEntity)) {
      for (const q of n.mainEntity) {
        const name = (q.name || "").trim();
        const ans = q.acceptedAnswer || {};
        const text = stripTags(String(ans.text || ""));
        items.push({ q: name, a: text });
      }
    }
  });
  return items;
}

function hasAggregateRating(ld) {
  let found = false;
  walkLd(ld, (n) => {
    if (n.aggregateRating || n["@type"] === "AggregateRating") found = true;
  });
  return found;
}

function bazaarHrefs(html) {
  const hrefs = [];
  const re = /href=["']([^"']*cafebazaar\.ir\/app\/ir\.pishfactor\.app[^"']*)["']/gi;
  let m;
  while ((m = re.exec(html))) hrefs.push(decodeBasic(m[1]));
  return hrefs;
}

function imgAlts(html, file) {
  const re = /<img\b([^>]*)>/gi;
  let m;
  while ((m = re.exec(html))) {
    const attrs = m[1];
    if (!/\balt\s*=/.test(attrs)) err(`${file}: <img> missing alt`);
    else {
      const am = attrs.match(/\balt=["']([^"']*)["']/);
      if (!am || !am[1].trim()) err(`${file}: <img> empty alt`);
    }
  }
}

function flagNotShipped(text, file) {
  for (const { re, label } of NOT_SHIPPED) {
    const global = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
    let m;
    let claimed = false;
    while ((m = global.exec(text))) {
      const start = Math.max(0, m.index - 90);
      const end = Math.min(text.length, m.index + m[0].length + 90);
      const window = text.slice(start, end);
      if (!NEGATION.test(window)) claimed = true;
    }
    if (claimed) {
      warn(`${file}: possible claim of not-shipped feature "${label}" — allowed only as honest negation`);
    }
  }
}

function hostOf(url) {
  try {
    return new URL(url).host;
  } catch {
    return "";
  }
}

function checkPage(root, file, canonicalHostHolder) {
  const html = read(root, file);
  if (html == null) {
    err(`${file}: missing`);
    return { indexable: false, canonical: "" };
  }
  const noindex = isNoindex(html);
  const htmlTag = html.match(/<html\b([^>]*)>/i);
  if (!htmlTag) err(`${file}: missing <html>`);
  else {
    const a = htmlTag[1];
    if (!/\blang=["']fa["']/.test(a)) err(`${file}: html lang must be "fa"`);
    if (!/\bdir=["']rtl["']/.test(a)) err(`${file}: html dir must be "rtl"`);
  }

  const title = attr(html, /<title>([\s\S]*?)<\/title>/i);
  const desc = attr(
    html,
    /<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i
  );
  const h1s = html.match(/<h1\b[^>]*>/gi) || [];
  const canonical = attr(
    html,
    /<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i
  );
  const ogUrl = attr(
    html,
    /<meta\s+property=["']og:url["']\s+content=["']([^"']+)["']/i
  );

  if (!noindex) {
    if (!title) err(`${file}: missing <title>`);
    else if (title.length < TITLE_MIN || title.length > TITLE_MAX) {
      warn(`${file}: title length ${title.length} (sane ${TITLE_MIN}-${TITLE_MAX})`);
    }
    if (!desc) err(`${file}: missing meta description`);
    else if (desc.length < DESC_MIN || desc.length > DESC_MAX) {
      warn(`${file}: meta description length ${desc.length} (sane ${DESC_MIN}-${DESC_MAX})`);
    }
    if (h1s.length !== 1) err(`${file}: expected exactly one <h1>, found ${h1s.length}`);
    if (!canonical) err(`${file}: missing canonical`);
    if (canonical && ogUrl && ogUrl !== canonical) {
      err(`${file}: og:url (${ogUrl}) != canonical (${canonical})`);
    }
    if (canonical && !ogUrl) err(`${file}: missing og:url`);
  } else if (h1s.length !== 1) {
    warn(`${file}: noindex page should still have one h1 (found ${h1s.length})`);
  }

  imgAlts(html, file);

  for (const href of bazaarHrefs(html)) {
    if (!href.startsWith(BAZAAR_APP)) {
      err(`${file}: unexpected Bazaar href ${href}`);
      continue;
    }
    const q = href.slice(BAZAAR_APP.length);
    if (
      !q.startsWith(UTM_PREFIX) ||
      !/[?&]utm_content=/.test(q) ||
      !/[?&]utm_campaign=/.test(q)
    ) {
      err(`${file}: Bazaar link missing required UTMs: ${href}`);
    }
  }

  const blocks = jsonLdBlocks(html);
  const parsed = [];
  for (const raw of blocks) {
    const ld = parseJsonLd(raw, file);
    if (ld) parsed.push(ld);
  }
  for (const ld of parsed) {
    if (hasAggregateRating(ld)) err(`${file}: aggregateRating is not allowed`);
  }

  const vis = visibleFaq(html);
  const ldFaq = parsed.flatMap(faqFromLd);
  if (vis.length || ldFaq.length) {
    if (vis.length !== ldFaq.length) {
      err(`${file}: FAQPage count ${ldFaq.length} != visible FAQ ${vis.length}`);
    } else {
      for (let i = 0; i < vis.length; i++) {
        if (vis[i].q !== ldFaq[i].q || vis[i].a !== ldFaq[i].a) {
          err(
            `${file}: FAQ #${i + 1} schema must match visible text verbatim`
          );
        }
      }
    }
  }

  flagNotShipped(stripTags(html), file);

  if (!noindex && file !== "index.html") {
    const words = stripTags(html).split(/\s+/).filter(Boolean).length;
    if (words < SUPPORT_WORD_MIN) {
      warn(`${file}: support/indexable page has ~${words} words (need ~${SUPPORT_WORD_MIN}+ unique Persian prose or do not publish)`);
    }
  }

  if (canonical) {
    const h = hostOf(canonical);
    if (canonicalHostHolder.host && h && h !== canonicalHostHolder.host) {
      err(`${file}: canonical host ${h} != ${canonicalHostHolder.host}`);
    } else if (h) canonicalHostHolder.host = h;
  }

  return { indexable: !noindex, canonical };
}

async function liveCheck(base) {
  const urls = [base.replace(/\/?$/, "/"), new URL("/robots.txt", base).href, new URL("/sitemap.xml", base).href];
  for (const u of urls) {
    const t0 = Date.now();
    try {
      const res = await fetch(u, { redirect: "follow" });
      const ms = Date.now() - t0;
      const line = `live ${u} -> ${res.status} ~${ms}ms`;
      if (!res.ok) err(line);
      else console.log(line);
    } catch (e) {
      err(`live ${u} failed: ${e.message}`);
    }
  }
}

async function main() {
  const root = argRoot();
  const live = process.argv.includes("--live");
  if (!fs.existsSync(root)) {
    console.error("site root not found:", root);
    process.exit(1);
  }

  const hostHolder = { host: "" };
  const pages = htmlFiles(root);
  if (!pages.includes("index.html")) err("index.html missing");

  const indexable = [];
  for (const f of pages) {
    const r = checkPage(root, f, hostHolder);
    if (r.indexable) indexable.push({ file: f, canonical: r.canonical });
  }

  const cname = (read(root, "CNAME") || "").trim();
  if (!cname) warn("CNAME missing");
  else {
    if (hostHolder.host && cname !== hostHolder.host) {
      err(`CNAME (${cname}) != canonical host (${hostHolder.host})`);
    }
  }

  const robots = read(root, "robots.txt");
  if (robots == null) err("robots.txt missing");
  else {
    const sm = robots.match(/^\s*Sitemap:\s*(\S+)/im);
    if (!sm) err("robots.txt: missing Sitemap line");
    else if (!/^https?:\/\//i.test(sm[1])) err("robots.txt: Sitemap must be an absolute URL");
    else if (hostHolder.host && hostOf(sm[1]) !== hostHolder.host) {
      err(`robots.txt Sitemap host ${hostOf(sm[1])} != canonical host ${hostHolder.host}`);
    }
  }

  const sitemap = read(root, "sitemap.xml");
  if (sitemap == null) err("sitemap.xml missing");
  else {
    const locs = [...sitemap.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map((m) =>
      m[1].trim()
    );
    if (!locs.length) err("sitemap.xml: no <loc> entries");
    for (const { file, canonical } of indexable) {
      if (canonical && !locs.includes(canonical)) {
        err(`sitemap.xml: missing indexable canonical ${canonical} (${file})`);
      }
    }
    for (const f of pages) {
      const html = read(root, f);
      if (html && isNoindex(html)) {
        const hit = locs.some(
          (l) => l.endsWith("/" + f) || l.endsWith(f)
        );
        if (hit) err(`sitemap.xml: must not list noindex page ${f}`);
      }
    }
    if (hostHolder.host) {
      for (const l of locs) {
        if (hostOf(l) && hostOf(l) !== hostHolder.host) {
          err(`sitemap.xml loc host mismatch: ${l}`);
        }
      }
    }
  }

  if (live) {
    const base = hostHolder.host
      ? `https://${hostHolder.host}/`
      : cname
        ? `https://${cname}/`
        : "";
    if (!base) err("--live: cannot determine canonical host");
    else await liveCheck(base);
  }

  for (const w of warns) console.log("WARN", w);
  for (const e of errors) console.log("ERROR", e);
  console.log(
    `seo-check: ${errors.length} error(s), ${warns.length} warning(s)`
  );
  process.exit(errors.length ? 1 : 0);
}

main();
