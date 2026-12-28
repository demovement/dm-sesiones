/* DE MOVEMENT book · Smart Groups · Horario semanal (se carga tras grupos-clase.js)
   - `sgajustes/horario` = {h: {"1".."5": ["09:30", …]}, por, fecha}: qué días (lunes a viernes) y a qué horas hay grupos.
   - Solo lo cambian los admins (Grupos › Horario y menú de cuenta › Equipo). A todos les salen esas horas en Grupos › Inicio, para pasar lista.
   - `DMgrupos.X.horas(fecha)` = horas de ese día, o null si aún no hay horario (entonces Inicio propone las de las últimas semanas).
   - Cambiar el horario no toca las clases ya dadas. Quitarlo de index.html lo revierte. */
(function () {
  "use strict";
  const G = window.DMgrupos; if (!G || !G.CLA) return;
  const { X, VISTAS, APS, pintar } = G, DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"], admin = () => { try { return !!dmAdmin(); } catch (e) { return false; } };
  let H = null, listo = false; const extra = new Set();
  const deDia = d => ((H && H.h) || {})[d] || [], total = () => [1, 2, 3, 4, 5].reduce((n, d) => n + deDia(d).length, 0);
  X.horas = f => { if (!total()) return null; return deDia(new Date(f + "T12:00:00").getDay()).slice(); };

  const st = document.createElement("style");
  st.textContent = `
  .smg-ho{display:grid;grid-template-columns:64px repeat(5,minmax(0,1fr));gap:4px;margin-top:12px}
  .smg-ho > span{font-size:13px;font-weight:600;color:var(--muted);text-align:center;padding:4px 0}
  .smg-ho button{min-width:0;min-height:44px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:600;padding:0;cursor:pointer}
  .smg-ho button.h{border-color:transparent;background:none;font-family:var(--f-num,inherit)}
  .smg-ho button[aria-pressed="true"]{background:var(--vis-acc-fill,var(--accent));border-color:var(--vis-acc-fill,var(--accent));color:var(--vis-acc-fill-ink,#fff)}
  .smg-hr2{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-top:8px;font-size:15px}
  .smg-hr2 b{display:block;font-size:13px;color:var(--muted)}
  @media (max-width:760px){.smg-hr2{grid-template-columns:minmax(0,1fr);gap:4px}.smg-hr2 > div{display:flex;gap:12px}.smg-hr2 b{flex:none;width:80px}}`;
  document.head.appendChild(st);

  APS.splice(1, 0, ["hor", "Horario", admin]);
  VISTAS.hor = () => {
    if (!admin()) return `<p class="smg-m">El horario lo ponen los administradores.</p>`; if (!listo) return `<p class="smg-m">Cargando…</p>`;
    const F = new Set(extra); for (let i = 7; i <= 21; i++) F.add(String(i).padStart(2, "0") + ":00"); [1, 2, 3, 4, 5].forEach(d => deDia(d).forEach(h => F.add(h))); const n = total();
    return `<div class="smg-h"><div><h1>Horario de grupos</h1><p class="smg-m">Toca un hueco para poner o quitar un grupo. Se guarda solo.</p></div><span class="smg-t ${n ? "ac" : ""}">${n} ${n === 1 ? "grupo" : "grupos"} a la semana</span></div>
    <section class="card"><div class="smg-ho"><span></span>${DIAS.map(d => `<span title="${d}">${d.slice(0, 3)}</span>`).join("")}
      ${[...F].sort().map(h => `<button class="h" data-act="smg-hf5" data-h="${h}" aria-label="${h}: poner o quitar de lunes a viernes">${h}</button>${DIAS.map((d, i) => { const si = deDia(i + 1).includes(h); return `<button data-act="smg-hh" data-d="${i + 1}" data-h="${h}" aria-pressed="${si}" aria-label="${d} a las ${h}">${si ? "✓" : ""}</button>`; }).join("")}`).join("")}</div>
      <p class="smg-m" style="margin-top:8px">Toca la hora para ponerla de lunes a viernes de una vez.</p>
      <label class="smg-l" for="smg-hx">Añadir otra hora, por ejemplo las 9:30</label><div class="smg-ti" style="margin-top:0"><input type="time" id="smg-hx" step="300"><button class="btn" data-act="smg-hx">Añadir fila</button></div></section>
    <section class="card"><h2>Así queda la semana</h2>${n ? `<div class="smg-hr2">${DIAS.map((d, i) => `<div><b>${d}</b><span>${deDia(i + 1).join(", ") || "Sin grupos"}</span></div>`).join("")}</div>` : `<p class="smg-m">Aún no hay ningún grupo puesto.</p>`}</section>`;
  };
  let cola = Promise.resolve();
  async function guarda(h, undo) {
    const antes = H; H = { h, por: G.yo(), fecha: new Date().toISOString() }; pintar(); const o = clone(H);
    cola = cola.then(() => write("sgajustes/horario", o)).then(() => { if (undo) toastUndo(undo, () => guarda((antes || {}).h || {})); }, () => { H = antes; pintar(); }); await cola;
  }
  const pon = (h, D, si) => { const o = clone((H && H.h) || {}); D.forEach(d => { const L = new Set(o[d] || []); if (si) L.add(h); else L.delete(h); o[d] = [...L].sort(); }); return o; };
  A["smg-hh"] = el => { if (!admin()) return; const { d, h } = el.dataset; extra.add(h); return guarda(pon(h, [d], !deDia(d).includes(h))); };
  A["smg-hf5"] = el => { if (!admin()) return; const h = el.dataset.h, D = [1, 2, 3, 4, 5], si = !D.every(d => deDia(d).includes(h)); extra.add(h); return guarda(pon(h, D, si), si ? `Grupo de las ${h}, de lunes a viernes` : `Quitado el grupo de las ${h}`); };
  A["smg-hx"] = () => { const v = ($("#smg-hx") || {}).value; if (!/^\d\d:\d\d$/.test(v || "")) { toast("Pon la hora"); return; } extra.add(v); if (document.activeElement) document.activeElement.blur(); pintar(); const b = document.querySelector(`[data-act="smg-hh"][data-d="1"][data-h="${v}"]`); if (b) { b.scrollIntoView({ block: "center" }); b.focus({ preventScroll: true }); } };
  A["smg-hir"] = () => { S.smg.ap = "hor"; go("grupos"); };

  /* menú de cuenta › Equipo */
  const menu = () => { const pop = document.querySelector(".mnupop"); if (!pop || !admin() || pop.querySelector('[data-act="smg-hir"]')) return; const r = pop.querySelector('.bkm-g[data-g="equipo"]'); if (!r) return;
    const b = document.createElement("button"); b.dataset.act = "smg-hir"; b.innerHTML = `${G.ic("calendar", 18)}Horario de grupos`; let f = r; while (f.nextElementSibling && f.nextElementSibling.tagName === "BUTTON") f = f.nextElementSibling; f.after(b); };
  document.addEventListener("click", () => setTimeout(menu, 0), true);

  const antes = X.datos;
  X.datos = () => { if (antes) antes(); S.db.doc("sgajustes/horario").onSnapshot(d => { H = d.exists ? dmClone(d.data()) : null; listo = true; if (S.view === "grupos" && ["inicio", "hor"].includes(S.smg.ap) && !/^(INPUT|SELECT)$/.test((document.activeElement || {}).tagName || "")) G.cuandoPueda(pintar); }, e => errLog("grupos horario", e)); };
})();
