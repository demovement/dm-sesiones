/* visual-resto.js — FASE 5 de la nueva línea visual: EL RESTO DE PANTALLAS (se carga justo después de visual-dash.js).
   Solo cambia el aspecto, la colocación y algunos textos de botones: no toca datos, campos ni base de datos.
   Quitar su <script> de index.html deja estas pantallas como estaban (con la base de visual.js).

   Comunidad (lista, hilo y «App: mejoras y errores»), Guía, Clientes, Histórico, Sustituciones, Plantillas (lista y
   editor), Equipo; y lo común a toda la app: barra de pestañas, menú de cuenta, buscador (Ctrl+K), avisos emergentes,
   ventanas y hojas desde abajo, pantalla de entrada y «Cargando…».
   Textos de botones: la misma acción se llama igual en toda la app (lista TXT de abajo). */
(function () {
  "use strict";
  if (!document.documentElement.classList.contains("vis")) return; // necesita la base de visual.js

  const V = s => `body[data-vrv="${s}"]`;
  const CL = `body:is([data-vrv="clientes"],[data-vrv="panel"])`; // las dos vistas de Clientes: Lista y Fases
  const css = `
  /* ================= COMÚN ================= */
  /* barra de pestañas */
  html.vis #tabs.tabs{background:var(--surface-2);border:1px solid var(--line)}
  html.vis #tabs.tabs button[aria-current="page"]{background:var(--surface);color:var(--ink);box-shadow:none;border:1px solid var(--line)}
  html.vis #tabs.tabs button[aria-current="page"] .bki{color:var(--accent)}
  @media (max-width:760px){
    html.vis body.bk-tb #tabs.tabs{background:color-mix(in srgb,var(--surface) 94%,transparent)!important;border:0;border-top:1px solid var(--line);box-shadow:none!important}
    html.vis body.bk-tb #tabs.tabs button[aria-current="page"]{border:0;color:var(--accent)}
  }
  /* menú de cuenta */
  html.vis .mnupop{border:1px solid var(--line)!important;background:var(--surface)!important;box-shadow:0 16px 40px -18px rgba(20,21,26,.35)!important;padding:6px!important}
  html.vis .mnupop button{min-height:44px;border-radius:10px;font-size:15px;font-weight:500}
  html.vis .mnupop button:hover{background:var(--surface-2)}
  html.vis .mnupop button[aria-current]{background:var(--accent-soft);color:var(--accent)}
  html.vis .mnubtn.bkav{background:var(--vis-acc-fill)!important;font-family:var(--f-num)}

  /* ventanas y hojas */
  html.vis .modal-bg{background:rgba(15,16,20,.42)}
  html.vis .modal{border:1px solid var(--line);border-radius:18px;box-shadow:0 24px 60px -24px rgba(20,21,26,.45);padding:22px;gap:14px}
  html.vis .modal > h2:first-child,html.vis .modal > .row:first-child h2,html.vis .modal .fx-sheet > h2,html.vis .modal > div > h2:first-child{font-size:20px;font-weight:650;letter-spacing:-.015em;margin:0}
  html.vis .modal h3{font-size:15px;font-weight:650}
  html.vis .modal h2 + p.sub,html.vis .modal h2 + .sub{margin-top:6px!important}
  html.vis .modal > .row:last-child{border-top:1px solid var(--line);gap:8px;flex-wrap:wrap}
  html.vis .modal > .row:last-child > .btn{flex:1 1 auto;min-width:0;white-space:normal}
  html.vis .modal .fqh{flex-wrap:wrap}
  html.vis .modal .iconbtn{border-radius:10px}
  html.vis .modal .fx-opt{border:1px solid var(--line)!important;background:var(--surface)!important;box-shadow:none!important;border-radius:14px!important}
  html.vis .modal .fx-opt:hover{border-color:var(--grey)!important}
  html.vis .modal .fx-opt .t{background:var(--accent-soft)!important;color:var(--accent)!important;box-shadow:none!important}
  @media (max-width:760px){
    html.vis .modal-bg .modal{border-radius:20px 20px 0 0!important;border-bottom:0;padding:18px 16px calc(16px + env(safe-area-inset-bottom))!important}
    html.vis .modal-bg .modal::before{content:"";display:block;flex:none;width:40px;height:4px;border-radius:2px;background:var(--line);margin:-6px auto 2px}
  }
  /* avisos emergentes */
  html.vis .toast{background:var(--ink);color:var(--surface);border-radius:12px;padding:12px 16px;font-size:15px;font-weight:500;box-shadow:0 12px 30px -14px rgba(20,21,26,.5)}
  html.vis .toast .btn,html.vis .toast button{min-height:36px;border-radius:8px}
  /* buscador (Ctrl+K) */
  html.vis .modal .gsbox{border:1px solid var(--line);border-radius:12px;background:var(--surface)}
  html.vis .clrow.cln{border-radius:10px}
  html.vis .clav.cln{background:var(--surface-2)!important;color:var(--ink)!important;font-family:var(--f-num)}
  /* entrada y «Cargando…» */
  html.vis .dmx-ov{background:var(--bg)!important}
  html.vis .dmx-box{border-radius:18px;padding:28px 24px;box-shadow:0 24px 60px -30px rgba(20,21,26,.35);gap:14px}
  html.vis .dmx-box .brand{display:flex;align-items:center;gap:10px;font-family:var(--f-display);font-size:17px;margin-bottom:4px}
  html.vis .dmx-box .brand::before{content:"";width:40px;height:40px;border-radius:10px;background:url(apple-touch-icon.png) center/cover;flex:none}
  html.vis .dmx-box .brand span{color:var(--accent);font-weight:600}
  html.vis .dmx-tab{background:var(--surface-2);border-radius:10px}
  html.vis .dmx-tab button[aria-pressed=true]{box-shadow:none;border:1px solid var(--line)}
  html.vis .dmx-box .f{font-size:13px;font-weight:600;color:var(--muted);display:flex;flex-direction:column;gap:6px}
  html.vis .dmx-box input{min-height:44px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);padding:0 12px}
  html.vis #main > .banner{text-align:center;padding:64px 16px;background:none;border:0;box-shadow:none}
  html.vis #main > .banner::before{content:"";display:block;width:56px;height:56px;margin:0 auto 18px;border-radius:14px;background:url(apple-touch-icon.png) center/cover;animation:vrPulse 1.6s ease-in-out infinite}
  html.vis #main > .banner h2{font-size:20px;font-weight:650}
  @keyframes vrPulse{50%{opacity:.55}}
  @media (prefers-reduced-motion:reduce){html.vis #main > .banner::before{animation:none}}

  /* cabecera y filtros de las pantallas de lista */
  ${CL} #main > .row:first-child,${V("plantillas")} #main > .row:first-child{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px}
  html.vis body[data-vrv] #main > .row:first-child h1,html.vis body[data-vrv] .fo-head h1,html.vis body[data-vrv] .viewhead h1{font-size:28px;letter-spacing:-.02em}
  ${CL} .seg:not(.clvista),${V("historico")} .seg,${V("guia")} #main > .row .seg{background:none!important;border:0!important;padding:0!important;gap:6px;display:flex;flex-wrap:wrap;box-shadow:none!important}
  ${CL} .seg:not(.clvista) button,${V("historico")} .seg button,${V("guia")} #main > .row .seg button,${V("comunidad")} .fo-flt button{min-height:34px;padding:3px 13px;border:1px solid var(--line)!important;border-radius:999px!important;
    background:var(--surface)!important;color:var(--muted)!important;font-size:13px;font-weight:600;box-shadow:none!important}
  ${CL} .seg:not(.clvista) button[aria-pressed="true"],${CL} .clseg button.con,${V("historico")} .seg button[aria-pressed="true"],${V("guia")} #main > .row .seg button[aria-pressed="true"],${V("comunidad")} .fo-flt button[aria-pressed="true"],
  ${V("guia")} #main > .row .seg button.on{background:var(--ink)!important;border-color:var(--ink)!important;color:var(--surface)!important}
  @media (pointer:coarse){${CL} .seg:not(.clvista) button,${V("comunidad")} .fo-flt button,${V("guia")} #main > .row .seg button{min-height:40px}}
  @media (max-width:760px){
    ${CL} #main > .row:first-child h1{flex:1 1 auto!important;flex-basis:auto!important;font-size:24px}
    ${CL} #main > .row:first-child .btn.primary{flex:none!important;order:1}
    ${CL} #main > .row:first-child .bkver{order:3;flex-basis:100%;white-space:nowrap}
    html.vis body[data-vrv] #main > .row:first-child h1,html.vis body[data-vrv] .fo-head h1,html.vis body[data-vrv] .viewhead h1{font-size:24px}
  }

  /* ================= CLIENTES ================= */
  html.vis .seg.clvista{display:grid;grid-template-columns:1fr 1fr;max-width:420px;margin:12px 0;padding:0;gap:0;border:1px solid var(--grey);border-radius:12px;overflow:hidden;background:var(--surface);box-shadow:none}
  html.vis .seg.clvista button{min-height:44px;border:0;border-radius:0;background:var(--surface);color:var(--ink);font-size:15px;font-weight:650;box-shadow:none}
  html.vis .seg.clvista button[aria-pressed="true"]{background:var(--ink);color:var(--surface)}
  html.vis .seg.clvista button:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
  .clmas{display:grid;gap:8px;margin:8px 0;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}
  .clmas .clseg,.clmas .et-filt{margin:0}
  ${CL} .cqbox{border-radius:12px;border:1px solid var(--line);background:var(--surface);box-shadow:none}
  ${V("clientes")} .cllist,${V("clientes")} .card:has(.clrow){border:1px solid var(--line)!important;border-radius:14px!important;background:var(--surface)!important;box-shadow:none!important;padding:0!important}
  ${V("clientes")} .clrow{border-bottom:1px solid var(--line);padding:12px 14px;gap:12px;min-height:60px}
  ${V("clientes")} .clrow:last-child{border-bottom:0}
  ${V("clientes")} .clav{width:34px!important;height:34px!important;background:var(--surface-2)!important;color:var(--ink)!important;font-family:var(--f-num);font-weight:600}
  ${V("clientes")} .clt{display:flex!important;flex-wrap:wrap;align-items:center;column-gap:8px;row-gap:2px;min-width:0}
  ${V("clientes")} .clt .hnm{color:var(--ink)!important;font-size:15px;font-weight:600;min-width:0;flex:0 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  ${V("clientes")} .clt .htags{display:flex;margin:0!important;flex:none}
  ${V("clientes")} .clt .htag{display:none!important}
  ${V("clientes")} .clt .pill{font-size:13px;font-weight:600;padding:1px 8px;border-radius:999px}
  ${V("clientes")} .clt small{flex-basis:100%;font-size:13px;color:var(--muted)}
  ${V("clientes")} .clgo{color:var(--muted)}

  /* ================= HISTÓRICO ================= */
  ${V("historico")} .bkfil select,${V("historico")} .bkfil input{min-height:40px;border-radius:10px;border:1px solid var(--line);background:var(--surface)}
  ${V("historico")} .bkgrp{border:1px solid var(--line)!important;border-radius:14px!important;box-shadow:none!important;padding:0!important;overflow:hidden;background:var(--surface)!important}
  ${V("historico")} .bkgh{padding:12px 14px;border-bottom:1px solid var(--line);font-size:15px}
  ${V("historico")} .bkgh .num,${V("historico")} .bkgh small{font-family:var(--f-num);color:var(--muted)}
  ${V("historico")} .bkrow{border-bottom:1px solid var(--line);padding:10px 14px;min-height:56px;background:var(--surface)}
  ${V("historico")} .bkrow:last-child{border-bottom:0}
  ${V("historico")} .bkrow .d{font-family:var(--f-num);font-size:13px;font-weight:600;color:var(--muted)}
  ${V("historico")} .bkrow .t b,${V("historico")} .bkrow .t strong{font-size:15px;font-weight:600;color:var(--ink)}
  ${V("historico")} .bkrow .t small{font-size:13px;color:var(--muted)}
  ${V("historico")} .bkrow .r{justify-self:end;text-align:right}
  ${V("historico")} .bkrow .dot{width:8px;height:8px}

  /* ================= SUSTITUCIONES ================= */
  ${V("relevos")} .rvw-op,${V("relevos")} .rvw-steps > *{border:1px solid var(--line)!important;background:var(--surface)!important;box-shadow:none!important;border-radius:14px!important}
  ${V("relevos")} .rvw-op[aria-pressed="true"],${V("relevos")} .rvw-op.on,${V("relevos")} .rvw-steps > .on{border-color:var(--ink)!important;background:var(--surface)!important}
  ${V("relevos")} .rvw-steps .n,${V("relevos")} .rvw-op .e{background:var(--surface-2)!important;color:var(--ink)!important;font-family:var(--f-num)}
  ${V("relevos")} .card{border:1px solid var(--line);border-radius:14px;box-shadow:none}
  ${V("relevos")} .rvdates input{min-height:40px;border-radius:10px;border:1px solid var(--line)}

  /* ================= PLANTILLAS ================= */
  ${V("plantillas")} .bkcard,${V("plantillas")} .catalogo{border:0!important;background:none!important;box-shadow:none!important;padding:0!important}
  ${V("plantillas")} .tgrid{gap:10px}
  ${V("plantillas")} .tcard{border:1px solid var(--line)!important;border-radius:12px!important;background:var(--surface)!important;box-shadow:none!important;padding:14px!important}
  ${V("plantillas")} .tcard:hover{border-color:var(--grey)!important}
  ${V("plantillas")} .tcard .nm{font-size:15px;font-weight:600;color:var(--ink)}
  ${V("plantillas")} .tcard .meta{font-size:13px;color:var(--muted)}
  ${V("plantillas")} .pill{font-size:13px;font-weight:600;border-radius:999px}
  ${V("plantilla")} .blk{border:1px solid var(--line)!important;border-radius:14px!important;background:var(--surface)!important;box-shadow:none!important;overflow:hidden}
  ${V("plantilla")} .blk-h{flex-wrap:wrap;row-gap:6px;background:var(--surface)!important;border-bottom:1px solid var(--line)!important;box-shadow:none!important}
  @media (max-width:900px){${V("plantilla")} .blk-h{display:flex!important;flex-wrap:wrap;align-items:center;gap:8px}${V("plantilla")} .blk-h .bnwrap{flex:1 1 140px;min-width:0}}
  ${V("plantilla")} .blk .item{border-bottom:1px solid var(--line);background:var(--surface)!important;box-shadow:none!important}
  ${V("plantilla")} .blk-note,${V("plantilla")} .dnote{background:var(--surface-2)!important;border:0!important;border-radius:10px!important;min-width:0;max-width:100%;flex-wrap:wrap}
  ${V("plantilla")} .blk-note > *{min-width:0;max-width:100%}
  ${V("plantilla")} .card{border:1px solid var(--line);border-radius:14px;box-shadow:none}
  ${V("plantilla")} input:not([type=checkbox]):not([type=radio]),${V("plantilla")} select,${V("plantilla")} textarea{border-radius:10px;border-color:var(--line)}

  /* ================= GUÍA ================= */
  ${V("guia")} .gx-hero{background:var(--surface)!important;background-image:none!important;border:1px solid var(--line)!important;box-shadow:none!important;border-radius:16px!important}
  ${V("guia")} .gx-hero h2{font-size:20px;font-weight:650}
  ${V("guia")} .gx-dstep .c,${V("guia")} .gx-day .c{background:var(--accent-soft)!important;color:var(--accent)!important;box-shadow:none!important}
  ${V("guia")} .gx-sec{font-size:13px;letter-spacing:.04em;color:var(--muted)}
  ${V("guia")} .gx-card,${V("guia")} .gx-tile{box-shadow:none!important}
  ${V("guia")} .gx-card{border:1px solid var(--line)!important;border-radius:14px!important;background:var(--surface)!important}
  ${V("guia")} .gx-card:hover{border-color:var(--grey)!important}
  ${V("guia")} .gx-tile{background:color-mix(in srgb,var(--k,var(--accent)) 12%,var(--surface))!important;color:var(--k,var(--accent))!important}
  ${V("guia")} .gx-card .gx-tile{background:var(--surface-2)!important;color:var(--ink)!important}
  ${V("guia")} .gx-card .gx-tile .bki{color:var(--accent)}
  ${V("guia")} .gx-step{border:1px solid var(--line)!important;border-radius:14px!important;background:var(--surface)!important;box-shadow:none!important}
  ${V("guia")} .gx-n{background:var(--accent-soft)!important;color:var(--accent)!important;font-family:var(--f-num);box-shadow:none!important}
  ${V("guia")} .gx-head .gx-tile{background:var(--accent-soft)!important;color:var(--accent)!important}
  ${V("guia")} .gx-prog .pbar{background:var(--surface-2)}

  /* ================= COMUNIDAD ================= */
  ${V("comunidad")} .fo-head p{font-size:15px;color:var(--muted)}
  ${V("comunidad")} .fo-esp button{border:1px solid var(--line)!important;background:var(--surface)!important;box-shadow:none!important;border-radius:14px!important}
  ${V("comunidad")} .fo-esp button[aria-pressed="true"]{border-color:var(--ink)!important;background:var(--surface)!important}
  ${V("comunidad")} .fo-esp .ei{background:var(--surface-2)!important;color:var(--ink)!important}
  ${V("comunidad")} .fo-esp button[aria-pressed="true"] .ei{background:var(--accent-soft)!important;color:var(--accent)!important}
  ${V("comunidad")} .fo-q{min-height:40px;border-radius:10px;border:1px solid var(--line);background:var(--surface)}
  ${V("comunidad")} .fo-list{display:flex;flex-direction:column;gap:0;border:1px solid var(--line);border-radius:14px;background:var(--surface);overflow:hidden}
  ${V("comunidad")} .fo-list:has(.fo-empty){border:0;background:none}
  ${V("comunidad")} .fo-card{border:0!important;border-bottom:1px solid var(--line)!important;border-radius:0!important;box-shadow:none!important;background:var(--surface)!important;margin:0!important;padding:14px 16px!important}
  ${V("comunidad")} .fo-card:last-child{border-bottom:0!important}
  ${V("comunidad")} .fo-card:hover{background:var(--surface-2)!important}
  ${V("comunidad")} .fo-card h3{font-size:15px;font-weight:600;color:var(--ink)}
  ${V("comunidad")} .fo-card .sn{font-size:13px;color:var(--muted)}
  ${V("comunidad")} .fo-tipo{font-size:13px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--muted)!important}
  ${V("comunidad")} .fo-tipo .bki{color:var(--tc)}
  ${V("comunidad")} .fo-meta{font-size:13px;color:var(--muted)}
  ${V("comunidad")} .fo-ok{background:var(--ok-soft)!important;color:var(--ok)!important;border:0!important;font-size:13px;font-weight:600;border-radius:999px;padding:1px 8px}
  ${V("comunidad")} .fo-est{font-size:13px;font-weight:600;border-radius:999px;padding:1px 9px 1px 8px;border:1px solid var(--line)!important;background:var(--surface)!important;color:var(--ink)!important;display:inline-flex;align-items:center;gap:6px}
  ${V("comunidad")} .fo-est::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--ec);flex:none}
  ${V("comunidad")} .fo-votos{font-family:var(--f-num);font-weight:600}
  ${V("comunidad")} .fo-post{border:1px solid var(--line)!important;border-top:1px solid var(--line)!important;border-radius:16px!important;box-shadow:none!important;background:var(--surface)!important}
  ${V("comunidad")} .fo-post::before{display:none!important}
  ${V("comunidad")} .fo-post h1{font-size:24px;font-weight:650;letter-spacing:-.02em}
  ${V("comunidad")} .fo-body{font-size:15px;line-height:1.6}
  ${V("comunidad")} .fo-rs{font-size:13px;font-weight:600;color:var(--muted);text-transform:none;letter-spacing:0}
  ${V("comunidad")} .fo-msgs{display:flex;flex-direction:column;gap:0}
  ${V("comunidad")} .fo-msg{border:0!important;border-bottom:1px solid var(--line)!important;border-radius:0!important;background:none!important;box-shadow:none!important;padding:14px 4px!important;margin:0!important}
  ${V("comunidad")} .fo-msg.clave{background:var(--ok-soft)!important;border-radius:12px!important;border-bottom:0!important;padding:14px 12px!important}
  ${V("comunidad")} .fo-msg .tx{font-size:15px;line-height:1.55}
  ${V("comunidad")} .fo-msg .hd span{font-size:13px;color:var(--muted)}
  ${V("comunidad")} .fo-pill{border:1px solid var(--line)!important;background:var(--surface)!important;color:var(--muted)!important;border-radius:999px!important;font-size:13px;font-weight:600;min-height:32px;box-shadow:none!important}
  ${V("comunidad")} .fo-pill[aria-pressed="true"]{border-color:var(--accent)!important;background:var(--accent-soft)!important;color:var(--accent)!important}
  ${V("comunidad")} .fo-pill.ok[aria-pressed="true"]{border-color:var(--ok)!important;background:var(--ok-soft)!important;color:var(--ok)!important}
  ${V("comunidad")} .fo-comp{border:1px solid var(--line)!important;border-radius:16px!important;box-shadow:none!important;background:var(--surface)!important}
  ${V("comunidad")} .fo-comp textarea{border:0;background:var(--surface-2);border-radius:12px;font-size:15px}
  ${V("comunidad")} .fo-estsel button{border:1px solid var(--line)!important;background:var(--surface)!important;color:var(--ink)!important;border-radius:999px!important;font-size:13px;font-weight:600;display:inline-flex;align-items:center;gap:6px;box-shadow:none!important}
  ${V("comunidad")} .fo-estsel button::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--ec);flex:none}
  ${V("comunidad")} .fo-estsel button[aria-pressed="true"]{border-color:var(--ink)!important;background:var(--ink)!important;color:var(--surface)!important}
  ${V("comunidad")} .fo-empty{border:1px dashed var(--line);border-radius:14px;background:var(--surface)}
  ${V("comunidad")} .fo-back{color:var(--accent);font-weight:600}
  @media (pointer:coarse){${V("comunidad")} .fo-pill{min-height:40px}}

  /* ================= EQUIPO (ventana) ================= */
  html.vis .modal.dmx-team .dmx-row{border-bottom:1px solid var(--line);padding:10px 0}
  html.vis .modal.dmx-team .dmx-row:last-child{border-bottom:0}
  html.vis .modal.dmx-team input,html.vis .modal.dmx-team select{min-height:44px;border-radius:10px;border:1px solid var(--line)}
  `;
  const st = document.createElement("style"); st.id = "visual-resto-css"; st.textContent = css; document.head.appendChild(st);

  /* ---------- textos de botones: la misma acción se llama igual ---------- */
  const TXT = {
    "Listo": "Hecho", "OK": "Hecho",
    "Eliminar": "Borrar", "Eliminar 🗑": "Borrar", "Eliminarla": "Borrarla",
    "+ Cliente": "Nuevo cliente", "+ Plantilla": "Nueva plantilla", "+ Sustitución": "Nueva sustitución",
    "Volver al dashboard": "Volver a Clientes", "Volver al Dashboard": "Volver a Clientes", "ver todo": "Ver todo", "+ Ejercicio": "+ Añadir ejercicio"
  };
  function rotulos(root) {
    (root || document).querySelectorAll("button, .btn").forEach(b => {
      if (b.dataset.vrTx) return;
      const tn = [...b.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim());
      if (tn.length !== 1 || [...b.children].some(e => e.tagName !== "svg" && e.tagName !== "SVG" && !e.classList.contains("bki"))) return;
      const t = tn[0].textContent.trim();
      let nt = TXT[t];
      if (!nt && /^＋\s?/.test(t)) nt = t.replace(/^＋\s?/, "+ ");
      if (nt && nt !== t) { tn[0].textContent = tn[0].textContent.replace(t, nt); b.dataset.vrTx = "1"; }
    });
  }
  let pend = false;
  const obs = new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; try { rotulos(); } catch (e) {} }); });
  function vista() { const v = (typeof S !== "undefined" && S.view) || ""; if (document.body.dataset.vrv !== v) document.body.dataset.vrv = v; }

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { vista(); rotulos(); } catch (e) { console.error("visual-resto.js", e); } return r; }; })(render);
  const arrancar = () => { vista(); rotulos(); obs.observe(document.body, { childList: true, subtree: true }); };
  if (document.body) arrancar(); else document.addEventListener("DOMContentLoaded", arrancar);
  window.DMvisResto = { rotulos, TXT };
})();
