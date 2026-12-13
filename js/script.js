/* ==========================================================================
   Paw Pickings — MAIN JAVASCRIPT
   Handles: Mobile Menu, Dropdowns, Product Rendering, Live Search,
            Category Filters, Subscribe Form, Contact Form, 3-Dot Footer Panel.
   ========================================================================== */

/* ===== SOCIAL MEDIA LINKS (ADD YOUR LINKS BELOW) =====
   Paste your full page URL inside the quotes "" for any platform you use.
   Leave "" empty to hide that icon. Delete a line to remove it completely.
   All 6 icons are hidden until at least one link is filled in. */
var SOCIAL_LINKS = [
  { name: "Facebook",  url: "" },
  { name: "Instagram", url: "" },
  { name: "Pinterest", url: "" },
  { name: "YouTube",   url: "" },
  { name: "TikTok",    url: "" },
  { name: "X",         url: "" }
];
/* ===== END SOCIAL MEDIA LINKS ===== */

/* ===== CONTACT FORM CONNECTION (PASTE YOUR GOOGLE APPS SCRIPT LINK BELOW) =====
   Put your Web app link between the quotes "". It ends with /exec
   Example: "https://script.google.com/macros/s/XXXXXXXX/exec"
   Leave "" empty and the contact form shows a "not available right now" message. */
var CONTACT_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyo04j0TckazlOkQp4enCtv2ScnA8PyfZoI99dOeq_Iif507DCadr6i1-hWPSS6Bgzvbw/exec";
/* ===== END CONTACT FORM CONNECTION ===== */


/* ===== SUBSCRIBE FORM CONNECTION (PASTE YOUR SUBSCRIBE APPS SCRIPT LINK BELOW) ===== */
var SUBSCRIBE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwYKHyp2DPhObGftljmLk_en_CUhE8A-cn3Yx6ykJY8b02u7njuvhUrbnmYLzr9R3X6/exec";
/* ===== END SUBSCRIBE FORM CONNECTION ===== */

document.addEventListener("DOMContentLoaded", function () {
  loadProductsThenInit(function () {
    initNavigation();
    initHeaderSubscribe();
    highlightActiveNav();
    renderProductsOnPage();
    initReviewsPetDropdowns(); 
    initSearchForm();
    initSubscribeForm();
    initContactForm();
    initThreeDotPanel();
    initFaqAccordion();
    initFaqMorePopup();
    initGuideReader();
    initProductDetailsToggle();
    initMediaSliders();
    initImageLightbox();
    initVideoPlayingState();
    initMediaAutoSlide();
    initProductShare();
    initSocialLinks();
  });
});

/* --------------------------------------------------------------------------
   1. MOBILE HAMBURGER MENU & DROPDOWN MENUS
   -------------------------------------------------------------------------- */
function initNavigation() {
  buildNavSubDropdowns();
  var menuToggle = document.getElementById("menu-toggle");
  var mainNav = document.getElementById("main-nav");
  var dropdownTriggers = document.querySelectorAll(".dropdown-trigger");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", function (event) {
      event.stopPropagation();
      var isOpen = mainNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  /* Toggle Dogs & Cats dropdown sub-menus on tap/click */
  dropdownTriggers.forEach(function (trigger) {
    trigger.addEventListener("click", function (event) {
      event.stopPropagation();
      var parentItem = trigger.closest(".nav-item-dropdown");
      var wasExpanded = parentItem.classList.contains("is-expanded");

      /* Close other open dropdowns first */
      document.querySelectorAll(".nav-item-dropdown.is-expanded").forEach(function (item) {
        item.classList.remove("is-expanded");
        var btn = item.querySelector(".dropdown-trigger");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });

      if (!wasExpanded) {
        parentItem.classList.add("is-expanded");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* Close mobile menu & dropdowns when a navigation link is tapped */
  if (mainNav) {
    mainNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mainNav.classList.remove("is-open");
        if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
        document.querySelectorAll(".nav-item-dropdown.is-expanded").forEach(function (item) {
          item.classList.remove("is-expanded");
        });
      });
    });
  }

  /* Close menu & dropdowns when clicking anywhere outside */
  document.addEventListener("click", function (event) {
    if (mainNav && !mainNav.contains(event.target) && event.target !== menuToggle) {
      mainNav.classList.remove("is-open");
      if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
    }

    document.querySelectorAll(".nav-item-dropdown.is-expanded").forEach(function (item) {
      if (!item.contains(event.target)) {
        item.classList.remove("is-expanded");
        var btn = item.querySelector(".dropdown-trigger");
        if (btn) btn.setAttribute("aria-expanded", "false");
      }
    });
  });
}

/* Highlight active top-level menu item based on current page */
function highlightActiveNav() {
  var currentPage = document.body.getAttribute("data-page") || "home";
  var navLinks = document.querySelectorAll("[data-nav-page]");

  navLinks.forEach(function (el) {
    if (el.getAttribute("data-nav-page") === currentPage) {
      el.classList.add("is-active");
    }
  });
}

/* --------------------------------------------------------------------------
   2. RENDER PRODUCT CARDS FROM js/products.js
   -------------------------------------------------------------------------- */
var activeCategoryFilter = "all";
var activeSubcategoryFilter = "all";
var activeUseFilter = "all";
var activeTopPicks = false;
var activeSearchQuery = "";

function renderProductsOnPage() {
  var grid = document.getElementById("product-grid");
  if (!grid || !Array.isArray(window.PRODUCTS)) return;

  var pageType = document.body.getAttribute("data-page") || "home";

  /* Read optional search query from URL (?q=...) */
  var urlParams = new URLSearchParams(window.location.search);
  var urlQuery = urlParams.get("q");
  if (urlQuery) {
    activeSearchQuery = urlQuery.trim();
    var searchInput = document.getElementById("search-input");
    if (searchInput) searchInput.value = activeSearchQuery;
  }

  /* Read optional subcategory hash (e.g. dogs.html#toys) */
   if (window.location.hash) {
    var hashValue = window.location.hash.replace("#", "").toLowerCase();
    if (hashValue && hashValue !== "subscribe") {
      var hashParts = hashValue.split(":");
      activeSubcategoryFilter = hashParts[0];
      if (hashParts[1] === "indoor" || hashParts[1] === "outdoor") {
        activeUseFilter = hashParts[1];
      }
    }
  }

  /* Wire up category/subcategory filter buttons if present on this page */
  var filterButtons = document.querySelectorAll("[data-filter]");
  filterButtons.forEach(function (btn) {
    if (btn.getAttribute("data-filter") === activeSubcategoryFilter) {
      filterButtons.forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
    }

    btn.addEventListener("click", function () {
      filterButtons.forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");

      var filterValue = btn.getAttribute("data-filter");
     if (pageType === "reviews") {
  activeCategoryFilter = filterValue;
  activeSubcategoryFilter = "all";
  activeUseFilter = "all";
  activeTopPicks = false;
} else {
        activeSubcategoryFilter = filterValue;
      }
      drawFilteredProducts(grid, pageType);
    });
  });

  /* Re-filter if user clicks a dropdown subcategory link while already on dogs/cats */
    /* Indoor / Outdoor filter buttons (page) */
  var useButtons = document.querySelectorAll("[data-use-filter]");
  function syncUseButtons() {
    useButtons.forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-use-filter") === activeUseFilter);
    });
  }
  useButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeUseFilter = btn.getAttribute("data-use-filter");
      syncUseButtons();
      drawFilteredProducts(grid, pageType);
    });
  });
  syncUseButtons();

  /* Re-filter when a Dogs/Cats popup link is clicked (e.g. dogs.html#toys:indoor) */
  window.addEventListener("hashchange", function () {
    var newHash = window.location.hash.replace("#", "").toLowerCase();
    if (newHash) {
      var newParts = newHash.split(":");
      activeSubcategoryFilter = newParts[0];
      activeUseFilter = (newParts[1] === "indoor" || newParts[1] === "outdoor") ? newParts[1] : "all";
      filterButtons.forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-filter") === newParts[0]);
      });
      syncUseButtons();
      drawFilteredProducts(grid, pageType);
    }
  });
  
  drawFilteredProducts(grid, pageType);
}

