/* ============================================================
   DE MOVEMENT book · nueva.js
   Botón «Diseñar» de la ficha (antes «+ Desde plantilla»): hoja sencilla en un toque.
   - Fecha en fichas: Hoy, los 3 siguientes días L–V y «Otro día» (punto = ya tiene sesión ese día).
   - Botón grande «Seguir donde lo dejó» (copia el diseño de su última sesión, sin el registro).
   - «Otra forma de empezar» plegado: otra sesión suya, plantilla limpia (sugeridas primero) o copiar de otro cliente.
   - «Diseñar» rellena los campos que usa createSession (ns-fecha, ns-tpl, ns-base, ns-other) y abre Diseñar.
   Estado en S.nd (no se guarda). Se carga tras etiquetas.js y antes de arrastre.js. Quitarlo de index.html lo revierte.
   ============================================================ */
(function () {
  if (typeof S === "undefined" || typeof A === "undefined" || typeof openNewSession !== "function") return;

  const ok = x => x && x.estado !== "cancelada" && (x.bloques || []).length && (x.fecha || "") <= today();
  const titulo = x => (typeof sesTitle === "function" ? sesTitle(x) : (x.plantilla || "Sesión"));
  const corto = n => { const p = String(n || "").trim().split(/\s+/); return p.slice(0, 2).join(" ").toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase()); };
  const coarse = () => matchMedia("(pointer:coarse)").matches;
  const diaSem = f => new Date(f + "T12:00:00").getDay();

  function datos(c) {
    const own = sessionsOf(c.id).filter(ok).sort(byFechaDesc).slice(0, 5);
    const otras = Object.values(S.sessions).filter(x => ok(x) && x.clientId !== c.id && S.clients[x.clientId]).sort(byFechaDesc).slice(0, 7);
    const L = typeof tplList === "function" ? tplList() : Object.values(S.templates || {});
    const sug = typeof suggestedTipo === "function" ? suggestedTipo(c) : "";
    const tpls = [...L.filter(t => t.tipo === sug), ...L.filter(t => t.tipo !== sug)];
    const ocup = new Set(sessionsOf(c.id).filter(x => x.estado !== "cancelada").map(x => x.fecha));
    return { own, otras, tpls, sug, ocup };
  }
  const nrm = x => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const TIPOS = { cond: "Condición", lesion: "Lesión", animo: "Ánimo" };
  const ANIMO = ["Cansado/a", "Con dolor", "Con estrés", "Poca energía", "Con energía", "Desmotivado/a", "Ansioso/a"];
  const LESION = ["Hombro", "Rodilla", "LCA", "Lumbar", "Cervical", "Cadera", "Tobillo", "Codo"];
  const modelos = () => Object.values(S.sessions).filter(x => (x.modelo || []).length && (x.bloques || []).length && x.estado !== "cancelada" && S.clients[x.clientId]).sort(byFechaDesc);
  const casa = (m, c) => (c.condiciones || []).some(k => { const a = nrm(k), b = nrm(m.valor); return a && b && (a === b || a.includes(b) || b.includes(a)); });
  const mchip = m => `<span class="nd-mc ${m.tipo === "animo" ? "an" : ""}">${esc(m.valor)}</span>`;
  function ultimaDe(id) { return sessionsOf(id).filter(ok).sort(byFechaDesc); }
  function listaClientes(q) {
    const c0 = S.clientId; const Q = nrm(q);
    const L = Object.values(S.clients).filter(x => x.id !== c0 && x.activo !== false && (!Q || nrm(x.nombre).includes(Q)))
      .map(x => ({ x, ss: ultimaDe(x.id) })).filter(o => o.ss.length).sort((a, b) => (b.ss[0].fecha || "").localeCompare(a.ss[0].fecha || "")).slice(0, 6);
    if (!L.length) return `<p class="nd-vacio">${Q ? "Ningún cliente con sesiones se llama así." : "No hay otros clientes con sesiones."}</p>`;
    return L.map(o => `<button type="button" class="nd-row" data-act="nd-cli" data-id="${esc(o.x.id)}"><b>${esc(o.x.nombre)}</b><small>Última: ${esc(fmt(o.ss[0].fecha))} · ${o.ss.length} ${o.ss.length === 1 ? "sesión" : "sesiones"}</small></button>`).join("");
  }
  function dias() { const out = [today()]; let d = today(); while (out.length < 4) { d = addDays(d, 1); const w = diaSem(d); if (w >= 1 && w <= 5) out.push(d); } return out; }
  function etiqDia(f) { const t = today(); if (f === t) return "Hoy"; if (f === addDays(t, 1)) return "Mañana"; const d = new Date(f + "T12:00:00"); return d.toLocaleDateString("es-ES", { weekday: "short" }).replace(".", "") + " " + d.getDate(); }

  /* ---------- estilos ---------- */
  const st = document.createElement("style"); st.id = "nd-css";
  st.textContent = `
  .nd h2{margin:0 0 4px}
  .nd .nd-sub{font-size:13px;color:var(--muted);margin:0 0 12px}
  .nd-lab{font-size:13px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.03em;margin:12px 0 6px}
  .nd-dias{display:flex;flex-wrap:wrap;gap:6px}
  .nd-dias button{position:relative;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:6px 14px;font:inherit;font-size:15px;font-weight:600;cursor:pointer;min-height:40px}
  .nd-dias button[aria-pressed="true"]{background:var(--ss-d,#4341EC);border-color:var(--ss-d,#4341EC);color:var(--ss-dn,#fff)}
  .nd-dias button.oc::after{content:"";position:absolute;top:4px;right:6px;width:7px;height:7px;border-radius:50%;background:var(--warn,#B45309)}
  .nd-oc{font-size:13px;color:color-mix(in srgb,var(--warn,#B45309) 85%,var(--ink));margin:6px 0 0}
  .nd-otro{margin-top:8px}
  .nd-main{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;align-items:center;width:100%;text-align:left;border:2px solid var(--line);background:var(--surface);color:inherit;border-radius:16px;padding:14px 16px;font:inherit;cursor:pointer;margin-top:4px}
  .nd-main[aria-pressed="true"]{border-color:var(--ss-d,#4341EC);background:color-mix(in srgb,var(--ss-d,#4341EC) 7%,var(--surface))}
  .nd-main .nd-ck{grid-row:span 2;width:22px;height:22px;border-radius:50%;border:2px solid var(--line-2,var(--muted));display:grid;place-items:center}
  .nd-main[aria-pressed="true"] .nd-ck{border-color:var(--ss-d,#4341EC);background:var(--ss-d,#4341EC);box-shadow:inset 0 0 0 4px var(--surface)}
  .nd-main b{font-size:17px}
  .nd-main small{font-size:13px;color:var(--muted);line-height:1.4}
  .nd-main .nd-det{font-size:15px;font-weight:600;color:var(--ink)}
  .nd-mas{margin-top:12px;border:0;background:transparent;color:var(--accent);font:inherit;font-size:15px;font-weight:600;cursor:pointer;padding:6px 0;min-height:40px;display:inline-flex;align-items:center;gap:6px}
  .nd-mas svg{transition:transform .15s}.nd-mas[aria-expanded="true"] svg{transform:rotate(90deg)}
  .nd-ops{display:grid;gap:8px;margin-top:4px}
  .nd-op{border:1px solid var(--line);border-radius:14px;padding:10px 12px;background:var(--surface)}
  .nd-op[data-on="1"]{border-color:var(--ss-d,#4341EC);box-shadow:0 0 0 1px var(--ss-d,#4341EC)}
  .nd-op > button{display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;padding:2px 0;min-height:36px}
  .nd-op > button .nd-ck{width:18px;height:18px;border-radius:50%;border:2px solid var(--line-2,var(--muted));flex:none}
  .nd-op[data-on="1"] > button .nd-ck{border-color:var(--ss-d,#4341EC);background:var(--ss-d,#4341EC);box-shadow:inset 0 0 0 3px var(--surface)}
  .nd-op > button b{font-size:15px}.nd-op > button small{display:block;font-size:13px;color:var(--muted)}
  .nd-op select{width:100%;margin-top:8px}
  .nd-pie{display:flex;gap:10px;margin-top:16px;position:sticky;bottom:-18px;background:var(--surface);padding:10px 0 4px}
  .nd-pie .btn{flex:1;min-height:48px}
  .nd-pie .btn.primary{flex:2;background:var(--ss-d,#4341EC)!important;border-color:var(--ss-d,#4341EC)!important;color:var(--ss-dn,#fff)!important}
  .nd-cq{width:100%;margin-top:8px;font:inherit;font-size:16px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);min-height:44px;box-sizing:border-box}
  .nd-lst{display:grid;gap:4px;margin-top:8px}
  .nd-row{display:flex;align-items:center;gap:10px;width:100%;text-align:left;border:1px solid var(--line);background:var(--surface);color:inherit;border-radius:10px;padding:8px 10px;font:inherit;cursor:pointer;min-height:44px}
  .nd-row > span:last-child,.nd-row:not(.nd-s){display:flex;flex-direction:column;align-items:flex-start}
  .nd-row:not(.nd-s){gap:1px}
  .nd-row b{font-size:15px}.nd-row small{font-size:13px;color:var(--muted)}
  .nd-row .nd-ck{width:18px;height:18px;border-radius:50%;border:2px solid var(--line-2,var(--muted));flex:none}
  .nd-row[aria-pressed="true"]{border-color:var(--ss-d,#4341EC);background:color-mix(in srgb,var(--ss-d,#4341EC) 7%,var(--surface))}
  .nd-row[aria-pressed="true"] .nd-ck{border-color:var(--ss-d,#4341EC);background:var(--ss-d,#4341EC);box-shadow:inset 0 0 0 3px var(--surface)}
  .nd-clh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px}.nd-clh b{font-size:15px}
  .nd-vacio{font-size:13px;color:var(--muted);margin:6px 2px}
  .nd-fs{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
  .nd-f{border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:4px 12px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;min-height:32px}
  .nd-f[aria-pressed="true"]{background:var(--ink);border-color:var(--ink);color:var(--surface)}
  .nd-mcs{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
  .nd-mc{font-size:12px;font-weight:700;padding:1px 7px;border-radius:6px;border:1px solid color-mix(in srgb,var(--warn,#B45309) 45%,transparent);background:color-mix(in srgb,var(--warn,#B45309) 10%,var(--surface));color:color-mix(in srgb,var(--warn,#B45309) 80%,var(--ink))}
  .nd-mc.an{border-radius:999px;border-color:color-mix(in srgb,#2563EB 40%,transparent);background:color-mix(in srgb,#2563EB 9%,var(--surface));color:color-mix(in srgb,#2563EB 75%,var(--ink))}
  @media (max-width:1024px),(pointer:coarse){.nd-dias button,.nd-mas,.nd-op > button,.nd-f{min-height:44px}}`;
  document.head.appendChild(st);

  const FL = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>`;
  const PEN = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>`;

  /* ---------- hoja ---------- */
  function hoja() {
    const c = S.clients[S.clientId]; if (!c) return; const D = datos(c); const n = S.nd;
    if (!D.tpls.length && !D.own.length && !D.otras.length) { toast("No hay plantillas. Crea una en Plantillas."); return; }
    const ult = D.own[0];
    const DS = dias(); const enLista = DS.includes(n.fecha);
    const diasH = DS.map(f => `<button type="button" data-act="nd-dia" data-v="${f}" aria-pressed="${n.fecha === f && !n.otroDia}" class="${D.ocup.has(f) ? "oc" : ""}"${D.ocup.has(f) ? ` aria-label="${esc(etiqDia(f))}, ya tiene sesión"` : ""}>${esc(etiqDia(f))}</button>`).join("")
      + `<button type="button" data-act="nd-dia" data-v="otro" aria-pressed="${!!n.otroDia || !enLista}">Otro día</button>`;
    const ocupado = D.ocup.has(n.fecha) ? `<p class="nd-oc">Ese día ya tiene una sesión de ${esc(corto(c.nombre))}. Puedes crear otra igualmente.</p>` : "";
    const principal = ult
      ? `<button type="button" class="nd-main" data-act="nd-modo" data-v="ult" aria-pressed="${n.modo === "ult"}"><span class="nd-ck" aria-hidden="true"></span><b>Seguir donde lo dejó</b><span class="nd-det">${esc(fmtLong(ult.fecha))} · ${esc(titulo(ult))}</span><span></span><small>Copia el diseño de su última sesión para progresar. Sin lo registrado.</small></button>`
      : `<button type="button" class="nd-main" data-act="nd-modo" data-v="tpl" aria-pressed="${n.modo === "tpl"}"><span class="nd-ck" aria-hidden="true"></span><b>Empezar con plantilla</b><span class="nd-det">${esc((S.templates[n.tpl] || {}).nombre || "")}</span><span></span><small>Aún no tiene sesiones: se crea desde la plantilla limpia.</small></button>`;
    const op = (v, t, sub, extra) => `<div class="nd-op" data-on="${n.modo === v ? 1 : 0}"><button type="button" data-act="nd-modo" data-v="${v}" aria-pressed="${n.modo === v}"><span class="nd-ck" aria-hidden="true"></span><span><b>${t}</b><small>${sub}</small></span></button>${n.modo === v ? extra : ""}</div>`;
    const sel = (id, opts, val, lab) => `<select id="${id}-v" data-nd="${id}" aria-label="${lab}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${v === val ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
    const ops = [];
    if (D.own.length > 1) ops.push(op("suya", "Otra sesión suya", "Elige cuál copiar", sel("nd-suya", D.own.slice(1).map(x => [x.id, `${fmtLong(x.fecha)} · ${titulo(x)}${x.estado === "hecha" ? "" : " (sin registrar)"}`]), n.suya, "Sesión suya")));
    if (ult) ops.push(op("tpl", "Plantilla limpia", "Desde cero, con la plantilla", sel("nd-tpl", D.tpls.map(t => [t.id, (t.tipo === D.sug ? "★ " : "") + t.nombre]), n.tpl, "Plantilla")));
    const MS = modelos();
    if (MS.length) {
      const para = MS.filter(x => x.modelo.some(m => casa(m, c)));
      const vals = [...new Map(MS.flatMap(x => x.modelo).map(m => [nrm(m.valor), m])).values()].sort((a, b) => (a.tipo === "animo") - (b.tipo === "animo") || a.valor.localeCompare(b.valor));
      const f = n.mf || (para.length ? "@para" : "@todas");
      const vis = f === "@para" ? para : f === "@todas" ? MS : MS.filter(x => x.modelo.some(m => nrm(m.valor) === f));
      const chipF = (v, t) => `<button type="button" class="nd-f" data-act="nd-mf" data-v="${esc(v)}" aria-pressed="${f === v}">${esc(t)}</button>`;
      const extra = `<div class="nd-fs" role="group" aria-label="Filtrar modelos">${para.length ? chipF("@para", "Para " + corto(c.nombre)) : ""}${chipF("@todas", "Todas")}${vals.map(m => chipF(nrm(m.valor), m.valor)).join("")}</div>
        <div class="nd-lst">${vis.slice(0, 8).map(x => `<button type="button" class="nd-row nd-s" data-act="nd-mod" data-id="${esc(x.id)}" aria-pressed="${n.mod === x.id}"><span class="nd-ck" aria-hidden="true"></span><span><b>${esc(titulo(x))}</b><small>${x.clientId === c.id ? "Suya" : esc(corto((S.clients[x.clientId] || {}).nombre))} · ${esc(fmt(x.fecha))}</small><span class="nd-mcs">${x.modelo.map(mchip).join("")}</span></span></button>`).join("") || `<p class="nd-vacio">No hay modelos con ese filtro.</p>`}</div>`;
      ops.unshift(op("modelo", "Sesión modelo", "Marcadas para una condición, lesión o estado de ánimo", extra));
    }
    if (D.otras.length) {
      const cl = n.cli && S.clients[n.cli];
      const extra = cl ? `<div class="nd-clh"><b>${esc(cl.nombre)}</b><button type="button" class="cx-lnk" data-act="nd-cli-x">Cambiar cliente</button></div>
          <div class="nd-lst">${ultimaDe(cl.id).slice(0, 6).map(x => `<button type="button" class="nd-row nd-s" data-act="nd-ses" data-id="${esc(x.id)}" aria-pressed="${n.otro === x.id}"><span class="nd-ck" aria-hidden="true"></span><span><b>${esc(fmtLong(x.fecha))}</b><small>${esc(titulo(x))}${x.estado === "hecha" ? "" : " · sin registrar"}</small>${(x.modelo || []).length ? `<span class="nd-mcs">${x.modelo.map(mchip).join("")}</span>` : ""}</span></button>`).join("")}</div>`
        : `<input type="search" id="nd-cq" class="nd-cq" placeholder="Buscar cliente…" aria-label="Buscar cliente" autocomplete="off" value="${esc(n.cq || "")}"><div class="nd-lst" id="nd-cl">${listaClientes(n.cq)}</div>`;
      ops.push(op("otro", "Copiar de otro cliente", "Busca al cliente y elige una de sus sesiones. Las cargas en kg no se copian", extra));
    }
    const tplMain = !ult && n.modo === "tpl" && D.tpls.length ? `<div class="nd-op" style="border:0;padding:0 2px">${sel("nd-tpl", D.tpls.map(t => [t.id, (t.tipo === D.sug ? "★ " : "") + t.nombre]), n.tpl, "Plantilla")}<p class="nd-sub" style="margin:6px 0 0">★ = sugeridas para su perfil y fase</p></div>` : "";
    const md0 = document.querySelector("#modal .modal"); const top0 = md0 && md0.querySelector(".nd") ? md0.scrollTop : 0;
    const alerta = typeof zonaAlertHtml === "function" ? (zonaAlertHtml(c, null) || "") : "";
    modal(`<div class="nd"><h2>Diseñar · ${esc(corto(c.nombre))}</h2><p class="nd-sub">Elige el día y desde dónde empiezas.</p>${alerta}
      <div class="nd-lab">¿Cuándo?</div><div class="nd-dias" role="group" aria-label="Día">${diasH}</div>
      ${n.otroDia || !enLista ? `<label class="f nd-otro">Fecha<input type="date" id="nd-fecha" value="${esc(n.fecha)}"></label>` : ""}${ocupado}
      <div class="nd-lab">¿Desde dónde?</div>${principal}${tplMain}
      ${ops.length ? `<button type="button" class="nd-mas" data-act="nd-mas" aria-expanded="${!!n.mas}">${FL}Otra forma de empezar</button>${n.mas ? `<div class="nd-ops">${ops.join("")}</div>` : ""}` : ""}
      <div class="nd-pie"><button class="btn" data-act="modal-close">Cancelar</button><button class="btn primary" data-act="nd-go">${PEN}Diseñar</button></div></div>`);
    const md1 = document.querySelector("#modal .modal"); if (md1 && top0) md1.scrollTop = top0;
    const foco = n.foco; n.foco = null;
    setTimeout(() => { const a = document.activeElement; if ((coarse() || !n.otroDia) && a && a.matches && a.matches("#modal input, #modal select")) a.blur();
      if (foco && !coarse()) { const e = document.getElementById(foco); if (e) e.focus({ preventScroll: true }); }
      if (foco) { const e = document.getElementById(foco); if (e && md1) { const r = e.getBoundingClientRect(), rm = md1.getBoundingClientRect(); if (r.bottom > rm.bottom - 80) md1.scrollTop += r.bottom - rm.bottom + 120; } } }, 0);
  }

  openNewSession = function () {
    const c = S.clients[S.clientId]; if (!c) return; const D = datos(c); const ult = D.own[0];
    const tpl0 = (ult && S.templates[ult.plantillaId] && ult.plantillaId) || (D.tpls[0] || {}).id || "";
    S.nd = { fecha: today(), otroDia: false, modo: ult ? "ult" : "tpl", mas: false, tpl: tpl0, suya: (D.own[1] || {}).id || "", otro: "", cli: "", cq: "", mod: "", mf: "" };
    hoja();
  };
  A["nd-dia"] = el => { const v = el.dataset.v; if (v === "otro") { S.nd.otroDia = true; } else { S.nd.fecha = v; S.nd.otroDia = false; } hoja(); if (v === "otro") setTimeout(() => { const i = document.getElementById("nd-fecha"); if (i) i.focus(); }, 30); };
  A["nd-modo"] = el => { S.nd.modo = el.dataset.v; if (el.dataset.v === "otro" && !S.nd.cli) S.nd.foco = "nd-cq"; hoja(); };
  A["nd-cli"] = el => { S.nd.cli = el.dataset.id; S.nd.otro = (ultimaDe(el.dataset.id)[0] || {}).id || ""; hoja(); };
  A["nd-cli-x"] = () => { S.nd.cli = ""; S.nd.otro = ""; S.nd.foco = "nd-cq"; hoja(); };
  A["nd-ses"] = el => { S.nd.otro = el.dataset.id; hoja(); };
  A["nd-mod"] = el => { S.nd.mod = el.dataset.id; hoja(); };
  A["nd-mf"] = el => { S.nd.mf = el.dataset.v; hoja(); };
  document.addEventListener("input", ev => { const t = ev.target; if (!t || t.id !== "nd-cq" || !S.nd) return; S.nd.cq = t.value; const l = document.getElementById("nd-cl"); if (l) l.innerHTML = listaClientes(t.value); });
  document.addEventListener("keydown", ev => { if (ev.key !== "Enter" || !ev.target || ev.target.id !== "nd-cq") return; ev.preventDefault(); const b = document.querySelector("#nd-cl [data-act=nd-cli]"); if (b) b.click(); });
  A["nd-mas"] = () => { S.nd.mas = !S.nd.mas; hoja(); };
  document.addEventListener("change", ev => {
    const t = ev.target; if (!t || !S.nd) return;
    if (t.id === "nd-fecha" && t.value) { S.nd.fecha = t.value; hoja(); }
    else if (t.dataset && t.dataset.nd) { const k = t.dataset.nd.replace("nd-", ""); S.nd[k] = t.value; }
  });

  A["nd-go"] = () => {
    const c = S.clients[S.clientId]; const n = S.nd; if (!c || !n) return; const D = datos(c);
    const i = document.getElementById("nd-fecha"); if (i && i.value) n.fecha = i.value;
    let base = "tpl", tplId = n.tpl, otro = "";
    if (n.modo === "ult" && D.own[0]) base = D.own[0].id;
    else if (n.modo === "suya" && S.sessions[n.suya]) base = n.suya;
    else if (n.modo === "otro") { if (!S.sessions[n.otro]) { toast("Busca un cliente y elige una de sus sesiones"); return; } base = "other"; otro = n.otro; }
    else if (n.modo === "modelo") { const src = S.sessions[n.mod]; if (!src) { toast("Elige una sesión modelo"); return; } if (src.clientId === c.id) base = src.id; else { base = "other"; otro = src.id; } }
    if (base !== "tpl") { const src = S.sessions[base === "other" ? otro : base]; tplId = (src && S.templates[src.plantillaId]) ? src.plantillaId : (tplId || (D.tpls[0] || {}).id); }
    if (!S.templates[tplId]) tplId = (D.tpls[0] || {}).id;
    if (!tplId) { toast("No hay plantillas. Crea una en Plantillas."); return; }
    const m = document.querySelector("#modal .modal"); if (!m) return;
    const f = document.createElement("div"); f.hidden = true;
    f.innerHTML = `<input id="ns-fecha" value="${esc(n.fecha || today())}"><select id="ns-tpl"><option value="${esc(tplId)}" selected></option></select>
      <input type="radio" name="ns-base" value="${esc(base)}" checked><select id="ns-other"><option value="${esc(otro)}" selected></option></select>`;
    m.querySelectorAll("#ns-fecha,#ns-tpl,#ns-other,[name=ns-base]").forEach(x => x.remove());
    m.appendChild(f); S.nd = null;
    A["create-session"]();
  };

  /* ---------- marcar una sesión como modelo ---------- */
  const sesAct = () => (S.draft && S.draft.scope === "session" && S.draft.data) || null;
  const ST = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>`;
  const TPL = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M10 10v10"/></svg>`;
  const st2 = document.createElement("style"); st2.id = "md-css";
  st2.textContent = `
  .md-op{display:grid;gap:8px;margin:12px 0 4px}
  .md-op button{display:flex;gap:12px;align-items:flex-start;width:100%;text-align:left;border:1px solid var(--line);background:var(--surface);color:inherit;border-radius:14px;padding:12px 14px;font:inherit;cursor:pointer;min-height:56px}
  .md-op button > svg{flex:none;margin-top:2px;color:var(--accent)}
  .md-op b{display:block;font-size:15px}.md-op small{display:block;font-size:13px;color:var(--muted);line-height:1.4}
  .md-op .nd-mcs{margin-top:6px}
  .md-tabs{display:flex;gap:4px;padding:3px;border:1px solid var(--line);border-radius:12px;margin:10px 0}
  .md-tabs button{flex:1;border:0;background:transparent;color:var(--ink);border-radius:9px;padding:6px 4px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;min-height:36px}
  .md-tabs button[aria-pressed="true"]{background:var(--ink);color:var(--surface)}
  .md-sug{display:flex;flex-wrap:wrap;gap:6px}
  .md-sug button{border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:4px 12px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;min-height:34px}
  .md-sug button[aria-pressed="true"]{background:var(--ss-d,#4341EC);border-color:var(--ss-d,#4341EC);color:var(--ss-dn,#fff)}
  .md-add{display:flex;gap:6px;margin-top:10px}.md-add input{flex:1;min-width:0;font:inherit;font-size:16px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);min-height:44px;box-sizing:border-box}
  .md-sel{margin-top:12px;padding-top:10px;border-top:1px solid var(--line)}
  .md-sel .nd-mc{display:inline-flex;align-items:center;gap:2px;font-size:13px;padding:0 0 0 8px}
  .md-sel .nd-mc button{border:0;background:none;color:inherit;font:inherit;font-size:15px;cursor:pointer;width:28px;height:28px;padding:0}
  .md-pie{display:flex;gap:10px;margin-top:14px}.md-pie .btn{flex:1;min-height:46px}
  @media (max-width:1024px),(pointer:coarse){.md-tabs button,.md-sug button{min-height:44px}.md-sel .nd-mc button{width:44px;height:44px}}`;
  document.head.appendChild(st2);

  const origTpl = A["save-as-template"];
  A["save-as-template"] = () => {
    const x = sesAct(); if (!x || !origTpl) return origTpl && origTpl();
    const M = x.modelo || [];
    modal(`<h2>Reutilizar esta sesión</h2><div class="md-op">
      <button type="button" data-act="md-open">${ST}<span><b>${M.length ? "Sesión modelo · cambiar" : "Marcar como sesión modelo"}</b><small>Para una condición, lesión o estado de ánimo. Aparecerá en «Diseñar» con los clientes que estén igual.</small>${M.length ? `<span class="nd-mcs">${M.map(mchip).join("")}</span>` : ""}</span></button>
      <button type="button" data-act="md-tpl">${TPL}<span><b>Guardar como plantilla</b><small>Crea una plantilla nueva en Plantillas.</small></span></button>
      </div><div class="row"><span class="spacer"></span><button type="button" class="btn" data-act="modal-close">Cancelar</button></div>`);
  };
  A["md-tpl"] = () => { closeModal(); setTimeout(origTpl, 30); };

  function sugerencias(tipo, c) {
    if (tipo === "animo") return ANIMO;
    const mias = (c && c.condiciones) || [];
    const todas = {}; Object.values(S.clients).forEach(k => (k.condiciones || []).forEach(v => { const t = String(v).trim(); if (t) todas[t] = (todas[t] || 0) + 1; }));
    const top = Object.entries(todas).sort((a, b) => b[1] - a[1]).map(e => e[0]);
    const base = tipo === "lesion" ? [...mias, ...LESION] : [...mias, ...top];
    const vistos = new Set(); return base.filter(v => { const k = nrm(v); if (!k || vistos.has(k)) return false; vistos.add(k); return true; }).slice(0, 12);
  }
  function hojaMd() {
    const x = sesAct(); if (!x) return; const c = S.clients[x.clientId]; const m = S.md;
    const on = v => m.sel.some(k => k.tipo === m.tipo && nrm(k.valor) === nrm(v));
    modal(`<h2>Sesión modelo</h2><p class="nd-sub" style="font-size:13px;color:var(--muted);margin:0">¿Para quién sirve esta sesión? Marca una o varias. Saldrá en «Diseñar» › «Otra forma de empezar».</p>
      <div class="md-tabs" role="group" aria-label="Tipo">${Object.entries(TIPOS).map(([k, t]) => `<button type="button" data-act="md-tipo" data-v="${k}" aria-pressed="${m.tipo === k}">${t}</button>`).join("")}</div>
      <div class="md-sug">${sugerencias(m.tipo, c).map(v => `<button type="button" data-act="md-tog" data-v="${esc(v)}" aria-pressed="${on(v)}">${esc(v)}</button>`).join("")}</div>
      <div class="md-add"><input type="text" id="md-q" placeholder="${m.tipo === "animo" ? "Otro estado de ánimo…" : m.tipo === "lesion" ? "Otra lesión…" : "Otra condición…"}" aria-label="Añadir otro"><button type="button" class="btn" data-act="md-add">Añadir</button></div>
      <div class="md-sel"><div class="nd-lab" style="margin:0 0 6px">Marcada para</div>${m.sel.length ? `<div class="nd-mcs">${m.sel.map((k, i) => `<span class="nd-mc ${k.tipo === "animo" ? "an" : ""}">${esc(k.valor)}<button type="button" data-act="md-quita" data-i="${i}" aria-label="Quitar ${esc(k.valor)}">×</button></span>`).join("")}</div>` : `<p class="nd-vacio">Nada todavía. ${x.modelo && x.modelo.length ? "Al guardar dejará de ser modelo." : ""}</p>`}</div>
      <div class="md-pie"><button type="button" class="btn" data-act="modal-close">Cancelar</button><button type="button" class="btn primary" data-act="md-save">Guardar</button></div>`);
    setTimeout(() => { const a = document.activeElement; if (a && a.id === "md-q") a.blur(); }, 0);
  }
  A["md-open"] = () => { const x = sesAct(); if (!x) return; S.md = { tipo: "cond", sel: (x.modelo || []).map(k => ({ ...k })) }; closeModal(); setTimeout(hojaMd, 30); };
  A["md-tipo"] = el => { S.md.tipo = el.dataset.v; hojaMd(); };
  A["md-tog"] = el => { const v = el.dataset.v, m = S.md; const i = m.sel.findIndex(k => k.tipo === m.tipo && nrm(k.valor) === nrm(v)); if (i >= 0) m.sel.splice(i, 1); else m.sel.push({ tipo: m.tipo, valor: v }); hojaMd(); };
  A["md-quita"] = el => { S.md.sel.splice(+el.dataset.i, 1); hojaMd(); };
  A["md-add"] = () => { const i = document.getElementById("md-q"); const v = i && i.value.trim(); if (!v) { if (i) i.focus(); return; } const m = S.md; if (!m.sel.some(k => k.tipo === m.tipo && nrm(k.valor) === nrm(v))) m.sel.push({ tipo: m.tipo, valor: v }); hojaMd(); };
  document.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target && ev.target.id === "md-q") { ev.preventDefault(); A["md-add"](); } });
  A["md-save"] = () => {
    const x = sesAct(); if (!x || !S.md) return; const sel = S.md.sel; const habia = (x.modelo || []).length;
    if (sel.length) { x.modelo = sel; x.modeloPor = (window.dmYo && dmYo()) || ""; x.modeloFecha = new Date().toISOString(); }
    else { delete x.modelo; delete x.modeloPor; delete x.modeloFecha; }
    if (S.sessions[x.id] && S.sessions[x.id] !== x) Object.assign(S.sessions[x.id], { modelo: x.modelo, modeloPor: x.modeloPor, modeloFecha: x.modeloFecha });
    S.md = null; closeModal(); queueSave(); render();
    toast(sel.length ? "Sesión modelo para: " + sel.map(k => k.valor).join(", ") : habia ? "Ya no es sesión modelo" : "Sin cambios");
  };
  if (A["ss-mas"]) {
    const prevMas = A["ss-mas"];
    A["ss-mas"] = () => { prevMas(); const x = sesAct(); const mn = document.querySelector("#modal .ss-menu"); if (!x || !mn || mn.querySelector('[data-act="md-open"]')) return;
      const M = x.modelo || []; const anu = mn.querySelector('[data-act="ss-m-anu"]');
      const h = `<button type="button" data-act="md-open"><span class="i">${ST}</span><span>${M.length ? "Sesión modelo" : "Marcar como sesión modelo"}<small>${M.length ? esc(M.map(k => k.valor).join(", ")) : "Para una condición, lesión o estado de ánimo"}</small></span></button>`;
      if (anu) anu.insertAdjacentHTML("beforebegin", h); else mn.insertAdjacentHTML("beforeend", h); };
  }

  /* chip «Modelo» en la cabecera de la sesión */
  const rPrev = render;
  render = function (...a) { const r = rPrev.apply(this, a); try {
    const x = sesAct(); const meta = document.querySelector("#main .vd-meta") || document.querySelector("#ss-bar .ss-in, #ss-bar");
    document.querySelectorAll(".md-badge").forEach(e => e.remove());
    if (x && (x.modelo || []).length && meta && S.view === "sesion") meta.insertAdjacentHTML("beforeend", `<button type="button" class="md-badge" data-act="md-open" title="Sesión modelo: toca para cambiar">${ST}Modelo · ${esc(x.modelo.map(k => k.valor).join(", "))}</button>`);
  } catch (e) {} return r; };
  st2.textContent += `.md-badge{display:inline-flex;align-items:center;gap:4px;border:1px solid color-mix(in srgb,var(--warn,#B45309) 45%,transparent);background:color-mix(in srgb,var(--warn,#B45309) 10%,var(--surface));color:color-mix(in srgb,var(--warn,#B45309) 80%,var(--ink));border-radius:999px;padding:2px 10px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;margin-left:6px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.md-badge svg{width:14px;height:14px;flex:none}`;

  window.DMnueva = { abrir: () => openNewSession(), modelos };
})();
