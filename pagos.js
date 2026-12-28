/* pagos.js — «Pendiente de pago»: la mensualidad de todos los clientes, de una vez. Va tras inactivos.js y justo antes de centro.js.
   - Centro › «Mensualidades» (solo admins, lo pinta centro.js con `DMpagos.centro()`): un interruptor por mes. Al encenderlo (hoja `S.mp`, elige el mes),
     todos los clientes activos quedan pendientes de pago. No entran antiguos, canjeos ni fichas de sustitución (el cliente ya está en su ficha).
   - Cada cliente: interruptor en su ficha (`.mp-card`, mitad derecha de la cabecera). Lo apaga cualquiera del equipo cuando ha pagado, con Deshacer.
     En Clientes › Lista, etiqueta `.mp-t` y filtro «Pendientes de pago» (etiquetas.js, `S.etP`).
   - Corregir un error pasado el Deshacer: Centro › «Han pagado» › «No ha pagado» (admins).
   No toca las fichas. Colecciones: `pagos` (una fila por mes, id AAAA-MM) = {mes, activa, clientes:[ids al encender], por, fecha}: solo la escriben admins
   (supabase-schema.sql, sección 10); `pagados` (id mes__cliente) = {mes, clientId, por, fecha}: cualquiera del equipo.
   Apagar un mes no borra quién había pagado. Quitarlo de index.html lo revierte. Pruebas: datos-privados/_pagos.js (`__pagos()`, `__pagosEnt()`). */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined" || typeof render !== "function") return;
  const P = {}, H = {}; let lP = false, lH = false; // meses encendidos y quién ha pagado
  const adm = () => typeof dmAdmin === "function" && dmAdmin(), yo = () => (window.dmYo ? dmYo() : "") || "";
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`, cap = c => String(c.nombre || "Sin nombre").toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase());
  const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const mTx = m => MES[+m.slice(5) - 1], mTxA = m => `${mTx(m)} de ${m.slice(0, 4)}`, mayus = t => t.charAt(0).toUpperCase() + t.slice(1);
  const sig = m => { const y = +m.slice(0, 4), k = +m.slice(5); return k === 12 ? `${y + 1}-01` : `${y}-${String(k + 1).padStart(2, "0")}`; };
  const actual = () => today().slice(0, 7), toca = () => +today().slice(8) >= 20 ? sig(actual()) : actual(); // desde el día 20, el mes siguiente
  const key = (m, id) => `${m}__${id}`, listo = () => lP && lH && !!S.loaded && Object.values(S.loaded).every(Boolean);
  const cuenta = c => !!c && c.activo !== false && c.tipo !== "canjeo" && c.tipo !== "sustitucion";
  const paraMarcar = () => Object.values(S.clients || {}).filter(cuenta);
  const meses = () => Object.values(P).filter(p => p.activa).sort((a, b) => a.mes.localeCompare(b.mes));
  const suyos = p => (p.clientes || []).map(id => S.clients[id]).filter(cuenta).sort((a, b) => cap(a).localeCompare(cap(b), "es"));
  const faltan = p => suyos(p).filter(c => !H[key(p.mes, c.id)]), pagaron = p => suyos(p).filter(c => H[key(p.mes, c.id)]);
  // meses que debe un cliente; vacío mientras no se sabe
  const debe = c => lP && lH && cuenta(c) ? meses().filter(p => (p.clientes || []).includes(c.id) && !H[key(p.mes, c.id)]).map(p => p.mes) : [];

  /* ---------- estilos ---------- */
  const st = document.createElement("style"); st.id = "mp-css";
  st.textContent = `
  .mp-sw{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:8px 12px;border:0;background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
  .mp-sw .x{flex:1;min-width:0;overflow-wrap:anywhere} .mp-sw b{display:block;font-size:15px;font-weight:650;line-height:1.3} .mp-sw small{display:block;margin-top:4px;font-size:13px;line-height:1.4;color:var(--muted)}
  .mp-sw .p{flex:none;position:relative;width:48px;height:28px;border-radius:999px;border:1px solid var(--muted);background:var(--surface-2);transition:background .16s,border-color .16s}
  .mp-sw .p::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:var(--muted);transition:transform .16s,background .16s}
  .mp-sw[aria-checked="true"] .p{background:var(--vis-acc-fill,var(--accent));border-color:var(--vis-acc-fill,var(--accent))}
  .mp-sw[aria-checked="true"] .p::after{transform:translateX(20px);background:#fff}
  .mp-sw .e{flex:none;font-size:13px;font-weight:650;color:var(--muted)}
  @media (prefers-reduced-motion:reduce){.mp-sw .p,.mp-sw .p::after{transition:none}}
  body.vis-fic .vf-der > .mp-card{background:var(--vf-bad-soft)!important;padding:4px!important}
  .mp-card .mp-sw + .mp-sw{border-top:1px solid var(--line)} .mp-card .mp-sw b{color:var(--vf-bad,var(--bad))} .mp-card .mp-sw small{color:var(--ink)}
  .mp-t{display:inline-block;margin:4px 0 0;padding:4px 8px;border-radius:999px;background:var(--vf-bad-soft,var(--surface-2));color:var(--vf-bad,var(--bad));font-size:13px;font-weight:650;line-height:1.3}
  .mp-h h2{margin:0;font-size:20px;line-height:1.3} .mp-h p{margin:8px 0 0;font-size:15px;line-height:1.45;color:var(--muted)}
  .mp-h > .row{margin-top:16px}
  .mp-m{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}
  .mp-m button{min-height:44px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;cursor:pointer}
  .mp-m button[aria-pressed="true"]{background:var(--vis-acc-fill,var(--accent));border-color:var(--vis-acc-fill,var(--accent));color:var(--vis-acc-fill-ink,#fff)}`;
  document.head.appendChild(st);
  const sw = (on, act, dat, t, s, e) => `<button type="button" class="mp-sw" role="switch" aria-checked="${on}" data-act="${act}" ${dat}><span class="x"><b>${t}</b><small>${s}</small></span>${e ? `<span class="e">${e}</span>` : ""}<span class="p" aria-hidden="true"></span></button>`;

  /* ---------- guardar ---------- */
  const guarda = async (ruta, M, id, d) => { if (d) { await write(`${ruta}/${id}`, d); M[id] = d; } else { await remove(`${ruta}/${id}`); delete M[id]; } };
  const falloG = () => toast("No se ha podido guardar. Prueba otra vez");
  async function paga(m, id, si) {
    const k = key(m, id), antes = H[k] || null, c = S.clients[id]; if (!c || !!antes === si) return;
    try { await guarda("pagados", H, k, si ? { mes: m, clientId: id, por: yo(), fecha: today() } : null); } catch (e) { return falloG(); }
    render(); toastUndo(si ? `${cap(c)}: ${mTx(m)} pagado` : `${cap(c)}: ${mTx(m)}, pendiente de pago`, async () => { try { await guarda("pagados", H, k, antes); } catch (e) { falloG(); } render(); });
  }

  /* ---------- Centro ---------- */
  // un interruptor para el mes que toca y otro por cada mes encendido con gente sin pagar; `grupo` es el de centro.js
  function centro(grupo) {
    if (!listo()) return `<p role="status">Comprobando los pagos…</p>`;
    const t = toca(), on = meses().filter(p => p.mes >= actual() || faltan(p).length), L = on.some(p => p.mes === t) ? on : [...on, { mes: t }], n = paraMarcar().length;
    return `<ul class="ce-l">${L.map(p => { if (!p.activa) return `<li>${sw(false, "mp-abre", `data-v="${p.mes}"`, `Pendientes de pago · ${mTx(p.mes)}`, `Al encenderlo, ${pl(n, "cliente queda pendiente", "clientes quedan pendientes")} de pago`, "Apagado")}</li>`;
      const f = faltan(p), o = pagaron(p), fila = (c, b, a, s) => ({ t: cap(c), s, b, a, id: key(p.mes, c.id) });
      return `<li>${sw(true, "mp-off", `data-v="${p.mes}"`, `Pendientes de pago · ${mTx(p.mes)}`, f.length ? `Faltan ${f.length} de ${f.length + o.length}` : `Han pagado todos (${o.length})`, "Encendido")}</li>
        ${f.length ? grupo({ k: "mp-f" + p.mes, t: `Sin pagar ${mTx(p.mes)}`, s: "Márcalo solo cuando haya abonado la mensualidad", v: f.map(c => fila(c, "Ha pagado", "mp-si", [c.entrenador ? `de ${c.entrenador}` : "sin entrenador"])) }) : ""}
        ${o.length ? grupo({ k: "mp-o" + p.mes, t: `Han pagado ${mTx(p.mes)}`, s: "", v: o.map(c => { const r = H[key(p.mes, c.id)]; return fila(c, "No ha pagado", "mp-no", [`lo marcó ${r.por || "alguien"}`, r.fecha ? fmt(r.fecha) : ""]); }) }) : ""}`; }).join("")}</ul>`;
  }
  const pendientes = () => new Set(meses().flatMap(p => faltan(p).map(c => c.id))).size;
  function hoja() {
    const m = S.mp, n = paraMarcar().length, o = [actual(), sig(actual())];
    modal(`<div class="mp-h"><h2>¿Marcar a ${pl(n, "cliente", "clientes")} como pendientes de pago?</h2>
      <p>Lo verá el equipo en la ficha de cada uno y en la lista de clientes, hasta que alguien marque que ha pagado. A los clientes no se les envía nada.</p>
      <div class="mp-m" role="group" aria-label="Qué mensualidad">${o.map(x => `<button type="button" data-act="mp-mes" data-v="${x}" aria-pressed="${x === m}"${(P[x] || {}).activa ? " disabled" : ""}>${mayus(mTxA(x))}</button>`).join("")}</div>
      <p>No entran los antiguos, los canjeos ni las fichas de sustitución.</p>
      <div class="row"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="mp-on">Marcar ${mTx(m)}</button></div></div>`);
  }
  A["mp-abre"] = el => { if (!adm()) return; S.mp = el.dataset.v; hoja(); };
  A["mp-mes"] = el => { S.mp = el.dataset.v; hoja(); const b = document.querySelector('.mp-m [aria-pressed="true"]'); if (b) b.focus({ preventScroll: true }); };
  A["mp-on"] = async el => {
    const m = S.mp; if (!adm() || !m) return; const antes = P[m] || null, L = paraMarcar().map(c => c.id), libre = ocupa(el, "Marcando…");
    try { await guarda("pagos", P, m, { mes: m, activa: true, clientes: L, por: yo(), fecha: today() }); } catch (e) { libre(); return falloG(); }
    S.mp = null; closeModal(); render(); toastUndo(`${pl(L.length, "cliente pendiente", "clientes pendientes")} de pago: ${mTx(m)}`, async () => { try { await guarda("pagos", P, m, antes); } catch (e) { falloG(); } render(); });
  };
  A["mp-off"] = async el => {
    const m = el.dataset.v, antes = P[m]; if (!adm() || !antes) return;
    try { await guarda("pagos", P, m, { ...antes, activa: false }); } catch (e) { return falloG(); }
    render(); toastUndo(`Mensualidad de ${mTx(m)} apagada para todos`, async () => { try { await guarda("pagos", P, m, antes); } catch (e) { falloG(); } render(); });
  };
  const parte = el => { const [m, id] = String(el.dataset.id).split("__"); return [m, id]; };
  A["mp-si"] = el => paga(...parte(el), true);
  A["mp-no"] = el => { if (adm()) return paga(...parte(el), false); };
  A["mp-centro"] = () => { S.ce = true; if (S.view !== "hoy") go("hoy"); else render(); const h = document.getElementById("ce-mp"); if (h) scrollTo(0, Math.max(0, h.getBoundingClientRect().top + scrollY - 90)); };

  /* ---------- ficha y lista ---------- */
  function ficha() {
    const m = document.getElementById("main"); if (!m) return; m.querySelectorAll(".mp-card").forEach(x => x.remove());
    const c = S.view === "cliente" && S.draft && S.draft.scope === "client" && S.draft.data, D = c ? debe(c) : [], h = m.querySelector(":scope > .head"); if (!h || !D.length) return;
    h.insertAdjacentHTML("afterend", `<section class="info mp-card" aria-label="Pendiente de pago">${D.map(x => sw(true, "mp-si", `data-id="${esc(key(x, c.id))}"`, `Pendiente de pago · ${mTx(x)}`, "Apágalo solo cuando haya abonado la mensualidad")).join("")}</section>`);
    if (window.DMvisFic) DMvisFic.derecha();
  }
  if (typeof cliRow === "function") cliRow = (prev => function (c, act) { const h = prev(c, act), D = S.view === "clientes" ? debe(c) : []; return D.length ? h.replace(/(<small>)/, `<span class="mp-t">Pendiente de pago · ${D.map(mTx).join(", ")}</span>$1`) : h; })(cliRow);
  render = (prev => function (...a) { const r = prev.apply(this, a); try { ficha(); } catch (e) { console.error("pagos.js", e); } return r; })(render);

  const llega = () => { if (S.view === "cliente") ficha(); else if (S.view === "clientes" || S.view === "panel") scheduleRender(); }; // Centro se repasa solo
  const oye = setInterval(() => { if (!S.db) return; clearInterval(oye);
    S.db.collection("pagos").onSnapshot(s => { for (const k in P) delete P[k]; s.forEach(d => { P[d.id] = d.data(); }); lP = true; llega(); }, () => {});
    S.db.collection("pagados").onSnapshot(s => { for (const k in H) delete H[k]; s.forEach(d => { H[d.id] = d.data(); }); lH = true; llega(); }, () => {});
  }, 300);
  window.DMpagos = { P, H, debe, centro, pendientes, toca, get listo() { return listo(); }, get hay() { return meses().length > 0; } };
})();