function drawFilteredProducts(grid, pageType) {
  var list = window.PRODUCTS.slice();

  /* 1. Filter by page animal type */
  if (pageType === "dogs") {
    list = list.filter(function (p) { return p.category === "dogs"; });
  } else if (pageType === "cats") {
    list = list.filter(function (p) { return p.category === "cats"; });
  } else if (pageType === "reviews" && activeCategoryFilter !== "all") {
    list = list.filter(function (p) { return p.category === activeCategoryFilter; });
  }

  /* 2. Filter by subcategory on Dogs / Cats pages */
   if ((pageType === "dogs" || pageType === "cats") && activeSubcategoryFilter === "top-picks") {
    list = list.filter(function (p) { return p.badge; });
  } else if ((pageType === "dogs" || pageType === "cats") && activeSubcategoryFilter !== "all") {
    var matchedSub = list.filter(function (p) {
      return p.subcategory === activeSubcategoryFilter;
    });
    if (matchedSub.length > 0) {
      list = matchedSub;
    }
  }
  /* 2b. Filter by Indoor / Outdoor on Dogs / Cats pages */
  if ((pageType === "dogs" || pageType === "cats") && activeUseFilter !== "all") {
    list = list.filter(function (p) {
      var t = p.type || "both";
      return t === activeUseFilter || t === "both";
    });
  }
    /* 2c. Reviews page: Dogs / Cats dropdown (category + Indoor / Outdoor) */
  if (pageType === "reviews") {
  if (activeTopPicks) {
    list = list.filter(function (p) { return p.badge; });
  }
  if (activeSubcategoryFilter !== "all") {
      list = list.filter(function (p) {
        var t = p.type || "both";
        return t === activeUseFilter || t === "both";
      });
    }
  }
  /* 3. Filter by search keyword */
  if (activeSearchQuery) {
    var q = activeSearchQuery.toLowerCase();
    list = list.filter(function (p) {
      return (
        p.title.toLowerCase().indexOf(q) !== -1 ||
        p.category.toLowerCase().indexOf(q) !== -1 ||
        (p.keywords && p.keywords.toLowerCase().indexOf(q) !== -1)
      );
    });
  } else if (pageType === "home") {
    /* On Home page (without active search), show 8 balanced Top Picks */
    list = list.slice(0, 4);
  }
  updateSearchStatus(list.length);
    if (list.length === 0 && pageType === "reviews" && !activeSearchQuery && activeCategoryFilter !== "all") {
    grid.innerHTML = '<div class="empty-state"><p><strong>No products in this category yet.</strong></p></div>';
    return;
  }
  if (list.length === 0 && !activeSearchQuery && activeUseFilter !== "all") {
    grid.innerHTML =
      '<div class="empty-state"><p><strong>No ' + activeUseFilter +
      ' products in this category yet.</strong></p></div>';
    return;
  }
  if (list.length === 0) {
    grid.innerHTML =
      '<div class="empty-state">' +
      '<p><strong>No pet products matched "' + escapeHtml(activeSearchQuery) + '".</strong></p>' +
      '<button type="button" class="search-clear-btn" id="empty-reset-btn">Show All Products</button>' +
      '</div>';

    var resetBtn = document.getElementById("empty-reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", clearSearchFilter);
    }
    return;
  }

  /* Build HTML for every product card (NO prices/discounts per Amazon rules) */
    grid.innerHTML = list.map(buildProductCardHtml).join("");
}
/* Returns the id of the first comparison that includes this product ("" if none) */
function getComparisonIdForProduct(product) {
  var list = window.COMPARISONS || [];
  for (var i = 0; i < list.length; i++) {
    if ((list[i].products || []).indexOf(product.id) !== -1) return list[i].id;
  }
  return "";
}
function buildProductCardHtml(product) {
  function buildCardScoreHtml(product) {
  var b = product.pawBreakdown || {};
  var nums = [b.quality, b.value, b.safety, b.durability]
    .map(Number)
    .filter(function (n) { return !isNaN(n); });
  if (!nums.length) return "";

  var total = nums.reduce(function (sum, n) { return sum + n; }, 0);
  var score = Math.round((total / nums.length) * 10) / 10;

  return '<div class="card-score">' +
    '<img src="images/logo.png" alt="" width="24" height="24" />' +
    '<span>Research Score <strong>' + score + '/10</strong></span>' +
  '</div>';
}
    var badgeHtml = product.badge
      ? '<span class="badge-top-pick">' + escapeHtml(product.badge) + '</span>'
      : "";
    var detailsHtml = buildProductDetailsHtml(product);
        var compareId = getComparisonIdForProduct(product);
    var compareHtml = compareId
      ? '<a class="btn-check-compare" href="compare.html?product=' + encodeURIComponent(product.id) + '&from=card#' + encodeURIComponent(compareId) + '">Check Comparison <span aria-hidden="true">&rarr;</span></a>'
      : "";

    return (
      '<article class="product-card">' +
        '<div class="product-media">' +
          badgeHtml +
          buildMediaHtml(product) +
          buildShareButtonHtml(product) +
        '</div>' +
        '<div class="product-body">' +
          '<h3 class="product-title">' + escapeHtml(product.title) + '</h3>' +
          buildCardScoreHtml(product) +
          compareHtml +
          '<a class="btn-amazon" href="' + escapeHtml(product.link) + '" target="_blank" rel="nofollow sponsored noopener">' +
            'Check Price on Amazon' +
          '</a>' +
          detailsHtml +
        '</div>' +
      '</article>'
    );
}
/* Paw Pickings Rating box (shown at the top of the View Details popup) */
function buildPawRatingHtml(product) {
  var b = product.pawBreakdown;
  if (!b || typeof b !== "object") return "";

  var labels = [
    ["quality", "Quality"],
    ["value", "Value"],
    ["safety", "Safety"],
    ["durability", "Durability"]
  ];
  var total = 0, count = 0, bars = "";

  labels.forEach(function (item) {
    var n = Number(b[item[0]]);
    if (isNaN(n)) return;
    n = Math.max(0, Math.min(10, n));
    total += n;
    count++;
    bars +=
      '<div class="paw-bar-row">' +
        '<span class="paw-bar-label">' + item[1] + '</span>' +
        '<span class="paw-bar-track"><span class="paw-bar-fill" style="width:' + (n * 10) + '%"></span></span>' +
        '<span class="paw-bar-num">' + n + '</span>' +
      '</div>';
  });

  if (!count) return "";

  var score = Math.round((total / count) * 10) / 10; /* average is calculated automatically */
  var note = product.pawNote ? '<p class="paw-note">' + escapeHtml(product.pawNote) + '</p>' : "";

  return (
    '<div class="paw-rating">' +
      '<div class="paw-rating-head">' +
      '<span class="paw-rating-title"><img src="images/logo.png" alt="" class="paw-rating-logo" width="26" height="26" /> Paw Pickings Rating</span>' +
        '<span class="paw-rating-score">' + score + '<small>/10</small></span>' +
      '</div>' +
      bars +
      note +
      '<p class="paw-basis">Based on research &amp; customer reviews</p>' +
    '</div>'
  );
}
function buildProductDetailsHtml(product) {
  if (!product.details || typeof product.details !== "object") {
    return "";
  }

  var d = product.details;
  var panelId = "details-" + escapeHtml(product.id || product.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
  var sections = buildPawRatingHtml(product);

  if (d.about) {
    sections += '<div class="details-block"><strong>About:</strong> <p>' + escapeHtml(d.about) + '</p></div>';
  }
  if (d.bestFor) {
    sections += '<div class="details-block"><strong>Best for:</strong> <p>' + escapeHtml(d.bestFor) + '</p></div>';
  }
  if (Array.isArray(d.howToUse) && d.howToUse.length > 0) {
    sections +=
      '<div class="details-block"><strong>How to use:</strong><ol class="details-list">' +
      d.howToUse.map(function (step) { return '<li>' + escapeHtml(step) + '</li>'; }).join("") +
      '</ol></div>';
  }
  if (Array.isArray(d.pros) && d.pros.length > 0) {
    sections +=
      '<div class="details-block"><strong>Pros:</strong><ul class="details-list details-list--pros">' +
      d.pros.map(function (item) { return '<li>' + escapeHtml(item) + '</li>'; }).join("") +
      '</ul></div>';
  }
  if (Array.isArray(d.cons) && d.cons.length > 0) {
    sections +=
      '<div class="details-block"><strong>Cons:</strong><ul class="details-list details-list--cons">' +
      d.cons.map(function (item) { return '<li>' + escapeHtml(item) + '</li>'; }).join("") +
      '</ul></div>';
  }

  if (!sections) {
    return "";
  }

  return (
    '<button type="button" class="details-toggle" aria-expanded="false" aria-controls="' + panelId + '">' +
      '<span>View Details</span>' +
      '<span class="details-arrow" aria-hidden="true">&#9662;</span>' +
    '</button>' +
    '<div id="' + panelId + '" class="details-panel" hidden>' +
      sections +
    '</div>'
  );
}

/* View Details opens a popup window (modal) instead of expanding inside the card */
function initProductDetailsToggle() {
  /* The Amazon disclosure line shown at the bottom of every details popup (change the text here) */
  var disclosureText = "As an Amazon Associate I earn from qualifying purchases, at no extra cost to you.";

  var modal = document.createElement("div");
  modal.className = "details-modal";
  modal.hidden = true;
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "details-modal-title");
  modal.innerHTML =
    '<div class="details-modal-card">' +
      '<div class="details-modal-head">' +
        '<div class="details-modal-heading">' +
          '<span class="details-modal-eyebrow">Product Details</span>' +
          '<h3 id="details-modal-title" class="details-modal-title"></h3>' +
        '</div>' +
        '<button type="button" class="details-modal-close" aria-label="Close details">&times;</button>' +
      '</div>' +
      '<div class="details-modal-body" tabindex="0"></div>' +
      '<p class="details-modal-disclosure"></p>' +
    '</div>';
  document.body.appendChild(modal);

  var titleEl = modal.querySelector(".details-modal-title");
  var bodyEl = modal.querySelector(".details-modal-body");
  var closeBtn = modal.querySelector(".details-modal-close");
  modal.querySelector(".details-modal-disclosure").textContent = disclosureText;

  var lastFocus = null;
  var closeTimer = null;
  var savedScrollY = 0;
    var CLOSE_MS = 340; /* close animation time (ms) - must be a little longer than the close animation below */
  var OPEN_MS = 520;  /* open animation time (ms) */
  var popupCard = modal.querySelector(".details-modal-card");
  var fadeParts = modal.querySelectorAll(".details-modal-head, .details-modal-body, .details-modal-disclosure");
  var sourceCard = null;
  var runningAnims = [];
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function stopAnims() {
    runningAnims.forEach(function (a) { a.cancel(); });
    runningAnims = [];
  }

  /* Transform that makes the popup look exactly like the product card it came from */
  function cardTransform() {
    if (!sourceCard || !document.body.contains(sourceCard)) return null;
    var from = sourceCard.getBoundingClientRect();
    var to = popupCard.getBoundingClientRect();
    if (!to.width || !to.height) return null;
    return "translate(" + (from.left - to.left) + "px, " + (from.top - to.top) + "px) scale(" +
      (from.width / to.width) + ", " + (from.height / to.height) + ")";
  }

  function playOpenAnimation() {
    stopAnims();
    if (reduceMotion || !popupCard.animate) return;
    var from = cardTransform();
    popupCard.style.transformOrigin = from ? "0 0" : "50% 50%";
    runningAnims.push(popupCard.animate(
      [{ transform: from || "scale(0.92)" }, { transform: "none" }],
      { duration: OPEN_MS, easing: "cubic-bezier(0.3, 1.2, 0.4, 1)" }
    ));
    if (!from) {
      runningAnims.push(popupCard.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" }));
    }
    /* text inside the popup fades in slowly after the card is almost fully open */
    fadeParts.forEach(function (el) {
      runningAnims.push(el.animate([{ opacity: 0 }, { opacity: 1 }],
        { duration: 320, delay: 260, easing: "ease-out", fill: "backwards" }));
    });
  }

  function playCloseAnimation() {
    stopAnims();
    if (reduceMotion || !popupCard.animate) return;
    var to = cardTransform();
    popupCard.style.transformOrigin = to ? "0 0" : "50% 50%";
    runningAnims.push(popupCard.animate(
      [{ transform: "none" }, { transform: to || "scale(0.92)" }],
      { duration: 320, easing: "cubic-bezier(0.5, 0, 0.2, 1)", fill: "forwards" }
    ));
    runningAnims.push(popupCard.animate(
      [{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }],
      { duration: 320, easing: "linear", fill: "forwards" }
    ));
    /* text fades out quickly first, then the card shrinks back into the product */
    fadeParts.forEach(function (el) {
      runningAnims.push(el.animate([{ opacity: 1 }, { opacity: 0 }],
        { duration: 140, easing: "ease-in", fill: "forwards" }));
    });
  }

  /* ---- Lock the page behind the popup (works on phones too) ---- */
  function lockPageScroll() {
    savedScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    var scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    var b = document.body;
    b.style.position = "fixed";
    b.style.top = "-" + savedScrollY + "px";
    b.style.left = "0";
    b.style.right = "0";
    b.style.width = "100%";
    if (scrollbarWidth > 0) b.style.paddingRight = scrollbarWidth + "px";
    b.classList.add("details-open");
  }

  function unlockPageScroll() {
    var b = document.body;
    b.classList.remove("details-open");
    b.style.position = "";
    b.style.top = "";
    b.style.left = "";
    b.style.right = "";
    b.style.width = "";
    b.style.paddingRight = "";
    /* "instant" so the page does not slide back with smooth scrolling */
    window.scrollTo({ top: savedScrollY, left: 0, behavior: "instant" });
  }

  /* Stop scrolling of anything outside the popup's own text area */
  function blockOutsideScroll(event) {
    if (!bodyEl.contains(event.target)) event.preventDefault();
  }
  modal.addEventListener("touchmove", blockOutsideScroll, { passive: false });
  modal.addEventListener("wheel", blockOutsideScroll, { passive: false });

  function openDetailsModal(toggleBtn) {
    var panelId = toggleBtn.getAttribute("aria-controls");
    var panel = panelId ? document.getElementById(panelId) : toggleBtn.nextElementSibling;
    if (!panel) return;

    var card = toggleBtn.closest(".product-card");
    var cardTitle = card ? card.querySelector(".product-title") : null;
    titleEl.textContent = cardTitle ? cardTitle.textContent : "Product Details";
    bodyEl.innerHTML = panel.innerHTML;
    bodyEl.scrollTop = 0;

    clearTimeout(closeTimer);
    lastFocus = toggleBtn;
    if (!document.body.classList.contains("details-open")) lockPageScroll();

    sourceCard = card;
    modal.hidden = false;
    void modal.offsetWidth;                 /* let the browser paint the start state first */
    modal.classList.add("is-visible");      /* fades in the dark background */
    playOpenAnimation();                    /* popup grows out of the product card */
    closeBtn.focus({ preventScroll: true });
  }

    function closeDetailsModal() {
    if (modal.hidden || !modal.classList.contains("is-visible")) return;
    playCloseAnimation();                   /* popup shrinks back into the product card */
    modal.classList.remove("is-visible");   /* fades out the dark background */
    unlockPageScroll();
    closeTimer = setTimeout(function () {
      modal.hidden = true;
      stopAnims();
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }, CLOSE_MS);
  }

  /* One delegated click listener so it keeps working after search or filter */
  document.addEventListener("click", function (event) {
    var toggleBtn = event.target.closest(".details-toggle");
    if (toggleBtn) {
      openDetailsModal(toggleBtn);
      return;
    }
    if (event.target === modal || event.target.closest(".details-modal-close")) {
      closeDetailsModal();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (modal.hidden) return;
    if (event.key === "Escape") {
      closeDetailsModal();
    } else if (event.key === "Tab") {
      /* keep keyboard focus inside the popup */
      event.preventDefault();
      if (document.activeElement === closeBtn) bodyEl.focus();
      else closeBtn.focus();
    }
  });
}

function getStarString(rating) {
  var fullStars = Math.round(rating);
  var out = "";
  for (var i = 0; i < 5; i++) {
    out += i < fullStars ? "★" : "☆";
  }
  return out;
}

/* --------------------------------------------------------------------------
   3. SEARCH BAR LOGIC (Filters cards on current page, or redirects to reviews)
   -------------------------------------------------------------------------- */
function initSearchForm() {
  var form = document.getElementById("search-form");
  var input = document.getElementById("search-input");
  var grid = document.getElementById("product-grid");
  var pageType = document.body.getAttribute("data-page") || "home";

  if (!form || !input) return;

  /* Live filtering on pages that have a product grid */
  if (grid) {
    input.addEventListener("input", function () {
      activeSearchQuery = input.value.trim();
      drawFilteredProducts(grid, pageType);
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var query = input.value.trim();

    if (grid) {
      activeSearchQuery = query;
      drawFilteredProducts(grid, pageType);
      grid.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else if (query) {
      /* On non-product pages (About, Contact, Pet Care, Legal), go to reviews.html */
      window.location.href = "reviews.html?q=" + encodeURIComponent(query);
    }
  });
}

function updateSearchStatus(resultCount) {
  var statusBox = document.getElementById("search-status");
  if (!statusBox) return;

  if (!activeSearchQuery) {
    statusBox.innerHTML = "";
    return;
  }

  statusBox.innerHTML =
    '<span>Showing <strong>' + resultCount + '</strong> result(s) for "' + escapeHtml(activeSearchQuery) + '"</span>' +
    '<button type="button" class="search-clear-btn" id="clear-search-btn">Clear Search</button>';

  var clearBtn = document.getElementById("clear-search-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", clearSearchFilter);
  }
}

function clearSearchFilter() {
  activeSearchQuery = "";
  var input = document.getElementById("search-input");
  var grid = document.getElementById("product-grid");
  var pageType = document.body.getAttribute("data-page") || "home";
  if (input) input.value = "";
  if (grid) drawFilteredProducts(grid, pageType);
}

/* --------------------------------------------------------------------------
   4. SUBSCRIBE FORM (Frontend demo — connect Mailchimp or Formspree later)
   -------------------------------------------------------------------------- */
function initSubscribeForm() {
  var form = document.getElementById("subscribe-form");
  var emailInput = document.getElementById("subscribe-email");
  var msgEl = document.getElementById("subscribe-message");

  if (!form || !emailInput || !msgEl) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var email = emailInput.value.trim();

    if (!email || email.indexOf("@") === -1 || email.indexOf(".") === -1) {
      msgEl.textContent = "Please enter a valid email address.";
      return;
    }

          if (!SUBSCRIBE_SCRIPT_URL) {
      msgEl.textContent = "Sorry, subscribe is not available right now. Please try again later.";
      return;
    }

    msgEl.textContent = "Subscribing...";

    /* no-cors: the browser sends the email but does not let us read the answer */
    fetch(SUBSCRIBE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      body: new URLSearchParams({ email: email })
    })
      .then(function () {
        msgEl.textContent = "Thanks for subscribing!";
        form.reset();
      })
      .catch(function () {
        msgEl.textContent = "Something went wrong. Please try again.";
      });
        });
}

