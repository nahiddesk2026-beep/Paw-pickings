/* ==========================================================================
   COMPARE PAGE RENDERER (Paw Pickings)
   এই ফাইলে কিছু বদলাতে হবে না। নতুন comparison যোগ করবেন js/compare-data.js-এ।
   ========================================================================== */
(function () {
  "use strict";

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function findProduct(id) {
    var all = window.PRODUCTS || [];
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === id) return all[i];
    }
    return null;
  }

  function winners(value) {
    if (value === undefined || value === null) return [];
    return Array.isArray(value) ? value : [value];
  }
  function shareBtn(url, title, cls, label) {
    return '<button type="button" class="share-btn ' + cls + '" data-share-url="' + esc(url) +
      '" data-share-title="' + esc(title) + '" aria-label="Share ' + esc(title) + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"></line><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"></line></svg>' +
      (label ? '<span>' + label + '</span>' : '') + '</button>';
  }
  function renderComparison(c) {
    var items = [];
    (c.products || []).slice(0, 3).forEach(function (id, idx) {
      var p = findProduct(id);
      if (p) items.push({ p: p, idx: idx });
    });
    if (items.length < 2) return "";

    var cols = items.length;
    var badges = c.badges || {};
    var html = "";

    html += '<article class="content-card cmp-card" id="' + esc(c.id) + '" data-pet="' + esc(c.pet || "both") + '">';
    html += '<h2>' + esc(c.title) + '</h2>';
    if (c.intro) html += '<p>' + esc(c.intro) + '</p>';
    html += shareBtn('compare/' + encodeURIComponent(c.id) + '.html?share=table#' + encodeURIComponent(c.id), c.title, 'cmp-share-table', 'Share this table');
    html += '<div class="cmp" style="--cols:' + cols + '">';

    // ---- Sticky head: ছোট ছবি + ছোট নাম ----
    html += '<div class="cmp-head"><div class="cmp-spacer"></div>';
    items.forEach(function (it) {
      var shortName = (c.short && c.short[it.idx]) || it.p.title;
            html += '<div class="cmp-prod" data-pid="' + esc(it.p.id) + '">' +
        '<img src="' + esc(it.p.image) + '" alt="' + esc(it.p.title) + '" loading="lazy" />' +
        '<span class="cmp-name">' + esc(shortName) + '</span>' +
        (badges[it.p.id] ? '<span class="cmp-badge">' + esc(badges[it.p.id]) + '</span>' : '') +
        shareBtn('compare/' + encodeURIComponent(c.id) + '.html?product=' + encodeURIComponent(it.p.id) + '#' + encodeURIComponent(c.id), it.p.title, 'cmp-share-prod', '') +
        '</div>';
    });
    html += '</div>';

    // ---- Rows ----
    var rows = [];
    rows = rows.concat(c.rows || []);

    rows.forEach(function (row) {
      var win = winners(row.winner);
      html += '<div class="cmp-row"><div class="cmp-label">' + esc(row.label) + '</div>';
      items.forEach(function (it) {
        var isWin = win.indexOf(it.idx) !== -1;
                html += '<div class="cmp-cell' + (isWin ? ' is-win' : '') + '" data-pid="' + esc(it.p.id) + '">' +
          esc((row.values || [])[it.idx]) + '</div>';
      });
      html += '</div>';
    });

    // ---- Amazon button row ----
    html += '<div class="cmp-row cmp-row-action"><div class="cmp-label">Where to Check</div>';
    items.forEach(function (it) {
                  html += '<div class="cmp-cell cmp-cell-action" data-pid="' + esc(it.p.id) + '">' +
        '<a class="cmp-btn cmp-btn--view" href="reviews.html?from=compare#' + encodeURIComponent(it.p.id) + '">View Product</a>' +
        '<a class="cmp-btn" href="' + esc(it.p.link) + '" target="_blank" rel="nofollow sponsored noopener">Check on Amazon</a>' +
        '</div>';
    });
    html += '</div>';

    html += '</div>'; // .cmp

    // ---- Verdict ----
    if (c.verdict && c.verdict.length) {
      html += '<div class="cmp-verdict"><h3>Our Verdict</h3><ul class="clean-list">';
      c.verdict.forEach(function (line) { html += '<li>' + esc(line) + '</li>'; });
      html += '</ul></div>';
    }

    // ---- Pros / Cons (products.js-এর details থেকে) ----
    items.forEach(function (it) {
      var d = it.p.details;
      if (!d || ((!d.pros || !d.pros.length) && (!d.cons || !d.cons.length))) return;
      html += '<details class="cmp-more"><summary>Pros &amp; Cons: ' + esc(it.p.title) + '</summary>' +
        '<div class="two-col-grid">';
      html += '<div class="pros-box"><h3>Strengths (Pros)</h3><ul class="clean-list">';
      (d.pros || []).forEach(function (t) { html += '<li>' + esc(t) + '</li>'; });
      html += '</ul></div>';
      html += '<div class="cons-box"><h3>Things to Keep in Mind (Cons)</h3><ul class="clean-list">';
      (d.cons || []).forEach(function (t) { html += '<li>' + esc(t) + '</li>'; });
      html += '</ul></div></div></details>';
    });

    html += '</article>';
    return html;
  }

    /* compare.html: one short card per comparison */
  function renderListCard(c) {
    return '<article class="content-card cmp-card" data-pet="' + esc(c.pet || "both") + '">' +
      '<h2>' + esc(c.title) + '</h2>' +
      (c.intro ? '<p>' + esc(c.intro) + '</p>' : '') +
      '<a class="btn-outline" href="compare/' + encodeURIComponent(c.id) + '.html">View Comparison</a>' +
      '</article>';
  }

  window.renderComparison = renderComparison; /* used by build-pages.js */

  function init() {
    var root = document.getElementById("compare-root");
    if (!root) return;

    var list = window.COMPARISONS || [];
    var pageId = root.getAttribute("data-id");
    var out = "";

    // ফিল্টার বাটন (একাধিক comparison থাকলে)
    if (!pageId && list.length > 1) {
      out += '<div class="cmp-filter" role="group" aria-label="Filter comparisons">' +
        '<button type="button" class="cmp-chip is-active" data-filter="all">All</button>' +
        '<button type="button" class="cmp-chip" data-filter="dogs">Dogs</button>' +
        '<button type="button" class="cmp-chip" data-filter="cats">Cats</button>' +
        '</div>';
    }

        var cards = pageId
      ? list.filter(function (c) { return c.id === pageId; }).slice(0, 1).map(renderComparison).join("")
      : list.map(renderListCard).join("");
    out += cards || '<article class="content-card"><p>Comparisons are coming soon.</p></article>';
    root.innerHTML = out;

    var chips = root.querySelectorAll(".cmp-chip");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var f = chip.getAttribute("data-filter");
        chips.forEach(function (c) { c.classList.toggle("is-active", c === chip); });
        root.querySelectorAll(".cmp-card").forEach(function (card) {
          var pet = card.getAttribute("data-pet");
          card.hidden = !(f === "all" || pet === f || pet === "both");
        });
      });
    });

        // লিংকে #comparison-id থাকলে সেখানে স্ক্রল
    var target = null;
    if (location.hash) {
      target = document.getElementById(location.hash.slice(1));
      if (target) setTimeout(function () { target.scrollIntoView(); }, 50);
    }

    // লিংকে ?product=id থাকলে ওই product-এর column কয়েকবার blink করবে
        // পুরো table-এর share link হলে পুরো card blink করবে
    if (target && new URLSearchParams(location.search).get("share") === "table") {
      target.style.animationDuration = "1100ms";
      target.style.animationIterationCount = "4";   // ৫ বার চাইলে 5
      target.style.animationDelay = "700ms";
      target.classList.add("share-highlight");
      setTimeout(function () {
        target.classList.remove("share-highlight");
        target.style.animationDuration = "";
        target.style.animationIterationCount = "";
        target.style.animationDelay = "";
      }, 6000);
    }

    var pid = new URLSearchParams(location.search).get("product");
    if (pid && target) {
      var PULSES = 4;        // কতবার blink করবে (এই সংখ্যা বদলান)
      var PULSE_MS = 1100;   // একবার blink-এর সময় (1000 = ১ সেকেন্ড)
      var START_MS = 700;    // স্ক্রল শেষ হওয়ার জন্য একটু অপেক্ষা
      var cells = [];
      target.querySelectorAll("[data-pid]").forEach(function (el) {
        if (el.getAttribute("data-pid") === pid) cells.push(el);
      });
      cells.forEach(function (el) {
        el.style.animationDuration = PULSE_MS + "ms";
        el.style.animationIterationCount = String(PULSES);
        el.style.animationDelay = START_MS + "ms";
        el.classList.toggle("from-card", new URLSearchParams(location.search).get("from") === "card");
        el.classList.add("cmp-blink");
      });
      setTimeout(function () {
        cells.forEach(function (el) {
          el.classList.remove("cmp-blink");
          el.style.animationDuration = "";
          el.style.animationIterationCount = "";
          el.style.animationDelay = "";
        });
      }, START_MS + PULSES * PULSE_MS + 400);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();