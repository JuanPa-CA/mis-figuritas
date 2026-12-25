/* ============================================================
   LÓGICA DEL CATÁLOGO — v4
   v2: búsqueda, filtros, orden, agrupar, favoritas, stats, modal,
       añadir/editar, export, atajos, PWA, tema.
   v3: hero, rareza, tematización, toasts, conteo, zoom, densidad.
   v4: deseadas, cantidades/repetidas, notas, filtros combinados,
       backup JSON, subir foto, compartir imagen PNG, confeti + meta,
       recientes, reordenar favoritas, instalar PWA, acento, mosaico,
       sobre animado, multi-idioma.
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
  const wishFilter  = $("wishFilter");
  const wishCount   = $("wishCount");
  const dupFilter   = $("dupFilter");
  const advBtn      = $("advBtn");
  const advPanel    = $("advPanel");
  const originSelect= $("originSelect");
  const randomBtn   = $("randomBtn");
  const groupToggle = $("groupToggle");
  const viewToggle  = $("viewToggle");
  const statsToggle = $("statsToggle");
  const statsPanel  = $("statsPanel");
  const statsSummary= $("statsSummary");
  const statsBars   = $("statsBars");
  const toTop       = $("toTop");
  const collStats   = $("collectionStats");
  const goalFill    = $("goalFill");
  const goalLabel   = $("goalLabel");

  // Modal detalle
  const modal      = $("modal");
  const modalCard  = modal.querySelector(".modal-card");
  const modalMedia = $("modalMedia");
  const modalCat   = $("modalCat");
  const modalName  = $("modalName");
  const modalDesc  = $("modalDesc");
  const modalSpecs = $("modalSpecs");
  const modalClose = $("modalClose");
  const modalPrev  = $("modalPrev");
  const modalNext  = $("modalNext");
  const modalFav   = $("modalFav");
  const modalWish  = $("modalWish");
  const modalPos   = $("modalPos");
  const modalShare = $("modalShare");
  const modalImage = $("modalImage");
  const modalEdit  = $("modalEdit");
  const modalDelete= $("modalDelete");
  const modalNotes = $("modalNotes");
  const qtyMinus   = $("qtyMinus");
  const qtyPlus    = $("qtyPlus");
  const qtyVal     = $("qtyVal");
  const qtyDup     = $("qtyDup");

  // Añadir/editar
  const addModal   = $("addModal");
  const addForm    = $("addForm");
  const addTitle   = $("addTitle");
  const addClose   = $("addClose");
  const addCancel  = $("addCancel");
  const addBtn     = $("addBtn");
  const fFile      = $("fFile");
  const imgPreview = $("imgPreview");

  // Ayuda / ajustes
  const helpModal  = $("helpModal");
  const helpBtn    = $("helpBtn");
  const helpClose  = $("helpClose");
  const settingsModal = $("settingsModal");
  const settingsBtn   = $("settingsBtn");
  const settingsClose = $("settingsClose");
  const accentSwatches= $("accentSwatches");
  const goalInput     = $("goalInput");
  const exportJsonBtn = $("exportJsonBtn");
  const importJsonBtn = $("importJsonBtn");
  const importFile    = $("importFile");
  const installSection= $("installSection");
  const installBtn    = $("installBtn");
  const resetBtn      = $("resetBtn");

  const exportBtn  = $("exportBtn");
  const printBtn   = $("printBtn");
  const densityBtn = $("densityBtn");
  const langToggle = $("langToggle");
  const shareCanvas= $("shareCanvas");

  // v3
  const scrollBar  = $("scrollBar");
  const bgGlow     = $("bgGlow");
  const toastWrap  = $("toastWrap");
  const hero       = $("hero");
  const heroMedia  = $("heroMedia");
  const heroName   = $("heroName");
  const heroCat    = $("heroCat");
  const heroDesc   = $("heroDesc");
  const heroView   = $("heroView");
  const heroShuffle= $("heroShuffle");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover)").matches;

  /* ================= Estado ================= */
  let activeCats = new Set();      // vacío = Todas
  let query = "";
  let favOnly = false;
  let wishOnly = false;
  let dupOnly = false;
  let rarityFilter = new Set();
  let originFilter = "";
  let sortMode = "default";
  let groupView = false;
  let masonry = false;
  let currentList = [];
  let currentIdx = -1;
  let editingId = null;
  let pendingImg = "";             // dataURL de foto subida en el formulario
  let deferredInstall = null;

  const catById = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c]));

  /* ================= Idioma (i18n) ================= */
  const LANG_KEY = "fig-lang";
  let lang = "es";
  try { lang = localStorage.getItem(LANG_KEY) || "es"; } catch (_) {}
  const I18N = {
    es: {
      tagline: "Mi colección personal de minifiguras — cada una con su historia.",
      search: "Buscar figurita...", sort: "Ordenar:", sortDefault: "Por defecto",
      sortRecent: "Recién añadidas", sortCat: "Categoría",
      favs: "⭐ Favoritas", wish: "💜 Deseadas", dups: "📑 Repetidas", advFilters: "🎛️ Filtros",
      random: "🎲 Sorpréndeme", group: "🗂️ Agrupar", masonry: "🧩 Mosaico", stats: "📊 Estadísticas",
      add: "➕ Añadir", export: "💾 Exportar", print: "🖨️ Imprimir", density: "🔲 Densidad",
      settings: "⚙️ Ajustes", help: "❓ Ayuda",
      rarity: "Rareza:", rComun: "Común", rRara: "Rara", rEpica: "Épica",
      origin: "Origen:", allOrigins: "Todos", multiCatHint: "Consejo: puedes seleccionar varias categorías a la vez.",
      statsTitle: "📊 Estadísticas de la colección", heroKicker: "✨ Figurita del día",
      heroView: "Ver detalle", heroShuffle: "🔀 Otra", empty: "No hay figuritas que coincidan",
      qtyLabel: "Cantidad que tengo:", dupBadge: "📑 Repetida", notesLabel: "📝 Mis notas",
      notesPh: "Dónde la conseguí, estado, anécdota...", shareImg: "🖼️ Imagen", edit: "✏️ Editar", delete: "🗑️ Eliminar",
      fName: "Nombre", fCat: "Categoría", fEmoji: "Emoji", fColor: "Color",
      fPhoto: "Foto desde tu dispositivo", fImg: "Imagen (URL opcional)", fDesc: "Descripción",
      save: "Guardar", cancel: "Cancelar",
      settingsTitle: "⚙️ Ajustes", setAccent: "🎨 Color de acento", setGoal: "🎯 Meta de colección",
      setGoalLabel: "Quiero llegar a", pieces: "piezas", setBackup: "💾 Copia de seguridad",
      setBackupDesc: "Guarda o restaura toda tu colección (figuras, favoritas, deseadas, notas y cantidades).",
      exportJson: "⬇️ Exportar JSON", importJson: "⬆️ Importar JSON",
      setInstall: "📲 Instalar app", setInstallDesc: "Instala MisFiguritas en tu dispositivo para abrirla como una app y usarla sin conexión.",
      install: "📲 Instalar", setDanger: "⚠️ Restablecer", reset: "♻️ Borrar mis datos",
      helpTitle: "⌨️ Atajos de teclado", kbSearch: "Enfocar el buscador", kbFav: "Ver solo favoritas",
      kbWish: "Ver solo deseadas", kbGroup: "Agrupar por categoría", kbMasonry: "Vista mosaico",
      kbRandom: "Figurita al azar", kbNav: "Navegar en el detalle", kbEsc: "Cerrar ventanas", kbHelp: "Mostrar esta ayuda",
      footer: "Mi colección de figuritas, pieza por pieza",
      // dinámicos
      unit1: "figurita", unitN: "figuritas", specCat: "Categoría", specOrigen: "Origen",
      specFav: "Favorita", specWish: "Deseada", specQty: "Cantidad", specTipo: "Tipo",
      tipoMia: "Añadida por mí ✏️", si: "Sí", no: "No", siFav: "Sí ⭐", siWish: "Sí 💜",
      copyLink: "🔗 Copiar enlace", copied: "✅ ¡Enlace copiado!",
      tFav: "⭐ Añadida a favoritas", tUnfav: "☆ Quitada de favoritas",
      tWish: "💜 Añadida a deseadas", tUnwish: "🤍 Quitada de deseadas",
      tLink: "🔗 Enlace copiado", tExport: "💾 Lista exportada", tExportJson: "💾 Copia de seguridad guardada",
      tImport: "✅ Colección importada", tAdd: "➕ Figurita añadida", tEdit: "✏️ Figurita actualizada",
      tImg: "🖼️ Imagen generada", tImgShare: "🖼️ Imagen lista para compartir",
      catDone: "🎉 ¡Categoría completa!", goalDone: "🏆 ¡Meta alcanzada!",
      cDelete: "¿Eliminar esta figurita de tu colección?",
      cImport: "Esto reemplazará tu colección actual por la del archivo. ¿Continuar?",
      cReset: "Se borrarán tus figuras añadidas, favoritas, deseadas, notas y ajustes. ¿Seguro?",
      goalText: (a, b) => `${a} / ${b} piezas`,
    },
    en: {
      tagline: "My personal minifigure collection — each one with its story.",
      search: "Search figure...", sort: "Sort:", sortDefault: "Default",
      sortRecent: "Recently added", sortCat: "Category",
      favs: "⭐ Favorites", wish: "💜 Wishlist", dups: "📑 Duplicates", advFilters: "🎛️ Filters",
      random: "🎲 Surprise me", group: "🗂️ Group", masonry: "🧩 Mosaic", stats: "📊 Stats",
      add: "➕ Add", export: "💾 Export", print: "🖨️ Print", density: "🔲 Density",
      settings: "⚙️ Settings", help: "❓ Help",
      rarity: "Rarity:", rComun: "Common", rRara: "Rare", rEpica: "Epic",
      origin: "Origin:", allOrigins: "All", multiCatHint: "Tip: you can select several categories at once.",
      statsTitle: "📊 Collection stats", heroKicker: "✨ Figure of the day",
      heroView: "View detail", heroShuffle: "🔀 Another", empty: "No figures match",
      qtyLabel: "How many I own:", dupBadge: "📑 Duplicate", notesLabel: "📝 My notes",
      notesPh: "Where I got it, condition, story...", shareImg: "🖼️ Image", edit: "✏️ Edit", delete: "🗑️ Delete",
      fName: "Name", fCat: "Category", fEmoji: "Emoji", fColor: "Color",
      fPhoto: "Photo from your device", fImg: "Image (optional URL)", fDesc: "Description",
      save: "Save", cancel: "Cancel",
      settingsTitle: "⚙️ Settings", setAccent: "🎨 Accent color", setGoal: "🎯 Collection goal",
      setGoalLabel: "I want to reach", pieces: "pieces", setBackup: "💾 Backup",
      setBackupDesc: "Save or restore your whole collection (figures, favorites, wishlist, notes and quantities).",
      exportJson: "⬇️ Export JSON", importJson: "⬆️ Import JSON",
      setInstall: "📲 Install app", setInstallDesc: "Install MisFiguritas on your device to open it like an app and use it offline.",
      install: "📲 Install", setDanger: "⚠️ Reset", reset: "♻️ Clear my data",
      helpTitle: "⌨️ Keyboard shortcuts", kbSearch: "Focus the search box", kbFav: "Show only favorites",
      kbWish: "Show only wishlist", kbGroup: "Group by category", kbMasonry: "Mosaic view",
      kbRandom: "Random figure", kbNav: "Navigate in detail", kbEsc: "Close dialogs", kbHelp: "Show this help",
      footer: "My figure collection, piece by piece",
      unit1: "figure", unitN: "figures", specCat: "Category", specOrigen: "Origin",
      specFav: "Favorite", specWish: "Wishlist", specQty: "Quantity", specTipo: "Type",
      tipoMia: "Added by me ✏️", si: "Yes", no: "No", siFav: "Yes ⭐", siWish: "Yes 💜",
      copyLink: "🔗 Copy link", copied: "✅ Link copied!",
      tFav: "⭐ Added to favorites", tUnfav: "☆ Removed from favorites",
      tWish: "💜 Added to wishlist", tUnwish: "🤍 Removed from wishlist",
      tLink: "🔗 Link copied", tExport: "💾 List exported", tExportJson: "💾 Backup saved",
      tImport: "✅ Collection imported", tAdd: "➕ Figure added", tEdit: "✏️ Figure updated",
      tImg: "🖼️ Image generated", tImgShare: "🖼️ Image ready to share",
      catDone: "🎉 Category complete!", goalDone: "🏆 Goal reached!",
      cDelete: "Delete this figure from your collection?",
      cImport: "This will replace your current collection with the file's. Continue?",
      cReset: "Your added figures, favorites, wishlist, notes and settings will be cleared. Sure?",
      goalText: (a, b) => `${a} / ${b} pieces`,
    },
  };
  const t = (k) => (I18N[lang] && I18N[lang][k] != null ? I18N[lang][k] : (I18N.es[k] != null ? I18N.es[k] : k));

  function applyLang() {
    document.documentElement.setAttribute("lang", lang);
    langToggle.textContent = lang === "es" ? "ES" : "EN";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const v = t(el.dataset.i18n);
      if (typeof v === "string") el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
      const v = t(el.dataset.i18nPh);
      if (typeof v === "string") el.placeholder = v;
    });
  }

  /* ================= Figuritas personalizadas ================= */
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

  /* ================= Favoritas + orden manual ================= */
  const FAV_KEY = "fig-favs";
  const FAVORDER_KEY = "fig-favorder";
  let favSet;
  try {
    const stored = JSON.parse(localStorage.getItem(FAV_KEY) || "null");
    favSet = new Set(Array.isArray(stored) ? stored : FIGURITAS.filter((f) => f.fav).map((f) => f.id));
  } catch (_) { favSet = new Set(FIGURITAS.filter((f) => f.fav).map((f) => f.id)); }
  let favOrder;
  try { const a = JSON.parse(localStorage.getItem(FAVORDER_KEY) || "null"); favOrder = Array.isArray(a) ? a : [...favSet]; }
  catch (_) { favOrder = [...favSet]; }
  function saveFavs() { try { localStorage.setItem(FAV_KEY, JSON.stringify([...favSet])); } catch (_) {} }
  function saveFavOrder() { try { localStorage.setItem(FAVORDER_KEY, JSON.stringify(favOrder)); } catch (_) {} }
  const isFav = (id) => favSet.has(id);

  /* ================= Metadatos (cantidad / notas / deseadas) ================= */
  const META_KEY = "fig-meta";
  let metaMap;
  try { metaMap = JSON.parse(localStorage.getItem(META_KEY) || "{}") || {}; } catch (_) { metaMap = {}; }
  function saveMeta() { try { localStorage.setItem(META_KEY, JSON.stringify(metaMap)); } catch (_) {} }
  const getMeta = (id) => metaMap[id] || {};
  function setMeta(id, patch) {
    const m = Object.assign({}, metaMap[id], patch);
    // limpia valores por defecto para no inflar el almacenamiento
    if (m.qty === 1 || m.qty == null) delete m.qty;
    if (!m.wish) delete m.wish;
    if (!m.notes) delete m.notes;
    if (Object.keys(m).length) metaMap[id] = m; else delete metaMap[id];
    saveMeta();
  }
  const qtyOf  = (id) => Math.max(1, getMeta(id).qty || 1);
  const isWish = (id) => !!getMeta(id).wish;
  const notesOf= (id) => getMeta(id).notes || "";

  /* ================= Ajustes (acento / meta / vista) ================= */
  const ACCENT_KEY = "fig-accent", GOAL_KEY = "fig-goal", VIEW_KEY = "fig-view", DENSITY_KEY = "fig-density";
  const ACCENTS = ["#ff5c8a", "#ffde59", "#6ee86e", "#35c4e8", "#b15cff", "#ff7a33", "#ff5c5c", "#6f9bff"];
  let accent = "#ff5c8a";
  try { accent = localStorage.getItem(ACCENT_KEY) || "#ff5c8a"; } catch (_) {}
  let goal = 100;
  try { goal = parseInt(localStorage.getItem(GOAL_KEY), 10) || 100; } catch (_) {}

  /* ================= Helpers ================= */
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function escapeAttr(str) {
    return String(str).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  const catLabel = (id) => (catById[id] && catById[id].nombre) || id;
  const catColor = (id) => (catById[id] && catById[id].color) || "#ddd";
  const catEmoji = (id) => (catById[id] && catById[id].emoji) || "📦";
  const unit = (n) => (n === 1 ? t("unit1") : t("unitN"));

  function placeholderHTML(fig) {
    return `<div class="placeholder" style="background:${escapeAttr(fig.color || "#ddd")}">${fig.emoji || "📦"}</div>`;
  }
  function mediaHTML(fig) {
    if (fig.img) return `<img src="${escapeAttr(fig.img)}" alt="${escapeAttr(fig.nombre)}" loading="lazy" data-fallback="${escapeAttr(fig.id)}" />`;
    return placeholderHTML(fig);
  }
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

  /* ================= Rareza ================= */
  function rarityOf(fig) {
    const n = ALL.filter((f) => f.categoria === fig.categoria).length;
    if (n <= 1) return { k: "epica", label: t("rEpica") };
    if (n <= 3) return { k: "rara", label: t("rRara") };
    return { k: "comun", label: t("rComun") };
  }

  /* ================= Estrellas / confeti / toasts ================= */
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
  function confetti() {
    if (reduceMotion) return;
    const colors = ["#ff5c8a", "#ffde59", "#6ee86e", "#35c4e8", "#b15cff", "#ff7a33"];
    const wrap = document.createElement("div");
    wrap.className = "confetti";
    for (let i = 0; i < 90; i++) {
      const p = document.createElement("span");
      p.className = "confetti-piece";
      p.style.left = Math.random() * 100 + "vw";
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = (1.6 + Math.random() * 1.4) + "s";
      p.style.animationDelay = (Math.random() * 0.4) + "s";
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      if (Math.random() > 0.5) p.style.borderRadius = "50%";
      wrap.appendChild(p);
    }
    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 3400);
  }
  function toast(msg) {
    const el = document.createElement("div");
    el.className = "toast"; el.textContent = msg;
    toastWrap.appendChild(el);
    setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 260); }, 2200);
  }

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

  function catComplete(catId) {
    const figs = ALL.filter((f) => f.categoria === catId);
    return figs.length > 0 && figs.every((f) => isFav(f.id));
  }

  /* ================= Favorita centralizada ================= */
  function doToggleFav(id, x, y, btn) {
    const fig = byId(id);
    const was = isFav(id);
    const wasCatDone = fig ? catComplete(fig.categoria) : false;
    if (was) { favSet.delete(id); favOrder = favOrder.filter((x) => x !== id); }
    else { favSet.add(id); if (!favOrder.includes(id)) favOrder.push(id); }
    saveFavs(); saveFavOrder();
    const now = isFav(id);
    if (now) { starBurst(x, y); popBtn(btn); toast(t("tFav")); }
    else toast(t("tUnfav"));
    // ¿se completó la categoría?
    if (fig && now && !wasCatDone && catComplete(fig.categoria)) {
      confetti(); toast(t("catDone"));
    }
    return now;
  }
  function doToggleWish(id, btn) {
    const now = !isWish(id);
    setMeta(id, { wish: now });
    if (btn) { btn.setAttribute("aria-pressed", String(now)); btn.textContent = now ? "💜" : "🤍"; }
    toast(now ? t("tWish") : t("tUnwish"));
    return now;
  }

  /* ================= Tarjeta / estrella sin re-render ================= */
  function refreshFavButton(id) {
    const fav = isFav(id);
    document.querySelectorAll(`.card-fav[data-fav="${CSS.escape(id)}"]`).forEach((b) => {
      b.setAttribute("aria-pressed", String(fav));
      b.textContent = fav ? "⭐" : "☆";
    });
    updateCollectionStats();
    if (!statsPanel.hidden) renderStats();
  }
  function refreshCardMeta(id) {
    document.querySelectorAll(`.card[data-id="${CSS.escape(id)}"]`).forEach((card) => {
      card.querySelector(".card-wish-badge")?.remove();
      card.querySelector(".card-dup-badge")?.remove();
      const media = card.querySelector(".card-media");
      if (!media) return;
      if (isWish(id)) media.insertAdjacentHTML("beforeend", `<span class="card-wish-badge">💜</span>`);
      const q = qtyOf(id);
      if (q > 1) media.insertAdjacentHTML("beforeend", `<span class="card-dup-badge">×${q}</span>`);
    });
  }
  function removeCardFromView(id) {
    document.querySelectorAll(`.card[data-id="${CSS.escape(id)}"]`).forEach((c) => c.remove());
    recountVisible();
  }
  function recountVisible() {
    const n = document.querySelectorAll(".catalogo .card").length;
    countPill.textContent = `${n} ${unit(n)}`;
    emptyMsg.hidden = n !== 0;
  }

  /* ================= Filtros ================= */
  function renderFilters() {
    filtersBox.innerHTML = CATEGORIAS.map((c) => {
      const selected = c.id === "todas" ? activeCats.size === 0 : activeCats.has(c.id);
      const count = c.id === "todas" ? ALL.length : ALL.filter((f) => f.categoria === c.id).length;
      return `<button class="filter-btn" role="tab" data-cat="${c.id}" aria-selected="${selected}"
                style="background:${selected ? c.color : "var(--surface)"}">
                ${c.emoji || ""} ${c.nombre} <span style="opacity:.6">(${count})</span>
              </button>`;
    }).join("");
  }
  function renderOrigins() {
    const origins = [...new Set(ALL.map((f) => f.origen).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
    originSelect.innerHTML = `<option value="">${t("allOrigins")}</option>` +
      origins.map((o) => `<option value="${escapeAttr(o)}">${escapeAttr(o)}</option>`).join("");
    originSelect.value = originFilter;
  }

  /* ================= Listado + orden ================= */
  function addedAt(f) {
    if (f.custom && /^custom-(\d+)/.test(f.id)) return 1e12 + Number(RegExp.$1);
    return FIGURITAS.indexOf(f); // 0..n-1 para las de serie
  }
  function computeList() {
    const q = norm(query.trim());
    let list = ALL.filter((f) => {
      const okCat = activeCats.size === 0 || activeCats.has(f.categoria);
      const okFav = !favOnly || isFav(f.id);
      const okWish = !wishOnly || isWish(f.id);
      const okDup = !dupOnly || qtyOf(f.id) > 1;
      const okRar = rarityFilter.size === 0 || rarityFilter.has(rarityOf(f).k);
      const okOri = !originFilter || f.origen === originFilter;
      const okQ = !q ||
        norm(f.nombre).includes(q) ||
        norm(catLabel(f.categoria)).includes(q) ||
        norm(f.origen || "").includes(q) ||
        norm(f.desc || "").includes(q);
      return okCat && okFav && okWish && okDup && okRar && okOri && okQ;
    });
    if (sortMode === "az") list.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    else if (sortMode === "za") list.sort((a, b) => b.nombre.localeCompare(a.nombre, "es"));
    else if (sortMode === "cat") list.sort((a, b) =>
      catLabel(a.categoria).localeCompare(catLabel(b.categoria), "es") || a.nombre.localeCompare(b.nombre, "es"));
    else if (sortMode === "recent") list.sort((a, b) => addedAt(b) - addedAt(a));
    else if (favOnly) {
      // orden manual de favoritas
      const pos = Object.fromEntries(favOrder.map((id, i) => [id, i]));
      list.sort((a, b) => (pos[a.id] ?? 1e9) - (pos[b.id] ?? 1e9));
    }
    return list;
  }

  function cardHTML(fig, i) {
    const fav = isFav(fig.id);
    const q = norm(query.trim());
    let name = escapeAttr(fig.nombre);
    if (q && norm(fig.nombre).includes(q)) {
      const idx = norm(fig.nombre).indexOf(q);
      const raw = fig.nombre;
      name = escapeAttr(raw.slice(0, idx)) + "<mark>" + escapeAttr(raw.slice(idx, idx + q.length)) + "</mark>" + escapeAttr(raw.slice(idx + q.length));
    }
    const r = rarityOf(fig);
    const desc = fig.desc ? `<div class="card-hover">${escapeAttr(fig.desc)}</div>` : "";
    const qn = qtyOf(fig.id);
    const wishBadge = isWish(fig.id) ? `<span class="card-wish-badge">💜</span>` : "";
    const dupBadge = qn > 1 ? `<span class="card-dup-badge">×${qn}</span>` : "";
    return `
      <article class="card" data-id="${escapeAttr(fig.id)}" tabindex="0" role="button" aria-label="${escapeAttr(fig.nombre)}" style="animation-delay:${Math.min(i, 12) * 0.03}s">
        <span class="rarity-ribbon rarity-${r.k}">${r.label}</span>
        <button class="card-fav" data-fav="${escapeAttr(fig.id)}" aria-pressed="${fav}" title="${fav ? "★" : "☆"}">${fav ? "⭐" : "☆"}</button>
        <div class="card-media">
          ${mediaHTML(fig)}
          <span class="card-tag" style="background:${catColor(fig.categoria)}">${catEmoji(fig.categoria)} ${catLabel(fig.categoria)}</span>
          ${wishBadge}${dupBadge}${desc}
        </div>
        <div class="card-info">
          <h3 class="card-name">${name}</h3>
          <span class="card-cta">${t("heroView")}</span>
        </div>
      </article>`;
  }

  function applyCatTheme() {
    let c = accent;
    if (activeCats.size === 1) c = catColor([...activeCats][0]);
    document.documentElement.style.setProperty("--theme", c);
  }

  function render() {
    currentList = computeList();
    const n = currentList.length;
    countPill.textContent = `${n} ${unit(n)}`;
    emptyMsg.hidden = n !== 0;
    applyCatTheme();
    const reorderable = favOnly && !groupView && !masonry && sortMode === "default";
    const extra = (favOnly ? " grid--shelf" : "") + (masonry ? " grid--masonry" : "");

    if (groupView) {
      grid.hidden = true; grouped.hidden = false; grid.innerHTML = "";
      const cats = CATEGORIAS.filter((c) => c.id !== "todas" && currentList.some((f) => f.categoria === c.id));
      grouped.innerHTML = cats.map((c) => {
        const items = currentList.filter((f) => f.categoria === c.id);
        return `<section class="group-section">
          <div class="group-header" style="background:${c.color}">
            ${c.emoji || ""} ${c.nombre} <span class="gh-count">(${items.length})</span>
          </div>
          <div class="grid${masonry ? " grid--masonry" : ""}">${items.map((f, i) => cardHTML(f, i)).join("")}</div>
        </section>`;
      }).join("");
      wireImages(grouped);
    } else {
      grouped.hidden = true; grid.hidden = false; grouped.innerHTML = "";
      grid.className = "grid" + extra;
      grid.innerHTML = currentList.map((f, i) => cardHTML(f, i)).join("");
      wireImages(grid);
      if (reorderable) grid.querySelectorAll(".card").forEach((c) => (c.draggable = true));
    }
  }

  /* ================= Estadísticas + meta ================= */
  function updateCollectionStats(animate) {
    const total = ALL.length;
    const favs = ALL.filter((f) => isFav(f.id)).length;
    const wishes = ALL.filter((f) => isWish(f.id)).length;
    const cats = new Set(ALL.map((f) => f.categoria)).size;
    collStats.innerHTML =
      `<span class="cs-pill">🧩 <b data-n="${total}">0</b> ${t("unitN")}</span>` +
      `<span class="cs-pill">⭐ <b data-n="${favs}">0</b> ${t("specFav").toLowerCase()}s</span>` +
      `<span class="cs-pill">💜 <b data-n="${wishes}">0</b> ${lang === "es" ? "deseadas" : "wished"}</span>`;
    collStats.querySelectorAll("b").forEach((b) => {
      const nn = +b.dataset.n;
      if (animate) animateCount(b, nn); else b.textContent = nn;
    });
    favCount.textContent = `(${favs})`;
    wishCount.textContent = `(${wishes})`;
    updateGoal();
  }
  function updateGoal() {
    const total = ALL.length;
    const pct = Math.min(100, Math.round((total / goal) * 100));
    goalFill.style.width = pct + "%";
    const gt = I18N[lang].goalText || I18N.es.goalText;
    goalLabel.textContent = gt(total, goal);
  }
  function renderStats() {
    const total = ALL.length;
    const favs = ALL.filter((f) => isFav(f.id)).length;
    const used = CATEGORIAS.filter((c) => c.id !== "todas" && ALL.some((f) => f.categoria === c.id));
    const counts = used.map((c) => ({ c, n: ALL.filter((f) => f.categoria === c.id).length }));
    const max = Math.max(1, ...counts.map((x) => x.n));
    statsSummary.innerHTML =
      `<span class="stat-chip">🧩 <b data-n="${total}">0</b> ${lang === "es" ? "en total" : "total"}</span>` +
      `<span class="stat-chip">⭐ <b data-n="${favs}">0</b> ${t("specFav").toLowerCase()}s (${Math.round(favs / total * 100)}%)</span>` +
      `<span class="stat-chip">🗂️ <b data-n="${used.length}">0</b> ${lang === "es" ? "categorías" : "categories"}</span>`;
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

  /* ================= Hero ================= */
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
    heroDesc.textContent = fig.desc || "";
    hero.style.setProperty("--theme", catColor(fig.categoria));
    hero.hidden = false;
  }

  /* ================= Modal detalle ================= */
  function showFig(fig) {
    modalMedia.querySelectorAll("img, .placeholder").forEach((el) => el.remove());
    modalMedia.insertAdjacentHTML("afterbegin", mediaHTML(fig));
    wireImages(modalMedia);
    modalCat.textContent = `${catEmoji(fig.categoria)} ${catLabel(fig.categoria)}`;
    modalCat.style.background = catColor(fig.categoria);
    modalName.textContent = fig.nombre;
    modalDesc.textContent = fig.desc || "";

    const q = qtyOf(fig.id);
    qtyVal.textContent = q;
    qtyDup.hidden = q <= 1;
    modalNotes.value = notesOf(fig.id);

    const specs = [];
    specs.push([t("specCat"), catLabel(fig.categoria)]);
    if (fig.origen) specs.push([t("specOrigen"), fig.origen]);
    specs.push([t("specFav"), isFav(fig.id) ? t("siFav") : t("no")]);
    specs.push([t("specWish"), isWish(fig.id) ? t("siWish") : t("no")]);
    specs.push([t("specQty"), String(q)]);
    if (fig.custom) specs.push([t("specTipo"), t("tipoMia")]);
    modalSpecs.innerHTML = specs.map(([k, v]) => `<dt>${escapeAttr(k)}</dt><dd>${escapeAttr(v)}</dd>`).join("");

    modalPos.textContent = `${currentIdx + 1} / ${currentList.length}`;
    const fav = isFav(fig.id);
    modalFav.textContent = fav ? "⭐" : "☆";
    modalFav.setAttribute("aria-pressed", String(fav));
    const wish = isWish(fig.id);
    modalWish.textContent = wish ? "💜" : "🤍";
    modalWish.setAttribute("aria-pressed", String(wish));
    const many = currentList.length > 1;
    modalPrev.hidden = !many; modalNext.hidden = !many;
    modalEdit.hidden = !fig.custom;
    modalDelete.hidden = !fig.custom;
    modalShare.textContent = t("copyLink");
    try { history.replaceState(null, "", "#" + encodeURIComponent(fig.id)); } catch (_) {}
  }
  function openModal(fig, originEl) {
    currentIdx = currentList.findIndex((f) => f.id === fig.id);
    if (currentIdx < 0) { currentList = [fig]; currentIdx = 0; }
    showFig(fig);
    modalCard.classList.remove("zooming", "unfold");
    if (!reduceMotion) {
      if (originEl) {
        const r = originEl.getBoundingClientRect();
        modalCard.style.setProperty("--fromX", (r.left + r.width / 2 - window.innerWidth / 2) + "px");
        modalCard.style.setProperty("--fromY", (r.top + r.height / 2 - window.innerHeight / 2) + "px");
        void modalCard.offsetWidth;
        modalCard.classList.add("zooming");
        modalCard.addEventListener("animationend", () => modalCard.classList.remove("zooming"), { once: true });
      } else {
        void modalCard.offsetWidth;
        modalCard.classList.add("unfold");
        modalCard.addEventListener("animationend", () => modalCard.classList.remove("unfold"), { once: true });
      }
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
  const curFig = () => currentList[currentIdx];

  /* ================= Compartir como imagen (canvas) ================= */
  function loadImg(src) {
    return new Promise((res, rej) => {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => res(im);
      im.onerror = rej;
      im.src = src;
    });
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  async function shareAsImage() {
    const fig = curFig(); if (!fig) return;
    const cv = shareCanvas, ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    // fondo color de categoría
    ctx.fillStyle = catColor(fig.categoria);
    ctx.fillRect(0, 0, W, H);
    // marco interior blanco (neobrutalista)
    const pad = 60;
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 48); ctx.fill();
    ctx.lineWidth = 14; ctx.strokeStyle = "#0a0a0a"; ctx.stroke();
    // imagen
    const box = { x: pad + 50, y: pad + 50, w: W - pad * 2 - 100, h: 760 };
    try {
      if (fig.img) {
        const im = await loadImg(fig.img);
        const ar = im.width / im.height, br = box.w / box.h;
        let dw = box.w, dh = box.h;
        if (ar > br) dh = box.w / ar; else dw = box.h * ar;
        ctx.drawImage(im, box.x + (box.w - dw) / 2, box.y + (box.h - dh) / 2, dw, dh);
      } else {
        ctx.font = "320px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(fig.emoji || "📦", W / 2, box.y + box.h / 2);
      }
    } catch (_) {
      ctx.font = "320px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(fig.emoji || "📦", W / 2, box.y + box.h / 2);
    }
    // nombre
    ctx.fillStyle = "#0a0a0a"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.font = "900 92px 'Archivo Black', system-ui, sans-serif";
    let name = fig.nombre;
    while (ctx.measureText(name).width > W - 240 && name.length > 4) name = name.slice(0, -1);
    if (name !== fig.nombre) name = name.trim() + "…";
    ctx.fillText(name, W / 2, box.y + box.h + 130);
    // categoría
    ctx.font = "700 46px 'Space Grotesk', system-ui, sans-serif";
    ctx.fillText(`${catEmoji(fig.categoria)} ${catLabel(fig.categoria).toUpperCase()}`, W / 2, box.y + box.h + 200);
    // firma
    ctx.font = "700 36px 'Space Grotesk', system-ui, sans-serif"; ctx.globalAlpha = .6;
    ctx.fillText("MISFIGURITAS", W / 2, H - pad - 34); ctx.globalAlpha = 1;

    cv.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], `figurita-${fig.id}.png`, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: fig.nombre }); toast(t("tImgShare")); return; } catch (_) {}
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = file.name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast(t("tImg"));
    }, "image/png");
  }

  /* ================= Añadir / editar ================= */
  function fillCategorySelect() {
    const sel = $("fCategoria");
    sel.innerHTML = CATEGORIAS.filter((c) => c.id !== "todas")
      .map((c) => `<option value="${c.id}">${c.emoji || ""} ${c.nombre}</option>`).join("");
  }
  function setPreview(src) {
    if (src) { imgPreview.hidden = false; imgPreview.innerHTML = `<img src="${escapeAttr(src)}" alt="" />`; }
    else { imgPreview.hidden = true; imgPreview.innerHTML = ""; }
  }
  function openAdd(fig) {
    editingId = fig ? fig.id : null;
    pendingImg = fig ? (fig.img || "") : "";
    addTitle.textContent = fig ? t("edit") + (lang === "es" ? " figurita" : " figure") : t("add") + (lang === "es" ? " figurita" : " figure");
    $("fNombre").value = fig ? fig.nombre : "";
    $("fCategoria").value = fig ? fig.categoria : "minecraft";
    $("fEmoji").value = fig ? (fig.emoji || "") : "";
    $("fColor").value = fig && /^#[0-9a-f]{6}$/i.test(fig.color || "") ? fig.color : "#ffde59";
    $("fImg").value = fig && !/^data:/.test(fig.img || "") ? (fig.img || "") : "";
    $("fDesc").value = fig ? (fig.desc || "") : "";
    fFile.value = "";
    setPreview(pendingImg);
    addModal.hidden = false;
    document.body.style.overflow = "hidden";
    $("fNombre").focus();
  }
  function closeAdd() { addModal.hidden = true; document.body.style.overflow = ""; editingId = null; pendingImg = ""; }

  fFile.addEventListener("change", () => {
    const file = fFile.files && fFile.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { pendingImg = String(reader.result); setPreview(pendingImg); };
    reader.readAsDataURL(file);
  });

  addForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const urlVal = $("fImg").value.trim();
    const img = pendingImg || urlVal;
    const data = {
      nombre: $("fNombre").value.trim() || "Sin nombre",
      categoria: $("fCategoria").value,
      emoji: $("fEmoji").value.trim() || "📦",
      color: $("fColor").value,
      img: img,
      desc: $("fDesc").value.trim(),
      custom: true,
    };
    const wasEditing = !!editingId;
    if (editingId) {
      const f = customFigs.find((x) => x.id === editingId);
      if (f) Object.assign(f, data);
    } else {
      data.id = "custom-" + Date.now();
      customFigs.push(data);
    }
    saveCustom();
    renderFilters(); renderOrigins(); updateCollectionStats(); if (!statsPanel.hidden) renderStats();
    render();
    toast(wasEditing ? t("tEdit") : t("tAdd"));
    // meta alcanzada al añadir
    if (!wasEditing && ALL.length === goal) { confetti(); toast(t("goalDone")); }
    closeAdd();
  });

  function deleteCustom(id) {
    if (!confirm(t("cDelete"))) return;
    customFigs = customFigs.filter((x) => x.id !== id);
    favSet.delete(id); favOrder = favOrder.filter((x) => x !== id); saveFavs(); saveFavOrder();
    delete metaMap[id]; saveMeta();
    saveCustom();
    closeModal();
    renderFilters(); renderOrigins(); updateCollectionStats(); if (!statsPanel.hidden) renderStats();
    render();
  }

  /* ================= Exportar (TXT + JSON) ================= */
  function downloadBlob(blob, filename) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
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
      byCat[c.id].forEach((f) => lines.push(`  • ${f.nombre}${isFav(f.id) ? " ⭐" : ""}${qtyOf(f.id) > 1 ? " ×" + qtyOf(f.id) : ""}`));
      lines.push("");
    });
    lines.push(`Total: ${list.length} ${t("unitN")} — ${new Date().toLocaleDateString(lang)}`);
    downloadBlob(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }), favs.length ? "mis-figuritas-favoritas.txt" : "mi-coleccion-figuritas.txt");
    toast(t("tExport"));
  }
  function exportJson() {
    const data = {
      app: "MisFiguritas", version: 4, exportedAt: new Date().toISOString(),
      custom: customFigs, favs: [...favSet], favOrder, meta: metaMap,
      settings: { accent, goal, lang, density: document.body.classList.contains("compact") ? "compact" : "comfy",
        view: masonry ? "masonry" : "grid", theme: document.documentElement.getAttribute("data-theme") || "light" },
    };
    downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), "misfiguritas-backup.json");
    toast(t("tExportJson"));
  }
  function importJson(file) {
    const reader = new FileReader();
    reader.onload = () => {
      let data;
      try { data = JSON.parse(String(reader.result)); } catch (_) { alert("JSON inválido"); return; }
      if (!data || typeof data !== "object") { alert("JSON inválido"); return; }
      if (!confirm(t("cImport"))) return;
      customFigs = Array.isArray(data.custom) ? data.custom : [];
      favSet = new Set(Array.isArray(data.favs) ? data.favs : []);
      favOrder = Array.isArray(data.favOrder) ? data.favOrder : [...favSet];
      metaMap = (data.meta && typeof data.meta === "object") ? data.meta : {};
      const s = data.settings || {};
      if (s.accent) accent = s.accent;
      if (s.goal) goal = parseInt(s.goal, 10) || goal;
      if (s.lang === "es" || s.lang === "en") lang = s.lang;
      saveCustom(); saveFavs(); saveFavOrder(); saveMeta();
      try {
        localStorage.setItem(ACCENT_KEY, accent);
        localStorage.setItem(GOAL_KEY, String(goal));
        localStorage.setItem(LANG_KEY, lang);
        if (s.theme) localStorage.setItem("fig-theme", s.theme);
        if (s.density) localStorage.setItem(DENSITY_KEY, s.density);
        if (s.view) localStorage.setItem(VIEW_KEY, s.view);
      } catch (_) {}
      applyTheme(s.theme || document.documentElement.getAttribute("data-theme") || "light");
      applyDensity((s.density || "comfy") === "compact");
      masonry = (s.view === "masonry"); viewToggle.setAttribute("aria-pressed", String(masonry));
      applyAccent(accent); applyLang(); buildAccentSwatches(); goalInput.value = goal;
      renderFilters(); renderOrigins(); updateCollectionStats(true); renderHero(dayFeatured()); render();
      toast(t("tImport"));
    };
    reader.readAsText(file);
  }
  function resetAll() {
    if (!confirm(t("cReset"))) return;
    ["fig-custom", "fig-favs", "fig-favorder", "fig-meta", "fig-accent", "fig-goal", "fig-view", "fig-density"].forEach((k) => {
      try { localStorage.removeItem(k); } catch (_) {}
    });
    location.reload();
  }

  /* ================= Tilt 3D ================= */
  function wireTilt(container) {
    if (!canHover || reduceMotion) return;
    container.addEventListener("mousemove", (e) => {
      if (masonry) return;
      const card = e.target.closest(".card");
      if (!card || card.draggable) return;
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

  /* ================= Reordenar favoritas (drag & drop) ================= */
  let dragId = null;
  grid.addEventListener("dragstart", (e) => {
    const card = e.target.closest(".card");
    if (!card || !card.draggable) return;
    dragId = card.dataset.id;
    card.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
  });
  grid.addEventListener("dragend", (e) => {
    const card = e.target.closest(".card"); if (card) card.classList.remove("dragging");
    dragId = null;
  });
  grid.addEventListener("dragover", (e) => {
    if (!dragId) return;
    e.preventDefault();
    const over = e.target.closest(".card");
    if (!over || over.dataset.id === dragId) return;
    const ids = currentList.map((f) => f.id);
    const from = ids.indexOf(dragId), to = ids.indexOf(over.dataset.id);
    if (from < 0 || to < 0) return;
    ids.splice(to, 0, ids.splice(from, 1)[0]);
    favOrder = ids.slice(); saveFavOrder();
    currentList = ids.map((id) => byId(id)).filter(Boolean);
    grid.innerHTML = currentList.map((f, i) => cardHTML(f, i)).join("");
    wireImages(grid);
    grid.querySelectorAll(".card").forEach((c) => (c.draggable = true));
    const moved = grid.querySelector(`.card[data-id="${CSS.escape(dragId)}"]`);
    if (moved) moved.classList.add("dragging");
  });

  /* ================= Eventos de filtros ================= */
  filtersBox.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    const id = btn.dataset.cat;
    if (id === "todas") activeCats.clear();
    else { activeCats.has(id) ? activeCats.delete(id) : activeCats.add(id); }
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
    if (favOnly) { wishOnly = false; wishFilter.setAttribute("aria-pressed", "false"); }
    render();
  });
  wishFilter.addEventListener("click", () => {
    wishOnly = !wishOnly; wishFilter.setAttribute("aria-pressed", String(wishOnly));
    if (wishOnly) { favOnly = false; favFilter.setAttribute("aria-pressed", "false"); }
    render();
  });
  dupFilter.addEventListener("click", () => {
    dupOnly = !dupOnly; dupFilter.setAttribute("aria-pressed", String(dupOnly)); render();
  });
  advBtn.addEventListener("click", () => {
    advPanel.hidden = !advPanel.hidden; advBtn.setAttribute("aria-pressed", String(!advPanel.hidden));
  });
  advPanel.addEventListener("click", (e) => {
    const chip = e.target.closest(".adv-chip"); if (!chip) return;
    const r = chip.dataset.rarity;
    rarityFilter.has(r) ? rarityFilter.delete(r) : rarityFilter.add(r);
    chip.setAttribute("aria-pressed", String(rarityFilter.has(r)));
    render();
  });
  originSelect.addEventListener("change", () => { originFilter = originSelect.value; render(); });

  groupToggle.addEventListener("click", () => {
    groupView = !groupView; groupToggle.setAttribute("aria-pressed", String(groupView)); render();
  });
  viewToggle.addEventListener("click", () => {
    masonry = !masonry; viewToggle.setAttribute("aria-pressed", String(masonry));
    try { localStorage.setItem(VIEW_KEY, masonry ? "masonry" : "grid"); } catch (_) {}
    render();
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

  /* ================= Click/teclado en tarjetas ================= */
  function onCardAreaClick(e) {
    const favBtn = e.target.closest(".card-fav");
    if (favBtn) {
      e.stopPropagation();
      const id = favBtn.dataset.fav;
      const now = doToggleFav(id, e.clientX, e.clientY, favBtn);
      refreshFavButton(id);
      if (favOnly && !now) removeCardFromView(id);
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
    if (fig) openModal(fig, card);
  }
  grid.addEventListener("click", onCardAreaClick);
  grid.addEventListener("keydown", onCardAreaKey);
  grouped.addEventListener("click", onCardAreaClick);
  grouped.addEventListener("keydown", onCardAreaKey);
  wireTilt(grid); wireTilt(grouped);

  /* ================= Modal detalle: eventos ================= */
  modalClose.addEventListener("click", closeModal);
  modalPrev.addEventListener("click", () => navModal(-1));
  modalNext.addEventListener("click", () => navModal(1));
  modalFav.addEventListener("click", (e) => {
    const fig = curFig(); if (!fig) return;
    const r = modalFav.getBoundingClientRect();
    const now = doToggleFav(fig.id, e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2, modalFav);
    modalFav.textContent = now ? "⭐" : "☆";
    modalFav.setAttribute("aria-pressed", String(now));
    refreshFavButton(fig.id);
    showFig(fig);
    if (favOnly && !now) removeCardFromView(fig.id);
  });
  modalWish.addEventListener("click", () => {
    const fig = curFig(); if (!fig) return;
    doToggleWish(fig.id, modalWish);
    refreshCardMeta(fig.id); showFig(fig); updateCollectionStats();
    if (wishOnly && !isWish(fig.id)) removeCardFromView(fig.id);
  });
  qtyMinus.addEventListener("click", () => changeQty(-1));
  qtyPlus.addEventListener("click", () => changeQty(1));
  function changeQty(d) {
    const fig = curFig(); if (!fig) return;
    const n = Math.max(1, qtyOf(fig.id) + d);
    setMeta(fig.id, { qty: n });
    qtyVal.textContent = n; qtyDup.hidden = n <= 1;
    refreshCardMeta(fig.id);
    showFig(fig);
    if (dupOnly && n <= 1) removeCardFromView(fig.id);
  }
  modalNotes.addEventListener("input", () => {
    const fig = curFig(); if (!fig) return;
    setMeta(fig.id, { notes: modalNotes.value });
  });
  modalShare.addEventListener("click", async () => {
    const url = location.origin + location.pathname + "#" + encodeURIComponent(curFig().id);
    try { await navigator.clipboard.writeText(url); modalShare.textContent = t("copied"); toast(t("tLink")); }
    catch (_) { modalShare.textContent = url; }
    setTimeout(() => { modalShare.textContent = t("copyLink"); }, 1800);
  });
  modalImage.addEventListener("click", shareAsImage);
  modalEdit.addEventListener("click", () => { const f = curFig(); if (f) { closeModal(); openAdd(f); } });
  modalDelete.addEventListener("click", () => { const f = curFig(); if (f) deleteCustom(f.id); });
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

  /* ================= Añadir / ayuda / ajustes ================= */
  addBtn.addEventListener("click", () => openAdd(null));
  addClose.addEventListener("click", closeAdd);
  addCancel.addEventListener("click", closeAdd);
  addModal.addEventListener("click", (e) => { if (e.target === addModal) closeAdd(); });

  function openHelp() { helpModal.hidden = false; document.body.style.overflow = "hidden"; helpClose.focus(); }
  function closeHelp() { helpModal.hidden = true; document.body.style.overflow = ""; }
  helpBtn.addEventListener("click", openHelp);
  helpClose.addEventListener("click", closeHelp);
  helpModal.addEventListener("click", (e) => { if (e.target === helpModal) closeHelp(); });

  function openSettings() { goalInput.value = goal; buildAccentSwatches(); settingsModal.hidden = false; document.body.style.overflow = "hidden"; settingsClose.focus(); }
  function closeSettings() { settingsModal.hidden = true; document.body.style.overflow = ""; }
  settingsBtn.addEventListener("click", openSettings);
  settingsClose.addEventListener("click", closeSettings);
  settingsModal.addEventListener("click", (e) => { if (e.target === settingsModal) closeSettings(); });

  exportBtn.addEventListener("click", exportCollection);
  printBtn.addEventListener("click", () => window.print());
  exportJsonBtn.addEventListener("click", exportJson);
  importJsonBtn.addEventListener("click", () => importFile.click());
  importFile.addEventListener("change", () => { const f = importFile.files && importFile.files[0]; if (f) importJson(f); importFile.value = ""; });
  resetBtn.addEventListener("click", resetAll);
  goalInput.addEventListener("change", () => {
    goal = Math.max(1, parseInt(goalInput.value, 10) || 100);
    try { localStorage.setItem(GOAL_KEY, String(goal)); } catch (_) {}
    updateGoal();
  });

  /* ================= Acento ================= */
  function applyAccent(hex) {
    accent = hex;
    document.documentElement.style.setProperty("--theme", (activeCats.size === 1) ? catColor([...activeCats][0]) : accent);
    try { localStorage.setItem(ACCENT_KEY, accent); } catch (_) {}
  }
  function buildAccentSwatches() {
    accentSwatches.innerHTML = ACCENTS.map((c) =>
      `<button class="accent-swatch" data-c="${c}" style="background:${c}" aria-pressed="${c === accent}" aria-label="${c}"></button>`).join("");
  }
  accentSwatches.addEventListener("click", (e) => {
    const sw = e.target.closest(".accent-swatch"); if (!sw) return;
    applyAccent(sw.dataset.c);
    accentSwatches.querySelectorAll(".accent-swatch").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.c === accent)));
  });

  /* ================= Idioma ================= */
  langToggle.addEventListener("click", () => {
    lang = lang === "es" ? "en" : "es";
    try { localStorage.setItem(LANG_KEY, lang); } catch (_) {}
    applyLang(); renderFilters(); renderOrigins();
    updateCollectionStats(); if (!statsPanel.hidden) renderStats();
    renderHero(dayFeatured()); render();
  });

  /* ================= Teclado global ================= */
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName);
    if (e.key === "Escape") {
      if (!modal.hidden) return closeModal();
      if (!addModal.hidden) return closeAdd();
      if (!settingsModal.hidden) return closeSettings();
      if (!helpModal.hidden) return closeHelp();
    }
    if (!modal.hidden) {
      if (e.key === "ArrowLeft") navModal(-1);
      else if (e.key === "ArrowRight") navModal(1);
      return;
    }
    if (typing) return;
    if (e.key === "/") { e.preventDefault(); searchInput.focus(); }
    else if (e.key === "?") { e.preventDefault(); openHelp(); }
    else if (e.key.toLowerCase() === "f") favFilter.click();
    else if (e.key.toLowerCase() === "w") wishFilter.click();
    else if (e.key.toLowerCase() === "g") groupToggle.click();
    else if (e.key.toLowerCase() === "m") viewToggle.click();
    else if (e.key.toLowerCase() === "r") randomBtn.click();
  });

  /* ================= Scroll / glow ================= */
  if (heroView) heroView.addEventListener("click", () => { if (heroFig) openModal(heroFig, heroMedia); });
  if (heroShuffle) heroShuffle.addEventListener("click", () => {
    let fig;
    do { fig = ALL[Math.floor(Math.random() * ALL.length)]; } while (ALL.length > 1 && heroFig && fig.id === heroFig.id);
    renderHero(fig);
  });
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
  function updateScrollBar() {
    if (!scrollBar) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const p = h > 0 ? (window.scrollY / h) * 100 : 0;
    scrollBar.style.width = p + "%";
  }
  window.addEventListener("scroll", () => { toTop.hidden = window.scrollY < 400; updateScrollBar(); }, { passive: true });
  window.addEventListener("resize", updateScrollBar, { passive: true });
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ================= Densidad ================= */
  function applyDensity(compact) {
    document.body.classList.toggle("compact", compact);
    densityBtn.setAttribute("aria-pressed", String(compact));
    try { localStorage.setItem(DENSITY_KEY, compact ? "compact" : "comfy"); } catch (_) {}
  }
  densityBtn.addEventListener("click", () => applyDensity(!document.body.classList.contains("compact")));

  /* ================= Tema ================= */
  const themeToggle = $("themeToggle");
  function applyTheme(th) {
    document.documentElement.setAttribute("data-theme", th);
    themeToggle.setAttribute("aria-label", th === "dark" ? "Activar modo claro" : "Activar modo oscuro");
    try { localStorage.setItem("fig-theme", th); } catch (_) {}
  }
  themeToggle.addEventListener("click", () => {
    applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  /* ================= PWA ================= */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); deferredInstall = e; installSection.hidden = false;
  });
  installBtn.addEventListener("click", async () => {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    try { await deferredInstall.userChoice; } catch (_) {}
    deferredInstall = null; installSection.hidden = true;
  });
  window.addEventListener("appinstalled", () => { installSection.hidden = true; });

  /* ================= Init ================= */
  let savedTheme = "light";
  try { savedTheme = localStorage.getItem("fig-theme") || "light"; } catch (_) {}
  applyTheme(savedTheme);
  let savedDensity = "comfy";
  try { savedDensity = localStorage.getItem(DENSITY_KEY) || "comfy"; } catch (_) {}
  applyDensity(savedDensity === "compact");
  try { masonry = localStorage.getItem(VIEW_KEY) === "masonry"; } catch (_) {}
  viewToggle.setAttribute("aria-pressed", String(masonry));
  applyAccent(accent);
  applyLang();
  goalInput.value = goal;

  $("year").textContent = new Date().getFullYear();
  fillCategorySelect();
  renderFilters();
  renderOrigins();
  updateCollectionStats(true);
  renderHero(dayFeatured());
  render();
  updateScrollBar();

  const hashId = decodeURIComponent((location.hash || "").replace(/^#/, ""));
  if (hashId) { const f = byId(hashId); if (f) openModal(f); }
})();
