/* DE MOVEMENT book · Smart Groups · parte 2: dar la clase, personas y pasaporte (se carga tras grupos.js y usa window.DMgrupos)
   - Colecciones propias; NO se escribe en la ficha del cliente (así una clase nunca pisa lo que otro esté editando en ella):
     `sgclases` {id, fecha, hora, entrenador, sid (sesión del día), estado abierta | hecha, pes {x, patron, reg, pauta} (foto al terminar), creado, autor};
     `sgreg` una fila por persona y clase, id = clase__persona {clase, pid, nombre, fecha, x, patron, rg (hizo la regresión), kg, e, et rpe | rir, nota, por, creado}:
     si existe la fila, ha venido; `sgpersonas` = pasaporte {id, cid, nombre, objetivo, evitar, exp (apunta RIR), niv {patrón: 1-3},
     nivHist [{p, de, a, f, por}], desde (fecha en que empezó en grupos; si falta, su primera clase), activo, creado, autor}. id = el del cliente si tiene ficha; si no, «sgp…» y cid vacío.
   - Pantallas: S.smg.ap = clase (S.smg.cl) | per | pas (S.smg.pid). Acciones `smg-`. Bloque «Grupos» en la ficha › Resumen (FCARDS.smgpas),
     solo si la persona tiene pasaporte, clases o está en la fase Smart Ticket.
   - Lo que se teclea se guarda solo (0,6 s) y al salir. Quitarlo de index.html lo revierte. */
