/* DE MOVEMENT book · Smart Groups (pestaña «Grupos») · Generador SG (clases, personas y pasaporte: grupos-clase.js)
   - Vista `grupos`; estado S.smg = {ap: inicio | dis | hist | bib, …} (no se guarda). Prefijo de acciones `smg-`.
   - Motor en grupos-motor.js (window.DMsgMotor): reglas del Generador SG del encargado; aquí solo hay pantalla y guardado.
   - Colecciones: `sgsesiones` = una sesión por día, para todas las clases {id, fecha, weekday, week, month, year (semana del mes, 1-5),
     tipo, orient, movCount, actCount, createdAt, exercises:[{name, patron, bloque, columnKey, demanda?, base, por, pauta, reg}],
     plio {x, pauta, reg}, fin (duración del finisher), nota, autor, actualizada}; `sgejercicios` = ejercicios propios {id, key, name, codes, desc, addedAt, autor};
     `sgajustes/ciclo` = {inicio: lunes de la semana 1 del ciclo de 9}. No guarda datos de clientes.
   - Lo importado de la herramienta del encargado conserva sus campos (allí `date` es el día en que se guardó, no el de la clase:
     `fechaDe` calcula el de la clase con día de la semana, semana, mes y año).
   - La ven los admins, o las personas de `config.sgVer` = [nombres] si existe.
   - El borrador sin guardar se queda en este dispositivo (localStorage dm-smg-borrador). Quitarlo de index.html lo revierte. */
