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
  @media (max-width:1024px),(pointer:coarse){.nd-dias button,.nd-mas,.nd-op > button{min-height:44px}}`;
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
    if (D.otras.length) ops.push(op("otro", "Copiar de otro cliente", "Ejercicios y estructura; las cargas en kg no se copian", sel("nd-otro", D.otras.map(x => [x.id, `${(S.clients[x.clientId] || {}).nombre} · ${fmt(x.fecha)} · ${titulo(x)}`]), n.otro, "Sesión de otro cliente")));
    const tplMain = !ult && n.modo === "tpl" && D.tpls.length ? `<div class="nd-op" style="border:0;padding:0 2px">${sel("nd-tpl", D.tpls.map(t => [t.id, (t.tipo === D.sug ? "★ " : "") + t.nombre]), n.tpl, "Plantilla")}<p class="nd-sub" style="margin:6px 0 0">★ = sugeridas para su perfil y fase</p></div>` : "";
    const alerta = typeof zonaAlertHtml === "function" ? (zonaAlertHtml(c, null) || "") : "";
    modal(`<div class="nd"><h2>Diseñar · ${esc(corto(c.nombre))}</h2><p class="nd-sub">Elige el día y desde dónde empiezas.</p>${alerta}
      <div class="nd-lab">¿Cuándo?</div><div class="nd-dias" role="group" aria-label="Día">${diasH}</div>
      ${n.otroDia || !enLista ? `<label class="f nd-otro">Fecha<input type="date" id="nd-fecha" value="${esc(n.fecha)}"></label>` : ""}${ocupado}
      <div class="nd-lab">¿Desde dónde?</div>${principal}${tplMain}
      ${ops.length ? `<button type="button" class="nd-mas" data-act="nd-mas" aria-expanded="${!!n.mas}">${FL}Otra forma de empezar</button>${n.mas ? `<div class="nd-ops">${ops.join("")}</div>` : ""}` : ""}
      <div class="nd-pie"><button class="btn" data-act="modal-close">Cancelar</button><button class="btn primary" data-act="nd-go">${PEN}Diseñar</button></div></div>`);
    if (coarse() || !n.otroDia) setTimeout(() => { const a = document.activeElement; if (a && a.matches && a.matches("#modal input, #modal select")) a.blur(); }, 0);
  }

  openNewSession = function () {
    const c = S.clients[S.clientId]; if (!c) return; const D = datos(c); const ult = D.own[0];
    const tpl0 = (ult && S.templates[ult.plantillaId] && ult.plantillaId) || (D.tpls[0] || {}).id || "";
    S.nd = { fecha: today(), otroDia: false, modo: ult ? "ult" : "tpl", mas: false, tpl: tpl0, suya: (D.own[1] || {}).id || "", otro: (D.otras[0] || {}).id || "" };
    hoja();
  };
  A["nd-dia"] = el => { const v = el.dataset.v; if (v === "otro") { S.nd.otroDia = true; } else { S.nd.fecha = v; S.nd.otroDia = false; } hoja(); if (v === "otro") setTimeout(() => { const i = document.getElementById("nd-fecha"); if (i) i.focus(); }, 30); };
  A["nd-modo"] = el => { S.nd.modo = el.dataset.v; hoja(); };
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
    else if (n.modo === "otro" && S.sessions[n.otro]) { base = "other"; otro = n.otro; }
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

  window.DMnueva = { abrir: () => openNewSession() };
})();