/* --------------------------------------------------------------------------
   5. CONTACT FORM (Frontend demo — connect Formspree or EmailJS later)
   -------------------------------------------------------------------------- */
function initContactForm() {
  var form = document.getElementById("contact-form");
  var msgEl = document.getElementById("contact-status");

  if (!form || !msgEl) return;

  var button = form.querySelector('button[type="submit"]');
  var buttonLabel = button ? button.textContent : "";
  var okColor = msgEl.style.color;       /* keeps the page's green for success messages */
  var COOLDOWN_MS = 15000;               /* wait time between two messages from the same visitor */
  var lastSentAt = 0;

  /* Hidden spam-trap field. Real visitors never see or fill it; robots do. */
  var trap = document.createElement("input");
  trap.type = "text";
  trap.name = "website";
  trap.tabIndex = -1;
  trap.autocomplete = "off";
  trap.setAttribute("aria-hidden", "true");
  trap.style.cssText = "position:absolute;left:-9999px;width:1px;height:1px;opacity:0;";
  form.appendChild(trap);

  function showStatus(text, isError) {
    msgEl.textContent = text;
    msgEl.style.color = isError ? "#B42318" : okColor;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (trap.value) {                    /* a robot filled the trap: pretend success, send nothing */
      form.reset();
      return;
    }

    if (!CONTACT_SCRIPT_URL) {
      if (window.console) console.warn("CONTACT_SCRIPT_URL is empty. Paste your Apps Script link at the top of js/script.js.");
      showStatus("Sorry, the contact form is not available right now. Please try again later.", true);
      return;
    }

    if (Date.now() - lastSentAt < COOLDOWN_MS) {
      showStatus("Please wait a few seconds before sending another message.", true);
      return;
    }

    if (button) { button.disabled = true; button.textContent = "Sending..."; }
    showStatus("Sending your message...", false);

    /* no-cors: the browser sends the message but does not let us read the answer */
    fetch(CONTACT_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      body: new URLSearchParams(new FormData(form))
    })
      .then(function () {
        lastSentAt = Date.now();
        showStatus("Thank you! Your message has been received. We usually reply within 1\u20132 business days.", false);
        form.reset();
      })
      .catch(function () {
        showStatus("Sorry, something went wrong. Please check your connection and try again.", true);
      })
      .then(function () {
        if (button) { button.disabled = false; button.textContent = buttonLabel; }
      });
  });
}