(function () {
  "use strict";
  const D = window.DMgrupos; if (!D) return; const { X, VISTAS, PADRE, APS, puede, pintar, cuandoPueda, delDia, larga, semCiclo, pesadoDe, patronTx, min, nrm, yo } = D;
  const G = window.DMsgMotor, CLA = {}, REG = {}, PER = {}, pend = {}; const listo = {};
  const PAT = ["Empuje", "Tracción", "Bisagra de cadera", "Triple flexión", "Pliometría"], corto = p => p === "Bisagra de cadera" ? "Bisagra" : p;
  const TOPE = 6, kgT = k => String(Math.round(k * 100) / 100).replace(".", ",");
  const nom = t => { const x = String(t || "").trim(); return x && x === x.toUpperCase() ? x.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()) : x; };
  const esCli = c => c && c.tipo !== "canjeo" && c.tipo !== "sustitucion";

  /* ---------- personas ---------- */
  const nombreDe = pid => nom((S.clients[pid] || {}).nombre || (PER[pid] || {}).nombre || (Object.values(REG).find(r => r.pid === pid) || {}).nombre || "Sin nombre");
  const per = pid => PER[pid] || { id: pid, cid: S.clients[pid] ? pid : "", nombre: nombreDe(pid), niv: {}, activo: true };
  const orden = (a, b) => (b.fecha + horaDe(b)).localeCompare(a.fecha + horaDe(a));
  const horaDe = r => (CLA[r.clase] || {}).hora || "";
  const filas = pid => Object.values(REG).filter(r => r.pid === pid).sort(orden);
  const deClase = id => Object.values(REG).filter(r => r.clase === id).sort((a, b) => String(a.creado).localeCompare(String(b.creado)));
  const ejDe = r => r.rg && r.rx ? r.rx : r.x;
  async function guardaPer(pid, fn) {
    const o = clone({ creado: new Date().toISOString(), autor: yo(), ...per(pid) }); o.niv = o.niv || {}; fn(o); PER[pid] = o;
    try { await write("sgpersonas/" + pid, o); return true; } catch (e) { return false; }
  }
  function buscables() { // clientes activos + quien solo viene a grupos
    const L = Object.values(S.clients).filter(c => esCli(c) && (c.activo !== false || PER[c.id])).map(c => ({ pid: c.id, n: nom(c.nombre), e: c.entrenador || "" }));
    Object.values(PER).forEach(p => { if (!S.clients[p.id]) L.push({ pid: p.id, n: nom(p.nombre), e: "solo grupos" }); });
    return L.sort((a, b) => a.n.localeCompare(b.n, "es"));
  }
  const buscar = (q, max = 12) => { const t = nrm(q).split(/\s+/); return buscables().filter(x => t.every(w => nrm(x.n).includes(w))).slice(0, max); };
  function habituales(cl) { // quien más viene a esa hora, y sobre todo ese día de la semana, en las últimas 8 semanas
    const P = {}, dia = f => new Date(f + "T12:00:00").getDay(), desde = addDays(cl.fecha, -56);
    Object.values(REG).forEach(r => { if (r.clase === cl.id || r.fecha < desde || r.fecha > cl.fecha) return; P[r.pid] = (P[r.pid] || 0) + 1 + (horaDe(r) === cl.hora ? 3 + (dia(r.fecha) === dia(cl.fecha) ? 3 : 0) : 0); });
    Object.values(PER).forEach(p => { if (p.activo !== false) P[p.id] = P[p.id] || 0.5; });
    return Object.keys(P).filter(p => per(p).activo !== false).sort((a, b) => P[b] - P[a] || nombreDe(a).localeCompare(nombreDe(b), "es")).slice(0, 14);
  }

  /* ---------- clase ---------- */
  function pesDe(cl) { // ejercicio pesado: el de la sesión del día; en una clase terminada, el que se hizo
    if (cl.estado === "hecha" && cl.pes) return cl.pes; const s = delDia(cl.fecha); if (!s) return null;
    const e = (s.exercises || []).find(e => e.columnKey === "GLOBAL"); if (!e) return null;
    return { x: e.name, patron: e.patron || "", base: (G.TIPOS[s.tipo] || {}).pesado || e.base || "", reg: e.reg || "", pauta: e.pauta || "", tipo: s.tipo, sid: s.id };
  }
  const baseDe = p => PAT.find(x => String(p || "").startsWith(x)) || "";
  function anterior(pid, cl, ej, patron) { // último registro con kilos: mismo ejercicio > misma dirección > mismo patrón
    const F = filas(pid).filter(r => r.kg != null && r.clase !== cl.id && (r.fecha + horaDe(r)) < (cl.fecha + cl.hora + "~"));
    const a = F.find(r => ejDe(r) === ej); if (a) return { r: a, mismo: true };
    const b = F.find(r => r.patron === patron) || F.find(r => baseDe(r.patron) && baseDe(r.patron) === baseDe(patron)); return b ? { r: b } : null;
  }
  function guardaFila(r, ya, col = "sgreg", O = REG) { // se teclea seguido: se junta y se guarda a los 0,6 s
    O[r.id] = r; clearTimeout((pend[r.id] || {}).t); const va = () => { const p = pend[r.id]; if (!p) return; delete pend[r.id]; write(col + "/" + r.id, clone(p.r)).catch(() => {}); };
    pend[r.id] = { r, O, va, t: setTimeout(va, 600) }; if (ya) { clearTimeout(pend[r.id].t); va(); }
  }
  const suelta = () => Object.values(pend).forEach(p => { clearTimeout(p.t); p.va(); });
  addEventListener("pagehide", suelta); document.addEventListener("visibilitychange", () => { if (document.hidden) suelta(); });
  function conPes(r, cl) { const p = pesDe(cl); if (p && (cl.estado !== "hecha" || !r.x)) { r.x = p.x; r.patron = p.patron; r.rx = p.reg || ""; if (!r.rx) r.rg = false; } return r; }
  function edita(pid, fn, ya) { const cl = CLA[S.smg.cl], r = cl && REG[cl.id + "__" + pid]; if (!r) return; const o = conPes({ ...r }, cl); fn(o); o.et = per(pid).exp ? "rir" : "rpe"; guardaFila(o, ya); }

  /* ---------- estilos ---------- */
  const st = document.createElement("style");
  st.textContent = `
  .smg-ch{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
  .smg-ch button{min-height:44px;border-radius:22px;border:1px solid var(--line);background:var(--surface);color:var(--ink);padding:0 14px;font:inherit;font-size:15px;font-weight:600;cursor:pointer;max-width:100%;overflow-wrap:anywhere}
  .smg-ch button[aria-pressed="true"]{background:color-mix(in srgb,var(--ss-r) 12%,var(--surface));border-color:var(--ss-r);color:var(--ss-r)}
  .smg-ch small{font-weight:500;color:var(--muted);font-size:13px}
  .smg-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px;margin:0 0 14px}
  .smg .smg-p{display:flex;flex-direction:column;gap:10px;min-width:0;margin:0;padding:14px}
  .smg-p.ok{border-color:var(--ss-r)}
  .smg-p header{display:flex;justify-content:space-between;align-items:center;gap:8px}
  .smg-p header button{border:0;background:none;padding:0;min-height:44px;font:inherit;font-size:17px;font-weight:650;color:var(--ink);text-align:left;cursor:pointer;overflow-wrap:anywhere}
  .smg-ev{background:var(--warn-soft);color:var(--warn);border-radius:8px;padding:8px 10px;font-size:13px;font-weight:600;overflow-wrap:anywhere}
  .smg-kg{display:grid;grid-template-columns:52px minmax(0,1fr) 52px;gap:8px}
  .smg-kg button{min-height:52px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font:inherit;font-size:20px;cursor:pointer}
  .smg .smg-kg input{text-align:center;font-family:var(--f-num,inherit);font-size:22px;font-weight:600;min-height:52px}
  .smg-es{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;margin-top:4px}
  .smg-es button{min-height:44px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);font-family:var(--f-num,inherit);font-size:15px;font-weight:600;padding:0;cursor:pointer}
  .smg-es button[aria-pressed="true"],.smg-rg[aria-pressed="true"]{background:var(--ss-r);border-color:var(--ss-r);color:var(--ss-on,#fff)}
  .smg-rg{min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:600;padding:6px 12px;text-align:left;cursor:pointer;overflow-wrap:anywhere}
  .smg .btn.smg-fin{background:var(--ss-r);border-color:var(--ss-r);color:var(--ss-on,#fff)}
  .smg-ti{display:grid;grid-template-columns:120px minmax(0,1fr);gap:8px;margin-top:12px}
  .smg-ti .btn{justify-self:start}
  .smg-ti select{min-width:0;min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font:inherit;font-size:16px;padding:0 8px}
  .smg-hr{flex:none;width:52px;font-family:var(--f-num,inherit);font-size:17px;font-weight:600}
  .smg-cf{display:flex;align-items:center;gap:10px;min-height:60px;padding:8px 0;border-top:1px solid var(--line)}
  .smg-cf:first-child{border-top:0}.smg-cf > div{flex:1;min-width:0}
  .smg-ps{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4px 24px}
  .smg-ps input{width:100%;min-width:0;min-height:44px;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font:inherit;font-size:16px;padding:0 10px}
  .smg-nv{display:grid;grid-template-columns:minmax(0,1fr) 150px;gap:8px 12px;align-items:center;font-size:15px}
  .smg-up{list-style:none;margin:0;padding:0}
  .smg-up li{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:1px solid var(--line);font-size:15px}
  .smg-up li:first-child{border-top:0}.smg-up b{white-space:nowrap;font-family:var(--f-num,inherit)}
  .fcard .smg-l,.fcard .smg-m{margin-top:12px}
  @media (max-width:760px){.smg-ps{grid-template-columns:minmax(0,1fr)}}
  .rz .smg-ps{grid-template-columns:minmax(0,1fr)}`;
  document.head.appendChild(st);

  /* ---------- Inicio: clases del día ---------- */
  S.smg.cd = today();
  X.inicio = () => {
    const f = S.smg.cd, t = today(), C = Object.values(CLA).filter(c => c.fecha === f).sort((a, b) => a.hora.localeCompare(b.hora)), hay = new Set(C.map(c => c.hora)), H = new Set();
    for (let i = 1; i <= 4; i++) Object.values(CLA).forEach(c => { if (c.fecha === addDays(f, -7 * i) && !hay.has(c.hora)) H.add(c.hora); }); // las horas habituales de ese día
    const L = [...C, ...[...H].map(h => ({ hora: h }))].sort((a, b) => a.hora.localeCompare(b.hora));
    return `<section class="card"><div class="smg-b"><h2>${f === t ? "Clases de hoy" : `Clases del ${esc(min(larga(f)))}`}</h2><div class="row" style="gap:6px"><button class="btn" data-act="smg-cd" data-v="-1" aria-label="Día anterior">‹</button><button class="btn" data-act="smg-cd" data-v="1" aria-label="Día siguiente">›</button></div></div>
      <div>${L.map(c => { if (!c.id) return `<div class="smg-cf"><span class="smg-hr">${esc(c.hora)}</span><div><span class="smg-m">Hora habitual</span></div><button class="btn" data-act="smg-cnueva" data-h="${esc(c.hora)}">Dar la clase</button></div>`;
        const n = deClase(c.id).length; return `<div class="smg-cf"><span class="smg-hr">${esc(c.hora)}</span><div>${esc(c.entrenador || "")}<div class="smg-m">${n ? `${n} ${n === 1 ? "persona" : "personas"}` : "Sin marcar asistencia"}</div></div>${c.estado === "hecha" ? `<span class="smg-t ok">Hecha</span>` : ""}<button class="btn ${c.estado === "hecha" ? "" : "smg-fin"}" data-act="smg-cabrir" data-id="${esc(c.id)}">${c.estado === "hecha" ? "Ver" : "Seguir"}</button></div>`; }).join("") || `<p class="smg-m">Aún no hay clases este día.</p>`}</div>
      <label class="smg-l" for="smg-ch">Otra hora</label><div class="smg-ti"><input type="time" id="smg-ch" step="300" value="${String(new Date().getHours()).padStart(2, "0")}:00"><button class="btn" data-act="smg-cnueva">Dar una clase</button></div></section>`;
  };
  A["smg-cd"] = el => { S.smg.cd = addDays(S.smg.cd, +el.dataset.v); pintar(); };
  A["smg-cnueva"] = async el => {
    const h = el.dataset.h || ($("#smg-ch") || {}).value; if (!/^\d\d:\d\d$/.test(h || "")) { toast("Pon la hora de la clase"); return; }
    const ya = Object.values(CLA).find(c => c.fecha === S.smg.cd && c.hora === h); if (ya) return abre(ya.id);
    const id = "sgc" + rid(), o = { id, fecha: S.smg.cd, hora: h, entrenador: yo(), sid: "", estado: "abierta", creado: new Date().toISOString(), autor: yo() };
    CLA[id] = o; abre(id); try { await write("sgclases/" + id, o); } catch (e) { delete CLA[id]; S.smg.ap = "inicio"; pintar(); }
  };
  function abre(id) { S.smg.cl = id; S.smg.cq = ""; S.smg.ap = "clase"; pintar(true); }
  A["smg-cabrir"] = el => abre(el.dataset.id);

  /* ---------- Dar la clase ---------- */
  PADRE.clase = "inicio"; PADRE.pas = "per";
  function chips(cl) {
    const F = deClase(cl.id), ya = new Set(F.map(r => r.pid)), q = (S.smg.cq || "").trim();
    const b = (pid, extra) => `<button data-act="smg-vino" data-pid="${esc(pid)}" aria-pressed="${ya.has(pid)}">${ya.has(pid) ? "✓ " : ""}${esc(nombreDe(pid))}${extra ? ` <small>${esc(extra)}</small>` : ""}</button>`;
    if (!q) { const H = habituales(cl).filter(p => !ya.has(p)); return `<div class="smg-ch">${F.map(r => b(r.pid)).join("")}${H.map(p => b(p)).join("")}</div>${F.length || H.length ? "" : `<p class="smg-m">Busca a la primera persona por su nombre. A partir de la siguiente clase saldrán aquí quienes suelen venir a esta hora.</p>`}`; }
    const L = buscar(q); return `<div class="smg-ch">${L.map(x => b(x.pid, x.e)).join("")}${L.some(x => nrm(x.n) === nrm(q)) ? "" : `<button data-act="smg-pnueva">+ Añadir a «${esc(q)}»</button>`}</div>${L.length ? "" : `<p class="smg-m">Nadie con ese nombre. Si lo añades, tendrá pasaporte de grupos, pero no ficha de 1:1.</p>`}`;
  }
  function tarjeta(r, cl, p) {
    const P = per(r.pid), base = p ? (p.base || baseDe(p.patron)) : "", nv = (P.niv || {})[base], ej = p && (r.rg && p.reg ? p.reg : p.x), u = p && anterior(r.pid, cl, ej, p.patron), n = nombreDe(r.pid), nota = filas(r.pid).find(x => x.clase !== cl.id && x.fecha <= cl.fecha);
    return `<section class="card smg-p ${r.kg != null ? "ok" : ""}"><header><button data-act="smg-pas" data-pid="${esc(r.pid)}" aria-label="Pasaporte de ${esc(n)}">${esc(n)}</button>${p ? `<span class="smg-t ${nv ? "ac" : ""}">${nv ? `Nivel ${nv}` : "Sin nivel"}</span>` : ""}</header>
      ${P.evitar ? `<div class="smg-ev">Evitar: ${esc(min(P.evitar))}</div>` : ""}${nota && nota.nota ? `<div class="smg-m">Nota del ${esc(fmt(nota.fecha))}: ${esc(nota.nota)}</div>` : ""}
      ${p ? `<div class="smg-m">${!u ? "Sin kilos todavía en este patrón" : u.mismo ? `Última vez: <b style="color:var(--ink)">${kgT(u.r.kg)} kg</b>${u.r.e != null ? ` · ${u.r.et === "rir" ? "RIR" : "RPE"} ${u.r.e}` : ""} (${esc(fmt(u.r.fecha))})` : `Último en ${esc(min(corto(baseDe(u.r.patron))))}: <b style="color:var(--ink)">${kgT(u.r.kg)} kg</b> con ${esc(ejDe(u.r))}`}</div>
      <div class="smg-kg"><button data-act="smg-kg" data-pid="${esc(r.pid)}" data-v="-1" aria-label="Bajar kilos de ${esc(n)}">−</button><input id="smg-kg-${esc(r.pid)}" data-smr="kg" data-pid="${esc(r.pid)}" inputmode="decimal" autocomplete="off" placeholder="kg" aria-label="Kilos de ${esc(n)}" value="${r.kg != null ? kgT(r.kg) : ""}"><button data-act="smg-kg" data-pid="${esc(r.pid)}" data-v="1" aria-label="Subir kilos de ${esc(n)}">+</button></div>
      ${p.reg ? `<button class="smg-rg" data-act="smg-rg" data-pid="${esc(r.pid)}" aria-pressed="${!!r.rg}">${r.rg ? "✓ " : ""}Ha hecho la regresión: ${esc(p.reg)}</button>` : ""}
      <div><span class="smg-m">${P.exp ? "RIR · repeticiones que le quedaban" : "Esfuerzo (RPE)"}</span><div class="smg-es" role="group" aria-label="${P.exp ? "RIR" : "RPE"} de ${esc(n)}">${(P.exp ? [0, 1, 2, 3, 4, 5] : [5, 6, 7, 8, 9, 10]).map(e => `<button data-act="smg-e" data-pid="${esc(r.pid)}" data-v="${e}" aria-pressed="${r.e === e && r.et === (P.exp ? "rir" : "rpe")}">${e}</button>`).join("")}</div></div>` : ""}
      <input id="smg-nt-${esc(r.pid)}" data-smr="nota" data-pid="${esc(r.pid)}" maxlength="300" placeholder="Molestia o nota" aria-label="Molestia o nota de ${esc(n)}" value="${esc(r.nota || "")}"></section>`;
  }
  VISTAS.clase = () => {
    const cl = CLA[S.smg.cl]; if (!cl) { S.smg.ap = "inicio"; return `<p class="smg-m">Esa clase ya no existe.</p><div class="smg-bt"><button class="btn" data-act="smg-ap" data-v="inicio">Volver</button></div>`; }
    const F = deClase(cl.id), p = pesDe(cl), s = delDia(cl.fecha), n = semCiclo(cl.fecha), E = [...new Set([cl.entrenador, yo(), ...(typeof ENTRENADORES !== "undefined" ? ENTRENADORES : [])].filter(Boolean))], ap = F.filter(r => r.kg != null).length;
    return `<div class="smg-h"><div><h1>Clase de las ${esc(cl.hora)}</h1><p class="smg-m">${esc(larga(cl.fecha))}${p && p.tipo ? ` · Tipo ${esc(p.tipo)}` : ""}${n ? ` · Semana ${n} del ciclo` : ""}</p></div>${cl.estado === "hecha" ? `<span class="smg-t ok">Hecha</span>` : ""}</div>
    <section class="card"><div class="smg-b"><h2>¿Quién ha venido?</h2><span class="smg-t ${F.length > TOPE ? "no" : ""}">${F.length} de ${TOPE}</span></div><input type="search" id="smg-cq" value="${esc(S.smg.cq || "")}" placeholder="Buscar a otra persona" aria-label="Buscar a otra persona" autocomplete="off" style="margin-top:8px"><div id="smg-cx">${chips(cl)}</div></section>
    ${p ? `<section class="card"><span class="smg-m">Ejercicio pesado · ${esc(min(patronTx(p.patron)))}</span><div class="smg-b" style="margin:2px 0 0"><h2>${esc(p.x)}</h2>${p.pauta ? `<b>${esc(p.pauta)}</b>` : ""}</div>${p.reg ? `<p class="smg-m">Regresión: ${esc(p.reg)}</p>` : ""}${s ? `<div class="smg-bt"><button class="btn" data-act="smg-csv" aria-expanded="${!!S.smg.csv}">${S.smg.csv ? "Ocultar la sesión" : "Ver toda la sesión"}</button><button class="btn" data-act="smg-tv" data-v="${cl.fecha}">Pantalla de la sala</button></div>${S.smg.csv ? `<div class="smg-de">${D.lineas(s).map(([t, L]) => `<h3>${esc(t)}</h3>${L.map(x => `<p>${esc(x)}</p>`).join("")}`).join("")}</div>` : ""}` : ""}</section>`
      : X.testDe && X.testDe(cl.fecha) ? "" : `<div class="smg-av">Aún no hay sesión diseñada para este día. Puedes marcar quién viene; los kilos se apuntan cuando esté guardada.<div class="smg-bt"><button class="btn" data-act="smg-dia" data-v="${cl.fecha}">Diseñar la sesión</button></div></div>`}
    ${X.test ? X.test(cl.fecha) : ""}
    ${F.length ? `<div class="smg-g">${F.map(r => tarjeta(r, cl, p)).join("")}</div>` : ""}
    <section class="card"><span class="smg-l">Hora y entrenador</span><div class="smg-ti" style="margin-top:0"><input type="time" id="smg-chh" value="${esc(cl.hora)}" aria-label="Hora de la clase"><select id="smg-cen" aria-label="Entrenador">${E.map(x => `<option ${nrm(x) === nrm(cl.entrenador) ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></div><div class="smg-bt"><button class="btn" data-act="smg-cborrar">Borrar la clase</button></div></section>
    <div class="smg-pie"><span class="smg-m">${p ? `${ap} de ${F.length} con kilos` : ""}</span>${cl.estado === "hecha" ? `<button class="btn" data-act="smg-ap" data-v="inicio">Volver</button>` : `<button class="btn smg-fin" data-act="smg-cfin">Terminar clase</button>`}</div>`;
  };
  A["smg-csv"] = () => { S.smg.csv = !S.smg.csv; pintar(); };
  A["smg-vino"] = async el => {
    const cl = CLA[S.smg.cl], pid = el.dataset.pid; if (!cl) return; const id = cl.id + "__" + pid, r = REG[id];
    if (r) { // quitar: si ya tenía algo apuntado, se puede deshacer
      if (pend[id]) { clearTimeout(pend[id].t); delete pend[id]; } delete REG[id]; pintar(); try { await remove("sgreg/" + id); } catch (e) { REG[id] = r; pintar(); return; }
      if (r.kg != null || r.e != null || r.nota) toastUndo(`${nombreDe(pid)} ya no está en la clase`, async () => { guardaFila(r, true); pintar(); }); return;
    }
    guardaFila(conPes({ id, clase: cl.id, pid, nombre: nombreDe(pid), fecha: cl.fecha, x: "", patron: "", kg: null, e: null, nota: "", por: yo(), creado: new Date().toISOString() }, cl), true);
    const n = deClase(cl.id).length; if (n > TOPE) toast(`Ya son ${n} en la clase: el objetivo es ${TOPE}`); S.smg.cq = ""; if (document.activeElement && document.activeElement.id === "smg-cq") document.activeElement.blur(); pintar();
  };
  A["smg-pnueva"] = async () => { const n = (S.smg.cq || "").trim(); if (!n) return; const pid = "sgp" + rid(); await guardaPer(pid, o => { o.nombre = n; }); if (S.smg.ap === "clase") A["smg-vino"]({ dataset: { pid } }); else { S.smg.pid = pid; S.smg.cq = ""; S.smg.ap = "pas"; pintar(true); } };
  A["smg-kg"] = el => { const pid = el.dataset.pid, d = +el.dataset.v, cl = CLA[S.smg.cl], p = pesDe(cl); if (!p) return;
    edita(pid, r => { if (r.kg == null) { const u = anterior(pid, cl, ejDe(r), p.patron), m = u && u.mismo; if (!m && d < 0) return; r.kg = m ? u.r.kg : 1; } else r.kg = Math.min(500, Math.max(0, Math.round((r.kg + d * (r.kg > 30 || (r.kg === 30 && d > 0) ? 2.5 : 1)) * 100) / 100)); }); pintar(); };
  A["smg-rg"] = el => { edita(el.dataset.pid, r => { r.rg = !r.rg; }); pintar(); };
  A["smg-e"] = el => { const v = +el.dataset.v, et = per(el.dataset.pid).exp ? "rir" : "rpe"; edita(el.dataset.pid, r => { r.e = r.e === v && r.et === et ? null : v; }); pintar(); };
  async function claseSet(cl, o) { const n = { ...cl, ...o }; CLA[cl.id] = n; try { await write("sgclases/" + cl.id, n); return true; } catch (e) { CLA[cl.id] = cl; pintar(); return false; } }
  A["smg-cfin"] = async () => { const cl = CLA[S.smg.cl]; if (!cl) return; const F = deClase(cl.id); if (!F.length) { toast("Marca quién ha venido antes de terminar"); return; } suelta();
    const p = pesDe(cl), s = delDia(cl.fecha); if (await claseSet(cl, { estado: "hecha", pes: p, sid: s ? s.id : "", fin: new Date().toISOString() })) { S.smg.ap = "inicio"; pintar(true); toastUndo(`Clase terminada: ${F.length} ${F.length === 1 ? "persona" : "personas"}`, async () => { await claseSet(CLA[cl.id], { estado: "abierta", pes: null }); abre(cl.id); }); } };
  A["smg-cborrar"] = async () => { const cl = CLA[S.smg.cl]; if (!cl) return; const F = deClase(cl.id); F.forEach(r => { if (pend[r.id]) { clearTimeout(pend[r.id].t); delete pend[r.id]; } });
    try { await remove("sgclases/" + cl.id); for (const r of F) await remove("sgreg/" + r.id); } catch (e) { return; } delete CLA[cl.id]; F.forEach(r => delete REG[r.id]); S.smg.ap = "inicio"; pintar(true);
    toastUndo("Clase borrada", async () => { try { await write("sgclases/" + cl.id, cl); for (const r of F) await write("sgreg/" + r.id, r); } catch (e) { return; } CLA[cl.id] = cl; F.forEach(r => { REG[r.id] = r; }); abre(cl.id); }); };

  /* ---------- pasaporte (en Grupos y en la ficha) ---------- */
  function pasHtml(pid) {
    const P = per(pid), c = S.clients[pid], F = filas(pid), u4 = F.filter(r => r.fecha > addDays(today(), -28)).length, ult = {}; F.forEach(r => { const b = baseDe(r.patron); if (r.kg != null && b && !ult[b]) ult[b] = r; });
    const pista = c ? [(c.provoca || []).length ? `le provoca molestias: ${c.provoca.join(", ")}` : "", zAct(c).length ? `zonas con aviso: ${zAct(c).map(z => z.zona).join(", ")}` : ""].filter(Boolean).join("; ") : "";
    const seg = (act, k, v, L, lab) => `<div class="smg-seg" role="group" aria-label="${esc(lab)}">${L.map(([x, t]) => `<button data-act="${act}" data-pid="${esc(pid)}" data-k="${esc(k)}" data-v="${x}" aria-pressed="${String(v) === String(x)}" aria-label="${esc(lab)}: ${esc(t)}">${esc(t)}</button>`).join("")}</div>`;
    return `<div class="smg-ps"><div><label class="smg-l" for="smg-po">Objetivo</label><input id="smg-po" data-smp="objetivo" data-pid="${esc(pid)}" maxlength="200" value="${esc(P.objetivo || "")}" placeholder="Ej.: ganar fuerza en las piernas">
      <label class="smg-l" for="smg-pe">Qué evitar</label><input id="smg-pe" data-smp="evitar" data-pid="${esc(pid)}" maxlength="200" value="${esc(P.evitar || "")}" placeholder="Ej.: saltos con impacto">${pista ? `<p class="smg-m">En su ficha, ${esc(pista)}.</p>` : ""}
      <span class="smg-l">En clase apunta</span>${seg("smg-pexp", "exp", !!P.exp, [["false", "RPE"], ["true", "RIR"]], "En clase apunta")}<p class="smg-m">RIR, para las personas con más experiencia.</p></div>
      <div><span class="smg-l">Nivel por patrón</span><div class="smg-nv">${PAT.map(p => `<span>${corto(p)}</span>${seg("smg-niv", p, (P.niv || {})[p] || 0, [1, 2, 3].map(x => [x, x]), "Nivel en " + min(corto(p)))}`).join("")}</div><p class="smg-m">1 Base, 2 Global, 3 Cargado. En pliometría, 1 es menos impacto y 3 más.</p></div></div>
      <span class="smg-l" style="margin-top:18px">Últimos pesados</span>${Object.keys(ult).length ? `<ul class="smg-up">${PAT.filter(p => ult[p]).map(p => `<li><span>${esc(ejDe(ult[p]))}<br><span class="smg-m" style="margin:0">${corto(p)} · ${esc(fmt(ult[p].fecha))}</span></span><b>${kgT(ult[p].kg)} kg</b></li>`).join("")}</ul>` : `<p class="smg-m">Saldrán aquí cuando apuntéis kilos en clase.</p>`}
      ${X.tests ? X.tests(pid) : ""}<label class="smg-l" for="smg-pd">En grupos desde</label><input type="date" id="smg-pd" data-smp="desde" data-pid="${esc(pid)}" value="${esc(P.desde || (F.length ? F[F.length - 1].fecha : ""))}" style="max-width:220px;min-height:44px">
      <p class="smg-m">${F.length ? `${F.length} ${F.length === 1 ? "clase" : "clases"} en total, ${u4} en las últimas 4 semanas. Última: ${esc(fmt(F[0].fecha))}.` : "Aún no ha venido a ninguna clase de grupos."}</p>`;
  }
  const repinta = () => S.view === "grupos" ? pintar() : S.view === "cliente" ? render() : 0;
  A["smg-niv"] = async el => { const { pid, k, v } = el.dataset; await guardaPerY(pid, o => { const de = o.niv[k] || 0, a = de === +v ? 0 : +v, t = today(); if (a) o.niv[k] = a; else delete o.niv[k];
    const H = (o.nivHist || []).slice(), i = H.findIndex(h => h.p === k && h.f === t); if (i >= 0) { const h = { ...H[i], a, por: yo() }; if (h.de === h.a) H.splice(i, 1); else H[i] = h; } else H.push({ p: k, de, a, f: t, por: yo() }); o.nivHist = H; }); };
  A["smg-pexp"] = el => guardaPerY(el.dataset.pid, o => { o.exp = el.dataset.v === "true"; });
  A["smg-pact"] = el => guardaPerY(el.dataset.pid, o => { o.activo = el.dataset.v === "true"; });
  async function guardaPerY(pid, fn) { const p = guardaPer(pid, fn); repinta(); await p; }

  /* ---------- Personas ---------- */
  APS.splice(2, 0, ["per", "Personas"]);
  function perLista() {
    const q = (S.smg.cq || "").trim(), con = new Set([...Object.keys(PER), ...Object.values(REG).map(r => r.pid)]);
    const f = pid => { const P = per(pid), u = filas(pid)[0]; return `<li><button class="smg-r" data-act="smg-pas" data-pid="${esc(pid)}"><span><b>${esc(nombreDe(pid))}</b><span class="smg-m">${u ? `Última clase: ${esc(fmt(u.fecha))}` : "Sin clases todavía"}${P.evitar ? ` · Evitar: ${esc(min(P.evitar))}` : ""}</span></span>${P.activo === false ? `<span class="smg-t">Ya no viene</span>` : ""}<span aria-hidden="true">›</span></button></li>`; };
    if (q) { const L = buscar(q, 20); return `<section class="card">${L.length ? `<ul class="smg-li">${L.map(x => f(x.pid)).join("")}</ul>` : `<p class="smg-m">Nadie con ese nombre.</p>`}${L.some(x => nrm(x.n) === nrm(q)) ? "" : `<div class="smg-bt"><button class="btn" data-act="smg-pnueva">+ Añadir a «${esc(q)}» solo en grupos</button></div>`}</section>`; }
    const L = [...con].sort((a, b) => (per(a).activo === false) - (per(b).activo === false) || nombreDe(a).localeCompare(nombreDe(b), "es")), R = Object.values(S.clients).filter(c => esCli(c) && c.activo !== false && c.fase === "SMART" && !con.has(c.id)).map(c => c.id).sort((a, b) => nombreDe(a).localeCompare(nombreDe(b), "es"));
    return `${R.length ? `<section class="card"><h2>Listos para pasar a grupos</h2><p class="smg-m">Están en la fase Smart Ticket y aún no tienen pasaporte.</p><ul class="smg-li">${R.map(f).join("")}</ul></section>` : ""}<section class="card"><div class="smg-b"><h2>Vienen a grupos</h2><span class="smg-m">${L.filter(p => per(p).activo !== false).length}</span></div>${L.length ? `<ul class="smg-li">${L.map(f).join("")}</ul>` : `<p class="smg-m">Aún no hay nadie. Busca a una persona para rellenar su pasaporte, o márcala al dar la clase.</p>`}</section>`;
  }
  VISTAS.per = () => `<div class="smg-h"><div><h1>Personas</h1><p class="smg-m">Pasaporte y asistencia de quienes vienen a grupos</p></div></div><div class="card"><input type="search" id="smg-cq" value="${esc(S.smg.cq || "")}" placeholder="Buscar a cualquier cliente o añadir a alguien" aria-label="Buscar persona" autocomplete="off"></div><div id="smg-cx">${perLista()}</div>`;
  VISTAS.pas = () => { const pid = S.smg.pid, P = per(pid), c = S.clients[pid], F = filas(pid);
    return `<div class="smg-h"><div><h1>${esc(nombreDe(pid))}</h1><p class="smg-m">${c ? "Pasaporte de grupos" : "Solo viene a grupos, sin ficha de 1:1"}</p></div><div class="smg-bt" style="margin:0"><button class="btn" data-act="smg-pvol">Volver</button>${c ? `<button class="btn" data-act="smg-fcli" data-pid="${esc(pid)}">Abrir su ficha</button>` : ""}</div></div>
    <section class="card">${c ? "" : `<label class="smg-l" for="smg-pn">Nombre</label><input id="smg-pn" data-smp="nombre" data-pid="${esc(pid)}" maxlength="60" value="${esc(P.nombre || "")}">`}${pasHtml(pid)}
      <span class="smg-l">Viene a grupos</span><div class="smg-seg" role="group" aria-label="Viene a grupos" style="max-width:240px">${[["true", "Sí"], ["false", "Ya no"]].map(([v, t]) => `<button data-act="smg-pact" data-pid="${esc(pid)}" data-v="${v}" aria-pressed="${String(P.activo !== false) === v}">${t}</button>`).join("")}</div></section>
    ${F.length ? `<section class="card"><h2>Sus clases</h2><ul class="smg-up">${F.slice(0, 20).map(r => `<li><span>${esc(larga(r.fecha))}${horaDe(r) ? `, ${esc(horaDe(r))}` : ""}<br><span class="smg-m">${esc([ejDe(r), r.e != null ? `${r.et === "rir" ? "RIR" : "RPE"} ${r.e}` : "", r.nota].filter(Boolean).join(" · "))}</span></span><b>${r.kg != null ? kgT(r.kg) + " kg" : ""}</b></li>`).join("")}</ul></section>` : ""}`; };
  A["smg-pas"] = el => { S.smg.pv = S.smg.ap === "clase" ? "clase" : "per"; S.smg.pid = el.dataset.pid; S.smg.cq = ""; S.smg.ap = "pas"; pintar(true); };
  A["smg-pvol"] = () => { S.smg.ap = S.smg.pv || "per"; pintar(true); };
  A["smg-fcli"] = el => go("cliente", { id: el.dataset.pid });

  /* ---------- bloque en la ficha ---------- */
  if (typeof viewCliente === "function" && typeof fcard === "function") viewCliente = (function (prev) {
    return function () {
      const c = S.draft && S.draft.scope === "client" && S.draft.data, va = !!(c && esCli(c) && puede() && listo.p && listo.r && (PER[c.id] || c.fase === "SMART" || filas(c.id).length));
      const L = LAYOUT_DEF.der, i = L.indexOf("smgpas"); // solo existe para quien lo usa: así no sale en «Bloques» de los demás
      if (va) { FCARDS.smgpas = { t: "Grupos", c: "var(--ph-SMART)" }; if (typeof ICO !== "undefined") ICO.smgpas = '<path d="M6 4v16M18 4v16M3 8v8M21 8v8M6 12h12"/>'; if (i < 0) L.push("smgpas"); } else { delete FCARDS.smgpas; if (i >= 0) L.splice(i, 1); }
      const h = prev(); if (!va || h.indexOf('data-card="smgpas"') >= 0) return h;
      const F = filas(c.id), t = document.createElement("template"); t.innerHTML = h; const g = t.content.querySelector(".fgrid"); if (!g) return h;
      const n = document.createElement("template"); n.innerHTML = fcard("smgpas", F.length ? `${F.length} ${F.length === 1 ? "clase" : "clases"} · última ${esc(fmt(F[0].fecha))}` : PER[c.id] ? "Pasaporte" : "Listo para grupos", "", pasHtml(c.id));
      (g.querySelectorAll(".fcol")[1] || g.querySelector(".fcol") || g).appendChild(n.content.firstElementChild); return t.innerHTML;
    };
  })(viewCliente);

  /* ---------- campos ---------- */
  document.addEventListener("input", ev => { const e = ev.target, d = e.dataset || {};
    if (e.id === "smg-cq") { S.smg.cq = e.value; $("#smg-cx").innerHTML = S.smg.ap === "clase" ? chips(CLA[S.smg.cl]) : perLista(); }
    else if (d.smr === "nota") edita(d.pid, r => { r.nota = e.value; });
    else if (d.smr === "kg") { const t = e.value.trim().replace(",", "."), v = t === "" ? null : Number(t); if (v === null || (isFinite(v) && v >= 0 && v <= 500)) edita(d.pid, r => { r.kg = v; }); }
  });
  document.addEventListener("change", async ev => { const e = ev.target, d = e.dataset || {};
    if (d.smp) { const v = e.value.trim(); if (d.smp === "nombre" && !v) return; guardaPer(d.pid, o => { o[d.smp] = v; }); }
    else if (d.smr === "kg") { const v = Number(e.value.trim().replace(",", ".")); if (!isFinite(v) || v < 0 || v > 500) toast("Revisa los kilos: tiene que ser un número entre 0 y 500"); setTimeout(() => cuandoPueda(() => { const a = document.activeElement; if (S.view === "grupos" && S.smg.ap === "clase" && !(a && a.dataset && a.dataset.smr)) pintar(); }), 30); }
    else if (e.id === "smg-chh" && /^\d\d:\d\d$/.test(e.value)) { const cl = CLA[S.smg.cl]; if (Object.values(CLA).some(c => c.id !== cl.id && c.fecha === cl.fecha && c.hora === e.value)) { toast("Ya hay otra clase a esa hora"); e.value = cl.hora; } else { await claseSet(cl, { hora: e.value }); pintar(); } }
    else if (e.id === "smg-cen") await claseSet(CLA[S.smg.cl], { entrenador: e.value });
  });

  /* ---------- datos ---------- */
  const oye = (col, O, k) => S.db.collection(col).onSnapshot(sn => { Object.keys(O).forEach(i => delete O[i]); sn.docs.forEach(d => { O[d.id] = { ...dmClone(d.data()), id: d.id }; }); Object.values(pend).forEach(p => { if (p.O === O) O[p.r.id] = p.r; }); listo[k] = true;
      const a = document.activeElement, escribe = a && a.tagName === "INPUT" && /^smg-/.test(a.id || ""); if (escribe) { S.pendingRender = true; return; } if (S.view === "grupos") cuandoPueda(pintar); else if (S.view === "cliente") scheduleRender(); }, e => errLog("grupos " + col, e));
  X.datos = () => { oye("sgclases", CLA, "c"); oye("sgreg", REG, "r"); oye("sgpersonas", PER, "p");
  };
  go = (function (prev) { return function (...a) { suelta(); return prev.apply(this, a); }; })(go);
  Object.assign(window.DMgrupos, { PAT, corto, nombreDe, per, buscar, ejDe, baseDe, kgT, pend, guardaFila, oye,  CLA, REG, PER, filas, anterior, habituales, suelta });
})();
