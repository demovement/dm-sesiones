/* DE MOVEMENT book · Dashboard ligero (paso 1 de la auditoría de UX)
   - Tarjeta «Hoy» bajo el título: un botón por cada cosa del día (Avisos, Celebrar, Incidencias, Viernes, Cumpleaños)
     con su número. Al tocarlo se abre su apartado justo debajo; los demás quedan plegados. Así el tablero de fases
     sube a la primera pantalla. Si hay avisos urgentes, su botón sale en rojo con cuántos son.
   - Botón flotante «Registrar»: las listas dejan sitio debajo para que no tape la última fila, y al bajar se encoge a un círculo.
   Los apartados los pintan otros archivos (ficha.js, hitos.js, incidencias.js, index.html): aquí solo se ocultan o muestran. */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  S.dh = S.dh || { open: "" };
  const SECC = [
    { k: "avisos", t: "Avisos", i: "alert", sel: "#main > #alerts" },
    { k: "celebrar", t: "Celebrar", e: "🎉", sel: "#main > .hi-card" },
    { k: "incid", t: "Incidencias", i: "alert", sel: "#main > .inc-card:not(.vie)" },
    { k: "viernes", t: "Viernes", i: "calendar", sel: "#main > .inc-card.vie" },
    { k: "cumple", t: "Cumpleaños", e: "🎂", sel: "#main > .bdays" }
  ];
  const num = el => { const m = String((el && el.textContent) || "").match(/\d+/); return m ? +m[0] : 0; };
  function datos(k, el) {
    if (!el) return null;
    if (k === "avisos") {
      const n = num(el.querySelector(".fx-avh .n")); const urg = num(el.querySelector('.fx-flt [data-v="alta"] b'));
      const fichas = num(el.querySelector(".fincbox b")); if (!n && !fichas) return null;
      return { n, urg, sub: urg ? `${urg} urgente${urg > 1 ? "s" : ""}` : fichas ? `${fichas} fichas` : "" };
    }
    if (k === "celebrar") { const n = el.querySelectorAll(".hi-row").length; return n ? { n } : null; }
    if (k === "incid") { const n = el.querySelectorAll(".inc-l li").length; return n ? { n, urg: n, sub: "a Notion" } : null; }
    if (k === "viernes") return { n: 0, sub: "actualizar" };
    if (k === "cumple") { const n = el.querySelectorAll(".bday").length; return n ? { n } : null; }
    return null;
  }

  const st = document.createElement("style");
  st.textContent = `
  .dh{margin:10px 0 14px;border:1px solid var(--line);background:var(--surface);border-radius:16px;padding:10px 12px}
  .dh-h{display:flex;align-items:baseline;gap:8px;margin:0 2px 8px}
  .dh-h b{font-size:15px}
  .dh-h small{color:var(--muted);font-size:13px}
  .dh-c{display:flex;gap:8px;flex-wrap:wrap}
  .dh-c button{display:inline-flex;align-items:center;gap:8px;border:1.5px solid var(--line);background:var(--surface-2);border-radius:999px;padding:6px 12px 6px 8px;min-height:42px;font:inherit;font-size:14px;font-weight:700;color:var(--ink);cursor:pointer;transition:background .15s,border-color .15s}
  .dh-c button .ico{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--surface);font-size:15px;line-height:1}
  .dh-c button .ico .bki{width:16px;height:16px}
  .dh-c button i{font-style:normal;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:var(--ink);color:var(--surface);font-size:12px;font-weight:800;display:inline-grid;place-items:center;font-variant-numeric:tabular-nums}
  .dh-c button small{font-size:12.5px;font-weight:650;color:var(--muted)}
  .dh-c button.urg{border-color:color-mix(in srgb,var(--bad) 55%,var(--line));background:color-mix(in srgb,var(--bad) 8%,var(--surface))}
  .dh-c button.urg i{background:var(--bad);color:#fff}
  .dh-c button.urg small{color:var(--bad)}
  .dh-c button[aria-expanded="true"]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--surface))}
  .dh-c button[aria-expanded="true"] .ico{background:var(--accent);color:#fff}
  .dh-ok{display:flex;align-items:center;gap:8px;color:var(--muted);font-size:14px;margin:0 2px}
  .dh-ok .bki{color:var(--ok)}
  .dh-off{display:none!important}
  #main > .dh-sel{margin-top:0}
  @media (max-width:760px){
    body.con-fab #main{padding-bottom:calc(170px + env(safe-area-inset-bottom))!important}
    .dh-c{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
    .dh-c button{justify-content:flex-start;min-width:0}
    .dh-c button small{display:none}
    .dh-c button > span:not(.ico){min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .fabnext{transition:padding .18s,width .18s,height .18s,border-radius .18s}
    .fabnext.mini{width:58px;height:58px;padding:0!important;justify-content:center;border-radius:50%}
    .fabnext.mini small,.fabnext.mini b{display:none!important}
    .fabnext.mini span{font-size:22px}
  }
  @media (prefers-reduced-motion:reduce){.fabnext{transition:none}}`;
  document.head.appendChild(st);

  function aplicar() {
    if (S.view !== "panel") return; const m = $("#main"); if (!m) return;
    const items = SECC.map(s => { const el = m.querySelector(s.sel); return { ...s, el, d: datos(s.k, el) }; });
    let bar = m.querySelector(":scope > .dh");
    if (!bar) { bar = document.createElement("section"); bar.className = "dh"; bar.setAttribute("aria-label", "Hoy"); const r = m.querySelector(":scope > .row"); if (r) r.after(bar); else m.prepend(bar); }
    const hay = items.filter(x => x.d);
    if (S.dh.open && !hay.some(x => x.k === S.dh.open)) S.dh.open = "";
    const html = `<div class="dh-h"><b>Hoy</b><small>${esc(new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }))}</small></div>`
      + (hay.length ? `<div class="dh-c" role="group" aria-label="Lo de hoy">${hay.map(x => `<button type="button" class="${x.d.urg ? "urg" : ""}" data-act="dh-tog" data-k="${x.k}" aria-expanded="${S.dh.open === x.k}"><span class="ico">${x.e ? x.e : ic(x.i, 16)}</span><span>${x.t}</span>${x.d.n ? `<i>${x.d.n}</i>` : ""}${x.d.sub ? `<small>${esc(x.d.sub)}</small>` : ""}</button>`).join("")}</div>`
        : `<p class="dh-ok">${ic("check", 18)} Todo en orden: sin avisos pendientes.</p>`);
    if (bar.dataset.h !== html) { bar.innerHTML = html; bar.dataset.h = html; }
    items.forEach(x => { if (!x.el) return; const abierto = S.dh.open === x.k; x.el.classList.toggle("dh-off", !abierto); x.el.classList.toggle("dh-sel", abierto); });
  }
  A["dh-tog"] = el => { const k = el.dataset.k; S.dh.open = S.dh.open === k ? "" : k; aplicar(); const x = SECC.find(s => s.k === S.dh.open); if (x) { const t = document.querySelector(x.sel); if (t && t.getBoundingClientRect().top > innerHeight * .8) t.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); } };

  // botón flotante: sitio debajo de las listas y se encoge al bajar
  let ultY = 0;
  addEventListener("scroll", () => { const f = document.getElementById("fabnext"); const y = scrollY; if (f) { if (y > 140 && y > ultY + 6) f.classList.add("mini"); else if (y < ultY - 6 || y < 140) f.classList.remove("mini"); } ultY = y; }, { passive: true });
  function fab() { document.body.classList.toggle("con-fab", !!document.getElementById("fabnext")); }

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { aplicar(); fab(); } catch (e) { console.error(e); } return r; }; })(render);
  // otros archivos repintan sus tarjetas al llegar datos: volver a ordenar
  const main = document.getElementById("main"); if (main) new MutationObserver(() => { try { aplicar(); fab(); } catch (e) {} }).observe(main, { childList: true });
  window.DMdh = { aplicar };
})();
