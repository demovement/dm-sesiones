/* ============================================================
   DE MOVEMENT book · etiquetas.js
   - Etiquetas del equipo (config.etiquetas = [{id, nombre, color}]) que se ponen a cada cliente (cliente.etiquetas = [id]).
   - Ficha: filas «Condición» y «Etiquetas» dentro de la tarjeta del cliente (con «?» que explica la diferencia) y hoja para poner/quitar o crear.
   - Clientes: fila de filtros siempre a la vista (`.et-filt`): «Notas pendientes» (S.etN) y etiquetas (S.etF); se suman: salen los
     clientes que cumplen TODO lo marcado. Con «Notas pendientes», cada fila de la Lista enseña la nota.
   - Gestor: crear, renombrar, cambiar color y borrar (con número de clientes).
   - Una vez (solo admin, con todo cargado): «Parkinson (multidominio)» pasa a «PK» en plantillas,
     sesiones y condiciones, y los clientes de Parkinson reciben la etiqueta PK (config.migPK).
   Se carga tras sesion.js y antes de arrastre.js. Quitarlo de index.html lo revierte (los datos quedan).
   ============================================================ */
(function () {
  if (typeof S === "undefined" || typeof A === "undefined") return;

  const COL = [["ind", "#4341EC", "Índigo"], ["ver", "#0F6E56", "Verde"], ["amb", "#B45309", "Ámbar"], ["roj", "#B42318", "Rojo"], ["mor", "#7A3BB8", "Morado"], ["azu", "#1D6FA8", "Azul"], ["gri", "#5F6370", "Gris"]];
  const colHex = k => (COL.find(c => c[0] === k) || COL[0])[1];
  const norm = x => (typeof normName === "function" ? normName(x) : String(x || "").toLowerCase().trim());
  const lista = () => { const v = S.config && S.config.etiquetas; return Array.isArray(v) ? v : []; };
  const porId = id => lista().find(t => t.id === id);
  const deCliente = c => (Array.isArray(c && c.etiquetas) ? c.etiquetas : []).map(porId).filter(Boolean);
  const cuantos = id => Object.values(S.clients || {}).filter(c => c.activo !== false && (c.etiquetas || []).includes(id)).length;
  const nuevoId = nombre => { const b = norm(nombre).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "et"; let id = b, i = 2; while (porId(id)) id = b + "-" + i++; return id; };
  const chip = (t, extra) => `<span class="et-chip" style="--etc:${colHex(t.color)}"${extra || ""}>${esc(t.nombre)}</span>`;
  const coarse = () => matchMedia("(pointer:coarse)").matches;

  S.etN = !!S.etN; S.etF = S.etF || []; // filtro de Clientes (no se guarda)
  S.et = S.et || null; // hoja abierta: {modo:"poner"|"gestor", q, ed}

  /* ---------- estilos ---------- */
  const st = document.createElement("style"); st.id = "et-css";
  st.textContent = `
  .et-chip{display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border-radius:999px;font-size:13px;font-weight:600;line-height:1.5;white-space:nowrap;
    color:color-mix(in srgb,var(--etc) 82%,#000);background:color-mix(in srgb,var(--etc) 13%,transparent);border:1px solid color-mix(in srgb,var(--etc) 30%,transparent)}
  :root[data-theme="dark"] .et-chip{color:color-mix(in srgb,var(--etc) 45%,#fff);background:color-mix(in srgb,var(--etc) 24%,transparent)}
  @media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .et-chip{color:color-mix(in srgb,var(--etc) 45%,#fff);background:color-mix(in srgb,var(--etc) 24%,transparent)}}
  .cx{display:grid;gap:4px;margin:8px 0 4px}
  .head > .cx{grid-column:1/-1;flex-basis:100%;margin:4px 0 0;padding-top:8px;border-top:1px solid var(--line)}
  .cx-r{display:flex;flex-wrap:wrap;align-items:center;gap:4px;min-width:0}
  .fx-meta > .cx-hide{display:none!important}
  .cx-l{display:inline-flex;align-items:center;gap:4px;width:100px;flex:none;font-size:13px;font-weight:500;color:var(--muted)}
  .cx-c{display:inline-flex;align-items:center;padding:4px 8px;border-radius:8px;font-size:13px;font-weight:700;line-height:1.5;background:var(--warn-soft,#FFF4E0);color:color-mix(in srgb,var(--warn,#B45309) 85%,var(--ink));border:1px solid color-mix(in srgb,var(--warn,#B45309) 35%,transparent)}
  .cx-0{font-size:13px;color:var(--muted)}
  .cx-lnk{border:0;background:transparent;color:var(--accent);font:inherit;font-size:13px;font-weight:600;cursor:pointer;padding:4px 4px;min-height:32px}
  .cx-q{width:26px;height:26px;border-radius:50%;border:1px solid var(--line);background:var(--surface);color:var(--muted);font:inherit;font-size:13px;font-weight:700;cursor:pointer;display:grid;place-items:center;padding:0;margin-left:4px}
  .cx-help h2{margin:0 0 12px}
  .cx-hb{border:1px solid var(--line);border-radius:12px;padding:8px 12px;margin:0 0 8px}
  .cx-hb > b{display:flex;align-items:center;gap:4px;font-size:15px}
  .cx-hb p{margin:4px 0 0;line-height:1.6}
  .cx-hb.cond{border-left:4px solid var(--warn,#B45309)}
  .cx-hb.et{border-left:4px solid var(--accent)}
  @media (max-width:760px){.cx-l{width:72px}.cx-l svg{display:none}.head > .cx{margin:0;padding-top:4px;gap:0}.cx-q{margin-left:0}}
  @media (max-width:1024px),(pointer:coarse){.cx-lnk{min-height:44px}.cx-q{width:44px;height:44px;border-color:transparent;background:transparent;position:relative}.cx-q::before{content:"";position:absolute;inset:9px;border:1px solid var(--line);border-radius:50%;background:var(--surface);z-index:-1}.cx-q{z-index:0}}
  .et-fic{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin:4px 0 12px}
  .et-fic .et-add{border:1px dashed var(--line-2,var(--line));background:transparent;color:var(--accent);border-radius:999px;padding:4px 12px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;min-height:32px}
  .et-fic .et-chips{display:contents}
  .clrow .et-rw{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 1px}
  .clrow .et-rw .et-chip{font-size:13px;padding:0 8px}
  .et-filt{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin:8px 0 4px}
  .et-filt button{flex:none}
  .et-nt{display:block;margin:4px 0;font-size:15px;line-height:1.35;color:var(--ink);overflow-wrap:anywhere}
  @media (max-width:760px){.et-filt{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-right:-16px;padding:4px 16px 4px 0}.et-filt::-webkit-scrollbar{display:none}}
  .et-filt button.et-f{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:4px 12px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;min-height:34px;
    border:1px solid color-mix(in srgb,var(--etc) 35%,transparent);background:transparent;color:var(--ink)}
  .et-filt button.et-f::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--etc)}
  .et-filt button.et-f small{color:var(--muted);font-weight:500}
  .et-filt button.et-f[aria-pressed="true"]{background:var(--etc);border-color:var(--etc);color:#fff}
  .et-filt button.et-f[aria-pressed="true"]::before{background:#fff}
  .et-filt button.et-f[aria-pressed="true"] small{color:inherit;opacity:.85}
  .et-filt .et-lnk,.et-res .et-lnk{border:0;background:transparent;color:var(--accent);font:inherit;font-size:13px;font-weight:600;cursor:pointer;padding:4px 4px;min-height:34px}
  .et-res{font-size:13px;color:var(--muted);margin:4px 0 0}
  .et-res b{color:var(--ink)}
  .et-sh h2{display:flex;align-items:center;gap:8px;margin:0 0 4px}
  .et-sh .et-who{font-size:13px;color:var(--muted);margin:0 0 12px}
  .et-q{display:flex;gap:8px;margin:0 0 12px}
  .et-q input{flex:1;min-width:0}
  .et-ls{display:flex;flex-direction:column;gap:4px;max-height:min(52vh,420px);overflow:auto;margin:0 0 8px}
  .et-op{display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:8px 8px;border:1px solid var(--line);border-radius:12px;background:var(--surface,transparent);color:inherit;font:inherit;cursor:pointer;min-height:44px}
  .et-op .et-ck{width:20px;height:20px;border-radius:8px;border:2px solid var(--line-2,var(--muted));flex:none;display:grid;place-items:center;font-size:13px;color:#fff}
  .et-op[aria-pressed="true"]{border-color:var(--etc)}
  .et-op[aria-pressed="true"] .et-ck{background:var(--etc);border-color:var(--etc)}
  .et-op .et-n{flex:1;min-width:0}
  .et-op small{color:var(--muted)}
  .et-new{border-style:dashed!important;color:var(--accent)}
  .et-g{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:8px 8px;padding:8px 4px;border-bottom:1px solid var(--line)}
  .et-g:last-child{border-bottom:0}
  .et-g .et-dot{width:12px;height:12px;border-radius:50%;background:var(--etc)}
  .et-g small{color:var(--muted)}
  .et-g .et-acc{display:flex;gap:4px}
  .et-g .et-acc button{min-height:36px}
  .et-ed{grid-column:1/-1;display:flex;flex-direction:column;gap:8px;padding:4px 0 4px}
  .et-cols{display:flex;flex-wrap:wrap;gap:8px}
  .et-cols button{width:34px;height:34px;border-radius:50%;border:2px solid transparent;background:var(--etc);cursor:pointer;padding:0}
  .et-cols button[aria-pressed="true"]{box-shadow:0 0 0 2px var(--bg,#fff),0 0 0 4px var(--etc)}
  .et-vac{color:var(--muted);font-size:13px;padding:8px 4px}
  @media (max-width:1024px),(pointer:coarse){.et-fic .et-add,.et-filt button.et-f,.et-filt .et-lnk,.et-res .et-lnk,.et-g .et-acc button{min-height:44px}.et-cols button{width:44px;height:44px}}`;
  document.head.appendChild(st);

  /* ---------- guardar ---------- */
  async function guardarLista(L) { return typeof saveConfig === "function" ? await saveConfig({ etiquetas: L }) : false; }
  async function crear(nombre, color) {
    nombre = String(nombre || "").trim().replace(/\s+/g, " ").slice(0, 30); if (!nombre) return null;
    const ya = lista().find(t => norm(t.nombre) === norm(nombre)); if (ya) return ya;
    const t = { id: nuevoId(nombre), nombre, color: color || COL[lista().length % COL.length][0] };
    return (await guardarLista([...lista(), t])) ? t : null;
  }
  function clienteActual() { const d = S.draft; return d && d.scope === "client" ? d.data : null; }
  function alternar(c, id) {
    const L = Array.isArray(c.etiquetas) ? c.etiquetas.slice() : []; const i = L.indexOf(id);
    if (i >= 0) L.splice(i, 1); else L.push(id); c.etiquetas = L; queueSave(); return i < 0;
  }

  /* ---------- hoja: poner/quitar etiquetas a un cliente ---------- */
  function opcionesHtml(c) {
    const q = norm((S.et && S.et.q) || ""); const mias = c.etiquetas || [];
    const L = lista().filter(t => !q || norm(t.nombre).includes(q)).sort((a, b) => (mias.includes(b.id) - mias.includes(a.id)) || a.nombre.localeCompare(b.nombre));
    const exacta = q && lista().some(t => norm(t.nombre) === q);
    let h = L.map(t => { const on = mias.includes(t.id); return `<button type="button" class="et-op" data-act="et-tog" data-id="${esc(t.id)}" aria-pressed="${on}" style="--etc:${colHex(t.color)}"><span class="et-ck" aria-hidden="true">${on ? "✓" : ""}</span><span class="et-n">${chip(t)}</span><small>${cuantos(t.id)}</small></button>`; }).join("");
    if (q && !exacta) h += `<button type="button" class="et-op et-new" data-act="et-crear">+ Crear «${esc(S.et.q.trim())}»</button>`;
    if (!h) h = `<p class="et-vac">Aún no hay etiquetas. Escribe una arriba para crearla.</p>`;
    return h;
  }
  function hojaPoner() {
    const c = clienteActual(); if (!c) return;
    modal(`<div class="et-sh"><h2>Etiquetas</h2><p class="et-who">${esc(c.nombre || "")} · para agrupar y encontrar clientes. Lo de salud va en Condición.</p>
      <div class="et-q"><input id="et-q" type="search" placeholder="Buscar o crear etiqueta" autocomplete="off" aria-label="Buscar o crear etiqueta" value="${esc(S.et.q || "")}"></div>
      <div class="et-ls" id="et-ls">${opcionesHtml(c)}</div>
      <div class="row"><button class="btn ghost" data-act="et-gestor">Gestionar etiquetas</button><span class="spacer"></span><button class="btn primary" data-act="et-cerrar">Hecho</button></div></div>`);
    if (coarse()) setTimeout(() => { const a = document.activeElement; if (a && a.id === "et-q") a.blur(); }, 0);
  }
  function refrescarLista() { const el = document.getElementById("et-ls"); const c = clienteActual(); if (el && c) el.innerHTML = opcionesHtml(c); }

  A["et-open"] = () => { S.et = { modo: "poner", q: "" }; hojaPoner(); };
  A["et-tog"] = el => { const c = clienteActual(); if (!c) return; const t = porId(el.dataset.id); const puesta = alternar(c, el.dataset.id); refrescarLista(); render(); if (t) toast(puesta ? `Etiqueta ${t.nombre} puesta` : `Etiqueta ${t.nombre} quitada`); };
  A["et-crear"] = async () => {
    const c = clienteActual(); const nombre = (S.et && S.et.q) || ""; const t = await crear(nombre); if (!t) { toast("No se ha podido crear la etiqueta"); return; }
    if (c && !(c.etiquetas || []).includes(t.id)) alternar(c, t.id);
    S.et.q = ""; const i = document.getElementById("et-q"); if (i) i.value = ""; refrescarLista(); render(); toast(`Etiqueta ${t.nombre} creada${c ? " y puesta" : ""}`);
  };
  A["et-cerrar"] = () => { S.et = null; closeModal(); render(); };

  /* ---------- gestor del equipo ---------- */
  function gestorHtml() {
    const ed = S.et && S.et.ed; const L = lista().slice().sort((a, b) => a.nombre.localeCompare(b.nombre));
    const filas = L.map(t => {
      const n = cuantos(t.id); const abierto = ed === t.id;
      return `<div class="et-g" style="--etc:${colHex(t.color)}"><span class="et-dot" aria-hidden="true"></span><span>${chip(t)} <small>${n} cliente${n === 1 ? "" : "s"}</small></span>
        <span class="et-acc"><button class="btn sm" data-act="et-ed" data-id="${esc(t.id)}" aria-expanded="${abierto}">${abierto ? "Cerrar" : "Editar"}</button></span>
        ${abierto ? `<div class="et-ed"><label class="f">Nombre<input id="et-nm" value="${esc(t.nombre)}" maxlength="30" autocomplete="off"></label>
          <div><span class="small muted">Color</span><div class="et-cols" role="group" aria-label="Color">${COL.map(([k, hx, nm]) => `<button type="button" data-act="et-col" data-id="${esc(t.id)}" data-v="${k}" aria-pressed="${t.color === k}" aria-label="${nm}" title="${nm}" style="--etc:${hx}"></button>`).join("")}</div></div>
          <div class="row"><button class="btn danger sm" data-act="et-borrar" data-id="${esc(t.id)}">Borrar</button><span class="spacer"></span><button class="btn primary sm" data-act="et-ren" data-id="${esc(t.id)}">Guardar nombre</button></div></div>` : ""}</div>`;
    }).join("");
    return `<div class="et-sh"><h2>Gestionar etiquetas</h2><p class="et-who">Son del equipo: todos ven y usan las mismas.</p>
      <div class="et-q"><input id="et-nueva" placeholder="Nueva etiqueta (p. ej. PK, Rodilla, Running)" maxlength="30" autocomplete="off" aria-label="Nueva etiqueta"><button class="btn" data-act="et-nueva">Crear</button></div>
      <div class="et-ls">${filas || `<p class="et-vac">Aún no hay etiquetas.</p>`}</div>
      <div class="row">${clienteActual() && S.view === "cliente" ? `<button class="btn ghost" data-act="et-volver">‹ Volver</button>` : ""}<span class="spacer"></span><button class="btn primary" data-act="et-cerrar">Hecho</button></div></div>`;
  }
  function hojaGestor() { modal(gestorHtml()); if (coarse()) setTimeout(() => { const a = document.activeElement; if (a && a.tagName === "INPUT") a.blur(); }, 0); }
  A["et-gestor"] = () => { S.et = { modo: "gestor", ed: null }; hojaGestor(); };
  A["et-volver"] = () => { S.et = { modo: "poner", q: "" }; hojaPoner(); };
  A["et-ed"] = el => { S.et.ed = S.et.ed === el.dataset.id ? null : el.dataset.id; hojaGestor(); };
  A["et-nueva"] = async () => { const i = document.getElementById("et-nueva"); const v = i && i.value.trim(); if (!v) { if (i) i.focus(); return; } const ya = lista().some(t => norm(t.nombre) === norm(v)); const t = await crear(v); if (!t) { toast("No se ha podido crear"); return; } toast(ya ? `«${t.nombre}» ya existía` : `Etiqueta ${t.nombre} creada`); hojaGestor(); render(); };
  A["et-col"] = async el => { const L = lista().map(t => t.id === el.dataset.id ? { ...t, color: el.dataset.v } : t); await guardarLista(L); hojaGestor(); render(); };
  A["et-ren"] = async el => {
    const i = document.getElementById("et-nm"); const v = i && i.value.trim().replace(/\s+/g, " ").slice(0, 30); if (!v) return;
    if (lista().some(t => t.id !== el.dataset.id && norm(t.nombre) === norm(v))) { toast(`Ya hay una etiqueta «${v}»`); return; }
    await guardarLista(lista().map(t => t.id === el.dataset.id ? { ...t, nombre: v } : t)); S.et.ed = null; hojaGestor(); render(); toast(`Etiqueta renombrada a ${v}`);
  };
  A["et-borrar"] = el => {
    const t = porId(el.dataset.id); if (!t) return; const n = cuantos(t.id); const antes = lista();
    modal(`<h2>¿Borrar la etiqueta «${esc(t.nombre)}»?</h2><p class="muted small">${n ? `Se quitará de ${n} cliente${n === 1 ? "" : "s"}. ` : ""}Los clientes no se borran.</p>
      <div class="row"><button class="btn ghost" data-act="et-gestor">Cancelar</button><span class="spacer"></span><button class="btn danger" data-act="et-borrar-si" data-id="${esc(t.id)}">Borrar etiqueta</button></div>`);
    S._etAntes = antes;
  };
  A["et-borrar-si"] = async el => {
    const id = el.dataset.id; const t = porId(id); const antes = S._etAntes || lista();
    await guardarLista(lista().filter(x => x.id !== id)); S.etF = S.etF.filter(x => x !== id);
    S.et = { modo: "gestor", ed: null }; hojaGestor(); render();
    if (t) toastUndo(`Etiqueta ${t.nombre} borrada`, async () => { await guardarLista(antes); render(); });
  };
  document.addEventListener("input", ev => { const t = ev.target; if (t && t.id === "et-q" && S.et) { S.et.q = t.value; refrescarLista(); } });
  document.addEventListener("keydown", ev => {
    const t = ev.target; if (ev.key !== "Enter" || !t) return;
    if (t.id === "et-q") { ev.preventDefault(); const f = document.querySelector("#et-ls .et-op"); if (f) f.click(); }
    else if (t.id === "et-nueva") { ev.preventDefault(); A["et-nueva"](); }
    else if (t.id === "et-nm") { ev.preventDefault(); const b = document.querySelector('[data-act="et-ren"]'); if (b) b.click(); }
  });

  /* ---------- ficha: condición y etiquetas dentro de la tarjeta del cliente ---------- */
  const IC_COND = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l2-5 4 10 2-5h6"/></svg>`;
  const IC_TAG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>`;
  function filaFicha() {
    if (S.view !== "cliente") return; const m = document.getElementById("main"); const c = clienteActual(); if (!m || !c) return;
    const head = m.querySelector(":scope > .head"); if (!head) return;
    const vieja = m.querySelector(":scope > .et-fic"); if (vieja) vieja.remove();
    const meta = head.querySelector(".fx-meta"); const col = (meta && meta.parentElement) || head.querySelector(":scope > div:not(.row):not(.vf-kpis)"); if (!col) return;
    const conds = (c.condiciones || []).map(x => String(x).trim()).filter(Boolean); const L = deCliente(c);
    const html = `<div class="cx-r cx-cond"><span class="cx-l">${IC_COND}Condición</span>${conds.length ? conds.map(x => `<span class="cx-c">${esc(x)}</span>`).join("") : `<span class="cx-0">Ninguna</span>`}<button type="button" class="cx-lnk" data-act="cx-cond">${conds.length ? "Cambiar" : "Añadir"}</button><button type="button" class="cx-q" data-act="cx-ayuda" aria-label="¿Etiqueta o condición? Ver la diferencia" title="¿Etiqueta o condición?">?</button></div>
      <div class="cx-r cx-et"><span class="cx-l">${IC_TAG}Etiquetas</span>${L.map(t => chip(t)).join("")}<button type="button" class="cx-lnk" data-act="et-open">${L.length ? "Cambiar" : "+ Etiqueta"}</button></div>`;
    let box = head.querySelector(".cx");
    if (!box) { box = document.createElement("div"); box.className = "cx"; box.setAttribute("aria-label", "Condición y etiquetas"); }
    const kp = head.querySelector(":scope > .vf-kpis"), med = head.querySelector(":scope > .vf-med"); if (med) { if (box.parentElement !== med) med.prepend(box); } else if (kp) { if (kp.previousElementSibling !== box) kp.before(box); } else if (box.parentElement !== head) head.appendChild(box);
    if (box.innerHTML !== html) box.innerHTML = html;
    if (meta) meta.querySelectorAll(":scope > .cond").forEach(x => { x.classList.add("cx-hide"); const n = x.nextElementSibling; if (n && /^\+\d+$/.test(n.textContent.trim())) n.classList.add("cx-hide"); });
  }
  A["cx-ayuda"] = () => modal(`<div class="cx-help"><h2>¿Etiqueta o condición?</h2>
    <div class="cx-hb cond"><b>${IC_COND} Condición = su salud</b><p>Lo que tiene: lesión, patología o dolor. P. ej. <span class="cx-c">LCA</span> <span class="cx-c">PK</span> <span class="cx-c">Lumbalgia</span></p><p class="small">La app la usa para avisar en sus sesiones, sugerir plantillas y preparar resúmenes. Se cambia en la pestaña <b>Ficha</b>.</p></div>
    <div class="cx-hb et"><b>${IC_TAG} Etiqueta = para agrupar y encontrar</b><p>Lo que quieras usar para buscarlos juntos: programa, grupo, deporte, objetivo. P. ej. ${chip({ nombre: "PK", color: "mor" })} ${chip({ nombre: "Running", color: "ver" })} ${chip({ nombre: "Grupo mañanas", color: "azu" })}</p><p class="small">No cambia nada de sus sesiones. Se pone con «+ Etiqueta» y se busca en <b>Clientes</b>.</p></div>
    <p class="small muted">Si dudas: ¿es algo de su salud? → condición. ¿Es para encontrarlos? → etiqueta. Puede tener las dos (p. ej. PK).</p>
    <div class="row"><span class="spacer"></span><button class="btn primary" data-act="modal-close">Entendido</button></div></div>`);
  A["cx-cond"] = () => {
    if (A["fx-tab"]) A["fx-tab"]({ dataset: { v: "fic" } });
    setTimeout(() => { const i = document.querySelector('#main #fi-cond') || document.querySelector('#main [data-f="condiciones"]'); if (!i) { toast("Las condiciones están en la pestaña Ficha"); return; } const card = i.closest("details, .fcard"); if (card && card.tagName === "DETAILS") card.open = true; i.scrollIntoView({ block: "center" }); i.focus({ preventScroll: true }); }, 80);
  };

  /* ---------- Clientes: filtro y etiquetas en cada fila ---------- */
  // S.etN = solo clientes con notas pendientes (sin «Solucionado» ni «Hecho»). Se suma a las etiquetas marcadas.
  const pend = c => (window.DMnotas && DMnotas.pendientes ? DMnotas.pendientes(c) : []);
  // S.etP = solo pendientes de pago (pagos.js); el filtro sale cuando hay alguna mensualidad encendida
  const debe = c => !!window.DMpagos && DMpagos.debe(c).length > 0;
  const filtra = () => S.etF.length || S.etN || S.etP;
  const tiene = c => S.etF.every(id => (c.etiquetas || []).includes(id)) && (!S.etN || pend(c).length > 0) && (!S.etP || debe(c));
  const enVista = fn => (window.DMscope ? DMscope(fn)() : fn()); // los números cuentan los clientes que se están viendo
  if (typeof cliMatch === "function") cliMatch = (function (prev) { return function (c, q) { if (prev(c, q)) return true; if (!q) return true; const h = norm(deCliente(c).map(t => t.nombre).join(" ")); return norm(q).split(" ").every(w => h.includes(w)); }; })(cliMatch);
  if (typeof cliRow === "function") cliRow = (function (prev) {
    return function (c, act) { const h = prev(c, act); const L = deCliente(c); if (!L.length) return h; return h.replace(/(<small>)/, `<span class="et-rw">${L.map(t => chip(t)).join("")}</span>$1`); };
  })(cliRow);
  function filtroHtml() {
    const act = Object.values(S.clients || {}).filter(c => c.activo !== false), N = act.filter(c => pend(c).length).length;
    const on = id => S.etF.includes(id), num = id => act.filter(c => (c.etiquetas || []).includes(id)).length;
    const L = lista().slice().sort((a, b) => on(b.id) - on(a.id) || num(b.id) - num(a.id) || a.nombre.localeCompare(b.nombre)); // marcadas, y luego las más usadas
    return `<div class="et-filt" role="group" aria-label="Filtrar por notas pendientes y etiquetas"><button class="et-f et-fn" data-act="et-notas" aria-pressed="${!!S.etN}" style="--etc:#4341EC">Notas pendientes <small>${N}</small></button>${window.DMpagos && DMpagos.hay || S.etP ? `<button class="et-f et-fn" data-act="et-pago" aria-pressed="${!!S.etP}" style="--etc:#4341EC">Pendientes de pago <small>${act.filter(debe).length}</small></button>` : ""}${L.map(t => `<button class="et-f" data-act="et-fil" data-id="${esc(t.id)}" aria-pressed="${on(t.id)}" style="--etc:${colHex(t.color)}">${esc(t.nombre)} <small>${num(t.id)}</small></button>`).join("")}
      <button class="et-lnk" data-act="et-gestor">${L.length ? "Gestionar etiquetas" : "+ Crear etiquetas"}</button></div>`;
  }
  if (typeof cliList === "function") cliList = (function (prev) { return function (q, f) { const L = prev(q, f); return S.view === "clientes" && filtra() && !document.getElementById("gq") ? L.filter(tiene) : L; }; })(cliList);
  // con el filtro de notas puesto, cada fila enseña la nota
  cliRow = (function (prev) { return function (c, act) { const h = prev(c, act); if (!S.etN || S.view !== "clientes") return h; const P = pend(c); return P.length ? h.replace(/(<small>)/, `<span class="et-nt">${esc(P[0])}${P.length > 1 ? ` <b>y ${P.length - 1} más</b>` : ""}</span>$1`) : h; }; })(cliRow);
  const conFiltro = prev => function () {
    S.etF = S.etF.filter(porId); const h = prev();
    const res = filtra() ? `<p class="et-res" id="et-res">Con ${[...S.etF.map(id => `<b>${esc(porId(id).nombre)}</b>`), ...(S.etN ? ["<b>notas pendientes</b>"] : []), ...(S.etP ? ["<b>pago pendiente</b>"] : [])].join(" y ")} <button class="et-lnk" data-act="et-fil-x">Quitar filtro</button></p>` : "";
    return h.replace("<!--et-->", () => enVista(filtroHtml)).replace(/(<p class="small muted" id="(?:clcount|count)">)/, m => res + m);
  };
  viewClientes = conFiltro(viewClientes); viewPanel = conFiltro(viewPanel);
  vacioCli = (prev => function (q, f, a) { return !(q || "").trim() && filtra() ? vacio(S.etP && !S.etN && !S.etF.length ? "Ningún cliente tiene pagos pendientes." : S.etN && !S.etP && !S.etF.length ? "Ningún cliente tiene notas pendientes." : "Ningún cliente cumple estos filtros.", "et-fil-x", "Quitar filtro") : prev(q, f, a); })(vacioCli);
  filteredClients = (prev => function () { const L = prev(); return S.view === "panel" && filtra() ? L.filter(tiene) : L; })(filteredClients);
  const pulsa = sel => { if (filtra() && S.cf === "antiguos") S.cf = "todos"; render(); const b = document.querySelector(sel); if (b) b.focus({ preventScroll: true }); };
  A["et-fil"] = el => { const id = el.dataset.id; S.etF = S.etF.includes(id) ? S.etF.filter(x => x !== id) : [...S.etF, id]; pulsa(`.et-filt [data-id="${id}"]`); };
  A["et-notas"] = () => { S.etN = !S.etN; pulsa('.et-filt [data-act="et-notas"]'); };
  A["et-pago"] = () => { S.etP = !S.etP; pulsa('.et-filt [data-act="et-pago"]'); };
  A["et-fil-x"] = () => { S.etF = []; S.etN = false; S.etP = false; pulsa('.et-filt [data-act="et-notas"]'); };

  /* ---------- Parkinson (multidominio) → PK (una vez, admin) ---------- */
  const PK_RE = /parkinson\s*\(\s*multidominio\s*\)/gi, PARK_RE = /parkinson/gi;
  const aPK = s => String(s || "").replace(PK_RE, "PK").replace(PARK_RE, "PK");
  let migIntento = false;
  async function migrarPK() {
    if (migIntento || !S.config || S.config.migPK || !(typeof dmAdmin === "function" && dmAdmin())) return;
    if (!S.loaded || !Object.values(S.loaded).every(Boolean) || !S.db) return;
    migIntento = true;
    try {
      let L = lista(); let pk = L.find(t => norm(t.nombre) === "pk");
      if (!pk) { pk = { id: L.some(t => t.id === "pk") ? nuevoId("pk") : "pk", nombre: "PK", color: "mor" }; L = [...L, pk]; }
      const tplPK = new Set(); let nT = 0, nS = 0, nC = 0;
      for (const t of Object.values(S.templates || {})) {
        if (!/parkinson/i.test(t.nombre || "")) continue;
        tplPK.add(t.id); const nt = { ...t, nombre: aPK(t.nombre) }; S.templates[t.id] = nt; await write("templates/" + t.id, nt); nT++;
      }
      const conPK = new Set();
      for (const s of Object.values(S.sessions || {})) {
        const tiene = tplPK.has(s.plantillaId) || /parkinson/i.test(s.plantilla || "");
        if (tiene) conPK.add(s.clientId);
        if (/parkinson/i.test(s.plantilla || "")) { const ns = { ...s, plantilla: aPK(s.plantilla) }; S.sessions[s.id] = ns; if (S.draft && S.draft.data && S.draft.data.id === s.id) S.draft.data.plantilla = ns.plantilla; await write("sessions/" + s.id, ns); nS++; }
      }
      for (const c of Object.values(S.clients || {})) {
        const cond = Array.isArray(c.condiciones) ? c.condiciones : []; const park = cond.some(x => /parkinson|^pk$/i.test(String(x).trim()));
        if (!park && !conPK.has(c.id)) continue;
        const nc = { ...c, condiciones: cond.map(aPK), etiquetas: [...new Set([...(c.etiquetas || []), pk.id])] };
        if (JSON.stringify(nc) === JSON.stringify(c)) continue;
        S.clients[c.id] = nc; if (S.draft && S.draft.scope === "client" && S.draft.data.id === c.id) { S.draft.data.condiciones = nc.condiciones; S.draft.data.etiquetas = nc.etiquetas; }
        await write("clients/" + c.id, nc); nC++;
      }
      await saveConfig({ etiquetas: L, migPK: new Date().toISOString() });
      if (nT || nS || nC) toast(`Parkinson → PK: ${nT} plantilla${nT === 1 ? "" : "s"}, ${nS} sesion${nS === 1 ? "" : "es"} y ${nC} cliente${nC === 1 ? "" : "s"} con la etiqueta PK`);
      render();
    } catch (e) { console.error("migrarPK", e); migIntento = false; }
  }

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { filaFicha(); } catch (e) { console.error(e); } setTimeout(migrarPK, 400); return r; }; })(render);
  window.DMetiquetas = { lista, deCliente, crear, migrarPK, COL };
})();
