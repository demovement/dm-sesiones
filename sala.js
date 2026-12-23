/* DE MOVEMENT book · Registrar en sala (paso 2 de la auditoría de UX)
   - «Ten en cuenta» (fase 4 de UX): un solo aviso con las zonas afectadas, Recuerda, los eventos del calendario, «Para no olvidar»,
     la nota de la última sesión, el objetivo y el 🎉 de hitos. Enseña las dos cosas más importantes; «Ver todo» abre los apartados
     de siempre, con sus botones. «¿Cómo llega hoy?» va en la última línea.
   - El botón del lápiz lleva su nombre, «Nota · Tendencia», para que se encuentre dónde anotar tendencias articulares.
   - Incidencia y Anular siguen a la vista pero en una fila más baja (en el móvil se quita el texto de ayuda).
   - Todo lo que se toca en Registrar mide al menos 44 px en móvil y tablet, y los botones que borran
     (quitar nota, borrar valor, quitar zona) quedan separados de lo que guardan.
   Los apartados los pintan index.html y otros archivos: aquí solo se pliegan, se agrupan o se agrandan. */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  S.sala = S.sala || { abiertas: {} }; // por sesión, solo mientras la app está abierta

  /* apartados que se juntan en el aviso y lo que dice cada uno, por orden de importancia */
  const limpio = t => String(t || "").replace(/\s+/g, " ").trim();
  const ses = () => (S.draft && S.draft.scope === "session" && S.draft.data) || {};
  const PIEZAS = [
    { sel: "#main > .zalert, #main > .stack > .zalert", txt: el => {
      const c = S.clients[ses().clientId]; const Z = c && typeof zAct === "function" ? zAct(c) : []; const t = [...el.querySelectorAll(".ztend .tt")].length;
      const u = [...el.querySelectorAll(".znote p, .znote li")].map(x => limpio(x.textContent).replace(/^📌\s*/, "")).filter(Boolean), ya = Z.map(z => limpio(z.nota));
      const n1 = u.find(x => !ya.includes(x));
      return [...Z.map(z => [1, z.zona, limpio(z.nota) || "zona afectada"]), ...(t ? [[4, "Tendencias", `${t} por vigilar`]] : []), ...(n1 ? [[5, "Última sesión", n1]] : [])]; } },
    { sel: "#main > .stack > .callout.recu, #main > .stack > button[data-act='recu-tog']", txt: () => (ses().reglas || []).map(x => [2, "Recuerda", limpio(x)]) },
    { k: "agenda", sel: "#main > .ag-ses", txt: el => [[3, "Calendario", limpio(el.dataset.res) || "tiene un evento cerca"]] },
    { k: "conv", sel: "#main > .cv-box", txt: el => [...el.querySelectorAll("li p")].map(x => [4, "No olvides", limpio(x.textContent)]) },
    { sel: "#main > .stack > .objreg, #main > .objreg", txt: el => [[6, "Objetivo", limpio(ses().objetivo) || limpio(el.textContent).replace(/^\W*Objetivo( de hoy)?\s*:?\s*/i, "")]] },
    { k: "hito", sel: "#main > .hi-card", txt: el => { const m = (el.textContent || "").match(/(\d+)\s+(mes(?:es)?|años?)/); return [[7, "Para celebrar", m ? `${m[1]} ${m[2]} 🎉` : "🎉"]]; } }
  ];

  const st = document.createElement("style");
  st.textContent = `
  .sala-pre{margin:0 0 12px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink)}
  .sala-pre.av{border-color:var(--warn)}
  .sala-pre .sp-h{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:650;color:var(--warn)}
  .sala-pre ul{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:6px}
  .sala-pre li{font-size:15px;line-height:1.35;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
  .sala-pre .sp-v{border:0;background:none;padding:0;min-height:44px;font:inherit;font-size:15px;font-weight:650;color:var(--accent);cursor:pointer}
  .sala-pre .sp-l{display:flex;align-items:center;gap:10px;font-size:15px}
  .sala-pre .sp-h ~ .sp-l{border-top:1px solid var(--line);padding-top:10px}
  .sala-pre .sp-l > span{flex:1;min-width:0}.sala-pre .sp-l small{display:block;font-size:13px;color:var(--muted)}.sala-pre .sp-l .llegawarn{color:var(--warn);font-weight:650}
  .sala-pre .sp-l .btn{flex:none;min-height:44px}
  .sala-off{display:none!important}
  /* lápiz de anotación rápida: con nombre, para que se encuentren las notas y las tendencias */
  #qbfab.sala-qb{width:auto;height:52px;border-radius:26px;padding:0 18px 0 15px;display:inline-flex;align-items:center;gap:8px;font:inherit;font-size:15px;font-weight:750;white-space:nowrap}
  #qbfab.sala-qb svg{width:20px;height:20px;flex:none}
  #qbfab.sala-qb .qbk{top:-6px;right:-4px}
  body.sala-on #main{padding-bottom:calc(150px + env(safe-area-inset-bottom))}

  /* Incidencia y Anular: una fila baja */
  @media (max-width:760px){
    body.sala-on #main > .inc-row{display:flex;flex-wrap:nowrap;gap:8px;margin-bottom:10px}
    body.sala-on #main > .inc-row > button{flex:1 1 0;min-width:0;min-height:44px;justify-content:center}
    body.sala-on #main > .inc-row .inc-p{display:none}
  }

  /* 44 px para el dedo (móvil y tablet o pantallas táctiles) */
  @media (max-width:1024px), (pointer:coarse){
    body.sala-on #main .anu-btn{min-height:44px}
    body.sala-on #main .bub5{gap:8px;flex-wrap:wrap}
    body.sala-on #main .bub5 button{width:44px;height:44px}
    body.sala-on #main .rmb{min-height:44px;min-width:46px}
    body.sala-on #main .rplus{width:44px;height:44px;min-width:44px}
    body.sala-on #main .rtmini{min-height:44px;padding:4px 12px}
    body.sala-on #main .rxbtn{min-height:44px;display:inline-flex;align-items:center}
    body.sala-on #main .rgrip{min-height:44px;min-width:40px;display:inline-grid;place-items:center}
    body.sala-on #main .rnchip, body.sala-on #main .zc, body.sala-on #main .zmore,
    body.sala-on #main [data-act="zona-tog"]{min-height:44px}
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
    const lle = m.querySelector(".stack > .llegabar"); // «Cómo llega hoy» plegado: pasa a la última línea del aviso
    if (!items.length && !lle) { if (vieja) vieja.remove(); return; }
    const sid = S.sessionId || ""; const abierto = !!S.sala.abiertas[sid];
    const L = items.flatMap(x => { try { return x.txt(x.el); } catch (e) { return []; } }).filter(x => x[2]).sort((a, b) => a[0] - b[0]);
    const ver = L.slice(0, 2), mas = L.length - ver.length;
    let html = "";
    if (items.length) html += `<div class="sp-h">${ic("alert", 18) || "⚠"}<span>Ten en cuenta${L.length ? ` · ${L.length}` : ""}</span></div>${abierto ? "" : `<ul>${ver.map(x => `<li><b>${esc(x[1])}:</b> ${esc(x[2])}</li>`).join("")}</ul>`}
      <button type="button" class="sp-v" data-act="sala-pre" aria-expanded="${abierto}">${abierto ? "Ocultar" : mas > 0 ? `Ver todo (${mas} más)` : "Ver detalles"}</button>`;
    if (lle) { const t = limpio((lle.querySelector(".muted") || {}).textContent), w = lle.querySelector(".llegawarn"), vacio = !t || t === "sin rellenar";
      html += `<div class="sp-l"><span><b>¿Cómo llega hoy?</b>${vacio ? "" : `<small>${esc(t)}</small>`}${w ? `<small class="llegawarn">${esc(limpio(w.textContent))}</small>` : ""}</span><button type="button" class="btn" data-act="llega-tog" aria-label="${vacio ? "Apuntar" : "Cambiar"} cómo llega hoy">${vacio ? "Apuntar" : "Cambiar"}</button></div>`; lle.classList.add("sala-off"); }
    let bar = vieja; if (!bar) { bar = document.createElement("section"); bar.className = "sala-pre"; bar.setAttribute("aria-label", "Ten en cuenta"); }
    bar.classList.toggle("av", !!items.length);
    // orden fijo: cabecera → Incidencia/Anular → «Ten en cuenta» → lo que agrupa
    const ancla = m.querySelector(":scope > .inc-row") || m.querySelector(":scope > .head");
    if (ancla) { if (ancla.nextElementSibling !== bar) ancla.after(bar); }
    else if (m.firstElementChild !== bar && !bar.parentElement) m.prepend(bar);
    // los avisos que otros archivos ponen tras la cabecera van justo debajo
    let tras = bar; ["agenda", "conv", "hito"].forEach(k => { const x = items.find(y => y.k === k); if (x && x.el.parentElement === m) { if (tras.nextElementSibling !== x.el) tras.after(x.el); tras = x.el; } });
    if (bar.dataset.h !== html) { bar.innerHTML = html; bar.dataset.h = html; }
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