/* --------------------------------------------------------------------------
   6. BOTTOM 3-DOT (⋮) SLIDE-UP FOOTER & ABOUT PANEL
   -------------------------------------------------------------------------- */
function initThreeDotPanel() {
  var openBtn = document.getElementById("more-panel-btn");
  var closeBtn = document.getElementById("sheet-close-btn");
  var overlay = document.getElementById("sheet-overlay");
  var sheet = document.getElementById("bottom-sheet");

  if (!openBtn || !overlay || !sheet) return;

  var savedScrollY = 0;
  var isLocked = false;

  /* পেছনের পেজ লক করা (ফোনেও কাজ করে) */
  function lockPageScroll() {
    if (isLocked) return;
    isLocked = true;
    savedScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    var scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    var b = document.body;
    b.style.position = "fixed";
    b.style.top = "-" + savedScrollY + "px";
    b.style.left = "0";
    b.style.right = "0";
    b.style.width = "100%";
    if (scrollbarWidth > 0) b.style.paddingRight = scrollbarWidth + "px";
  }

  function unlockPageScroll() {
    if (!isLocked) return;
    isLocked = false;
    var b = document.body;
    b.style.position = "";
    b.style.top = "";
    b.style.left = "";
    b.style.right = "";
    b.style.width = "";
    b.style.paddingRight = "";
    window.scrollTo({ top: savedScrollY, left: 0, behavior: "instant" });
  }

  /* panel-এর বাইরে (ধূসর অংশে) টাচ/হুইল করলে স্ক্রল হবে না */
  function blockOutsideScroll(event) {
    if (!sheet.contains(event.target)) event.preventDefault();
  }
  overlay.addEventListener("touchmove", blockOutsideScroll, { passive: false });
  overlay.addEventListener("wheel", blockOutsideScroll, { passive: false });

  function openPanel() {
    lockPageScroll();
    overlay.classList.add("is-open");
    sheet.classList.add("is-open");
    sheet.setAttribute("aria-hidden", "false");
    openBtn.setAttribute("aria-expanded", "true");
    sheet.scrollTop = 0;
  }

  function closePanel() {
    overlay.classList.remove("is-open");
    sheet.classList.remove("is-open");
    sheet.setAttribute("aria-hidden", "true");
    openBtn.setAttribute("aria-expanded", "false");
    unlockPageScroll();
  }

  openBtn.addEventListener("click", openPanel);
  overlay.addEventListener("click", closePanel);
  if (closeBtn) closeBtn.addEventListener("click", closePanel);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && sheet.classList.contains("is-open")) {
      closePanel();
    }
  });
}

/* --------------------------------------------------------------------------
   7. REVIEWS PAGE FAQ ACCORDION
   -------------------------------------------------------------------------- */
function initFaqAccordion() {
  var faqButtons = document.querySelectorAll(".faq-question");
  faqButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq-item");
      var isOpen = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });
  });
}

/* --------------------------------------------------------------------------
   8. PET CARE PAGE GUIDE READER MODAL
   -------------------------------------------------------------------------- */
function initGuideReader() {
  var modal = document.getElementById("guide-modal");
  var modalTitle = document.getElementById("guide-modal-title");
  var modalBody = document.getElementById("guide-modal-body");
  var modalClose = document.getElementById("guide-modal-close");
  var guideButtons = document.querySelectorAll("[data-guide-title]");

  if (!modal || !modalTitle || !modalBody) return;

  var locked = false;
  var savedScrollY = 0;

  /* Keep the page behind the popup still (works on phones too) */
  function lockPageScroll() {
    if (locked) return;
    locked = true;
    savedScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    var scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    var b = document.body;
    b.style.position = "fixed";
    b.style.top = "-" + savedScrollY + "px";
    b.style.left = "0";
    b.style.right = "0";
    b.style.width = "100%";
    if (scrollbarWidth > 0) b.style.paddingRight = scrollbarWidth + "px";
  }

  function unlockPageScroll() {
    if (!locked) return;
    locked = false;
    var b = document.body;
    b.style.position = "";
    b.style.top = "";
    b.style.left = "";
    b.style.right = "";
    b.style.width = "";
    b.style.paddingRight = "";
    window.scrollTo({ top: savedScrollY, left: 0, behavior: "instant" });
  }

  /* Only the popup card itself may scroll, not the page behind it */
  function blockOutsideScroll(event) {
    var card = modal.querySelector(".guide-modal-card");
    if (!card || !card.contains(event.target)) event.preventDefault();
  }
  modal.addEventListener("touchmove", blockOutsideScroll, { passive: false });
  modal.addEventListener("wheel", blockOutsideScroll, { passive: false });

    /* Event delegation: filter করার পর নতুন বানানো "Read Guide" বাটনও কাজ করবে */
  document.addEventListener("click", function (event) {
    var btn = event.target.closest ? event.target.closest("[data-guide-title]") : null;
    if (!btn) return;
    modalTitle.textContent = btn.getAttribute("data-guide-title") || "Pet Care Guide";
    var guide = (window.GUIDES || [])[Number(btn.getAttribute("data-guide-index"))];
    if (guide && window.buildGuideBodyHtml) {
      modalBody.innerHTML = window.buildGuideBodyHtml(guide);
    } else {
      modalBody.textContent = btn.getAttribute("data-guide-content") || "";
    }
    var modalCard = modal.querySelector(".guide-modal-card");
    if (modalCard) modalCard.scrollTop = 0;
    lockPageScroll();
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
  });

  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    unlockPageScroll();
  }

  if (modalClose) modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", function (event) {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && modal.classList.contains("is-open")) closeModal();
  });
}

/* Helper: Prevent XSS when inserting text into HTML */
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* --------------------------------------------------------------------------
   9. PRODUCT MEDIA SLIDER & VIDEO
   -------------------------------------------------------------------------- */
