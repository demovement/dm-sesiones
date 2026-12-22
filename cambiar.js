/* cambiar.js — Registrar: cambiar de ejercicio en dos toques (tras norealizado.js, antes de arrastre.js).
   En «Ahora», tocar el nombre o «Cambiar» (`cam-open`) abre una hoja con parecidos (mismo patrón o bloque, primero lo que el cliente ya ha hecho),
   buscador propio (máx. 8 resultados, sin la lista larga del navegador), «Usar “…”» para escribir otro, volver al previsto y «Abrir en Diseñar»
   (abre ese ejercicio para editarlo; al volver a Registrar sigue siendo el de «Ahora»). Guarda en `alt`, como el alternativo de siempre: el previsto no
   se pierde. En DUO vale solo para el cliente que registras. También lo usa «＋ Ejercicio» de Registrar (`reg-add`): se añade al elegirlo.
   Estado `S.cam` = {bi, ii, add, q} (no se guarda). Quitarlo de index.html deja el alternativo antiguo. */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined" || typeof itemRegHtml === "undefined") return;
  const ses = () => S.view === "sesion" && S.mode === "registrar" && S.draft && S.draft.scope === "session" && S.draft.data || null;
  const plano = x => ejKey(x || "");
  const IC = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h14l-3.5-3.5"/><path d="M20 16H6l3.5 3.5"/></svg>`;

  /* ---------- catálogo: nombre, patrones y bloques donde se usa, y cuándo lo hizo este cliente ---------- */
  function catalogo(s) {
    const M = new Map(), fuera = new Set((conf().ejOcultos || []).map(plano));
    const pon = (n, it, b, peso, x) => { n = String(n || "").trim(); const k = plano(n); if (!k || n.length > 70 || fuera.has(k)) return; let e = M.get(k); if (!e) M.set(k, e = { k, n, pat: new Set(), gr: new Set(), veces: 0, ult: "" });
      if (it && it.patron) e.pat.add(it.patron); if (b && b.grupo) e.gr.add(b.grupo); e.veces += peso; if (x && x.clientId === s.clientId && x.estado === "hecha" && it.hecho && (x.fecha || "") > e.ult) e.ult = x.fecha || ""; };
    Object.values(S.templates).forEach(t => (t.bloques || []).forEach(b => (b.items || []).forEach(it => { pon(it.ejercicio, it, b, 1); String(it.ejemplos || "").split(/,|\//).forEach(z => { if (z.trim().length < 48) pon(z, it, b, 1); }); })));
    Object.values(S.sessions).forEach(x => (x.bloques || []).forEach(b => (b.items || []).forEach(it => { if (it.alt) pon(it.alt, it, b, 1, x); else pon(it.ejercicio, it, b, 1, x); })));
    (conf().catalogo || []).forEach(n => pon(n, null, null, 0));
    return M;
  }
  const MAT = new Set("mov con del las los por fitball foam fvit banda goma polea mancuerna mancuernas barra pared wall rack bench resisted assisted light asistido con para desde sobre".split(" "));
  const partes = x => String(x || "").split(/[+\/,]/).map(plano).filter(Boolean);
  function parecidos(s, b, it, M) {
    const ya = new Set((b.items || []).flatMap(x => [plano(x.ejercicio), plano(x.alt)])); const p = partes(it && it.patron), T = [...M.values()];
    /* palabras del movimiento: sin lo que va entre paréntesis (posición) ni material; las raras pesan más que las comunes */
    const pals = [...new Set(plano(String(it && it.ejercicio || "").replace(/\([^)]*\)/g, " ")).split(" ").filter(w => w.length > 2 && !MAT.has(w)))].map(w => [w, 6 / (1 + Math.log2(Math.max(1, T.filter(e => e.k.split(" ").includes(w)).length)))]);
    return T.filter(e => !ya.has(e.k)).map(e => {
      const W = e.k.split(" "), pal = pals.reduce((n, [w, v]) => n + (W.includes(w) ? v : 0), 0), mio = p.length ? [...e.pat].reduce((m, x) => { const q = partes(x), c = q.filter(y => p.includes(y)).length; return Math.max(m, c ? 2 + 4 * c / Math.max(p.length, q.length) : 0); }, 0) : 0, gr = e.gr.has(b.grupo);
      return { e, v: mio + Math.min(pal, 6) + (gr ? 2 : 0) + ((mio || pal || !it) && e.ult ? 3 : 0) + Math.min(e.veces, 20) / 20, vale: mio > 0 || pal > 0 || gr };
    }).filter(x => x.vale).sort((a, z) => z.v - a.v || a.e.n.localeCompare(z.e.n)).slice(0, 6).map(x => x.e);
  }
  function busca(q, M) {
    const T = plano(q).split(" ").filter(Boolean); if (!T.length) return [];
    return [...M.values()].filter(e => T.every(t => e.k.includes(t))).sort((a, z) => (z.k.startsWith(T[0]) - a.k.startsWith(T[0])) || (z.ult > "") - (a.ult > "") || z.veces - a.veces || a.n.localeCompare(z.n)).slice(0, 8);
  }

  /* ---------- hoja ---------- */
  let CAT = null;
  const fila = (s, e) => { const h = e.ult ? histFor(s.clientId, e.n, s.id).find(x => x.kg !== null) : null; const sub = h ? `Última vez: ${h.resumen} (${fmt(h.fecha)})` : e.ult ? `Lo hizo el ${fmt(e.ult)}` : "";
    return `<button type="button" class="cam-f" data-act="cam-pon" data-n="${esc(e.n)}"><span><b>${capFmt(e.n)}</b>${sub ? `<small class="num">${esc(sub)}</small>` : ""}</span></button>`; };
  function lista() {
    const s = ses(), c = document.getElementById("cam-l"); if (!s || !c || !S.cam) return; const b = s.bloques[S.cam.bi], it = S.cam.add ? null : b.items[S.cam.ii]; const q = (S.cam.q || "").trim();
    if (!q) { const L = parecidos(s, b, it, CAT); c.innerHTML = L.length ? `<h3>${S.cam.add ? "Habituales en este bloque" : "Parecidos"}</h3>${L.map(e => fila(s, e)).join("")}` : `<p class="small muted">Escribe arriba el nombre del ejercicio.</p>`; return; }
    const L = busca(q, CAT), igual = L.some(e => e.k === plano(q));
    c.innerHTML = `${L.map(e => fila(s, e)).join("")}${igual ? "" : `<button type="button" class="cam-f cam-libre" data-act="cam-pon" data-n="${esc(q)}"><span><b>Usar «${esc(q)}»</b><small>${L.length ? "Tal como lo has escrito" : "No está en la lista: se usa tal como lo has escrito"}</small></span></button>`}`;
  }
  function abre(o) {
    const s = ses(); const b = s && s.bloques[o.bi]; const it = b && !o.add ? b.items[o.ii] : null; if (!b || (!o.add && !it)) return;
    S.cam = { ...o, q: "" }; CAT = catalogo(s); const prev = it && (it.ejercicio || it.ejemplos || it.cat || "");
    const kilos = it && (it.sets || []).some(v => String(v ?? "").trim());
    modal(`<div class="cam"><h2>${o.add ? "Añadir ejercicio" : "Cambiar ejercicio"}</h2><p class="cam-s">${o.add ? `En «${esc(b.nombre || "Bloque")}»` : `En lugar de <b>${esc(prev)}</b>`}</p>
      ${it && it.alt ? `<button type="button" class="cam-f cam-orig" data-act="cam-orig"><span><b>Volver al previsto</b><small>${esc(prev)}</small></span></button>` : ""}
      <input type="search" id="cam-q" placeholder="Busca o escribe otro" aria-label="Busca o escribe otro ejercicio" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search">
      ${kilos ? `<p class="small muted">Los kilos que ya has apuntado se quedan en el ejercicio nuevo.</p>` : ""}
      <div id="cam-l" class="cam-l"></div>
      <div class="row cam-p">${o.add ? "" : `<button type="button" class="btn" data-act="cam-dis">Abrir en Diseñar</button>`}<span class="spacer"></span><button type="button" class="btn" data-act="modal-close">Cancelar</button></div></div>`);
    const q = document.getElementById("cam-q"); if (matchMedia("(pointer:coarse)").matches) q.blur(); // que el teclado no tape los parecidos
    q.addEventListener("input", () => { if (S.cam) { S.cam.q = q.value; lista(); } });
    q.addEventListener("keydown", ev => { if (ev.key === "Enter") { ev.preventDefault(); const f = document.querySelector("#cam-l .cam-f"); if (f && q.value.trim()) f.click(); } });
    lista();
  }
  A["cam-open"] = el => abre({ bi: +el.dataset.b, ii: +el.dataset.i });
  A["cam-pon"] = el => {
    const s = ses(), o = S.cam; if (!s || !o) return; const n = el.dataset.n, D = S.draft, b = s.bloques[o.bi]; if (!b) return; closeModal(); S.cam = null;
    if (o.add) {
      const f0 = (b.items || [])[0] || {}, e = CAT && CAT.get(plano(n)); const it = { cat: "", patron: "", ejercicio: n, series: f0.series || "", reps: f0.reps || "", carga: "", rpe: "", descanso: "" };
      const L = (b.items ||= []); if (L.length) L[L.length - 1].ss = false; L.push(it); void e; queueSave(); render();
      toastUndo(`Añadido: ${n}`, () => { if (S.draft !== D) return; const i = b.items.indexOf(it); if (i >= 0) b.items.splice(i, 1); queueSave(); render(); }); return;
    }
    const it = b.items[o.ii]; if (!it) return; const bak = it.alt, igual = plano(n) === plano(it.ejercicio); if (igual) delete it.alt; else it.alt = n;
    S.vrPick[s.id] = `${o.bi}.${o.ii}`; queueSave(); render();
    toastUndo(igual ? `Vuelve a ${n}` : `Cambiado por ${n}`, () => { if (S.draft !== D) return; if (bak === undefined) delete it.alt; else it.alt = bak; queueSave(); render(); });
  };
  A["cam-orig"] = () => { const s = ses(), o = S.cam; const it = s && o && s.bloques[o.bi].items[o.ii]; if (!it) return; const D = S.draft, bak = it.alt; closeModal(); S.cam = null; delete it.alt; queueSave(); render(); toastUndo("Vuelve el ejercicio previsto", () => { if (S.draft !== D) return; it.alt = bak; queueSave(); render(); }); };
  /* ese mismo ejercicio, abierto para editar en Diseñar */
  A["cam-dis"] = () => {
    const s = ses(), o = S.cam; if (!s || !o) return; const k = `${o.bi}.${o.ii}`; closeModal(); S.cam = null; S.camVuelta = { id: s.id, k, n: s.bloques[o.bi].items.length };
    if (S.vdEd) S.vdEd[s.id] = k; if (S.bbi) S.bbi[s.id] = o.bi;
    if (window.DMses) DMses.cambiarModo("disenar", "der"); else { S.mode = "disenar"; render(); }
    setTimeout(() => { const f = document.querySelector(`#blocks .items .item[data-b="${o.bi}"][data-i="${o.ii}"]`); if (f) f.scrollIntoView({ block: "center" }); }, 60);
  };
  A["reg-add"] = el => abre({ bi: +el.dataset.b, add: true });

  /* ---------- fila de «Ahora»: nombre que se toca y botón «Cambiar»; fuera el alternativo antiguo ---------- */
  itemRegHtml = (function (prev) { return function (s, b, bi, it, ii) {
    let h = prev(s, b, bi, it, ii); if (!h || b.grupo === "metabolico" || it.noHecho || s.estado === "hecha") return h;
    h = h.replace(/<input type="text" class="altin[^>]*>/, "").replace(/<button class="btn sm ghost" data-act="alt-tog"[^>]*>[^<]*<\/button>/, "");
    const a = h.indexOf('<div class="rtitle">'); if (a < 0 || !(it.ejercicio || it.alt || it.ejemplos || it.cat)) return h; const e = h.indexOf("</div>", a) + 6;
    return h.slice(0, e) + `<button type="button" class="cam-b" data-act="cam-open" data-b="${bi}" data-i="${ii}" aria-label="Cambiar ${esc(it.alt || it.ejercicio || it.cat || "ejercicio")} por otro">${IC}Cambiar</button>` + h.slice(e);
  }; })(itemRegHtml);
  document.addEventListener("click", ev => {
    const l = ev.target.closest && ev.target.closest("#vr-now .reg-item .rtitle > label"); if (!l || !ses() || ses().estado === "hecha") return;
    const b = l.closest(".reg-item").querySelector(".cam-b"); if (!b) return; ev.preventDefault(); ev.stopPropagation(); A["cam-open"](b);
  }, true);
  /* de vuelta de Diseñar, «Ahora» sigue en el mismo ejercicio */
  /* «Cambiar» comparte línea con la pauta (series × reps) para no alargar la tarjeta */
  const junta = () => document.querySelectorAll("#vr-now .reg-item .rbody > .cam-b").forEach(b => { const p = b.parentElement, x = p.querySelector(":scope > .rxline, :scope > .rx"); const rt = x && x.matches(".rxline") && x.querySelector(":scope > .ritools"); if (rt) { rt.before(b); return; } const d = document.createElement("div"); d.className = "cam-ln"; (x || b).before(d); if (x) d.append(x); d.append(b); });
  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { junta(); } catch (e) { console.error("cambiar.js", e); } return r; }; })(render);
  render = (function (prev) { return function (...a) {
    let r = prev.apply(this, a); const v = S.camVuelta; if (!v) return r; const s = S.draft && S.draft.data;
    if (!s || s.id !== v.id || S.view !== "sesion") { S.camVuelta = null; return r; }
    if (S.mode === "registrar") { S.camVuelta = null; const [bi, ii] = v.k.split("."); const b = (s.bloques || [])[bi]; if (b && b.items && b.items.length === v.n && b.items[ii] && !b.items[ii].hecho && S.vrPick[s.id] !== v.k) { S.vrPick[s.id] = v.k; r = prev.apply(this, a); } }
    return r; }; })(render);

  const st = document.createElement("style"); st.id = "cam-css";
  st.textContent = `
  .cam-b{display:none} .cam-ln{display:flex;align-items:center;flex-wrap:wrap;gap:4px 10px;margin:2px 0 6px} .cam-ln > .rx,.cam-ln > .rxline{flex:1 1 auto;min-width:0;margin:0!important;text-align:left}
  #vr-now .cam-b{flex:none;margin-left:auto!important;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:6px 14px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  #vr-now .rxline .cam-b + .ritools{margin-left:0!important}
  #vr-now .cam-b svg{color:var(--accent)} #vr-now .rtitle > label{cursor:pointer}
  .cam h2{margin:0} .cam-s{margin:2px 0 12px;font-size:15px;color:var(--muted);overflow-wrap:anywhere} .cam-s b{color:var(--ink)}
  .cam #cam-q{appearance:none;-webkit-appearance:none;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);width:100%;box-sizing:border-box;min-height:48px;font-size:16px!important;padding:8px 14px;border-radius:12px;margin:0 0 10px}
  .cam #cam-q:focus{outline:none;border-color:var(--accent)}
  .cam-l h3{margin:4px 0 4px;font-size:13px;font-weight:600;color:var(--muted)}
  .cam-f{display:flex;align-items:center;width:100%;min-height:54px;padding:8px 4px;border:0;border-bottom:1px solid var(--line);background:transparent;color:var(--ink);font:inherit;text-align:left;cursor:pointer} .cam-f > span{min-width:0}
  .cam-f b{display:block;font-size:17px;font-weight:600;line-height:1.25;overflow-wrap:anywhere} .cam-f small{display:block;margin-top:2px;font-size:13px;color:var(--muted)} .cam-f:active,.cam-f:hover{background:var(--surface-2)}
  .cam-libre b{color:var(--accent)} .cam-orig{border:1px solid var(--line);border-radius:12px;padding:8px 14px;margin:0 0 10px}
  .cam-p{margin-top:14px}`;
  document.head.appendChild(st);
  window.DMce = { catalogo, parecidos, busca };
})();
