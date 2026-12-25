/* ==========================================================================
   Paw Pickings: build-pages.js
   Creates one review page per product, plus sitemap.xml and robots.txt.
   Run from the project folder:   node build-pages.js
   ========================================================================== */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

/* CHANGE THIS after you buy your domain (no slash at the end) */
const SITE_URL = "https://YOUR-SITE-URL";

const ROOT = __dirname;
const OUT_DIR = path.join(ROOT, "review");
const CONTENT_DIR = path.join(ROOT, "content", "reviews");

/* ---------- 1. Load every js/products*.js file ---------- */
function loadProducts() {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  fs.readdirSync(path.join(ROOT, "js"))
    .filter((f) => /^products.*\.js$/.test(f))
    .forEach((f) => vm.runInContext(fs.readFileSync(path.join(ROOT, "js", f), "utf8"), sandbox));
  return sandbox.window.PRODUCTS || [];
}

/* ---------- 2. Small helpers ---------- */
const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function inline(text) {
  return esc(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
}

/* Turns the simple text format (## headings, - bullets, paragraphs) into HTML */
function markdown(src) {
  const out = [];
  let list = null, tag = "ul", cls = "", para = [];
  const flushPara = () => { if (para.length) { out.push("<p>" + inline(para.join(" ")) + "</p>"); para = []; } };
  const flushList = () => { if (list) { out.push("<" + tag + ' class="details-list' + cls + '">' + list.map((i) => "<li>" + inline(i) + "</li>").join("") + "</" + tag + ">"); list = null; } };
  src.split(/\r?\n/).forEach((raw) => {
    const line = raw.trim();
    if (!line) { flushPara(); flushList(); return; }
    let m;
    if ((m = line.match(/^##\s+(.*)/))) {
      flushPara(); flushList();
      const h = m[1].trim().toLowerCase();
      cls = h === "pros" ? " details-list--pros" : h === "cons" ? " details-list--cons" : "";
      out.push("<h2>" + inline(m[1]) + "</h2>"); return;
    }
    if ((m = line.match(/^###\s+(.*)/))) { flushPara(); flushList(); out.push("<h3>" + inline(m[1]) + "</h3>"); return; }
    if ((m = line.match(/^([-*]|\d+\.)\s+(.*)/))) {
      const t = /\d/.test(m[1]) ? "ol" : "ul";
      flushPara(); if (list && t !== tag) flushList();
      tag = t; (list = list || []).push(m[2]); return;
    }
    flushList(); para.push(line);
  });
  flushPara(); flushList();
  return out.join("\n");
}

/* Top of the .md file: "key: value" lines, then a line with ---, then the article */
function readContent(file) {
  const text = fs.readFileSync(file, "utf8");
  const parts = text.split(/\r?\n---\s*\r?\n/);
  const meta = {};
  let body = text;
  if (parts.length > 1) {
    body = parts.slice(1).join("\n---\n");
    parts[0].split(/\r?\n/).forEach((l) => {
      const m = l.match(/^(\w+):\s*(.*)$/);
      if (m) meta[m[1]] = m[2].trim();
    });
  }
  return { meta, body };
}

function scoreOf(p) {
  const b = p.pawBreakdown;
  if (!b) return null;
  const v = ["quality", "value", "safety", "durability"].map((k) => Number(b[k])).filter((n) => !isNaN(n));
  if (!v.length) return null;
  return Math.round((v.reduce((a, c) => a + c, 0) / v.length) * 10) / 10;
}

function ratingBox(p) {
  const b = p.pawBreakdown, score = scoreOf(p);
  if (!b || score === null) return "";
  const rows = [["quality", "Quality"], ["value", "Value"], ["safety", "Safety"], ["durability", "Durability"]]
    .filter(([k]) => !isNaN(Number(b[k])))
    .map(([k, label]) => {
      const n = Math.max(0, Math.min(10, Number(b[k])));
      return '<div class="paw-bar-row"><span class="paw-bar-label">' + label + '</span>' +
        '<span class="paw-bar-track"><span class="paw-bar-fill" style="width:' + n * 10 + '%"></span></span>' +
        '<span class="paw-bar-num">' + n + '</span></div>';
    }).join("");
  return '<div class="paw-rating"><div class="paw-rating-head">' +
    '<span class="paw-rating-title"><img src="images/logo.png" alt="" class="paw-rating-logo" width="26" height="26" /> Paw Pickings Rating</span>' +
    '<span class="paw-rating-score">' + score + '<small>/10</small></span></div>' + rows +
    (p.pawNote ? '<p class="paw-note">' + esc(p.pawNote) + '</p>' : "") + "</div>";
}

/* ---------- 3. Build one page ---------- */
function buildPage(template, p, all, content) {
  const url = SITE_URL + "/review/" + p.id + ".html";
  const title = p.title + " Review | Paw Pickings";
  const desc = content.meta.description ||
    ("Research-based review of the " + p.title + ": pros, cons and who it suits, based on manufacturer claims, customer reviews and published data.");
  const verdict = content.meta.verdict || p.pawNote || "";
  const updated = content.meta.updated ? "Last researched: " + esc(content.meta.updated) : "";

  const head =
    '<base href="../" />\n  <title>' + esc(title) + '</title>\n' +
    '  <meta name="description" content="' + esc(desc) + '" />\n' +
    '  <link rel="canonical" href="' + url + '" />\n\n' +
    '  <meta property="og:type" content="article" />\n' +
    '  <meta property="og:site_name" content="Paw Pickings" />\n' +
    '  <meta property="og:title" content="' + esc(title) + '" />\n' +
    '  <meta property="og:description" content="' + esc(desc) + '" />\n' +
    '  <meta property="og:url" content="' + url + '" />\n' +
    '  <meta property="og:image" content="' + SITE_URL + "/" + esc(p.image || "images/banner/og-image.jpg") + '" />\n\n' +
    '  <meta name="twitter:card" content="summary_large_image" />\n' +
    '  <meta name="twitter:title" content="' + esc(title) + '" />\n' +
    '  <meta name="twitter:description" content="' + esc(desc) + '" />\n  \n  ';

  const related = all.filter((o) => o.id !== p.id && o.fullReview && o.category === p.category)
    .slice(0, 3)
    .map((o) => '<li><a href="review/' + esc(o.id) + '.html">' + esc(o.title) + '</a></li>').join("");

  const main =
    '<main>\n    <section class="page-section">\n      <div class="container">\n' +
    '        <nav class="review-breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a> &rsaquo; <a href="reviews.html">Reviews</a> &rsaquo; <span>' + esc(p.title) + '</span></nav>\n' +
    '        <article class="content-card review-page">\n' +
        ratingBox(p) + "\n" +
    '          <div class="review-media product-media" data-product-id="' + esc(p.id) + '"></div>\n' +
    '          <div class="review-actions">\n' +
    '            <a class="btn-amazon" href="' + esc(p.link || "#") + '" target="_blank" rel="nofollow sponsored noopener">Check Price on Amazon</a>\n' +
    (updated ? '            <p class="review-updated">' + updated + '</p>\n' : "") +
    '          </div>\n' +
    (verdict ? '          <p class="review-verdict">' + esc(verdict) + '</p>\n' : "") +
    '          <div class="review-body">\n' + markdown(content.body) + '\n          </div>\n' +
    '          <p class="review-method">This is a research-based review, not a hands-on test. <a href="about.html#how-we-research">See how we research</a>.</p>\n' +
    '        </article>\n' +
    (related ? '        <article class="content-card"><h2>More reviews</h2><ul class="details-list">' + related + '</ul></article>\n' : "") +
    '      </div>\n    </section>\n  </main>';

  let html = template;
  html = html.replace(/<title>[\s\S]*?(?=<link rel="preconnect")/, head);
  html = html.replace(/<body data-page="[^"]*">/, '<body data-page="review">');
  html = html.replace(/<h1 class="hero-title[\s\S]*?<\/h1>/,
  '<h1 class="hero-title hero-title--fly" style="font-size:clamp(1.8rem,4.5vw,3rem);">\n  <span class="fly-line">' + esc(p.title) + '</span>\n  <span class="fly-line">Review</span>\n</h1>');
  html = html.replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/,
  '<p class="hero-subtitle">Pros, cons and who each product suits.</p>');
  html = html.replace(/<main>[\s\S]*?<\/main>/, main);
  html = html.replace('<script src="js/script.js"></script>', '<script src="js/compare-data.js"></script>\n  <script src="js/script.js"></script>');
  return html;
}
/* ---------- Comparison pages: compare/<id>.html ---------- */
function buildComparePages() {
  const sandbox = { window: {}, document: { readyState: "complete", getElementById: () => null } };
  sandbox.window.PRODUCTS = loadProducts();
  vm.createContext(sandbox);
  ["compare-data.js", "compare.js"].forEach((f) =>
    vm.runInContext(fs.readFileSync(path.join(ROOT, "js", f), "utf8"), sandbox));

  const dir = path.join(ROOT, "compare");
  const template = fs.readFileSync(path.join(ROOT, "compare.html"), "utf8");
  fs.mkdirSync(dir, { recursive: true });
  fs.readdirSync(dir).filter((f) => f.endsWith(".html")).forEach((f) => fs.unlinkSync(path.join(dir, f)));

  const ids = [];
  (sandbox.window.COMPARISONS || []).forEach((c) => {
    if (ids.includes(c.id)) { console.log("WARNING: same comparison id used twice: " + c.id + " (second one skipped)."); return; }
    const table = sandbox.window.renderComparison(c);
    if (!table) { console.log("WARNING: " + c.id + " needs at least 2 correct product ids (skipped)."); return; }

    const url = SITE_URL + "/compare/" + c.id + ".html";
    const title = esc(c.title + " | Paw Pickings");
    const desc = esc(c.intro || c.title + ": side-by-side comparison with pros, cons and a clear verdict.");
    const head =
      '<base href="../" />\n  <title>' + title + '</title>\n' +
      '  <meta name="description" content="' + desc + '" />\n' +
      '  <link rel="canonical" href="' + url + '" />\n' +
      '  <meta property="og:type" content="article" />\n' +
      '  <meta property="og:title" content="' + title + '" />\n' +
      '  <meta property="og:description" content="' + desc + '" />\n' +
      '  <meta property="og:url" content="' + url + '" />\n' +
      '  <meta property="og:image" content="' + SITE_URL + '/images/banner/og-image.jpg" />\n  ';

    const html = template
      .replace(/<title>[\s\S]*?(?=<link rel="preconnect")/, () => head)
      .replace(/<h1 class="hero-title[\s\S]*?<\/h1>/, () =>
        '<h1 class="hero-title hero-title--fly" style="font-size:clamp(1.8rem,4.5vw,3rem);">' + esc(c.title) + '</h1>')
      .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/, () => '<p class="hero-subtitle">' + desc + '</p>')
      .replace('<div id="compare-root"></div>', () => '<div id="compare-root" data-id="' + esc(c.id) + '">' + table + '</div>');
    fs.writeFileSync(path.join(dir, c.id + ".html"), html);
    ids.push(c.id);
  });
  console.log("Comparison pages built: " + ids.length);
  return ids;
}
/* ---------- Guide pages: guide/<id>.html ---------- */
function buildGuidePages() {
  const sandbox = { window: {}, document: { querySelector: () => null } };
  vm.createContext(sandbox);
  ["guides-data.js", "guides.js"].forEach((f) =>
    vm.runInContext(fs.readFileSync(path.join(ROOT, "js", f), "utf8"), sandbox));

  const dir = path.join(ROOT, "guide");
  const template = fs.readFileSync(path.join(ROOT, "pet-care.html"), "utf8");
  fs.mkdirSync(dir, { recursive: true });
  fs.readdirSync(dir).filter((f) => f.endsWith(".html")).forEach((f) => fs.unlinkSync(path.join(dir, f)));

  const ids = [];
  (sandbox.window.GUIDES || []).forEach((g) => {
    if (!g.id || ids.includes(g.id)) { console.log("WARNING: guide needs its own id (skipped): " + g.title); return; }

    const url = SITE_URL + "/guide/" + g.id + ".html";
    const title = esc(g.title + " | Paw Pickings");
    const desc = esc(g.excerpt || g.title);
    const head =
      '<base href="../" />\n  <title>' + title + '</title>\n' +
      '  <meta name="description" content="' + desc + '" />\n' +
      '  <link rel="canonical" href="' + url + '" />\n' +
      '  <meta property="og:type" content="article" />\n' +
      '  <meta property="og:title" content="' + title + '" />\n' +
      '  <meta property="og:description" content="' + desc + '" />\n' +
      '  <meta property="og:url" content="' + url + '" />\n' +
      '  <meta property="og:image" content="' + SITE_URL + "/" + esc(g.image || "images/banner/og-image.jpg") + '" />\n  ';

    const body = sandbox.window.buildGuideBodyHtml(g)
      .replace(/class="guide-list"/g, 'class="details-list"')
      .replace(/<h3 class="guide-sub">/g, "<h2>").replace(/<\/h3>/g, "</h2>");

    const main =
      '<main>\n    <section class="page-section">\n      <div class="container">\n' +
      '        <nav class="review-breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a> &rsaquo; <a href="pet-care.html">Pet Care</a> &rsaquo; <span>' + esc(g.title) + '</span></nav>\n' +
      '        <article class="content-card review-page">\n' +
      (g.image ? '          <img src="' + esc(g.image) + '" alt="' + esc(g.imageAlt || g.title) + '" style="display:block;width:100%;max-width:520px;margin:0 auto 14px;border-radius:var(--radius-md);" />\n' : "") +
      '          <p class="review-updated">' + esc(g.pet || "") + (g.readTime ? " &bull; " + esc(g.readTime) + " min read" : "") + '</p>\n' +
      '          <div class="review-body">' + body + '</div>\n' +
      '          <p class="review-method">This guide is for general information only and is not a substitute for advice from your veterinarian.</p>\n' +
      '          <a href="reviews.html" class="btn-yellow">Browse Recommended Gear</a>\n' +
      '        </article>\n      </div>\n    </section>\n  </main>';

    const html = template
      .replace(/<title>[\s\S]*?(?=<link rel="preconnect")/, () => head)
      .replace(/<h1 class="hero-title[\s\S]*?<\/h1>/, () =>
        '<h1 class="hero-title hero-title--fly" style="font-size:clamp(1.8rem,4.5vw,3rem);">' + esc(g.title) + '</h1>')
      .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/, () => '<p class="hero-subtitle">' + desc + '</p>')
      .replace(/<main>[\s\S]*?<\/main>/, () => main);
    fs.writeFileSync(path.join(dir, g.id + ".html"), html);
    ids.push(g.id);
  });
  console.log("Guide pages built: " + ids.length);
  return ids;
}
/* ---------- 4. Run ---------- */
const template = fs.readFileSync(path.join(ROOT, "terms.html"), "utf8");
const products = loadProducts();

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".html")).forEach((f) => fs.unlinkSync(path.join(OUT_DIR, f)));

const built = [];
products.forEach((p) => {
  const file = path.join(CONTENT_DIR, p.id + ".md");
  const hasFile = fs.existsSync(file);
  if (p.fullReview && !hasFile) console.log("WARNING: " + p.id + " has fullReview: true but content/reviews/" + p.id + ".md is missing (skipped).");
  if (!p.fullReview && hasFile) console.log("NOTE: content/reviews/" + p.id + ".md exists, but add  fullReview: true  to this product in products.js.");
  if (!p.fullReview || !hasFile) return;
  fs.writeFileSync(path.join(OUT_DIR, p.id + ".html"), buildPage(template, p, products, readContent(file)));
  built.push(p.id);
});

const pages = ["index", "about", "reviews", "compare", "dogs", "cats", "pet-care", "contact", "affiliate-disclosure", "terms", "privacy-policy"]
  .map((n) => (n === "index" ? "/" : "/" + n + ".html")).concat(built.map((id) => "/review/" + id + ".html"))
  .concat(buildComparePages().map((id) => "/compare/" + id + ".html"))
  .concat(buildGuidePages().map((id) => "/guide/" + id + ".html"));
fs.writeFileSync(path.join(ROOT, "sitemap.xml"),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  pages.map((u) => "  <url><loc>" + SITE_URL + u + "</loc></url>").join("\n") + "\n</urlset>\n");
if (!fs.existsSync(path.join(ROOT, "robots.txt"))) {
  fs.writeFileSync(path.join(ROOT, "robots.txt"), "User-agent: *\nAllow: /\n\nSitemap: " + SITE_URL + "/sitemap.xml\n");
}
console.log("Done. Review pages built: " + built.length + (built.length ? " (" + built.join(", ") + ")" : ""));