function getYouTubeId(item) {
  if (item.id) return item.id;
  var url = item.url || "";
  var m = url.match(/(?:v=|youtu\.be\/|\/embed\/|\/shorts\/)([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : "";
}

function buildMediaHtml(product) {
  var items = (Array.isArray(product.media) && product.media.length)
    ? product.media
    : [{ type: "image", src: product.image }];

    /* Order: 1st image, then video, then other images. Videos without a real link are skipped. */
  var isVid = function (m) { return m.type === "youtube" || m.type === "video"; };
  var photos = items.filter(function (m) { return !isVid(m); });
  var videos = items.filter(function (m) {
    return (m.type === "youtube" && getYouTubeId(m)) || (m.type === "video" && m.src);
  });
  items = photos.slice(0, 1).concat(videos, photos.slice(1));

  var slides = items.map(function (m) {
    if (m.type === "youtube" || m.type === "video") {
      var isYt = m.type === "youtube";
      var source = isYt ? getYouTubeId(m) : m.src;
      var poster = isYt ? "https://img.youtube.com/vi/" + source + "/hqdefault.jpg" : (m.poster || "");
      return '<div class="media-slide media-video" data-type="' + m.type + '" data-src="' + escapeHtml(source) + '">' +
               '<img src="' + escapeHtml(poster) + '" alt="' + escapeHtml(product.title) + ' video" loading="lazy">' +
               '<button type="button" class="video-play-btn" aria-label="Play video">&#9654;</button>' +
             '</div>';
    }
    return '<div class="media-slide"><img src="' + escapeHtml(m.src) + '" alt="' + escapeHtml(product.title) +
           '" loading="lazy" onerror="this.outerHTML=\'<div class=product-fallback>' + escapeHtml(product.title) + '</div>\'"></div>';
  }).join("");

  var controls = "";
  if (items.length > 1) {
    var dots = items.map(function (_, i) {
      return '<span class="media-dot' + (i === 0 ? ' active' : '') + '"></span>';
    }).join("");
    controls =
      '<button type="button" class="media-arrow media-prev" aria-label="Previous">&#8249;</button>' +
      '<button type="button" class="media-arrow media-next" aria-label="Next">&#8250;</button>' +
      '<div class="media-dots">' + dots + '</div>';
  }
  return '<div class="media-track">' + slides + '</div>' + controls;
}

function initMediaSliders() {
  document.addEventListener("click", function (e) {
    var arrow = e.target.closest(".media-arrow");
    if (arrow) {
      var track = arrow.closest(".product-media").querySelector(".media-track");
      var dir = arrow.classList.contains("media-next") ? 1 : -1;
      track.scrollBy({ left: dir * track.clientWidth, behavior: "smooth" });
      return;
    }
    var play = e.target.closest(".video-play-btn");
    if (play) {
      var slide = play.closest(".media-video");
      var src = slide.getAttribute("data-src");
      if (slide.getAttribute("data-type") === "youtube") {
        slide.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(src) +
          '?autoplay=1&rel=0" title="Product video" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>';
      } else {
        slide.innerHTML = '<video src="' + escapeHtml(src) + '" controls autoplay playsinline></video>';
      }
    }
  });
  document.addEventListener("scroll", function (e) {
    var track = e.target;
    if (!track.classList || !track.classList.contains("media-track")) return;
    var index = Math.round(track.scrollLeft / track.clientWidth);
    var dots = track.parentNode.querySelectorAll(".media-dot");
    dots.forEach(function (d, i) { d.classList.toggle("active", i === index); });
  }, true);
}

/* --------------------------------------------------------------------------
   10. API-READY PRODUCT LOADER
   NOTE FOR LATER: When you connect a live API, use a backend (such as a
   serverless function) to store your secret API key. NEVER put a secret API
   key inside this front-end JavaScript file, because visitors can view it.
   -------------------------------------------------------------------------- */
function normalizeApiProduct(item) {
  var safe = item && typeof item === "object" ? item : {};
  var parsedRating = Number(safe.rating);
  var parsedReviews = parseInt(safe.reviews, 10);

  return {
    id: safe.id ? String(safe.id) : "",
    title: safe.title ? String(safe.title) : "Pet Product",
    image: safe.image ? String(safe.image) : "",
    media: Array.isArray(safe.media) ? safe.media : [],
    rating: !isNaN(parsedRating) ? parsedRating : 0,
    reviews: !isNaN(parsedReviews) ? parsedReviews : 0,
    badge: safe.badge ? String(safe.badge) : "",
    category: safe.category === "cats" ? "cats" : "dogs",
    subcategory: safe.subcategory ? String(safe.subcategory) : "",
    keywords: safe.keywords ? String(safe.keywords) : "",
    type: safe.type ? String(safe.type) : "both",
    link: safe.link ? String(safe.link) : "#",
    details: safe.details && typeof safe.details === "object" ? safe.details : null
  };
}

function loadProductsThenInit(startApp) {
  var apiUrl = typeof window.PRODUCTS_API_URL === "string" ? window.PRODUCTS_API_URL.trim() : "";

  /* When PRODUCTS_API_URL is empty, run synchronously using local window.PRODUCTS */
  if (!apiUrl) {
    startApp();
    return;
  }

  fetch(apiUrl)
    .then(function (response) {
      if (!response.ok) throw new Error("API error");
      return response.json();
    })
    .then(function (data) {
      var rawList = Array.isArray(data)
        ? data
        : (data && Array.isArray(data.products) ? data.products : null);

      if (rawList && rawList.length > 0) {
        window.PRODUCTS = rawList.map(normalizeApiProduct);
      }
      startApp();
    })
    .catch(function () {
      /* Silently fall back to local window.PRODUCTS if the API request fails */
      startApp();
    });
}

/* --------------------------------------------------------------------------
   11. PRODUCT IMAGE LIGHTBOX
   -------------------------------------------------------------------------- */
function initImageLightbox() {
  var box = document.createElement("div");
  box.className = "lightbox";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Image viewer");
  box.innerHTML =
    '<button type="button" class="lightbox-close" aria-label="Close">&times;</button>' +
    '<button type="button" class="lightbox-nav lightbox-prev" aria-label="Previous image">&#8249;</button>' +
    '<img class="lightbox-img" alt="">' +
    '<div class="lightbox-video"></div>' +
    '<button type="button" class="lightbox-nav lightbox-next" aria-label="Next image">&#8250;</button>' +
    '<div class="lightbox-count"></div>';
  document.body.appendChild(box);

  var imgEl = box.querySelector(".lightbox-img");
  var videoEl = box.querySelector(".lightbox-video");
  var countEl = box.querySelector(".lightbox-count");
  var closeBtn = box.querySelector(".lightbox-close");
  var list = [];
  var index = 0;
  var lastFocus = null;
    var pushed = false;

  var savedScrollY = 0;

  function lockBg() {
    savedScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    var scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    var b = document.body;
    b.style.position = "fixed";
    b.style.top = "-" + savedScrollY + "px";
    b.style.left = "0";
    b.style.right = "0";
    b.style.width = "100%";
    if (scrollbarWidth > 0) b.style.paddingRight = scrollbarWidth + "px";
  }

  function unlockBg() {
    var b = document.body;
    b.style.position = "";
    b.style.top = "";
    b.style.left = "";
    b.style.right = "";
    b.style.width = "";
    b.style.paddingRight = "";
    window.scrollTo({ top: savedScrollY, left: 0, behavior: "instant" });
  }

  function show() {
    var item = list[index];
    var isVideo = !!item.video;
    imgEl.style.display = isVideo ? "none" : "";
    videoEl.style.display = isVideo ? "block" : "none";
    videoEl.innerHTML = isVideo
      ? '<img src="' + escapeHtml(item.src) + '" alt=""><button type="button" class="lightbox-play" aria-label="Play video">&#9654;</button>'
      : "";
    if (!isVideo) {
      imgEl.src = item.src;
      imgEl.alt = item.alt;
    }
    countEl.textContent = list.length > 1 ? (index + 1) + " / " + list.length : "";
    box.classList.toggle("single", list.length < 2);
    if (list.length > 1) {
      [1, -1].forEach(function (d) {
        var p = new Image();
        p.src = list[(index + d + list.length) % list.length].src;
      });
    }
  }

  function openBox(imgs, i) {
    list = imgs;
    index = i;
    lastFocus = document.activeElement;
    show();
    box.classList.add("open");
    document.body.classList.add("lightbox-open");
    lockBg();
    closeBtn.focus();
    try { history.pushState({ lightbox: true }, ""); pushed = true; } catch (err) { pushed = false; }
  }

  function hideBox() {
    box.classList.remove("open");
    document.body.classList.remove("lightbox-open");
    unlockBg();
    imgEl.removeAttribute("src");
    videoEl.innerHTML = "";
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (err) {} }
  }

  function closeBox() {
    if (!box.classList.contains("open")) return;
    if (pushed) { pushed = false; history.back(); } /* popstate below hides the box */
    else { hideBox(); }
  }

  function step(d) {
    index = (index + d + list.length) % list.length;
    show();
  }

  window.addEventListener("popstate", function () {
    if (box.classList.contains("open")) { pushed = false; hideBox(); }
  });

  document.addEventListener("click", function (e) {
        var img = e.target.closest(".media-slide:not(.media-video) img");
    if (!img) return;
    var media = img.closest(".product-media");
    if (!media) return;
    var all = Array.prototype.slice.call(media.querySelectorAll(".media-slide"));
    var imgs = all.map(function (slide) {
      var el = slide.querySelector("img");
      if (!el) return null;
      return {
        src: el.currentSrc || el.src, alt: el.alt,
        type: slide.getAttribute("data-type"), video: slide.getAttribute("data-src")
      };
    }).filter(Boolean);
    var clicked = img.currentSrc || img.src;
    openBox(imgs, Math.max(0, imgs.map(function (x) { return x.src; }).indexOf(clicked)));
  });

  box.addEventListener("click", function (e) {
    if (e.target.closest(".lightbox-prev")) { step(-1); return; }
    if (e.target.closest(".lightbox-next")) { step(1); return; }
    if (e.target.closest(".lightbox-play")) {
      videoEl.innerHTML = list[index].type === "youtube"
        ? '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(list[index].video) + '?autoplay=1&rel=0" title="Product video" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>'
        : '<video src="' + escapeHtml(list[index].video) + '" controls autoplay playsinline></video>';
      return;
    }
    if (e.target === imgEl || videoEl.contains(e.target)) return;
    closeBox();
  });

  document.addEventListener("keydown", function (e) {
    if (!box.classList.contains("open")) return;
    if (e.key === "Escape") closeBox();
    else if (e.key === "ArrowLeft" && list.length > 1) step(-1);
    else if (e.key === "ArrowRight" && list.length > 1) step(1);
  });

  /* Mobile gestures: swipe left/right = next/prev, swipe down = close */
  var tx = 0, ty = 0, tracking = false;
  box.addEventListener("touchstart", function (e) {
    tracking = e.touches.length === 1;
    if (tracking) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }
  }, { passive: true });
  box.addEventListener("touchend", function (e) {
    if (!tracking) return;
    tracking = false;
    if (window.visualViewport && window.visualViewport.scale > 1.05) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - tx;
    var dy = t.clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) && list.length > 1) {
      step(dx < 0 ? 1 : -1);
    } else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) {
      closeBox();
    }
  }, { passive: true });
}

/* --------------------------------------------------------------------------
   12. VIDEO PLAYING STATE (nav strip below video)
   -------------------------------------------------------------------------- */
function stopMediaVideos(media, keepSlide) {
  var slides = media.querySelectorAll(".media-video[data-poster-html]");
  Array.prototype.forEach.call(slides, function (s) {
    if (s === keepSlide) return;
    if (s.querySelector("iframe, video")) {
      s.innerHTML = s.getAttribute("data-poster-html");
    }
    s.removeAttribute("data-poster-html");
  });
  if (!keepSlide) {
    media.classList.remove("is-playing", "has-nav");
  }
}

function initVideoPlayingState() {
  /* CAPTURE phase: runs BEFORE the existing click handler swaps the poster for the player */
  document.addEventListener("click", function (e) {
    var play = e.target.closest ? e.target.closest(".video-play-btn") : null;
    if (!play) return;
    var slide = play.closest(".media-video");
    var media = play.closest(".product-media");
    if (!slide || !media) return;
    stopMediaVideos(media, slide);
    slide.setAttribute("data-poster-html", slide.innerHTML);
    media.classList.add("is-playing");
    if (media.querySelector(".media-arrow")) {
      media.classList.add("has-nav");
    }
  }, true);

  /* When the visitor slides away from the playing video, stop it */
  document.addEventListener("scroll", function (e) {
    var track = e.target;
    if (!track.classList || !track.classList.contains("media-track")) return;
    var media = track.closest(".product-media");
    if (!media || !media.classList.contains("is-playing")) return;
    var playing = media.querySelector(".media-video[data-poster-html]");
    if (!playing) {
      media.classList.remove("is-playing", "has-nav");
      return;
    }
    var slideIndex = Array.prototype.indexOf.call(track.children, playing);
    var current = Math.round(track.scrollLeft / track.clientWidth);
    if (current !== slideIndex) {
      stopMediaVideos(media, null);
    }
  }, true);
}

