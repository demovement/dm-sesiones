/* siguientes.js — Registrar: lo que viene después del ejercicio en curso (tras calendario.js, antes de arrastre.js).
   Casilla azul `#sg-box` bajo «Ahora» y el descanso, con los 3 siguientes pasos sin hacer (una superserie cuenta como un paso),
   de uno en uno: se desliza con el dedo o con las flechas. «Hacer ya» lo pasa a «Ahora» (`S.vrPick`, no guarda nada).
   Primero lo que queda por detrás del actual y, si no llega a 3, lo que se dejó sin hacer antes. La caja mide
   lo que ocupa el paso que se ve (`alto`), no el más largo; el metabólico se resume en dos líneas. Quitarlo de index.html lo revierte. */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined" || !window.DMvis) return;
  const nombre = it => String(it.alt || it.ejercicio || it.ejemplos || it.cat || "").trim();
  const pauta = it => [it.series && it.reps ? `${it.series} × ${it.reps}` : it.series ? (/^\d+$/.test(it.series) ? `${it.series} ${it.series === "1" ? "serie" : "series"}` : it.series) : (it.reps || ""), it.carga, it.rpe ? `RPE ${it.rpe}` : "", it.descanso ? `desc. ${it.descanso}` : ""].filter(Boolean).join(" · ");
  const vale = b => b && b.activo !== false && !b.noRealizado;
  /* pasos de la sesión en orden: ejercicio suelto, superserie entera o bloque metabólico */
  function pasos(s) {
    const P = []; let nb = 0;
    (s.bloques || []).forEach((b, bi) => {
      if (!vale(b)) return; const its = b.items || [];
      if (b.grupo === "metabolico") { const L = its.filter(it => nombre(it) && !it.noHecho); if (L.length) P.push({ met: true, bi, n: "", bn: b.nombre || "Metabólico", L: L.map((it, k) => ({ it, ii: k })) }); return; }
      nb++; let g = [];
      its.forEach((it, ii) => { if (nombre(it) && !it.noHecho) g.push({ it, ii }); if (!it.ss || ii === its.length - 1) { if (g.length) P.push({ bi, n: `B${nb}`, bn: b.nombre || (typeof BLK_LABEL !== "undefined" && BLK_LABEL[b.grupo]) || "Bloque", L: g }); g = []; } });
    });
    return P;
  }
  function proximos(s, cur) {
    const P = pasos(s); const i = P.findIndex(p => !p.met && p.bi === cur.bi && p.L.some(x => x.ii === cur.ii)); if (i < 0) return [];
    const falta = p => p.met || p.L.some(x => !x.it.hecho);
    return [...P.slice(i + 1).filter(falta), ...P.slice(0, i).filter(p => !p.met && falta(p)).map(p => ({ ...p, antes: true }))].slice(0, 3);
  }
  let POS = { k: "", i: 0 }, RO = null;
  function pinta() {
    const old = document.getElementById("sg-box"); const now = document.getElementById("vr-now"); const s = S.draft && S.draft.data;
    const cur = now && S.view === "sesion" && S.mode === "registrar" && s && DMvis.actual(s); const X = cur ? proximos(s, cur) : [];
    if (!X.length) { if (old) old.remove(); return; }
    const k = s.id + "|" + X.map(p => p.bi + "." + p.L[0].ii).join(","); if (POS.k !== k) POS = { k, i: 0 };
    const sec = document.createElement("section"); sec.id = "sg-box"; sec.className = "sg-box"; sec.setAttribute("aria-label", "Siguientes ejercicios");
    const txt = p => p.L.map(({ it }) => `<div class="sg-e"><b>${esc(nombre(it))}</b>${pauta(it) ? `<span class="num">${esc(pauta(it))}</span>` : ""}</div>`).join("");
    sec.innerHTML = `<div class="sg-t"><b>Siguiente</b><span class="sg-n num"></span><span class="sp"></span>${X.length > 1 ? `<button type="button" data-act="sg-mv" data-d="-1" aria-label="Ver el anterior">‹</button><button type="button" data-act="sg-mv" data-d="1" aria-label="Ver el que sigue">›</button>` : ""}</div>
      <div class="sg-car noswipe" tabindex="-1">${X.map(p => `<article class="sg-c"><div class="sg-x"><small>${esc([p.n, p.bn, p.L.length > 1 && !p.met ? "superserie" : "", p.antes ? "sin hacer" : ""].filter(Boolean).join(" · "))}</small>${p.met ? `<div class="sg-e met"><b>${esc(p.L.map(({ it }) => nombre(it)).join(" · "))}</b></div>` : txt(p)}</div>${p.met ? `<button type="button" class="sg-go" data-act="sg-met">Ver</button>` : `<button type="button" class="sg-go" data-act="sg-ya" data-k="${p.bi}.${(p.L.find(x => !x.it.hecho) || p.L[0]).ii}" aria-label="Hacer ahora: ${esc(p.L.map(({ it }) => nombre(it)).join(" y "))}">Hacer ya</button>`}</article>`).join("")}</div>`;
    if (old) old.replaceWith(sec); else { const r = document.getElementById("vr-rest"); (r || now).after(sec); }
    const car = sec.querySelector(".sg-car"); const alto = () => { const c = car.children[POS.i]; if (c && c.offsetHeight) car.style.height = c.offsetHeight + "px"; }; const marca = () => { sec.querySelector(".sg-n").textContent = X.length > 1 ? `${POS.i + 1} de ${X.length}` : ""; const B = sec.querySelectorAll(".sg-t button"); if (B.length) { B[0].disabled = POS.i === 0; B[1].disabled = POS.i === X.length - 1; } [...car.children].forEach((c, j) => { c.inert = j !== POS.i; }); alto(); };
    if (POS.i) car.scrollLeft = POS.i * car.clientWidth; marca(); if (RO) RO.disconnect(); if (window.ResizeObserver) { RO = new ResizeObserver(alto); [...car.children].forEach(c => RO.observe(c)); }
    car.addEventListener("scroll", () => { const i = Math.min(X.length - 1, Math.max(0, Math.round(car.scrollLeft / (car.clientWidth || 1)))); if (i !== POS.i) { POS.i = i; marca(); } }, { passive: true });
  }
  A["sg-mv"] = el => { const car = document.querySelector("#sg-box .sg-car"); if (!car) return; const i = Math.min(car.children.length - 1, Math.max(0, POS.i + +el.dataset.d)); car.scrollTo({ left: i * car.clientWidth, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); };
  A["sg-ya"] = el => { const s = S.draft && S.draft.data; if (!s) return; S.vrPick[s.id] = el.dataset.k; render(); setTimeout(() => { if (A["vr-top"]) A["vr-top"](); }, 30); };
  A["sg-met"] = () => { const s = S.draft && S.draft.data; if (!s) return; if (S.ssResto && !S.ssResto[s.id]) { S.ssResto[s.id] = true; render(); } const r = document.getElementById("ss-resto"); if (r) r.scrollIntoView({ block: "start", behavior: "smooth" }); };

  const st = document.createElement("style"); st.id = "sg-css";
  st.textContent = `
  .sg-box{--az:#2F7BF6;margin:0 0 12px;padding:2px 14px 12px;border:1.5px solid color-mix(in srgb,var(--az) 38%,var(--line));border-radius:16px;background:linear-gradient(135deg,color-mix(in srgb,var(--az) 20%,var(--surface)),color-mix(in srgb,var(--az) 7%,var(--surface)));min-width:0}
  .sg-t{display:flex;align-items:center;gap:8px;min-height:44px} .sg-t .sp{flex:1}
  .sg-t b{font-size:15px;color:color-mix(in srgb,var(--az) 62%,var(--ink))} .sg-n{font-size:13px;color:color-mix(in srgb,var(--ink) 75%,var(--surface))}
  .sg-t button{width:44px;height:44px;border:0;border-radius:12px;background:transparent;color:var(--ink);font:inherit;font-size:24px;line-height:1;cursor:pointer} .sg-t button:disabled{opacity:.3;cursor:default}
  .sg-car{display:flex;align-items:flex-start;overflow-y:hidden;transition:height .18s ease;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain} .sg-car::-webkit-scrollbar{display:none}
  .sg-c{flex:0 0 100%;min-width:0;box-sizing:border-box;scroll-snap-align:start;scroll-snap-stop:always;display:flex;align-items:center;gap:10px;padding:0 1px} .sg-x{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
  @media (prefers-reduced-motion:reduce){.sg-car{transition:none}}
  .sg-x > small{font-size:13px;color:color-mix(in srgb,var(--ink) 75%,var(--surface))}
  .sg-e{display:flex;flex-direction:column;gap:2px} .sg-e b{font-size:17px;line-height:1.25;color:var(--ink);overflow-wrap:anywhere} .sg-e.met b{font-size:15px;font-weight:600;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden} .sg-e .num{font-size:15px;color:var(--ink)}
  .sg-go{flex:none;min-height:44px;padding:6px 14px;border:1px solid color-mix(in srgb,var(--az) 45%,var(--line));border-radius:10px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  body:has(#sg-box) #vr-rest:not(.on):not([data-act]){display:none}`;
  document.head.appendChild(st);
  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { pinta(); } catch (e) { console.error("siguientes.js", e); } return r; }; })(render);
  window.DMsig = { pasos, proximos };
})();
