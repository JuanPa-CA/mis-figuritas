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
  const catDrop     = $("catDrop");
  const catBtn      = $("catBtn");
  const catBtnLabel = $("catBtnLabel");
  const catMenu     = $("catMenu");
  const moreDrop    = $("moreDrop");
  const moreBtn     = $("moreBtn");
  const moreMenu    = $("moreMenu");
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

  // v6
  const searchMic   = $("searchMic");
  const achBtn      = $("achBtn");
  const achModal    = $("achModal");
  const achClose    = $("achClose");
  const achGrid     = $("achGrid");
  const achProgress = $("achProgress");
  const compareModal= $("compareModal");
  const compareClose= $("compareClose");
  const compareGrid = $("compareGrid");
  const compareTray = $("compareTray");
  const compareTrayItems = $("compareTrayItems");
  const compareGo   = $("compareGo");
  const compareClear= $("compareClear");
  const modalCompare= $("modalCompare");
  const modalPrice  = $("modalPrice");
  const modalTags   = $("modalTags");
  const tagInput    = $("tagInput");
  const tagCloud    = $("tagCloud");
  const emptyArt    = $("emptyArt");
  const parallax    = $("parallax");
  const skinPicker  = $("skinPicker");
  const autoColorChk= $("autoColorChk");
  const cursorChk   = $("cursorChk");
  const shareCollBtn= $("shareCollBtn");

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
  // v6
  let flagNoPhoto = false, flagNoted = false;
  let tagFilter = new Set();
  let compareList = [];
  let autoColor = true;
  const domColorCache = {};
  const supportsVT = typeof document.startViewTransition === "function";
  // v7
  let colorFilter = new Set();     // familias de color activas
  let slideTimer = null, slideIdx = 0, slidePaused = false;

  const catById = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c]));

  /* ================= v7: orden de categorías ================= */
  const CATORDER_KEY = "fig-catorder";
  let catOrder = [];
  try { const a = JSON.parse(localStorage.getItem(CATORDER_KEY) || "[]"); catOrder = Array.isArray(a) ? a : []; } catch (_) { catOrder = []; }
  function saveCatOrder() { try { localStorage.setItem(CATORDER_KEY, JSON.stringify(catOrder)); } catch (_) {} }
  // Categorías (sin "todas") en el orden personalizado; las nuevas van al final.
  function orderedCats() {
    const real = CATEGORIAS.filter((c) => c.id !== "todas");
    const rank = Object.fromEntries(catOrder.map((id, i) => [id, i]));
    return real.slice().sort((a, b) => (rank[a.id] ?? 1e6) - (rank[b.id] ?? 1e6));
  }
  // Para los filtros: "todas" primero, luego el orden personalizado.
  function catsForFilter() { return [CATEGORIAS.find((c) => c.id === "todas"), ...orderedCats()]; }

  /* ================= v7: familias de color ================= */
  const COLOR_BUCKETS = [
    { id: "rojo",     label: "Rojo",     sw: "#ff4d4d" },
    { id: "naranja",  label: "Naranja",  sw: "#ff9838" },
    { id: "amarillo", label: "Amarillo", sw: "#ffd23f" },
    { id: "verde",    label: "Verde",    sw: "#5bd46e" },
    { id: "azul",     label: "Azul",     sw: "#35c4e8" },
    { id: "morado",   label: "Morado",   sw: "#b15cff" },
    { id: "rosa",     label: "Rosa",     sw: "#ff7ac0" },
    { id: "neutro",   label: "Neutro",   sw: "#9aa0a6" },
  ];
  function hexToRgb(hex) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex || "").trim());
    if (!m) return null;
    return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
  }
  function colorBucket(hex) {
    const rgb = hexToRgb(hex); if (!rgb) return "neutro";
    const [r, g, b] = rgb.map((v) => v / 255);
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    const l = (mx + mn) / 2;
    if (d < 0.12 || l > 0.92 || l < 0.08) return "neutro";
    let h = 0;
    if (mx === r) h = ((g - b) / d) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
    if (h < 18 || h >= 330) return "rojo";
    if (h < 45) return "naranja";
    if (h < 70) return "amarillo";
    if (h < 160) return "verde";
    if (h < 250) return "azul";
    if (h < 290) return "morado";
    return "rosa";
  }

  /* ================= v7: búsqueda con operadores ================= */
  // Soporta  fav:si  wish:no  dup:si  cat:marvel  tag:regalo  color:rojo  valor>10  valor<5
  function parseQuery(raw) {
    const ops = []; const words = [];
    String(raw || "").trim().split(/\s+/).forEach((tok) => {
      if (!tok) return;
      let m;
      if ((m = /^(fav|wish|dup|foto|nota):(si|sí|no|yes)$/i.exec(tok))) {
        ops.push({ k: m[1].toLowerCase(), v: /^(si|sí|yes)$/i.test(m[2]) });
      } else if ((m = /^(cat|tag|color):(.+)$/i.exec(tok))) {
        ops.push({ k: m[1].toLowerCase(), v: norm(m[2]) });
      } else if ((m = /^valor([<>]=?|:)(\d+(?:\.\d+)?)$/i.exec(tok))) {
        ops.push({ k: "valor", op: m[1] === ":" ? ">=" : m[1], v: parseFloat(m[2]) });
      } else {
        words.push(tok);
      }
    });
    return { text: norm(words.join(" ")), ops };
  }
  function matchOps(f, ops) {
    return ops.every((o) => {
      switch (o.k) {
        case "fav":  return isFav(f.id) === o.v;
        case "wish": return isWish(f.id) === o.v;
        case "dup":  return (qtyOf(f.id) > 1) === o.v;
        case "foto": return (!!f.img) === o.v;
        case "nota": return (!!notesOf(f.id)) === o.v;
        case "cat":  return norm(catLabel(f.categoria)).includes(o.v) || norm(f.categoria).includes(o.v);
        case "tag":  return tagsOf(f.id).some((tg) => norm(tg).includes(o.v));
        case "color": return colorBucket(f.color) === o.v || COLOR_BUCKETS.some((cb) => cb.id === o.v && colorBucket(f.color) === cb.id);
        case "valor": {
          const val = priceOf(f.id) || 0;
          if (o.op === ">") return val > o.v;
          if (o.op === "<") return val < o.v;
          if (o.op === ">=") return val >= o.v;
          if (o.op === "<=") return val <= o.v;
          return val === o.v;
        }
        default: return true;
      }
    });
  }

  /* ================= Idioma (i18n) ================= */
  const LANG_KEY = "fig-lang";
  let lang = "es";
  try { lang = localStorage.getItem(LANG_KEY) || "es"; } catch (_) {}
  const I18N = {
    es: {
      search: "Buscar figurita...", sort: "Ordenar:", sortDefault: "Por defecto",
      sortRecent: "Recién añadidas", sortCat: "Categoría",
      favs: "Favoritas", wish: "Deseadas", dups: "Repetidas", advFilters: "Filtros",
      random: "Sorpréndeme", group: "Agrupar", masonry: "Mosaico", stats: "Estadísticas",
      add: "Añadir", export: "Exportar", print: "Imprimir", density: "Densidad",
      settings: "Ajustes", help: "Ayuda",
      categories: "Categorías", more: "Más", catAll: "Todas",
      catMulti: (n) => `${n} categorías`,
      rarity: "Rareza:", rComun: "Común", rRara: "Rara", rEpica: "Épica",
      origin: "Origen:", allOrigins: "Todos", multiCatHint: "Consejo: puedes seleccionar varias categorías a la vez.",
      statsTitle: "Estadísticas de la colección", heroKicker: "Figurita del día",
      heroView: "Ver detalle", heroShuffle: "Otra", empty: "No hay figuritas que coincidan",
      qtyLabel: "Cantidad que tengo:", dupBadge: "Repetida", notesLabel: "Mis notas",
      notesPh: "Dónde la conseguí, estado, anécdota...", shareImg: "Imagen", edit: "Editar", delete: "Eliminar",
      fName: "Nombre", fCat: "Categoría", fEmoji: "Emoji", fColor: "Color",
      fPhoto: "Foto desde tu dispositivo", fImg: "Imagen (URL opcional)", fDesc: "Descripción",
      save: "Guardar", cancel: "Cancelar",
      settingsTitle: "Ajustes", setAccent: "Color de acento", setGoal: "Meta de colección",
      setGoalLabel: "Quiero llegar a", pieces: "piezas", setBackup: "Copia de seguridad",
      setBackupDesc: "Guarda o restaura toda tu colección (figuras, favoritas, deseadas, notas y cantidades).",
      exportJson: "Exportar JSON", importJson: "Importar JSON",
      setInstall: "Instalar app", setInstallDesc: "Instala MisFiguritas en tu dispositivo para abrirla como una app y usarla sin conexión.",
      install: "Instalar", setDanger: "Restablecer", reset: "Borrar mis datos",
      helpTitle: "Atajos de teclado", kbSearch: "Enfocar el buscador", kbFav: "Ver solo favoritas",
      kbWish: "Ver solo deseadas", kbGroup: "Agrupar por categoría", kbMasonry: "Vista mosaico",
      kbRandom: "Figurita al azar", kbNav: "Navegar en el detalle", kbEsc: "Cerrar ventanas", kbHelp: "Mostrar esta ayuda",
      footer: "Mi colección de figuritas, pieza por pieza",
      // dinámicos
      unit1: "figurita", unitN: "figuritas", specCat: "Categoría", specOrigen: "Origen",
      specFav: "Favorita", specWish: "Deseada", specQty: "Cantidad", specTipo: "Tipo",
      tipoMia: "Añadida por mí", si: "Sí", no: "No", siFav: "Sí", siWish: "Sí",
      copyLink: "Copiar enlace", copied: "¡Enlace copiado!",
      tFav: "Añadida a favoritas", tUnfav: "Quitada de favoritas",
      tWish: "Añadida a deseadas", tUnwish: "Quitada de deseadas",
      tLink: "Enlace copiado", tExport: "Lista exportada", tExportJson: "Copia de seguridad guardada",
      tImport: "Colección importada", tAdd: "Figurita añadida", tEdit: "Figurita actualizada",
      tImg: "Imagen generada", tImgShare: "Imagen lista para compartir",
      catDone: "¡Categoría completa!", goalDone: "¡Meta alcanzada!",
      cDelete: "¿Eliminar esta figurita de tu colección?",
      cImport: "Esto reemplazará tu colección actual por la del archivo. ¿Continuar?",
      cReset: "Se borrarán tus figuras añadidas, favoritas, deseadas, notas y ajustes. ¿Seguro?",
      goalText: (a, b) => `${a} / ${b} piezas`,
      // v6
      achievements: "Logros", achTitle: "Logros", compare: "Comparar", compareTitle: "Comparar",
      compareTray: "Comparar:", compareGo: "Ver comparación", priceLabel: "Valor:", tagsLabel: "Etiquetas",
      tagPh: "Añadir etiqueta + Enter", extra: "Otros:", noPhoto: "Sin foto", withNote: "Con nota", tags: "Etiquetas:",
      setTheme: "Tema", setExtras: "Extras", setAutoColor: "Tematizar por el color de cada foto",
      setLang: "Idioma", setLangLabel: "Idioma de la interfaz",
      setCursor: "Cursor de ladrillo", shareColl: "Compartir por enlace",
      skinDefault: "Clásico", skinRetro: "Retro", skinPastel: "Pastel", skinNeon: "Neón", skinMono: "Mono",
      specValue: "Valor", specTags: "Etiquetas",
      tShareColl: "Enlace de tu colección copiado", tCompareAdd: "Añadida a comparar", tCompareFull: "Solo puedes comparar 2",
      tAchUnlocked: "¡Logro desbloqueado!", micUnsupported: "Tu navegador no admite búsqueda por voz",
      cShareImport: "Este enlace contiene una colección. ¿Importarla y reemplazar la tuya?",
      value1: "Valor estimado", emptyArtHint: "",
      present: "Presentación", trade: "Para cambiar", timeline: "Línea de tiempo",
      ringsTitle: "Progreso por categoría", ringsHint: "Lo que tienes frente a lo que te falta (tus deseadas).",
      colorLabel: "Color:", searchHint: "En el buscador puedes usar: fav:si · wish:si · dup:si · cat:marvel · tag:regalo · color:azul · valor>10",
      color_rojo: "Rojo", color_naranja: "Naranja", color_amarillo: "Amarillo", color_verde: "Verde",
      color_azul: "Azul", color_morado: "Morado", color_rosa: "Rosa", color_neutro: "Neutro",
      specAdded: "Añadida el",
      tradeTitle: "Repes para cambiar", tradeEmpty: "No tienes repetidas todavía. Marca cantidades mayores que 1.",
      tradeHint: "Tus figuras repetidas y cuántas te sobran para intercambiar.", tradeCopyBtn: "Copiar lista", tTradeCopy: "Lista copiada",
      timelineTitle: "Línea de tiempo", timelineEmpty: "Añade tus propias figuras para verlas aquí por fecha.",
      setA11y: "Accesibilidad", setContrast: "Alto contraste", setFontSize: "Tamaño de texto",
      fsSmall: "Pequeño", fsNormal: "Normal", fsLarge: "Grande", fsXl: "Extra",
      setExport: "Exportar e imprimir", poster: "Póster", setPosterDesc: "Crea una imagen con todas las figuras visibles.",
      qr: "Código QR", qrTitle: "Código QR de tu colección", qrDesc: "Escanéalo para abrir tu colección en otro dispositivo.",
      qrTooLong: "El enlace de datos era muy largo; se muestra el QR del sitio.", qrError: "No se pudo generar el QR.",
      tPoster: "Póster generado", tPosterWait: "Generando póster...",
      achList: {
        firstFav: ["", "Primer paso", "Marca tu primera favorita"],
        tenFav: ["", "Fan de verdad", "Ten 10 favoritas"],
        catDone: ["", "Serie completa", "Completa una categoría"],
        wish1: ["", "Lista de deseos", "Añade una figura deseada"],
        dup1: ["", "Repetida", "Marca una figura como repetida"],
        note1: ["", "Coleccionista", "Escribe una nota"],
        custom1: ["", "Creador", "Añade tu propia figura"],
        tag1: ["", "Ordenado", "Pon una etiqueta"],
        p25: ["", "Buen arranque", "Llega a 25 piezas"],
        p50: ["", "Gran colección", "Llega a 50 piezas"],
        allCat: ["", "Maestro", "Ten una favorita en cada categoría"],
        photo: ["", "Fotógrafo", "Sube una foto propia"],
      },
    },
    en: {
      search: "Search figure...", sort: "Sort:", sortDefault: "Default",
      sortRecent: "Recently added", sortCat: "Category",
      favs: "Favorites", wish: "Wishlist", dups: "Duplicates", advFilters: "Filters",
      random: "Surprise me", group: "Group", masonry: "Mosaic", stats: "Stats",
      add: "Add", export: "Export", print: "Print", density: "Density",
      settings: "Settings", help: "Help",
      categories: "Categories", more: "More", catAll: "All",
      catMulti: (n) => `${n} categories`,
      rarity: "Rarity:", rComun: "Common", rRara: "Rare", rEpica: "Epic",
      origin: "Origin:", allOrigins: "All", multiCatHint: "Tip: you can select several categories at once.",
      statsTitle: "Collection stats", heroKicker: "Figure of the day",
      heroView: "View detail", heroShuffle: "Another", empty: "No figures match",
      qtyLabel: "How many I own:", dupBadge: "Duplicate", notesLabel: "My notes",
      notesPh: "Where I got it, condition, story...", shareImg: "Image", edit: "Edit", delete: "Delete",
      fName: "Name", fCat: "Category", fEmoji: "Emoji", fColor: "Color",
      fPhoto: "Photo from your device", fImg: "Image (optional URL)", fDesc: "Description",
      save: "Save", cancel: "Cancel",
      settingsTitle: "Settings", setAccent: "Accent color", setGoal: "Collection goal",
      setGoalLabel: "I want to reach", pieces: "pieces", setBackup: "Backup",
      setBackupDesc: "Save or restore your whole collection (figures, favorites, wishlist, notes and quantities).",
      exportJson: "Export JSON", importJson: "Import JSON",
      setInstall: "Install app", setInstallDesc: "Install MisFiguritas on your device to open it like an app and use it offline.",
      install: "Install", setDanger: "Reset", reset: "Clear my data",
      helpTitle: "Keyboard shortcuts", kbSearch: "Focus the search box", kbFav: "Show only favorites",
      kbWish: "Show only wishlist", kbGroup: "Group by category", kbMasonry: "Mosaic view",
      kbRandom: "Random figure", kbNav: "Navigate in detail", kbEsc: "Close dialogs", kbHelp: "Show this help",
      footer: "My figure collection, piece by piece",
      unit1: "figure", unitN: "figures", specCat: "Category", specOrigen: "Origin",
      specFav: "Favorite", specWish: "Wishlist", specQty: "Quantity", specTipo: "Type",
      tipoMia: "Added by me", si: "Yes", no: "No", siFav: "Yes", siWish: "Yes",
      copyLink: "Copy link", copied: "Link copied!",
      tFav: "Added to favorites", tUnfav: "Removed from favorites",
      tWish: "Added to wishlist", tUnwish: "Removed from wishlist",
      tLink: "Link copied", tExport: "List exported", tExportJson: "Backup saved",
      tImport: "Collection imported", tAdd: "Figure added", tEdit: "Figure updated",
      tImg: "Image generated", tImgShare: "Image ready to share",
      catDone: "Category complete!", goalDone: "Goal reached!",
      cDelete: "Delete this figure from your collection?",
      cImport: "This will replace your current collection with the file's. Continue?",
      cReset: "Your added figures, favorites, wishlist, notes and settings will be cleared. Sure?",
      goalText: (a, b) => `${a} / ${b} pieces`,
      // v6
      achievements: "Achievements", achTitle: "Achievements", compare: "Compare", compareTitle: "Compare",
      compareTray: "Compare:", compareGo: "See comparison", priceLabel: "Value:", tagsLabel: "Tags",
      tagPh: "Add tag + Enter", extra: "Other:", noPhoto: "No photo", withNote: "With note", tags: "Tags:",
      setTheme: "Theme", setExtras: "Extras", setAutoColor: "Theme by each photo's color",
      setLang: "Language", setLangLabel: "Interface language",
      setCursor: "Brick cursor", shareColl: "Share via link",
      skinDefault: "Classic", skinRetro: "Retro", skinPastel: "Pastel", skinNeon: "Neon", skinMono: "Mono",
      specValue: "Value", specTags: "Tags",
      tShareColl: "Collection link copied", tCompareAdd: "Added to compare", tCompareFull: "You can only compare 2",
      tAchUnlocked: "Achievement unlocked!", micUnsupported: "Your browser doesn't support voice search",
      cShareImport: "This link contains a collection. Import it and replace yours?",
      value1: "Estimated value", emptyArtHint: "",
      present: "Slideshow", trade: "To trade", timeline: "Timeline",
      ringsTitle: "Progress by category", ringsHint: "What you have vs what you're missing (your wishlist).",
      colorLabel: "Color:", searchHint: "In the search box you can use: fav:yes · wish:yes · dup:yes · cat:marvel · tag:gift · color:blue · valor>10",
      color_rojo: "Red", color_naranja: "Orange", color_amarillo: "Yellow", color_verde: "Green",
      color_azul: "Blue", color_morado: "Purple", color_rosa: "Pink", color_neutro: "Neutral",
      specAdded: "Added on",
      tradeTitle: "Spares to trade", tradeEmpty: "You have no duplicates yet. Set quantities above 1.",
      tradeHint: "Your duplicate figures and how many spares you have to trade.", tradeCopyBtn: "Copy list", tTradeCopy: "List copied",
      timelineTitle: "Timeline", timelineEmpty: "Add your own figures to see them here by date.",
      setA11y: "Accessibility", setContrast: "High contrast", setFontSize: "Text size",
      fsSmall: "Small", fsNormal: "Normal", fsLarge: "Large", fsXl: "Extra",
      setExport: "Export & print", poster: "Poster", setPosterDesc: "Create an image with all visible figures.",
      qr: "QR code", qrTitle: "QR code of your collection", qrDesc: "Scan it to open your collection on another device.",
      qrTooLong: "The data link was too long; showing the site QR instead.", qrError: "Could not generate the QR.",
      tPoster: "Poster generated", tPosterWait: "Generating poster...",
      achList: {
        firstFav: ["", "First step", "Mark your first favorite"],
        tenFav: ["", "True fan", "Have 10 favorites"],
        catDone: ["", "Full series", "Complete a category"],
        wish1: ["", "Wishlist", "Add a wished figure"],
        dup1: ["", "Duplicate", "Mark a figure as duplicate"],
        note1: ["", "Collector", "Write a note"],
        custom1: ["", "Creator", "Add your own figure"],
        tag1: ["", "Tidy", "Add a tag"],
        p25: ["", "Good start", "Reach 25 pieces"],
        p50: ["", "Big collection", "Reach 50 pieces"],
        allCat: ["", "Master", "Have a favorite in every category"],
        photo: ["", "Photographer", "Upload your own photo"],
      },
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
    if (!m.price) delete m.price;
    if (!m.tags || !m.tags.length) delete m.tags;
    if (Object.keys(m).length) metaMap[id] = m; else delete metaMap[id];
    saveMeta();
  }
  const qtyOf  = (id) => Math.max(1, getMeta(id).qty || 1);
  const isWish = (id) => !!getMeta(id).wish;
  const notesOf= (id) => getMeta(id).notes || "";
  const priceOf= (id) => +getMeta(id).price || 0;
  const tagsOf = (id) => Array.isArray(getMeta(id).tags) ? getMeta(id).tags : [];
  const allTags = () => { const s = new Set(); ALL.forEach((f) => tagsOf(f.id).forEach((t) => s.add(t))); return [...s].sort((a, b) => a.localeCompare(b, "es")); };

  /* ================= Ajustes (acento / meta / vista) ================= */
  const ACCENT_KEY = "fig-accent", GOAL_KEY = "fig-goal", VIEW_KEY = "fig-view", DENSITY_KEY = "fig-density";
  const ACCENTS = ["#ff5c8a", "#ffde59", "#6ee86e", "#35c4e8", "#b15cff", "#ff7a33", "#ff5c5c", "#6f9bff"];
  let accent = "#ff5c8a";
  try { accent = localStorage.getItem(ACCENT_KEY) || "#ff5c8a"; } catch (_) {}
  let goal = 100;
  try { goal = parseInt(localStorage.getItem(GOAL_KEY), 10) || 100; } catch (_) {}
  const SKIN_KEY = "fig-skin", AUTOCOLOR_KEY = "fig-autocolor", CURSOR_KEY = "fig-cursor", ACH_KEY = "fig-ach";
  const SKINS = ["default", "retro", "pastel", "neon", "mono"];
  const SKIN_DOTS = { default: "#ffde59", retro: "#e07a5f", pastel: "#ff8fab", neon: "#ff10f0", mono: "#1a1a1a" };
  let skin = "default";
  try { skin = localStorage.getItem(SKIN_KEY) || "default"; } catch (_) {}
  try { autoColor = localStorage.getItem(AUTOCOLOR_KEY) !== "0"; } catch (_) {}
  let brickCursor = false;
  try { brickCursor = localStorage.getItem(CURSOR_KEY) === "1"; } catch (_) {}
  let achSet;
  try { achSet = new Set(JSON.parse(localStorage.getItem(ACH_KEY) || "[]")); } catch (_) { achSet = new Set(); }
  function saveAch() { try { localStorage.setItem(ACH_KEY, JSON.stringify([...achSet])); } catch (_) {} }

  /* ================= Helpers ================= */
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function escapeAttr(str) {
    return String(str).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  const catLabel = (id) => (catById[id] && catById[id].nombre) || id;
  const catColor = (id) => (catById[id] && catById[id].color) || "#ddd";
  const catEmoji = (id) => ic(catIcon(id));
  const unit = (n) => (n === 1 ? t("unit1") : t("unitN"));

  function placeholderHTML(fig) {
    return `<div class="placeholder" style="background:${escapeAttr(fig.color || "#ddd")}">${ic(catIcon(fig.categoria))}</div>`;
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
    const glyphs = ["star-fill", "sparkles", "star-fill"];
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("span");
      s.className = "star-particle";
      s.innerHTML = ic(glyphs[i % glyphs.length]);
      s.style.color = ["#ffb400", "#ff7ac0", "#8b5cf6"][i % 3];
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
    checkAch();
    return now;
  }
  function doToggleWish(id, btn) {
    const now = !isWish(id);
    setMeta(id, { wish: now });
    if (btn) { btn.setAttribute("aria-pressed", String(now)); btn.innerHTML = ic(now ? "heart-fill" : "heart-line"); }
    toast(now ? t("tWish") : t("tUnwish"));
    checkAch();
    return now;
  }

  /* ================= Tarjeta / estrella sin re-render ================= */
  function refreshFavButton(id) {
    const fav = isFav(id);
    document.querySelectorAll(`.card-fav[data-fav="${CSS.escape(id)}"]`).forEach((b) => {
      b.setAttribute("aria-pressed", String(fav));
      b.innerHTML = ic(fav ? "star-fill" : "star-line");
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
      if (isWish(id)) media.insertAdjacentHTML("beforeend", `<span class="card-wish-badge">${ic("heart-fill")}</span>`);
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
    filtersBox.innerHTML = catsForFilter().map((c) => {
      const selected = c.id === "todas" ? activeCats.size === 0 : activeCats.has(c.id);
      const count = c.id === "todas" ? ALL.length : ALL.filter((f) => f.categoria === c.id).length;
      const drag = c.id === "todas" ? "" : ' draggable="true"';
      return `<button class="filter-btn" role="tab" data-cat="${c.id}" aria-selected="${selected}"${drag}
                style="background:${selected ? c.color : "var(--surface)"}">
                ${catEmoji(c.id)} ${c.nombre} <span style="opacity:.6">(${count})</span>
              </button>`;
    }).join("");
  }
  function buildColorChips() {
    const g = $("colorGroup"); if (!g) return;
    const present = new Set(ALL.map((f) => colorBucket(f.color)));
    g.querySelectorAll(".color-chip").forEach((n) => n.remove());
    COLOR_BUCKETS.filter((cb) => present.has(cb.id)).forEach((cb) => {
      const b = document.createElement("button");
      b.className = "adv-chip color-chip";
      b.dataset.color = cb.id;
      b.setAttribute("aria-pressed", String(colorFilter.has(cb.id)));
      b.innerHTML = `<span class="color-dot" style="background:${cb.sw}"></span>${t("color_" + cb.id)}`;
      g.appendChild(b);
    });
  }
  function updateCatLabel() {
    if (!catBtnLabel) return;
    let txt, icoName = "cat-todas";
    if (activeCats.size === 0) txt = t("catAll");
    else if (activeCats.size === 1) {
      const id = [...activeCats][0];
      const c = CATEGORIAS.find((x) => x.id === id);
      txt = c ? c.nombre : t("categories");
      icoName = catIcon(id);
    } else txt = t("catMulti")(activeCats.size);
    catBtnLabel.textContent = txt;
    const catBtnIco = $("catBtnIco");
    if (catBtnIco) catBtnIco.innerHTML = ic(icoName);
    if (catBtn) catBtn.classList.toggle("has-sel", activeCats.size > 0);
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
    const parsed = parseQuery(query);
    const q = parsed.text;
    let list = ALL.filter((f) => {
      const okCat = activeCats.size === 0 || activeCats.has(f.categoria);
      const okFav = !favOnly || isFav(f.id);
      const okWish = !wishOnly || isWish(f.id);
      const okDup = !dupOnly || qtyOf(f.id) > 1;
      const okRar = rarityFilter.size === 0 || rarityFilter.has(rarityOf(f).k);
      const okOri = !originFilter || f.origen === originFilter;
      const okNoPhoto = !flagNoPhoto || !f.img;
      const okNoted = !flagNoted || !!notesOf(f.id);
      const okColor = colorFilter.size === 0 || colorFilter.has(colorBucket(f.color));
      const ft = tagsOf(f.id);
      const okTags = tagFilter.size === 0 || [...tagFilter].every((tg) => ft.includes(tg));
      const okOps = parsed.ops.length === 0 || matchOps(f, parsed.ops);
      const okQ = !q ||
        norm(f.nombre).includes(q) ||
        norm(catLabel(f.categoria)).includes(q) ||
        norm(f.origen || "").includes(q) ||
        norm(f.desc || "").includes(q) ||
        tagsOf(f.id).some((tg) => norm(tg).includes(q));
      return okCat && okFav && okWish && okDup && okRar && okOri && okNoPhoto && okNoted && okColor && okTags && okOps && okQ;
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
    const wishBadge = isWish(fig.id) ? `<span class="card-wish-badge">${ic("heart-fill")}</span>` : "";
    const dupBadge = qn > 1 ? `<span class="card-dup-badge">×${qn}</span>` : "";
    return `
      <article class="card" data-id="${escapeAttr(fig.id)}" tabindex="0" role="button" aria-label="${escapeAttr(fig.nombre)}" style="animation-delay:${Math.min(i, 14) * 0.045}s; --cat:${catColor(fig.categoria)}">
        <span class="rarity-ribbon rarity-${r.k}">${r.label}</span>
        <button class="card-fav" data-fav="${escapeAttr(fig.id)}" aria-pressed="${fav}" aria-label="Favorita">${fav ? ic("star-fill") : ic("star-line")}</button>
        <div class="card-media">
          ${mediaHTML(fig)}
          <span class="card-tag" style="background:${catColor(fig.categoria)}">${catEmoji(fig.categoria)} ${catLabel(fig.categoria)}</span>
          ${wishBadge}${dupBadge}${desc}
        </div>
        <div class="card-info">
          <h3 class="card-name">${name}</h3>
          <span class="card-cta">${t("heroView")}</span>
        </div>
        <span class="card-shine" aria-hidden="true"></span>
      </article>`;
  }

  function applyCatTheme() {
    let c = accent;
    if (activeCats.size === 1) c = catColor([...activeCats][0]);
    document.documentElement.style.setProperty("--theme", c);
  }

  function render(animate = true) {
    currentList = computeList();
    // La animación de entrada del grid se omite en renders muy frecuentes
    // (p. ej. al teclear en el buscador) para que no rebote en cada letra.
    document.body.classList.toggle("no-grid-anim", !animate);
    const n = currentList.length;
    countPill.textContent = `${n} ${unit(n)}`;
    emptyMsg.hidden = n !== 0;
    if (n === 0) renderEmptyArt();
    renderTagCloud();
    applyCatTheme();
    updateCatLabel();
    const reorderable = favOnly && !groupView && !masonry && sortMode === "default";
    const extra = (favOnly ? " grid--shelf" : "") + (masonry ? " grid--masonry" : "");

    if (groupView) {
      grid.hidden = true; grouped.hidden = false; grid.innerHTML = "";
      const cats = orderedCats().filter((c) => currentList.some((f) => f.categoria === c.id));
      grouped.innerHTML = cats.map((c) => {
        const items = currentList.filter((f) => f.categoria === c.id);
        return `<section class="group-section">
          <div class="group-header" style="background:${c.color}">
            ${catEmoji(c.id)} ${c.nombre} <span class="gh-count">(${items.length})</span>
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
      `<span class="cs-pill">${ic("puzzle")} <b data-n="${total}">0</b> ${t("unitN")}</span>` +
      `<span class="cs-pill">${ic("star-fill")} <b data-n="${favs}">0</b> ${t("specFav").toLowerCase()}s</span>` +
      `<span class="cs-pill">${ic("heart-fill")} <b data-n="${wishes}">0</b> ${lang === "es" ? "deseadas" : "wished"}</span>`;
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
    const used = orderedCats().filter((c) => ALL.some((f) => f.categoria === c.id));
    const counts = used.map((c) => ({ c, n: ALL.filter((f) => f.categoria === c.id).length }));
    const max = Math.max(1, ...counts.map((x) => x.n));
    const totalValue = ALL.reduce((s, f) => s + priceOf(f.id) * qtyOf(f.id), 0);
    statsSummary.innerHTML =
      `<span class="stat-chip">${ic("puzzle")} <b data-n="${total}">0</b> ${lang === "es" ? "en total" : "total"}</span>` +
      `<span class="stat-chip">${ic("star-fill")} <b data-n="${favs}">0</b> ${t("specFav").toLowerCase()}s (${Math.round(favs / total * 100)}%)</span>` +
      `<span class="stat-chip">${ic("cat-todas")} <b data-n="${used.length}">0</b> ${lang === "es" ? "categorías" : "categories"}</span>` +
      (totalValue > 0 ? `<span class="stat-chip">${ic("dollar")} <b>${totalValue.toLocaleString(lang)}</b> ${t("value1")}</span>` : "");
    statsSummary.querySelectorAll("b[data-n]").forEach((b) => animateCount(b, +b.dataset.n));
    statsBars.innerHTML = counts
      .sort((a, b) => b.n - a.n)
      .map(({ c, n }) => `
        <div class="bar-row">
          <span class="bar-label">${catEmoji(c.id)} ${c.nombre}</span>
          <span class="bar-track"><span class="bar-fill" style="width:0;background:${c.color}" data-w="${(n / max * 100).toFixed(1)}"></span></span>
          <span class="bar-val">${n}</span>
        </div>`).join("");
    requestAnimationFrame(() => statsBars.querySelectorAll(".bar-fill").forEach((f) => { f.style.width = f.dataset.w + "%"; }));
    renderRings(used);
  }
  // Anillos: lo que tienes vs lo que te falta (deseadas) por categoría.
  function renderRings(used) {
    const statsRings = $("statsRings");
    if (!statsRings) return;
    const C = 2 * Math.PI * 20; // circunferencia (r=20)
    statsRings.innerHTML = used.map((c) => {
      const owned = ALL.filter((f) => f.categoria === c.id).length;
      const wished = ALL.filter((f) => f.categoria === c.id && isWish(f.id)).length;
      const totalCat = owned + wished;
      const pct = totalCat ? owned / totalCat : 1;
      const dash = (C * pct).toFixed(1);
      return `<div class="ring-cell" title="${escapeAttr(c.nombre)}">
        <svg class="ring" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="20" fill="none" stroke="var(--border-soft,#0001)" stroke-width="6"/>
          <circle cx="24" cy="24" r="20" fill="none" stroke="${c.color}" stroke-width="6" stroke-linecap="round"
            stroke-dasharray="${dash} ${(C - dash).toFixed(1)}" transform="rotate(-90 24 24)" class="ring-arc"/>
        </svg>
        <span class="ring-ico">${ic(catIcon(c.id))}</span>
        <span class="ring-n">${owned}${wished ? `<i>+${wished}</i>` : ""}</span>
        <span class="ring-label">${escapeAttr(c.nombre)}</span>
      </div>`;
    }).join("");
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
    heroMedia.innerHTML =
      `<span class="portal-ring" aria-hidden="true"></span>` +
      `<span class="portal-glow" aria-hidden="true"></span>` +
      `<div class="portal-frame">${mediaHTML(fig)}` +
      `<span class="portal-sheen" aria-hidden="true"></span></div>`;
    heroMedia.style.setProperty("--portal", catColor(fig.categoria));
    wireImages(heroMedia);
    heroName.textContent = fig.nombre;
    heroCat.innerHTML = `${catEmoji(fig.categoria)} ${escapeAttr(catLabel(fig.categoria))}`;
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
    modalCat.innerHTML = `${catEmoji(fig.categoria)} ${escapeAttr(catLabel(fig.categoria))}`;
    modalCat.style.background = catColor(fig.categoria);
    modalName.textContent = fig.nombre;
    modalDesc.textContent = fig.desc || "";

    const q = qtyOf(fig.id);
    qtyVal.textContent = q;
    qtyDup.hidden = q <= 1;
    modalNotes.value = notesOf(fig.id);
    modalPrice.value = priceOf(fig.id) || "";
    renderModalTags(fig);

    const specs = [];
    specs.push([t("specCat"), catLabel(fig.categoria)]);
    if (fig.origen) specs.push([t("specOrigen"), fig.origen]);
    specs.push([t("specFav"), isFav(fig.id) ? t("siFav") : t("no")]);
    specs.push([t("specWish"), isWish(fig.id) ? t("siWish") : t("no")]);
    specs.push([t("specQty"), String(q)]);
    if (priceOf(fig.id)) specs.push([t("specValue"), priceOf(fig.id).toLocaleString(lang) + (priceOf(fig.id) ? " × " + q : "")]);
    if (tagsOf(fig.id).length) specs.push([t("specTags"), tagsOf(fig.id).join(", ")]);
    if (fig.custom) specs.push([t("specTipo"), t("tipoMia")]);
    if (fig.added) specs.push([t("specAdded"), new Date(fig.added).toLocaleDateString(lang, { year: "numeric", month: "long", day: "numeric" })]);
    modalSpecs.innerHTML = specs.map(([k, v]) => `<dt>${escapeAttr(k)}</dt><dd>${escapeAttr(v)}</dd>`).join("");
    // Color automático por foto + view transition name
    const mimg = modalMedia.querySelector("img");
    if (mimg) {
      if (autoColor) tintFromImage(fig, mimg);
      else { mimg.style.background = "#fff"; modalCard.style.removeProperty("--theme"); }
    }

    modalPos.textContent = `${currentIdx + 1} / ${currentList.length}`;
    const fav = isFav(fig.id);
    modalFav.innerHTML = ic(fav ? "star-fill" : "star-line");
    modalFav.setAttribute("aria-pressed", String(fav));
    const wish = isWish(fig.id);
    modalWish.innerHTML = ic(wish ? "heart-fill" : "heart-line");
    modalWish.setAttribute("aria-pressed", String(wish));
    const many = currentList.length > 1;
    modalPrev.hidden = !many; modalNext.hidden = !many;
    modalEdit.hidden = !fig.custom;
    modalDelete.hidden = !fig.custom;
    modalShare.innerHTML = ic("link") + `<span>${escapeAttr(t("copyLink"))}</span>`;
    try { history.replaceState(null, "", "#" + encodeURIComponent(fig.id)); } catch (_) {}
  }
  function reveal(fig, originEl, animate) {
    currentIdx = currentList.findIndex((f) => f.id === fig.id);
    if (currentIdx < 0) { currentList = [fig]; currentIdx = 0; }
    showFig(fig);
    modalCard.classList.remove("zooming", "unfold");
    if (animate && !reduceMotion) {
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
  function openModal(fig, originEl) {
    const originImg = (originEl && originEl.querySelector) ? originEl.querySelector("img") : null;
    if (supportsVT && originImg && !reduceMotion) {
      originImg.style.viewTransitionName = "fig-media";
      const vt = document.startViewTransition(() => {
        originImg.style.viewTransitionName = "";
        reveal(fig, originEl, false);     // la View Transition hace el morph
        const mimg = modalMedia.querySelector("img");
        if (mimg) mimg.style.viewTransitionName = "fig-media";
      });
      vt.finished.finally(() => {
        const mimg = modalMedia.querySelector("img");
        if (mimg) mimg.style.viewTransitionName = "";
      });
    } else {
      reveal(fig, originEl, true);
    }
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
        ctx.font = "bold 300px 'Archivo Black', system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = "#0a0a0a"; ctx.fillText((fig.nombre || "?").slice(0, 1).toUpperCase(), W / 2, box.y + box.h / 2);
      }
    } catch (_) {
      ctx.font = "bold 300px 'Archivo Black', system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#0a0a0a"; ctx.fillText((fig.nombre || "?").slice(0, 1).toUpperCase(), W / 2, box.y + box.h / 2);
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
    ctx.fillText(catLabel(fig.categoria).toUpperCase(), W / 2, box.y + box.h + 200);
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
    sel.innerHTML = orderedCats()
      .map((c) => `<option value="${c.id}">${c.nombre}</option>`).join("");
  }
  function setPreview(src) {
    if (src) { imgPreview.hidden = false; imgPreview.innerHTML = `<img src="${escapeAttr(src)}" alt="" />`; }
    else { imgPreview.hidden = true; imgPreview.innerHTML = ""; }
  }
  function openAdd(fig) {
    editingId = fig ? fig.id : null;
    pendingImg = fig ? (fig.img || "") : "";
    addTitle.innerHTML = ic(fig ? "pencil" : "plus") + `<span>${escapeAttr((fig ? t("edit") : t("add")) + (lang === "es" ? " figurita" : " figure"))}</span>`;
    $("fNombre").value = fig ? fig.nombre : "";
    $("fCategoria").value = fig ? fig.categoria : "minecraft";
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
      data.added = Date.now();
      customFigs.push(data);
    }
    saveCustom();
    renderFilters(); renderOrigins(); buildColorChips(); updateCollectionStats(); if (!statsPanel.hidden) renderStats();
    render();
    toast(wasEditing ? t("tEdit") : t("tAdd"));
    // meta alcanzada al añadir
    if (!wasEditing && ALL.length === goal) { confetti(); toast(t("goalDone")); }
    checkAch();
    closeAdd();
  });

  function deleteCustom(id) {
    if (!confirm(t("cDelete"))) return;
    customFigs = customFigs.filter((x) => x.id !== id);
    favSet.delete(id); favOrder = favOrder.filter((x) => x !== id); saveFavs(); saveFavOrder();
    delete metaMap[id]; saveMeta();
    saveCustom();
    closeModal();
    renderFilters(); renderOrigins(); buildColorChips(); updateCollectionStats(); if (!statsPanel.hidden) renderStats();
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
      byCat[c.id].forEach((f) => lines.push(`  • ${f.nombre}${isFav(f.id) ? " *" : ""}${qtyOf(f.id) > 1 ? " ×" + qtyOf(f.id) : ""}`));
      lines.push("");
    });
    lines.push(`Total: ${list.length} ${t("unitN")} — ${new Date().toLocaleDateString(lang)}`);
    downloadBlob(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }), favs.length ? "mis-figuritas-favoritas.txt" : "mi-coleccion-figuritas.txt");
    toast(t("tExport"));
  }
  function exportJson() {
    const data = {
      app: "MisFiguritas", version: 6, exportedAt: new Date().toISOString(),
      custom: customFigs, favs: [...favSet], favOrder, meta: metaMap, ach: [...achSet],
      settings: { accent, goal, lang, skin, autocolor: autoColor, cursor: brickCursor,
        density: document.body.classList.contains("compact") ? "compact" : "comfy",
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
      if (Array.isArray(data.ach)) { achSet = new Set(data.ach); saveAch(); }
      const s = data.settings || {};
      if (s.accent) accent = s.accent;
      if (s.goal) goal = parseInt(s.goal, 10) || goal;
      if (s.lang === "es" || s.lang === "en") lang = s.lang;
      if (s.skin) skin = s.skin;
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
      applyAccent(accent); applySkin(skin); if (s.autocolor != null) applyAutoColor(s.autocolor); if (s.cursor != null) applyCursor(s.cursor);
      applyLang(); buildAccentSwatches(); buildSkinPicker(); goalInput.value = goal;
      renderFilters(); renderOrigins(); buildColorChips(); updateCollectionStats(true); renderHero(dayFeatured()); render();
      toast(t("tImport"));
    };
    reader.readAsText(file);
  }
  function resetAll() {
    if (!confirm(t("cReset"))) return;
    ["fig-custom", "fig-favs", "fig-favorder", "fig-meta", "fig-accent", "fig-goal", "fig-view", "fig-density",
     "fig-skin", "fig-autocolor", "fig-cursor", "fig-ach"].forEach((k) => {
      try { localStorage.removeItem(k); } catch (_) {}
    });
    location.reload();
  }

  /* ================= Tilt 3D ================= */
  function wireTilt(container) {
    if (!canHover || reduceMotion) return;
    container.addEventListener("mousemove", (e) => {
      const card = e.target.closest(".card");
      if (!card || card.draggable) return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      // Posición del cursor para el brillo holográfico (sigue al puntero)
      card.style.setProperty("--mx", ((px + 0.5) * 100).toFixed(1) + "%");
      card.style.setProperty("--my", ((py + 0.5) * 100).toFixed(1) + "%");
      if (masonry) return;
      card.style.transform = `translate(-4px,-4px) perspective(700px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg)`;
    });
    container.addEventListener("mouseout", (e) => {
      const card = e.target.closest(".card");
      if (card) { card.style.transform = ""; card.style.removeProperty("--mx"); card.style.removeProperty("--my"); }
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
    query = e.target.value; searchClear.hidden = !query; render(false);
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
    const rChip = e.target.closest(".adv-chip[data-rarity]");
    if (rChip) {
      const r = rChip.dataset.rarity;
      rarityFilter.has(r) ? rarityFilter.delete(r) : rarityFilter.add(r);
      rChip.setAttribute("aria-pressed", String(rarityFilter.has(r)));
      render(); return;
    }
    const fChip = e.target.closest(".adv-chip[data-flag]");
    if (fChip) {
      const f = fChip.dataset.flag;
      if (f === "nophoto") flagNoPhoto = !flagNoPhoto, fChip.setAttribute("aria-pressed", String(flagNoPhoto));
      if (f === "noted") flagNoted = !flagNoted, fChip.setAttribute("aria-pressed", String(flagNoted));
      render(); return;
    }
    const tChip = e.target.closest(".tag-chip");
    if (tChip) {
      const tg = tChip.dataset.tag;
      tagFilter.has(tg) ? tagFilter.delete(tg) : tagFilter.add(tg);
      tChip.setAttribute("aria-pressed", String(tagFilter.has(tg)));
      render(); return;
    }
    const cChip = e.target.closest(".color-chip");
    if (cChip) {
      const col = cChip.dataset.color;
      colorFilter.has(col) ? colorFilter.delete(col) : colorFilter.add(col);
      cChip.setAttribute("aria-pressed", String(colorFilter.has(col)));
      render(); return;
    }
  });

  /* ================= v7: reordenar categorías (drag) ================= */
  let dragCat = null;
  filtersBox.addEventListener("dragstart", (e) => {
    const b = e.target.closest(".filter-btn[draggable='true']");
    if (!b) return;
    dragCat = b.dataset.cat; b.classList.add("dragging");
    try { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", dragCat); } catch (_) {}
  });
  filtersBox.addEventListener("dragover", (e) => {
    if (!dragCat) return;
    const over = e.target.closest(".filter-btn[draggable='true']");
    if (!over || over.dataset.cat === dragCat) return;
    e.preventDefault();
  });
  filtersBox.addEventListener("drop", (e) => {
    if (!dragCat) return;
    const over = e.target.closest(".filter-btn[draggable='true']");
    if (!over || over.dataset.cat === dragCat) return;
    e.preventDefault();
    const ids = orderedCats().map((c) => c.id);
    const from = ids.indexOf(dragCat), to = ids.indexOf(over.dataset.cat);
    if (from < 0 || to < 0) return;
    ids.splice(to, 0, ids.splice(from, 1)[0]);
    catOrder = ids; saveCatOrder();
    renderFilters(); renderOrigins(); fillCategorySelect(); if (!statsPanel.hidden) renderStats();
  });
  filtersBox.addEventListener("dragend", () => {
    dragCat = null;
    filtersBox.querySelectorAll(".dragging").forEach((n) => n.classList.remove("dragging"));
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
    modalFav.innerHTML = ic(now ? "star-fill" : "star-line");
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
    showFig(fig); checkAch();
    if (dupOnly && n <= 1) removeCardFromView(fig.id);
  }
  modalNotes.addEventListener("input", () => {
    const fig = curFig(); if (!fig) return;
    setMeta(fig.id, { notes: modalNotes.value });
    checkAch();
  });
  modalShare.addEventListener("click", async () => {
    const url = location.origin + location.pathname + "#" + encodeURIComponent(curFig().id);
    try { await navigator.clipboard.writeText(url); modalShare.innerHTML = ic("check") + `<span>${escapeAttr(t("copied"))}</span>`; toast(t("tLink")); }
    catch (_) { modalShare.textContent = url; }
    setTimeout(() => { modalShare.innerHTML = ic("link") + `<span>${escapeAttr(t("copyLink"))}</span>`; }, 1800);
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

  function openSettings() {
    goalInput.value = goal; buildAccentSwatches(); buildSkinPicker();
    autoColorChk.checked = autoColor; cursorChk.checked = brickCursor;
    settingsModal.hidden = false; document.body.style.overflow = "hidden"; settingsClose.focus();
  }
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
    applyLang(); renderFilters(); renderOrigins(); buildColorChips(); buildSkinPicker();
    updateCollectionStats(); if (!statsPanel.hidden) renderStats();
    renderHero(dayFeatured()); render();
  });

  /* ================= Desplegables (barra) ================= */
  const DROPS = [
    { btn: catBtn, menu: catMenu },
    { btn: moreBtn, menu: moreMenu },
  ].filter((d) => d.btn && d.menu);

  function anyDropdownOpen() { return DROPS.some((d) => !d.menu.hidden); }
  function closeDropdowns(except) {
    DROPS.forEach((d) => {
      if (d.menu === except) return;
      d.menu.hidden = true;
      d.btn.setAttribute("aria-expanded", "false");
    });
  }
  function toggleDropdown(d) {
    const willOpen = d.menu.hidden;
    closeDropdowns(willOpen ? d.menu : null);
    d.menu.hidden = !willOpen;
    d.btn.setAttribute("aria-expanded", String(willOpen));
  }
  DROPS.forEach((d) => {
    d.btn.classList.add("dd-toggle");
    d.btn.setAttribute("aria-haspopup", "true");
    d.btn.setAttribute("aria-expanded", "false");
    d.btn.addEventListener("click", (e) => { e.stopPropagation(); toggleDropdown(d); });
  });
  // Cerrar "Más" al pulsar una de sus acciones; mantener abierto el de categorías
  if (moreMenu) moreMenu.addEventListener("click", (e) => {
    if (e.target.closest("button")) closeDropdowns();
  });
  // Fase de captura: se evalúa antes de que renderFilters() reconstruya los
  // botones (y desconecte el nodo pulsado), para no cerrar al elegir categoría.
  document.addEventListener("click", (e) => {
    if (!anyDropdownOpen()) return;
    if (e.target.closest(".dropdown")) return;
    closeDropdowns();
  }, true);

  /* ================= Teclado global ================= */
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName);
    const slideOpen = $("slideshow") && !$("slideshow").hidden;
    if (slideOpen) {
      if (e.key === "Escape") return stopSlideshow();
      if (e.key === "ArrowLeft") { showSlide(slideIdx - 1); scheduleSlide(); return; }
      if (e.key === "ArrowRight") { showSlide(slideIdx + 1); scheduleSlide(); return; }
      if (e.key === " ") { e.preventDefault(); setSlidePause(!slidePaused); return; }
      return;
    }
    if (e.key === "Escape") {
      if (anyDropdownOpen()) { closeDropdowns(); return; }
      if ($("qrModal") && !$("qrModal").hidden) return closeQR();
      if ($("tradeModal") && !$("tradeModal").hidden) return closeTrade();
      if ($("timelineModal") && !$("timelineModal").hidden) return closeTimeline();
      if (!compareModal.hidden) { compareModal.hidden = true; document.body.style.overflow = ""; return; }
      if (!modal.hidden) return closeModal();
      if (!addModal.hidden) return closeAdd();
      if (!settingsModal.hidden) return closeSettings();
      if (!achModal.hidden) return closeAch();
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

  /* ===== Inclinación 3D "portal" de la figurita del día ===== */
  if (heroMedia && canHover && !reduceMotion) {
    const MAX = 15; // grados máximos de inclinación
    heroMedia.addEventListener("pointermove", (e) => {
      const f = heroMedia.querySelector(".portal-frame");
      if (!f) return;
      const r = heroMedia.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      f.style.setProperty("--ry", (px * MAX).toFixed(2) + "deg");
      f.style.setProperty("--rx", (-py * MAX).toFixed(2) + "deg");
      f.style.setProperty("--gx", ((px + 0.5) * 100).toFixed(1) + "%");
      f.style.setProperty("--gy", ((py + 0.5) * 100).toFixed(1) + "%");
      heroMedia.classList.add("portal-active");
    });
    heroMedia.addEventListener("pointerleave", () => {
      const f = heroMedia.querySelector(".portal-frame");
      if (f) { f.style.removeProperty("--rx"); f.style.removeProperty("--ry"); }
      heroMedia.classList.remove("portal-active");
    });
  }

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
  window.addEventListener("scroll", () => { toTop.hidden = window.scrollY < 400; updateScrollBar(); updateParallax(); }, { passive: true });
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

  /* ================= v6: Temas / skins ================= */
  function applySkin(s) {
    skin = SKINS.includes(s) ? s : "default";
    if (skin === "default") document.documentElement.removeAttribute("data-skin");
    else document.documentElement.setAttribute("data-skin", skin);
    try { localStorage.setItem(SKIN_KEY, skin); } catch (_) {}
    if (skinPicker) skinPicker.querySelectorAll(".skin-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.skin === skin)));
  }
  function buildSkinPicker() {
    if (!skinPicker) return;
    const names = { default: t("skinDefault"), retro: t("skinRetro"), pastel: t("skinPastel"), neon: t("skinNeon"), mono: t("skinMono") };
    skinPicker.innerHTML = SKINS.map((s) =>
      `<button class="skin-btn" data-skin="${s}" aria-pressed="${s === skin}"><span class="skin-dot" style="background:${SKIN_DOTS[s]}"></span>${names[s]}</button>`).join("");
  }

  /* ================= v6: Color dominante de la foto ================= */
  let domCanvas;
  function dominantColor(img) {
    try {
      if (!domCanvas) domCanvas = document.createElement("canvas");
      const w = 20, h = 20; domCanvas.width = w; domCanvas.height = h;
      const ctx = domCanvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      const d = ctx.getImageData(0, 0, w, h).data;
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) {
        const al = d[i + 3]; if (al < 125) continue;
        const rr = d[i], gg = d[i + 1], bb = d[i + 2];
        const mx = Math.max(rr, gg, bb), mn = Math.min(rr, gg, bb);
        if (mx > 238 && mn > 238) continue;   // ignora blanco
        if (mx < 18) continue;                 // ignora negro puro
        const sat = mx - mn;                   // pondera píxeles con color
        const wgt = 1 + sat / 64;
        r += rr * wgt; g += gg * wgt; b += bb * wgt; n += wgt;
      }
      if (!n) return null;
      return `rgb(${Math.round(r / n)}, ${Math.round(g / n)}, ${Math.round(b / n)})`;
    } catch (_) { return null; }
  }
  function tintFromImage(fig, imgEl) {
    const apply = (col) => {
      if (!col) { imgEl.style.background = "#fff"; modalCard.style.removeProperty("--theme"); return; }
      imgEl.style.background = col;
      modalCard.style.setProperty("--theme", col);
    };
    if (domColorCache[fig.id] !== undefined) return apply(domColorCache[fig.id]);
    const compute = () => { const c = dominantColor(imgEl); domColorCache[fig.id] = c; apply(c); };
    if (imgEl.complete && imgEl.naturalWidth) compute();
    else imgEl.addEventListener("load", compute, { once: true });
  }
  function applyAutoColor(on) {
    autoColor = !!on;
    if (autoColorChk) autoColorChk.checked = autoColor;
    try { localStorage.setItem(AUTOCOLOR_KEY, autoColor ? "1" : "0"); } catch (_) {}
  }
  function applyCursor(on) {
    document.body.classList.toggle("brick-cursor", !!on);
    if (cursorChk) cursorChk.checked = !!on;
    try { localStorage.setItem(CURSOR_KEY, on ? "1" : "0"); } catch (_) {}
  }

  /* ================= v6: Estado vacío ilustrado ================= */
  function renderEmptyArt() {
    if (!emptyArt) return;
    let col = accent;
    if (activeCats.size === 1) col = catColor([...activeCats][0]);
    emptyArt.innerHTML = `
      <svg viewBox="0 0 120 120" role="img">
        <rect x="24" y="40" width="72" height="54" rx="8" fill="${col}" stroke="#0a0a0a" stroke-width="5"/>
        <circle cx="42" cy="34" r="11" fill="${col}" stroke="#0a0a0a" stroke-width="5"/>
        <circle cx="78" cy="34" r="11" fill="${col}" stroke="#0a0a0a" stroke-width="5"/>
        <circle cx="46" cy="64" r="6" fill="#0a0a0a"/><circle cx="74" cy="64" r="6" fill="#0a0a0a"/>
        <path d="M46 82 Q60 72 74 82" fill="none" stroke="#0a0a0a" stroke-width="5" stroke-linecap="round"/>
      </svg>`;
  }

  /* ================= v6: Parallax de piezas ================= */
  const pbricks = [];
  function buildParallax() {
    if (!parallax || reduceMotion) return;
    const cols = ["var(--accent)", "var(--accent-2)", "var(--accent-3)", "var(--accent-4)"];
    const defs = [[8, 12, 54], [82, 20, 40], [15, 70, 44], [70, 78, 60], [45, 30, 34], [90, 55, 46]];
    parallax.innerHTML = defs.map((d, i) =>
      `<div class="pbrick" style="left:${d[0]}vw;top:${d[1]}vh;width:${d[2]}px" data-rate="${0.1 + (i % 3) * 0.08}">
        <svg viewBox="0 0 48 40"><rect x="4" y="12" width="40" height="26" rx="3" fill="${cols[i % 4]}" stroke="#0a0a0a" stroke-width="3"/>
        <circle cx="16" cy="9" r="6" fill="${cols[i % 4]}" stroke="#0a0a0a" stroke-width="3"/><circle cx="32" cy="9" r="6" fill="${cols[i % 4]}" stroke="#0a0a0a" stroke-width="3"/></svg>
      </div>`).join("");
    parallax.querySelectorAll(".pbrick").forEach((el) => pbricks.push(el));
  }
  function updateParallax() {
    const y = window.scrollY;
    pbricks.forEach((el) => { const rate = +el.dataset.rate || 0.12; el.style.transform = `translateY(${-y * rate}px) rotate(${y * rate * 0.3}deg)`; });
  }

  /* ================= v6: Etiquetas ================= */
  function renderTagCloud() {
    if (!tagCloud) return;
    const tags = allTags();
    if (!tags.length) { tagCloud.hidden = true; return; }
    tagCloud.hidden = false;
    const label = `<span class="adv-label">${t("tags")}</span>`;
    tagCloud.innerHTML = label + tags.map((tg) =>
      `<button class="tag-chip" data-tag="${escapeAttr(tg)}" aria-pressed="${tagFilter.has(tg)}">#${escapeAttr(tg)}</button>`).join("");
  }
  function renderModalTags(fig) {
    if (!modalTags) return;
    const tags = tagsOf(fig.id);
    modalTags.innerHTML = tags.map((tg) =>
      `<span class="tag">#${escapeAttr(tg)} <button data-del="${escapeAttr(tg)}" aria-label="Quitar">${ic("close")}</button></span>`).join("");
  }
  function addTag(fig, raw) {
    const tg = raw.trim().replace(/^#/, "").slice(0, 20);
    if (!tg) return;
    const tags = tagsOf(fig.id);
    if (tags.map((x) => x.toLowerCase()).includes(tg.toLowerCase())) return;
    setMeta(fig.id, { tags: tags.concat(tg) });
    renderModalTags(fig); renderTagCloud(); checkAch();
  }
  function removeTag(fig, tg) {
    setMeta(fig.id, { tags: tagsOf(fig.id).filter((x) => x !== tg) });
    renderModalTags(fig); renderTagCloud(); render();
  }

  /* ================= v6: Comparar ================= */
  function addCompare(fig) {
    if (compareList.includes(fig.id)) return;
    if (compareList.length >= 2) { toast(t("tCompareFull")); return; }
    compareList.push(fig.id);
    renderCompareTray(); toast(t("tCompareAdd"));
    if (compareList.length === 2) openCompare();
  }
  function renderCompareTray() {
    if (!compareTray) return;
    compareTray.hidden = compareList.length === 0;
    compareTrayItems.innerHTML = compareList.map((id) => {
      const f = byId(id); if (!f) return "";
      return f.img ? `<img class="compare-thumb" src="${escapeAttr(f.img)}" alt="${escapeAttr(f.nombre)}" />`
                   : `<span class="compare-thumb" style="display:grid;place-items:center;background:${catColor(f.categoria)}">${ic(catIcon(f.categoria))}</span>`;
    }).join("");
    compareGo.disabled = compareList.length < 2;
  }
  function openCompare() {
    const figs = compareList.map(byId).filter(Boolean);
    if (figs.length < 2) return;
    compareGrid.innerHTML = figs.map((f) => `
      <div class="compare-col">
        <div class="cc-media">${mediaHTML(f)}</div>
        <div class="cc-body">
          <h3>${escapeAttr(f.nombre)}</h3>
          <dl>
            <dt>${t("specCat")}</dt><dd>${catEmoji(f.categoria)} ${escapeAttr(catLabel(f.categoria))}</dd>
            <dt>${t("rarity").replace(":", "")}</dt><dd>${rarityOf(f).label}</dd>
            <dt>${t("specFav")}</dt><dd>${isFav(f.id) ? t("siFav") : t("no")}</dd>
            <dt>${t("specQty")}</dt><dd>${qtyOf(f.id)}</dd>
            ${priceOf(f.id) ? `<dt>${t("specValue")}</dt><dd>${priceOf(f.id).toLocaleString(lang)}</dd>` : ""}
            ${tagsOf(f.id).length ? `<dt>${t("specTags")}</dt><dd>${escapeAttr(tagsOf(f.id).join(", "))}</dd>` : ""}
          </dl>
        </div>
      </div>`).join("");
    wireImages(compareGrid);
    compareModal.hidden = false; document.body.style.overflow = "hidden";
  }
  function clearCompare() { compareList = []; renderCompareTray(); }

  /* ================= v6: Logros ================= */
  const ACH = [
    ["firstFav", () => favSet.size >= 1],
    ["tenFav", () => favSet.size >= 10],
    ["catDone", () => CATEGORIAS.some((c) => c.id !== "todas" && catComplete(c.id))],
    ["wish1", () => ALL.some((f) => isWish(f.id))],
    ["dup1", () => ALL.some((f) => qtyOf(f.id) > 1)],
    ["note1", () => ALL.some((f) => notesOf(f.id))],
    ["custom1", () => customFigs.length >= 1],
    ["tag1", () => ALL.some((f) => tagsOf(f.id).length)],
    ["p25", () => ALL.length >= 25],
    ["p50", () => ALL.length >= 50],
    ["allCat", () => CATEGORIAS.filter((c) => c.id !== "todas").every((c) => ALL.some((f) => f.categoria === c.id && isFav(f.id)))],
    ["photo", () => customFigs.some((f) => /^data:/.test(f.img || ""))],
  ];
  function checkAch(silent) {
    ACH.forEach(([id, test]) => {
      if (!achSet.has(id) && test()) {
        achSet.add(id); saveAch();
        if (!silent) { toast(t("tAchUnlocked")); confetti(); }
      }
    });
  }
  const ACH_ICON = {
    firstFav: "star-fill", tenFav: "sparkles", catDone: "party", wish1: "heart-fill",
    dup1: "copies", note1: "note", custom1: "plus", tag1: "tag",
    p25: "box", p50: "trophy", allCat: "medal", photo: "camera",
  };
  function renderAchievements() {
    const dict = I18N[lang].achList || I18N.es.achList;
    achProgress.textContent = `${achSet.size} / ${ACH.length}`;
    achGrid.innerHTML = ACH.map(([id]) => {
      const row = dict[id] || [null, id, ""];
      const name = row[1], desc = row[2];
      const un = achSet.has(id);
      return `<div class="ach-badge ${un ? "unlocked" : "locked"}">
        <div class="ach-ico"><span class="ach-badge-ic">${ic(un ? (ACH_ICON[id] || "medal") : "lock")}</span></div>
        <div class="ach-name">${escapeAttr(name)}</div>
        <div class="ach-desc">${escapeAttr(desc)}</div>
      </div>`;
    }).join("");
  }
  function openAch() { renderAchievements(); achModal.hidden = false; document.body.style.overflow = "hidden"; achClose.focus(); }
  function closeAch() { achModal.hidden = true; document.body.style.overflow = ""; }

  /* ================= v6: Compartir colección por enlace ================= */
  function buildShareLink() {
    const payload = { c: customFigs, f: [...favSet], o: favOrder, m: metaMap, s: { skin, accent, goal } };
    let enc;
    try { enc = btoa(unescape(encodeURIComponent(JSON.stringify(payload)))); }
    catch (_) { enc = btoa(JSON.stringify(payload)); }
    return location.origin + location.pathname + "#share=" + enc;
  }
  async function shareCollection() {
    const url = buildShareLink();
    try { await navigator.clipboard.writeText(url); } catch (_) {}
    if (navigator.share) { try { await navigator.share({ title: "MisFiguritas", url }); } catch (_) {} }
    toast(t("tShareColl"));
  }
  function detectShareImport() {
    const m = (location.hash || "").match(/^#share=(.+)$/);
    if (!m) return false;
    let data;
    try { data = JSON.parse(decodeURIComponent(escape(atob(m[1])))); }
    catch (_) { try { data = JSON.parse(atob(m[1])); } catch (e) { return false; } }
    if (!data) return false;
    if (!confirm(t("cShareImport"))) { history.replaceState(null, "", location.pathname + location.search); return false; }
    customFigs = Array.isArray(data.c) ? data.c : [];
    favSet = new Set(Array.isArray(data.f) ? data.f : []);
    favOrder = Array.isArray(data.o) ? data.o : [...favSet];
    metaMap = (data.m && typeof data.m === "object") ? data.m : {};
    const s = data.s || {};
    if (s.skin) skin = s.skin;
    if (s.accent) accent = s.accent;
    if (s.goal) goal = parseInt(s.goal, 10) || goal;
    saveCustom(); saveFavs(); saveFavOrder(); saveMeta();
    try { localStorage.setItem(SKIN_KEY, skin); localStorage.setItem(ACCENT_KEY, accent); localStorage.setItem(GOAL_KEY, String(goal)); } catch (_) {}
    history.replaceState(null, "", location.pathname + location.search);
    return true;
  }
  function handleLaunchParams() {
    const p = new URLSearchParams(location.search);
    const act = p.get("action"), view = p.get("view");
    const shText = p.get("shtext") || p.get("shtitle") || p.get("shurl");
    if (act === "add" || shText) {
      openAdd(null);
      if (shText) {
        const url = (p.get("shurl") || "").match(/https?:\/\/\S+/);
        if (url) $("fImg").value = url[0];
        const nm = p.get("shtitle"); if (nm) $("fNombre").value = nm.slice(0, 40);
        const ds = p.get("shtext"); if (ds) $("fDesc").value = ds.slice(0, 200);
      }
    } else if (act === "random") { randomBtn.click(); }
    else if (view === "favs") { favOnly = true; favFilter.setAttribute("aria-pressed", "true"); render(); }
    if (act || view || shText) history.replaceState(null, "", location.pathname);
  }

  /* ================= v6: eventos ================= */
  // Búsqueda por voz
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR && searchMic) {
    searchMic.hidden = false;
    let rec = null, listening = false;
    searchMic.addEventListener("click", () => {
      if (!rec) {
        rec = new SR();
        rec.continuous = false; rec.interimResults = false;
        rec.onresult = (e) => { query = e.results[0][0].transcript; searchInput.value = query; searchClear.hidden = !query; render(); };
        rec.onend = () => { listening = false; searchMic.classList.remove("listening"); };
        rec.onerror = () => { listening = false; searchMic.classList.remove("listening"); };
      }
      rec.lang = lang === "es" ? "es-ES" : "en-US";
      if (listening) { rec.stop(); return; }
      try { rec.start(); listening = true; searchMic.classList.add("listening"); } catch (_) {}
    });
  }

  // Precio / valor
  modalPrice.addEventListener("input", () => {
    const fig = curFig(); if (!fig) return;
    setMeta(fig.id, { price: Math.max(0, +modalPrice.value || 0) });
    if (!statsPanel.hidden) renderStats();
  });

  // Etiquetas
  tagInput.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const fig = curFig(); if (!fig) return;
    addTag(fig, tagInput.value); tagInput.value = "";
  });
  modalTags.addEventListener("click", (e) => {
    const del = e.target.closest("[data-del]"); if (!del) return;
    const fig = curFig(); if (fig) removeTag(fig, del.dataset.del);
  });

  // Comparar
  modalCompare.addEventListener("click", () => { const f = curFig(); if (f) addCompare(f); });
  compareGo.addEventListener("click", openCompare);
  compareClear.addEventListener("click", clearCompare);
  compareClose.addEventListener("click", () => { compareModal.hidden = true; document.body.style.overflow = ""; });
  compareModal.addEventListener("click", (e) => { if (e.target === compareModal) { compareModal.hidden = true; document.body.style.overflow = ""; } });

  // Logros
  achBtn.addEventListener("click", openAch);
  achClose.addEventListener("click", closeAch);
  achModal.addEventListener("click", (e) => { if (e.target === achModal) closeAch(); });

  // Ajustes v6
  skinPicker.addEventListener("click", (e) => { const b = e.target.closest(".skin-btn"); if (b) applySkin(b.dataset.skin); });
  autoColorChk.addEventListener("change", () => applyAutoColor(autoColorChk.checked));
  cursorChk.addEventListener("change", () => applyCursor(cursorChk.checked));
  shareCollBtn.addEventListener("click", shareCollection);

  /* ================= v7: Modo presentación (slideshow) ================= */
  function slideList() { return (currentList && currentList.length) ? currentList : ALL; }
  function showSlide(i) {
    const list = slideList(); if (!list.length) return;
    slideIdx = (i % list.length + list.length) % list.length;
    const f = list[slideIdx];
    const sm = $("slideMedia");
    sm.innerHTML = mediaHTML(f); wireImages(sm);
    $("slideName").textContent = f.nombre;
    const sc = $("slideCat");
    sc.innerHTML = `${catEmoji(f.categoria)} ${escapeAttr(catLabel(f.categoria))}`;
    sc.style.background = catColor(f.categoria);
    $("slideDesc").textContent = f.desc || "";
    $("slideCount").textContent = `${slideIdx + 1} / ${list.length}`;
    $("slideshow").style.setProperty("--theme", catColor(f.categoria));
  }
  function scheduleSlide() { clearTimeout(slideTimer); slideTimer = setTimeout(() => { if (!slidePaused) showSlide(slideIdx + 1); scheduleSlide(); }, 3800); }
  function setSlidePause(p) {
    slidePaused = p;
    const b = $("slidePause");
    if (b) { b.innerHTML = ic(p ? "play" : "pause"); b.setAttribute("aria-label", p ? "Reanudar" : "Pausar"); }
  }
  function startSlideshow() {
    if (!slideList().length) return;
    slideIdx = 0; showSlide(0); setSlidePause(false);
    $("slideshow").hidden = false; document.body.style.overflow = "hidden";
    scheduleSlide();
    try { const el = $("slideshow"); if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); } catch (_) {}
  }
  function stopSlideshow() {
    clearTimeout(slideTimer); slideTimer = null;
    $("slideshow").hidden = true; document.body.style.overflow = "";
    try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (_) {}
  }
  if ($("slideshowBtn")) $("slideshowBtn").addEventListener("click", startSlideshow);
  if ($("slidePrev")) $("slidePrev").addEventListener("click", () => { showSlide(slideIdx - 1); scheduleSlide(); });
  if ($("slideNext")) $("slideNext").addEventListener("click", () => { showSlide(slideIdx + 1); scheduleSlide(); });
  if ($("slidePause")) $("slidePause").addEventListener("click", () => setSlidePause(!slidePaused));
  if ($("slideClose")) $("slideClose").addEventListener("click", stopSlideshow);

  /* ================= v7: Póster / collage ================= */
  async function exportPoster() {
    const list = slideList().slice();
    if (!list.length) { toast(t("empty")); return; }
    toast(t("tPosterWait"));
    const n = list.length;
    const cols = n <= 4 ? 2 : n <= 9 ? 3 : n <= 16 ? 4 : n <= 36 ? 6 : 7;
    const rows = Math.ceil(n / cols);
    const cell = 260, gap = 18, pad = 60, headH = 160;
    const W = pad * 2 + cols * cell + (cols - 1) * gap;
    const H = pad + headH + rows * cell + (rows - 1) * gap + pad;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#ffde59"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#0a0a0a"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.font = "900 78px 'Archivo Black', system-ui, sans-serif"; ctx.fillText("MIS FIGURITAS", pad, pad + 74);
    ctx.font = "700 36px 'Space Grotesk', system-ui, sans-serif"; ctx.fillText(`${n} ${unit(n)}`, pad, pad + 122);
    for (let i = 0; i < n; i++) {
      const f = list[i], r = Math.floor(i / cols), c = i % cols;
      const x = pad + c * (cell + gap), y = pad + headH + r * (cell + gap);
      ctx.fillStyle = catColor(f.categoria); roundRect(ctx, x, y, cell, cell, 22); ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = "#0a0a0a"; ctx.stroke();
      if (f.img) {
        try {
          const im = await loadImg(f.img);
          const inner = cell - 24, ar = im.width / im.height;
          let dw = inner, dh = inner;
          if (ar > 1) dh = inner / ar; else dw = inner * ar;
          ctx.save(); roundRect(ctx, x + 12, y + 12, inner, inner, 14); ctx.clip();
          ctx.drawImage(im, x + 12 + (inner - dw) / 2, y + 12 + (inner - dh) / 2, dw, dh); ctx.restore();
        } catch (_) {}
      } else {
        ctx.fillStyle = "#0a0a0a"; ctx.textAlign = "center";
        ctx.font = "900 92px 'Archivo Black', system-ui, sans-serif";
        ctx.fillText((f.nombre || "?").slice(0, 1).toUpperCase(), x + cell / 2, y + cell / 2 + 30);
        ctx.textAlign = "left";
      }
    }
    cv.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "misfiguritas-poster.png";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast(t("tPoster"));
    }, "image/png");
  }
  if ($("posterBtn")) $("posterBtn").addEventListener("click", exportPoster);

  /* ================= v7: Repes para cambiar ================= */
  function tradeItems() { return ALL.filter((f) => qtyOf(f.id) > 1).map((f) => ({ f, spare: qtyOf(f.id) - 1 })); }
  function renderTrade() {
    const items = tradeItems();
    const totalSpare = items.reduce((s, x) => s + x.spare, 0);
    $("tradeProgress").textContent = items.length
      ? (lang === "es" ? `${items.length} figuras · ${totalSpare} para cambiar` : `${items.length} figures · ${totalSpare} to trade`)
      : t("tradeEmpty");
    $("tradeGrid").innerHTML = items.map(({ f, spare }) =>
      `<button class="trade-row" data-id="${escapeAttr(f.id)}">
        <span class="trade-thumb" style="background:${catColor(f.categoria)}">${f.img ? `<img src="${escapeAttr(f.img)}" alt="" loading="lazy">` : ic(catIcon(f.categoria))}</span>
        <span class="trade-name">${escapeAttr(f.nombre)}</span>
        <span class="trade-spare">×${spare}</span>
      </button>`).join("");
    $("tradeCopy").hidden = items.length === 0;
  }
  function openTrade() { renderTrade(); $("tradeModal").hidden = false; document.body.style.overflow = "hidden"; $("tradeClose").focus(); }
  function closeTrade() { $("tradeModal").hidden = true; document.body.style.overflow = ""; }
  async function copyTrade() {
    const items = tradeItems(); if (!items.length) return;
    const text = (lang === "es" ? "Repes para cambiar:\n" : "Spares to trade:\n") +
      items.map(({ f, spare }) => `- ${f.nombre} x${spare}`).join("\n");
    try { await navigator.clipboard.writeText(text); toast(t("tTradeCopy")); } catch (_) {}
  }
  if ($("tradeBtn")) $("tradeBtn").addEventListener("click", openTrade);
  if ($("tradeClose")) $("tradeClose").addEventListener("click", closeTrade);
  if ($("tradeModal")) $("tradeModal").addEventListener("click", (e) => {
    if (e.target === $("tradeModal")) return closeTrade();
    const row = e.target.closest(".trade-row");
    if (row) { closeTrade(); const f = byId(row.dataset.id); if (f) openModal(f); }
  });
  if ($("tradeCopy")) $("tradeCopy").addEventListener("click", copyTrade);

  /* ================= v7: Línea de tiempo ================= */
  function renderTimeline() {
    const dated = ALL.filter((f) => f.added).sort((a, b) => b.added - a.added);
    const body = $("timelineBody");
    if (!dated.length) { body.innerHTML = `<p class="set-desc">${escapeAttr(t("timelineEmpty"))}</p>`; return; }
    const groups = {};
    dated.forEach((f) => {
      const key = new Date(f.added).toLocaleDateString(lang, { year: "numeric", month: "long" });
      (groups[key] = groups[key] || []).push(f);
    });
    body.innerHTML = Object.entries(groups).map(([k, figs]) => `
      <div class="tl-group">
        <h4 class="tl-month">${escapeAttr(k)}</h4>
        ${figs.map((f) => `<button class="tl-item" data-id="${escapeAttr(f.id)}">
          <span class="tl-dot" style="background:${catColor(f.categoria)}"></span>
          <span class="tl-thumb">${f.img ? `<img src="${escapeAttr(f.img)}" alt="" loading="lazy">` : ic(catIcon(f.categoria))}</span>
          <span class="tl-name">${escapeAttr(f.nombre)}</span>
          <span class="tl-date">${new Date(f.added).toLocaleDateString(lang, { day: "numeric", month: "short" })}</span>
        </button>`).join("")}
      </div>`).join("");
  }
  function openTimeline() { renderTimeline(); $("timelineModal").hidden = false; document.body.style.overflow = "hidden"; $("timelineClose").focus(); }
  function closeTimeline() { $("timelineModal").hidden = true; document.body.style.overflow = ""; }
  if ($("timelineBtn")) $("timelineBtn").addEventListener("click", openTimeline);
  if ($("timelineClose")) $("timelineClose").addEventListener("click", closeTimeline);
  if ($("timelineModal")) $("timelineModal").addEventListener("click", (e) => {
    if (e.target === $("timelineModal")) return closeTimeline();
    const it = e.target.closest(".tl-item");
    if (it) { closeTimeline(); const f = byId(it.dataset.id); if (f) openModal(f); }
  });

  /* ================= v7: Accesibilidad ================= */
  const CONTRAST_KEY = "fig-contrast", FONT_KEY = "fig-fontsize";
  let highContrast = false, fontSize = "normal";
  try { highContrast = localStorage.getItem(CONTRAST_KEY) === "1"; } catch (_) {}
  try { fontSize = localStorage.getItem(FONT_KEY) || "normal"; } catch (_) {}
  function applyContrast(on) {
    highContrast = !!on;
    if (highContrast) document.documentElement.setAttribute("data-contrast", "high");
    else document.documentElement.removeAttribute("data-contrast");
    const chk = $("contrastChk"); if (chk) chk.checked = highContrast;
    try { localStorage.setItem(CONTRAST_KEY, highContrast ? "1" : "0"); } catch (_) {}
  }
  const FONT_SIZES = ["small", "normal", "large", "xl"];
  function applyFontSize(sz) {
    fontSize = FONT_SIZES.includes(sz) ? sz : "normal";
    document.documentElement.setAttribute("data-fontsize", fontSize);
    try { localStorage.setItem(FONT_KEY, fontSize); } catch (_) {}
    const box = $("fontSizeBtns");
    if (box) box.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.size === fontSize)));
  }
  if ($("contrastChk")) $("contrastChk").addEventListener("change", (e) => applyContrast(e.target.checked));
  if ($("fontSizeBtns")) $("fontSizeBtns").addEventListener("click", (e) => { const b = e.target.closest("button[data-size]"); if (b) applyFontSize(b.dataset.size); });

  /* ================= v7: QR del enlace ================= */
  function openQR() {
    const cv = $("qrCanvas");
    let link = buildShareLink(), note = "";
    let ok = (typeof window.qrToCanvas === "function") && window.qrToCanvas(link, cv, 7);
    if (!ok) { link = location.origin + location.pathname; ok = (typeof window.qrToCanvas === "function") && window.qrToCanvas(link, cv, 7); note = t("qrTooLong"); }
    $("qrNote").textContent = ok ? note : t("qrError");
    $("qrLink").textContent = link.length > 64 ? link.slice(0, 62) + "…" : link;
    $("qrModal").hidden = false; document.body.style.overflow = "hidden"; $("qrClose").focus();
  }
  function closeQR() { $("qrModal").hidden = true; document.body.style.overflow = ""; }
  if ($("qrBtn")) $("qrBtn").addEventListener("click", openQR);
  if ($("qrClose")) $("qrClose").addEventListener("click", closeQR);
  if ($("qrModal")) $("qrModal").addEventListener("click", (e) => { if (e.target === $("qrModal")) closeQR(); });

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

  // v6: temas, extras, parallax, importación por enlace
  detectShareImport();           // puede reemplazar datos antes de pintar
  applySkin(skin);
  applyAutoColor(autoColor);
  applyCursor(brickCursor);
  applyContrast(highContrast);
  applyFontSize(fontSize);
  buildSkinPicker();
  buildParallax();
  checkAch(true);                // sella los logros ya cumplidos sin avisar

  $("year").textContent = new Date().getFullYear();
  fillCategorySelect();
  renderFilters();
  renderOrigins();
  buildColorChips();
  updateCollectionStats(true);
  renderHero(dayFeatured());
  render();
  renderCompareTray();
  updateScrollBar();
  updateParallax();

  handleLaunchParams();          // atajos PWA + share target

  const hashId = decodeURIComponent((location.hash || "").replace(/^#/, ""));
  if (hashId && !/^share=/.test(hashId)) { const f = byId(hashId); if (f) openModal(f); }

  /* ================= Superficie de pruebas (solo lectura) ================= */
  // Expone utilidades puras para el runner de pruebas del navegador (tests/).
  // No muta estado; decodeShareLink refleja detectShareImport sin efectos.
  window.__fig = {
    norm,
    parseQuery,
    matchOps,
    colorBucket,
    hexToRgb,
    buildShareLink,
    COLOR_BUCKETS,
    byId,
    get ALL() { return ALL; },
    CATEGORIAS,
    FIGURITAS,
    decodeShareLink: function (link) {
      const m = String(link || "").match(/#share=(.+)$/);
      if (!m) return null;
      try { return JSON.parse(decodeURIComponent(escape(atob(m[1])))); }
      catch (_) { try { return JSON.parse(atob(m[1])); } catch (e) { return null; } }
    }
  };
})();
