/* DE MOVEMENT book · Smart Groups · parte 3: pantalla de la sala (se carga tras grupos-clase.js)
   - La sesión del día en grande para tele, tablet u ordenador: bloque a bloque o entera. Solo lee la SESIÓN (nombre, pauta y regresión de cada
     ejercicio y duración del finisher): nunca usa personas, asistencia, kilos ni la nota para quien da la clase.
   - Con `body.smg-tv` se OCULTA todo lo demás de la app (también avisos y ventanas que salten solos), menos la entrada `.dmx-ov`.
   - `#sala` en la dirección la abre directamente y aguanta recargas (sigue al día de hoy). Flechas del teclado o del mando; Esc sale.
   - La letra se ajusta sola para que quepa sin mover la pantalla. Quitarlo de index.html quita la pantalla (quedan sus dos botones en grupos*.js). */
(function () {
  "use strict";
  const G = window.DMgrupos; if (!G) return;
  let T = null, luz = null; // T = {fecha: "" = hoy, i: bloque, todo}
  const st = document.createElement("style");
  st.textContent = `
  body.smg-tv{overflow:hidden;background:#0f1014!important}
  body.smg-tv > *:not(#smg-tv):not(.dmx-ov){display:none!important}
  #smg-tv{position:fixed;inset:0;z-index:90;background:#0f1014;color:#fff;display:flex;flex-direction:column;padding:max(16px,2.6vh) max(18px,3.4vw);padding-bottom:max(16px,env(safe-area-inset-bottom));box-sizing:border-box;--k:1}
  #smg-tv .t{display:flex;justify-content:space-between;gap:16px;color:#b4b8c4;font-weight:600;font-size:clamp(15px,1.7vw,1.7rem)}
  #smg-tv .c{flex:1;min-height:0;overflow:auto;font-size:calc(var(--k) * 1em)}
  #smg-tv h1{font-size:1.5em;line-height:1.15;letter-spacing:-.02em;margin:.4em 0 .5em;color:#fff}
  #smg-tv .e{border-top:1px solid #343844;padding:.5em 0;display:flex;justify-content:space-between;gap:1em;align-items:baseline;font-weight:600;line-height:1.25}
  #smg-tv .e > div{min-width:0;overflow-wrap:anywhere}
  #smg-tv .e i{display:block;font-style:normal;font-size:.66em;font-weight:500;color:#b4b8c4;margin-top:.2em}
  #smg-tv .e b{color:#aeb2ff;font-family:var(--f-num,inherit);text-align:right;max-width:45%;overflow-wrap:anywhere;font-weight:600}
  #smg-tv .m{padding-top:.5em;columns:2;column-gap:3em}#smg-tv .m section{break-inside:avoid;margin-bottom:1em}#smg-tv .m h1{font-size:1.05em;color:#aeb2ff;margin:0 0 .3em}
  #smg-tv .m .e{padding:.35em 0}
  #smg-tv .f{display:flex;gap:10px;padding-top:14px;flex-wrap:wrap}#smg-tv .f span{flex:1}
  #smg-tv .f button{min-height:48px;border-radius:10px;border:1px solid #565b69;background:none;color:#fff;font:inherit;font-size:clamp(17px,1.3vw,28px);font-weight:600;padding:.4em 1.1em;cursor:pointer}
  #smg-tv .f button.p{background:#fff;color:#0f1014;border-color:#fff}#smg-tv .f button:disabled{opacity:.35;cursor:default}
  #smg-tv .f button:focus-visible{outline:3px solid #aeb2ff;outline-offset:2px}
  @media (max-width:760px){#smg-tv .m{columns:1}#smg-tv .f span{display:none}#smg-tv .f button{flex:1 1 40%;padding:0 8px}#smg-tv .t{flex-direction:column;gap:2px}}`;
  document.head.appendChild(st);

  function bloques(s) { // [título, [{x, pauta, reg}]]
    const E = s.exercises || [], ej = e => ({ x: e.name, pauta: e.pauta || "", reg: e.reg || "" }), L = [];
    G.BLOQUES.forEach(([n, ks]) => { const F = E.filter(e => e.name && ks.includes(e.columnKey)).map(ej);
      if (ks.includes("Potencia") && s.plio && s.plio.x) F.unshift(ej({ ...s.plio, name: s.plio.x }));
      const met = ks.includes("Metabolico"); if (F.length || (met && s.fin)) L.push([met ? `Finisher${s.fin ? ` · ${s.fin}` : ""}` : n, F]); });
    const o = E.filter(e => e.name && !G.BLOQUES.some(b => b[1].includes(e.columnKey))).map(ej); if (o.length) L.push(["Otros", o]); return L;
  }
  const filas = F => F.map(e => `<div class="e"><div>${esc(e.x)}${e.reg ? `<i>Más fácil: ${esc(e.reg)}</i>` : ""}</div>${e.pauta ? `<b>${esc(e.pauta)}</b>` : ""}</div>`).join("");
  function pinta() {
    const b = $("#smg-tv"); if (!b || !T) return; const carga = !(G.listo.s && G.listo.e); if (!carga && !G.puede()) return cierra();
    const f = T.fecha || today(), s = carga ? null : G.delDia(f), B = s ? bloques(s) : [], tt = !s && !carga && G.X.testDe ? G.X.testDe(f) : null; // semana 9 sin sesión: el test del día
    T.i = Math.max(0, Math.min(T.i, B.length - 1)); const x = B[T.i], foco = document.activeElement && b.contains(document.activeElement) && document.activeElement.dataset.k;
    b.innerHTML = `<div class="t"><span>DE MOVEMENT · SMART GROUPS</span><span>${B.length ? (T.todo ? esc(G.larga(f)) : `${T.i + 1} de ${B.length}`) : ""}</span></div>
      <div class="c">${carga ? "<h1>Cargando…</h1>" : !B.length ? `${tt ? `<h1>${esc(tt.nombre)}</h1><p>${esc(tt.que || "")}</p>` : `<h1>${T.fecha && T.fecha !== today() ? "Ese día no tiene sesión" : "Hoy todavía no hay sesión"}</h1>`}` : T.todo ? `<div class="m">${B.map(([n, F]) => `<section><h1>${esc(n)}</h1>${filas(F)}</section>`).join("")}</div>` : `<h1>${esc(x[0])}</h1>${filas(x[1])}`}</div>
      <div class="f"><button data-act="smg-tvx" data-k="x">Salir</button>${B.length ? `<button data-act="smg-tvt" data-k="t">${T.todo ? "Por bloques" : "Toda la sesión"}</button>` : ""}<span></span>${B.length && !T.todo ? `<button data-act="smg-tvm" data-k="a" data-v="-1" ${T.i ? "" : "disabled"}>Anterior</button><button class="p" data-act="smg-tvm" data-k="s" data-v="1" ${T.i < B.length - 1 ? "" : "disabled"}>Siguiente</button>` : ""}</div>`;
    if (foco) { const e = b.querySelector(`[data-k="${foco}"]:not(:disabled)`) || b.querySelector("button"); if (e) e.focus({ preventScroll: true }); }
    ajusta();
  }
  function ajusta() { // la letra más grande que cabe sin desplazar
    const b = $("#smg-tv"), c = b && b.querySelector(".c"); if (!c) return; const base = parseFloat(getComputedStyle(b).fontSize) || 16; let a = 15 / base, z = Math.min(innerWidth / 18, 72) / base;
    const cabe = k => { b.style.setProperty("--k", k); return c.scrollHeight <= c.clientHeight + 1 && c.scrollWidth <= c.clientWidth + 1; };
    c.style.overflow = "hidden"; let k = z; while (k > a && !cabe(k)) k *= 0.96; if (k <= a) cabe(a); c.style.overflow = ""; // de mayor a menor: con dos columnas no vale ir a mitades
  }
  async function despierta() { try { if (T && !luz && navigator.wakeLock && !document.hidden) { const l = await navigator.wakeLock.request("screen"); if (!T) return l.release(); luz = l; l.addEventListener("release", () => { luz = null; }); } } catch (e) {} }
  function abre(fecha, llena) {
    if (!T) { const b = document.createElement("div"); b.id = "smg-tv"; b.setAttribute("role", "region"); b.setAttribute("aria-label", "Pantalla de la sala"); document.body.appendChild(b); }
    T = { fecha: fecha && fecha !== today() ? fecha : "", i: 0, todo: false }; document.body.classList.add("smg-tv");
    if (!T.fecha && location.hash !== "#sala") history.replaceState(null, "", "#sala");
    if (llena && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); despierta(); pinta();
  }
  function cierra() {
    if (!T) return; T = null; const b = $("#smg-tv"); if (b) b.remove(); document.body.classList.remove("smg-tv"); if (location.hash === "#sala") history.replaceState(null, "", location.pathname + location.search);
    if (luz) { luz.release().catch(() => {}); luz = null; } if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (S.view === "grupos") G.pintar();
  }
  const mueve = d => { if (!T || T.todo) return; T.i += d; pinta(); };
  A["smg-tv"] = el => abre(el.dataset.v, true); A["smg-tvx"] = cierra; A["smg-tvm"] = el => mueve(+el.dataset.v); A["smg-tvt"] = () => { T.todo = !T.todo; pinta(); };
  document.addEventListener("keydown", e => { if (!T || document.querySelector(".dmx-ov")) return; const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (d) mueve(d); else if (e.key === "Escape") cierra(); else return; e.preventDefault(); e.stopImmediatePropagation(); }, true);
  addEventListener("resize", ajusta); document.addEventListener("visibilitychange", despierta); if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajusta);
  let dia = today(); setInterval(() => { if (T && today() !== dia) { dia = today(); if (!T.fecha) T.i = 0; pinta(); } despierta(); }, 60000);
  G.X.llega = pinta; addEventListener("hashchange", () => { if (location.hash === "#sala" && !T) abre(""); }); if (location.hash === "#sala") abre("");
})();
