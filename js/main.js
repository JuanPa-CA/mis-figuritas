/* ============================================================
   LÓGICA DEL CATÁLOGO — v2
   Búsqueda, filtros, orden, agrupar, favoritas, estadísticas,
   modal con navegación/compartir/fichas, añadir/editar, export,
   atajos de teclado, PWA, tema claro/oscuro.
   ============================================================ */

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const grid        = $("grid");
  const grouped     = $("grouped");
  const filtersBox  = $("filters");
  const searchInput = $("searchInput");
  const searchClear = $("searchClear");
  const sortSelect  = $("sortSelect");
  const countPill   = $("countPill");
  const emptyMsg    = $("emptyMsg");
  const favFilter   = $("favFilter");
  const favCount    = $("favCount");
  const randomBtn   = $("randomBtn");
  const groupToggle = $("groupToggle");
  const statsToggle = $("statsToggle");
  const statsPanel  = $("statsPanel");
  const statsSummary= $("statsSummary");
  const statsBars   = $("statsBars");
  const toTop       = $("toTop");
  const collStats   = $("collectionStats");

  // Modal detalle
  const modal      = $("modal");
  const modalMedia = $("modalMedia");
  const modalCat   = $("modalCat");
  const modalName  = $("modalName");
  const modalDesc  = $("modalDesc");
  const modalSpecs = $("modalSpecs");
  const modalClose = $("modalClose");
  const modalPrev  = $("modalPrev");
  const modalNext  = $("modalNext");
  const modalFav   = $("modalFav");
  const modalPos   = $("modalPos");
  const modalShare = $("modalShare");
  const modalEdit  = $("modalEdit");
  const modalDelete= $("modalDelete");

  // Modal añadir/editar
  const addModal   = $("addModal");
  const addForm    = $("addForm");
  const addTitle   = $("addTitle");
  const addClose   = $("addClose");
  const addCancel  = $("addCancel");
  const addBtn     = $("addBtn");

  // Ayuda
  const helpModal  = $("helpModal");
  const helpBtn    = $("helpBtn");
  const helpClose  = $("helpClose");

  const exportBtn  = $("exportBtn");
  const printBtn   = $("printBtn");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover)").matches;

  // Elementos v3
  const scrollBar  = $("scrollBar");
  const bgGlow     = $("bgGlow");
  const toastWrap  = $("toastWrap");
  const densityBtn = $("densityBtn");
  const hero       = $("hero");
  const heroMedia  = $("heroMedia");
  const heroName   = $("heroName");
  const heroCat    = $("heroCat");
  const heroDesc   = $("heroDesc");
  const heroView   = $("heroView");
  const heroShuffle= $("heroShuffle");

  let activeCat = "todas";
  let query = "";
  let favOnly = false;
  let sortMode = "default";
  let groupView = false;
  let currentList = [];
  let currentIdx = -1;
  let editingId = null;

  const catById = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c]));

  /* ---------- Figuritas personalizadas (localStorage) ---------- */
  const CUSTOM_KEY = "fig-custom";
  function loadCustom() {
    try { const a = JSON.parse(localStorage.getItem(CUSTOM_KEY) || "[]"); return Array.isArray(a) ? a : []; }
    catch (_) { return []; }
  }
  let customFigs = loadCustom();
  let ALL = FIGURITAS.concat(customFigs);
  function saveCustom() {
    try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(customFigs)); } catch (_) {}
    ALL = FIGURITAS.concat(customFigs);
  }
  const byId = (id) => ALL.find((f) => f.id === id);

  /* ---------- Favoritas ---------- */
  const FAV_KEY = "fig-favs";
  let favSet;
  try {
    const stored = JSON.parse(localStorage.getItem(FAV_KEY) || "null");
    favSet = new Set(Array.isArray(stored) ? stored : FIGURITAS.filter((f) => f.fav).map((f) => f.id));
  } catch (_) { favSet = new Set(FIGURITAS.filter((f) => f.fav).map((f) => f.id)); }
  function saveFavs() { try { localStorage.setItem(FAV_KEY, JSON.stringify([...favSet])); } catch (_) {} }
  const isFav = (id) => favSet.has(id);
  function toggleFav(id) { favSet.has(id) ? favSet.delete(id) : favSet.add(id); saveFavs(); }

  /* ---------- Helpers ---------- */
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function escapeAttr(str) {
    return String(str).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  const catLabel = (id) => (catById[id] && catById[id].nombre) || id;
  const catColor = (id) => (catById[id] && catById[id].color) || "#ddd";
  const catEmoji = (id) => (catById[id] && catById[id].emoji) || "📦";

  function placeholderHTML(fig) {
    return `<div class="placeholder" style="background:${escapeAttr(fig.color || "#ddd")}">${fig.emoji || "📦"}</div>`;
  }
  function mediaHTML(fig) {
    if (fig.img) return `<img src="${escapeAttr(fig.img)}" alt="${escapeAttr(fig.nombre)}" loading="lazy" data-fallback="${escapeAttr(fig.id)}" />`;
    return placeholderHTML(fig);
  }
  // Carga (blur-up) + respaldo si falla
  function wireImages(root) {
    root.querySelectorAll("img[data-fallback]").forEach((img) => {
      if (img.complete && img.naturalWidth > 0) img.classList.add("loaded");
      else img.addEventListener("load", () => img.classList.add("loaded"), { once: true });
      img.addEventListener("error", function () {
        const fig = byId(img.dataset.fallback);
        if (fig) img.outerHTML = placeholderHTML(fig);
      }, { once: true });
    });
  }

  /* ---------- Estrella de favorita (sin re-render = sin parpadeo) ---------- */
  function refreshFavButton(id) {
    const fav = isFav(id);
    document.querySelectorAll(`.card-fav[data-fav="${CSS.escape(id)}"]`).forEach((btn) => {
      btn.setAttribute("aria-pressed", String(fav));
      btn.title = fav ? "Quitar de favoritas" : "Marcar favorita";
      btn.textContent = fav ? "⭐" : "☆";
    });
    updateCollectionStats();
    if (!statsPanel.hidden) renderStats();
  }
  function removeCardFromView(id) {
    document.querySelectorAll(`.card[data-id="${CSS.escape(id)}"]`).forEach((c) => c.remove());
    recountVisible();
  }
  function recountVisible() {
    const n = document.querySelectorAll(".catalogo .card").length;
    countPill.textContent = `${n} figurita${n === 1 ? "" : "s"}`;
    emptyMsg.hidden = n !== 0;
  }

  /* ---------- Animación de estrellas ---------- */
  function starBurst(x, y) {
    if (reduceMotion || x == null) return;
    const burst = document.createElement("div");
    burst.className = "star-burst";
    burst.style.left = x + "px"; burst.style.top = y + "px";
    const glyphs = ["⭐", "✨", "🌟"];
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("span");
      s.className = "star-particle";
      s.textContent = glyphs[i % glyphs.length];
      const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.6;
      const dist = 45 + Math.random() * 55;
      s.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      s.style.setProperty("--dy", Math.sin(ang) * dist + "px");
      s.style.setProperty("--r", (Math.random() * 540 - 180) + "deg");
      s.style.fontSize = (0.8 + Math.random() * 0.9) + "rem";
      s.style.animationDelay = Math.floor(Math.random() * 90) + "ms";
      burst.appendChild(s);
    }
    document.body.appendChild(burst);
    setTimeout(() => burst.remove(), 1100);
  }
  function popBtn(btn) {
    if (!btn || reduceMotion) return;
    btn.classList.remove("just-faved"); void btn.offsetWidth; btn.classList.add("just-faved");
    setTimeout(() => btn.classList.remove("just-faved"), 450);
  }

  /* ---------- Toasts ---------- */
  function toast(msg) {
    const t = document.createElement("div");
    t.className = "toast"; t.textContent = msg;
    toastWrap.appendChild(t);
    setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 260); }, 2200);
  }

  /* ---------- Conteo animado ---------- */
  function animateCount(el, to, dur) {
    to = +to; dur = dur || 700;
    if (reduceMotion) { el.textContent = to; return; }
    const t0 = performance.now();
    (function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- Rareza (según cuántas hay en su categoría) ---------- */
  function rarityOf(fig) {
    const n = ALL.filter((f) => f.categoria === fig.categoria).length;
    if (n <= 1) return { k: "epica", label: "Épica" };
    if (n <= 3) return { k: "rara", label: "Rara" };
    return { k: "comun", label: "Común" };
  }

  /* ---------- Filtros ---------- */
  function renderFilters() {
    filtersBox.innerHTML = CATEGORIAS.map((c) => {
      const selected = c.id === activeCat && !favOnly;
      const count = c.id === "todas" ? ALL.length : ALL.filter((f) => f.categoria === c.id).length;
      return `<button class="filter-btn" role="tab" data-cat="${c.id}" aria-selected="${selected}"
                style="background:${selected ? c.color : "var(--surface)"}">
                ${c.emoji || ""} ${c.nombre} <span style="opacity:.6">(${count})</span>
              </button>`;
    }).join("");
  }

  /* ---------- Listado + orden ---------- */
  function computeList() {
    const q = norm(query.trim());
    let list = ALL.filter((f) => {
      const okCat = activeCat === "todas" || f.categoria === activeCat;
      const okFav = !favOnly || isFav(f.id);
      const okQ = !q ||
        norm(f.nombre).includes(q) ||
        norm(catLabel(f.categoria)).includes(q) ||
        norm(f.desc || "").includes(q);
      return okCat && okFav && okQ;
    });
    if (sortMode === "az") list.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    else if (sortMode === "za") list.sort((a, b) => b.nombre.localeCompare(a.nombre, "es"));
    else if (sortMode === "cat") list.sort((a, b) =>
      catLabel(a.categoria).localeCompare(catLabel(b.categoria), "es") || a.nombre.localeCompare(b.nombre, "es"));
    return list;
  }

  function cardHTML(fig, i) {
    const fav = isFav(fig.id);
    const q = norm(query.trim());
    let name = escapeAttr(fig.nombre);
    if (q && norm(fig.nombre).includes(q)) {
      // resaltar coincidencia (sobre el texto ya escapado, insensible a acentos)
      const idx = norm(fig.nombre).indexOf(q);
      const raw = fig.nombre;
      name = escapeAttr(raw.slice(0, idx)) + "<mark>" + escapeAttr(raw.slice(idx, idx + q.length)) + "</mark>" + escapeAttr(raw.slice(idx + q.length));
    }
    const r = rarityOf(fig);
    const desc = fig.desc ? `<div class="card-hover">${escapeAttr(fig.desc)}</div>` : "";
    return `
      <article class="card" data-id="${escapeAttr(fig.id)}" tabindex="0" role="button" aria-label="Ver ${escapeAttr(fig.nombre)}" style="animation-delay:${Math.min(i, 12) * 0.03}s">
        <span class="rarity-ribbon rarity-${r.k}">${r.label}</span>
        <button class="card-fav" data-fav="${escapeAttr(fig.id)}" aria-pressed="${fav}" title="${fav ? "Quitar de favoritas" : "Marcar favorita"}">${fav ? "⭐" : "☆"}</button>
        <div class="card-media">
          ${mediaHTML(fig)}
          <span class="card-tag" style="background:${catColor(fig.categoria)}">${catEmoji(fig.categoria)} ${catLabel(fig.categoria)}</span>
          ${desc}
        </div>
        <div class="card-info">
          <h3 class="card-name">${name}</h3>
          <span class="card-cta">Ver detalle</span>
        </div>
      </article>`;
  }

  function applyCatTheme() {
    const c = (activeCat !== "todas" && !favOnly) ? catColor(activeCat) : "#ff5c8a";
    document.documentElement.style.setProperty("--theme", c);
  }

  function render() {
    currentList = computeList();
    const n = currentList.length;
    countPill.textContent = `${n} figurita${n === 1 ? "" : "s"}`;
    emptyMsg.hidden = n !== 0;
    applyCatTheme();
    const shelf = favOnly ? " grid--shelf" : "";

    if (groupView) {
      grid.hidden = true; grouped.hidden = false; grid.innerHTML = "";
      const cats = CATEGORIAS.filter((c) => c.id !== "todas" && currentList.some((f) => f.categoria === c.id));
      grouped.innerHTML = cats.map((c) => {
        const items = currentList.filter((f) => f.categoria === c.id);
        return `<section class="group-section">
          <div class="group-header" style="background:${c.color}">
            ${c.emoji || ""} ${c.nombre} <span class="gh-count">(${items.length})</span>
          </div>
          <div class="grid${shelf}">${items.map((f, i) => cardHTML(f, i)).join("")}</div>
        </section>`;
      }).join("");
      wireImages(grouped);
    } else {
      grouped.hidden = true; grid.hidden = false; grouped.innerHTML = "";
      grid.className = "grid" + shelf;
      grid.innerHTML = currentList.map((f, i) => cardHTML(f, i)).join("");
      wireImages(grid);
    }
  }

  /* ---------- Hero: figurita destacada ---------- */
  let heroFig = null;
  function dayFeatured() {
    const start = new Date(new Date().getFullYear(), 0, 0);
    const doy = Math.floor((Date.now() - start) / 86400000);
    return ALL[doy % ALL.length];
  }
  function renderHero(fig) {
    if (!hero || !fig) return;
    heroFig = fig;
    heroMedia.innerHTML = mediaHTML(fig);
    wireImages(heroMedia);
    heroName.textContent = fig.nombre;
    heroCat.textContent = `${catEmoji(fig.categoria)} ${catLabel(fig.categoria)}`;
    heroCat.style.background = catColor(fig.categoria);
    heroDesc.textContent = fig.desc || "Una de las joyas de la colección.";
    hero.style.setProperty("--theme", catColor(fig.categoria));
    hero.hidden = false;
  }

  /* ---------- Estadísticas ---------- */
  function updateCollectionStats(animate) {
    const total = ALL.length;
    const favs = ALL.filter((f) => isFav(f.id)).length;
    const cats = new Set(ALL.map((f) => f.categoria)).size;
    collStats.innerHTML =
      `<span class="cs-pill">🧩 <b data-n="${total}">0</b> figuritas</span>` +
      `<span class="cs-pill">⭐ <b data-n="${favs}">0</b> favoritas</span>` +
      `<span class="cs-pill">🗂️ <b data-n="${cats}">0</b> categorías</span>`;
    collStats.querySelectorAll("b").forEach((b) => {
      const n = +b.dataset.n;
      if (animate) animateCount(b, n); else b.textContent = n;
    });
    favCount.textContent = `(${favs})`;
  }
  function renderStats() {
    const total = ALL.length;
    const favs = ALL.filter((f) => isFav(f.id)).length;
    const used = CATEGORIAS.filter((c) => c.id !== "todas" && ALL.some((f) => f.categoria === c.id));
    const counts = used.map((c) => ({ c, n: ALL.filter((f) => f.categoria === c.id).length }));
    const max = Math.max(1, ...counts.map((x) => x.n));
    statsSummary.innerHTML =
      `<span class="stat-chip">🧩 <b data-n="${total}">0</b> en total</span>` +
      `<span class="stat-chip">⭐ <b data-n="${favs}">0</b> favoritas (${Math.round(favs / total * 100)}%)</span>` +
      `<span class="stat-chip">🗂️ <b data-n="${used.length}">0</b> categorías</span>`;
    statsSummary.querySelectorAll("b").forEach((b) => animateCount(b, +b.dataset.n));
    statsBars.innerHTML = counts
      .sort((a, b) => b.n - a.n)
      .map(({ c, n }) => `
        <div class="bar-row">
          <span class="bar-label">${c.emoji || ""} ${c.nombre}</span>
          <span class="bar-track"><span class="bar-fill" style="width:0;background:${c.color}" data-w="${(n / max * 100).toFixed(1)}"></span></span>
          <span class="bar-val">${n}</span>
        </div>`).join("");
    requestAnimationFrame(() => statsBars.querySelectorAll(".bar-fill").forEach((f) => { f.style.width = f.dataset.w + "%"; }));
  }

  /* ---------- Modal detalle ---------- */
  function showFig(fig) {
    modalMedia.querySelectorAll("img, .placeholder").forEach((el) => el.remove());
    modalMedia.insertAdjacentHTML("afterbegin", mediaHTML(fig));
    wireImages(modalMedia);
    modalCat.textContent = `${catEmoji(fig.categoria)} ${catLabel(fig.categoria)}`;
    modalCat.style.background = catColor(fig.categoria);
    modalName.textContent = fig.nombre;
    modalDesc.textContent = fig.desc || "Sin descripción todavía.";

    const specs = [];
    specs.push(["Categoría", catLabel(fig.categoria)]);
    if (fig.origen) specs.push(["Origen", fig.origen]);
    specs.push(["Favorita", isFav(fig.id) ? "Sí ⭐" : "No"]);
    if (fig.custom) specs.push(["Tipo", "Añadida por mí ✏️"]);
    modalSpecs.innerHTML = specs.map(([k, v]) => `<dt>${k}</dt><dd>${escapeAttr(v)}</dd>`).join("");

    modalPos.textContent = `${currentIdx + 1} / ${currentList.length}`;
    const fav = isFav(fig.id);
    modalFav.textContent = fav ? "⭐" : "☆";
    modalFav.setAttribute("aria-pressed", String(fav));
    modalFav.setAttribute("aria-label", fav ? "Quitar de favoritas" : "Marcar como favorita");
    const many = currentList.length > 1;
    modalPrev.hidden = !many; modalNext.hidden = !many;
    modalEdit.hidden = !fig.custom;
    modalDelete.hidden = !fig.custom;
    modalShare.textContent = "🔗 Copiar enlace";
    try { history.replaceState(null, "", "#" + encodeURIComponent(fig.id)); } catch (_) {}
  }
  function openModal(fig, originEl) {
    currentIdx = currentList.findIndex((f) => f.id === fig.id);
    if (currentIdx < 0) { currentList = [fig]; currentIdx = 0; }
    showFig(fig);
    const card = modal.querySelector(".modal-card");
    card.classList.remove("zooming");
    if (originEl && !reduceMotion) {
      const r = originEl.getBoundingClientRect();
      card.style.setProperty("--fromX", (r.left + r.width / 2 - window.innerWidth / 2) + "px");
      card.style.setProperty("--fromY", (r.top + r.height / 2 - window.innerHeight / 2) + "px");
      void card.offsetWidth;
      card.classList.add("zooming");
      card.addEventListener("animationend", () => card.classList.remove("zooming"), { once: true });
    }
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modalClose.focus();
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
    try { history.replaceState(null, "", location.pathname + location.search); } catch (_) {}
  }
  function navModal(step) {
    if (currentList.length < 2) return;
    currentIdx = (currentIdx + step + currentList.length) % currentList.length;
    showFig(currentList[currentIdx]);
  }

  /* ---------- Añadir / editar ---------- */
  function fillCategorySelect() {
    const sel = $("fCategoria");
    sel.innerHTML = CATEGORIAS.filter((c) => c.id !== "todas")
      .map((c) => `<option value="${c.id}">${c.emoji || ""} ${c.nombre}</option>`).join("");
  }
  function openAdd(fig) {
    editingId = fig ? fig.id : null;
    addTitle.textContent = fig ? "✏️ Editar figurita" : "➕ Añadir figurita";
    $("fNombre").value = fig ? fig.nombre : "";
    $("fCategoria").value = fig ? fig.categoria : "minecraft";
    $("fEmoji").value = fig ? (fig.emoji || "") : "";
    $("fColor").value = fig && /^#[0-9a-f]{6}$/i.test(fig.color || "") ? fig.color : "#ffde59";
    $("fImg").value = fig ? (fig.img || "") : "";
    $("fDesc").value = fig ? (fig.desc || "") : "";
    addModal.hidden = false;
    document.body.style.overflow = "hidden";
    $("fNombre").focus();
  }
  function closeAdd() { addModal.hidden = true; document.body.style.overflow = ""; editingId = null; }

  addForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = {
      nombre: $("fNombre").value.trim() || "Sin nombre",
      categoria: $("fCategoria").value,
      emoji: $("fEmoji").value.trim() || "📦",
      color: $("fColor").value,
      img: $("fImg").value.trim(),
      desc: $("fDesc").value.trim(),
      custom: true,
    };
    if (editingId) {
      const f = customFigs.find((x) => x.id === editingId);
      if (f) Object.assign(f, data);
    } else {
      data.id = "custom-" + Date.now();
      customFigs.push(data);
    }
    saveCustom();
    renderFilters(); updateCollectionStats(); if (!statsPanel.hidden) renderStats();
    render();
    toast(editingId ? "✏️ Figurita actualizada" : "➕ Figurita añadida");
    closeAdd();
  });

  function deleteCustom(id) {
    if (!confirm("¿Eliminar esta figurita de tu colección?")) return;
    customFigs = customFigs.filter((x) => x.id !== id);
    favSet.delete(id); saveFavs();
    saveCustom();
    closeModal();
    renderFilters(); updateCollectionStats(); if (!statsPanel.hidden) renderStats();
    render();
  }

  /* ---------- Exportar ---------- */
  function exportCollection() {
    const favs = ALL.filter((f) => isFav(f.id));
    const list = (favs.length ? favs : ALL);
    const titulo = favs.length ? "MIS FIGURITAS FAVORITAS" : "MI COLECCIÓN DE FIGURITAS";
    const lines = [titulo, "=".repeat(titulo.length), ""];
    const byCat = {};
    list.forEach((f) => { (byCat[f.categoria] = byCat[f.categoria] || []).push(f); });
    CATEGORIAS.forEach((c) => {
      if (c.id === "todas" || !byCat[c.id]) return;
      lines.push(`${c.nombre} (${byCat[c.id].length})`);
      byCat[c.id].forEach((f) => lines.push(`  • ${f.nombre}${isFav(f.id) ? " ⭐" : ""}`));
      lines.push("");
    });
    lines.push(`Total: ${list.length} figuritas — ${new Date().toLocaleDateString("es")}`);
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = favs.length ? "mis-figuritas-favoritas.txt" : "mi-coleccion-figuritas.txt";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast("💾 Colección exportada");
  }

  /* ---------- Tilt 3D sutil ---------- */
  function wireTilt(container) {
    if (!canHover || reduceMotion) return;
    container.addEventListener("mousemove", (e) => {
      const card = e.target.closest(".card");
      if (!card) return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `translate(-4px,-4px) perspective(700px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg)`;
    });
    container.addEventListener("mouseout", (e) => {
      const card = e.target.closest(".card");
      if (card) card.style.transform = "";
    });
  }

  /* ---------- Eventos ---------- */
  filtersBox.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    activeCat = btn.dataset.cat; favOnly = false;
    favFilter.setAttribute("aria-pressed", "false");
    renderFilters(); render();
  });

  searchInput.addEventListener("input", (e) => {
    query = e.target.value; searchClear.hidden = !query; render();
  });
  searchClear.addEventListener("click", () => {
    query = ""; searchInput.value = ""; searchClear.hidden = true; searchInput.focus(); render();
  });
  sortSelect.addEventListener("change", (e) => { sortMode = e.target.value; render(); });

  favFilter.addEventListener("click", () => {
    favOnly = !favOnly; favFilter.setAttribute("aria-pressed", String(favOnly));
    renderFilters(); render();
  });
  groupToggle.addEventListener("click", () => {
    groupView = !groupView; groupToggle.setAttribute("aria-pressed", String(groupView)); render();
  });
  statsToggle.addEventListener("click", () => {
    const show = statsPanel.hidden;
    statsPanel.hidden = !show; statsToggle.setAttribute("aria-pressed", String(show));
    if (show) renderStats();
  });
  randomBtn.addEventListener("click", () => {
    const pool = currentList.length ? currentList : ALL;
    const fig = pool[Math.floor(Math.random() * pool.length)];
    if (fig) openModal(fig);
  });

  function onCardAreaClick(e) {
    const favBtn = e.target.closest(".card-fav");
    if (favBtn) {
      e.stopPropagation();
      const id = favBtn.dataset.fav;
      toggleFav(id);
      const fav = isFav(id);
      if (fav) { starBurst(e.clientX, e.clientY); popBtn(favBtn); toast("⭐ Añadida a favoritas"); }
      refreshFavButton(id);
      if (favOnly && !fav) removeCardFromView(id);
      return;
    }
    const card = e.target.closest(".card");
    if (!card) return;
    const fig = byId(card.dataset.id);
    if (fig) openModal(fig, card);
  }
  function onCardAreaKey(e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    const card = e.target.closest(".card");
    if (!card) return;
    e.preventDefault();
    const fig = byId(card.dataset.id);
    if (fig) openModal(fig);
  }
  grid.addEventListener("click", onCardAreaClick);
  grid.addEventListener("keydown", onCardAreaKey);
  grouped.addEventListener("click", onCardAreaClick);
  grouped.addEventListener("keydown", onCardAreaKey);
  wireTilt(grid); wireTilt(grouped);

  // Modal detalle
  modalClose.addEventListener("click", closeModal);
  modalPrev.addEventListener("click", () => navModal(-1));
  modalNext.addEventListener("click", () => navModal(1));
  modalFav.addEventListener("click", (e) => {
    const fig = currentList[currentIdx]; if (!fig) return;
    toggleFav(fig.id);
    const fav = isFav(fig.id);
    modalFav.textContent = fav ? "⭐" : "☆";
    modalFav.setAttribute("aria-pressed", String(fav));
    modalFav.setAttribute("aria-label", fav ? "Quitar de favoritas" : "Marcar como favorita");
    if (fav) { const r = modalFav.getBoundingClientRect(); starBurst(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2); popBtn(modalFav); toast("⭐ Añadida a favoritas"); }
    refreshFavButton(fig.id);
    showFig(fig); // actualiza la ficha "Favorita"
    if (favOnly && !fav) removeCardFromView(fig.id);
  });
  modalShare.addEventListener("click", async () => {
    const url = location.origin + location.pathname + "#" + encodeURIComponent(currentList[currentIdx].id);
    try { await navigator.clipboard.writeText(url); modalShare.textContent = "✅ ¡Enlace copiado!"; toast("🔗 Enlace copiado"); }
    catch (_) { modalShare.textContent = url; }
    setTimeout(() => { modalShare.textContent = "🔗 Copiar enlace"; }, 1800);
  });
  modalEdit.addEventListener("click", () => { const f = currentList[currentIdx]; if (f) { closeModal(); openAdd(f); } });
  modalDelete.addEventListener("click", () => { const f = currentList[currentIdx]; if (f) deleteCustom(f.id); });
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

  // Añadir/editar
  addBtn.addEventListener("click", () => openAdd(null));
  addClose.addEventListener("click", closeAdd);
  addCancel.addEventListener("click", closeAdd);
  addModal.addEventListener("click", (e) => { if (e.target === addModal) closeAdd(); });

  // Ayuda
  function openHelp() { helpModal.hidden = false; document.body.style.overflow = "hidden"; helpClose.focus(); }
  function closeHelp() { helpModal.hidden = true; document.body.style.overflow = ""; }
  helpBtn.addEventListener("click", openHelp);
  helpClose.addEventListener("click", closeHelp);
  helpModal.addEventListener("click", (e) => { if (e.target === helpModal) closeHelp(); });

  exportBtn.addEventListener("click", exportCollection);
  printBtn.addEventListener("click", () => window.print());

  /* ---------- Teclado global ---------- */
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName);
    if (e.key === "Escape") {
      if (!modal.hidden) return closeModal();
      if (!addModal.hidden) return closeAdd();
      if (!helpModal.hidden) return closeHelp();
    }
    if (!modal.hidden) {
      if (e.key === "ArrowLeft") navModal(-1);
      else if (e.key === "ArrowRight") navModal(1);
      return;
    }
    if (typing) return;
    if (e.key === "/") { e.preventDefault(); searchInput.focus(); }
    else if (e.key === "?" ) { e.preventDefault(); openHelp(); }
    else if (e.key.toLowerCase() === "f") { favFilter.click(); }
    else if (e.key.toLowerCase() === "g") { groupToggle.click(); }
    else if (e.key.toLowerCase() === "r") { randomBtn.click(); }
  });

  /* ---------- Hero: botones ---------- */
  if (heroView) heroView.addEventListener("click", () => { if (heroFig) openModal(heroFig, heroMedia); });
  if (heroShuffle) heroShuffle.addEventListener("click", () => {
    let fig;
    do { fig = ALL[Math.floor(Math.random() * ALL.length)]; } while (ALL.length > 1 && heroFig && fig.id === heroFig.id);
    renderHero(fig);
  });

  /* ---------- Fondo LEGO interactivo (glow sigue el cursor) ---------- */
  if (bgGlow && canHover && !reduceMotion) {
    let raf = 0;
    window.addEventListener("pointermove", (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        bgGlow.style.setProperty("--mx", e.clientX + "px");
        bgGlow.style.setProperty("--my", e.clientY + "px");
        raf = 0;
      });
    }, { passive: true });
  }

  /* ---------- Barra de progreso de scroll + volver arriba ---------- */
  function updateScrollBar() {
    if (!scrollBar) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const p = h > 0 ? (window.scrollY / h) * 100 : 0;
    scrollBar.style.width = p + "%";
  }
  window.addEventListener("scroll", () => {
    toTop.hidden = window.scrollY < 400;
    updateScrollBar();
  }, { passive: true });
  window.addEventListener("resize", updateScrollBar, { passive: true });
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- Toggle de densidad ---------- */
  const DENSITY_KEY = "fig-density";
  function applyDensity(compact) {
    document.body.classList.toggle("compact", compact);
    if (densityBtn) densityBtn.setAttribute("aria-pressed", String(compact));
    try { localStorage.setItem(DENSITY_KEY, compact ? "compact" : "comfy"); } catch (_) {}
  }
  let savedDensity = "comfy";
  try { savedDensity = localStorage.getItem(DENSITY_KEY) || "comfy"; } catch (_) {}
  applyDensity(savedDensity === "compact");
  if (densityBtn) densityBtn.addEventListener("click", () => {
    applyDensity(!document.body.classList.contains("compact"));
  });

  /* ---------- Tema ---------- */
  const themeToggle = $("themeToggle");
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    themeToggle.setAttribute("aria-label", t === "dark" ? "Activar modo claro" : "Activar modo oscuro");
    try { localStorage.setItem("fig-theme", t); } catch (_) {}
  }
  let savedTheme = "light";
  try { savedTheme = localStorage.getItem("fig-theme") || "light"; } catch (_) {}
  applyTheme(savedTheme);
  themeToggle.addEventListener("click", () => {
    applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  /* ---------- PWA ---------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }

  /* ---------- Init ---------- */
  $("year").textContent = new Date().getFullYear();
  fillCategorySelect();
  renderFilters();
  updateCollectionStats(true);
  renderHero(dayFeatured());
  render();
  updateScrollBar();

  // Enlace directo: abrir figurita desde el hash
  const hashId = decodeURIComponent((location.hash || "").replace(/^#/, ""));
  if (hashId) { const f = byId(hashId); if (f) openModal(f); }
})();