(function () {
  "use strict";
  const G = window.DMsgMotor; if (!G) return;
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  const nrm = x => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
  const yo = () => (window.dmYo ? dmYo() : "") || "";
  const puede = () => { const L = S.config && S.config.sgVer; return Array.isArray(L) && L.length ? L.some(x => nrm(x) === nrm(yo())) : dmAdmin(); };
  const SES = {}, EJ = {}; let ciclo = null, suscrito = false, importando = false; const listo = { s: false, e: false };
  S.smg = { ap: "inicio", sem: 0, sel: { tipo: "A1", or: { Empuje: "H", "Tracción": "H" } }, ab: {}, hist: 20, hq: "", hab: null, bq: "" };
  const X = {}, VISTAS = {}; // enganches de grupos-clase.js: X.inicio() (tarjeta en Inicio), X.datos() (colecciones) y pantallas propias
  const M = G.crearMotor();
  let D = null; // sesión abierta en Diseñar: {id, fecha, tipo, or, createdAt, plio, fin, nota, sucio}

  /* ---------- fechas ---------- */
  const partes = f => G.partesDeFecha(new Date(f + "T12:00:00"));
  function fechaDe(s) {
    if (s.fecha) return s.fecha;
    const w = G.WEEKDAYS.indexOf(s.weekday); if (w < 0 || !s.week || !s.month || !s.year) return "";
    for (let d = (s.week - 1) * 7 + 1; d <= s.week * 7; d++) { const x = new Date(s.year, s.month - 1, d, 12); if (x.getMonth() === s.month - 1 && (x.getDay() + 6) % 7 === w) return toIso(x); }
    return "";
  }
  const larga = f => { const t = new Date(f + "T12:00:00").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }); return t[0].toUpperCase() + t.slice(1); };
  const lunes = f => addDays(f, -((new Date(f + "T12:00:00").getDay() + 6) % 7));
  function semCiclo(f) { if (!ciclo || !ciclo.inicio) return 0; const d = Math.floor(daysBetween(lunes(ciclo.inicio), f) / 7); return d >= 0 && d < 9 ? d + 1 : 0; }
  const finTx = n => !n ? "" : n === 9 ? "Semana de tests" : n === 5 ? "Finisher: el más largo del ciclo" : n % 2 ? "Finisher corto" : "Finisher largo";
  const sesiones = () => Object.values(SES).sort((a, b) => (fechaDe(b) || "0").localeCompare(fechaDe(a) || "0") || (b.createdAt || 0) - (a.createdAt || 0));
  const delDia = (f, salvo) => sesiones().find(s => s.id !== salvo && fechaDe(s) === f);

  /* ---------- nombres para la pantalla ---------- */
  const min = t => t ? t[0].toLowerCase() + t.slice(1) : "";
  const PAPEL = { Potencia: "Potencia", Deceleracion: "Deceleración", GLOBAL: "Pesado", COORDINATIVO: "Coordinativo", "ASISTIDO/ANALÍTICO": "Tercer ejercicio", Tabata: "Tábata", Metabolico: "Metabólico", Activacion: "Activación", Movilidad: "Movilidad" };
  const BLOQUES = [["Movilidad", ["Movilidad"]], ["Activación", ["Activacion"]], ["Tábata", ["Tabata"]], ["Potencia y pliometría", ["Potencia", "Deceleracion"]], ["Multiarticular", ["GLOBAL", "COORDINATIVO", "ASISTIDO/ANALÍTICO"]], ["Finisher (metabólico)", ["Metabolico"]]];
  const CAT = { MMSS: "Tren superior", MMII: "Tren inferior", OTROS: "Otros", Metabs: "Cardio y mixtos" };
  const cat = c => CAT[c] || c;
  const patronTx = p => String(p || "").replace("(aleatorio H/V)", "(horizontal o vertical)").replace(/^(MMSS|MMII|OTROS|Metabs)$/, m => CAT[m]);
  const codTx = c => G.DEMANDA_NOMBRE[c] || G.ZONA_NOMBRE[c] || (G.SUB_CADERA[c] ? "Cadera: " + G.SUB_CADERA[c] : c);
  function claveTx(e) {
    const [a, b = ""] = String(e.key).split("|"); const o = b => b.replace("_H", " horizontal").replace("_V", " vertical");
    if (a === "Movilidad" || a === "Activacion") return `${PAPEL[a]} · ${(e.codes && e.codes.length ? e.codes : [b]).map(codTx).join(" + ")}`;
    if (a === "Tabata" || a === "Metabolico") return `${PAPEL[a]} · ${cat(b)}`;
    if (a === "Potencia") return `Potencia · ${o(b)}`; if (a === "Deceleracion") return "Deceleración";
    return `${PAPEL[b] || b} · ${o(a)}`;
  }
  const pesadoDe = s => ((s.exercises || []).find(e => e.columnKey === "GLOBAL") || {}).name || "";

  /* ---------- sesión abierta ---------- */
  const BOR = "dm-smg-borrador";
  function alMotor() { // historial (sin la sesión abierta: no se compara consigo misma) y biblioteca
    M.cargarHistorial(Object.values(SES).filter(s => !D || s.id !== D.id)); M.cargarEjerciciosPropios(Object.values(EJ).sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0)));
    if (D) M.setFecha(partes(D.fecha));
    M.actualizarListas(); M.recalcular();
  }
  // la pauta y la regresión se proponen de la última vez; siempre se pueden cambiar
  function ultima(prueba, campo) { for (const s of sesiones()) for (const e of s.exercises || []) if (e[campo] && prueba(e)) return e[campo]; return ""; }
  function rellena() {
    M.slots.forEach(s => {
      if (s.pauta === undefined) s.pauta = ultima(e => e.columnKey === s.columnKey, "pauta");
      if (s.regDe !== s.name) { s.regDe = s.name; s.reg = ultima(e => e.name === s.name, "reg"); }
    });
  }
  function aDatos(todo) { // todo = también los huecos sin ejercicio (para deshacer y para el borrador)
    return { id: D.id, fecha: D.fecha, date: D.fecha, ...partes(D.fecha), tipo: D.tipo, orient: D.or, movCount: M.movCount, actCount: M.actCount, createdAt: D.createdAt,
      exercises: M.slots.filter(s => todo || s.name).map(s => { const e = { name: s.name, patron: s.patron, bloque: s.bloque, columnKey: s.columnKey, base: s.patronBase, por: s.columna || "", pauta: (s.pauta || "").trim(), reg: (s.reg || "").trim() };
        if (M.esSeccion(s.columnKey)) e.demanda = (s.codes || [s.patronBase]).join("+"); return e; }),
      plio: { x: (D.plio.x || "").trim(), pauta: (D.plio.pauta || "").trim(), reg: (D.plio.reg || "").trim() }, fin: (D.fin || "").trim(), nota: (D.nota || "").trim(), autor: D.autor || yo() };
  }
  function tocado() { if (!D) return; D.sucio = true; borrador(); const b = $("#smg-est"); if (b) b.textContent = "Sin guardar"; }
  function borrador() { try { if (D && D.sucio && M.slots.length) localStorage.setItem(BOR, JSON.stringify({ d: aDatos(true), nueva: !SES[D.id] })); else localStorage.removeItem(BOR); } catch (e) {} }
  function nueva(f) {
    D = { id: "sg" + rid(), fecha: f, tipo: "", or: null, createdAt: 0, plio: {}, fin: "", nota: "", sucio: false };
    M.vaciar(); alMotor();
  }
  function abrir(s, sucio) {
    const f = fechaDe(s) || today();
    D = { id: s.id, fecha: f, tipo: s.tipo, or: null, createdAt: s.createdAt || Date.now(), plio: { ...(s.plio || {}) }, fin: s.fin || "", nota: s.nota || "", autor: s.autor || "", sucio: !!sucio };
    M.vaciar(); alMotor();
    if (!M.cargarSesion(s)) { D = null; toast("Esta sesión es de un formato antiguo: se puede consultar, pero no abrir en Diseñar"); return false; }
    D.or = M.orient; S.smg.sel = { tipo: s.tipo, or: M.orient };
    M.slots.forEach((x, i) => { const e = s.exercises[i]; x.pauta = e.pauta || ""; x.reg = e.reg || ""; x.regDe = x.name; });
    return true;
  }
  function recupera() { // borrador que se quedó sin guardar en este dispositivo
    let b = null; try { b = JSON.parse(localStorage.getItem(BOR) || "null"); } catch (e) {}
    if (!b || !b.d || !(b.nueva || SES[b.d.id])) { try { localStorage.removeItem(BOR); } catch (e) {} return; }
    if (abrir(b.d, true)) toast("He recuperado la sesión que tenías sin guardar");
  }
  function siSeguro(fn) { // no se pierde una sesión a medias sin avisar
    if (D && D.sucio && M.slots.length) { S.sgSi = fn; modal(`<h2>Tienes una sesión sin guardar</h2><p>La del ${esc(min(larga(D.fecha)))}. Si sigues, se pierden los cambios.</p><div class="row" style="flex-wrap:wrap"><span class="spacer"></span><button class="btn" data-act="modal-close">Volver</button><button class="btn primary" data-act="smg-si">Descartar cambios</button></div>`); }
    else fn();
  }
  function irDia(f) { siSeguro(() => { const s = delDia(f); if (s ? abrir(s) : (nueva(f), true)) { S.smg.ap = "dis"; pintar(true); } }); }

  /* ---------- estilos ---------- */
  const st = document.createElement("style");
  st.textContent = `
  .smg-ap{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid var(--line);margin:0 0 18px}
  .smg-ap::-webkit-scrollbar{display:none}
  .smg-ap button{flex:none;border:0;background:none;min-height:46px;padding:0 12px;font:inherit;font-size:15px;font-weight:600;color:var(--muted);border-bottom:2px solid transparent;cursor:pointer}
  .smg-ap button[aria-current]{color:var(--ink);border-color:var(--accent)}
  .smg h1{font-size:24px;letter-spacing:-.02em;margin:0}
  .smg h2{font-size:17px;margin:0}
  .smg p{margin:4px 0 0}
  .smg-h{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin:0 0 16px}
  .smg .card{padding:16px;margin:0 0 14px;border-radius:16px}
  .smg-2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:start}
  .smg-d{display:grid;grid-template-columns:300px minmax(0,1fr);gap:14px;align-items:start}
  .smg .btn{min-height:44px}
  .smg-w{width:100%;justify-content:center}
  .smg-l{display:block;font-size:13px;font-weight:600;color:var(--muted);margin:14px 0 6px}
  .smg-l:first-child{margin-top:0}
  .smg-m{font-size:13px;color:var(--muted)}
  .smg-seg{display:flex;border:1px solid var(--line);border-radius:10px;overflow:hidden}
  .smg-seg button{flex:1 1 0;min-width:0;min-height:44px;border:0;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:600;padding:0 4px;cursor:pointer}
  .smg-seg button+button{border-left:1px solid var(--line)}
  .smg-seg button[aria-pressed="true"]{background:var(--vis-acc-fill,var(--accent));color:var(--vis-acc-fill-ink,#fff)}
  .smg input:not([type=file]),.smgm input{width:100%;min-width:0;min-height:44px;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font:inherit;font-size:16px;padding:0 10px}
  .smg-st{display:flex;align-items:center;gap:8px;min-height:48px}
  .smg-st > span:first-child{flex:1;min-width:0;font-size:15px}
  .smg-st button{flex:none;width:44px;height:44px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font:inherit;font-size:20px;cursor:pointer}
  .smg-st button:disabled{opacity:.35;cursor:default}
  .smg-st b{flex:none;width:24px;text-align:center;font-family:var(--f-num,inherit);font-size:17px}
  .smg-ab{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:48px;border:0;border-top:1px solid var(--line);background:none;color:var(--ink);font:inherit;font-size:15px;font-weight:600;padding:0;cursor:pointer;text-align:left}
  .smg-ab span{color:var(--muted);font-weight:500}
  .smg-b{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:22px 0 4px}
  .smg-b:first-child{margin-top:0}
  .smg-x{border-top:1px solid var(--line);padding:12px 0}
  .smg-x .t{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
  .smg-x .t > div{min-width:0}
  .smg-x b.nm{display:block;font-size:15px;font-weight:650;overflow-wrap:anywhere}
  .smg-x .f{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) auto auto;gap:6px;margin-top:8px}
  .smg-x .f.tres{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,1.4fr)}
  .smg-x .f .btn{padding:0 12px}
  .smg-t{flex:none;display:inline-block;font-size:13px;font-weight:600;padding:2px 9px;border-radius:999px;background:var(--surface-2);color:var(--muted);white-space:nowrap}
  .smg-t.ok{background:var(--ok-soft);color:var(--ok)}.smg-t.no{background:var(--warn-soft);color:var(--warn)}.smg-t.ac{background:var(--accent-soft);color:var(--accent)}
  .smg-av{background:var(--warn-soft);color:var(--warn);border-radius:10px;padding:10px 12px;font-size:15px;margin:0 0 12px}
  .smg-pie{position:sticky;bottom:0;z-index:6;display:flex;align-items:center;gap:8px;background:var(--bg);border-top:1px solid var(--line);padding:10px 0;margin-top:4px}
  .smg-pie .smg-m{flex:1;min-width:0}
  @media (max-width:760px){body.bk-tb .smg-pie{bottom:calc(62px + env(safe-area-inset-bottom))}.smg-2,.smg-d{grid-template-columns:minmax(0,1fr)}
    .smg-x .f{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.smg-x .f.tres{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.smg-x .f.tres :first-child{grid-column:1/-1}.smg-x .f .btn{justify-content:center}}
  .smg-c9{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:4px;margin:12px 0 0}
  .smg-c9 span{text-align:center;padding:8px 0;border-radius:8px;background:var(--surface-2);color:var(--muted);font-family:var(--f-num,inherit);font-size:13px;font-weight:600}
  .smg-c9 .on{background:var(--vis-acc-fill,var(--accent));color:var(--vis-acc-fill-ink,#fff)}
  .smg-dd{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin:12px 0 0}
  .smg-dd button{border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;min-height:72px;padding:6px 2px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
  .smg-dd button b{font-family:var(--f-num,inherit);font-size:17px}
  .smg-dd button.hoy{border-color:var(--accent)}
  .smg-dd button.vac b{color:var(--muted);font-weight:500}
  .smg-li{list-style:none;margin:0;padding:0}
  .smg-li > li{border-top:1px solid var(--line)}
  .smg-li > li:first-child{border-top:0}
  .smg-r{display:flex;align-items:center;gap:10px;width:100%;min-height:60px;border:0;background:none;color:var(--ink);font:inherit;font-size:15px;text-align:left;padding:8px 0;cursor:pointer}
  .smg-r > span:first-child{flex:1;min-width:0;overflow-wrap:anywhere}
  .smg-r b{display:block;font-weight:600}
  .smg-de{padding:0 0 14px}
  .smg-de h3{font-size:13px;color:var(--muted);font-weight:600;margin:10px 0 2px}
  .smg-de p{margin:0;font-size:15px;overflow-wrap:anywhere}
  .smg-bt{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
  .smgm .smg-li{max-height:min(44vh,380px);overflow:auto;margin:10px 0;border-top:1px solid var(--line)}
  .smgm .smg-r{min-height:48px;padding:6px 2px}
  .smgm .smg-n{display:flex;gap:8px;flex-wrap:wrap;align-items:center;background:var(--surface-2);border-radius:12px;padding:12px;margin:0 0 12px}
  .smgm .smg-n p{flex:1 1 100%;margin:0;overflow-wrap:anywhere}`;
  /* seis pestañas: de 1280 a 1400 px van más juntas; de 1024 a 1279 la app solo pone texto a la abierta y aquí también a Grupos; por debajo de 960, a ninguna; el aviso «Deshacer» va por encima del pie */
  st.textContent += `@media (min-width:1280px) and (max-width:1400px){html body #tabs.tabs:has([data-v="grupos"]) button{padding-left:9px;padding-right:9px;gap:5px}}
  @media (min-width:1024px) and (max-width:1279px){html body #tabs.tabs button[data-v="grupos"]{width:auto;padding-left:10px;padding-right:12px;gap:6px}html body #tabs.tabs button[data-v="grupos"] > span:not([class]){display:inline!important}}
  @media (min-width:761px) and (max-width:959px){html body #tabs.tabs:has([data-v="grupos"]) button > span:not([class]){display:none}}
  body:has(.smg-pie) .toast{bottom:84px}@media (max-width:760px){body.bk-tb:has(.smg-pie) .toast{bottom:calc(140px + env(safe-area-inset-bottom))}}`;
  document.head.appendChild(st);

  /* ---------- Inicio ---------- */
  function viewInicio() {
    const t = today(), s = delDia(t), n = semCiclo(t), L = addDays(lunes(t), S.smg.sem * 7), nL = semCiclo(L);
    return `<div class="smg-h"><div><h1>${esc(larga(t))}</h1><p class="smg-m">${n ? `Semana ${n} del ciclo · ${finTx(n)}` : "Smart Groups"}</p></div></div>
    <div class="smg-2"><section class="card"><div class="smg-b"><h2>Sesión de hoy</h2>${s ? `<span class="smg-t ac">Tipo ${esc(s.tipo)}</span>` : ""}</div>
      ${s ? `<p><b>${esc(pesadoDe(s))}</b></p><p class="smg-m">Pesado: ${esc(min((G.TIPOS[s.tipo] || {}).pesado || ""))}. Potencia: ${esc(min((G.TIPOS[s.tipo] || {}).potencia || ""))}.</p>` : `<p class="smg-m">Todavía no está diseñada.</p>`}
      <div class="smg-bt"><button class="btn ${s ? "" : "primary"}" data-act="smg-dia" data-v="${t}">${s ? "Ver la sesión" : "Diseñar la de hoy"}</button>${s ? `<button class="btn" data-act="smg-copiar" data-id="${esc(s.id)}">Copiar</button><button class="btn" data-act="smg-tv" data-v="${t}">Pantalla de la sala</button>` : ""}</div></section>
    <section class="card"><h2>Ciclo de 9 semanas</h2><div class="smg-c9">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<span class="${i === n ? "on" : ""}">${i}</span>`).join("")}</div>
      <p class="smg-m" style="margin-top:10px">${ciclo && ciclo.inicio ? (n ? "La 5 lleva el finisher más largo y la 9 es la de los tests." : daysBetween(t, ciclo.inicio) > 0 ? `Empieza el ${esc(min(larga(ciclo.inicio)))}.` : "Este ciclo ya ha terminado. Pon la fecha del siguiente.") : "Pon la fecha de inicio para saber en qué semana estamos."}</p>
      <label class="smg-l" for="smg-ini">Primer día de la semana 1</label><input type="date" id="smg-ini" value="${esc((ciclo && ciclo.inicio) || "")}">${X.test ? X.test(t) : ""}</section></div>
    ${X.inicio ? X.inicio() : ""}
    <section class="card"><div class="smg-b"><h2>${S.smg.sem === 0 ? "Esta semana" : `Semana del ${esc(fmt(L))}`}</h2><div class="row" style="gap:6px"><button class="btn" data-act="smg-sem" data-v="-1" aria-label="Semana anterior">‹</button><button class="btn" data-act="smg-sem" data-v="1" aria-label="Semana siguiente">›</button></div></div>
      ${nL ? `<p class="smg-m">Semana ${nL} del ciclo · ${finTx(nL)}</p>` : ""}
      <div class="smg-dd">${[0, 1, 2, 3, 4].map(i => { const f = addDays(L, i), x = delDia(f); return `<button data-act="smg-dia" data-v="${f}" class="${f === t ? "hoy" : ""} ${x ? "" : "vac"}" aria-label="${esc(larga(f))}: ${x ? "tipo " + esc(x.tipo) : "sin diseñar"}"><span class="smg-m">${"LMXJV"[i]} ${+f.slice(8)}</span><b>${x ? esc(x.tipo) : "+"}</b></button>`; }).join("")}</div>
      <p class="smg-m" style="margin-top:10px">Toca un día para ver su sesión o diseñarla.</p></section>`;
  }

  /* ---------- Diseñar ---------- */
  const paso = (tx, act, v, n, a, b) => `<div class="smg-st"><span>${esc(tx)}</span><button data-act="${act}" data-v="${esc(v)}" data-d="-1" ${n <= a ? "disabled" : ""} aria-label="Quitar uno de ${esc(tx)}">−</button><b>${n}</b><button data-act="${act}" data-v="${esc(v)}" data-d="1" ${n >= b ? "disabled" : ""} aria-label="Añadir uno de ${esc(tx)}">+</button></div>`;
  const suma = o => Object.values(o).reduce((a, b) => a + b, 0);
  function porque(s) {
    if (M.esSeccion(s.columnKey)) return `${s.patron}${/^por /.test(s.columna) ? ` · lo pide ${s.columna.slice(4)}` : s.columna ? ` · ${s.columna}` : ""}`;
    if (s.columnKey === "Tabata" || s.columnKey === "Metabolico") return patronTx(s.patron);
    return s.columnKey === "Deceleracion" ? "Deceleración" : `${PAPEL[s.columnKey]} · ${min(patronTx(s.patron))}`;
  }
  function estado(s) {
    if (!s.name) return `<span class="smg-t no">Sin ejercicio</span>`; if (s.tier !== "repetido") return `<span class="smg-t ok">Libre</span>`;
    const n = M.semanasDesde(s.name, s.columnKey); return `<span class="smg-t no">${n === 0 ? "Usado esta semana" : n === 1 ? "Usado hace 1 semana" : n ? `Usado hace ${n} semanas` : "Repetido"}</span>`;
  }
  const filaHtml = (s, i) => `<div class="smg-x"><div class="t"><div><b class="nm">${esc(s.name || "Sin ejercicios en la biblioteca")}</b></div>${estado(s)}</div><span class="smg-m">${esc(porque(s))}</span>
    <div class="f"><input id="smg-pauta-${i}" data-sgc="pauta" data-i="${i}" value="${esc(s.pauta || "")}" placeholder="Series y reps" aria-label="Series y repeticiones de ${esc(s.name)}"><input id="smg-reg-${i}" data-sgc="reg" data-i="${i}" value="${esc(s.reg || "")}" placeholder="Regresión" aria-label="Regresión de ${esc(s.name)}">
    <button class="btn" data-act="smg-otro" data-i="${i}" ${s.pool.length > 1 ? "" : "disabled"} aria-label="Otro en lugar de ${esc(s.name)}">Otro</button><button class="btn" data-act="smg-elegir" data-i="${i}" aria-label="Elegir a mano en lugar de ${esc(s.name)}">Elegir</button></div></div>`;
  function viewDis() {
    if (!D) { const s = delDia(today()); if (!s || !abrir(s)) nueva(today()); }
    rellena();
    const sel = S.smg.sel, t = G.TIPOS[sel.tipo], hay = M.slots.length, otra = delDia(D.fecha, D.id), n = semCiclo(D.fecha), p = partes(D.fecha);
    const cambia = hay && (sel.tipo !== D.tipo || ["Empuje", "Tracción"].some(b => sel.or[b] !== (D.or || {})[b]));
    const or = b => `<span class="smg-l">${b}</span><div class="smg-seg" role="group" aria-label="${b}">${[["H", "Horizontal"], ["V", "Vertical"], ...(t.tercero === b ? [["random", "Al azar"]] : [])].map(([v, l]) => `<button data-act="smg-or" data-k="${b}" data-v="${v}" aria-pressed="${sel.or[b] === v}">${l}</button>`).join("")}</div>`;
    return `<div class="smg-h"><div><h1>Diseñar la sesión</h1><p class="smg-m">Sirve para todas las clases del día</p></div></div>
    ${otra ? `<div class="smg-av">Ese día ya tiene una sesión guardada (tipo ${esc(otra.tipo)}). Si guardas esta, la sustituye.</div>` : ""}
    <div class="smg-d"><section class="card"><label class="smg-l" for="smg-fecha">Día</label><input type="date" id="smg-fecha" value="${D.fecha}"><p class="smg-m">${esc(p.weekday)}, semana ${p.week} de ${esc(min(G.MESES[p.month - 1]))}${n ? ` · semana ${n} del ciclo` : ""}</p>
      <span class="smg-l">Tipo de sesión</span><div class="smg-seg" role="group" aria-label="Tipo de sesión">${Object.keys(G.TIPOS).map(k => `<button data-act="smg-tipo" data-v="${k}" aria-pressed="${sel.tipo === k}">${k}</button>`).join("")}</div>
      <p class="smg-m">Pesado: ${esc(min(t.pesado))}. Potencia: ${esc(min(t.potencia))}.</p>${or("Empuje")}${or("Tracción")}
      <span class="smg-l">Cuántos ejercicios</span>${paso("Movilidad", "smg-cant", "Movilidad", M.movCount, 2, 4)}${paso("Activación", "smg-cant", "Activacion", M.actCount, 2, 3)}
      ${[["Tabata", "Tábata", M.tabCounts], ["Metabolico", "Metabólico", M.metCounts]].map(([k, l, c]) => `<button class="smg-ab" data-act="smg-ab" data-v="${k}" aria-expanded="${!!S.smg.ab[k]}">${l}<span>${suma(c) || "Ninguno"} ${S.smg.ab[k] ? "▴" : "▾"}</span></button>${S.smg.ab[k] ? Object.keys(c).map(x => paso(cat(x), "smg-cont", k + "|" + x, c[x], 0, 4)).join("") : ""}`).join("")}
      <button class="btn ${hay && !cambia ? "" : "primary"} smg-w" style="margin-top:14px" data-act="smg-gen">${hay ? "Generar otra sesión" : "Generar"}</button>${cambia ? `<p class="smg-m">Has cambiado el tipo o la dirección: pulsa para aplicarlo.</p>` : ""}</section>
    <section class="card" id="smg-res">${!hay ? `<h2>Aún no hay sesión</h2><p class="smg-m">Elige el tipo y pulsa «Generar». Después podrás cambiar cada ejercicio.</p>` : BLOQUES.map(([nom, ks]) => {
      const F = M.slots.map((s, i) => [s, i]).filter(([s]) => ks.includes(s.columnKey)); const met = ks[0] === "Metabolico", pli = ks[0] === "Potencia";
      if (!F.length && !met) return "";
      return `<div class="smg-b"><h2>${nom}</h2></div>${pli ? `<div class="smg-x"><b class="nm">Pliometría</b><span class="smg-m">Se escribe a mano</span><div class="f tres"><input id="smg-px" data-sgp="x" value="${esc(D.plio.x || "")}" placeholder="Ejercicio" aria-label="Ejercicio de pliometría"><input id="smg-pp" data-sgp="pauta" value="${esc(D.plio.pauta || "")}" placeholder="Series y reps" aria-label="Series y repeticiones de pliometría"><input id="smg-pr" data-sgp="reg" value="${esc(D.plio.reg || "")}" placeholder="Regresión" aria-label="Regresión de pliometría"></div></div>` : ""}${F.map(([s, i]) => filaHtml(s, i)).join("")}
      ${met ? `<div class="smg-x"><label class="smg-l" for="smg-fin" style="margin-top:0">Duración y formato</label><input id="smg-fin" data-sgd="fin" value="${esc(D.fin)}" placeholder="Ej.: 12 min, AMRAP">${n ? `<p class="smg-m">${finTx(n)} (semana ${n} del ciclo).</p>` : ""}</div>` : ""}`; }).join("") + `<label class="smg-l" for="smg-nota">Nota para quien dé la clase</label><input id="smg-nota" data-sgd="nota" value="${esc(D.nota)}">`}</section></div>
    ${hay ? `<div class="smg-pie"><span class="smg-m" id="smg-est" role="status">${D.sucio ? "Sin guardar" : "Guardada"}</span><button class="btn" data-act="smg-copiar">Copiar</button><button class="btn primary" data-act="smg-guardar">Guardar sesión</button></div>` : ""}`;
  }

  /* ---------- Historial ---------- */
  const lineas = s => { // [bloque, [textos]] para el detalle y para copiar
    const ej = e => [e.name, e.pauta].filter(Boolean).join(" · ") + (e.reg ? ` (regresión: ${e.reg})` : ""); const L = [];
    BLOQUES.forEach(([n, ks]) => { const F = (s.exercises || []).filter(e => ks.includes(e.columnKey)).map(ej);
      if (ks[0] === "Potencia" && s.plio && s.plio.x) F.unshift(ej({ name: s.plio.x, pauta: s.plio.pauta, reg: s.plio.reg })); if (ks[0] === "Metabolico" && s.fin) F.unshift(s.fin); if (F.length) L.push([n, F]); });
    const viejos = (s.exercises || []).filter(e => !BLOQUES.some(b => b[1].includes(e.columnKey))); if (viejos.length) L.push(["Otros", viejos.map(ej)]); if (s.nota) L.push(["Nota", [s.nota]]); return L; };
  const cuando = s => { const f = fechaDe(s); return f ? larga(f) + (f.slice(0, 4) !== today().slice(0, 4) ? ` de ${f.slice(0, 4)}` : "") : [s.weekday, s.week && `semana ${s.week}`, s.month && G.MESES[s.month - 1], s.year].filter(Boolean).join(", ") || "Sin fecha"; };
  function histLista() {
    const q = nrm(S.smg.hq), L = sesiones().filter(s => !q || nrm([cuando(s), s.tipo, ...(s.exercises || []).map(e => e.name)].join(" ")).includes(q));
    if (!L.length) return `<p class="smg-m">${q ? "Ninguna sesión coincide." : "Aún no hay sesiones guardadas. Diseña la primera o trae las que ya tienes con «Traer una copia»."}</p>`;
    return `<ul class="smg-li">${L.slice(0, S.smg.hist).map(s => { const ab = S.smg.hab === s.id; return `<li><button class="smg-r" data-act="smg-h" data-id="${esc(s.id)}" aria-expanded="${ab}"><span><b>${esc(cuando(s))}</b><span class="smg-m">${esc(pesadoDe(s) || `${(s.exercises || []).length} ejercicios`)}</span></span><span class="smg-t ac">${esc(s.tipo || "—")}</span></button>
      ${ab ? `<div class="smg-de">${lineas(s).map(([n, F]) => `<h3>${esc(n)}</h3>${F.map(x => `<p>${esc(x)}</p>`).join("")}`).join("")}<label class="smg-l" for="smg-hf">Corregir el día</label><input type="date" id="smg-hf" data-id="${esc(s.id)}" value="${fechaDe(s)}"><div class="smg-bt"><button class="btn" data-act="smg-abrir" data-id="${esc(s.id)}">Abrir en Diseñar</button><button class="btn" data-act="smg-copiar" data-id="${esc(s.id)}">Copiar</button><button class="btn" data-act="smg-borrar" data-id="${esc(s.id)}">Borrar</button></div></div>` : ""}</li>`; }).join("")}</ul>
      ${L.length > S.smg.hist ? `<button class="btn smg-w" data-act="smg-mas">Ver más (${L.length - S.smg.hist})</button>` : ""}`;
  }
  const viewHist = () => `<div class="smg-h"><div><h1>Historial</h1><p class="smg-m">${Object.keys(SES).length} ${Object.keys(SES).length === 1 ? "sesión guardada" : "sesiones guardadas"}</p></div></div>
    <section class="card"><input type="search" id="smg-hq" value="${esc(S.smg.hq)}" placeholder="Buscar por ejercicio, tipo o mes" aria-label="Buscar en el historial"><div id="smg-hl" style="margin-top:8px">${histLista()}</div></section>
    <section class="card"><h2>Copias</h2><p class="smg-m">Trae el archivo del Generador SG o de una copia anterior: solo añade lo que falta, no borra nada. La copia incluye el historial y los ejercicios, sin datos de clientes.</p>
      <div class="smg-bt"><button class="btn" data-act="smg-traer">Traer una copia</button><button class="btn" data-act="smg-sacar">Descargar una copia</button></div><input type="file" id="smg-file" accept=".json,application/json" hidden></section>`;

  /* ---------- Ejercicios ---------- */
  function biblioLista() {
    const q = nrm(S.smg.bq), pro = Object.values(EJ).map(e => ({ n: e.name, g: claveTx(e), d: e.desc || "", id: e.id }));
    const base = []; Object.keys(G.LIBRARY).forEach(k => G.LIBRARY[k].forEach(n => base.push({ n, g: claveTx({ key: k }), d: "" })));
    const ok = x => !q || nrm(`${x.n} ${x.g} ${x.d}`).includes(q), ord = (a, b) => a.g.localeCompare(b.g, "es") || a.n.localeCompare(b.n, "es");
    const P = pro.filter(ok).sort(ord), B = base.filter(ok).sort(ord), T = S.smg.bt ? 9999 : 40;
    const f = x => `<li><div class="smg-r" style="cursor:default"><span><b>${esc(x.n)}</b><span class="smg-m">${esc(x.g)}${x.d ? `. ${esc(x.d)}` : ""}</span></span>${x.id ? `<button class="btn" data-act="smg-ejx" data-id="${esc(x.id)}" aria-label="Quitar ${esc(x.n)}">Quitar</button>` : ""}</div></li>`;
    const sec = (t, L, v) => `<section class="card"><div class="smg-b"><h2>${t}</h2><span class="smg-m">${L.length}</span></div>${L.length ? `<ul class="smg-li">${L.slice(0, T).map(f).join("")}</ul>` : `<p class="smg-m">${v}</p>`}</section>`;
    return sec("Añadidos por vosotros", P, q ? "Ninguno coincide." : "Los ejercicios nuevos se añaden desde Diseñar, con «Elegir».") + sec("De serie", B, "Ninguno coincide.") + (T < Math.max(P.length, B.length) ? `<button class="btn smg-w" data-act="smg-bt">Ver todos</button>` : "");
  }
  const viewBib = () => `<div class="smg-h"><div><h1>Ejercicios</h1><p class="smg-m">De aquí salen las propuestas del generador</p></div></div><div class="card"><input type="search" id="smg-bq" value="${esc(S.smg.bq)}" placeholder="Buscar ejercicio, patrón o zona" aria-label="Buscar ejercicio"></div><div id="smg-bl">${biblioLista()}</div>`;

  /* ---------- pintar ---------- */
  const APS = [["inicio", "Inicio"], ["dis", "Diseñar"], ["hist", "Historial"], ["bib", "Ejercicios"]];
  const PADRE = {}; // pantallas sin pestaña propia → la que se marca
  function pintar(arriba) {
    const m = $("#main"); if (!m || S.view !== "grupos") return;
    if (!puede()) { m.innerHTML = `<div class="banner"><h2>Grupos aún no está abierto</h2><p class="muted">De momento solo lo ve quien lo está preparando.</p></div>`; return; }
    if (!listo.s || !listo.e) { m.innerHTML = `<p class="muted">Cargando…</p>`; return; }
    const ae = document.activeElement, dentro = ae && m.contains(ae); let foco = "", sel = null;
    if (dentro) { foco = ae.id ? "#" + CSS.escape(ae.id) : ae.dataset.act ? Object.entries(ae.dataset).map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join("") : ""; try { sel = ae.selectionStart; } catch (e) {} }
    m.innerHTML = `<div class="smg"><nav class="smg-ap" aria-label="Apartados de Grupos">${APS.map(([v, l]) => `<button data-act="smg-ap" data-v="${v}" ${(PADRE[S.smg.ap] || S.smg.ap) === v ? 'aria-current="page"' : ""}>${l}</button>`).join("")}</nav>${{ inicio: viewInicio, dis: viewDis, hist: viewHist, bib: viewBib, ...VISTAS }[S.smg.ap]()}</div>`;
    document.querySelectorAll("#tabs button").forEach(b => { if (b.dataset.v === "grupos") b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    { const nv = m.querySelector(".smg-ap"), ac = nv && nv.querySelector("[aria-current]"); if (ac) nv.scrollLeft = ac.offsetLeft - nv.offsetLeft - (nv.clientWidth - ac.offsetWidth) / 2; } // la pestaña actual, siempre a la vista
    if (arriba) window.scrollTo(0, 0); else if (foco) { const e = m.querySelector(foco); if (e) { e.focus({ preventScroll: true }); try { if (sel != null) e.setSelectionRange(sel, sel); } catch (x) {} } }
  }
  // con el dedo puesto no se repinta por datos nuevos: el toque se perdería al cambiar el botón debajo
  let dedo = false, espera = 0; const suelto = () => setTimeout(() => { dedo = false; }, 80);
  addEventListener("pointerdown", () => { dedo = true; }, true); addEventListener("pointerup", suelto, true); addEventListener("pointercancel", suelto, true);
  function cuandoPueda(fn) { if (!dedo) return fn(); clearTimeout(espera); espera = setTimeout(() => cuandoPueda(fn), 60); }
  function llega() { // datos nuevos (también de otro dispositivo)
    if (importando || !listo.s || !listo.e) return; alMotor(); if (X.llega) X.llega();
    if (S.view !== "grupos") return; const a = document.activeElement;
    if (a && a.id && /^smg-/.test(a.id) && a.tagName === "INPUT") { S.pendingRender = true; return; } // escribiendo: se repinta al salir del campo
    cuandoPueda(pintar);
  }

  /* ---------- elegir a mano / añadir ejercicio ---------- */
  function hojaLista() {
    const E = S.sgE, s = M.slots[E.i]; if (!s) return ""; const q = nrm(E.q);
    const usados = new Set(M.slots.filter((x, i) => i !== E.i).map(x => x.name));
    const L = s.pool.filter(n => nrm(n).includes(q)).map(n => ({ n, l: M.isLibre(n, s.columnKey), u: usados.has(n) })).sort((a, b) => (a.u - b.u) || (b.l - a.l) || a.n.localeCompare(b.n, "es"));
    const nuevo = E.q.trim() && !s.pool.some(n => nrm(n) === q), sec = M.esSeccion(s.columnKey);
    return `${nuevo ? `<div class="smg-n"><p>«${esc(E.q.trim())}» no está en la lista. Si lo añades, el generador también lo propondrá en: ${esc(sec ? `${PAPEL[s.columnKey]} · ${s.patron}` : claveTx({ key: s.keys[E.k] || s.keys[0] }))}.${sec || !["Potencia", "GLOBAL", "COORDINATIVO", "ASISTIDO/ANALÍTICO"].includes(s.columnKey) ? "" : " Aún no contará para elegir la movilidad y la activación."}</p>
      ${s.keys.length > 1 ? `<div class="smg-seg" style="flex:1 1 200px" role="group" aria-label="Dirección">${["Horizontal", "Vertical"].map((l, k) => `<button data-act="smg-nk" data-v="${k}" aria-pressed="${E.k === k}">${l}</button>`).join("")}</div>` : ""}<button class="btn primary" data-act="smg-nuevo">Añadir y usar</button></div>` : ""}
      <ul class="smg-li">${L.map(x => `<li><button class="smg-r" data-act="smg-pon" data-v="${esc(x.n)}"><span>${esc(x.n)}</span>${x.n === s.name ? `<span class="smg-t ac">Puesto</span>` : x.u ? `<span class="smg-t">Ya está en la sesión</span>` : x.l ? `<span class="smg-t ok">Libre</span>` : `<span class="smg-t no">Repetido</span>`}</button></li>`).join("")}</ul>${L.length ? "" : `<p class="muted small">Ninguno coincide.</p>`}`;
  }
  const pinHoja = () => { const e = $("#smg-el"); if (e) e.innerHTML = hojaLista(); };
  A["smg-elegir"] = el => { const i = +el.dataset.i, s = M.slots[i]; if (!s) return; S.sgE = { i, q: "", k: 0 };
    modal(`<div class="smgm"><h2>${esc(PAPEL[s.columnKey])}</h2><p class="muted small">${esc(M.esSeccion(s.columnKey) ? s.patron : patronTx(s.patron))}</p><input id="smg-eq" type="search" placeholder="Buscar o escribir uno nuevo" aria-label="Buscar o escribir un ejercicio nuevo" autocomplete="off"><div id="smg-el">${hojaLista()}</div><div class="row"><span class="spacer"></span><button class="btn" data-act="modal-close">Cerrar</button></div></div>`); };
  A["smg-nk"] = el => { S.sgE.k = +el.dataset.v; pinHoja(); };
  A["smg-pon"] = el => { const i = S.sgE.i; M.setManual(i, el.dataset.v); closeModal(); tocado(); pintar(); };
  A["smg-nuevo"] = async el => {
    const E = S.sgE, s = M.slots[E.i], name = E.q.trim(); if (!s || !name) return; el.disabled = true;
    const id = "sge" + rid(), sec = M.esSeccion(s.columnKey), codes = sec ? (s.codes || s.patronBase.split("+")) : null;
    const d = { id, key: sec ? s.columnKey + "|" + codes[0] : s.keys[E.k] || s.keys[0], name, desc: "", addedAt: Date.now(), autor: yo(), ...(sec ? { codes } : {}) };
    try { await write("sgejercicios/" + id, d); } catch (e) { el.disabled = false; return; }
    EJ[id] = d; alMotor(); const i = M.slots.indexOf(s); if (i >= 0) M.setManual(i, name); closeModal(); tocado(); pintar(); toast("Añadido a los ejercicios");
  };

  /* ---------- acciones ---------- */
  A["smg-ap"] = el => { S.smg.ap = el.dataset.v; pintar(true); };
  A["smg-si"] = () => { const f = S.sgSi; S.sgSi = null; closeModal(); if (D) D.sucio = false; borrador(); if (f) f(); };
  A["smg-dia"] = el => { const f = el.dataset.v; if (D && D.fecha === f && M.slots.length) { S.smg.ap = "dis"; pintar(true); } else irDia(f); };
  A["smg-sem"] = el => { S.smg.sem += +el.dataset.v; pintar(); };
  A["smg-tipo"] = el => { const s = S.smg.sel; s.tipo = el.dataset.v; ["Empuje", "Tracción"].forEach(b => { if (s.or[b] === "random" && G.TIPOS[s.tipo].tercero !== b) s.or[b] = "H"; }); pintar(); };
  A["smg-or"] = el => { S.smg.sel.or[el.dataset.k] = el.dataset.v; pintar(); };
  A["smg-ab"] = el => { S.smg.ab[el.dataset.v] = !S.smg.ab[el.dataset.v]; pintar(); };
  A["smg-cant"] = el => { const k = el.dataset.v; M.setCantidad(k, (k === "Movilidad" ? M.movCount : M.actCount) + +el.dataset.d); if (M.slots.length) tocado(); pintar(); };
  A["smg-cont"] = el => { const [g, c] = el.dataset.v.split("|"); M.setContador(g, c, (g === "Tabata" ? M.tabCounts : M.metCounts)[c] + +el.dataset.d); if (M.slots.length) tocado(); pintar(); };
  A["smg-gen"] = () => {
    const s = S.smg.sel, hab = M.slots.length, antes = hab ? { d: aDatos(true), sucio: D.sucio } : null;
    const pau = {}; M.slots.forEach(x => { if (x.pauta) (pau[x.columnKey] ||= []).push(x.pauta); });
    alMotor(); M.setTipo(s.tipo); ["Empuje", "Tracción"].forEach(b => M.setOrient(b, s.or[b])); M.generar();
    M.slots.forEach(x => { const L = pau[x.columnKey]; if (L && L.length) x.pauta = L.length > 1 ? L.shift() : L[0]; }); // conserva las series ya escritas
    D.tipo = s.tipo; D.or = { ...s.or }; tocado(); pintar();
    if (matchMedia("(max-width:760px)").matches) { const r = $("#smg-res"); if (r) window.scrollTo({ top: r.getBoundingClientRect().top + scrollY - 70 }); }
    if (antes) toastUndo("Sesión nueva generada", () => { if (abrir(antes.d, antes.sucio)) { borrador(); pintar(); } });
  };
  A["smg-otro"] = el => { M.regenerateSlot(+el.dataset.i); tocado(); pintar(); };
  async function guardar() {
    const o = { ...(SES[D.id] || {}), ...aDatos(), actualizada: new Date().toISOString() }; o.createdAt = D.createdAt || Date.now();
    const antes = SES[D.id] ? clone(SES[D.id]) : null, otra = delDia(D.fecha, D.id), otraC = otra ? clone(otra) : null, id = D.id;
    try { await write("sgsesiones/" + id, o); if (otra) await remove("sgsesiones/" + otra.id); } catch (e) { return; }
    SES[id] = o; if (otra) delete SES[otra.id]; if (D && D.id === id) { D.createdAt = o.createdAt; D.sucio = false; } borrador(); pintar();
    toastUndo("Sesión guardada", async () => {
      try { if (antes) await write("sgsesiones/" + id, antes); else await remove("sgsesiones/" + id); if (otraC) await write("sgsesiones/" + otraC.id, otraC); } catch (e) { return; }
      if (antes) SES[id] = antes; else delete SES[id]; if (otraC) SES[otraC.id] = otraC; if (D && D.id === id) tocado(); pintar(); });
  }
  A["smg-guardar"] = () => { if (!D || !M.slots.length) return; const o = delDia(D.fecha, D.id);
    if (!o) return guardar(); S.sgSi = guardar;
    modal(`<h2>Ese día ya tiene una sesión</h2><p>El ${esc(min(larga(D.fecha)))} hay guardada una de tipo ${esc(o.tipo)}. Cada día lleva una sola sesión, para todas las clases.</p><div class="row" style="flex-wrap:wrap"><span class="spacer"></span><button class="btn" data-act="modal-close">Volver</button><button class="btn primary" data-act="smg-sust">Sustituirla</button></div>`); };
  A["smg-sust"] = () => { closeModal(); S.sgSi = null; guardar(); };
  A["smg-copiar"] = async el => {
    const s = el.dataset.id ? SES[el.dataset.id] : aDatos(); if (!s) return;
    const t = `SMART GROUPS · ${cuando(s)} · Tipo ${s.tipo}\n\n` + lineas(s).map(([n, F]) => `${n.toUpperCase()}\n${F.map(x => "• " + x).join("\n")}`).join("\n\n");
    try { await navigator.clipboard.writeText(t); toast("Sesión copiada"); }
    catch (e) { modal(`<div class="smgm"><h2>Copia el texto</h2><textarea readonly rows="14" style="width:100%">${esc(t)}</textarea><div class="row"><span class="spacer"></span><button class="btn" data-act="modal-close">Cerrar</button></div></div>`); }
  };
  A["smg-h"] = el => { S.smg.hab = S.smg.hab === el.dataset.id ? null : el.dataset.id; pintar(); };
  A["smg-mas"] = () => { S.smg.hist += 20; pintar(); };
  A["smg-abrir"] = el => { const s = SES[el.dataset.id]; if (s) siSeguro(() => { if (abrir(s)) { S.smg.ap = "dis"; pintar(true); } else pintar(); }); };
  A["smg-borrar"] = async el => { const id = el.dataset.id, s = SES[id]; if (!s) return; try { await remove("sgsesiones/" + id); } catch (e) { return; }
    delete SES[id]; if (D && D.id === id) { D = null; M.vaciar(); borrador(); } alMotor(); pintar();
    toastUndo("Sesión borrada", async () => { try { await write("sgsesiones/" + id, s); } catch (e) { return; } SES[id] = s; alMotor(); pintar(); }); };
  A["smg-bt"] = () => { S.smg.bt = true; pintar(); };
  A["smg-ejx"] = async el => { const id = el.dataset.id, e = EJ[id]; if (!e) return; try { await remove("sgejercicios/" + id); } catch (x) { return; }
    delete EJ[id]; alMotor(); pintar(); toastUndo("Ejercicio quitado. Las sesiones guardadas no cambian", async () => { try { await write("sgejercicios/" + id, e); } catch (x) { return; } EJ[id] = e; alMotor(); pintar(); }); };

  /* ---------- copias ---------- */
  A["smg-sacar"] = () => {
    const quita = L => L.map(({ actualizada, ...o }) => o);
    const d = { exportedAt: new Date().toISOString(), app: "Generador SG", sessions: Object.values(SES).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)), custom_exercises: quita(Object.values(EJ)) };
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: "application/json" })); a.download = `smart-groups-${today()}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  A["smg-traer"] = () => { const f = $("#smg-file"); if (f) { f.value = ""; f.click(); } };
  function leer(tx) { // mismas comprobaciones que la herramienta original
    let d; try { d = JSON.parse(String(tx).replace(/^\uFEFF/, "")); } catch (e) { throw new Error("El archivo está incompleto o no es una copia del Generador SG."); }
    if (!d || !Array.isArray(d.sessions) || !Array.isArray(d.custom_exercises)) throw new Error("El archivo no parece una copia del Generador SG: faltan las sesiones o los ejercicios.");
    if (d.sessions.some(s => !s || typeof s !== "object" || (s.exercises !== undefined && (!Array.isArray(s.exercises) || s.exercises.some(e => !e || typeof e.name !== "string"))))) throw new Error("Hay sesiones dañadas en el archivo.");
    if (d.custom_exercises.some(c => !c || typeof c.key !== "string" || typeof c.name !== "string")) throw new Error("Hay ejercicios dañados en el archivo.");
    return d;
  }
  const idOk = x => (typeof x === "string" && /^[\w-]{1,80}$/.test(x) ? x : "");
  const ig = (a, b) => { const o = x => x && typeof x === "object" ? Array.isArray(x) ? x.map(o) : Object.fromEntries(Object.keys(x).sort().map(k => [k, o(x[k])])) : x; return JSON.stringify(o(a)) === JSON.stringify(o(b)); };
  function plan(d) { // qué falta: lo que ya está igual, o lo que se ha corregido en esta app, no se toca
    const P = [], r = { sn: 0, sc: 0, en: 0 }, firma = s => [s.createdAt, s.tipo, (s.exercises || []).map(e => e.name).join("|")].join("~"), F = new Set(Object.values(SES).map(firma)), clave = e => e.key + "~" + nrm(e.name) + "~" + (e.codes || []).join("+"), K = new Set(Object.values(EJ).map(clave)), ids = new Set();
    d.sessions.forEach(s => { let id = idOk(s.id); const o = { ...s, createdAt: Number(s.createdAt) || 0, exercises: s.exercises || [] };
      if (id && SES[id]) { if (SES[id].actualizada || ig({ ...SES[id] }, { ...o, id })) return; r.sc++; } else { if (F.has(firma(o))) return; r.sn++; }
      if (!id || ids.has(id)) id = "sg" + rid(); ids.add(id); F.add(firma(o)); P.push(["sgsesiones/" + id, { ...o, id }]); });
    d.custom_exercises.forEach(e => { if (K.has(clave(e))) return; K.add(clave(e)); let id = idOk(e.id); if (!id || EJ[id] || ids.has(id)) id = "sge" + rid(); ids.add(id); r.en++; P.push(["sgejercicios/" + id, { ...e, id }]); });
    return { P, r };
  }
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  async function traer(f) {
    let x; try { x = plan(leer(await f.text())); } catch (e) { modal(`<h2>No se puede traer</h2><p>${esc(e.message)}</p><p class="muted small">No se ha cambiado nada.</p><div class="row"><span class="spacer"></span><button class="btn primary" data-act="modal-close">Entendido</button></div>`); return; }
    S.sgP = x.P; const r = x.r;
    modal(x.P.length ? `<h2>¿Traer esta copia?</h2><p>Se van a añadir ${pl(r.sn, "sesión", "sesiones")} y ${pl(r.en, "ejercicio", "ejercicios")}.${r.sc ? ` Además, ${pl(r.sc, "sesión se actualiza", "sesiones se actualizan")}.` : ""} No se borra nada.</p><div class="row" style="flex-wrap:wrap"><span class="spacer"></span><button class="btn" data-act="modal-close">Volver</button><button class="btn primary" data-act="smg-traer-si">Traer</button></div>`
      : `<h2>Ya está todo</h2><p>Lo que hay en ese archivo ya estaba aquí.</p><div class="row"><span class="spacer"></span><button class="btn primary" data-act="modal-close">Entendido</button></div>`);
  }
  A["smg-traer-si"] = async el => {
    const P = S.sgP || []; S.sgP = null; el.disabled = true; el.textContent = "Trayendo…"; importando = true; let mal = 0;
    for (let i = 0; i < P.length; i += 8) { await Promise.all(P.slice(i, i + 8).map(([p, d]) => S.db.doc(p).set(d).then(() => { (p.startsWith("sgses") ? SES : EJ)[d.id] = d; }, () => { mal++; }))); el.textContent = `${Math.min(i + 8, P.length)} de ${P.length}`; }
    importando = false; closeModal(); alMotor(); pintar(); toast(mal ? `Faltan ${mal} por traer: repite con el mismo archivo` : "Copia traída");
  };

  /* ---------- campos ---------- */
  document.addEventListener("input", ev => {
    const e = ev.target, d = e.dataset || {}; if (S.view !== "grupos") return;
    if (e.id === "smg-eq") { S.sgE.q = e.value; pinHoja(); } else if (e.id === "smg-hq") { S.smg.hq = e.value; $("#smg-hl").innerHTML = histLista(); } else if (e.id === "smg-bq") { S.smg.bq = e.value; $("#smg-bl").innerHTML = biblioLista(); }
    else if (D && d.sgc) { const s = M.slots[+d.i]; if (s) { s[d.sgc] = e.value; tocado(); } } else if (D && d.sgp) { D.plio[d.sgp] = e.value; tocado(); } else if (D && d.sgd) { D[d.sgd] = e.value; tocado(); }
  });
  document.addEventListener("change", async ev => {
    const e = ev.target; if (S.view !== "grupos") return;
    if (e.id === "smg-file") { if (e.files[0]) traer(e.files[0]); }
    else if (e.id === "smg-fecha" && /^20\d\d-/.test(e.value)) { const f = e.value; if (M.slots.length) { D.fecha = f; alMotor(); tocado(); pintar(); } else { const s = delDia(f); if (s) abrir(s); else { D.fecha = f; alMotor(); } pintar(); } }
    else if (e.id === "smg-ini") { const v = e.value ? lunes(e.value) : ""; try { await write("sgajustes/ciclo", { inicio: v, por: yo() }); ciclo = { inicio: v }; pintar(); } catch (x) {} }
    else if (e.id === "smg-hf" && /^20\d\d-/.test(e.value)) {
      const s = SES[e.dataset.id], f = e.value; if (!s) return; if (delDia(f, s.id)) { toast("Ese día ya tiene otra sesión"); e.value = fechaDe(s); return; }
      const o = { ...s, fecha: f, ...partes(f), actualizada: new Date().toISOString() }; try { await write("sgsesiones/" + s.id, o); } catch (x) { return; }
      SES[s.id] = o; if (D && D.id === s.id) D.fecha = f; alMotor(); pintar(); toastUndo("Día corregido", async () => { try { await write("sgsesiones/" + s.id, s); } catch (x) { return; } SES[s.id] = s; if (D && D.id === s.id) D.fecha = fechaDe(s) || D.fecha; alMotor(); pintar(); }); }
  });

  /* ---------- enganche ---------- */
  function datos() {
    if (suscrito || !S.db || !puede()) return; suscrito = true;
    const oye = (col, X, k) => S.db.collection(col).onSnapshot(sn => { if (!importando) { Object.keys(X).forEach(i => delete X[i]); } sn.docs.forEach(d => { X[d.id] = { ...dmClone(d.data()), id: d.id }; }); const era = listo.s && listo.e; listo[k] = true; if (!era && listo.s && listo.e) { alMotor(); recupera(); } llega(); }, e => { errLog("grupos", e); if (S.view === "grupos") toast("No se han podido cargar los grupos"); });
    oye("sgsesiones", SES, "s"); oye("sgejercicios", EJ, "e");
    if (X.datos) X.datos();
    S.db.doc("sgajustes/ciclo").onSnapshot(d => { ciclo = d.exists ? dmClone(d.data()) : null; llega(); }, () => {});
  }
  function pestana() {
    const t = $("#tabs"); if (!t) return; const b = t.querySelector('[data-v="grupos"]'); if (!puede()) { if (b) b.remove(); return; } if (b) return;
    const n = document.createElement("button"); n.dataset.act = "nav"; n.dataset.v = "grupos"; n.title = "Grupos"; n.setAttribute("aria-label", "Grupos"); n.innerHTML = `${ic("dumbbell", 18)}<span>Grupos</span>`; t.appendChild(n);
  }
  render = (function (prev) { return function (...a) { if (S.view === "grupos" && dedo && $("#main .smg")) { cuandoPueda(() => render()); return; } const r = prev.apply(this, a); try { if (window.DM && DM.me) { pestana(); datos(); } if (S.view === "grupos" && !S.noDb && !S.err && S.db) { pintar(); document.body.classList.add("bk-tb"); } } catch (e) { console.error(e); errLog("grupos", e); } return r; }; })(render);
  window.DMgrupos = { ciclo: () => ciclo, lunes, BLOQUES, listo, lineas, SES, EJ, M, X, VISTAS, PADRE, APS, puede, pintar, cuandoPueda, delDia, fechaDe, larga, semCiclo, finTx, pesadoDe, patronTx, min, nrm, yo, ic, plan, get D() { return D; } };
})();
