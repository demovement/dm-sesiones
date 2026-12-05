/* DE MOVEMENT book · Planificar el mes (periodización mensual)
   - «Planificar mes»: en una sola hoja eliges los días habituales (L–V), una plantilla para todo el mes o una por día, y qué fechas.
     Propone tantas sesiones como diga su servicio (p. ej. «1:1 · 8 sesiones» → 8), contando las que ya tiene ese mes.
     Crea todas las sesiones del mes de una vez, cada una sobre la última con esa plantilla (con sus cargas) o desde la plantilla limpia.
   - Progresión más clara: al registrar una sesión, las cargas logradas pasan a la siguiente sesión planificada con la misma
     plantilla. Si no hay ninguna, se sigue creando la copia para el mismo día de la semana siguiente (como antes).
   - Tarjeta «Plan del mes» y tarjeta «Próxima» de la ficha: cuántas sesiones lleva el mes y botón «Planificar mes».
   - Aviso en el Dashboard los últimos días del mes si un cliente que planifica por meses aún no tiene el mes siguiente.
   Datos del cliente: diasEntreno (ya existía), plantillaDia = {L: id de plantilla, …}, baseDia = {L: "ult" | "tpl"}.
   Sesiones creadas: planMes = "AAAA-MM". */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  const DS = [["L", "Lunes", 1], ["M", "Martes", 2], ["X", "Miércoles", 3], ["J", "Jueves", 4], ["V", "Viernes", 5]];
  const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const mesNom = k => MES[+k.slice(5, 7) - 1] || k;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const mesSig = k => { const d = new Date(k + "-15T12:00:00"); d.setMonth(d.getMonth() + 1); return iso(d).slice(0, 7); };
  const hoy = () => today();
  const nom1 = c => String((c && c.nombre) || "").split(" ")[0] || "el cliente";
  const capi = s => String(s || "").toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase());
  const corto = f => { const d = new Date(f + "T12:00:00"); return `${["dom", "lun", "mar", "mié", "jue", "vie", "sáb"][d.getDay()]} ${d.getDate()}`; };
  const letra = f => { const w = new Date(f + "T12:00:00").getDay(); return (DS.find(x => x[2] === w) || [])[0] || ""; };

  /* cuántas sesiones al mes incluye su servicio */
  function cupo(c) {
    const s = String((c && c.servicio) || "");
    let m = s.match(/(\d+)\s*sesion/i); if (m) return +m[1];
    m = s.match(/bono\s*(\d+)/i); if (m) return +m[1];
    return null;
  }
  const delMes = (c, k) => sessionsOf(c.id).filter(s => s.fecha && s.fecha.slice(0, 7) === k && s.estado !== "cancelada" && !s.cancelada);
  function fechasMes(k, dias, desde) {
    const out = []; const d = new Date(k + "-01T12:00:00"); const W = new Set(dias.map(x => (DS.find(y => y[0] === x) || [])[2]));
    while (iso(d).slice(0, 7) === k) { const f = iso(d); if (f >= desde && W.has(d.getDay())) out.push(f); d.setDate(d.getDate() + 1); }
    return out;
  }
  const viajes = c => (c.eventos || []).filter(e => e.tipo === "viaje").map(e => e.fecha);
  function cliente(cid) { const enFicha = S.draft && S.draft.scope === "client" && S.draft.data && S.draft.data.id === cid; return { c: enFicha ? S.draft.data : S.clients[cid], enFicha }; }
  function tplOrden(c) { const sug = suggestedTipo(c); const L = tplList(); return [...L.filter(t => t.tipo === sug), ...L.filter(t => t.tipo !== sug)]; }
  function ultimaCon(c, tplId) { return sessionsOf(c.id).filter(s => s.plantillaId === tplId && s.estado !== "cancelada" && !s.cancelada).sort(byFechaDesc)[0] || null; }
  function nombreTpl(id) { const t = S.templates[id]; return t ? t.nombre : ""; }

  /* ---------- estilos ---------- */
  const st = document.createElement("style");
  st.textContent = `
  .pm h2{margin-bottom:4px}
  .pm .pm-sub{margin:0 0 12px;color:var(--muted);font-size:15px}
  .pm .pm-h{display:flex;align-items:baseline;gap:8px;margin:16px 0 8px;font-weight:750}
  .pm .pm-h small{font-weight:600;color:var(--muted)}
  .pm .pm-mes{display:flex;gap:8px}
  .pm .pm-mes button,.pm .pm-d button,.pm .pm-f button{min-height:44px;border:1.5px solid var(--line);background:var(--surface);border-radius:12px;font:inherit;font-weight:700;color:var(--ink);cursor:pointer;padding:6px 12px}
  .pm .pm-mes button{flex:1;text-transform:capitalize}
  .pm .pm-mes button[aria-pressed="true"],.pm .pm-d button[aria-pressed="true"]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,var(--surface));color:var(--accent)}
  .pm .pm-d{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
  .pm .pm-d button{padding:6px 0}
  .pm .pm-t{display:flex;flex-direction:column;gap:10px}
  .pm .pm-tr{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--surface-2)}
  .pm .pm-tr > b{display:block;margin-bottom:6px}
  .pm .pm-tr select{width:100%;min-height:44px;font:inherit;border:1.5px solid var(--line);border-radius:10px;padding:0 10px;background:var(--surface);color:var(--ink)}
  .pm .pm-tr label{display:flex;align-items:flex-start;gap:8px;margin-top:8px;font-size:15px;min-height:30px}
  .pm .pm-tr label input{width:20px;height:20px;margin:1px 0 0;flex:none}
  .pm .pm-tr label small{display:block;color:var(--muted);font-size:13px}
  .pm .pm-f{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px}
  .pm .pm-f button{display:flex;flex-direction:column;align-items:flex-start;gap:1px;text-align:left;line-height:1.2}
  .pm .pm-f button small{font-size:13px;font-weight:600;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
  .pm .pm-f button[aria-pressed="true"]{border-color:var(--accent);background:var(--accent);color:#fff}
  .pm .pm-f button[aria-pressed="true"] small{color:#fff;opacity:.9}
  .pm .pm-f button.ya{border-style:dashed;background:var(--surface-2);cursor:default;opacity:.85}
  .pm .pm-f button.ya small{color:var(--ok)}
  .pm .pm-cnt{margin:12px 0 0;padding:10px 12px;border-radius:12px;background:var(--surface-2);font-size:15px}
  .pm .pm-cnt.mal{background:color-mix(in srgb,var(--warn) 12%,var(--surface));}
  .pm .pm-vacio{color:var(--muted);font-size:15px;margin:4px 0}
  .pm .row{margin-top:16px}
  .pm [data-act="pm-crear"][disabled]{opacity:.45;cursor:not-allowed}
  .pm-now{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;padding-top:10px;border-top:1px solid var(--line);font-size:15px}
  .pm-now > span{flex:1;min-width:150px}
  .pm-now b{text-transform:capitalize}
  .pm-now .btn{min-height:40px}
  .plancard .pm-box{display:flex;flex-direction:column;gap:12px;margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}
  .plancard .pm-row{display:flex;align-items:center;gap:12px}
  .plancard .pm-row > div{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
  .plancard .pm-row small{color:var(--muted);font-size:13px}
  .plancard .pm-row b::first-letter{text-transform:uppercase}
  .plancard .pm-fin{display:flex;flex-direction:column;align-items:flex-start;gap:2px}
  .plancard .pm-fin small{color:var(--muted);font-size:13px}
  @media (max-width:420px){ .plancard .pm-row{flex-wrap:wrap} .plancard .pm-row .btn{width:100%;justify-content:center} }
  .pm .pm-n{flex:none;width:26px;height:26px;border-radius:50%;display:inline-grid;place-items:center;background:var(--accent);color:#fff;font-size:13px;font-weight:800;align-self:center}
  .pm .pm-h{align-items:center;font-size:17px}
  .pm .pm-op,.pm .pm-base{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .pm .pm-base{margin-top:8px}
  .pm .pm-op button,.pm .pm-base button{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;min-height:56px;padding:9px 11px;border:1.5px solid var(--line);border-radius:12px;background:var(--surface);font:inherit;color:var(--ink);cursor:pointer}
  .pm .pm-op button b,.pm .pm-base button b{font-size:15px}
  .pm .pm-op button small,.pm .pm-base button small{font-size:13px;color:var(--muted);line-height:1.3}
  .pm .pm-op button[aria-checked="true"],.pm .pm-base button[aria-checked="true"]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--surface));box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 16%,transparent)}
  .pm .pm-op button[aria-checked="true"] b::after,.pm .pm-base button[aria-checked="true"] b::after{content:" ✓";color:var(--accent)}
  .pm .pm-op{margin-bottom:10px}
  .pm .pm-1a{margin:8px 0 0;font-size:13px;color:var(--muted)}
  .pm .pm-cnt p{margin:0}
  .pm .pm-cnt .pm-que{margin-top:6px;font-size:15px}
  @media (max-width:380px){ .pm .pm-op,.pm .pm-base{grid-template-columns:minmax(0,1fr)} }`;
  document.head.appendChild(st);

  /* ---------- hoja «Planificar mes» ---------- */
  function abrir(cid, mes) {
    const { c } = cliente(cid); if (!c) return;
    if (!tplList().length) { toast("No hay plantillas. Crea una en Plantillas."); return; }
    const k0 = mesKey();
    const k = mes || (new Date().getDate() >= 22 && !delMes(c, mesSig(k0)).length ? mesSig(k0) : k0);
    const dias = (c.diasEntreno || []).slice();
    const P = { cid, mes: k, dias, modo: c.planModo === "una" ? "una" : "dia", tpl: { ...(c.plantillaDia || {}) }, base: { ...(c.baseDia || {}) }, sel: null };
    if (c.plantillaMes && S.templates[c.plantillaMes]) P.tpl["*"] = c.plantillaMes;
    // plantilla por día: la guardada, o la de su última sesión ese día de la semana, o la sugerida
    dias.forEach(d => { if (!P.tpl[d] || !S.templates[P.tpl[d]]) P.tpl[d] = tplDe(c, d); });
    if (!P.tpl["*"] || !S.templates[P.tpl["*"]]) P.tpl["*"] = P.tpl[dias[0]] || tplDe(c, "*");
    S.pm = P; proponer(); pintar();
  }
  const kd = (P, d) => (P.modo === "una" ? "*" : d);
  function tplDe(c, d) {
    const s = sessionsOf(c.id).filter(x => x.plantillaId && S.templates[x.plantillaId] && letra(x.fecha) === d && x.estado !== "cancelada").sort(byFechaDesc)[0];
    if (s) return s.plantillaId;
    const L = tplOrden(c); const usadas = new Set(Object.values(S.pm ? S.pm.tpl : {}));
    return (L.find(t => !usadas.has(t.id)) || L[0] || {}).id || "";
  }
  function proponer() {
    const P = S.pm; const { c } = cliente(P.cid); if (!c) return;
    const desde = P.mes === mesKey() ? hoy() : P.mes + "-01";
    const ya = new Set(delMes(c, P.mes).map(s => s.fecha)); const via = new Set(viajes(c));
    const libres = fechasMes(P.mes, P.dias, desde).filter(f => !ya.has(f));
    const n = cupo(c); const falta = n === null ? libres.length : Math.max(0, n - delMes(c, P.mes).length);
    P.sel = new Set(libres.filter(f => !via.has(f)).slice(0, falta));
  }
  function html() {
    const P = S.pm; const { c } = cliente(P.cid); const k0 = mesKey(); const meses = [k0, mesSig(k0)];
    const n = cupo(c); const ses = delMes(c, P.mes); const ya = new Map(ses.map(s => [s.fecha, s]));
    const desde = P.mes === k0 ? hoy() : P.mes + "-01";
    const F = [...new Set([...fechasMes(P.mes, P.dias, desde), ...ses.filter(s => s.fecha >= desde).map(s => s.fecha)])].sort();
    const via = new Set(viajes(c)); const L = tplOrden(c); const sug = suggestedTipo(c);
    const opts = sel => (L.length ? `${L.map(t => `<option value="${esc(t.id)}"${t.id === sel ? " selected" : ""}>${esc(t.nombre)}${t.tipo === sug ? " · sugerida" : ""}</option>`).join("")}` : "");
    const total = ses.length + P.sel.size;
    const cnt = n === null
      ? `Se crearán <b>${P.sel.size}</b> sesiones${ses.length ? ` (ya tiene ${ses.length} en ${mesNom(P.mes)})` : ""}.`
      : `Su servicio (${esc(c.servicio)}) incluye <b>${n}</b> al mes: ${ses.length ? `ya tiene ${ses.length} + ` : ""}<b>${P.sel.size}</b> nuevas = ${total}${total > n ? " · <b>más de las del servicio</b>" : total < n ? ` · faltan ${n - total}` : " ✓"}.`;
    return `<div class="pm"><h2>Planificar mes · ${esc(capi(nom1(c)))}</h2>
      <p class="pm-sub">Crea de una vez todas las sesiones del mes en sus días habituales. Son tres pasos; luego podrás diseñar o cambiar cada sesión tocándola en el «Plan mes a mes».</p>
      <div class="pm-mes" role="group" aria-label="Mes">${meses.map(m => `<button type="button" data-act="pm-mes" data-v="${m}" aria-pressed="${P.mes === m}">${mesNom(m)}</button>`).join("")}</div>
      <div class="pm-h"><span class="pm-n">1</span>¿Qué días entrena?</div>
      <div class="pm-d" role="group" aria-label="Días habituales">${DS.map(([v, l]) => `<button type="button" data-act="pm-dia" data-v="${v}" aria-pressed="${P.dias.includes(v)}" aria-label="${l}">${l.slice(0, 3)}</button>`).join("")}</div>
      <div class="pm-h"><span class="pm-n">2</span>¿Con qué plantilla?</div>
      <div class="pm-op" role="radiogroup" aria-label="Plantillas"><button type="button" role="radio" data-act="pm-modo" data-v="una" aria-checked="${P.modo === "una"}"><b>La misma todo el mes</b><small>Todas las sesiones con una plantilla; cada una progresa sobre la anterior.</small></button><button type="button" role="radio" data-act="pm-modo" data-v="dia" aria-checked="${P.modo === "dia"}"><b>Una distinta cada día</b><small>Por ejemplo, lunes A1 y jueves A2.</small></button></div>
      ${P.dias.length ? `<div class="pm-t">${(P.modo === "una" ? ["*"] : P.dias).map(d => { const lbl = d === "*" ? "Todas las sesiones del mes" : (DS.find(x => x[0] === d) || [])[1]; const ult = P.tpl[d] && ultimaCon(c, P.tpl[d]); const b = P.base[d] !== "tpl";
        return `<div class="pm-tr"><b>${lbl}</b><select data-pm-tpl="${d}" aria-label="Plantilla: ${lbl.toLowerCase()}">${opts(P.tpl[d])}</select>
          ${ult ? `<div class="pm-base" role="radiogroup" aria-label="Punto de partida"><button type="button" role="radio" data-act="pm-base" data-d="${d}" data-v="ult" aria-checked="${b}"><b>Seguir donde lo dejó</b><small>Copia la del ${esc(fmt(ult.fecha))}${ult.estado === "hecha" ? " con sus cargas" : " (aún sin registrar)"}</small></button><button type="button" role="radio" data-act="pm-base" data-d="${d}" data-v="tpl" aria-checked="${!b}"><b>Plantilla limpia</b><small>Empieza de cero, sin cargas</small></button></div>` : `<p class="pm-1a">Primera vez con esta plantilla: empieza desde la plantilla limpia.</p>`}</div>`; }).join("")}</div>`
        : `<p class="pm-vacio">Marca arriba los días que entrena.</p>`}
      <div class="pm-h"><span class="pm-n">3</span>¿Qué fechas? <small>toca una para quitarla o añadirla</small></div>
      ${F.length ? `<div class="pm-f">${F.map(f => { const s = ya.get(f); if (s) return `<button type="button" class="ya" disabled><span>${esc(corto(f))}</span><small>${s.estado === "hecha" ? "✓ hecha" : "ya tiene"}</small></button>`;
          const on = P.sel.has(f); const d = letra(f); return `<button type="button" data-act="pm-fecha" data-v="${f}" aria-pressed="${on}"><span>${esc(corto(f))}${via.has(f) ? " ✈️" : ""}</span><small>${esc(nombreTpl(P.tpl[kd(P, d)]) || "—")}</small></button>`; }).join("")}</div>`
        : `<p class="pm-vacio">${P.dias.length ? `No quedan ${P.dias.length > 1 ? "esos días" : "ese día"} en ${mesNom(P.mes)}.` : "Sin días, no hay fechas."}</p>`}
      <div class="pm-cnt${n !== null && total > n ? " mal" : ""}"><p>${cnt}</p>${P.sel.size ? `<p class="pm-que">Se crearán: <b>${[...P.sel].sort().map(f => esc(corto(f))).join(", ")}</b>${P.modo === "una" && nombreTpl(P.tpl["*"]) ? ` con <b>${esc(nombreTpl(P.tpl["*"]))}</b>` : ""}.</p><p class="pm-que">${(c.ciclo || {}).auto !== false ? "Al registrar cada una, sus cargas pasan solas a la siguiente con la misma plantilla." : "Las cargas no se pasan solas: las pones tú en cada sesión."}</p>` : ""}</div>
      <div class="row"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="pm-crear"${P.sel.size ? "" : " disabled"}>Crear ${P.sel.size} sesi${P.sel.size === 1 ? "ón" : "ones"}</button></div></div>`;
  }
  function pintar() {
    const box = document.querySelector("#modal .modal");
    if (box && box.querySelector(".pm")) { const y = box.scrollTop; box.innerHTML = html(); box.scrollTop = y; if (window.markProv) markProv(box); }
    else modal(html());
  }

  A["pm-open"] = el => abrir((el && el.dataset.c) || (S.draft && S.draft.data && S.draft.data.id) || S.clientId, el && el.dataset.m);
  A["pm-mes"] = el => { S.pm.mes = el.dataset.v; proponer(); pintar(); };
  A["pm-dia"] = el => {
    const P = S.pm; const v = el.dataset.v; const { c } = cliente(P.cid);
    P.dias = P.dias.includes(v) ? P.dias.filter(x => x !== v) : DS.map(x => x[0]).filter(x => x === v || P.dias.includes(x));
    if (P.dias.includes(v) && (!P.tpl[v] || !S.templates[P.tpl[v]])) P.tpl[v] = tplDe(c, v);
    proponer(); pintar();
  };
  A["pm-modo"] = el => { const P = S.pm; P.modo = el.dataset.v; const { c } = cliente(P.cid); if (P.modo === "dia") P.dias.forEach(d => { if (!P.tpl[d] || !S.templates[P.tpl[d]]) P.tpl[d] = P.tpl["*"] || tplDe(c, d); }); pintar(); };
  A["pm-base"] = el => { const P = S.pm; P.base[el.dataset.d] = el.dataset.v; pintar(); };
  A["pm-fecha"] = el => { const P = S.pm; const f = el.dataset.v; if (P.sel.has(f)) P.sel.delete(f); else P.sel.add(f); pintar(); };
  document.addEventListener("change", ev => {
    const t = ev.target; if (!S.pm || !t || !t.closest || !t.closest(".pm")) return;
    if (t.dataset.pmTpl) { S.pm.tpl[t.dataset.pmTpl] = t.value; pintar(); }
    else if (t.dataset.pmBase) { S.pm.base[t.dataset.pmBase] = t.checked ? "ult" : "tpl"; }
  });

  function crearUna(c, f, tplId, sobreUltima) {
    const tpl = S.templates[tplId]; if (!tpl) return null;
    const src = sobreUltima ? ultimaCon(c, tplId) : null;
    if (src) {
      const meta = { plantillaId: tpl.id, plantilla: tpl.nombre, tipo: src.tipo || tpl.tipo, dia: src.dia || tpl.dia, rpe: src.rpeObjetivo || tpl.rpe, duracion: src.duracion || tpl.duracion || 60, reglas: src.reglas || tpl.reglas || [], checks: (src.checks || []).map(x => typeof x === "string" ? x : x.texto), registroExtra: src.registroExtra || tpl.registroExtra || [] };
      const ns = cleanCopy(sessionFromBlocks(c, dmClone(src), f, meta));
      if (src.estado === "hecha") (ns.bloques || []).forEach((b, bi) => (b.items || []).forEach((it, ii) => { const o = ((src.bloques || [])[bi] || {}).items?.[ii]; const kg = o && bestKg(o); if (kg) it.carga = `${String(kg).replace(".", ",")} kg`; }));
      ns.copiaDe = { sid: src.id, fecha: src.fecha }; if (src.objetivo) ns.objetivo = src.objetivo;
      return ns;
    }
    return sessionFromBlocks(c, tpl, f, { plantillaId: tpl.id, plantilla: tpl.nombre, tipo: tpl.tipo, dia: tpl.dia, rpe: tpl.rpe, duracion: tpl.duracion, reglas: tpl.reglas, checks: tpl.checks, registroExtra: tpl.registroExtra });
  }
  A["pm-crear"] = async () => {
    const P = S.pm; if (!P || !P.sel.size) return;
    const { c, enFicha } = cliente(P.cid); if (!c) return;
    const sin = (P.modo === "una" ? ["*"] : P.dias).filter(d => !S.templates[P.tpl[d]]); if (sin.length) { toast("Elige la plantilla"); return; }
    const fechas = [...P.sel].sort(); const nuevas = [];
    // guardar en el cliente: días, plantilla y punto de partida de cada día
    c.diasEntreno = DS.map(x => x[0]).filter(x => P.dias.includes(x));
    c.planModo = P.modo; c.plantillaDia = {}; c.baseDia = {}; P.dias.forEach(d => { const q = kd(P, d); c.plantillaDia[d] = P.tpl[q]; c.baseDia[d] = P.base[q] === "tpl" ? "tpl" : "ult"; });
    if (P.modo === "una") { c.plantillaMes = P.tpl["*"]; c.baseDia["*"] = P.base["*"] === "tpl" ? "tpl" : "ult"; }
    c.ciclo = { ...(c.ciclo || {}), auto: (c.ciclo || {}).auto !== false, desde: (c.ciclo || {}).desde || fechas[0] };
    c.diasPreg = c.diasPreg || hoy();
    const t0 = window.toast; window.toast = () => {}; // sin un aviso de favoritos por cada sesión
    try {
      for (const f of fechas) { const d = letra(f); const q = kd(P, d); const ns = crearUna(c, f, P.tpl[q], P.base[q] !== "tpl"); if (!ns) continue; ns.planMes = P.mes; nuevas.push(ns); }
    } finally { window.toast = t0; }
    try {
      for (const ns of nuevas) { await write("sessions/" + ns.id, ns); S.sessions[ns.id] = ns; }
    } catch (e) { toast("No se han podido crear todas las sesiones"); }
    if (enFicha) queueSave(); else await saveClientObj(dmClone(c));
    S.pm = null; closeModal(); render();
    toastUndo(`${nuevas.length} sesi${nuevas.length === 1 ? "ón creada" : "ones creadas"} en ${mesNom(P.mes)}`, async () => {
      for (const ns of nuevas) { const s = S.sessions[ns.id]; if (s && s.estado === "plan" && !(s.registro || {}).registrada) { try { await remove("sessions/" + ns.id); delete S.sessions[ns.id]; } catch (e) {} } }
      render();
    }, 8000);
  };

  /* ---------- progresión: cargas a la siguiente sesión planificada ---------- */
  const nomIt = it => ejKey(it.alt || it.ejercicio || it.ejemplos || "");
  function siguiente(s) {
    return sessionsOf(s.clientId).filter(x => x.id !== s.id && x.estado === "plan" && !x.cancelada && x.fecha > s.fecha && !(x.registro || {}).registrada
      && (s.plantillaId ? x.plantillaId === s.plantillaId : (x.tipo === s.tipo && x.dia === s.dia))).sort((a, b) => a.fecha.localeCompare(b.fecha))[0] || null;
  }
  function pasarCargas(src, dst) {
    let n = 0;
    (dst.bloques || []).forEach((b, bi) => (b.items || []).forEach((it, ii) => {
      const k = nomIt(it); if (!k) return;
      let o = ((src.bloques || [])[bi] || {}).items?.[ii];
      if (!o || nomIt(o) !== k) { o = null; (src.bloques || []).some(sb => (sb.items || []).some(x => { if (nomIt(x) === k) { o = x; return true; } return false; })); }
      const kg = o && bestKg(o); if (kg) { const v = `${String(kg).replace(".", ",")} kg`; if (it.carga !== v) { it.carga = v; n++; } }
    }));
    return n;
  }
  cicloNext = (function (prev) {
    return async function (s) {
      try {
        const c = s && S.clients[s.clientId];
        if (c && !s.improvisada && !s.duo && c.tipo !== "canjeo" && c.tipo !== "sustitucion" && (c.ciclo || {}).auto !== false) {
          const sig = siguiente(s);
          if (sig) {
            const n = pasarCargas(s, sig);
            if (n) { sig.actualizada = new Date().toISOString(); await write("sessions/" + sig.id, sig); S.sessions[sig.id] = sig; }
            toast(n ? `Cargas de hoy pasadas a la sesión del ${fmtLong(sig.fecha)}` : `La siguiente con esta plantilla ya está planificada: ${fmtLong(sig.fecha)}`);
            return;
          }
        }
      } catch (e) { try { errLog("periodo", e); } catch (_) {} }
      return prev(s);
    };
  })(cicloNext);

  /* ---------- ficha: tarjeta «Plan del mes» y tarjeta «Próxima» ---------- */
  function resumenMes(c, k) {
    const ses = delMes(c, k); const h = ses.filter(s => s.estado === "hecha").length; const p = ses.length - h; const n = cupo(c);
    const partes = []; if (h) partes.push(`${h} hecha${h > 1 ? "s" : ""}`); if (p) partes.push(`${p} planificada${p > 1 ? "s" : ""}`);
    return { ses, n, txt: (partes.join(" · ") || "ninguna sesión") + (n !== null ? ` de ${n}` : "") };
  }
  function retocar() {
    if (S.view !== "cliente" || !S.draft || S.draft.scope !== "client") return;
    const c = S.draft.data; if (!c || c.tipo === "canjeo" || c.tipo === "sustitucion") return;
    const m = $("#main"); if (!m) return;
    const k = mesKey(); const R = resumenMes(c, k); const k2 = mesSig(k); const R2 = resumenMes(c, k2); const tarde = new Date().getDate() >= 20;
    const auto = (c.ciclo || {}).auto !== false;
    // tarjeta «Próxima»: una línea con el mes y el botón
    const now = m.querySelector(".card.now");
    if (now) {
      const h = `<span>📅 <b>${esc(mesNom(tarde && !R2.ses.length ? k2 : k))}</b>: ${esc(tarde && !R2.ses.length ? R2.txt : R.txt)}</span><button type="button" class="btn sm" data-act="pm-open" data-c="${esc(c.id)}">Planificar mes</button>`;
      let row = now.querySelector(".pm-now"); if (!row) { row = document.createElement("div"); row.className = "pm-now"; now.appendChild(row); }
      if (row.dataset.h !== h) { row.innerHTML = h; row.dataset.h = h; }
    }
    // tarjeta «Plan del mes»: sustituir el bloque de progresión por uno más claro
    const pc = m.querySelector(".plancard"); if (!pc) return;
    const viejo = pc.querySelector(".cyc") || [...pc.querySelectorAll("p.small.muted")].find(p => /progresión automática/i.test(p.textContent));
    const h = `<div class="pm-box" data-h="1">
      <div class="pm-row"><div><b>Sesiones de ${esc(mesNom(k))}</b><small>${esc(R.txt)}${tarde ? ` · ${esc(mesNom(k2))}: ${esc(R2.txt)}` : ""}</small></div><button type="button" class="btn sm primary" data-act="pm-open" data-c="${esc(c.id)}">Planificar mes</button></div>
      <div class="pm-row"><div><b>Pasar las cargas a la siguiente sesión</b><small>Al registrar una sesión, las cargas logradas pasan a la próxima con la misma plantilla. Si no hay ninguna planificada, se crea una para el mismo día de la semana siguiente.</small></div><button type="button" class="iosw" role="switch" aria-checked="${auto}" data-act="ciclo-auto" aria-label="Pasar las cargas a la siguiente sesión"><span class="iost" aria-hidden="true"><span class="iosk"></span></span></button></div>
      ${(c.diasEntreno || []).length ? `<div class="pm-fin"><button type="button" class="linkbtn" data-act="ciclo-fin">Empezar un entrenamiento nuevo</button><small>Cambia de ciclo: la siguiente sesión sale de la plantilla limpia (solo se mantienen los ★ del mes).</small></div>` : ""}
    </div>`;
    const box = pc.querySelector(".pm-box");
    if (box) { if (box.dataset.k !== h) { box.outerHTML = h; pc.querySelector(".pm-box").dataset.k = h; } }
    else if (viejo) { viejo.outerHTML = h; pc.querySelector(".pm-box").dataset.k = h; }
    else { pc.insertAdjacentHTML("beforeend", h); pc.querySelector(".pm-box").dataset.k = h; }
  }

  /* ---------- aviso: planificar el mes siguiente ---------- */
  alertsFor = (function (prev) {
    return function (c) {
      const out = prev(c);
      try {
        if (c && c.plantillaDia && Object.keys(c.plantillaDia).length && c.activo !== false && c.tipo !== "canjeo" && c.tipo !== "sustitucion" && new Date().getDate() >= 22) {
          const k2 = mesSig(mesKey());
          if (!delMes(c, k2).length && !(S.view === "cliente" && S.draft && S.draft.data && S.draft.data.id === c.id)) out.push({ nivel: "baja", tipo: "plan", txt: `Sin planificar ${mesNom(k2)}: «Planificar mes» en su ficha` });
        }
      } catch (e) {}
      return out;
    };
  })(alertsFor);

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { retocar(); } catch (e) { console.error(e); } return r; }; })(render);
  const main = document.getElementById("main");
  if (main) new MutationObserver(() => { try { retocar(); } catch (e) {} }).observe(main, { childList: true });
  window.DMperiodo = { abrir, cupo, fechasMes, pasarCargas, siguiente, crearUna, tplOrden, ultimaCon };
})();
