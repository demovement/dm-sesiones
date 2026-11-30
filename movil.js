/* DE MOVEMENT book · experiencia en el móvil
   Pensado para usarse en sala con una mano:
   - Zonas táctiles de al menos 40-44 px (guía de Apple) en cabecera, filtros, iconos y botones pequeños.
   - Ventanas como «hojas» que suben desde abajo, con asa para cerrarlas deslizando.
   - Respuesta táctil al pulsar (sin el destello gris de Safari).
   - Dashboard: barra de fases fija para saltar a cada columna sin hacer scroll infinito.
   - Textos mínimos legibles y respeto a «Reducir movimiento». */
(function () {
  "use strict";
  const MQ = "(max-width:760px)";
  const st = document.createElement("style");
  st.textContent = `
  html{-webkit-text-size-adjust:100%}
  *{-webkit-tap-highlight-color:transparent}
  @media (hover:none){
    .btn:active,.gx-card:active,.ccard:active,.clrow:active,.fx-opt:active,.gx-dstep:active,.srow:active,.hrow:active,.wses:active,.bkrow:active,.alert:active,#tabs.tabs button:active,.fx-tabs button:active,.thbtn:active,.dmx-teambtn:active{transform:scale(.97);transition:transform .08s}
  }
  @media ${MQ}{
    /* cabecera: botones de 40 px */
    .top{padding-left:12px;padding-right:12px}
    .top-in{gap:6px!important}
    .thbtn,.dmx-teambtn,.mnubtn.bkav{width:40px!important;height:40px!important;font-size:15px}
    .thbtn .bki,.dmx-teambtn .bki{width:19px;height:19px}
    .save{margin:0 2px}
    /* controles segmentados y filtros */
    .seg button,.gx-seg span{min-height:38px;padding:6px 12px;font-size:14px}
    .seg{padding:3px}
    .fx-flt button{min-height:38px;padding:6px 12px;font-size:13.5px}
    .bkver select,#bk-ver{min-height:40px}
    /* iconos y botones pequeños */
    .iconbtn{width:40px;height:40px}
    .btn.sm{min-height:40px;padding:6px 12px}
    #main > .row .btn,.head .btn,.modal .btn,.gx-foot .btn,.fx-task .btn,.cqbox ~ .btn{min-height:44px}
    .lnk,.linkbtn{min-height:36px;display:inline-flex;align-items:center}
    .cdrag{padding:10px 6px}
    .fcard .fold{width:40px;height:40px}
    /* cabeceras de bloque que no se salen en pantallas estrechas */
    .fcard .fh{min-width:0}
    .fx-tt{flex:1 1 auto;min-width:0}
    .fx-tt h2{overflow-wrap:anywhere}
    .fcard .fmeta{min-width:0;max-width:42%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .fcard .fh > .spacer{display:none}
    /* barra de pasos del editor: se desliza en horizontal */
    .bbsteps{overflow-x:auto;max-width:100%;scrollbar-width:none;-webkit-overflow-scrolling:touch}
    .bbsteps::-webkit-scrollbar{display:none}
    .bbsteps > *{flex:none}
    .bbh{flex-wrap:wrap;row-gap:6px}
    .bbh .bbprog{flex:1 1 60px}
    /* cabecera del cliente: avatar y nombre arriba, datos debajo */
    .head.fx-id{display:grid!important;grid-template-columns:56px minmax(0,1fr);align-items:center;column-gap:12px}
    .head.fx-id > div[style]{min-width:0!important}
    .head.fx-id > .row:last-child{grid-column:1/-1;margin-top:4px}
    .head.fx-id .fx-avatar{width:56px;height:56px;font-size:20px;align-self:start}
    /* chips de objetivos del plan del mes: que el texto largo salte de línea */
    .objchip{max-width:100%;white-space:normal!important;flex-wrap:wrap;min-width:0;border-radius:14px!important}
    .objchips{min-width:0}
    /* cabecera del cliente en 320 px: perfil, fase y edad en una sola línea si caben */
    .head.fx-id .row.small{flex-wrap:wrap;gap:6px}
    /* columnas de bloques y filas de sesiones: que nunca empujen la pantalla hacia los lados */
    .fgrid > .fcol,.fcard,.fcard .fb{min-width:0}
    .srow{grid-template-columns:62px minmax(0,1fr) auto!important}
    .srow .t,.srow .t *{overflow-wrap:anywhere}
    /* «Cómo llega hoy»: título y botones saltan de línea en vez de cortarse */
    .llega > .row{flex-wrap:wrap;row-gap:6px}
    /* textos mínimos */
    .hv-pf,.mbadge,.htag,.tag{font-size:11.5px!important}
    /* tarjetas de cliente del Dashboard algo más compactas */
    .ccard{padding:12px}
    .board{gap:14px!important}
    /* hojas (ventanas) que suben desde abajo */
    .modal-bg{align-items:end!important;place-items:end center!important;padding:0!important;animation:bkFade .2s ease}
    .modal-bg .modal{width:100%!important;max-width:100%!important;max-height:92vh;overflow:auto;border-radius:22px 22px 0 0!important;
      padding:26px 18px calc(18px + env(safe-area-inset-bottom))!important;animation:bkUp .28s cubic-bezier(.2,.8,.2,1);position:relative;overscroll-behavior:contain}
    .modal-bg .modal::before{content:"";position:absolute;top:8px;left:50%;width:40px;height:5px;margin-left:-20px;border-radius:3px;background:var(--line)}
    .modal-bg .modal > .row:last-child{flex-wrap:wrap}
    .modal-bg .modal > .row:last-child .btn{flex:1 1 auto;min-height:48px}
    .modal-bg .modal > .row:last-child .spacer{display:none}
    .modal input,.modal select,.modal textarea{min-height:44px}
    /* barra de fases del Dashboard */
    .bk-phj{position:sticky;top:var(--navh,58px);z-index:7;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:12px -16px 0;padding:8px 16px;
      background:color-mix(in srgb,var(--bg) 88%,transparent);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
    .bk-phj::-webkit-scrollbar{display:none}
    .bk-phj button{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:38px;border:1px solid var(--line);background:var(--surface);border-radius:999px;padding:4px 12px;font:inherit;font-size:13.5px;font-weight:650;color:var(--ink);cursor:pointer}
    .bk-phj button i{width:9px;height:9px;border-radius:3px;background:var(--k)}
    .bk-phj button b{font-variant-numeric:tabular-nums;color:var(--muted);font-weight:700}
    .bk-phj button.on{background:color-mix(in srgb,var(--k) 16%,var(--surface));border-color:color-mix(in srgb,var(--k) 55%,var(--line))}
    .board > .col{scroll-margin-top:calc(var(--navh,58px) + 64px)}
  }
  @media (max-width:420px){.cdrag{display:none!important}.fcard .fh{padding-left:12px}}
  @keyframes bkUp{from{transform:translateY(100%)}to{transform:none}}
  @keyframes bkFade{from{background:rgba(10,10,14,0)}}
  @media (prefers-reduced-motion:reduce){.modal-bg,.modal-bg .modal{animation:none!important}}`;
  document.head.appendChild(st);
  const movil = () => matchMedia(MQ).matches;

  /* ---------- cerrar la hoja deslizando hacia abajo ---------- */
  let drag = null;
  document.addEventListener("touchstart", e => {
    if (!movil()) return; const m = e.target.closest && e.target.closest(".modal-bg .modal"); if (!m) return;
    const t = e.touches[0], r = m.getBoundingClientRect();
    if (t.clientY - r.top > 44 && m.scrollTop > 0) return; // solo desde el asa o con la hoja arriba del todo
    if (t.clientY - r.top > 44 && e.target.closest("input,textarea,select,button")) return;
    drag = { m, y0: t.clientY, dy: 0 };
  }, { passive: true });
  document.addEventListener("touchmove", e => {
    if (!drag) return; drag.dy = Math.max(0, e.touches[0].clientY - drag.y0);
    if (drag.dy > 4) { drag.m.style.transition = "none"; drag.m.style.transform = `translateY(${drag.dy}px)`; }
  }, { passive: true });
  document.addEventListener("touchend", () => {
    if (!drag) return; const { m, dy } = drag; drag = null;
    if (dy > 110) { m.style.transition = "transform .18s ease"; m.style.transform = "translateY(100%)"; setTimeout(() => { const bg = m.closest(".modal-bg"); if (bg && bg.closest("#modal")) closeModal(); else if (bg) bg.remove(); }, 170); }
    else { m.style.transition = "transform .2s ease"; m.style.transform = ""; }
  });

  /* ---------- Dashboard: barra de fases ---------- */
  let obs = null;
  function barraFases() {
    if (S.view !== "panel" || !movil()) return;
    const board = $("#board"); if (!board) return;
    const cols = [...board.querySelectorAll(":scope > .col")].filter(c => !c.classList.contains("colempty") && c.offsetParent);
    let bar = $("#bk-phj");
    if (cols.length < 2) { if (bar) bar.remove(); return; }
    const info = cols.map((c, i) => { if (!c.id) c.id = "bkcol-" + i; const h = c.querySelector(".col-h h3"); const n = c.querySelector(".col-h .n"); const ph = c.querySelector(".col-h .ph");
      return { id: c.id, t: h ? h.textContent.replace(/^Fase \d · /, "").replace(/ · .*$/, "") : "", n: n ? n.textContent : "", k: ph ? getComputedStyle(ph).backgroundColor : "var(--accent)" }; });
    const html = info.map(x => `<button type="button" data-col="${x.id}" style="--k:${x.k}"><i></i>${esc(x.t)}<b>${esc(x.n)}</b></button>`).join("");
    if (!bar) { bar = document.createElement("nav"); bar.id = "bk-phj"; bar.className = "bk-phj"; bar.setAttribute("aria-label", "Ir a una fase"); board.before(bar);
      bar.addEventListener("click", e => { const b = e.target.closest("button[data-col]"); if (!b) return; const c = document.getElementById(b.dataset.col); if (c) c.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "start" }); }); }
    if (bar.dataset.h !== html) { bar.innerHTML = html; bar.dataset.h = html; }
    if (obs) obs.disconnect();
    obs = new IntersectionObserver(ents => {
      ents.forEach(en => { if (en.isIntersecting) { bar.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.col === en.target.id)); const on = bar.querySelector(".on"); if (on) on.scrollIntoView({ block: "nearest", inline: "center" }); } });
    }, { rootMargin: "-45% 0px -50% 0px" });
    cols.forEach(c => obs.observe(c));
  }
  renderBoard = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { barraFases(); } catch (e) { console.error(e); } return r; }; })(renderBoard);
  matchMedia(MQ).addEventListener("change", () => { if (S.view === "panel") render(); });

  /* ---------- «+ Cliente» destacado en la lista de clientes ---------- */
  render = (function (prev) {
    return function (...a) {
      const r = prev.apply(this, a);
      try { if (S.view === "clientes") { const b = document.querySelector('#main > .row:first-child [data-act="new-client"]'); if (b) b.classList.add("primary"); } } catch (e) {}
      return r;
    };
  })(render);
})();
