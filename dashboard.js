/* DE MOVEMENT book · Lo que puede esperar, en Hoy (antes, la tarjeta «Hoy» de Fases; se movió en la fase 5 de UX)
   - `DMdh.lineas(bd)`: una línea por cada cosa (Avisos de clientes, Incidencias, Viernes, Logros y cumpleaños) para
     «Cuando tengas un momento» (visual-dash.js). «Ver» (`dh-tog`) abre su detalle debajo; solo uno a la vez (S.dh.open, no se guarda).
     El detalle lo dan ficha.js (DMavisos), incidencias.js (DMinc) y hitos.js (DMhitos).
   - `DMdh.abrir(k)`: va a Hoy con ese detalle abierto (lo usan Centro y el aviso urgente).
   - Botón flotante «Registrar» (en Clientes): las listas dejan sitio debajo para que no tape la última fila, y al bajar se encoge. */
(function () {
  "use strict";
  S.dh = S.dh || { open: "" };
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const cuenta = (h, re) => (h.match(re) || []).length;

  const st = document.createElement("style");
  st.textContent = `
  @media (max-width:760px){
    body.con-fab #main{padding-bottom:calc(170px + env(safe-area-inset-bottom))!important}
    .fabnext{transition:padding .18s,width .18s,height .18s,border-radius .18s}
    .fabnext.mini{width:58px;height:58px;padding:0!important;justify-content:center;border-radius:50%}
    .fabnext.mini small,.fabnext.mini b{display:none!important}
    .fabnext.mini span{font-size:22px}
  }
  @media (prefers-reduced-motion:reduce){.fabnext{transition:none}}`;
  document.head.appendChild(st);

  function lineas(bd) {
    const L = [], add = (k, t, s, html) => { const ab = S.dh.open === k;
      L.push({ k, r: t, t, s: esc(s), x: ab ? html() : "", b: `<button type="button" class="btn" data-act="dh-tog" data-k="${k}" aria-expanded="${ab}" aria-label="${ab ? "Cerrar" : "Ver"}: ${esc(t)}">${ab ? "Cerrar" : "Ver"}</button>` }); };
    if (window.DMavisos) { const d = DMavisos.datos(), f = pl(d.fichas, "ficha incompleta", "fichas incompletas");
      if (d.n) add("avisos", pl(d.n, "aviso de clientes", "avisos de clientes"), [d.urg.length ? pl(d.urg.length, "urgente", "urgentes") : "", d.fichas ? f : ""].filter(Boolean).join(" · "), DMavisos.html);
      else if (d.fichas) add("avisos", f, "", DMavisos.html);
      else if (d.quitados) add("avisos", "Avisos de clientes", pl(d.quitados, "quitado", "quitados"), DMavisos.html); }
    if (window.DMinc) { const eq = !!(S.inc && S.inc.todo) && typeof dmAdmin === "function" && dmAdmin(), P = DMinc.pendientes(eq);
      if (P.length) add("incid", `${pl(P.length, "incidencia", "incidencias")}${eq ? " del equipo" : ""} por pasar a Notion`, [...new Set(P.map(x => x.cliente || "").filter(Boolean))].slice(0, 3).join(" · "), DMinc.tarjeta);
      const v = DMinc.viernes(); if (v) add("viernes", "Es viernes: actualiza tus incidencias abiertas", "", () => v); }
    const h = window.DMhitos ? DMhitos.tarjeta() : "", nh = cuenta(h, /class="hi-row"/g), nb = bd ? bd.querySelectorAll(".bday").length : 0;
    if (nh || nb) add("celebrar", [nh ? pl(nh, "logro", "logros") : "", nb ? pl(nb, "cumpleaños", "cumpleaños") : ""].filter(Boolean).join(" y ") + " 🎉", "", () => h + (bd ? bd.outerHTML : ""));
    if (S.dh.open && !L.some(x => x.k === S.dh.open)) S.dh.open = "";
    return L;
  }
  const boton = k => document.querySelector(`[data-act="dh-tog"][data-k="${k}"]`);
  A["dh-tog"] = el => { const k = el.dataset.k; S.dh.open = S.dh.open === k ? "" : k; render(); const b = boton(k); if (b) b.focus({ preventScroll: true }); };
  function abrir(k) { S.ce = false; S.vhMom = true; S.dh.open = k; go("hoy"); const b = boton(k); if (!b) return; b.focus({ preventScroll: true }); scrollTo(0, Math.max(0, b.closest("li").getBoundingClientRect().top + scrollY - 90)); }

  // botón flotante: sitio debajo de las listas y se encoge al bajar
  let ultY = 0;
  addEventListener("scroll", () => { const f = document.getElementById("fabnext"); const y = scrollY; if (f) { if (y > 140 && y > ultY + 6) f.classList.add("mini"); else if (y < ultY - 6 || y < 140) f.classList.remove("mini"); } ultY = y; }, { passive: true });
  function fab() { document.body.classList.toggle("con-fab", !!document.getElementById("fabnext")); }

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { fab(); } catch (e) { console.error(e); } return r; }; })(render);
  window.DMdh = { lineas, abrir };
})();
