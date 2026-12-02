/* DE MOVEMENT book · Registrar en sala (paso 2 de la auditoría de UX)
   - «Antes de empezar»: Recuerda, Objetivo de hoy, la caja de zonas afectadas + nota de la última sesión, el aviso 🎉 de hitos y los eventos del calendario se pliegan
     en una sola línea que dice lo que hay (p. ej. «Recuerda 3 · Objetivo · Cervical · Última sesión»). Un toque la abre.
     Así «Cómo llega hoy» sale en la primera pantalla del móvil. El recuadro «Para no olvidar» (conversaciones) sigue siempre a la vista.
   - El botón del lápiz lleva su nombre, «Nota · Tendencia», para que se encuentre dónde anotar tendencias articulares.
   - Incidencia y Anular siguen a la vista pero en una fila más baja (en el móvil se quita el texto de ayuda).
   - Todo lo que se toca en Registrar mide al menos 44 px en móvil y tablet, y los botones que borran
     (quitar nota, borrar valor, quitar zona) quedan separados de lo que guardan.
   Los apartados los pintan index.html y otros archivos: aquí solo se pliegan, se agrupan o se agrandan. */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  S.sala = S.sala || { abiertas: {} }; // por sesión, solo mientras la app está abierta

  const PIEZAS = [
    { k: "hito", sel: "#main > .hi-card",
      txt: el => { const m = (el.textContent || "").match(/(\d+)\s+(mes(?:es)?|años?)/); return "🎉 " + (m ? `${m[1]} ${m[2]}` : "Para celebrar"); } },
    { k: "agenda", sel: "#main > .ag-ses", txt: el => "📅 " + (el.dataset.res || "Calendario") },
    { k: "recu", sel: "#main > .stack > .callout.recu, #main > .stack > button[data-act='recu-tog']",
      txt: el => { const n = el.querySelectorAll("li").length || +((el.textContent.match(/\((\d+)\)/) || [])[1] || 0); return "Recuerda" + (n ? " " + n : ""); } },
    { k: "obj", sel: "#main > .stack > .objreg, #main > .objreg", txt: () => "Objetivo de hoy" },
    { k: "zon", sel: "#main > .zalert, #main > .stack > .zalert",
      txt: el => { const z = [...el.querySelectorAll(".ztag")].map(t => (t.firstChild && t.firstChild.textContent || t.textContent).replace(/✕/g, "").trim().split(/\s+desde/)[0]).filter(Boolean);
        const out = []; if (z.length) out.push(z.length > 2 ? `${z.slice(0, 2).join(", ")} +${z.length - 2}` : z.join(", ")); if (el.querySelector(".znote")) out.push("Última sesión"); return out.join(" · "); } }
  ];

  const st = document.createElement("style");
  st.textContent = `
  .sala-pre{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;margin:0 0 10px;padding:8px 12px;border:1.5px solid color-mix(in srgb,var(--warn) 50%,var(--line));border-left:5px solid var(--warn);border-radius:12px;background:color-mix(in srgb,var(--warn) 9%,var(--surface));color:var(--ink);font:inherit;text-align:left;cursor:pointer}
  .sala-pre .sp-i{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--surface);color:var(--warn)}
  .sala-pre .sp-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
  .sala-pre .sp-t b{font-size:15px}
  .sala-pre .sp-t small{font-size:13px;color:var(--muted);font-weight:600;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.3}
  .sala-pre .sp-n{flex:none;min-width:24px;height:24px;padding:0 7px;border-radius:12px;background:var(--warn);color:#fff;font-size:12.5px;font-weight:800;display:grid;place-items:center}
  .sala-pre .sp-c{flex:none;color:var(--muted);transition:transform .18s}
  .sala-pre[aria-expanded="true"] .sp-c{transform:rotate(180deg)}
  .sala-pre[aria-expanded="true"]{margin-bottom:8px}
  .sala-off{display:none!important}
  /* lápiz de anotación rápida: con nombre, para que se encuentren las notas y las tendencias */
  #qbfab.sala-qb{width:auto;height:52px;border-radius:26px;padding:0 18px 0 15px;display:inline-flex;align-items:center;gap:8px;font:inherit;font-size:15px;font-weight:750;white-space:nowrap}
  #qbfab.sala-qb svg{width:20px;height:20px;flex:none}
  #qbfab.sala-qb .qbk{top:-6px;right:-4px}
  body.sala-on #main{padding-bottom:calc(150px + env(safe-area-inset-bottom))}
  @media (prefers-reduced-motion:reduce){.sala-pre .sp-c{transition:none}}

  /* Incidencia y Anular: una fila baja */
  @media (max-width:760px){
    body.sala-on #main > .inc-row{display:flex;flex-wrap:nowrap;gap:8px;margin-bottom:10px}
    body.sala-on #main > .inc-row > button{flex:1 1 0;min-width:0;min-height:44px;justify-content:center}
    body.sala-on #main > .inc-row .inc-p{display:none}
  }

  /* 44 px para el dedo (móvil y tablet o pantallas táctiles) */
  @media (max-width:1024px), (pointer:coarse){
    body.sala-on #main .btn.sm, body.sala-on #main .inc-btn, body.sala-on #main .anu-btn{min-height:44px}
    body.sala-on #main .bub5{gap:8px;flex-wrap:wrap}
    body.sala-on #main .bub5 button{width:44px;height:44px}
    body.sala-on #main .rmb{min-height:44px;min-width:46px}
    body.sala-on #main .rplus{width:44px;height:44px;min-width:44px}
    body.sala-on #main .rtmini{min-height:44px;padding:4px 12px}
    body.sala-on #main .rxbtn{min-height:44px;display:inline-flex;align-items:center}
    body.sala-on #main .rgrip{min-height:44px;min-width:40px;display:inline-grid;place-items:center}
    body.sala-on #main .iosw{min-height:44px}
    body.sala-on #main .rnchip, body.sala-on #main .rdone, body.sala-on #main .zc, body.sala-on #main .zmore,
    body.sala-on #main [data-act="zona-tog"], body.sala-on #main .linkbtn{min-height:44px}
    body.sala-on #main .iconbtn{min-width:44px;min-height:44px}
    body.sala-on #main .ssrg::after{content:"";position:absolute;inset:-6px;border-radius:50%}
    /* lo que borra, separado y grande */
    body.sala-on #main .rn1{align-items:center;gap:10px}
    body.sala-on #main .rn1 .rn1i{width:44px;height:44px;display:grid;place-items:center;border-radius:10px;background:color-mix(in srgb,var(--bad) 8%,transparent);color:var(--bad)}
    body.sala-on #main .rn1 .rn1t{min-height:44px}
    body.sala-on #main .sld{grid-template-columns:1fr 40px 40px;column-gap:10px}
    body.sala-on #main .sldx{width:38px;height:38px;flex:none;position:relative}
    body.sala-on #main .sldx::after{content:"";position:absolute;inset:-3px;border-radius:50%}
    body.sala-on #main .zx{width:36px;height:36px;margin-left:8px;position:relative}
    body.sala-on #main .zx::after{content:"";position:absolute;inset:-4px}
  }`;
  document.head.appendChild(st);

  const enSala = () => S.view === "sesion" && S.mode === "registrar";

  function aplicar() {
    document.body.classList.toggle("sala-on", enSala());
    const m = $("#main"); if (!m) return;
    const vieja = m.querySelector(".sala-pre");
    if (!enSala()) { if (vieja) vieja.remove(); return; }
    const items = PIEZAS.map(p => ({ ...p, el: m.querySelector(p.sel) })).filter(x => x.el);
    if (!items.length) { if (vieja) vieja.remove(); return; }
    const sid = S.sessionId || "";
    const abierto = !!S.sala.abiertas[sid];
    const res = items.map(x => x.txt(x.el)).filter(Boolean);
    const html = `<span class="sp-i" aria-hidden="true">${ic("alert", 16) || "!"}</span><span class="sp-t"><b>Antes de empezar</b><small>${esc(res.join(" · "))}</small></span><span class="sp-n">${items.length}</span><span class="sp-c" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></span>`;
    let bar = vieja;
    // orden fijo: cabecera → Incidencia/Anular → «Antes de empezar» → lo que agrupa
    if (!bar) { bar = document.createElement("button"); bar.type = "button"; bar.className = "sala-pre"; bar.dataset.act = "sala-pre"; }
    const ancla = m.querySelector(":scope > .inc-row") || m.querySelector(":scope > .head");
    if (ancla) { if (ancla.nextElementSibling !== bar) ancla.after(bar); }
    else { const primero = items.map(x => x.el).sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)[0]; if (bar.nextElementSibling !== primero) primero.before(bar); }
    // los avisos que otros archivos ponen tras la cabecera van justo debajo de la barra
    let tras = bar; ["agenda", "hito"].forEach(k => { const x = items.find(y => y.k === k); if (x && x.el.parentElement === m) { if (tras.nextElementSibling !== x.el) tras.after(x.el); tras = x.el; } });
    if (bar.dataset.h !== html) { bar.innerHTML = html; bar.dataset.h = html; }
    bar.setAttribute("aria-expanded", String(abierto));
    bar.setAttribute("aria-label", `Antes de empezar: ${res.join(", ")}. ${abierto ? "Ocultar" : "Mostrar"}`);
    items.forEach(x => { if (x.el.classList.contains("sala-off") === abierto) x.el.classList.toggle("sala-off", !abierto); });
  }

  function lapiz() {
    const f = document.getElementById("qbfab"); if (!f) return;
    f.classList.add("sala-qb");
    if (!f.querySelector(".sala-ql")) { const k = f.querySelector(".qbk"); const sp = document.createElement("span"); sp.className = "sala-ql"; sp.textContent = "Nota · Tendencia"; if (k) k.before(sp); else f.appendChild(sp); }
    f.setAttribute("aria-label", "Anotación rápida: nota de la sesión, tendencia articular o conversación");
  }

  A["sala-pre"] = () => { const sid = S.sessionId || ""; S.sala.abiertas[sid] = !S.sala.abiertas[sid]; aplicar(); };

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { aplicar(); lapiz(); } catch (e) { console.error(e); } return r; }; })(render);
  const main = document.getElementById("main");
  if (main) new MutationObserver(() => { try { aplicar(); } catch (e) {} }).observe(main, { childList: true });
  window.DMsala = { aplicar };
})();
