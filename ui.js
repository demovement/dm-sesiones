/* DE MOVEMENT book · interfaz
   - Barra de pestañas con iconos (abajo en el móvil, como en iOS).
   - Menú lateral en ordenador (.lado), plegable.
   - Menú de cuenta: usuario, por grupos (Trabajo, Equipo, Ayuda, Este dispositivo).
   - Logo más grande.
   - Iconos de línea en lugar de emojis.
   - Oculta los botones que dependen de Claude (no existen fuera de claude.ai).
   - Copias de seguridad desde Equipo y Guía actualizada. */
(function () {
  "use strict";

  /* ---------- iconos (trazo, estilo SF Symbols / Lucide) ---------- */
  const P = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    today: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    relevo: '<circle cx="8" cy="7" r="4"/><path d="M1.5 21v-2a5 5 0 0 1 5-5h3"/><path d="M13 14.5h9.5l-3-3"/><path d="M22.5 19H13l3 3"/>',
    swap: '<path d="M16 3h5v5"/><path d="M21 3 14 10"/><path d="M8 21H3v-5"/><path d="m3 21 7-7"/>',
    clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    cake: '<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3M12 8v3M17 8v3"/><path d="M7 4h.01M12 4h.01M17 4h.01"/>',
    party: '<path d="M5.8 11.3 2 22l10.7-3.79"/><path d="M4 3h.01M22 8h.01M15 2h.01M22 20h.01"/><path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10"/><path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    send: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    note: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
    figura: '<circle cx="9" cy="4" r="2"/><path d="M9 9v6l5 1 5 5M9 15H5v6"/>',
    dumbbell: '<path d="m6.5 6.5 11 11"/><path d="m21 21-1-1M3 3l1 1"/><path d="m18 22 4-4M2 6l4-4M3 10l7-7M14 21l7-7"/>',
    pin: '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
    trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    check: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    sliders: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    sparkle: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    save: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    refresh: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>'
  };
  const icon = (n, s = 18, w = 2) => `<svg class="bki" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ""}</svg>`;
  window.DMicon = icon;

  /* ---------- estilos ---------- */
  const st = document.createElement("style");
  st.textContent = `
  /* Logo */
  .brand .logo{height:54px}
  .brand > span{font-family:var(--f-display);font-weight:800;font-size:20px;letter-spacing:-.02em;color:var(--accent);padding-left:12px}
  @media (max-width:600px){.brand .logo{height:40px}.brand > span{display:inline!important;font-size:17px;padding-left:8px}}
  /* Pestañas */
  #tabs.tabs{gap:4px;padding:4px;border-radius:12px;background:var(--surface-2)}
  #tabs.tabs button{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:8px 16px;border-radius:12px;font-size:15px;font-weight:650;color:var(--muted);transition:color .15s,background .15s,box-shadow .15s}
  #tabs.tabs button:hover{color:var(--ink)}
  #tabs.tabs button[aria-current="page"]{background:var(--surface);color:var(--accent);box-shadow:inset 0 0 0 1px var(--line)}
  #tabs.tabs button .bki{flex:none}
  @media (max-width:760px){
    #tabs.tabs{position:fixed;left:0;right:0;bottom:0;z-index:40;margin:0;border-radius:0;justify-content:space-around;gap:0;
      padding:4px 8px calc(6px + env(safe-area-inset-bottom));background:var(--surface);
      border-top:1px solid var(--line)}
    #tabs.tabs button{flex:1;flex-direction:column;gap:4px;min-height:50px;padding:4px 0;font-size:13px;font-weight:600;background:transparent!important;box-shadow:none!important}
    #tabs.tabs button .bki{width:24px;height:24px}
    body:not(.bk-tb) #tabs.tabs{display:none}
    body.bk-tb #main{padding-bottom:calc(96px + env(safe-area-inset-bottom))}
    body.bk-tb .toast{bottom:calc(84px + env(safe-area-inset-bottom))}
    body.bk-tb .fabnext{bottom:calc(80px + env(safe-area-inset-bottom))!important}
  }
  /* Botón de cuenta (abre el menú) */
  .mnubtn.bkav{width:38px!important;height:38px!important;border-radius:50%!important;border:0!important;background:var(--accent)!important;color:#fff!important;font-family:var(--f-display);font-weight:800;font-size:17px;display:grid;place-items:center;padding:0;box-shadow:0 0 0 2px var(--bg),0 0 0 3.5px color-mix(in srgb,var(--accent) 35%,transparent)}
  .mnubtn.bkav.on,.mnubtn.bkav[aria-expanded="true"]{box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--accent)}
  /* Menú */
  .mnupop{min-width:250px;padding:4px;border-radius:12px}
  .bkm-user{display:flex;gap:12px;align-items:center;padding:8px 8px 12px;border-bottom:1px solid var(--line);margin-bottom:4px}
  .bkm-user .bkav2{width:40px;height:40px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;font-family:var(--f-display);font-weight:800;font-size:17px;flex:none}
  .bkm-user b{display:block;font-size:15px}
  .bkm-user small{display:block;color:var(--muted);font-size:13px;overflow-wrap:anywhere}
  .bkm-role{display:inline-block;margin-top:4px;font-size:13px;font-weight:800;letter-spacing:.03em;text-transform:uppercase;color:var(--accent);background:var(--accent-soft);border-radius:8px;padding:1px 8px}
  .mnupop button .bki{color:var(--muted)}
  .mnupop button[aria-current] .bki{color:inherit}
  .mnupop{max-height:calc(100dvh - 84px);overflow-y:auto}
  .mnupop .bkm-g{margin:4px 0 0;padding:8px 12px 4px;font-size:13px;font-weight:650;color:var(--muted);border-top:1px solid var(--line)}
  .mnupop .bkm-user + .bkm-g{border-top:0;margin-top:0}
  .mnupop button.bkm-out{color:var(--bad)}.mnupop button.bkm-out .bki{color:var(--bad)}
  /* Iconos en lugar de emojis */
  .bki{display:inline-block;vertical-align:-.18em;flex:none}
  .bkemo{display:inline-flex;vertical-align:-.15em}
  .bkemo .bki{width:1.05em;height:1.05em}
  .bkdot{display:inline-block;width:.62em;height:.62em;border-radius:50%;vertical-align:.05em}
  .thbtn .bki{width:17px;height:17px;vertical-align:middle}
  /* Cabecera compacta en el móvil */
  @media (max-width:760px){
    .top-in{flex-wrap:nowrap;gap:8px}
    .brand{flex:1 1 auto;min-width:0}
    .brand .logo{height:36px}
    .brand > span{font-size:17px!important;padding-left:8px}
    .save span{display:none}
    .thbtn{margin-right:0!important;width:34px;height:34px}
    .dmx-teambtn,.mnubtn.bkav{width:34px!important;height:34px!important}
    .mnubtn.bkav{font-size:15px}
    /* Dashboard: la Guía ya está en el menú; acciones en una sola fila */
    #main > .row:first-child [data-act="nav"][data-v="guia"]{display:none}
    #main > .row:first-child .bkver{flex-basis:100%;order:3}
    #main > .row:first-child .spacer{display:none}
    #main > .row:first-child .btn{flex:1}
    #main > .row:first-child h1{flex-basis:100%}
  }
  /* Menú lateral: solo ordenador (ratón y 1120 px o más). Desde 1280 px se puede plegar; por debajo va siempre plegado. Tableta y móvil siguen con la barra */
  .lado{display:none}
  body.con-lado{--lado-w:232px;padding-left:var(--lado-w)} body.con-lado.lado-min{--lado-w:96px}
  body.con-lado .lado{position:fixed;left:0;top:0;bottom:0;z-index:45;width:var(--lado-w);box-sizing:border-box;display:flex;flex-direction:column;background:var(--surface);border-right:1px solid var(--line)}
  .lado .brand{flex:none;padding:12px 16px 8px;align-items:center}.lado .brand .logo{height:44px}.lado .brand > span{font-size:17px;padding-left:4px}
  .la-sc{flex:1;min-height:0;overflow-y:auto;padding:0 8px;scrollbar-width:thin}
  .la-g{margin:0;padding:12px 12px 4px;font-size:13px;line-height:1.25;font-weight:650;color:var(--muted)}
  @media (max-height:860px){.la-g{padding:4px 12px 0}}
  html body.con-lado .lado #tabs.tabs{display:flex;flex-direction:column;gap:0;margin:0;padding:0;border:0;border-radius:0;background:none}
  html body.con-lado .lado #tabs.tabs button,html body.con-lado .la-mas button,html body.con-lado .la-pl{position:relative;display:flex;align-items:center;justify-content:flex-start;gap:12px;width:100%;min-height:44px;margin:0;padding:8px 12px;border:0;border-radius:8px;background:none;box-shadow:none;color:var(--ink);font:inherit;font-size:15px;font-weight:600;line-height:1.25;text-align:left;cursor:pointer}
  html body.con-lado .la-mas{display:flex;flex-direction:column;gap:0}
  html body.con-lado .lado #tabs.tabs button > .bki,html body.con-lado .la-mas button .bki,.la-pl .bki{display:block;flex:none;width:20px;height:20px;color:var(--muted)}
  html body.con-lado .lado #tabs.tabs button:hover,html body.con-lado .la-mas button:hover,html body.con-lado .la-pl:hover{background:var(--surface-2)}
  html body.con-lado .lado #tabs.tabs button[aria-current],html body.con-lado .la-mas button[aria-current]{background:var(--accent-soft);color:var(--accent)}
  html body.con-lado .lado :is(#tabs.tabs,.la-mas) button[aria-current] .bki{color:var(--accent)}
  html body.con-lado .lado :is(#tabs.tabs,.la-mas) button[aria-current]::before{content:"";position:absolute;left:-8px;top:8px;bottom:8px;width:3px;border-radius:0 3px 3px 0;background:var(--accent)}
  html body.con-lado #lado button[data-act] :is(.inc-badge,.fo-badge,.cb-badge,.la-n){position:static;margin-left:auto;flex:none;min-width:20px;height:20px;padding:0 4px;box-sizing:border-box;border-radius:999px;font-size:13px;font-weight:700;line-height:20px;display:grid;place-items:center}
  .la-n{background:var(--bad);color:#fff}
  html body.con-lado .la-pl{flex:none;width:auto;margin:4px 8px;color:var(--muted)}
  @media (max-width:1279px){html body.con-lado.lado-min .la-pl{display:none}}
  /* plegado: icono con el nombre debajo */
  body.lado-min .lado .brand{padding:12px 8px 8px;justify-content:center}body.lado-min .lado .brand .logo{height:26px;max-width:80px}body.lado-min .lado .brand > span{display:none}
  body.lado-min .la-dia{display:none}body.lado-min .la-g{margin:4px 8px;padding:0;height:1px;overflow:hidden;background:var(--line);color:transparent}
  body.lado-min .la-sc{padding:0 4px}
  html body.con-lado.lado-min .lado #tabs.tabs button,html body.con-lado.lado-min .la-mas button,html body.con-lado.lado-min .la-pl{flex-direction:column;justify-content:center;gap:0;min-height:48px;padding:4px 0;font-size:13px;text-align:center;letter-spacing:-.01em}
  html body.con-lado.lado-min .lado :is(#tabs.tabs,.la-mas) button[aria-current]::before{left:-4px}
  html body.con-lado.lado-min #lado button[data-act] :is(.inc-badge,.fo-badge,.cb-badge,.la-n){position:absolute;top:0;left:50%;right:auto;margin:0 0 0 6px}
  .la-c{display:none}body.lado-min .la-l{display:none}body.lado-min .la-c{display:inline}
  /* cabecera con menú lateral: buscador a la vista, sin lo que ya está en el menú */
  body.con-lado .top-in{max-width:1368px}
  body.con-lado .dmx-me,body.con-lado .mnupop .en-lado{display:none}
  html body.con-lado .top .srchbtn{order:-1;width:min(380px,40vw)!important;height:44px!important;margin:0 auto 0 0!important;padding:0 12px;justify-content:flex-start;gap:8px;border-radius:12px!important;color:var(--muted)}
  html body.con-lado .top .srchbtn::after{content:"Buscar cliente, ejercicio o pantalla";font-size:15px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  body.con-lado :is(#toast,.toast,#restt,#trashzone){left:calc(50% + var(--lado-w) / 2)}
  @media print{body.con-lado{padding-left:0}body.con-lado .lado{display:none}}
  /* Selector «Clientes de» */
  .bkver select{border-radius:999px;border:1px solid var(--line);background-color:var(--surface)}
  /* Funciones de Claude: no existen en la versión web */
  [data-act="ai-open"],[data-act="cj-ai"],[data-act="cj-ai-all"],[data-act="map-ai"],[data-act="res-ai"],[data-act="res-gen"],[data-act="rv-ai"],[data-act="sust-inf"],[data-act="wod-ai"],[data-act="wz-ai"],.rvai{display:none!important}`;
  document.head.appendChild(st);

  /* ---------- pestañas ---------- */
  const TAB_I = { clientes: "users", hoy: "today", relevos: "relevo" };
  function prepararTabs() {
    const tabs = $("#tabs"); if (!tabs || tabs.dataset.bk) return;
    tabs.dataset.bk = "1";
    tabs.querySelectorAll('[data-v="historico"]').forEach(b => b.remove());
    tabs.querySelectorAll("button[data-v]").forEach(b => { const n = TAB_I[b.dataset.v]; if (!n) return; const badge = b.querySelector(".inc-badge"); const txt = [...b.childNodes].filter(x => x !== badge).map(x => x.textContent).join("").trim(); b.innerHTML = `${icon(n, 18)}<span>${esc(txt)}</span>`; if (badge) b.appendChild(badge); });
    tabs.setAttribute("aria-label", "Secciones");
  }
  /* ---------- menú lateral (ordenador) ----------
     No duplica nada: mueve el logo y las pestañas de siempre, y copia de la cuenta las entradas de LADO (allí se ocultan mientras está el lateral).
     Lo que otros archivos añadan a #tabs sale solo. Plegado o no, se recuerda en este dispositivo (dm-lado). */
  const mqL = matchMedia("(min-width:1120px) and (pointer:fine)"), mqA = matchMedia("(min-width:1280px)");
  const LADO = [["Trabajo", ['[data-v="calendario"]', '[data-v="plantillas"]', '[data-v="historico"]', '[data-act="mc-open-menu"]']], ["Equipo", ['[data-act="cm-lista"]', '[data-v="ajustes"]', '[data-act="bk-team"]']], ["Ayuda", ['[data-v="guia"]']]];
  const CORTO = { "Calculadora de RM": "RM", "Notas y comunicados": "Notas", "Personas y copias": "Personas" }; // con el menú plegado
  const conLado = () => mqL.matches && !!(window.DM && DM.me);
  const plegado = () => !mqA.matches || localStorage.getItem("dm-lado") === "min";
  function cajaLado() {
    let l = document.getElementById("lado"); if (l) return l;
    l = document.createElement("aside"); l.id = "lado"; l.className = "lado"; l.innerHTML = `<div class="la-sc"><p class="la-g la-dia">Día a día</p><nav class="la-mas" aria-label="Más secciones"></nav></div><button type="button" class="la-pl" data-act="la-pl"></button>`;
    document.body.prepend(l); return l;
  }
  function pintaLado() {
    const pop = $("#mnupop"), m = document.querySelector("#lado .la-mas"); if (!pop || !m) return;
    const n = document.querySelector("#dmx-team .dmx-badge"), num = n && !n.hidden ? n.textContent.trim() : ""; let h = "";
    LADO.forEach(([t, S_]) => { const aj = pop.querySelector('[data-v="ajustes"]'), B = S_.map(s => pop.querySelector(s)).filter(x => x && !(aj && x.dataset.act === "bk-team")); if (!B.length) return; h += `<p class="la-g">${t}</p>`;
      B.forEach(b => { b.classList.add("en-lado"); const c = b.cloneNode(true); c.classList.remove("en-lado"); c.removeAttribute("aria-current"); c.removeAttribute("role"); c.removeAttribute("tabindex"); const tx = c.textContent.trim(), ic = c.querySelector("svg"); c.innerHTML = `${ic ? ic.outerHTML : ""}<span class="la-l">${esc(tx)}</span><span class="la-c">${esc(CORTO[tx] || tx)}</span>`; if (CORTO[tx]) c.title = tx; const v = c.dataset.v; if (v && (v === S.view || v === "plantillas" && S.view === "plantilla")) c.setAttribute("aria-current", "page"); if ((c.dataset.act === "bk-team" || v === "ajustes") && num) c.insertAdjacentHTML("beforeend", `<span class="la-n" aria-label="${esc(num)} por aprobar">${esc(num)}</span>`); h += c.outerHTML; }); });
    if (pop.querySelector('[data-v="ajustes"]')) pop.querySelectorAll('[data-act="bk-team"],[data-act="inc-enlace"],[data-act="smg-hir"],[data-v="papelera"]').forEach(b => b.classList.add("en-lado")); // están dentro de Ajustes
    const ej = pop.querySelector('[data-v="ejercicios"]'); if (ej) ej.classList.add("en-lado"); // en ordenador ya es una pestaña
    pop.querySelectorAll(".bkm-g").forEach(g => { let x = g.nextElementSibling, queda = false; while (x && !x.matches(".bkm-g")) { if (!x.matches(".en-lado")) queda = true; x = x.nextElementSibling; } g.classList.toggle("en-lado", !queda); });
    if (m._h !== h) { const f = m.contains(document.activeElement) ? document.activeElement.dataset : null; m.innerHTML = m._h = h; if (f) { const b = [...m.querySelectorAll("button")].find(x => x.dataset.act === f.act && x.dataset.v === f.v); if (b) b.focus({ preventScroll: true }); } }
    const p = plegado(), b = document.querySelector("#lado .la-pl"), tx = p ? "Ampliar" : "Plegar menú"; if (b.textContent !== tx) { b.innerHTML = `<svg class="bki" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16${p ? "M13 9l3 3-3 3" : "M16 9l-3 3 3 3"}"/></svg><span>${tx}</span>`; b.setAttribute("aria-expanded", String(!p)); }
  }
  A["la-pl"] = () => { localStorage.setItem("dm-lado", plegado() ? "max" : "min"); render(); };
  // En el móvil la barra va abajo: tiene que colgar de <body> (dentro de la cabecera «fixed» no funciona)
  const mq = matchMedia("(max-width:760px)");
  function colocarTabs() {
    const tabs = $("#tabs"), top = document.querySelector(".top-in"), brand = document.querySelector(".top-in > .brand,#lado > .brand"), si = conLado(); if (!tabs || !top) return;
    document.body.classList.toggle("con-lado", si); document.body.classList.toggle("lado-min", si && plegado());
    if (si) { const l = cajaLado(), sc = l.querySelector(".la-sc"); if (brand && brand.parentElement !== l) l.prepend(brand); if (tabs.parentElement !== sc) sc.firstElementChild.after(tabs); pintaLado(); return; }
    if (brand && brand.parentElement !== top) top.prepend(brand);
    if (mq.matches) { if (tabs.parentElement !== document.body) document.body.appendChild(tabs); }
    else if (brand && tabs.previousElementSibling !== brand) brand.after(tabs);
  }
  [mq, mqL, mqA].forEach(x => x.addEventListener("change", () => { colocarTabs(); if (window.DM && DM.me) scheduleRender(); }));
  const TOP = ["panel", "clientes", "hoy", "historico", "relevos", "plantillas", "ejercicios", "guia", "ajustes", "calendario", "papelera"];

  /* ---------- menú de cuenta ---------- */
  const ROL = { admin: "Admin", entrenador: "Entrenador/a" };
  function prepararMenu() {
    const me = window.DM && DM.me; const pop = $("#mnupop"), btn = $("#mnubtn"); if (!me || !pop || !btn) return;
    const ini = ((me.nombre || me.email || "?").trim()[0] || "?").toUpperCase();
    if (btn.dataset.bk !== ini) {
      btn.dataset.bk = ini; btn.classList.add("bkav"); btn.textContent = ini;
      btn.setAttribute("aria-label", `Cuenta y menú · ${me.nombre || me.email}`); btn.title = "Cuenta y menú";
    }
    if (pop.dataset.bk === me.nombre + me.rol) return;
    pop.dataset.bk = me.nombre + me.rol;
    const it = (v, n, l) => `<button data-act="nav" data-v="${v}">${icon(n, 18)}${l}</button>`;
    const gr = (k, t) => `<p class="bkm-g" data-g="${k}">${t}</p>`; // otros archivos añaden sus entradas a cada grupo
    pop.innerHTML = `<div class="bkm-user"><span class="bkav2">${esc(ini)}</span><div><b>${esc(me.nombre || "")}</b><small>${esc(me.email || "")}</small><span class="bkm-role">${esc(ROL[me.rol] || me.rol)}</span></div></div>
      ${gr("trabajo", "Trabajo")}${it("ejercicios", "figura", "Ejercicios")}${it("plantillas", "clipboard", "Plantillas")}${it("historico", "history", "Histórico")}
      ${gr("equipo", "Equipo")}${me.rol === "admin" ? `<button data-act="bk-team">${icon("users", 18)}Personas y copias</button>` : ""}
      ${gr("ayuda", "Ayuda")}${it("guia", "help", "Guía")}
      ${gr("aqui", "Este dispositivo")}<button data-act="bk-logout" class="bkm-out">${icon("logout", 18)}Cerrar sesión</button>`;
  }
  A["bk-team"] = () => window.DM && DM.openTeam();
  A["bk-logout"] = () => window.DM && DM.logout();

  /* ---------- emojis → iconos ---------- */
  const EMO = { "🎂": "cake", "🎉": "party", "🥳": "party", "🎊": "party", "🎈": "party", "🎁": "gift", "📲": "send", "🏆": "trophy", "🎯": "target", "📝": "note",
    "⚠": "alert", "💪": "dumbbell", "🏋": "dumbbell", "📌": "pin", "🎙": "mic", "📈": "trend", "✅": "check", "⚙": "sliders", "🗑": "trash", "🏖": "plane",
    "🗓": "calendar", "📅": "calendar", "👥": "users", "👤": "user", "✨": "sparkle", "🔗": "link", "🔄": "refresh", "📋": "clipboard", "❓": "help",
    "☀": "sun", "☾": "moon", "🔴": "dot:var(--bad)", "🟡": "dot:var(--warn)", "🟢": "dot:var(--ok)", "⚪": "dot:var(--grey)", "🙌": "", "👋": "", "👇": "" };
  const RE = new RegExp("(" + Object.keys(EMO).join("|") + ")[\\uFE0E\\uFE0F]?", "gu");
  const SKIP = new Set(["TEXTAREA", "SCRIPT", "STYLE", "TITLE", "INPUT", "NOSCRIPT"]);
  function reemplazo(e) {
    const v = EMO[e]; if (!v) return "";
    if (v.startsWith("dot:")) return `<span class="bkdot" style="background:${v.slice(4)}" aria-hidden="true"></span>`;
    return `<span class="bkemo">${icon(v)}</span>`;
  }
  function limpiarTexto(node) {
    const t = node.nodeValue; RE.lastIndex = 0; if (!t || !RE.test(t)) return;
    const par = node.parentNode; if (!par || SKIP.has(par.nodeName) || (par.closest && par.closest("[contenteditable],svg"))) return;
    if (par.nodeName === "OPTION") { node.nodeValue = t.replace(RE, "").replace(/^\s+/, ""); return; }
    const span = document.createElement("span"); span.className = "bkemo-w";
    span.innerHTML = esc(t).replace(RE, m => reemplazo(m.replace(/[︎️]/g, "")));
    const frag = document.createDocumentFragment(); while (span.firstChild) frag.appendChild(span.firstChild);
    par.replaceChild(frag, node);
  }
  function limpiar(root) {
    if (!root) return;
    if (root.nodeType === 3) { limpiarTexto(root); return; }
    if (root.nodeType !== 1 || SKIP.has(root.nodeName)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const L = []; let n;
    while ((n = w.nextNode())) { RE.lastIndex = 0; if (RE.test(n.nodeValue)) L.push(n); }
    L.forEach(limpiarTexto);
  }
  new MutationObserver(muts => {
    for (const m of muts) {
      if (m.type === "characterData") limpiar(m.target);
      else m.addedNodes.forEach(limpiar);
    }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  if (document.body) limpiar(document.body); else document.addEventListener("DOMContentLoaded", () => limpiar(document.body));

  /* ---------- copias de seguridad (antes en Google Drive) ---------- */
  bkCard = function () {
    const adm = window.DM && DM.me && DM.me.rol === "admin";
    return `<section class="card bkcard" style="margin-top:12px"><div class="row" style="gap:8px;align-items:center"><div><h2 style="margin:0">Copias de seguridad</h2>
      <span class="small muted">${adm ? "Descarga una copia de todos los datos desde Personas y copias → Exportar copia. Guárdala en un sitio privado: son datos de salud." : "Las copias las hace un admin del equipo desde «Personas y copias»."}</span></div>
      <span class="spacer"></span>${adm ? `<button class="btn sm" data-act="bk-team">Abrir Personas y copias</button>` : ""}</div></section>`;
  };

  /* ---------- Guía actualizada ---------- */
  GUIA.splice(0, GUIA.length,
    { t: "Tu cuenta y el menú", d: "Entras con tu email y contraseña. Arriba a la derecha, el círculo con tu inicial abre el menú: ahí están tu usuario y, en móvil y tableta, Plantillas, Histórico, la calculadora de RM, las notas y comunicados, esta Guía y «Cerrar sesión». Si eres admin, «Personas y copias» te lleva a las cuentas del equipo (y te avisa con un número cuando alguien espera aprobación). En el ordenador todo eso está en el menú de la izquierda, que se puede plegar. En el móvil, las secciones principales (Hoy, Clientes, Relevos y Comunidad) están en la barra de abajo. Para tener la app en la pantalla de inicio: en el iPhone, Safari → Compartir → «Añadir a pantalla de inicio»; en el ordenador, Chrome → «Instalar DE MOVEMENT book».", go: "panel", cta: "Ir a Clientes" },
    { t: "Clientes: lista y fases", d: "Arriba eliges «Lista» o «Fases»; la app recuerda la última en cada dispositivo. En «Fases», cada columna es una fase AMMMA: Valoración, Aprender, Fijar, Retar, Híbrido y Smart Ticket. Los avisos están en Hoy, ordenados por gravedad: dolor 24/48 h repetido, EVA que no baja en READ, días sin sesión, retest pendiente y clientes que ya cumplen criterios para subir de fase. Filtra por READ o AFS (Canjeos, Antiguos y etiquetas, en «Filtros») y busca por nombre, zona o condición. Si desmarcas «Cliente activo» en una ficha, pasa a «Clientes antiguos», plegado al final. Los cumpleaños de los próximos 7 días salen en Hoy.", go: "panel", cta: "Ir a Clientes" },
    { t: "Tus clientes y los del equipo", d: "Cada cliente tiene un entrenador titular (Ficha › Contexto › «Entrenador titular») y puede estar «Compartido con» otros compañeros: lo verán también en Clientes y, al diseñar, un recuadro les enseña lo último que hizo el otro. Por defecto, Hoy y Clientes muestran solo los tuyos. Con el selector «Clientes de», junto al título, puedes ver los de un compañero o los de todo el equipo; un aviso azul te recuerda que no estás en los tuyos y te deja volver con un toque. Los clientes que creas quedan a tu nombre. Para pasar un cliente a otro entrenador, cambia el campo «Entrenador» en su ficha.", go: "panel", cta: "Ir a Clientes" },
    { t: "La ficha del cliente", d: "Toca un cliente. Arriba ves sus iniciales, perfil, fase y entrenador. La información va por pestañas (Resumen, Sesiones, Evolución y Ficha) y todos los bloques salen plegados al entrar: toca su título para abrirlo. Con el botón «Bloques» quitas o añades bloques en cada cliente sin borrar nada; en el ordenador puedes arrastrarlos para cambiar el orden. «Consultar al equipo» abre un caso de ese cliente en Comunidad. Los clientes de PT canjeo tienen una ficha corta: nº de sesiones a canjear y un objetivo por sesión. Cambias perfil y fase desde la cabecera (cada cambio queda en su historial). En la pestaña Ficha rellenas objetivo, limitaciones directas e indirectas y los niveles AMMMA (estrés mecánico N1-N4, coordinativo F1-F3, CC/CR y nivel de pliometría) y las banderas rojas. Todo se guarda solo; el punto de arriba a la derecha dice «Guardado».", go: "cliente", cta: "Abrir un cliente" },
    { t: "Diseñar una sesión", d: "«Diseñar» crea la sesión: eliges el día y, en un toque, «Seguir donde lo dejó» copia el diseño de su última sesión para progresar sin reescribir. En «Otra forma de empezar»: otra sesión suya, plantilla limpia u otro cliente.", go: "cliente", cta: "Abrir un cliente" },
    { t: "Editar la sesión", d: "En modo Diseñar cada bloque tiene un interruptor para activarlo o desactivarlo, nombre, tipo, minutos y casilla de EVA. Cada ejercicio tiene categoría, patrón, ejercicio (con autocompletado), series, reps, carga, RPE, descanso y cue. Los campos cambian según el bloque: en movilidad, activación y pliometría no hay carga, RPE ni descanso por ejercicio (el descanso va al final de la serie); en potencia puedes medir con K-Power y en pliometría con K-Deltas; en metabólico eliges método (AMRAP, AFAP, EMOM, RFT, Tabata…). Los ejercicios nuevos que escribas se guardan en el catálogo para el autocompletado. El contador avisa en rojo si pasas de 60′. En «⋯», abajo, puedes cambiar la fecha, duplicarla, copiarla a otro cliente, enviarla, guardarla como plantilla o anularla." },
    { t: "Registrar en sala", d: "En el iPhone o iPad pasa a modo Registrar. Empieza por «Cómo llega hoy»: EVA inicial y zona del dolor, cansancio físico, cansancio emocional y sueño (1-5, cuanto más alto mejor). Si llega mal, la app te avisa para que bajes RPE o volumen. Los kilos ya salen puestos (los previstos o los de la última vez): corrígelos si hace falta y pulsa «Hecho con… kg». Al finalizar, pon esfuerzo y dolor; el estado y lo demás están en «Añadir más». Al cerrar ves su próxima sesión y tu siguiente cliente. Eso alimenta los avisos, las gráficas y el Histórico." },
    { t: "Hoy", d: "Arriba, «Siguiente»: a quién entrenas ahora, qué tener en cuenta y el botón para registrar. Debajo, el resto del día («Ordenar» cambia el orden). Lo que puede esperar (sesiones pasadas sin registrar, avisos de clientes, cumpleaños, logros, incidencias y sustituciones) está en «Cuando tengas un momento», y la semana y el mes, plegados al final. Si eres admin, arriba puedes pasar de «Mi día» a «Centro», con lo que necesita tu atención en todo el equipo.", go: "hoy", cta: "Ir a Hoy" },
    { t: "Histórico", d: "En el menú → Histórico ves las sesiones hechas, agrupadas por entrenador titular. Filtra por periodo (30 días, este mes, mes pasado, 90 días o todo), por entrenador y por cliente. Si una sesión la dio un sustituto, aparece la etiqueta «Dada por…». Toca cualquier sesión para abrirla.", go: "historico", cta: "Ver el histórico" },
    { t: "Sustituciones", d: "Pestaña Sustituciones. «Cubro yo»: los clientes que te han dejado, para diseñar y registrar desde ahí. «Libres»: clientes sin sustituto; pulsa «Me lo quedo» si te encajan los días. «Mis vacaciones»: pon tus fechas, añade a tus clientes y elige sustituto o «Lo elige el equipo». Al sustituto le sale un aviso al abrir la app y una tarjeta en Hoy.", go: "relevos", cta: "Ir a Sustituciones" },
    { t: "Valoración, tests y K-Grip", d: "En «Evolución» de la ficha creas la valoración inicial o un retest (ISA, estática postural, patrón respiratorio, goniometría, dinamometría, K-Deltas, K-Grip y K-Power) y registras tests sueltos de Kinvent. Cada test con lado derecho e izquierdo calcula el LSI (verde ≥ 90 %, ámbar 80-89 %, rojo < 80 %). En Registrar, el interruptor «K-Grip pre-sesión» compara la prensión de hoy con la referencia y estima la fatiga con la que llega." },
    { t: "Criterios y evolución", d: "En la ficha, «Criterios para pasar de fase» marca qué falta. Algunos se calculan solos con los niveles AMMMA (Smart Ticket = N2 + F3). Todo lo que lleva «provisional» sale en rojo: está pendiente de validar. Debajo verás la evolución de EVA y RPE y podrás apuntar a mano las métricas de Kinvent que decidan el cambio de fase." },
    { t: "Plantillas", d: "En el menú → Plantillas: READ base, AFS Parkinson y CIRCUIT, HIGH y FAST para A1, A2, B1 y B2. Edítalas o duplícalas para crear variantes (por ejemplo, READ lumbar). Cambiar una plantilla no toca las sesiones ya creadas. Las plantillas son comunes a todo el equipo.", go: "plantillas", cta: "Ver plantillas" },
    { t: "Comunidad", d: "La pestaña Comunidad es el espacio del equipo para consultar, preguntar y compartir casos. Pulsa «Nueva consulta» y elige Caso de cliente, Pregunta o Idea o recurso; desde la ficha, «Consultar al equipo» lo enlaza al cliente. Responde, marca como «Útil» lo que te sirva y, si la consulta es tuya, elige la respuesta clave para darla por resuelta. El número rojo de la pestaña cuenta lo que no has leído.", go: "comunidad", cta: "Ir a Comunidad" },
    { t: "Personas y copias (admin)", d: "El botón «Personas» abre la lista de personas. Quien crea una cuenta queda «Pendiente de aprobar» y no ve nada hasta que pulsas «Aprobar»; «Sin acceso» da de baja. Todo cambio de rol pide confirmación. El nombre de cada persona es el que se usa como entrenador en las fichas, así que debe coincidir (por ejemplo, «David»). «Exportar copia» descarga todos los datos sin cambiar nada. «Importar copia» puede sustituir datos: antes de guardar te enseña qué cambiaría." }
  );

  /* ---------- enganche con el render ---------- */
  render = (function (prev) {
    return function (...a) {
      const r = prev.apply(this, a);
      try {
        prepararTabs(); prepararMenu(); colocarTabs();
        document.body.classList.toggle("bk-tb", TOP.includes(S.view) && !!(window.DM && DM.me));
        const mb = $("#mnubtn"); if (mb) mb.classList.toggle("on", ["plantillas", "plantilla", "guia", "historico"].includes(S.view));
        document.querySelectorAll("#mnupop [data-v]").forEach(x => x.toggleAttribute("aria-current", x.dataset.v === S.view || (x.dataset.v === "plantillas" && S.view === "plantilla")));
      } catch (e) { console.error(e); }
      return r;
    };
  })(render);
  window.addEventListener("dm-team", () => scheduleRender());
})();
