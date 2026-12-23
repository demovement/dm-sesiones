/* DE MOVEMENT book · Resumen del cliente en bloques que se ordenan
   - La pestaña Resumen de la ficha pasa a ser una cuadrícula de bloques: en tablet y ordenador, dos por fila (cada uno media pantalla);
     en el móvil, uno debajo de otro.
   - Bloques: Próxima sesión · A tener en cuenta (ahora un bloque propio, en ámbar, con lo pendiente contado) · Plan mes a mes ·
     Tendencias articulares · Resumen semanal · Criterios de fase · Calendario · Resumen del caso · Sustitución.
   - «Próxima sesión» va fija arriba, a todo el ancho; debajo, la cuadrícula.
   - Dos columnas independientes: cada bloque se arrastra por su asa ⠿ (ratón o dedo; un hueco marca dónde caerá; con el teclado, ↑/↓ en su columna y ←/→ a la otra). El orden es de cada entrenador:
     se guarda en config.resumenOrden[entrenador] y se aplica a todos sus clientes, sin tocar el de los demás.
   - Los bloques que ya se quitan por cliente con «Bloques» siguen funcionando igual. */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  const nrm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
  const yoKey = () => nrm(window.dmYo ? dmYo() : "") || "_";
  const DEF0 = ["prox", "plan"], DEF1 = ["aten", "tend", "agenda", "semana", "criterios", "resumen", "sust"];
  const OTRAS = ["sesiones", "estimulos", "diario", "evolucion", "contexto", "niveles", "drive", "canjeo"]; // fichas de otras pestañas
  const NOMBRE = { aten: "A tener en cuenta", plan: "Plan mes a mes", tend: "Tendencias articulares" };
  const GRIP = `<svg width="14" height="18" viewBox="0 0 12 16" fill="currentColor" aria-hidden="true"><circle cx="3" cy="3" r="1.5"/><circle cx="9" cy="3" r="1.5"/><circle cx="3" cy="8" r="1.5"/><circle cx="9" cy="8" r="1.5"/><circle cx="3" cy="13" r="1.5"/><circle cx="9" cy="13" r="1.5"/></svg>`;

  const st = document.createElement("style");
  st.textContent = `
  .rz{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin:0 0 12px;align-items:start}
  @media (min-width:720px){ .rz{grid-template-columns:repeat(2,minmax(0,1fr))} }
  .rz-col{display:flex;flex-direction:column;gap:12px;min-width:0;min-height:60px}
  .rz-col > *{margin:0!important;min-width:0;position:relative}
  .rz-top{grid-column:1/-1;min-width:0}
  .rz-top:empty{display:none}
  .rz-top > *{margin:0!important}
  /* si una columna se queda sin bloques, la otra ocupa todo el ancho (al arrastrar vuelven las dos) */
  @media (min-width:720px){ body:not(.rz-dragging) .rz.rz-una > .rz-col{grid-column:1/-1} }
  body:not(.rz-dragging) .rz.rz-una > .rz-col.rz-vacia{display:none}
  .rz-ph{border:2px dashed var(--accent);border-radius:12px;background:color-mix(in srgb,var(--accent) 7%,transparent);flex:none}
  body.rz-dragging .rz-col{border-radius:12px;outline:1.5px dashed color-mix(in srgb,var(--accent) 35%,transparent);outline-offset:4px}
  .rz .tendc{padding-right:52px}
  .rz > *{margin:0!important;min-width:0}
  .rz .rz-off{display:none!important}
  .rz .cdrag{display:none!important}
  .rz-grip{flex:none;width:40px;height:40px;display:inline-grid;place-items:center;border:0;border-radius:12px;background:transparent;color:var(--muted);cursor:grab;touch-action:none;opacity:.7}
  .rz-grip:hover,.rz-grip:focus-visible{opacity:1;background:var(--surface-2)}
  .rz-grip:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
  .rz-grip.abs{position:absolute;top:6px;right:6px;z-index:3}
  .rz .rz-drag{position:fixed!important;z-index:60;pointer-events:none;opacity:.95;box-shadow:0 18px 40px rgba(0,0,0,.22);transform:rotate(.6deg);max-height:70vh;overflow:hidden}
  body.rz-dragging{user-select:none;-webkit-user-select:none;cursor:grabbing}
  .rz-pie{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;font-size:13px;color:var(--muted);padding:0 4px}
  .rz-pie .linkbtn{font-size:13px}
  /* Próxima sesión: a todo el ancho; en iPad y ordenador, la sesión a la izquierda y cómo va a la derecha */
  .rz .card.now .ngrid{grid-template-columns:minmax(0,1fr)!important;gap:12px}
  .rz .card.now .pm-now{display:none!important}
  .rz .card.now .nfase{margin-top:12px}
  .rz .card.now .nfase > .nlast{margin:0 0 12px;padding:0 0 8px;border-top:0;border-bottom:1px solid var(--line)}
  @media (min-width:720px){
    .rz .card.now:has(> .nfase){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:32px;align-items:center}
    .rz .card.now > .nfase{margin:0;padding:0;border-top:0}
  }
  @media (min-width:720px) and (max-width:1023px){ .rz .card.now .step .lbl{white-space:nowrap} .rz .card.now .step:not(.cur) .lbl{visibility:hidden} }
  .rz .card.now .stepper{overflow-x:auto;scrollbar-width:none}
  .rz .card.now .stepper::-webkit-scrollbar{display:none}
  /* A tener en cuenta */
  .rz-aten{padding:12px 52px 12px 16px;border:1px solid color-mix(in srgb,var(--warn) 45%,var(--line));border-left:6px solid var(--warn);background:color-mix(in srgb,var(--warn) 8%,var(--surface));border-radius:12px}
  .rz-aten.ok{border-color:color-mix(in srgb,var(--ok) 40%,var(--line));border-left-color:var(--ok);background:color-mix(in srgb,var(--ok) 6%,var(--surface))}
  .rz-ah{display:flex;align-items:center;gap:8px;margin:0 0 8px}
  .rz-ah .i{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:var(--warn);color:#fff}
  .rz-aten.ok .rz-ah .i{background:var(--ok)}
  .rz-ah h2{margin:0;font-size:20px;flex:1;min-width:0}
  .rz-ah .n{flex:none;min-width:28px;height:28px;padding:0 8px;border-radius:12px;background:var(--warn);color:#fff;font-weight:800;font-size:15px;display:grid;place-items:center}
  .rz-ab{display:grid;gap:8px;font-size:15px;line-height:1.4}
  .rz-ab > *{margin:0!important}
  .rz-ab .nk{display:none}
  .rz-ab .favdue,.rz-ab .zrow,.rz-ab .nal{background:var(--surface);border:1px solid color-mix(in srgb,var(--warn) 30%,var(--line));border-radius:12px;padding:8px 12px}
  .rz-ab .zrow{display:flex;flex-wrap:wrap;gap:4px;align-items:center}
  .rz-ab .zrow::before{content:"Zonas afectadas";flex-basis:100%;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.03em;color:color-mix(in srgb,var(--warn) 70%,var(--ink))}
  .rz-ab ul.nal{list-style:none;padding:8px 12px}
  .rz-ab ul.nal li{position:relative;padding:4px 0 4px 24px;font-size:15px}
  .rz-ab ul.nal li + li{border-top:1px dashed var(--line)}
  .rz-ab ul.nal li::before{content:"";position:absolute;left:4px;top:11px;width:8px;height:8px;border-radius:50%;background:var(--warn)}
  .rz-ab .rz-nada{color:var(--muted);font-size:15px}
  /* Resto de bloques: misma pinta de «tarjeta» que Próxima / A tener en cuenta / Plan */
  .rz .fcard{border-radius:12px;overflow:hidden}
  .rz .fcard > .fh{padding:12px 12px 12px 16px;min-height:68px;gap:12px;align-items:center}
  .rz .fcard .ficon{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:color-mix(in srgb,var(--cc) 14%,var(--surface));color:var(--cc)}
  .rz .fcard .ficon svg{width:20px;height:20px}
  .rz .fcard .fx-tt{min-width:0;flex:1}
  .rz .fcard .fx-tt h2{font-size:17px;line-height:1.2}
  .rz .fcard .fx-tt small{display:block;margin-top:4px;font-size:13px;line-height:1.35;font-weight:600;color:color-mix(in srgb,var(--ink) 72%,var(--surface))}
  .rz .fcard .fx-tt small b{color:var(--cc)}
  .rz .fcard .rz-mini{display:block;height:6px;border-radius:3px;background:var(--surface-2);margin-top:4px;max-width:220px;overflow:hidden}
  .rz .fcard .rz-mini i{display:block;height:100%;border-radius:3px;background:var(--cc)}
  .rz .fcard > .fb{padding:0 16px 16px}
  .rz [data-rz="criterios"] .fh .fmeta{display:none}
  .rz .fcard.pleg > .fh{cursor:pointer}
  .rz .fcard.pleg > .fh:hover{background:color-mix(in srgb,var(--cc) 5%,var(--surface))}
  /* Calendario más compacto: próximos arriba, mes pequeño */
  .rz [data-rz="agenda"] > .fb{display:flex;flex-direction:column;gap:12px}
  .rz [data-rz="agenda"] .ag-prox{order:-1}
  .rz [data-rz="agenda"] .ag-d{aspect-ratio:auto;height:36px;min-height:0;border-radius:8px;font-size:13px}
  .rz [data-rz="agenda"] .ag-grid{gap:4px}
  /* Tendencias articulares: bloque propio, bien visible */
  .rz .tendc{margin:0;padding:12px 52px 16px 16px;border:1px solid color-mix(in srgb,#4341EC 35%,var(--line));border-left:6px solid #4341EC;border-radius:12px;background:color-mix(in srgb,#4341EC 5%,var(--surface))}
  .rz .tendc .tdh{margin:0 0 8px;gap:8px;flex-wrap:nowrap}
  .rz .tendc .tdh > b,.rz .tendc .tdh > .small{display:none}
  .rz .tendc .rz-th{display:flex;align-items:center;gap:8px;flex:1;min-width:0}
  .rz .tendc .rz-th .i{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:#4341EC;color:#fff}
  .rz .tendc .rz-th h2{margin:0;font-size:20px;line-height:1.15}
  .rz .tendc .rz-th .n{flex:none;min-width:28px;height:28px;padding:0 8px;border-radius:12px;background:#4341EC;color:#fff;font-weight:800;font-size:15px;display:grid;place-items:center}
  .rz .tendc .tdh .btn{flex:none}
  .rz .tendc .tdr{background:var(--surface);border:1px solid color-mix(in srgb,#4341EC 22%,var(--line));border-left:4px solid #4341EC;border-radius:12px;padding:8px 12px;margin-top:8px;flex-wrap:wrap}
  .rz .tendc .tdt b{font-size:15px;line-height:1.35}
  .rz .tendc .tdz{font-size:13px;padding:4px 8px}
  .rz .tendc .tdd i{width:11px;height:11px}
  .rz .tendc .rz-tleg{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:8px;font-size:13px;color:var(--muted)}
  .rz .tendc .rz-tleg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:4px;vertical-align:-1px}
  .rz .tendc .rz-tvac{margin:0;font-size:15px;color:var(--muted);line-height:1.4}
  @media (max-width:719px){ .rz .tendc{padding-right:12px} .rz .tendc .tdh{margin-right:40px;flex-wrap:wrap} }
  @media (max-width:719px){ .rz-aten{padding-right:12px} .rz-ah{margin-right:40px} }`;
  document.head.appendChild(st);

  /* ---------- orden por entrenador ---------- */
  // { c0: [...], c1: [...] }: dos columnas independientes (mover un bloque no recoloca los demás)
  function orden() { const o = ((S.config || {}).resumenOrden || {})[yoKey()]; return o && Array.isArray(o.c0) && Array.isArray(o.c1) ? o : null; }
  async function guardarOrden(ids) {
    if (!S.config) { toast("Aún no se ha cargado la configuración"); return; }
    const todos = { ...((S.config || {}).resumenOrden || {}) };
    if (ids) todos[yoKey()] = ids; else delete todos[yoKey()];
    S.config = { ...S.config, resumenOrden: todos };
    try { await write("config/app", S.config); } catch (e) {}
  }

  /* ---------- montar la cuadrícula ---------- */
  function visibleCard(c, k) {
    const oc = (c && c.bloquesOcultos) || {};
    if (oc[k] === true) return false;
    if (k === "resumen" && !((c && c.resumenes) || []).length) return false;
    return true;
  }
  function asa(id, nombre, abs) {
    const b = document.createElement("button"); b.type = "button"; b.className = "rz-grip" + (abs ? " abs" : ""); b.dataset.rz = id;
    b.setAttribute("aria-label", `Mover el bloque ${nombre}. Arrástralo o usa las flechas`); b.title = "Arrastra para colocar el bloque (se guarda para todos tus clientes)";
    b.innerHTML = GRIP; return b;
  }
  function atencion(now) {
    const nojo = now && now.querySelector(".nojo");
    const sec = document.createElement("section"); sec.className = "card rz-aten"; sec.dataset.rz = "aten"; sec.setAttribute("aria-label", "A tener en cuenta");
    let n = 0;
    if (nojo) {
      n += nojo.querySelectorAll(".favdue").length + nojo.querySelectorAll(".zrow .ztag, .zrow > span").length + nojo.querySelectorAll("ul.nal li").length;
      if (!n) n = [...nojo.children].filter(x => !x.classList.contains("nk") && !/^\s*nada\b/i.test(x.textContent || "")).length;
    }
    sec.classList.toggle("ok", !n);
    sec.innerHTML = `<div class="rz-ah"><span class="i" aria-hidden="true">${n ? (ic("alert", 18) || "!") : (ic("check", 18) || "✓")}</span><h2>A tener en cuenta</h2>${n ? `<span class="n" aria-label="${n} cosas">${n}</span>` : ""}</div><div class="rz-ab"></div>`;
    const body = sec.querySelector(".rz-ab");
    if (nojo && n) { [...nojo.childNodes].forEach(x => body.appendChild(x)); nojo.remove(); }
    else { if (nojo) nojo.remove(); body.innerHTML = `<p class="rz-nada">Nada pendiente para la próxima sesión.</p>`; }
    return sec;
  }

  /* ---------- lo importante de cada bloque, visible aunque esté plegado ---------- */
  const TIPO_EV = { carrera: "🏃 Carrera", medica: "🩺 Cita médica", viaje: "✈️ Viaje", otro: "📌" };
  const dias = f => Math.round((new Date(f + "T12:00:00") - new Date(today() + "T12:00:00")) / 864e5);
  function resumenDe(k, c, el) {
    try {
      if (k === "agenda") {
        const ev = (Array.isArray(c.eventos) ? c.eventos : []).filter(e => e && e.fecha && e.fecha >= today()).sort((a, b) => a.fecha.localeCompare(b.fecha))[0];
        if (!ev) return "Sin eventos próximos · apunta carreras, citas o viajes";
        const d = dias(ev.fecha);
        return `Próximo: <b>${esc(TIPO_EV[ev.tipo] || "📌")}${ev.titulo ? " · " + esc(ev.titulo) : ""}</b> · ${esc(fmt(ev.fecha))} (${d === 0 ? "hoy" : d === 1 ? "mañana" : `en ${d} días`})`;
      }
      if (k === "semana") {
        const lim = new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10);
        const H = sessionsOf(c.id).filter(x => x.estado === "hecha" && (x.fecha || "") >= lim && (x.fecha || "") <= today());
        if (!H.length) return "Esta semana aún no ha entrenado";
        const R = H.map(x => n((x.registro || {}).rpe)).filter(x => x !== null);
        return `<b>${H.length} sesi${H.length > 1 ?"ones":"ón"}</b> en los últimos 7 días${R.length ? ` · RPE medio ${String(Math.round(R.reduce((a, b) => a + b, 0) / R.length * 10) / 10).replace(".", ",")}` : ""}`;
      }
      if (k === "criterios") {
        const meta = (el.querySelector(".fmeta") || {}).textContent || ""; const m = /(\d+)\s*\/\s*(\d+)/.exec(meta);
        if (!m) return "";
        const a = +m[1], b = +m[2];
        return `<b>${a} de ${b}</b> cumplidos${a >= b ? " · ¡lista para subir de fase!" : ` · le falta${b - a > 1 ? "n" : ""} ${b - a}`}<span class="rz-mini"><i style="width:${b ? Math.round(a / b * 100) : 0}%"></i></span>`;
      }
      if (k === "resumen") { const R = c.resumenes || []; const u = R[R.length - 1]; return u ? `Versión ${R.length} · ${esc(fmt(u.fecha))}` : ""; }
    } catch (e) {}
    return "";
  }
  function pintarResumenes(c, rz) {
    rz.querySelectorAll(".rz-col > .fcard[data-rz]").forEach(el => {
      const k = el.dataset.rz; const sm = el.querySelector(":scope > .fh .fx-tt small"); if (!sm) return;
      const t = resumenDe(k, c, el); if (!t) return;
      if (!sm.dataset.orig) { sm.dataset.orig = sm.textContent; sm.title = sm.textContent; }
      sm.innerHTML = t;
    });
  }
  function pintarTendencias(c, tend) {
    if (!tend || tend.querySelector(".rz-th")) return;
    const tdh = tend.querySelector(".tdh"); if (!tdh) return;
    const nAct = tend.querySelectorAll(":scope > .tdr").length;
    tdh.insertAdjacentHTML("afterbegin", `<div class="rz-th"><span class="i" aria-hidden="true">${ic("trend", 18) || "↗"}</span><h2>Tendencias articulares</h2>${nAct ? `<span class="n" aria-label="${nAct} activas">${nAct}</span>` : ""}</div>`);
    if (nAct) [...tend.querySelectorAll(":scope > .tdr")].pop().insertAdjacentHTML("afterend", `<div class="rz-tleg"><span>Últimas sesiones:</span><span><i style="background:var(--ok)"></i>controlada</span><span><i style="background:var(--bad)"></i>aparece</span></div>`);
    else tdh.insertAdjacentHTML("afterend", `<p class="rz-tvac">Ninguna activa. Anota lo que veas en sala (p. ej. «la rodilla se le va hacia dentro al bajar»): aquí o en Registrar con «Nota · Tendencia».</p>`);
  }

  /* una columna sin bloques a la vista no deja hueco */
  function una(rz) {
    const C = colsDe(rz); const v = C.map(col => !visiblesDe(col).length);
    C.forEach((col, i) => col.classList.toggle("rz-vacia", v[i])); rz.classList.toggle("rz-una", v[0] !== v[1]);
  }

  function montar() {
    const m = document.getElementById("main"); if (!m) return;
    const c = S.draft && S.draft.scope === "client" ? S.draft.data : null;
    const g = m.querySelector(":scope > .fgrid");
    if (S.view !== "cliente" || !c || c.tipo === "canjeo" || !g) return;
    const enRes = (S.fxTab || "res") === "res";
    let rz = m.querySelector(":scope > .rz");
    if (!rz) {
      rz = document.createElement("div"); rz.className = "rz";
      const tabs = m.querySelector(":scope > .fx-tabs"); if (tabs) tabs.after(rz); else g.before(rz);
    }
    // piezas
    const piezas = {};
    const now = m.querySelector(":scope > .card.now");
    if (now) { now.dataset.rz = "prox"; piezas.aten = atencion(now); piezas.prox = now; }
    const plan = m.querySelector(":scope > .card.pmv"); if (plan) { plan.dataset.rz = "plan"; piezas.plan = plan; }
    const tend = m.querySelector(":scope > .tendc"); if (tend) { tend.dataset.rz = "tend"; piezas.tend = tend; }
    g.querySelectorAll(".fcard[data-card]").forEach(cd => { const k = cd.dataset.card; if (OTRAS.includes(k)) return; cd.dataset.rz = k; piezas[k] = cd; });
    rz.querySelectorAll(".rz-col > [data-rz]").forEach(x => { if (!piezas[x.dataset.rz]) piezas[x.dataset.rz] = x; });
    // «Próxima sesión», arriba y a todo el ancho: no se arrastra
    let top = rz.querySelector(":scope > .rz-top");
    if (!top) { top = document.createElement("div"); top.className = "rz-top"; rz.prepend(top); }
    if (piezas.prox) {
      const fase = piezas.prox.querySelector(":scope > .nfase"), ult = piezas.prox.querySelector(".nmain > .nlast"); if (fase && ult) fase.prepend(ult);
      piezas.prox.classList.remove("fx-off"); top.replaceChildren(piezas.prox); delete piezas.prox;
    }
    // columnas
    let cols = [...rz.querySelectorAll(":scope > .rz-col")];
    if (cols.length !== 2) { rz.querySelectorAll(":scope > .rz-col").forEach(x => x.remove()); cols = [0, 1].map(i => { const d = document.createElement("div"); d.className = "rz-col"; d.dataset.col = i; rz.appendChild(d); return d; }); }
    // orden: el del entrenador; lo nuevo, en su columna de serie
    const mio = orden() || { c0: DEF0, c1: DEF1 };
    const usados = new Set();
    const lista = [mio.c0.filter(k => piezas[k]), mio.c1.filter(k => piezas[k])];
    lista.flat().forEach(k => usados.add(k));
    Object.keys(piezas).forEach(k => { if (usados.has(k)) return; (DEF0.includes(k) ? lista[0] : lista[1]).push(k); });
    lista.forEach((L, ci) => L.forEach(k => {
      const el = piezas[k]; cols[ci].appendChild(el);
      el.classList.remove("fx-off");
      el.classList.toggle("rz-off", el.classList.contains("fcard") ? !visibleCard(c, k) : false);
      if (!el.querySelector(":scope .rz-grip")) {
        const fh = el.classList.contains("fcard") && el.querySelector(":scope > .fh");
        if (fh) { const fold = fh.querySelector(".fold"); const a = asa(k, (FCARDS[k] || {}).t || k, false); fold ? fold.before(a) : fh.appendChild(a); }
        else el.appendChild(asa(k, NOMBRE[k] || k, true));
      }
    }));
    una(rz); pintarResumenes(c, rz); pintarTendencias(c, piezas.tend);
    // pie con la explicación y volver al orden de serie
    let pie = rz.querySelector(":scope > .rz-pie");
    if (!pie) { pie = document.createElement("div"); pie.className = "rz-pie"; }
    pie.innerHTML = `<span>Arrastra el asa ${GRIP.replace('width="14" height="18"', 'width="10" height="13"')} para colocar los bloques a tu gusto. El orden es tuyo y vale para todos tus clientes.</span>${orden() ? `<button type="button" class="linkbtn" data-act="rz-reset">Volver al orden de serie</button>` : ""}`;
    rz.appendChild(pie);
    rz.classList.toggle("fx-off", !enRes);
    // si todo el Resumen está en la cuadrícula, no es «pestaña vacía»
    if (enRes) {
      const vac = m.querySelector(":scope > .fx-vacio"); const visibles = [...rz.querySelectorAll(".rz-col > [data-rz], .rz-top > [data-rz]")].some(x => !x.classList.contains("rz-off"));
      if (vac && visibles) vac.remove();
      const quedan = [...g.querySelectorAll(".fcard")].some(x => !x.classList.contains("fx-off"));
      g.classList.toggle("fx-off", !quedan);
    }
  }

  /* ---------- arrastrar: el bloque sigue al dedo y un hueco marca dónde caerá ---------- */
  let D = null;
  const colsDe = rz => [...rz.querySelectorAll(":scope > .rz-col")];
  const visiblesDe = col => [...col.children].filter(x => x.dataset.rz && !x.classList.contains("rz-off") && (!D || x !== D.el));
  const idsCol = col => [...col.children].filter(x => x.dataset.rz).map(x => x.dataset.rz);
  // «prox» se sigue guardando la primera: si se quita este cambio, vuelve a su sitio
  const ordenDe = rz => { const C = colsDe(rz); return { c0: ["prox", ...idsCol(C[0])], c1: idsCol(C[1]) }; };
  const mismo = (a, b) => a.c0.join() === b.c0.join() && a.c1.join() === b.c1.join();
  function destino(x, y) {
    const C = colsDe(D.rz); const r0 = C[0].getBoundingClientRect(), r1 = C[1].getBoundingClientRect();
    const lado = Math.abs(r0.left - r1.left) > 20; // dos columnas una al lado de otra
    const phH = D.ph.getBoundingClientRect().height + 14;
    // posición «como si el hueco no estuviera», para que no baile
    const mid = t => { const r = t.getBoundingClientRect(); let top = r.top; if (D.ph.parentElement === t.parentElement && (D.ph.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING)) top -= phH; return top + r.height / 2; };
    let col;
    if (lado) col = x < (r0.right + r1.left) / 2 ? C[0] : C[1];
    else { // apiladas (móvil): una sola lista
      const todos = [...visiblesDe(C[0]), ...visiblesDe(C[1])];
      const t = todos.find(t => y < mid(t)); return t ? { col: t.parentElement, antes: t } : { col: C[1], antes: null };
    }
    const t = visiblesDe(col).find(t => y < mid(t));
    return { col, antes: t || null };
  }
  document.addEventListener("pointerdown", ev => {
    const h = ev.target.closest && ev.target.closest(".rz-grip"); if (!h) return;
    const el = h.closest(".rz-col > [data-rz]"); if (!el) return;
    ev.preventDefault(); try { h.setPointerCapture(ev.pointerId); } catch (e) {}
    D = { el, rz: el.closest(".rz"), antes: ordenDe(el.closest(".rz")), x: ev.clientX, y: ev.clientY, mov: false };
  });
  document.addEventListener("pointermove", ev => {
    if (!D) return;
    if (!D.mov) {
      if (Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 6) return;
      D.mov = true; const r = D.el.getBoundingClientRect();
      D.dx = ev.clientX - r.left; D.dy = ev.clientY - r.top;
      D.ph = document.createElement("div"); D.ph.className = "rz-ph"; D.ph.style.height = Math.min(r.height, innerHeight * 0.7) + "px";
      D.el.before(D.ph);
      document.body.classList.add("rz-dragging"); // antes de medir: si había una sola columna a la vista, vuelven las dos
      const w = Math.min(r.width, D.ph.parentElement.getBoundingClientRect().width); D.dx = Math.min(D.dx, w - 24);
      D.el.classList.add("rz-drag"); D.el.style.width = w + "px";
    }
    D.el.style.left = (ev.clientX - D.dx) + "px"; D.el.style.top = (ev.clientY - Math.min(D.dy, 40)) + "px";
    const d = destino(ev.clientX, ev.clientY);
    if (d.antes) { if (D.ph.nextElementSibling !== d.antes || D.ph.parentElement !== d.col) d.antes.before(D.ph); }
    else if (D.ph.parentElement !== d.col || d.col.lastElementChild !== D.ph) {
      // al final de la columna (pero antes de los ocultos y del bloque arrastrado)
      d.col.appendChild(D.ph);
    }
    if (ev.clientY < 80) window.scrollBy(0, -14); else if (ev.clientY > innerHeight - 80) window.scrollBy(0, 14);
  }, { passive: true });
  function soltar() {
    if (!D) return; const d = D; D = null;
    document.body.classList.remove("rz-dragging");
    if (!d.mov) return;
    d.ph.replaceWith(d.el); d.el.classList.remove("rz-drag"); d.el.style.width = d.el.style.left = d.el.style.top = "";
    una(d.rz); const ahora = ordenDe(d.rz);
    if (mismo(ahora, d.antes)) return;
    guardarOrden(ahora);
    toastUndo("Orden guardado para todos tus clientes", () => { guardarOrden(d.antes); render(); });
  }
  document.addEventListener("pointerup", soltar); document.addEventListener("pointercancel", soltar);
  // teclado: ↑/↓ dentro de su columna, ←/→ a la otra columna
  document.addEventListener("keydown", ev => {
    const h = ev.target.closest && ev.target.closest(".rz-grip"); if (!h) return;
    const k = ev.key; if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(k)) return;
    ev.preventDefault();
    const el = h.closest(".rz-col > [data-rz]"); const rz = el.closest(".rz"); const C = colsDe(rz); const col = el.parentElement;
    if (k === "ArrowUp" || k === "ArrowDown") {
      const L = visiblesDe(col); const i = L.indexOf(el); const j = k === "ArrowUp" ? i - 1 : i + 1; if (j < 0 || j >= L.length) return;
      if (j < i) L[j].before(el); else L[j].after(el);
    } else {
      const otra = C[k === "ArrowLeft" ? 0 : 1]; if (otra === col) return;
      const i = visiblesDe(col).indexOf(el); const L = visiblesDe(otra); if (L[i]) L[i].before(el); else otra.appendChild(el);
    }
    una(rz); h.focus(); guardarOrden(ordenDe(rz));
  });
  A["rz-reset"] = () => { const antes = orden(); guardarOrden(null); render(); toastUndo("Vuelve el orden de serie", () => { guardarOrden(antes); render(); }); };

  /* ---------- enganches ---------- */
  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { montar(); } catch (e) { console.error(e); } return r; }; })(render);
  if (A["fx-tab"]) A["fx-tab"] = (function (prev) { return function (el) { const r = prev(el); try { montar(); } catch (e) { console.error(e); } return r; }; })(A["fx-tab"]);
  window.DMresumen = { montar, orden };
})();
