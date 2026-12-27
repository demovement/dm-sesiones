/* DE MOVEMENT book · Deportes y Calendario del cliente
   - Deportes: se pueden marcar varios (campo `deportes`, lista) y añadir uno que no esté con «＋ Otro».
     En el bloque «Contexto» de la ficha y en el paso «Deportes» del asistente (ahora para todos los clientes, no solo rendimiento).
     `deporte` (el antiguo, uno solo) se mantiene igual al primero de la lista para lo que ya lo usaba.
   - Calendario: bloque nuevo en la ficha (pestaña Resumen) con el mes, los eventos importantes y los próximos.
     Campo `eventos` del cliente: [{id, fecha, hora, tipo, titulo, nota, creado, autor}].
     Tipos: carrera o competición, cita médica o prueba, viaje o vacaciones, otro.
   - Avisos: en Fases cuando falta una semana o menos, y en sus sesiones (3 días antes y hasta 14 días después de la sesión
     se ve «Carrera 10K · sáb 6 dic · en 4 días»; en Registrar va dentro de «Ten en cuenta»). */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");

  /* ---------- utilidades de fecha ---------- */
  const pad = n => String(n).padStart(2, "0");
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const deIso = s => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); };
  const hoy = () => (typeof today === "function" ? today() : iso(new Date()));
  const dias = (a, b) => Math.round((deIso(b) - deIso(a)) / 864e5); // b - a
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const fechaCorta = f => { try { return fmt(f); } catch (e) { return f; } };
  const cuando = n => n === 0 ? "hoy" : n === 1 ? "mañana" : n === -1 ? "ayer" : n > 0 ? `en ${n} días` : `hace ${-n} días`;

  /* ---------- deportes ---------- */
  const BASE = (typeof DEPORTES !== "undefined" ? DEPORTES : ["Carrera", "Trail", "Fútbol", "Pádel", "Tenis", "Ciclismo", "Natación", "HYROX / CrossFit", "Esquí"]).filter(x => x !== "Otro");
  const extra = ["Gimnasio", "Yoga / Pilates", "Golf", "Baloncesto", "Escalada", "Montaña"];
  const LISTA = [...BASE, ...extra.filter(x => !BASE.includes(x))];
  const deportesDe = c => { const a = Array.isArray(c.deportes) ? c.deportes.slice() : []; if (!a.length && c.deporte && c.deporte !== "Otro") a.push(c.deporte); return a; };
  function fijarDeportes(c, a) { c.deportes = a; c.deporte = a[0] || ""; if (a.length) c.sinDeporte = false; }
  function depHtml(c, enAsistente) {
    const sel = deportesDe(c); const todos = [...LISTA, ...sel.filter(x => !LISTA.includes(x))];
    return `<div class="ag-dep" data-w="${enAsistente ? 1 : 0}">
      ${enAsistente ? "" : `<span class="ag-lab">Deportes que practica <small>(puedes marcar varios)</small></span>`}
      <div class="pkc">${todos.map(x => `<button type="button" class="pkb ${sel.includes(x) ? "on" : ""}" data-act="ag-dep" data-v="${esc(x)}" aria-pressed="${sel.includes(x)}">${esc(x)}</button>`).join("")}
        <button type="button" class="pkb ag-otro" data-act="ag-dep-otro" aria-expanded="false">＋ Otro</button>
        ${enAsistente ? `<button type="button" class="pkb ${c.sinDeporte ? "on" : ""}" data-act="ag-dep-no" aria-pressed="${!!c.sinDeporte}">No practica</button>` : ""}</div>
      <div class="ag-otrof" hidden><input type="text" maxlength="40" placeholder="p. ej. Remo" aria-label="Otro deporte"><button type="button" class="btn sm primary" data-act="ag-dep-add">Añadir</button></div>
    </div>`;
  }
  const objetoDe = el => (el.closest("#modal .wz") && typeof wzC === "function") ? { c: wzC(), wz: true } : (S.draft && S.draft.scope === "client" ? { c: S.draft.data, wz: false } : null);
  const guardar = o => { if (o.wz) { if (typeof wzKeep === "function") wzKeep(); } else { queueSave(); render(); } };
  A["ag-dep"] = el => { const o = objetoDe(el); if (!o) return; const a = deportesDe(o.c); const v = el.dataset.v; const i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else a.push(v); fijarDeportes(o.c, a); guardar(o); };
  A["ag-dep-no"] = el => { const o = objetoDe(el); if (!o) return; o.c.sinDeporte = !o.c.sinDeporte; if (o.c.sinDeporte) fijarDeportes(o.c, []), o.c.sinDeporte = true; guardar(o); };
  A["ag-dep-otro"] = el => { const box = el.closest(".ag-dep").querySelector(".ag-otrof"); box.hidden = !box.hidden; el.setAttribute("aria-expanded", String(!box.hidden)); if (!box.hidden) box.querySelector("input").focus(); };
  A["ag-dep-add"] = el => {
    const o = objetoDe(el); if (!o) return; const inp = el.parentElement.querySelector("input"); const v = (inp.value || "").trim().replace(/\s+/g, " ");
    if (!v) { inp.focus(); return; } const a = deportesDe(o.c); const ya = a.find(x => x.toLowerCase() === v.toLowerCase());
    if (!ya) a.push(v.charAt(0).toUpperCase() + v.slice(1)); fijarDeportes(o.c, a); guardar(o);
  };
  document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.closest && e.target.closest(".ag-otrof")) { e.preventDefault(); const b = e.target.parentElement.querySelector('[data-act="ag-dep-add"]'); if (b) b.click(); } });

  // ficha › Contexto
  if (typeof contextoBody === "function") contextoBody = (function (prev) {
    return function (c) { const h = prev(c); if (c.tipo === "canjeo") return h; const i = h.indexOf("</div>"); return i >= 0 ? h.slice(0, i + 6) + depHtml(c, false) + h.slice(i + 6) : h + depHtml(c, false); };
  })(contextoBody);

  // asistente: el paso «dep» ahora es para todos y admite varios
  try {
    const st = WZ.find(x => x.id === "dep");
    if (st) { st.t = "¿Qué deportes practica?"; st.sec = "Deporte"; st.when = () => true; st.done = c => deportesDe(c).length > 0 || !!c.sinDeporte; }
  } catch (e) {}
  if (typeof wzBody === "function") wzBody = (function (prev) {
    return function (c, st) {
      if (!st || st.id !== "dep") return prev(c, st);
      const nv = typeof NIVEL_DEP !== "undefined" ? NIVEL_DEP : [];
      return `${depHtml(c, true)}
        ${deportesDe(c).length && nv.length ? `<p class="small muted" style="margin:12px 0 4px">Nivel</p><div class="pkc">${nv.map(([v, l]) => `<button type="button" class="pkb" data-act="wz-set" data-k="nivelDeporte" data-v="${v}" aria-pressed="${c.nivelDeporte === v}">${l}</button>`).join("")}</div>` : ""}
        <p class="small muted" style="margin:12px 0 0">${ic("calendar", 15)} Las carreras, competiciones o citas con fecha se apuntan en el bloque <b>Calendario</b> de su ficha.</p>`;
    };
  })(wzBody);

  /* ---------- eventos ---------- */
  const TIPOS = {
    carrera: { t: "Carrera o competición", c: "var(--accent)", i: "🏃", ph: "p. ej. Media maratón de Valencia" },
    medica: { t: "Cita médica o prueba", c: "#0EA5E9", i: "🩺", ph: "p. ej. Revisión con el traumatólogo" },
    viaje: { t: "Viaje o vacaciones", c: "#8A8A99", i: "✈️", ph: "p. ej. Vacaciones en la playa" },
    otro: { t: "Otro", c: "#A855F7", i: "📌", ph: "p. ej. Boda de su hermana" }
  };
  const evDe = c => (Array.isArray(c.eventos) ? c.eventos : []).filter(e => e && e.fecha).slice().sort((a, b) => (a.fecha + (a.hora || "")).localeCompare(b.fecha + (b.hora || "")));
  const proximos = (c, desde, hasta) => evDe(c).filter(e => { const d = dias(desde, e.fecha); return d >= 0 && (hasta == null || d <= hasta); });
  const nombreEv = e => e.titulo || (TIPOS[e.tipo] || TIPOS.otro).t;

  S.ag = S.ag || { cid: "", mes: "", dia: "" };
  function estado(c) { if (S.ag.cid !== c.id) { S.ag = { cid: c.id, mes: hoy().slice(0, 7), dia: "" }; } return S.ag; }

  // el entreno diseñado ese día, en las mismas filas que Diseñar
  function resumenDia(c, f) {
    if (!(window.DMvisDis && DMvisDis.resumen)) return "";
    return sessionsOf(c.id).filter(s => s.fecha === f && s.estado !== "cancelada" && !s.cancelada).map(s => `<div class="ag-res"><b>${esc(s.plantilla || "Sesión")}</b>${DMvisDis.resumen(s)}</div>`).join("");
  }
  function calBody(c) {
    const E = estado(c); const [y, m] = E.mes.split("-").map(Number); const primero = new Date(y, m - 1, 1);
    const desfase = (primero.getDay() + 6) % 7; const nd = new Date(y, m, 0).getDate(); const t = hoy();
    const evs = evDe(c); const porDia = {}; evs.forEach(e => { (porDia[e.fecha] = porDia[e.fecha] || []).push(e); });
    const ses = {}; try { sessionsOf(c.id).forEach(s => { if (s.fecha) ses[s.fecha] = true; }); } catch (e) {}
    let celdas = ""; for (let i = 0; i < desfase; i++) celdas += `<span class="ag-v" aria-hidden="true"></span>`;
    for (let d = 1; d <= nd; d++) {
      const f = `${y}-${pad(m)}-${pad(d)}`; const L = porDia[f] || [];
      const cls = ["ag-d", f === t ? "hoy" : "", f === E.dia ? "sel" : "", f < t ? "pas" : "", L.length ? "ev" : "", ses[f] ? "se" : ""].filter(Boolean).join(" ");
      const lbl = `${d} de ${MESES[m - 1]}${L.length ? ": " + L.map(nombreEv).join(", ") : ""}${ses[f] ? " · sesión" : ""}`;
      celdas += `<button type="button" class="${cls}" data-act="ag-dia" data-f="${f}" aria-label="${esc(lbl)}" aria-pressed="${f === E.dia}"><span>${d}</span>${L.length ? `<i>${L.slice(0, 3).map(e => `<b style="--k:${(TIPOS[e.tipo] || TIPOS.otro).c}"></b>`).join("")}</i>` : ""}</button>`;
    }
    const fila = e => { const T = TIPOS[e.tipo] || TIPOS.otro; const n = dias(t, e.fecha);
      return `<button type="button" class="ag-ev ${n < 0 ? "pas" : ""}" data-act="ag-edit" data-id="${esc(e.id)}" style="--k:${T.c}"><span class="ag-ei" aria-hidden="true">${T.i}</span><span class="ag-et"><b>${esc(nombreEv(e))}</b><small>${esc(fechaCorta(e.fecha))}${e.hora ? " · " + esc(e.hora) : ""} · ${cuando(n)}${e.nota ? " · " + esc(corto ? corto(e.nota, 50) : e.nota) : ""}</small></span><span class="ag-go">›</span></button>`; };
    const delDia = E.dia ? evs.filter(e => e.fecha === E.dia) : [];
    const prox = proximos(c, t).slice(0, 5);
    const pasados = evs.filter(e => e.fecha < t).length;
    return `<div class="ag-cal">
      <div class="ag-mh"><button type="button" class="iconbtn" data-act="ag-mes" data-d="-1" aria-label="Mes anterior">‹</button><b>${MESES[m - 1]} ${y}</b>${E.mes !== t.slice(0, 7) ? `<button type="button" class="btn sm ghost" data-act="ag-mes" data-d="0">Hoy</button>` : ""}<span class="spacer"></span><button type="button" class="iconbtn" data-act="ag-mes" data-d="1" aria-label="Mes siguiente">›</button></div>
      <div class="ag-sem" aria-hidden="true">${["L", "M", "X", "J", "V", "S", "D"].map(x => `<span>${x}</span>`).join("")}</div>
      <div class="ag-grid">${celdas}</div>
      <div class="ag-ley" aria-hidden="true">${Object.values(TIPOS).map(T => `<span><b style="--k:${T.c}"></b>${T.t.split(" ")[0]}</span>`).join("")}<span><u></u>Sesión</span></div>
    </div>
    ${E.dia ? `<div class="ag-dia"><div class="ag-dh"><b>${esc(fmtLong ? fmtLong(E.dia) : fechaCorta(E.dia))}</b><span class="spacer"></span><button type="button" class="btn sm primary" data-act="ag-nuevo" data-f="${E.dia}">＋ Evento este día</button></div>${delDia.length ? delDia.map(fila).join("") : `<p class="small muted" style="margin:4px 0 0">Nada apuntado este día.</p>`}${resumenDia(c, E.dia)}</div>` : ""}
    <div class="ag-prox"><h3>Próximos</h3>${prox.length ? prox.map(fila).join("") : `<p class="small muted" style="margin:0">Sin eventos próximos: toca un día para apuntar uno.</p>`}${pasados ? `<p class="small muted" style="margin:8px 0 0">${pasados} evento${pasados === 1 ? "" : "s"} pasado${pasados === 1 ? "" : "s"}: los ves en el calendario.</p>` : ""}</div>`;
  }

  // registro del bloque
  if (typeof FCARDS !== "undefined") {
    FCARDS.agenda = { t: "Calendario", c: "#0EA5E9" };
    if (typeof ICO !== "undefined") ICO.agenda = '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>';
    if (typeof LAYOUT_DEF !== "undefined" && ![...LAYOUT_DEF.izq, ...LAYOUT_DEF.der].includes("agenda")) { const i = LAYOUT_DEF.der.indexOf("criterios"); LAYOUT_DEF.der.splice(i >= 0 ? i + 1 : LAYOUT_DEF.der.length, 0, "agenda"); }
  }
  const metaDe = c => { const p = proximos(c, hoy())[0]; return p ? `${esc(nombreEv(p))} · ${cuando(dias(hoy(), p.fecha))}` : ""; };
  if (typeof viewCliente === "function") viewCliente = (function (prev) {
    return function () {
      const h = prev(); const c = S.draft && S.draft.scope === "client" && S.draft.data; if (!c || c.tipo === "canjeo" || h.indexOf('data-card="agenda"') >= 0) return h;
      const card = fcard("agenda", metaDe(c), `<button type="button" class="btn sm" data-act="ag-nuevo">＋ Evento</button>`, calBody(c));
      const tpl = document.createElement("template"); tpl.innerHTML = h; const g = tpl.content.querySelector(".fgrid"); if (!g) return h + card;
      const l = layout(); const enIzq = l.izq.includes("agenda"); const col = g.querySelectorAll(".fcol")[enIzq ? 0 : 1] || g.querySelector(".fcol");
      const orden = enIzq ? l.izq : l.der; const i = orden.indexOf("agenda");
      let ref = null; for (const k of orden.slice(i + 1)) { ref = col.querySelector(`:scope > [data-card="${k}"]`); if (ref) break; }
      const tmp = document.createElement("template"); tmp.innerHTML = card; const node = tmp.content.firstElementChild;
      if (ref) ref.before(node); else col.appendChild(node);
      return tpl.innerHTML;
    };
  })(viewCliente);

  A["ag-mes"] = el => { const d = +el.dataset.d; if (!d) S.ag.mes = hoy().slice(0, 7); else { const [y, m] = S.ag.mes.split("-").map(Number); const x = new Date(y, m - 1 + d, 1); S.ag.mes = `${x.getFullYear()}-${pad(x.getMonth() + 1)}`; } S.ag.dia = ""; render(); };
  A["ag-dia"] = el => { const f = el.dataset.f;
    // día con una sesión hecha y sin eventos: abre directamente esa sesión
    const c = S.draft && S.draft.scope === "client" && S.draft.data; if (c && !evDe(c).some(e => e.fecha === f)) { const H = sessionsOf(c.id).filter(s => s.fecha === f && s.estado === "hecha"); if (H.length === 1) { go("sesion", { id: H[0].id, mode: "registrar" }); window.scrollTo(0, 0); return; } }
    S.ag.dia = S.ag.dia === f ? "" : f; render(); };

  /* ---------- hoja para crear o editar ---------- */
  function hoja(e) {
    const nuevo = !e.id; S.agEv = { ...e };
    modal(`<div class="ag-sh"><h2>${nuevo ? "Nuevo evento" : "Editar evento"}</h2>
      <div class="ag-tipos" role="group" aria-label="Tipo">${Object.entries(TIPOS).map(([k, T]) => `<button type="button" data-act="ag-tipo" data-v="${k}" aria-pressed="${S.agEv.tipo === k}" style="--k:${T.c}"><span aria-hidden="true">${T.i}</span>${T.t}</button>`).join("")}</div>
      <label class="f">Qué es<input id="ag-tit" type="text" maxlength="80" value="${esc(e.titulo || "")}" placeholder="${esc((TIPOS[S.agEv.tipo] || TIPOS.otro).ph)}"></label>
      <div class="ag-fh"><label class="f">Día<input id="ag-fec" type="date" value="${esc(e.fecha || hoy())}"></label><label class="f"><span>Hora <small class="muted">(opcional)</small></span><input id="ag-hor" type="time" value="${esc(e.hora || "")}"></label></div>
      <label class="f"><span>Nota <small class="muted">(opcional)</small></span><textarea id="ag-not" rows="2" maxlength="300" placeholder="p. ej. objetivo de tiempo, qué prueba le hacen…">${esc(e.nota || "")}</textarea></label>
      <div class="row ag-acts">${nuevo ? "" : `<button type="button" class="btn ghost danger" data-act="ag-del">Eliminar</button>`}<span class="spacer"></span><button type="button" class="btn" data-act="modal-close">Cancelar</button><button type="button" class="btn primary" data-act="ag-ok">Guardar</button></div></div>`);
    setTimeout(() => { const t = document.getElementById("ag-tit"); if (t && !matchMedia("(pointer:coarse)").matches) t.focus(); }, 50);
  }
  A["ag-nuevo"] = el => { if (!(S.draft && S.draft.scope === "client")) return; hoja({ tipo: "carrera", fecha: el.dataset.f || S.ag.dia || hoy() }); };
  A["ag-edit"] = el => { const c = S.draft && S.draft.data; if (!c) return; const e = (c.eventos || []).find(x => x.id === el.dataset.id); if (e) hoja(e); };
  A["ag-tipo"] = el => { S.agEv.tipo = el.dataset.v; document.querySelectorAll('.ag-tipos [data-act="ag-tipo"]').forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === S.agEv.tipo))); const t = document.getElementById("ag-tit"); if (t) t.placeholder = (TIPOS[S.agEv.tipo] || TIPOS.otro).ph; };
  A["ag-ok"] = () => {
    const d = S.draft; if (!d || d.scope !== "client") return; const c = d.data;
    const fecha = (document.getElementById("ag-fec") || {}).value; if (!fecha) { falla("#ag-fec", "Elige el día"); return; }
    const e = { ...S.agEv, fecha, hora: (document.getElementById("ag-hor") || {}).value || "", titulo: ((document.getElementById("ag-tit") || {}).value || "").trim(), nota: ((document.getElementById("ag-not") || {}).value || "").trim() };
    if (!e.tipo) e.tipo = "otro";
    const L = Array.isArray(c.eventos) ? c.eventos.slice() : [];
    if (e.id) { const i = L.findIndex(x => x.id === e.id); if (i >= 0) L[i] = e; else L.push(e); }
    else { e.id = (typeof rid === "function" ? rid() : "ev" + Date.now().toString(36)); e.creado = new Date().toISOString(); try { e.autor = (window.DM && DM.me && DM.me.nombre) || ""; } catch (x) {} L.push(e); }
    c.eventos = L; S.ag.mes = fecha.slice(0, 7); S.ag.dia = fecha; closeModal(); queueSave(); render(); toast("Evento guardado");
  };
  A["ag-del"] = () => {
    const d = S.draft; if (!d || d.scope !== "client") return; const c = d.data; const id = S.agEv && S.agEv.id; if (!id) return;
    const antes = (c.eventos || []).slice(); c.eventos = antes.filter(x => x.id !== id); closeModal(); queueSave(); render();
    toastUndo ? toastUndo("Evento eliminado", () => { const d2 = S.draft; if (d2 && d2.data && d2.data.id === c.id) { d2.data.eventos = antes; queueSave(); render(); } }) : toast("Evento eliminado");
  };

  /* ---------- avisos ---------- */
  if (typeof alertsFor === "function") alertsFor = (function (prev) {
    return function (c) {
      const out = prev(c);
      try { if (c.activo !== false && !(S.view === "cliente" && S.draft && S.draft.data && S.draft.data.id === c.id)) proximos(c, hoy(), 7).forEach(e => out.push({ nivel: "media", tipo: "evento", txt: `${(TIPOS[e.tipo] || TIPOS.otro).t.split(" ")[0]}: ${nombreEv(e)} · ${fechaCorta(e.fecha)} (${cuando(dias(hoy(), e.fecha))})` })); } catch (x) {}
      return out;
    };
  })(alertsFor);

  // en las sesiones: lo que cae cerca de la fecha de la sesión
  function enSesion() {
    const m = $("#main"); if (!m) return; m.querySelectorAll(":scope > .ag-ses").forEach(x => x.remove());
    if (S.view !== "sesion" || !S.draft || S.draft.scope !== "session") return;
    const s = S.draft.data; const c = S.clients && S.clients[s.clientId]; if (!c || !s.fecha) return;
    const L = evDe(c).filter(e => { const n = dias(s.fecha, e.fecha); return n >= -3 && n <= 14; }); if (!L.length) return;
    const rel = e => { const n = dias(s.fecha, e.fecha); if (s.fecha === hoy()) return cuando(n); return n === 0 ? "el día de esta sesión" : n === 1 ? "el día después de esta sesión" : n === -1 ? "el día antes de esta sesión" : n > 0 ? `${n} días después de esta sesión` : `${-n} días antes de esta sesión`; };
    const txt = e => `${nombreEv(e)} · ${fechaCorta(e.fecha)} · ${rel(e)}`;
    const box = document.createElement("section"); box.className = "info ag-ses"; box.setAttribute("aria-label", "Eventos cerca de esta sesión");
    box.dataset.res = L.length === 1 ? `${nombreEv(L[0])} (${fechaCorta(L[0].fecha)})` : `${L.length} eventos cerca`;
    box.innerHTML = `<div class="ag-sh2">${ic("calendar", 18)}<b>En su calendario</b></div>${L.map(e => { const T = TIPOS[e.tipo] || TIPOS.otro; return `<p style="--k:${T.c}"><span aria-hidden="true">${T.i}</span> ${esc(txt(e))}${e.nota ? `<small>${esc(e.nota)}</small>` : ""}</p>`; }).join("")}`;
    const head = m.querySelector(":scope > .head"); if (head) head.after(box); else m.prepend(box);
  }

  /* ---------- estilos ---------- */
  const st = document.createElement("style");
  st.textContent = `
  .ag-dep{margin:12px 0 16px}
  .ag-lab{display:block;font-size:13px;font-weight:700;color:var(--muted);margin:0 0 8px}
  .ag-lab small{font-weight:600}
  .ag-dep .pkc{display:flex;flex-wrap:wrap;gap:8px}
  .ag-dep .pkb{min-height:40px}
  .ag-dep .pkb[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:#fff}
  .ag-otro{border-style:dashed!important;color:var(--accent)!important}
  .ag-otrof{display:flex;gap:8px;margin-top:8px;max-width:360px}
  .ag-otrof[hidden]{display:none}
  .ag-otrof input{flex:1;min-width:0}
  .ag-cal{max-width:420px}
  .ag-mh{display:flex;align-items:center;gap:4px;margin:0 0 4px}
  .ag-mh b{font-size:15px;text-transform:capitalize}
  .ag-mh .iconbtn{width:40px;height:40px;font-size:20px;line-height:1}
  .ag-sem,.ag-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
  .ag-sem span{text-align:center;font-size:13px;font-weight:700;color:var(--muted);padding:4px 0}
  .ag-d{position:relative;aspect-ratio:1/1;min-height:36px;border:0;border-radius:12px;background:var(--surface-2);color:var(--ink);font:inherit;font-size:15px;font-weight:650;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:0;font-variant-numeric:tabular-nums}
  .ag-res{margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}
  .ag-res > b{display:block;font-size:15px;margin:0 0 8px}
  .ag-d.pas{color:var(--muted);background:transparent}
  .ag-d.hoy{box-shadow:inset 0 0 0 2px var(--accent);color:var(--accent);font-weight:800}
  .ag-d.sel{background:var(--accent);color:#fff}
  .ag-d.se::after{content:"";position:absolute;left:30%;right:30%;bottom:3px;height:2px;border-radius:3px;background:var(--muted);opacity:.6}
  .ag-d.sel.se::after{background:#fff}
  .ag-d i{display:flex;gap:4px;height:6px}
  .ag-d i b,.ag-ley b{width:6px;height:6px;border-radius:50%;background:var(--k);display:inline-block}
  .ag-d.sel i b{box-shadow:0 0 0 1.5px #fff}
  .ag-ley{display:flex;flex-wrap:wrap;gap:4px 12px;margin:8px 0 0;font-size:13px;color:var(--muted)}
  .ag-ley span{display:inline-flex;align-items:center;gap:4px}
  .ag-ley u{width:12px;height:2px;background:var(--muted);opacity:.6;display:inline-block;text-decoration:none}
  .ag-dia{margin:12px 0 0;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface-2)}
  .ag-dh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 4px}
  .ag-dh b::first-letter{text-transform:uppercase}
  .fcard[data-card="agenda"] .fh .btn{white-space:nowrap}
  .fcard[data-card="agenda"]:not(.pleg) .fmeta{display:none}
  .ag-prox{margin:12px 0 0}
  .ag-prox h3{font-size:15px;margin:0 0 4px}
  .ag-ev{display:flex;align-items:center;gap:8px;width:100%;min-height:52px;margin:4px 0 0;padding:8px 8px;border:1px solid var(--line);border-left:4px solid var(--k);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;text-align:left;cursor:pointer}
  .ag-ev.pas{opacity:.65}
  .ag-ei{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--k) 14%,var(--surface));color:var(--k);font-size:15px}
  .ag-et{flex:1;min-width:0;display:flex;flex-direction:column}
  .ag-et b{font-size:15px;overflow-wrap:anywhere}
  .ag-et small{color:var(--muted);font-size:13px}
  .ag-go{color:var(--muted);font-size:20px}
  .ag-sh h2{margin:0 0 12px}
  .ag-tipos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0 0 12px}
  .ag-tipos button{display:flex;align-items:center;gap:8px;min-height:48px;padding:8px 8px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:650;text-align:left;cursor:pointer}
  .ag-tipos button[aria-pressed="true"]{border-color:var(--k);background:color-mix(in srgb,var(--k) 12%,var(--surface))}
  .ag-fh{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:8px}
  .ag-sh .f{display:flex;flex-direction:column;gap:4px;margin:0 0 8px}
  .ag-acts{margin-top:4px;gap:8px}
  .ag-ses{border-left:5px solid #0EA5E9}
  .ag-sh2{display:flex;align-items:center;gap:8px;margin:0 0 4px}
  .ag-sh2 .bki{color:#0EA5E9}
  .ag-ses p{margin:4px 0 0;font-weight:650}
  .ag-ses p small{display:block;font-weight:500;color:var(--muted)}
  @media (max-width:420px){.ag-tipos button{font-size:13px}.ag-fh{grid-template-columns:1fr}}`;
  document.head.appendChild(st);

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { enSesion(); } catch (e) { console.error(e); } return r; }; })(render);
  window.DMagenda = { deportesDe, evDe, proximos };
})();
