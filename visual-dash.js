/* visual-dash.js — FASE 4 de la nueva línea visual: DASHBOARD y HOY (se carga justo después de visual-ficha.js).
   Solo cambia el aspecto y la colocación: no toca datos, campos ni base de datos.
   Quitar su <script> de index.html deja el Dashboard y Hoy como estaban (con la base de visual.js).

   Dashboard: título corto, «Clientes de» y «Nuevo» (botón principal) en una línea. Tarjeta «Hoy» tranquila: cada
   apartado (Avisos, Celebrar, Incidencias, Viernes, Cumpleaños) es una etiqueta con su número, en rojo solo si es
   urgente; al abrir uno se pliegan los demás (lo sigue haciendo dashboard.js). Filtros y saltos a cada fase como
   etiquetas finas. Tarjetas de cliente limpias: punto de estado, nombre, READ/AFS y UN dato clave (el aviso más
   importante o la última sesión); los compartidos llevan una marca discreta. Columnas de fase con título y número.
   Hoy: lista como la de Registrar (hueco, nombre, plantilla y estado: ✓ verde hecha, círculo vacío pendiente,
   ámbar sin registrar). Sin sesiones: mensaje tranquilo con acceso a los clientes para planificar. */
(function () {
  "use strict";
  if (!document.documentElement.classList.contains("vis")) return; // necesita la base de visual.js

  const css = `
  /* ================= DASHBOARD ================= */
  body.vis-dash #main > .row:first-child{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px}
  body.vis-dash #main > .row:first-child h1{margin:0;font-size:28px;letter-spacing:-.02em}
  body.vis-dash #main > .row:first-child .bkver{font-weight:500;color:var(--muted)}
  body.vis-dash #main > .row:first-child .bkver select{min-height:40px;border-radius:10px!important;border:1px solid var(--line);background-color:var(--surface);font-weight:600}
  body.vis-dash #main > .row:first-child .btn.ghost{color:var(--muted)}
  body.vis-dash #main > .row:first-child .fx-new{padding:0 18px}

  /* tarjeta «Hoy» */
  body.vis-dash .dh{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin:16px 0 14px;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:var(--surface)}
  body.vis-dash .dh-h{margin:0;gap:8px}
  body.vis-dash .dh-h b{font-size:15px;font-weight:650}
  body.vis-dash .dh-h small{font-size:13px;color:var(--muted)}
  body.vis-dash .dh-c{display:flex!important;flex-wrap:wrap;gap:8px;flex:1 1 auto}
  body.vis-dash .dh-c button{min-height:36px;padding:4px 12px;gap:7px;border:1px solid var(--line);background:var(--surface);border-radius:999px;
    font-size:15px;font-weight:600;color:var(--ink);justify-content:flex-start}
  body.vis-dash .dh-c button .ico{display:none}
  body.vis-dash .dh-c button i{min-width:0;height:auto;padding:0;border-radius:0;background:none!important;color:var(--muted);
    font-family:var(--f-num);font-size:15px;font-weight:600}
  body.vis-dash .dh-c button small{font-size:13px;font-weight:500;color:var(--muted)}
  body.vis-dash .dh-c button:hover{border-color:var(--grey)}
  body.vis-dash .dh-c button.urg{border-color:color-mix(in srgb,var(--vf-bad) 35%,var(--line));background:var(--vf-bad-soft)}
  body.vis-dash .dh-c button.urg i,body.vis-dash .dh-c button.urg small{color:var(--vf-bad)!important}
  body.vis-dash .dh-c button.urg::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--vf-bad);flex:none}
  body.vis-dash .dh-c button[aria-expanded="true"]{background:var(--ink);border-color:var(--ink);color:var(--surface)}
  body.vis-dash .dh-c button[aria-expanded="true"] i,body.vis-dash .dh-c button[aria-expanded="true"] small{color:var(--surface)!important;opacity:.8}
  body.vis-dash .dh-ok{font-size:15px}
  @media (pointer:coarse){body.vis-dash .dh-c button{min-height:44px}}

  /* filtros y saltos a fases */
  body.vis-dash .toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:6px}
  body.vis-dash .toolbar .seg{display:flex;flex-wrap:wrap;gap:6px;background:none!important;border:0!important;padding:0!important;box-shadow:none!important}
  body.vis-dash .toolbar .seg button{min-height:34px;padding:3px 13px;border:1px solid var(--line)!important;border-radius:999px!important;background:var(--surface)!important;
    color:var(--muted)!important;font-size:13px;font-weight:600;box-shadow:none!important}
  body.vis-dash .toolbar .seg button[aria-pressed="true"]{background:var(--ink)!important;border-color:var(--ink)!important;color:var(--surface)!important}
  body.vis-dash .toolbar #count{font-family:var(--f-num);color:var(--muted)}
  @media (pointer:coarse){body.vis-dash .toolbar .seg button{min-height:40px}}
  body.vis-dash .bk-phj{background:color-mix(in srgb,var(--bg) 94%,transparent)!important;border-bottom:1px solid var(--line);box-shadow:none!important}
  body.vis-dash .bk-phj button{min-height:34px;padding:3px 12px;border:1px solid var(--line);background:var(--surface);font-size:13px;font-weight:600}
  body.vis-dash .bk-phj button i{width:7px;height:7px;border-radius:50%}
  body.vis-dash .bk-phj button b{font-family:var(--f-num);font-weight:600}
  body.vis-dash .bk-phj button.on{background:var(--ink);border-color:var(--ink);color:var(--surface)}
  body.vis-dash .bk-phj button.on b{color:var(--surface);opacity:.75}

  /* columnas de fase */
  body.vis-dash .board{gap:14px}
  body.vis-dash .board > .col{background:transparent!important;border:0!important;border-radius:0;padding:0;gap:8px;box-shadow:none!important}
  body.vis-dash .board > .col .col-h{padding:4px 2px 8px;border-bottom:1px solid var(--line);margin-bottom:2px;gap:8px}
  body.vis-dash .board > .col .col-h .ph{width:8px;height:8px;border-radius:50%}
  body.vis-dash .board > .col .col-h h3{font-size:15px;font-weight:650;margin:0}
  body.vis-dash .board > .col .col-h .n{font-family:var(--f-num);font-size:15px;font-weight:600;color:var(--muted);background:none;padding:0}
  body.vis-dash .board > .col .empty{border:1px dashed var(--line);border-radius:12px;background:none;color:var(--muted);font-size:13px}
  body.vis-dash .cj-grid{gap:8px}
  body.vis-dash #old .olds{border:1px solid var(--line);border-radius:14px;background:var(--surface)}

  /* tarjetas de cliente */
  body.vis-dash .ccard{gap:6px;padding:12px 13px;border:1px solid var(--line);border-radius:12px;background:var(--surface);box-shadow:none!important}
  body.vis-dash .ccard:hover{border-color:var(--grey)}
  body.vis-dash .ccard:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
  body.vis-dash .ccard .nm{gap:8px;font-size:15px;font-weight:600;color:var(--ink)}
  body.vis-dash .ccard .nm .cn{color:var(--ink)!important}
  body.vis-dash .ccard .nm .dot{width:8px;height:8px;margin-top:6px}
  body.vis-dash .ccard .nm .dot:not(.verde):not(.amarillo):not(.rojo):not(.dolor){background:var(--grey)}
  body.vis-dash .ccard .ccpct{display:none!important}
  body.vis-dash .ccard .chips .chip{display:none!important}
  body.vis-dash .ccard .chips .pill{font-size:13px;font-weight:600;padding:1px 8px;border-radius:999px}
  body.vis-dash .ccard .chips:not(:has(.pill)){display:none}
  body.vis-dash .ccard .nm > .pill{flex:none;margin-left:auto;font-size:13px;font-weight:600;padding:1px 8px;border-radius:999px;line-height:1.4}
  body.vis-dash .ccard[data-vk] > :is(.meta,.flag,.bdline,.cjmini,.sustline):not(.vk){display:none!important}
  body.vis-dash .ccard .meta{font-size:13px;color:var(--muted)}
  body.vis-dash .ccard .flag.vk{font-size:13px;font-weight:500;color:var(--warn);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  body.vis-dash .ccard .sustline.vk,body.vis-dash .ccard .bdline.vk{font-size:13px;color:var(--muted)}
  body.vis-dash .ccard .cjmini.vk{font-size:13px;color:var(--muted)}
  .vd4-sh{flex:none;display:inline-grid;place-items:center;width:20px;height:20px;margin-top:1px;border-radius:50%;background:var(--surface-2);color:var(--muted)}
  .vd4-sh svg{width:13px;height:13px}
  body.vis-dash .ccard .vd4-hide{display:none!important}
  body.vis-dash .ccard .bkown{font-size:13px;font-weight:500;color:var(--muted)}

  /* botón flotante «Registrar» */
  html.vis .fabnext{background:var(--vis-acc-fill)!important;color:var(--vis-acc-fill-ink)!important;border-radius:16px;box-shadow:0 10px 24px -10px rgba(20,21,26,.45)!important;padding:9px 16px}
  html.vis .fabnext small{font-size:13px;opacity:.85}
  html.vis .fabnext span{font-family:var(--f-num)}
  html.vis .fabnext.mini{border-radius:50%}

  @media (max-width:760px){
    body.vis-dash #main > .row:first-child h1{flex:1 1 auto!important;flex-basis:auto!important;font-size:24px}
    body.vis-dash #main > .row:first-child .fx-new{flex:none!important;order:1}
    body.vis-dash #main > .row:first-child .bkver{order:3;flex-basis:100%}
    body.vis-dash #main > .row:first-child .bkver select{flex:1;min-width:0}
    body.vis-dash .dh{padding:10px 12px;gap:8px}
    body.vis-dash .dh-h{flex-basis:100%}
    body.vis-dash .dh-c button small{display:none}
  }

  /* ================= HOY ================= */
  body.vis-hoy #main > .row:first-child h1{font-size:28px;letter-spacing:-.02em}
  body.vis-hoy .bkver,body.vis-dash .bkver{white-space:nowrap}
  body.vis-hoy .bkver select,body.vis-dash .bkver select{white-space:normal}
  body.vis-hoy .hsec{border:0!important;background:none!important;box-shadow:none!important;padding:0!important}
  body.vis-hoy .hsec.hv2 > h2,body.vis-hoy .hsec-week > .row h2{font-size:17px;font-weight:650}
  body.vis-hoy .hv-cnt{font-family:var(--f-num);font-size:13px;font-weight:600}
  body.vis-hoy .hv-hint{font-size:13px}
  body.vis-hoy .hv2 .hlist,body.vis-hoy .hv2 .hvlist{border:1px solid var(--line);border-radius:14px;background:var(--surface);box-shadow:none!important}
  body.vis-hoy .hv2 .srow.hrow{grid-template-columns:auto minmax(0,1fr) auto!important;min-height:64px;gap:12px!important;background:var(--surface)!important}
  body.vis-hoy .hv2 .hwrap,body.vis-hoy .hv2 .hvlist > .swrap{border-bottom-color:var(--line)}
  body.vis-hoy .hv2 .hgrip{color:var(--grey)}
  .vh-ck{width:26px;height:26px;border-radius:50%;border:2px solid var(--grey);display:grid;place-items:center;flex:none;color:#fff;font-size:13px;font-weight:700;line-height:1}
  .vh-ck.ok{background:var(--ok);border-color:var(--ok)}
  .vh-ck.no{border-color:var(--warn);background:var(--warn-soft);color:var(--warn)}
  body.vis-hoy .hv-nm{font-size:17px;font-weight:600}
  body.vis-hoy .hv-l2{gap:8px}
  body.vis-hoy .hv-slot{font-family:var(--f-num);font-size:13px;font-weight:600;color:var(--muted)}
  body.vis-hoy .hv-ses{font-size:13px;color:var(--muted)}
  body.vis-hoy .hv-pf{font-size:13px;font-weight:600;letter-spacing:0;padding:1px 8px;border-radius:999px}
  body.vis-hoy .hv-pf.read{background:var(--surface-2);color:var(--ink)}
  body.vis-hoy .hv-pf.afs{background:var(--accent-soft);color:var(--accent)}
  body.vis-hoy .hv-ph{font-size:13px;font-weight:500;color:var(--muted);opacity:1}
  body.vis-hoy .hv-z{font-size:13px;font-weight:600;color:var(--warn)}
  body.vis-hoy .hv-dt{font-family:var(--f-num);font-size:13px;font-weight:600;color:var(--warn)}
  body.vis-hoy .hv-sep{display:none}
  body.vis-hoy .hv-go{width:auto;height:auto;background:none!important;color:var(--grey)!important;font-size:20px;font-weight:500}
  body.vis-hoy .hdone{background:var(--ok-soft);color:var(--ok);font-size:13px;font-weight:600;border-radius:10px}
  body.vis-hoy .hallok{font-size:15px}
  /* sin sesiones hoy */
  .vh-empty{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:18px;border:1px dashed var(--line);border-radius:14px;background:var(--surface)}
  .vh-empty .t{flex:1 1 220px;min-width:0}
  .vh-empty b{display:block;font-size:15px;font-weight:600;color:var(--ink)}
  .vh-empty span{font-size:13px;color:var(--muted)}
  /* semana */
  body.vis-hoy .hsec-week{margin-top:6px}
  body.vis-hoy .hsec-week .week{border:1px solid var(--line);border-radius:14px;background:var(--surface);overflow:hidden}
  body.vis-hoy .hsec-week .wday{background:var(--surface);box-shadow:none}
  body.vis-hoy .hsec-week .wday.today{background:var(--accent-soft)}
  body.vis-hoy .bdays{border:1px solid var(--line);border-radius:14px;background:var(--surface);box-shadow:none}
  @media (max-width:760px){
    body.vis-hoy #main > .row:first-child h1{font-size:24px}
    body.vis-hoy .hv2 .srow.hrow{padding:10px 12px!important;gap:10px!important}
    body.vis-hoy .hv-l2{flex-wrap:wrap}
    body.vis-hoy .hv-l2 > .hv-ses{flex-basis:100%;margin-left:0;padding-left:0;text-align:left}
  }`;
  const st = document.createElement("style"); st.id = "visual-dash-css"; st.textContent = css; document.head.appendChild(st);

  const SH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
  const KEY = [".flag", ".sustline", ".cjmini", ".bdline", ".meta"]; // del más importante al menos

  function tarjetas(root) {
    (root || document).querySelectorAll("#main .ccard").forEach(card => {
      if (!card.dataset.vk) {
        const k = KEY.map(s => card.querySelector(":scope > " + s)).find(Boolean);
        card.querySelectorAll(":scope > .vk").forEach(x => x.classList.remove("vk"));
        if (k) { k.classList.add("vk"); card.dataset.vk = "1"; }
      }
      const nm = card.querySelector(".nm");
      // READ / AFS / CANJEO en la misma línea que el nombre
      const pill = card.querySelector(":scope > .chips > .pill");
      if (nm && pill) nm.appendChild(pill);
      // compartido: book.js pone la línea «👥 Compartido con …»; aquí queda como marca discreta (el texto, al pasar el ratón)
      const own = [...card.querySelectorAll(".bkown.sub")].find(x => /Compartido con/.test(x.textContent));
      if (nm && own && !nm.querySelector(".vd4-sh")) {
        const t = own.textContent.replace(/^[^A-Za-zÁÉÍÓÚ]+/, "").trim();
        (nm.querySelector(".cn") || nm).insertAdjacentHTML(nm.querySelector(".cn") ? "afterend" : "beforeend", `<span class="vd4-sh" title="${esc(t)}" aria-label="${esc(t)}">${SH}</span>`);
        (own.parentElement && own.parentElement !== card ? own.parentElement : own).classList.add("vd4-hide");
      }
    });
  }

  function dash() {
    const h1 = document.querySelector("#main > .row:first-child h1");
    if (h1 && h1.textContent.trim() === "Dashboard clientes") h1.textContent = "Dashboard";
    tarjetas();
  }

  function hoy() {
    const m = document.getElementById("main"); if (!m) return;
    // filas: estado a la izquierda y hueco (orden del día)
    let i = 0;
    m.querySelectorAll(".hsec-hoy .srow.hrow").forEach(btn => {
      const s = S.sessions[btn.dataset.id]; if (!s) return;
      if (s.estado === "plan") i++;
      if (btn.querySelector(":scope > .vh-ck")) return;
      const done = s.estado === "hecha", no = !done && s.estado !== "plan";
      btn.insertAdjacentHTML("afterbegin", `<span class="vh-ck${done ? " ok" : no ? " no" : ""}" aria-hidden="true">${done ? "✓" : no ? "!" : ""}</span>`);
      const l2 = btn.querySelector(".hv-l2");
      if (l2 && s.estado === "plan") l2.insertAdjacentHTML("afterbegin", `<span class="hv-slot" title="Orden en tu día">${i}º</span>`);
    });
    m.querySelectorAll(".hsec-pend .srow.hrow").forEach(btn => {
      if (btn.querySelector(":scope > .vh-ck")) return;
      btn.insertAdjacentHTML("afterbegin", `<span class="vh-ck no" aria-hidden="true">!</span>`);
    });
    // sin sesiones hoy
    const sec = m.querySelector(".hsec-hoy");
    if (sec && !sec.querySelector(".srow.hrow, .hallok, .vh-empty")) {
      const p = sec.querySelector(":scope > p.muted");
      if (p) {
        p.outerHTML = `<div class="vh-empty"><div class="t"><b>Hoy no hay sesiones planificadas.</b><span>Se planifican desde la ficha de cada cliente, con «Planificar mes».</span></div><button class="btn" data-act="nav" data-v="panel">Ir a mis clientes</button></div>`;
        sec.querySelectorAll(":scope > .hv-hint").forEach(x => x.remove());
      }
    }
  }

  function aplicar() {
    const B = document.body;
    B.classList.toggle("vis-dash", S.view === "panel");
    B.classList.toggle("vis-hoy", S.view === "hoy");
    if (S.view === "panel") dash();
    else if (S.view === "hoy") hoy();
  }

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { aplicar(); } catch (e) { console.error("visual-dash.js", e); } return r; }; })(render);
  if (typeof renderBoard === "function") renderBoard = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { if (S.view === "panel") tarjetas(); } catch (e) { console.error("visual-dash.js", e); } return r; }; })(renderBoard);
  window.DMvisDash = { aplicar };
})();