/* --------------------------------------------------------------------------
   13. PRODUCT MEDIA AUTO-SLIDE & DOT NAVIGATION
   -------------------------------------------------------------------------- */
function initMediaAutoSlide() {
  var SLIDE_MS = 5000;       /* how long each photo / video poster stays visible (change here) */
  var USER_PAUSE_MS = 8000;  /* pause after the visitor touches a card */

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia && window.matchMedia("(hover: hover)").matches;

  function pauseCard(e) {
    var media = e.target && e.target.closest ? e.target.closest(".product-media") : null;
    if (media) media.setAttribute("data-pause-until", String(Date.now() + USER_PAUSE_MS));
  }
  ["pointerdown", "touchstart", "wheel"].forEach(function (evt) {
    document.addEventListener(evt, pauseCard, { capture: true, passive: true });
  });

  /* Tap / click a dot = go to that slide */
  document.addEventListener("click", function (e) {
    var dot = e.target.closest ? e.target.closest(".media-dot") : null;
    if (!dot) return;
    var media = dot.closest(".product-media");
    if (!media) return;
    var track = media.querySelector(".media-track");
    var dots = Array.prototype.slice.call(media.querySelectorAll(".media-dot"));
    var i = dots.indexOf(dot);
    if (!track || i < 0) return;
    track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" });
    media.setAttribute("data-pause-until", String(Date.now() + USER_PAUSE_MS));
  });

  if (reduceMotion) return;

  /* One timer for all cards. It only scrolls the slider; it NEVER clicks play on a video. */
  setInterval(function () {
    if (document.hidden) return;
    if (document.body.classList.contains("lightbox-open")) return;
    var cards = document.querySelectorAll(".product-media");
    Array.prototype.forEach.call(cards, function (media) {
      var track = media.querySelector(".media-track");
      if (!track || track.children.length < 2 || !track.clientWidth) return;
      if (media.classList.contains("is-playing")) return;
      if (Number(media.getAttribute("data-pause-until") || 0) > Date.now()) return;
      if (canHover && media.matches(":hover")) return;
      var r = media.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= window.innerHeight) return;
      var current = Math.round(track.scrollLeft / track.clientWidth);
      var next = (current + 1) % track.children.length;
      track.scrollTo({ left: next * track.clientWidth, behavior: next === 0 ? "auto" : "smooth" });
    });
  }, SLIDE_MS);
}

/* --------------------------------------------------------------------------
   14. PRODUCT SHARE BUTTON
   -------------------------------------------------------------------------- */
