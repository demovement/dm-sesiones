/* DE MOVEMENT book · arrastrar ejercicios (Diseñar y Registrar, ordenador y móvil)
   - Al empezar a arrastrar, el bloque se pliega en una lista compacta (una línea por ejercicio) para que
     quepan todos en pantalla; el que coges sigue al dedo o al ratón y los demás se apartan con suavidad.
   - Desplazamiento automático más rápido cuanto más cerca del borde.
   - Superseries: si sacas el último de un grupo, el anterior se suelta; si lo sueltas dentro de un grupo, se une.
   - «Deshacer» tras cada cambio. En el ordenador, con el asa enfocada, ↑ / ↓ mueven el ejercicio. Esc cancela.
   Sustituye a los arrastres antiguos (se interceptan antes de que lleguen a ellos). */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  const GRIP = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>`;
  const st = document.createElement("style");
  st.textContent = `
  .dz-sort{display:flex;flex-direction:column;gap:6px;padding:4px 0 8px;touch-action:none;user-select:none;-webkit-user-select:none}
  .dz-hint{display:flex;align-items:center;justify-content:center;gap:6px;font-size:12.5px;font-weight:600;color:var(--accent);padding:2px 0 4px}
  .dz-row{display:flex;align-items:center;gap:10px;min-height:50px;padding:7px 10px 7px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .15s;will-change:transform;position:relative}
  .dz-row.ss{box-shadow:inset 4px 0 0 #4341EC}
  .dz-row .dz-n{font-weight:800;font-size:13px;color:var(--muted);min-width:24px;text-align:center;font-variant-numeric:tabular-nums}
  .dz-row.ss .dz-n{color:#4341EC}
  .dz-row .dz-t{flex:1;min-width:0}
  .dz-row b{display:block;font-size:14.5px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ink)}
  .dz-row small{display:block;color:var(--muted);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .dz-row .dz-g{color:var(--muted);flex:none;display:grid;place-items:center}
  .dz-row.done b{color:var(--muted)}
  .dz-row.lift{transition:box-shadow .15s;z-index:6;border-color:var(--accent);box-shadow:0 16px 36px rgba(29,29,27,.24);cursor:grabbing;background:var(--surface)}
  .dz-row.lift .dz-g{color:var(--accent)}
  body.dz-drag,body.dz-drag *{cursor:grabbing!important;user-select:none!important;-webkit-user-select:none!important}
  @media (prefers-reduced-motion:reduce){.dz-row{transition:none}}
  @media (hover:none){.dz-esc{display:none}}
  /* asas más fáciles de coger con el dedo */
  @media (pointer:coarse){
    .items .item .drag{width:40px;height:40px}
    .rgrip{padding:11px 10px!important;margin-right:-6px}
  }
  .drag:focus-visible,.rgrip:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
  :root[data-theme="dark"] .dz-row.ss{box-shadow:inset 4px 0 0 #8F8DFF}
  @media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .dz-row.ss{box-shadow:inset 4px 0 0 #8F8DFF}}`;
  document.head.appendChild(st);

  let D = null;
  const reduce = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  const navH = () => (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--navh")) || 58);

  function contexto(h) {
    const d = S.draft; if (!d || !d.data || !Array.isArray(d.data.bloques)) return null;
    if (h.classList.contains("drag")) { const item = h.closest(".item"); if (!item) return null; const list = item.parentElement; return { modo: "dis", bi: +h.dataset.b, ii: +h.dataset.i, list }; }
    if (h.classList.contains("rgrip")) { const row = h.closest(".reg-item"); if (!row) return null; return { modo: "reg", bi: +row.dataset.b, ii: +row.dataset.i, list: row.parentElement }; }
    return null;
  }
  const itemsDe = bi => (((S.draft.data.bloques || [])[bi] || {}).items) || [];
  function etiquetas(b) { const items = b.items || []; let NU = null; try { if (b.grupo !== "metabolico") NU = ssNums(items); } catch (e) {} return items.map((it, i) => NU ? { lab: NU[i].lab, ss: !!NU[i].g } : { lab: String(i + 1), ss: false }); }
  function filaHtml(it, e) {
    const nom = it.ejercicio || it.cat || "Ejercicio sin nombre";
    const sub = [it.series && it.reps ? `${it.series} × ${it.reps}` : (it.reps || ""), it.carga || "", it.cat && it.ejercicio ? it.cat : ""].filter(Boolean).join(" · ");
    return `<div class="dz-row${e.ss ? " ss" : ""}${it.hecho ? " done" : ""}" role="option"><span class="dz-n">${esc(e.lab)}</span><span class="dz-t"><b>${it.hecho ? "✓ " : ""}${esc(String(nom))}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span><span class="dz-g">${GRIP}</span></div>`;
  }

  /* ---------- mover en los datos (con superseries) ---------- */
  function mover(items, from, to) {
    if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) return false;
    const it = items[from];
    if (from > 0 && items[from - 1].ss && (!it.ss || from === items.length - 1)) items[from - 1].ss = false; // deja su superserie
    items.splice(from, 1); it.ss = false; items.splice(to, 0, it);
    if (to > 0 && items[to - 1].ss && to < items.length - 1) it.ss = true; // cae dentro de una superserie
    if (items.length && items[items.length - 1].ss) items[items.length - 1].ss = false;
    return true;
  }
  function aplicar(bi, from, to, modo) {
    const b = S.draft.data.bloques[bi]; const antes = JSON.parse(JSON.stringify(b.items || [])); const objs = (b.items || []).slice();
    if (!mover(b.items, from, to)) return false;
    if (modo === "reg") { // las notas abiertas y «más» siguen al ejercicio
      ["riMore", "riNote"].forEach(k => { const set = S[k]; if (!set) return; const nuevos = []; [...set].forEach(x => { const [b0, i0] = x.split(".").map(Number); if (b0 !== bi) return; set.delete(x); const ni = b.items.indexOf(objs[i0]); if (ni >= 0) nuevos.push(bi + "." + ni); }); nuevos.forEach(x => set.add(x)); });
    }
    queueSave(); render();
    const d = S.draft;
    toastUndo(`Movido a la posición ${to + 1}`, () => { if (S.draft !== d) return; b.items = antes; queueSave(); render(); });
    return true;
  }

  /* ---------- arrastre ---------- */
  function preparar(ev, h) {
    const c = contexto(h); if (!c) return; const items = itemsDe(c.bi); if (items.length < 2 || !items[c.ii]) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    try { h.setPointerCapture(ev.pointerId); } catch (e) {}
    D = { ...c, h, pid: ev.pointerId, x0: ev.clientX, y0: ev.clientY, y: ev.clientY, activo: false, to: c.ii, tactil: ev.pointerType === "touch" && ev.isTrusted };
  }
  function empezar() {
    const b = S.draft.data.bloques[D.bi]; const items = b.items || []; const E = etiquetas(b);
    const box = document.createElement("div"); box.className = "dz-sort"; box.setAttribute("role", "listbox"); box.setAttribute("aria-label", "Cambiar el orden de los ejercicios");
    box.innerHTML = `<div class="dz-hint">${GRIP.replace('width="18" height="18"', 'width="14" height="14"')}Suelta donde quieras colocarlo<span class="dz-esc"> · Esc para cancelar</span></div>` + items.map((it, i) => filaHtml(it, E[i])).join("");
    D.list.before(box); D.oldDisplay = D.list.style.display; D.list.style.display = "none"; D.box = box;
    D.rows = [...box.querySelectorAll(".dz-row")]; D.row = D.rows[D.ii]; D.row.classList.add("lift");
    // que la fila cogida quede bajo el dedo
    const r = D.row.getBoundingClientRect(); window.scrollBy(0, (r.top + r.height / 2) - D.y);
    D.slots = D.rows.map(x => { const q = x.getBoundingClientRect(); return { top: q.top + scrollY, h: q.height }; });
    D.gap = D.rows.length > 1 ? D.slots[1].top - (D.slots[0].top + D.slots[0].h) : 6;
    D.startPageY = D.y + scrollY; D.activo = true; document.body.classList.add("dz-drag", "is-dragging");
    try { if (D.tactil && navigator.vibrate) navigator.vibrate(8); } catch (e) {}
    D.timer = setInterval(autoScroll, 16);
    pintar();
  }
  function pintar() {
    const py = D.y + scrollY; const from = D.ii; const H = D.slots[from].h + D.gap;
    D.row.style.transform = `translateY(${py - D.startPageY}px)`;
    // nuevo hueco: cuántas filas (sin contar la cogida) tienen su centro por encima del puntero
    let to = 0; D.slots.forEach((s, j) => { if (j !== from && s.top + s.h / 2 < py) to++; });
    D.to = to;
    D.rows.forEach((x, j) => { if (j === from) return; let t = 0; if (from < to && j > from && j <= to) t = -H; else if (from > to && j >= to && j < from) t = H; x.style.transform = t ? `translateY(${t}px)` : ""; });
  }
  function autoScroll() {
    if (!D || !D.activo) return; const top = navH() + 70, bot = innerHeight - 90; let v = 0;
    if (D.y < top) v = -Math.min(22, Math.ceil((top - D.y) / 4)); else if (D.y > bot) v = Math.min(22, Math.ceil((D.y - bot) / 4));
    if (v) { const s0 = scrollY; window.scrollBy(0, v); if (scrollY !== s0) pintar(); }
  }
  function terminar(cancelar) {
    if (!D) return; const d = D; D = null; clearInterval(d.timer); document.body.classList.remove("dz-drag", "is-dragging");
    if (!d.activo) return;
    if (d.box) d.box.remove(); d.list.style.display = d.oldDisplay || "";
    if (cancelar || d.to === d.ii) { render(); return; }
    aplicar(d.bi, d.ii, d.to, d.modo);
  }
  document.addEventListener("pointerdown", ev => {
    if (ev.button > 0) return; const h = ev.target.closest && ev.target.closest(".items .item .drag, .reg-item .rgrip"); if (!h) return; preparar(ev, h);
  }, true);
  document.addEventListener("pointermove", ev => {
    if (!D || ev.pointerId !== D.pid) return; ev.preventDefault(); D.y = ev.clientY;
    if (!D.activo) { if (Math.abs(ev.clientY - D.y0) + Math.abs(ev.clientX - D.x0) < 5) return; empezar(); return; }
    pintar();
  }, { capture: true, passive: false });
  document.addEventListener("pointerup", ev => { if (D && ev.pointerId === D.pid) { ev.stopImmediatePropagation(); terminar(false); } }, true);
  document.addEventListener("pointercancel", ev => { if (D && ev.pointerId === D.pid) { ev.stopImmediatePropagation(); terminar(true); } }, true);
  document.addEventListener("keydown", ev => {
    if (D && ev.key === "Escape") { ev.preventDefault(); terminar(true); return; }
    if (ev.key !== "ArrowUp" && ev.key !== "ArrowDown") return;
    const h = document.activeElement; if (!h || !h.matches || !h.matches(".items .item .drag, .reg-item .rgrip")) return;
    const c = contexto(h); if (!c) return; const to = c.ii + (ev.key === "ArrowUp" ? -1 : 1); if (to < 0 || to >= itemsDe(c.bi).length) return;
    ev.preventDefault(); if (!aplicar(c.bi, c.ii, to, c.modo)) return;
    const sel = c.modo === "dis" ? `.items .item .drag[data-b="${c.bi}"][data-i="${to}"]` : `.reg-item[data-b="${c.bi}"][data-i="${to}"] .rgrip`;
    const n = document.querySelector(sel); if (n) n.focus();
  }, true);
  // mientras arrastras no se repinta la pantalla (p. ej. si un compañero guarda algo): se hace al soltar
  render = (function (prev) { return function (...a) { if (D && D.activo) { D.pend = true; return; } return prev.apply(this, a); }; })(render);
  window.DMarrastre = { mover };
})();
