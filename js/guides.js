/* ==========================================================================
   GUIDES RENDERER + ADVANCED FILTER SYSTEM (Paw Pickings)
   এই ফাইলে সাধারণত কিছু বদলাতে হবে না। নতুন guide যোগ করবেন js/guides-data.js-এ।
   শুধু নতুন Category (যেমন "Health & Wellness") চাইলে নিচের CATEGORY_MAP-এ যোগ করবেন।
   ========================================================================== */
(function () {
  "use strict";

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* popup-এর ভেতরের লেখা: "## " = শিরোনাম, "- " = বুলেট, বাকি সব প্যারাগ্রাফ */
  window.buildGuideBodyHtml = function (guide) {
    var lines = Array.isArray(guide.content) ? guide.content : [guide.content || ""];
    var html = "";
    var inList = false;
    lines.forEach(function (raw) {
      var line = String(raw);
      if (line.indexOf("- ") === 0) {
        if (!inList) { html += '<ul class="guide-list">'; inList = true; }
        html += "<li>" + esc(line.slice(2)) + "</li>";
        return;
      }
      if (inList) { html += "</ul>"; inList = false; }
      if (line.indexOf("## ") === 0) {
        html += '<h3 class="guide-sub">' + esc(line.slice(3)) + "</h3>";
      } else if (line.replace(/\s/g, "") !== "") {
        html += "<p>" + esc(line) + "</p>";
      }
    });
    if (inList) html += "</ul>";
    return html;
  };

  /* ------------------------------------------------------------------------
     CATEGORY LIST (আপনার Dogs / Cats পেজের Category-গুলোই)
     id        = guides-data.js-এর  category: "..."  ঘরে যা লিখবেন
     label     = Filter-এ যে নাম দেখাবে
     ------------------------------------------------------------------------ */
  var CATEGORY_MAP = {
    dogs: [
      { id: "food-treats", label: "Food & Treats" },
      { id: "fountains-bowls", label: "Water Fountains & Bowls" },
      { id: "beds-furniture", label: "Beds & Furniture" },
      { id: "toys", label: "Toys" },
      { id: "grooming", label: "Grooming" },
      { id: "collars-leashes", label: "Collars & Leashes" },
      { id: "travel-carriers", label: "Travel & Carriers" }
    ],
    cats: [
      { id: "fountains-bowls", label: "Water Fountains & Bowls" },
      { id: "cat-trees", label: "Cat Trees" },
      { id: "food-treats", label: "Food & Treats" },
      { id: "toys", label: "Toys" },
      { id: "grooming", label: "Grooming" },
      { id: "travel-carriers", label: "Travel & Carriers" }
    ]
  };

  var grid = document.querySelector(".guides-grid");
  if (!grid) return;

  var DEFAULTS = { type: "all", pet: "all", category: "all", sub: "all", sort: "latest" };
  var state = {};
  var key;
  for (key in DEFAULTS) { if (DEFAULTS.hasOwnProperty(key)) state[key] = DEFAULTS[key]; }

  /* ---------- Guide data কে filter-এর উপযোগী করা ---------- */
  function prettify(id) {
    return String(id).replace(/-/g, " ").replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  function petsOf(petText) {
    var p = String(petText || "").toLowerCase();
    var out = [];
    if (p.indexOf("dog") !== -1) out.push("dogs");
    if (p.indexOf("cat") !== -1) out.push("cats");
    return out;
  }

  var list = (window.GUIDES || []).map(function (g, index) {
    var sub = String(g.subcategory || "").trim();
    return {
      guide: g,
      index: index,                       /* আসল position (Read Guide popup-এর জন্য জরুরি) */
      pets: petsOf(g.pet),
      type: String(g.type || "").toLowerCase(),
      category: String(g.category || "").toLowerCase(),
      sub: sub,
      subKey: sub.toLowerCase(),
      time: Date.parse(g.date) || 0,
      pop: Number(g.popularity) || 0
    };
  });

  /* ---------- Card ---------- */
  function buildCard(item) {
    var g = item.guide;
    var thumb = g.image
      ? '<img src="' + esc(g.image) + '" alt="' + esc(g.imageAlt || g.title) + '" loading="lazy" />'
      : '<span class="guide-thumb-fallback" aria-hidden="true">&#128062;</span>';
    var meta = esc(g.pet || "") + (g.readTime ? " &bull; " + esc(g.readTime) + " min read" : "");

    return (
      '<article class="guide-card">' +
        '<div class="guide-thumb">' + thumb + "</div>" +
        '<div class="guide-body">' +
          '<span class="guide-meta">' + meta + "</span>" +
          '<h2 class="guide-title">' + esc(g.title) + "</h2>" +
          '<p class="guide-excerpt">' + esc(g.excerpt) + "</p>" +
          '<button type="button" class="btn-outline" data-guide-index="' + item.index +
            '" data-guide-title="' + esc(g.title) + '">Read Guide</button>' +
        "</div>" +
      "</article>"
    );
  }

  var EMPTY_HTML =
    '<div class="gf-empty" role="status">' +
      '<div class="gf-empty-icon" aria-hidden="true">&#128062;</div>' +
      "<h3>No Articles Found</h3>" +
      "<p>We couldn't find any guides that match these filters. Try changing a filter or start fresh.</p>" +
      '<button type="button" class="btn-outline gf-empty-reset">Reset Filters</button>' +
    "</div>";

  /* ---------- Filter elements (না থাকলে সব guide সোজা দেখাবে) ---------- */
  var elType = document.getElementById("gf-type");
  var elPet = document.getElementById("gf-pet");
  var elCategory = document.getElementById("gf-category");
  var elSub = document.getElementById("gf-sub");
  var elSort = document.getElementById("gf-sort");
  var elReset = document.getElementById("gf-reset");
  var elCount = document.getElementById("gf-count");
  var hasFilters = !!(elType && elPet && elCategory && elSub && elSort);

  /* ---------- Matching ---------- */
  function matches(item) {
    if (state.type !== "all" && item.type !== state.type) return false;
    if (state.pet !== "all" && item.pets.indexOf(state.pet) === -1) return false;
    if (state.category !== "all" && item.category !== state.category) return false;
    if (state.sub !== "all" && item.subKey !== state.sub) return false;
    return true;
  }

  function sorted(items) {
    var arr = items.slice();
    arr.sort(function (a, b) {
      if (state.sort === "oldest") return (a.time - b.time) || (b.index - a.index);
      if (state.sort === "popular") return (b.pop - a.pop) || (b.time - a.time) || (a.index - b.index);
      return (b.time - a.time) || (a.index - b.index);   /* latest */
    });
    return arr;
  }

  /* ---------- Dynamic Category / Subcategory options ---------- */
  function getCategoryOptions() {
    var pets = state.pet === "all" ? ["dogs", "cats"] : [state.pet];
    var seen = {};
    var out = [];
    pets.forEach(function (p) {
      (CATEGORY_MAP[p] || []).forEach(function (c) {
        if (!seen[c.id]) { seen[c.id] = true; out.push({ value: c.id, label: c.label }); }
      });
    });
    /* data-তে এমন Category থাকলে যা CATEGORY_MAP-এ নেই, সেটাও নিজে থেকে যোগ হবে */
    list.forEach(function (item) {
      if (!item.category || seen[item.category]) return;
      var inScope = state.pet === "all" || item.pets.indexOf(state.pet) !== -1;
      if (inScope) { seen[item.category] = true; out.push({ value: item.category, label: prettify(item.category) }); }
    });
    return out;
  }

  function getSubOptions() {
    if (state.category === "all") return [];
    var seen = {};
    var out = [];
    list.forEach(function (item) {
      if (item.category !== state.category || !item.sub) return;
      if (state.pet !== "all" && item.pets.indexOf(state.pet) === -1) return;
      if (!seen[item.subKey]) { seen[item.subKey] = true; out.push({ value: item.subKey, label: item.sub }); }
    });
    out.sort(function (a, b) { return a.label.localeCompare(b.label); });
    return out;
  }

  function hasValue(options, value) {
    for (var i = 0; i < options.length; i++) { if (options[i].value === value) return true; }
    return false;
  }

  /* ---------- UI sync ---------- */
  function setActivePill(group, value) {
    var btns = group.querySelectorAll(".gf-pill");
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute("data-value") === value;
      btns[i].classList.toggle("is-active", on);
      btns[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function fillSelect(select, options, allLabel, selected) {
    var html = '<option value="all">' + esc(allLabel) + "</option>";
    options.forEach(function (o) {
      html += '<option value="' + esc(o.value) + '">' + esc(o.label) + "</option>";
    });
    select.innerHTML = html;
    select.value = selected;
  }

  function syncControls() {
    var cats = getCategoryOptions();
    if (state.category !== "all" && !hasValue(cats, state.category)) state.category = "all";
    var subs = getSubOptions();
    if (state.sub !== "all" && !hasValue(subs, state.sub)) state.sub = "all";

    setActivePill(elType, state.type);
    setActivePill(elPet, state.pet);
    fillSelect(elCategory, cats, "All Categories", state.category);
    fillSelect(elSub, subs, "All Subcategories", state.sub);
    elSub.disabled = subs.length === 0;
    elSort.value = state.sort;
  }

  /* ---------- Render ---------- */
  function render() {
    var result = sorted(list.filter(matches));
    if (!list.length) {
      grid.innerHTML = "<p>Guides are coming soon.</p>";
    } else if (!result.length) {
      grid.innerHTML = EMPTY_HTML;
    } else {
      grid.innerHTML = result.map(buildCard).join("");
    }
    if (elCount) {
      elCount.textContent = list.length
        ? "Showing " + result.length + " of " + list.length + (list.length === 1 ? " guide" : " guides")
        : "";
    }
  }

  function update() {
    if (hasFilters) syncControls();
    render();
  }

  function resetAll() {
    var k;
    for (k in DEFAULTS) { if (DEFAULTS.hasOwnProperty(k)) state[k] = DEFAULTS[k]; }
    update();
  }

  /* ---------- Events ---------- */
  if (hasFilters) {
    elType.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".gf-pill") : null;
      if (!btn) return;
      state.type = btn.getAttribute("data-value");
      update();
    });

    elPet.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".gf-pill") : null;
      if (!btn) return;
      state.pet = btn.getAttribute("data-value");
      update();                      /* Category/Subcategory তালিকা নিজে থেকে বদলে যাবে */
    });

    elCategory.addEventListener("change", function () {
      state.category = elCategory.value;
      state.sub = "all";
      update();
    });

    elSub.addEventListener("change", function () {
      state.sub = elSub.value;
      update();
    });

    elSort.addEventListener("change", function () {
      state.sort = elSort.value;
      update();
    });

    if (elReset) elReset.addEventListener("click", resetAll);
  }

  /* "No Articles Found" বক্সের ভেতরের Reset বাটন */
  grid.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(".gf-empty-reset")) resetAll();
  });

  update();
})();