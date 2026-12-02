(function () {
  "use strict";

  const THEME_KEY = "smartmoney_hub_theme_v1";
  const CFG = window.HUB_CONFIG;
  const $ = (id) => document.getElementById(id);

  let activeFilter = "all";
  let searchQuery = "";

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
    $("themeToggleBtn").textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
  }

  function openPreview(item) {
    $("previewModalBadge").textContent = item.badge;
    $("previewModalTitle").textContent = item.title;
    $("previewModalDesc").textContent = item.summary;
    $("previewModalList").innerHTML = (item.modules || []).map((m) => `<li>${m}</li>`).join("");
    const modal = $("previewModal");
    if (modal && typeof modal.showModal === "function") modal.showModal();
  }

  function renderFinder() {
    $("finderGrid").innerHTML = CFG.decisionFinder.map((f) => `
      <a class="finder-card" href="${f.url}" target="_blank" rel="noopener noreferrer">
        <span class="finder-q">${f.question}</span>
        <span class="finder-go">${f.targetName} &rarr;</span>
      </a>
    `).join("");
  }

  function renderAllCards() {
    $("webToolsGrid").innerHTML = CFG.calculators.map((c) => `
      <article class="hub-card" data-cat="web" data-search="${(c.title + " " + c.summary + " " + c.tags).toLowerCase()}">
        <div>
          <span class="offer-badge">${c.badge}</span>
          <h3>${c.title}</h3>
          <p>${c.summary}</p>
          <ul class="hub-bullets">${c.highlights.map((h) => `<li>${h}</li>`).join("")}</ul>
        </div>
        <div class="hub-card-actions">
          <a class="btn btn-primary btn-sm" href="${c.url}" target="_blank" rel="noopener noreferrer">Open Free Calculator &rarr;</a>
        </div>
      </article>
    `).join("");

    $("sheetsGrid").innerHTML = CFG.sheetsOs.map((s, idx) => {
      const hasUrl = Boolean(s.url && s.url.trim());
      const action = hasUrl
        ? `<a class="btn btn-primary btn-sm" data-gumroad-track="${s.id || "sheet"}" href="${s.url}" target="_blank" rel="noopener noreferrer">${s.ctaLabel || "Type 0 for Free Lite &rarr;"}</a>`
        : `<button type="button" class="btn btn-primary btn-sm" data-preview-type="sheets" data-preview-idx="${idx}">Preview Inside (Free Lite)</button>`;
      return `
        <article class="hub-card" data-cat="sheets" data-search="${(s.title + " " + s.summary + " " + s.tags).toLowerCase()}">
          <div>
            <span class="offer-badge">${s.badge}</span>
            <h3>${s.title}</h3>
            <p>${s.summary}</p>
            <ul class="hub-bullets">${s.modules.slice(0, 3).map((m) => `<li>${m}</li>`).join("")}</ul>
          </div>
          <div class="hub-card-actions">${action}</div>
        </article>
      `;
    }).join("");

    $("extensionsGrid").innerHTML = CFG.extensions.map((e, idx) => {
      const hasEdge = Boolean(e.edgeUrl && e.edgeUrl.trim());
      const hasFirefox = Boolean(e.firefoxUrl && e.firefoxUrl.trim());
      const hasUrl = Boolean(e.url && e.url.trim());
      const buttons = [];
      if (hasEdge) {
        const sep = e.edgeUrl.includes("?") ? "&" : "?";
        const edgeHref = `${e.edgeUrl}${sep}utm_source=us-finance-toolkit-hub&utm_medium=web&utm_campaign=hub_extensions&utm_content=${encodeURIComponent(e.id || "edge")}`;
        buttons.push(`<a class="btn btn-primary btn-sm" href="${edgeHref}" data-edge-track="${e.id || "edge"}" target="_blank" rel="noopener noreferrer">${e.edgeLabel || "Install Free on Edge &rarr;"}</a>`);
      }
      if (hasFirefox) {
        const sep = e.firefoxUrl.includes("?") ? "&" : "?";
        const ffHref = `${e.firefoxUrl}${sep}utm_source=us-finance-toolkit-hub&utm_medium=web&utm_campaign=hub_extensions&utm_content=${encodeURIComponent((e.id || "ext") + "_firefox")}`;
        buttons.push(`<a class="btn btn-sm" href="${ffHref}" data-firefox-track="${e.id || "firefox"}" target="_blank" rel="noopener noreferrer">${e.firefoxLabel || "Install Free on Firefox &rarr;"}</a>`);
      }
      if (hasUrl) {
        const cls = (hasEdge || hasFirefox) ? "btn btn-sm" : "btn btn-primary btn-sm";
        buttons.push(`<a class="${cls}" data-gumroad-track="${e.id || "ext-pro"}" href="${e.url}" target="_blank" rel="noopener noreferrer">${e.ctaLabel || "Pro License ($15) &rarr;"}</a>`);
      }
      const action = buttons.length
        ? buttons.join("")
        : `<button type="button" class="btn btn-sm" data-preview-type="ext" data-preview-idx="${idx}">View Features &amp; Setup</button>`;
      return `
        <article class="hub-card" data-cat="extensions" data-search="${(e.title + " " + e.summary + " " + e.tags).toLowerCase()}">
          <div>
            <span class="offer-badge">${e.badge}</span>
            <h3>${e.title}</h3>
            <p>${e.summary}</p>
            <ul class="hub-bullets">${e.modules.map((m) => `<li>${m}</li>`).join("")}</ul>
          </div>
          <div class="hub-card-actions">${action}</div>
        </article>
      `;
    }).join("");

    if ($("bundlesGrid") && CFG.bundles) {
      $("bundlesGrid").innerHTML = CFG.bundles.map((b) => `
        <article class="hub-card" data-cat="bundles" data-search="${(b.title + " " + b.summary + " " + b.tags).toLowerCase()}">
          <div>
            <span class="offer-badge">${b.badge}</span>
            <h3>${b.title}</h3>
            <p>${b.summary}</p>
            <ul class="hub-bullets">${b.modules.map((m) => `<li>${m}</li>`).join("")}</ul>
          </div>
          <div class="hub-card-actions">
            <a class="btn btn-primary btn-sm" data-gumroad-track="${b.id || "bundle"}" href="${b.url}" target="_blank" rel="noopener noreferrer">${b.ctaLabel || "Get Bundle &rarr;"}</a>
          </div>
        </article>
      `).join("");
    }

    document.querySelectorAll("[data-preview-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const type = btn.dataset.previewType;
        const idx = Number(btn.dataset.previewIdx);
        const item = type === "sheets" ? CFG.sheetsOs[idx] : CFG.extensions[idx];
        if (item) openPreview(item);
      });
    });

    if (!window.__edgeTrackBound) {
      window.__edgeTrackBound = true;
      document.addEventListener("click", (ev) => {
        const a = ev.target && ev.target.closest ? ev.target.closest("a[data-edge-track]") : null;
        if (!a) return;
        const extId = a.getAttribute("data-edge-track") || "edge";
        const site = (location.pathname.split("/")[1] || location.hostname || "hub").slice(0, 40);
        if (window.goatcounter && typeof window.goatcounter.count === "function") {
          window.goatcounter.count({
            path: "click/" + site + "/edge-" + extId,
            title: "Edge Store click: " + extId,
            event: true
          });
        }
      }, true);
    }

    if (!window.__gumroadTrackBound) {
      window.__gumroadTrackBound = true;
      document.addEventListener("click", (ev) => {
        const a = ev.target && ev.target.closest ? ev.target.closest("a[data-gumroad-track]") : null;
        if (!a) return;
        const gid = a.getAttribute("data-gumroad-track") || "gumroad";
        if (window.goatcounter && typeof window.goatcounter.count === "function") {
          window.goatcounter.count({
            path: "click/hub/gumroad-" + gid,
            title: "Hub Gumroad click: " + gid,
            event: true
          });
        }
      }, true);
    }
  }

  function applyFilters() {
    const q = searchQuery.trim().toLowerCase();
    let totalVisible = 0;

    document.querySelectorAll(".hub-section").forEach((sec) => {
      const secKey = sec.dataset.sec;
      const catMatch = activeFilter === "all" || activeFilter === secKey;
      let secVisible = 0;

      sec.querySelectorAll(".hub-card").forEach((card) => {
        const textMatch = !q || card.dataset.search.includes(q);
        const show = catMatch && textMatch;
        card.hidden = !show;
        if (show) {
          secVisible++;
          totalVisible++;
        }
      });

      sec.hidden = secVisible === 0;
    });

    $("emptyStateBox").hidden = totalVisible > 0;
  }

  function init() {
    $("brandNameText").textContent = CFG.brand.name;
    $("brandSubText").textContent = CFG.brand.subtitle;
    applyTheme(localStorage.getItem(THEME_KEY) || "light");

    renderFinder();
    renderAllCards();

    $("themeToggleBtn").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(cur === "dark" ? "light" : "dark");
    });

    document.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.filter;
        document.querySelectorAll(".filter-pill").forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
        applyFilters();
      });
    });

    $("hubSearchInput").addEventListener("input", (e) => {
      searchQuery = e.target.value;
      applyFilters();
    });

    $("clearSearchBtn").addEventListener("click", () => {
      searchQuery = "";
      activeFilter = "all";
      $("hubSearchInput").value = "";
      document.querySelectorAll(".filter-pill").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.filter === "all")));
      applyFilters();
    });

    const closeM = () => {
      const m = $("previewModal");
      if (m && m.open) m.close();
    };
    $("closeModalBtn").addEventListener("click", closeM);
    $("modalCloseFooterBtn").addEventListener("click", closeM);
  }

  init();
})();