function getProductShareId(product) {
  if (product.id) return String(product.id);
  return String(product.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function buildShareButtonHtml(product) {
  var icon =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle>' +
      '<line x1="8.6" y1="13.5" x2="15.4" y2="17.5"></line><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"></line>' +
    '</svg>';
  return '<button type="button" class="share-btn" data-share-id="' + escapeHtml(getProductShareId(product)) +
         '" data-share-title="' + escapeHtml(product.title) +
         '" aria-label="Share ' + escapeHtml(product.title) + '">' + icon + '</button>';
}

function initProductShare() {
  var toastTimer = null;

  function showShareToast(message) {
    var toast = document.querySelector(".share-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "share-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2500);
  }

  function copyShareLink(url) {
    function done() { showShareToast("Link copied! Paste it anywhere to share."); }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = url;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { ta.setSelectionRange(0, url.length); } catch (err) {}
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) {}
      document.body.removeChild(ta);
      showShareToast(ok ? "Link copied! Paste it anywhere to share." : "Copy this link: " + url);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, fallback);
    } else {
      fallback();
    }
  }

  function buildShareUrl(id) {
    var u = new URL("reviews.html", window.location.href);
    u.search = "";
    u.hash = encodeURIComponent(id);
    return u.toString();
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest(".share-btn") : null;
    if (!btn) return;
    e.preventDefault();
    var id = btn.getAttribute("data-share-id");
    var title = btn.getAttribute("data-share-title") || "Pet product";
    var custom = btn.getAttribute("data-share-url");
    var url = custom ? new URL(custom, window.location.href).toString() : buildShareUrl(id);
    if (navigator.share) {
      navigator.share({ title: title, text: "Check out: " + title, url: url }).catch(function (err) {
        if (err && err.name === "AbortError") return;
        copyShareLink(url);
      });
    } else {
      copyShareLink(url);
    }
  });

  function landOnSharedProduct() {
    var id = "";
    try { id = decodeURIComponent(window.location.hash.replace(/^#/, "")); } catch (err) { return; }
    if (!id) return;
    var tries = 0;
    (function attempt() {
      var btns = document.querySelectorAll(".share-btn");
      var card = null;
      for (var i = 0; i < btns.length; i++) {
        if (btns[i].getAttribute("data-share-id") === id) { card = btns[i].closest(".product-card"); break; }
      }
      if (card) {
        var PULSES = 4;            /* how many times the yellow glow blinks (change this number) */
        var PULSE_MS = 1100;       /* length of one blink in milliseconds (1000 = 1 second) */
        var START_DELAY_MS = 600;  /* short wait so the page can scroll to the product first */
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        card.style.animationDuration = PULSE_MS + "ms";
        card.style.animationIterationCount = String(PULSES);
        card.style.animationDelay = START_DELAY_MS + "ms";
        card.classList.toggle("from-compare", window.location.search.indexOf("from=compare") !== -1);
        card.classList.add("share-highlight");
        setTimeout(function () {
          card.classList.remove("share-highlight");
          card.style.animationDuration = "";
          card.style.animationIterationCount = "";
          card.style.animationDelay = "";
        }, START_DELAY_MS + PULSES * PULSE_MS + 400);
        return;
      }
      tries++;
      if (tries < 20) setTimeout(attempt, 250);
    })();
  }

  landOnSharedProduct();
  window.addEventListener("hashchange", landOnSharedProduct);
}

/* --------------------------------------------------------------------------
   14. SOCIAL MEDIA LINKS IN THE THREE-DOT FOOTER PANEL
   -------------------------------------------------------------------------- */
function initSocialLinks() {
  if (typeof SOCIAL_LINKS === "undefined" || !Array.isArray(SOCIAL_LINKS)) return;
  var sheet = document.getElementById("bottom-sheet");
  if (!sheet) return;
  var sheetLinks = sheet.querySelector(".sheet-links");
  if (!sheetLinks || sheet.querySelector(".sheet-social")) return;

  var ICONS = {
    facebook: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.5-1.5h1.7V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1V11H7.6v3h2.7v8h3.2z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
    pinterest: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12.2 2C6.8 2 4 5.9 4 9.2c0 2 1 3.8 2.6 4.5.2.1.4 0 .4-.2l.3-1.2c.1-.2 0-.3-.1-.5-.5-.6-.8-1.4-.8-2.4 0-3.1 2.3-5.8 6-5.8 3.3 0 5.1 2 5.1 4.7 0 3.5-1.6 6.5-3.9 6.5-1.3 0-2.2-1.1-1.9-2.4.4-1.6 1.1-3.3 1.1-4.4 0-1-.5-1.9-1.7-1.9-1.3 0-2.4 1.4-2.4 3.2 0 1.2.4 2 .4 2l-1.6 6.8c-.4 1.8-.1 4 0 4.2 0 .1.2.2.3.1.1-.1 1.6-2 2.1-3.8l.8-3.1c.4.8 1.6 1.5 2.9 1.5 3.8 0 6.5-3.5 6.5-8.2C20.2 5.4 16.9 2 12.2 2z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M23 7.2s-.2-1.6-.9-2.3c-.9-.9-1.9-.9-2.4-1C16.4 3.7 12 3.7 12 3.7h0s-4.4 0-7.7.2c-.5.1-1.5.1-2.4 1-.7.7-.9 2.3-.9 2.3S.8 9.1.8 11v1.8c0 1.9.2 3.8.2 3.8s.2 1.6.9 2.3c.9.9 2.1.9 2.6 1 1.9.2 7.5.2 7.5.2s4.4 0 7.7-.2c.5-.1 1.5-.1 2.4-1 .7-.7.9-2.3.9-2.3s.2-1.9.2-3.8V11c0-1.9-.2-3.8-.2-3.8zM9.7 14.9V8.5l6.1 3.2-6.1 3.2z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.34 0 .66.06.96.16V9.01a6.3 6.3 0 0 0-.96-.08A6.34 6.34 0 0 0 3.15 15.27 6.34 6.34 0 0 0 9.49 21.6a6.34 6.34 0 0 0 6.34-6.34V8.36a8.2 8.2 0 0 0 4.76 1.52V6.43c-.34 0-.68-.05-1-.14z"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M18.244 2H21l-6.56 7.5L22 22h-6.06l-4.74-6.2L5.77 22H3l7.02-8.02L2.8 2h6.21l4.28 5.66L18.244 2zm-1.06 18h1.53L8.29 3.9H6.65L17.184 20z"/></svg>'
  };

  var valid = [];
  for (var i = 0; i < SOCIAL_LINKS.length; i++) {
    var item = SOCIAL_LINKS[i];
    if (!item || typeof item.url !== "string" || typeof item.name !== "string") continue;
    var url = item.url.trim();
    if (!/^https?:\/\//i.test(url)) continue;
    var key = item.name.trim().toLowerCase();
    if (!ICONS[key]) continue;
    valid.push({ name: item.name.trim(), url: url, icon: ICONS[key] });
  }

  if (!valid.length) return;

  var box = document.createElement("div");
  box.className = "sheet-social";

  var title = document.createElement("p");
  title.className = "sheet-social-title";
  title.textContent = "Follow Us";
  box.appendChild(title);

  var list = document.createElement("div");
  list.className = "sheet-social-list";
  list.setAttribute("role", "list");

  for (var j = 0; j < valid.length; j++) {
    var entry = valid[j];
    var a = document.createElement("a");
    a.className = "social-link";
    a.href = entry.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.setAttribute("role", "listitem");
    a.setAttribute("aria-label", "Follow us on " + entry.name);
    a.title = entry.name;
    a.innerHTML = entry.icon;
    list.appendChild(a);
  }

  box.appendChild(list);
  sheet.insertBefore(box, sheetLinks);
}

/* --------------------------------------------------------------------------
   NAV POPUP: small Indoor / Outdoor dropdown inside every sub category
   (Dogs & Cats popup). Built automatically from the existing links, so no
   HTML change is needed on any page.
   -------------------------------------------------------------------------- */
function buildNavSubDropdowns() {
  document.querySelectorAll(".dropdown-menu > li").forEach(function (li) {
    var link = li.querySelector("a");
    if (!link || li.classList.contains("has-sub")) return;

    var href = link.getAttribute("href");   /* e.g. dogs.html#toys */
    var label = link.textContent.trim();    /* e.g. Toys */

    li.classList.add("has-sub");
    li.innerHTML = "";

    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "sub-toggle";
    toggle.setAttribute("aria-expanded", "false");
    var labelSpan = document.createElement("span");
    labelSpan.textContent = label;
    var arrow = document.createElement("span");
    arrow.className = "sub-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.innerHTML = "&#9662;";
    toggle.appendChild(labelSpan);
    toggle.appendChild(arrow);

    var sub = document.createElement("ul");
    sub.className = "sub-menu";
    [["All", ""], ["Indoor", ":indoor"], ["Outdoor", ":outdoor"]].forEach(function (item) {
      var subLi = document.createElement("li");
      var a = document.createElement("a");
      a.href = href + item[1];
      a.textContent = item[0];
      subLi.appendChild(a);
      sub.appendChild(subLi);
    });

    li.appendChild(toggle);
    li.appendChild(sub);

    toggle.addEventListener("click", function (event) {
      event.stopPropagation();
      var willOpen = !li.classList.contains("is-sub-open");
      /* close the other small dropdowns in this popup */
      li.parentNode.querySelectorAll(".has-sub.is-sub-open").forEach(function (other) {
        other.classList.remove("is-sub-open");
        var t = other.querySelector(".sub-toggle");
        if (t) t.setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        li.classList.add("is-sub-open");
        toggle.setAttribute("aria-expanded", "true");
      }
    });
  });
}
/* HEADER SUBSCRIBE TEXT (under the Menu button, all pages) */
function initHeaderSubscribe() {
  var header = document.querySelector(".site-header");
  var toggle = document.getElementById("menu-toggle");
  if (!header || !toggle || header.querySelector(".header-subscribe")) return;
  var wrap = document.createElement("div");
  wrap.className = "menu-wrap";
  toggle.parentNode.insertBefore(wrap, toggle);
  wrap.appendChild(toggle);
  var link = document.createElement("a");
  link.href = "index.html#subscribe";
  link.className = "header-subscribe";
  link.textContent = "Subscribe";
  wrap.appendChild(link);
}
/* ===== REVIEWS PAGE: Dogs / Cats dropdown filter (category + Indoor / Outdoor) ===== */
function initReviewsPetDropdowns() {
  if (document.body.getAttribute("data-page") !== "reviews") return;
  var grid = document.getElementById("product-grid");
  var bar = document.querySelector(".filter-bar");
  if (!grid || !bar) return;

  var PETS = {
    dogs: {
      label: "Dogs",
      subs: [
        ["food-treats", "Food & Treats"],
        ["fountains-bowls", "Water Fountains & Bowls"],
        ["beds-furniture", "Beds & Furniture"],
        ["toys", "Toys"],
        ["grooming", "Grooming"],
        ["collars-leashes", "Collars & Leashes"],
        ["travel-carriers", "Travel & Carriers"]
      ]
    },
    cats: {
      label: "Cats",
      subs: [
        ["food-treats", "Food & Treats"],
        ["fountains-bowls", "Water Fountains & Bowls"],
        ["beds-furniture", "Beds & Furniture"],
        ["toys", "Toys"],
        ["grooming", "Grooming"],
        ["cat-trees", "Cat Trees"],
        ["travel-carriers", "Travel & Carriers"]
      ]
    },
    "top-picks": { label: "Top Picks", top: true }
  };

  var wraps = bar.querySelectorAll(".pet-filter");
  var allBtn = bar.querySelector('[data-filter="all"]');

  function closeAll() {
    wraps.forEach(function (w) {
      w.classList.remove("is-open");
      var t = w.querySelector(".pet-filter-trigger");
      if (t) t.setAttribute("aria-expanded", "false");
      w.querySelectorAll(".pet-sub.is-open").forEach(function (s) { s.classList.remove("is-open"); });
    });
  }

  function resetUi() {
    wraps.forEach(function (w) {
      var pet = PETS[w.getAttribute("data-pet")];
      w.querySelector(".pet-filter-trigger .pet-filter-text").textContent = pet.label;
      w.querySelector(".pet-filter-trigger").classList.remove("is-active");
      w.querySelectorAll(".is-selected").forEach(function (el) { el.classList.remove("is-selected"); });
    });
  }

  function applyFilter(petKey, sub, use, subLabel) {
    activeCategoryFilter = petKey;
    activeSubcategoryFilter = sub;
    activeUseFilter = use;
    activeTopPicks = false;


    bar.querySelectorAll(".filter-btn").forEach(function (b) { b.classList.remove("is-active"); });
    resetUi();

    var wrap = bar.querySelector('.pet-filter[data-pet="' + petKey + '"]');
    var trigger = wrap.querySelector(".pet-filter-trigger");
    var text = PETS[petKey].label + (subLabel ? " \u00B7 " + subLabel : "");
    if (use !== "all") text += " (" + use.charAt(0).toUpperCase() + use.slice(1) + ")";
    trigger.querySelector(".pet-filter-text").textContent = text;
    trigger.classList.add("is-active");

    closeAll();
    drawFilteredProducts(grid, "reviews");
  }
    function applyTopPicks(petKey) {
    activeCategoryFilter = petKey;
    activeSubcategoryFilter = "all";
    activeUseFilter = "all";
    activeTopPicks = true;

    bar.querySelectorAll(".filter-btn").forEach(function (b) { b.classList.remove("is-active"); });
    resetUi();

    var wrap = bar.querySelector('.pet-filter[data-pet="top-picks"]');
    var trigger = wrap.querySelector(".pet-filter-trigger");
    trigger.querySelector(".pet-filter-text").textContent = "Top Picks \u00B7 " + PETS[petKey].label;
    trigger.classList.add("is-active");

    closeAll();
    drawFilteredProducts(grid, "reviews");
  }
  /* Make the open menu fit on screen: smooth, small page move only when needed */
  function fitMenuInView(trigger, menu) {
    var GAP_BOTTOM = 80; /* space kept free for the 3-dot button */
    var tr = trigger.getBoundingClientRect();
    menu.style.maxHeight = Math.max(200, window.innerHeight - tr.height - GAP_BOTTOM - 30) + "px";
    var r = menu.getBoundingClientRect();
    var overflow = r.bottom - (window.innerHeight - GAP_BOTTOM);
    if (overflow > 0) {
      var maxMove = Math.max(0, tr.top - 12); /* keep the Dogs/Cats button visible */
      window.scrollBy({ top: Math.min(overflow, maxMove), left: 0, behavior: "smooth" });
    }
  }
    wraps.forEach(function (wrap) {
    var petKey = wrap.getAttribute("data-pet");
    var pet = PETS[petKey];
    if (!pet || pet.top) return;

    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "filter-btn pet-filter-trigger";
    trigger.setAttribute("aria-expanded", "false");
    trigger.innerHTML = '<span class="pet-filter-text">' + pet.label + '</span><span class="pet-filter-arrow" aria-hidden="true">&#9662;</span>';

    var menu = document.createElement("ul");
    menu.className = "pet-filter-menu";

    /* "All Dogs" / "All Cats" */
    var allLi = document.createElement("li");
    var allPet = document.createElement("button");
    allPet.type = "button";
    allPet.className = "pet-all-btn";
    allPet.textContent = "All " + pet.label;
    allPet.addEventListener("click", function () { applyFilter(petKey, "all", "all", ""); allPet.classList.add("is-selected"); });
    allLi.appendChild(allPet);
    menu.appendChild(allLi);

    /* Categories, each with All / Indoor / Outdoor */
    pet.subs.forEach(function (item) {
      var li = document.createElement("li");
      li.className = "pet-sub";

      var toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "pet-sub-toggle";
      toggle.innerHTML = "<span>" + item[1].replace("&", "&amp;") + '</span><span class="pet-filter-arrow" aria-hidden="true">&#9662;</span>';

      var useList = document.createElement("ul");
      useList.className = "pet-use-menu";
      [["All", "all"], ["Indoor", "indoor"], ["Outdoor", "outdoor"]].forEach(function (u) {
        var uLi = document.createElement("li");
        var uBtn = document.createElement("button");
        uBtn.type = "button";
        uBtn.textContent = u[0];
        uBtn.addEventListener("click", function () {
          applyFilter(petKey, item[0], u[1], item[1]);
          uBtn.classList.add("is-selected");
        });
        uLi.appendChild(uBtn);
        useList.appendChild(uLi);
      });

      toggle.addEventListener("click", function (e) {
        e.stopPropagation();
        var willOpen = !li.classList.contains("is-open");
        menu.querySelectorAll(".pet-sub.is-open").forEach(function (o) { o.classList.remove("is-open"); });
                if (willOpen) {
          li.classList.add("is-open");
          fitMenuInView(trigger, menu);
          var hidden = li.getBoundingClientRect().bottom - menu.getBoundingClientRect().bottom + 6;
          if (hidden > 0) menu.scrollTop += hidden;
        }
      });

      li.appendChild(toggle);
      li.appendChild(useList);
      menu.appendChild(li);
    });

    trigger.addEventListener("click", function (e) {
      e.stopPropagation();
      var willOpen = !wrap.classList.contains("is-open");
      closeAll();
            if (willOpen) {
        wrap.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        fitMenuInView(trigger, menu);
      }
    });

    wrap.appendChild(trigger);
    wrap.appendChild(menu);
  });
  /* Top Picks dropdown (Dogs / Cats) */
  var topWrap = bar.querySelector('.pet-filter[data-pet="top-picks"]');
  if (topWrap) {
    var topTrigger = document.createElement("button");
    topTrigger.type = "button";
    topTrigger.className = "filter-btn pet-filter-trigger";
    topTrigger.setAttribute("aria-expanded", "false");
    topTrigger.innerHTML = '<span class="pet-filter-text">Top Picks</span><span class="pet-filter-arrow" aria-hidden="true">&#9662;</span>';

    var topMenu = document.createElement("ul");
    topMenu.className = "pet-filter-menu";
    [["dogs", "Dogs"], ["cats", "Cats"]].forEach(function (p) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = p[1];
      b.addEventListener("click", function () { applyTopPicks(p[0]); b.classList.add("is-selected"); });
      li.appendChild(b);
      topMenu.appendChild(li);
    });

    topTrigger.addEventListener("click", function (e) {
      e.stopPropagation();
      var willOpen = !topWrap.classList.contains("is-open");
      closeAll();
      if (willOpen) {
        topWrap.classList.add("is-open");
        topTrigger.setAttribute("aria-expanded", "true");
        fitMenuInView(topTrigger, topMenu);
      }
    });

    topWrap.appendChild(topTrigger);
    topWrap.appendChild(topMenu);
  }
  /* "All" button: clear dropdown selections */
  if (allBtn) {
    allBtn.addEventListener("click", function () { resetUi(); closeAll(); });
  }
  /* Keep the page still while a Dogs / Cats dropdown is open */
  function blockPageScroll(e) {
    if (!bar.querySelector(".pet-filter.is-open")) return;
    if (e.target.closest && e.target.closest(".pet-filter-menu")) return;
    e.preventDefault();
  }
  document.addEventListener("wheel", blockPageScroll, { passive: false });
  document.addEventListener("touchmove", blockPageScroll, { passive: false });
  /* Close when clicking outside or pressing Escape */
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".pet-filter")) closeAll();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeAll();
  });

  /* Start clean (ignore any #hash left in the URL) */
  activeSubcategoryFilter = "all";
  activeUseFilter = "all";
  drawFilteredProducts(grid, "reviews");
}
/* ===== HOME PAGE: FAQ "More" popup (grows out of the More button) ===== */
function initFaqMorePopup() {
  var moreBtn = document.getElementById("faq-more-btn");
  var tpl = document.getElementById("faq-more-template");
  if (!moreBtn || !tpl) return;

  var OPEN_MS = 520;   /* open animation time (ms) */
  var CLOSE_MS = 340;  /* must be a little longer than the close animation below */
  var modal = null, card, bodyEl, closeBtn, parts;
  var anims = [];
  var closeTimer = null;
  var locked = false;
  var savedScrollY = 0;
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function build() {
    modal = document.createElement("div");
    modal.className = "faq-modal";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "faq-modal-title");
    modal.innerHTML =
      '<div class="faq-modal-card">' +
        '<div class="faq-modal-head">' +
          '<div>' +
            '<span class="faq-modal-eyebrow">FAQ</span>' +
            '<h3 id="faq-modal-title" class="faq-modal-title">More Questions</h3>' +
          '</div>' +
          '<button type="button" class="faq-modal-close" aria-label="Close">&times;</button>' +
        '</div>' +
        '<div class="faq-modal-body" tabindex="0"><div class="faq-list"></div></div>' +
        '<div class="faq-modal-foot"><button type="button" class="btn-outline faq-modal-less">Close</button></div>' +
      '</div>';
    document.body.appendChild(modal);

    card = modal.querySelector(".faq-modal-card");
    bodyEl = modal.querySelector(".faq-modal-body");
    closeBtn = modal.querySelector(".faq-modal-close");
    parts = modal.querySelectorAll(".faq-modal-head, .faq-modal-body, .faq-modal-foot");
    modal.querySelector(".faq-list").appendChild(tpl.content.cloneNode(true));

    /* plus icon opens / closes an answer, Show Less / X / outside click closes the popup */
    modal.addEventListener("click", function (event) {
      var q = event.target.closest(".faq-question");
      if (q) {
        var item = q.closest(".faq-item");
        var isOpen = item.classList.toggle("is-open");
        q.setAttribute("aria-expanded", String(isOpen));
        return;
      }
      if (event.target === modal || event.target.closest(".faq-modal-close") || event.target.closest(".faq-modal-less")) {
        closeModal();
      }
    });

    /* stop the page behind from scrolling */
    function blockOutsideScroll(event) {
      if (!bodyEl.contains(event.target)) event.preventDefault();
    }
    modal.addEventListener("touchmove", blockOutsideScroll, { passive: false });
    modal.addEventListener("wheel", blockOutsideScroll, { passive: false });

    document.addEventListener("keydown", function (event) {
      if (!modal.hidden && event.key === "Escape") closeModal();
    });
  }

  function lockPageScroll() {
    if (locked) return;
    locked = true;
    savedScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    var scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    var b = document.body;
    b.style.position = "fixed";
    b.style.top = "-" + savedScrollY + "px";
    b.style.left = "0";
    b.style.right = "0";
    b.style.width = "100%";
    if (scrollbarWidth > 0) b.style.paddingRight = scrollbarWidth + "px";
  }

  function unlockPageScroll() {
    if (!locked) return;
    locked = false;
    var b = document.body;
    b.style.position = "";
    b.style.top = "";
    b.style.left = "";
    b.style.right = "";
    b.style.width = "";
    b.style.paddingRight = "";
    window.scrollTo({ top: savedScrollY, left: 0, behavior: "instant" });
  }

  function stopAnims() {
    anims.forEach(function (a) { a.cancel(); });
    anims = [];
  }

  /* Transform that makes the popup look exactly like the More button */
  function buttonTransform() {
    var from = moreBtn.getBoundingClientRect();
    var to = card.getBoundingClientRect();
    if (!to.width || !to.height) return null;
    return "translate(" + (from.left - to.left) + "px, " + (from.top - to.top) + "px) scale(" +
      (from.width / to.width) + ", " + (from.height / to.height) + ")";
  }

  function playOpen() {
    stopAnims();
    if (reduceMotion || !card.animate) return;
    var from = buttonTransform();
    card.style.transformOrigin = from ? "0 0" : "50% 50%";
    anims.push(card.animate(
      [{ transform: from || "scale(0.92)" }, { transform: "none" }],
      { duration: OPEN_MS, easing: "cubic-bezier(0.3, 1.2, 0.4, 1)" }
    ));
    if (!from) {
      anims.push(card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" }));
    }
    /* text inside fades in slowly after the popup is almost fully open */
    parts.forEach(function (el) {
      anims.push(el.animate([{ opacity: 0 }, { opacity: 1 }],
        { duration: 320, delay: 260, easing: "ease-out", fill: "backwards" }));
    });
  }

  function playClose() {
    stopAnims();
    if (reduceMotion || !card.animate) return;
    var to = buttonTransform();
    card.style.transformOrigin = to ? "0 0" : "50% 50%";
    anims.push(card.animate(
      [{ transform: "none" }, { transform: to || "scale(0.92)" }],
      { duration: 320, easing: "cubic-bezier(0.5, 0, 0.2, 1)", fill: "forwards" }
    ));
    anims.push(card.animate(
      [{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }],
      { duration: 320, easing: "linear", fill: "forwards" }
    ));
    parts.forEach(function (el) {
      anims.push(el.animate([{ opacity: 1 }, { opacity: 0 }],
        { duration: 140, easing: "ease-in", fill: "forwards" }));
    });
  }

  function openModal() {
    if (!modal) build();
    clearTimeout(closeTimer);
    stopAnims();
    lockPageScroll();
    modal.querySelectorAll(".faq-item.is-open").forEach(function (item) {
      item.classList.remove("is-open");
      item.querySelector(".faq-question").setAttribute("aria-expanded", "false");
    });
    modal.hidden = false;
    bodyEl.scrollTop = 0;
    void modal.offsetWidth;                  /* let the browser paint the start state first */
    modal.classList.add("is-visible");       /* fades in the dark background */
    playOpen();                              /* popup grows out of the More button */
    moreBtn.setAttribute("aria-expanded", "true");
    closeBtn.focus({ preventScroll: true });
  }

  function closeModal() {
    if (!modal || modal.hidden || !modal.classList.contains("is-visible")) return;
    playClose();                             /* popup shrinks back into the More button */
    modal.classList.remove("is-visible");    /* fades out the dark background */
    unlockPageScroll();
    moreBtn.setAttribute("aria-expanded", "false");
    closeTimer = setTimeout(function () {
      modal.hidden = true;
      stopAnims();
      moreBtn.focus({ preventScroll: true });
    }, CLOSE_MS);
  }

  moreBtn.addEventListener("click", openModal);
}

