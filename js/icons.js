/* ============================================================
   SISTEMA DE ICONOS SVG — Mis Figuritas
   Reemplaza todos los emojis por iconos vectoriales.
   - ICON[name] = contenido interno del <symbol> (24x24)
   - Se inyecta un sprite oculto y se expone ic(name, cls)
   - Las categorías usan iconos cat-<id>
   ============================================================ */
(function () {
  "use strict";

  // Cada entrada es el contenido interno de un <symbol viewBox="0 0 24 24">.
  // Por defecto: trazo currentColor, sin relleno (ver atributos del symbol).
  const ICON = {
    /* ---------- Chrome / UI ---------- */
    search: '<circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0"/><line x1="12" y1="17" x2="12" y2="21"/><line x1="9" y1="21" x2="15" y2="21"/>',
    close: '<line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    "arrow-right": '<line x1="4" y1="12" x2="19" y2="12"/><path d="M13 6l6 6-6 6"/>',
    "arrow-left": '<line x1="20" y1="12" x2="5" y2="12"/><path d="M11 6l-6 6 6 6"/>',
    "arrow-up": '<line x1="12" y1="20" x2="12" y2="5"/><path d="M6 11l6-6 6 6"/>',
    "arrow-down": '<line x1="12" y1="4" x2="12" y2="19"/><path d="M6 13l6 6 6-6"/>',
    "caret-down": '<path d="M5 9l7 7 7-7"/>',
    download: '<path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/><line x1="12" y1="3" x2="12" y2="15"/><path d="M7 10l5 5 5-5"/>',
    upload: '<path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/><line x1="12" y1="16" x2="12" y2="4"/><path d="M7 9l5-5 5 5"/>',
    check: '<path d="M4 12l5 5 11-11"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 13a7.9 7.9 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-1.7-1l-.4-2.6h-4l-.4 2.6a7.6 7.6 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.6a7.9 7.9 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7.6 7.6 0 0 0 1.7-1l2.4 1 2-3.4z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M4.5 7.5h15M4.5 16.5h15"/>',
    trash: '<line x1="4" y1="7" x2="20" y2="7"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.8" fill="currentColor" stroke="none"/><path d="M3 17l5-5 4 4 3-3 6 6"/>',
    pencil: '<path d="M14 4l6 6"/><path d="M4 20l1-4L16 5l3 3L8 19l-4 1z"/>',
    tag: '<path d="M4 4h7l9 9-7 7-9-9z"/><circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none"/>',
    note: '<rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="13" y2="16"/>',
    copies: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    box: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5"/><line x1="12" y1="12" x2="12" y2="21"/>',
    save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3"/><rect x="8" y="13" width="8" height="5"/>',
    link: '<path d="M9 15l6-6"/><path d="M10.5 7l1-1a4 4 0 0 1 5.6 5.6l-1 1"/><path d="M13.5 17l-1 1a4 4 0 0 1-5.6-5.6l1-1"/>',
    scales: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="8" y1="19" x2="16" y2="19"/><line x1="6" y1="6" x2="18" y2="6"/><path d="M6 6l-2.2 5.5h4.4z" fill="currentColor" stroke="none"/><path d="M18 6l-2.2 5.5h4.4z" fill="currentColor" stroke="none"/>',
    sliders: '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="9" cy="7" r="2.2" fill="var(--surface,#fff)"/><circle cx="15" cy="12" r="2.2" fill="var(--surface,#fff)"/><circle cx="8" cy="17" r="2.2" fill="var(--surface,#fff)"/>',
    density: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor" stroke="none"/>',
    shuffle: '<path d="M3 7h4l10 10h4"/><path d="M17 3l4 4-4 4"/><path d="M3 17h4l3-3"/><path d="M17 21l4-4-4-4"/>',
    printer: '<path d="M6 9V4h12v5"/><rect x="4" y="9" width="16" height="7" rx="1.5"/><rect x="7" y="14" width="10" height="6" rx="1"/><line x1="16" y1="12" x2="17" y2="12"/>',
    "star-fill": '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 17.3 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z" fill="currentColor" stroke="none"/>',
    "star-line": '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 17.3 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>',
    "heart-fill": '<path d="M12 20S4 14.5 4 9.3A3.8 3.8 0 0 1 12 6a3.8 3.8 0 0 1 8 3.3C20 14.5 12 20 12 20z" fill="currentColor" stroke="none"/>',
    "heart-line": '<path d="M12 20S4 14.5 4 9.3A3.8 3.8 0 0 1 12 6a3.8 3.8 0 0 1 8 3.3C20 14.5 12 20 12 20z"/>',
    medal: '<path d="M9 3l3 6 3-6"/><circle cx="12" cy="15" r="5.2"/><path d="M12 12.6l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z" fill="currentColor" stroke="none"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4z"/><path d="M8 6H5.5a2.5 2.5 0 0 0 2.8 3"/><path d="M16 6h2.5a2.5 2.5 0 0 1-2.8 3"/><line x1="12" y1="13" x2="12" y2="16"/><path d="M9 20h6"/><path d="M10 16h4l0.5 2h-5z" fill="currentColor" stroke="none"/>',
    party: '<path d="M4 20l5-13 8 8z"/><line x1="15" y1="4" x2="15" y2="6"/><line x1="19" y1="8" x2="21" y2="8"/><line x1="17.5" y1="5.5" x2="19" y2="4"/><circle cx="12" cy="13" r="0.8" fill="currentColor" stroke="none"/><circle cx="9" cy="16" r="0.8" fill="currentColor" stroke="none"/>',
    chart: '<line x1="4" y1="20" x2="20" y2="20"/><rect x="6" y="11" width="3" height="9" fill="currentColor" stroke="none"/><rect x="11" y="6" width="3" height="14" fill="currentColor" stroke="none"/><rect x="16" y="14" width="3" height="6" fill="currentColor" stroke="none"/>',
    sparkles: '<path d="M12 4l1.4 4.1L17.5 9.5l-4.1 1.4L12 15l-1.4-4.1L6.5 9.5l4.1-1.4z" fill="currentColor" stroke="none"/><path d="M18 14l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z" fill="currentColor" stroke="none"/>',
    dollar: '<line x1="12" y1="3" x2="12" y2="21"/><path d="M16 7.5C15 6 13.5 5.3 12 5.3c-2 0-3.7 1.1-3.7 2.9 0 1.8 1.7 2.4 3.7 3s3.7 1.2 3.7 3-1.7 2.9-3.7 2.9c-1.5 0-3-.7-4-2.2"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    theatre: '<path d="M4 5h7v4a3.5 3.5 0 0 1-7 0z"/><circle cx="6.3" cy="6.6" r="0.7" fill="currentColor" stroke="none"/><circle cx="8.7" cy="6.6" r="0.7" fill="currentColor" stroke="none"/><path d="M13 9h7v4a3.5 3.5 0 0 1-7 0z"/><circle cx="15.3" cy="10.6" r="0.7" fill="currentColor" stroke="none"/><circle cx="17.7" cy="10.6" r="0.7" fill="currentColor" stroke="none"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2s-.6-1.4-.6-2.4.9-1.6 2.1-1.6H17a3.5 3.5 0 0 0 3.5-3.5C20.5 6.9 16.6 3 12 3z"/><circle cx="8" cy="10" r="1.1" fill="currentColor" stroke="none"/><circle cx="12" cy="7.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="16" cy="10" r="1.1" fill="currentColor" stroke="none"/>',
    phone: '<rect x="6" y="3" width="12" height="18" rx="2.5"/><line x1="10" y1="18" x2="14" y2="18"/>',
    warning: '<path d="M12 4l9 16H3z"/><line x1="12" y1="10" x2="12" y2="14.5"/><circle cx="12" cy="17.5" r="0.9" fill="currentColor" stroke="none"/>',
    reset: '<path d="M19 12a7 7 0 1 1-2-4.9"/><path d="M17 3v4.2h-4"/>',
    keyboard: '<rect x="3" y="6" width="18" height="12" rx="2"/><line x1="7" y1="10" x2="7" y2="10"/><line x1="11" y1="10" x2="11" y2="10"/><line x1="15" y1="10" x2="15" y2="10"/><line x1="8" y1="14" x2="16" y2="14"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.3 9a2.7 2.7 0 1 1 3.7 2.5c-1 .5-1.5 1-1.5 2"/><circle cx="11.5" cy="16.5" r="0.9" fill="currentColor" stroke="none"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    fire: '<path d="M12 3c2.5 3 .8 5 2.8 7S16 16 12 20c-4-1-6.5-4-6.5-7.3 0-2 1-3.2 2.2-4.2.4 1.2 1.3 1.7 2 1.2.6-1.8-.8-3.2.3-6.7z"/>',
    gem: '<path d="M6 4h12l3 5-9 11L3 9z"/><line x1="3" y1="9" x2="21" y2="9"/><path d="M9 4l-2.5 5L12 20"/><path d="M15 4l2.5 5L12 20"/>',
    crown: '<path d="M4 18l-1-9 5 4 4-7 4 7 5-4-1 9z"/><line x1="4" y1="18" x2="20" y2="18"/>',
    megaphone: '<path d="M4 10v4l11 4V6z"/><path d="M15 8a4 4 0 0 1 0 8"/><path d="M5 14l1 5h3l-.8-4"/>',
    camera: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8 7l1.5-2.5h5L16 7"/><circle cx="12" cy="13.5" r="3.5"/>',
    brick: '<rect x="3" y="7" width="18" height="12" rx="1.5"/><circle cx="8" cy="6" r="1.8"/><circle cx="16" cy="6" r="1.8"/><line x1="12" y1="7" x2="12" y2="19"/>',
    puzzle: '<path d="M10 3a2 2 0 0 1 4 0c0 .8.3 1 1 1h2a1 1 0 0 1 1 1v2c0 .7.2 1 1 1a2 2 0 0 1 0 4c-.8 0-1 .3-1 1v2a1 1 0 0 1-1 1h-2c-.7 0-1 .2-1 1a2 2 0 0 1-4 0c0-.8-.3-1-1-1H6a1 1 0 0 1-1-1v-2c0-.7-.2-1-1-1a2 2 0 0 1 0-4c.8 0 1-.3 1-1V5a1 1 0 0 1 1-1h2c.8 0 1-.2 1-1z"/>',
    more: '<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
    drawers: '<rect x="4" y="4" width="16" height="16" rx="2"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="10" y1="8" x2="14" y2="8"/><line x1="10" y1="16" x2="14" y2="16"/>',
    play: '<path d="M7 5l12 7-12 7z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="7" y="5" width="3.6" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="13.4" y="5" width="3.6" height="14" rx="1" fill="currentColor" stroke="none"/>',
    screen: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v3"/><path d="M8 21h8"/><path d="M10.5 7.5l4 2.5-4 2.5z" fill="currentColor" stroke="none"/>',
    poster: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.6" fill="currentColor" stroke="none"/><circle cx="16" cy="9" r="1.6" fill="currentColor" stroke="none"/><circle cx="8" cy="15" r="1.6" fill="currentColor" stroke="none"/><circle cx="16" cy="15" r="1.6" fill="currentColor" stroke="none"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="5.6" y="5.6" width="1.8" height="1.8" fill="currentColor" stroke="none"/><rect x="16.6" y="5.6" width="1.8" height="1.8" fill="currentColor" stroke="none"/><rect x="5.6" y="16.6" width="1.8" height="1.8" fill="currentColor" stroke="none"/><rect x="14" y="14" width="3" height="3" fill="currentColor" stroke="none"/><rect x="19" y="14" width="2" height="2" fill="currentColor" stroke="none"/><rect x="14" y="19" width="2" height="2" fill="currentColor" stroke="none"/><rect x="18.5" y="18.5" width="2.5" height="2.5" fill="currentColor" stroke="none"/>',
    swap: '<path d="M7 7h11"/><path d="M15 4l3 3-3 3"/><path d="M17 17H6"/><path d="M9 14l-3 3 3 3"/>',
    contrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/>',
    textsize: '<path d="M3 18l5-12 5 12"/><path d="M4.7 14h6.6"/><path d="M14.5 18l3.25-7.5L21 18"/><path d="M15.6 15.3h4.3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5l3.5 2"/>',
    droplet: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',

    /* ---------- Categorías ---------- */
    "cat-todas": '<rect x="4" y="8" width="16" height="10" rx="1.5"/><circle cx="8.5" cy="6.5" r="1.6"/><circle cx="15.5" cy="6.5" r="1.6"/><line x1="12" y1="8" x2="12" y2="18"/>',
    "cat-minecraft": '<path d="M3 9c3.5-4 9.5-4 18 .5"/><path d="M3 9c3-1.5 6-1 8.5 1"/><line x1="11" y1="10.5" x2="7.5" y2="20"/>',
    "cat-fnaf": '<circle cx="7" cy="6" r="2.4"/><circle cx="17" cy="6" r="2.4"/><circle cx="12" cy="13" r="7"/><circle cx="12" cy="15" r="2.6"/><circle cx="9.5" cy="11.5" r="0.9" fill="currentColor" stroke="none"/><circle cx="14.5" cy="11.5" r="0.9" fill="currentColor" stroke="none"/>',
    "cat-militar": '<path d="M4 14a8 8 0 0 1 16 0z"/><line x1="3" y1="14" x2="22" y2="14"/>',
    "cat-marvel": '<path d="M12 3l7 2.2v5.6c0 5-3 8-7 10.2-4-2.2-7-5.2-7-10.2V5.2z"/><path d="M12 8l1 2.2 2.4.2-1.8 1.6.6 2.4L12 13.9 9.8 14.4l.6-2.4-1.8-1.6 2.4-.2z" fill="currentColor" stroke="none"/>',
    "cat-promos": '<rect x="4" y="9" width="16" height="11" rx="1.5"/><line x1="4" y1="13" x2="20" y2="13"/><line x1="12" y1="9" x2="12" y2="20"/><path d="M12 9C10 4.5 6.5 6 6.5 8S10 10 12 9c2 1 5.5-.5 5.5-1S14 4.5 12 9z"/>',
    "cat-esqueletos": '<path d="M12 3a8 8 0 0 0-8 8c0 2.6 1.6 3.8 2 5.4h12c.4-1.6 2-2.8 2-5.4a8 8 0 0 0-8-8z"/><circle cx="9" cy="11" r="1.8" fill="currentColor" stroke="none"/><circle cx="15" cy="11" r="1.8" fill="currentColor" stroke="none"/><path d="M12 13.5l-1 2h2z" fill="currentColor" stroke="none"/><line x1="9" y1="19" x2="9" y2="21"/><line x1="12" y1="19" x2="12" y2="21.5"/><line x1="15" y1="19" x2="15" y2="21"/>',
    "cat-looney": '<ellipse cx="9" cy="6" rx="1.8" ry="4"/><ellipse cx="15" cy="6" rx="1.8" ry="4"/><circle cx="12" cy="15" r="5.5"/><circle cx="10.3" cy="14" r="0.8" fill="currentColor" stroke="none"/><circle cx="13.7" cy="14" r="0.8" fill="currentColor" stroke="none"/>',
    "cat-animales": '<ellipse cx="12" cy="15" rx="4" ry="3.2"/><circle cx="6.5" cy="11" r="1.8"/><circle cx="10" cy="7.5" r="1.8"/><circle cx="14" cy="7.5" r="1.8"/><circle cx="17.5" cy="11" r="1.8"/>',
    "cat-city": '<path d="M3 14l2-5.5h14L21 14v4H3z"/><path d="M6 8.5L7 5h10l1 3.5"/><circle cx="7.5" cy="18" r="1.8"/><circle cx="16.5" cy="18" r="1.8"/>',
    "cat-starwars": '<path d="M12 3c3 2.2 4.2 6 4.2 9.3L14 16h-4l-2.2-3.7C7.8 9 9 5.2 12 3z"/><circle cx="12" cy="9" r="1.6"/><path d="M10 16l-2.5 3M14 16l2.5 3"/>',
    "cat-dc": '<path d="M3 9c3-1 3.8 1.2 4.8 1.2S9 7.5 12 7.5s3.2 2.7 4.2 2.7S17.8 8 21 9c-2.2 1.8-3.2 3-4.2 6-2-2.2-2.8-2.3-4.8-2.3s-2.8.1-4.8 2.3C6.2 12 5.2 10.8 3 9z"/>',
    "cat-dragonball": '<circle cx="12" cy="12" r="8.5"/><path d="M12 8.5l.9 1.9 2 .2-1.5 1.4.4 2-1.8-1-1.8 1 .4-2L9 10.6l2-.2z" fill="currentColor" stroke="none"/>',
    "cat-harry": '<line x1="4.5" y1="19.5" x2="16" y2="8"/><path d="M18 6l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9z" fill="currentColor" stroke="none"/>',
    "cat-ninjago": '<path d="M5 10a7 7 0 0 1 14 0v1.5H5z"/><path d="M5 11.5h14V13a7 7 0 0 1-14 0z"/><line x1="8" y1="12.2" x2="11" y2="12.2"/><line x1="13" y1="12.2" x2="16" y2="12.2"/>',
    "cat-pokemon": '<path d="M13 3L5 13h5l-1 8 9-12h-5z" fill="currentColor" stroke="none"/>',
    "cat-bighero6": '<circle cx="12" cy="9" r="6"/><path d="M12 15v3"/><path d="M10.5 20l1.5-2 1.5 2z" fill="currentColor" stroke="none"/>',
  };

  const ns = "http://www.w3.org/2000/svg";

  function buildSprite() {
    let s = '<svg id="icon-sprite" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden">';
    for (const name in ICON) {
      if (!ICON[name]) continue;
      s += '<symbol id="i-' + name + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICON[name] + '</symbol>';
    }
    s += '</svg>';
    return s;
  }

  function inject() {
    if (document.getElementById("icon-sprite")) return;
    const wrap = document.createElement("div");
    wrap.innerHTML = buildSprite();
    document.body.insertBefore(wrap.firstChild, document.body.firstChild);
  }
  if (document.body) inject();
  else document.addEventListener("DOMContentLoaded", inject);

  // Helper: devuelve markup <svg> con <use>.
  window.ic = function (name, cls) {
    const extra = cls ? " " + cls : "";
    const id = ICON[name] != null ? name : "box";
    return '<svg class="ic' + extra + '" aria-hidden="true" focusable="false"><use href="#i-' + id + '"/></svg>';
  };
  // Nombre de icono para una categoría id.
  window.catIcon = function (id) {
    return ICON["cat-" + id] != null ? "cat-" + id : "box";
  };
  window.ICON_NAMES = ICON;
})();
