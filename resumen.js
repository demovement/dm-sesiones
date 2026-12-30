/* DE MOVEMENT book · Resumen del cliente en Bento Grid
   - La pestaña Resumen de la ficha es una sola cuadrícula. «Próxima sesión» va siempre la primera; el resto son bloques que se ordenan.
   - `colocar()` reparte los bloques con sus alturas reales para que no queden huecos:
       ≥1024 px, 6 columnas: «Próxima sesión» ocupa 4 y el primer bloque de la lista 2, a su lado. El plan, las sesiones del mes y cualquier bloque muy alto ocupan 4
       y a su lado se apilan los siguientes hasta igualar su altura. Lo que queda va en filas de 3, de 2 o de 1.
       720–1023 px, 2 columnas (próxima, plan y sesiones a todo el ancho). En el móvil, una.
   - Un bloque plegado enseña su «cara» (`.rz-cara`): próximos eventos, días entrenados, criterios que faltan, últimas marcas.
   - Se arrastra por el asa ⠿: el bloque ocupa el sitio del que se marca al pasar por encima. Con el teclado, las flechas lo mueven un puesto.
     El orden es de cada entrenador: config.resumenOrden[entrenador].b. Los campos c0/c1 (las dos columnas de antes) se conservan para poder volver atrás.
   - Los bloques que se quitan por cliente con «Bloques» siguen funcionando igual. */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  const nrm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
  const yoKey = () => nrm(window.dmYo ? dmYo() : "") || "_";
  const DEF = ["aten", "plan", "mes", "marcas", "agenda", "tend", "semana", "criterios", "resumen", "sust"];
  const OTRAS = ["sesiones", "estimulos", "diario", "evolucion", "contexto", "niveles", "drive", "canjeo"]; // fichas de otras pestañas
  const NOMBRE = { aten: "A tener en cuenta", plan: "Plan mes a mes", mes: "Sesiones del mes", tend: "Tendencias articulares" };
  const GRIP = `<svg width="14" height="18" viewBox="0 0 12 16" fill="currentColor" aria-hidden="true"><circle cx="3" cy="3" r="1.5"/><circle cx="9" cy="3" r="1.5"/><circle cx="3" cy="8" r="1.5"/><circle cx="9" cy="8" r="1.5"/><circle cx="3" cy="13" r="1.5"/><circle cx="9" cy="13" r="1.5"/></svg>`;

  const st = document.createElement("style");
  st.textContent = `
  .rz{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;margin:0 0 16px;align-items:stretch}
  @media (min-width:720px){ .rz{grid-template-columns:repeat(2,minmax(0,1fr))} }
  @media (min-width:1024px){ .rz{grid-template-columns:repeat(6,minmax(0,1fr))} }
  .rz.rz-mide{align-items:start}
  .rz > [data-rz]{position:relative}
  .rz-ph{border:2px dashed var(--accent);border-radius:12px;background:color-mix(in srgb,var(--accent) 7%,transparent)}
  .rz > .rz-meta{outline:3px solid var(--accent);outline-offset:2px;border-radius:12px}
  .rz .tendc{padding-right:52px}
  .rz > *{margin:0!important;min-width:0}
  .rz .rz-off{display:none!important}
  .rz .cdrag{display:none!important}
  .rz-grip{flex:none;width:40px;height:40px;display:inline-grid;place-items:center;border:0;border-radius:12px;background:transparent;color:var(--muted);cursor:grab;touch-action:none;opacity:.7}
  .rz-grip:hover,.rz-grip:focus-visible{opacity:1;background:var(--surface-2)}
  .rz-grip.abs{position:absolute;top:6px;right:6px;z-index:3}
  .rz .rz-drag{position:fixed!important;z-index:60;pointer-events:none;opacity:.95;box-shadow:0 18px 40px rgba(0,0,0,.22);transform:rotate(.6deg);max-height:70vh;overflow:hidden}
  body.rz-dragging{user-select:none;-webkit-user-select:none;cursor:grabbing}
  .rz-cara{padding:0 16px 16px;font-size:15px}
  /* la cara ya lo cuenta: sin etiqueta ni botón repetidos en la cabecera */
  .rz .fcard:is([data-rz="agenda"],[data-rz="marcas"]).pleg > .fh :is(.fmeta,.mk-fhc),.rz .fcard[data-rz="marcas"] > .fh .fmeta{display:none!important}
  .rz-cara .rz-nada{margin:0;color:var(--muted)}
  .rz-cara > ul > li:first-child{border-top:0;padding-top:0}
  .rz-cara > ul{list-style:none;margin:0;padding:0}
  .rz-cara li{display:flex;gap:12px;align-items:baseline;padding:8px 0;border-top:1px solid var(--line);line-height:1.35}
  .rz-cara li > span{flex:1;min-width:0;overflow-wrap:anywhere}
  .rz-cara li > small{flex:none;font-size:13px;color:var(--muted)}
  .rz-cara .rz-dias{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
  .rz-dias > span{display:grid;justify-items:center;gap:4px;font-size:13px;color:var(--muted)}
  .rz-dias i{width:100%;height:28px;border-radius:8px;display:grid;place-items:center;background:var(--surface-2);font-style:normal;font-weight:700;font-variant-numeric:tabular-nums}
  .rz-dias .si i{background:var(--vis-acc-fill,var(--accent));color:var(--vis-acc-fill-ink,#fff)}
  .rz-dias .si{color:var(--ink);font-weight:700}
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
  .rz .card.now .stepper{overflow-x:auto;scrollbar-width:none;container-type:inline-size}
  @container (max-width:440px){.rz .card.now .step:not(.cur) .lbl{visibility:hidden}.rz .card.now .step.cur .lbl{white-space:nowrap}} /* sin sitio, solo el nombre de su fase */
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
  const propio = () => ((S.config || {}).resumenOrden || {})[yoKey()] || null;
  // lista única; quien ya tenía sus dos columnas las conserva, una detrás de otra
  function orden() { const o = propio(); if (!o) return null; const L = Array.isArray(o.b) ? o.b : Array.isArray(o.c0) && Array.isArray(o.c1) ? [...o.c0, ...o.c1] : null; return L && L.filter(k => k !== "prox"); }
  const copia = o => (o ? JSON.parse(JSON.stringify(o)) : null);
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
    rz.querySelectorAll(":scope > .fcard[data-rz]").forEach(el => {
      const k = el.dataset.rz; const sm = el.querySelector(":scope > .fh .fx-tt small"); if (!sm) return;
      const t = resumenDe(k, c, el); if (!t) return;
      if (!sm.dataset.orig) { sm.dataset.orig = sm.textContent; sm.title = sm.textContent; }
      sm.innerHTML = t;
    });
  }
  /* cara de un bloque plegado: lo que se quiere saber sin abrirlo */
  function caraDe(k, c) {
    if (k === "marcas") return window.DMmarcas && DMmarcas.cara ? DMmarcas.cara(c) : "";
    if (k === "agenda") {
      const L = (Array.isArray(c.eventos) ? c.eventos : []).filter(e => e && e.fecha && e.fecha >= today()).map(e => ({ f: e.fecha, t: e.titulo || (TIPO_EV[e.tipo] || "Evento").replace(/^[^A-Za-zÀ-ÿ]+/, "") || "Evento", ev: true }))
        .concat(sessionsOf(c.id).filter(s => s.estado === "plan" && s.fecha >= today()).map(s => ({ f: s.fecha, t: s.plantilla || "Sesión" }))).sort((a, b) => a.f.localeCompare(b.f));
      const v = L.slice(0, 3), ev = L.find(e => e.ev); if (ev && !v.includes(ev)) v[v.length - 1] = ev; // el próximo evento siempre sale
      return v.length ? `<ul>${v.map(e => `<li><span>${e.ev ? `<b>${esc(e.t)}</b>` : esc(e.t)}</span><small>${esc(fmt(e.f))}</small></li>`).join("")}</ul>` : `<p class="rz-nada">Sin sesiones ni citas próximas.</p>`;
    }
    if (k === "semana") {
      const H = sessionsOf(c.id).filter(x => x.estado === "hecha"); const D7 = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
      return `<div class="rz-dias" role="img" aria-label="Días entrenados: ${esc(D7.filter(f => H.some(x => x.fecha === f)).map(f => fmt(f)).join(", ") || "ninguno")}">${D7.map(f => { const x = H.filter(y => y.fecha === f), d = new Date(f + "T12:00:00"); return `<span class="${x.length ? "si" : ""}">${"DLMXJVS"[d.getDay()]}<i>${d.getDate()}</i></span>`; }).join("")}</div>`;
    }
    if (k === "criterios") {
      const L = criteriosFor(c).filter((_, i) => !critOk(c, i)).map(critText); return L.length ? `<ul>${L.slice(0, 3).map(t => `<li><span>${esc(t)}</span></li>`).join("")}</ul>` : "";
    }
    if (k === "resumen") { const u = (c.resumenes || []).slice(-1)[0]; const t = String((u && (u.texto || u.txt)) || "").replace(/[#*_]/g, "").replace(/\s+/g, " ").trim(); return t ? `<p style="margin:0;line-height:1.45">${esc(t.slice(0, 160))}${t.length > 160 ? "…" : ""}</p>` : ""; }
    return "";
  }
  function pintarCaras(c, rz) {
    rz.querySelectorAll(":scope > .fcard[data-rz]").forEach(el => {
      const v = el.querySelector(":scope > .rz-cara"); if (v) v.remove(); if (!el.classList.contains("pleg")) return;
      let h = ""; try { h = caraDe(el.dataset.rz, c); } catch (e) { console.error(e); } if (h) el.insertAdjacentHTML("beforeend", `<div class="rz-cara">${h}</div>`);
    });
  }
  function pintarTendencias(c, tend) {
    if (!tend || tend.querySelector(".rz-th")) return;
    const tdh = tend.querySelector(".tdh"); if (!tdh) return;
    const nAct = tend.querySelectorAll(":scope > .tdr").length;
    tdh.insertAdjacentHTML("afterbegin", `<div class="rz-th"><span class="i" aria-hidden="true">${ic("trend", 18) || "↗"}</span><h2>Tendencias articulares</h2>${nAct ? `<span class="n" aria-label="${nAct} activas">${nAct}</span>` : ""}</div>`);
    if (nAct) [...tend.querySelectorAll(":scope > .tdr")].pop().insertAdjacentHTML("afterend", `<div class="rz-tleg"><span>Últimas sesiones:</span><span><i style="background:var(--ok)"></i>controlada</span><span><i style="box-sizing:border-box;border:2px solid var(--bad)"></i>aparece</span></div>`);
    else tdh.insertAdjacentHTML("afterend", `<p class="rz-tvac">Ninguna activa.</p>`);
  }

  /* ---------- colocación: sin huecos, con las alturas reales ---------- */
  const bloques = rz => [...rz.children].filter(x => x.dataset.rz && x.dataset.rz !== "prox" && !x.classList.contains("rz-off"));
  const ANCHOS = ["plan", "mes"]; // siempre 4 columnas
  function colocar(rz) {
    if (!rz || rz.classList.contains("fx-off") || !rz.offsetWidth) return;
    const prox = rz.querySelector(':scope > [data-rz="prox"]'), L = bloques(rz), G = 16;
    const pon = (el, col, fila) => { el.style.gridColumn = col; el.style.gridRow = fila || ""; };
    if (innerWidth < 720) { [prox, ...L].forEach(el => el && pon(el, "")); return; }
    if (innerWidth < 1024) {
      if (prox) pon(prox, "1/-1"); let par = 0;
      L.forEach((el, i) => { if (ANCHOS.includes(el.dataset.rz)) { pon(el, "1/-1"); par = 0; return; } const sig = L[i + 1]; const solo = !par && (!sig || ANCHOS.includes(sig.dataset.rz)); pon(el, solo ? "1/-1" : "span 1"); par = solo ? 0 : 1 - par; });
      return;
    }
    // medir a su ancho natural (4 columnas los grandes, 2 los demás)
    rz.classList.add("rz-mide"); L.forEach(el => pon(el, ANCHOS.includes(el.dataset.rz) ? "span 4" : "span 2"));
    const alto = new Map(L.map(el => [el, el.offsetHeight])); const grandes = new Set(L.filter(el => ANCHOS.includes(el.dataset.rz) || alto.get(el) > 560));
    grandes.forEach(el => { if (!ANCHOS.includes(el.dataset.rz)) pon(el, "span 4"); }); grandes.forEach(el => alto.set(el, el.offsetHeight));
    rz.classList.remove("rz-mide");
    let fila = 1; const Q = L.slice();
    if (prox) { const i = Q.findIndex(el => !grandes.has(el)); const lado = i >= 0 ? Q.splice(i, 1)[0] : null; pon(prox, lado ? "1/span 4" : "1/-1", 1); if (lado) pon(lado, "5/span 2", 1); fila = 2; }
    let cola = [];
    const filas = () => { while (cola.length) { const k = cola.length; const nf = k === 1 ? 1 : k === 2 || k === 4 ? 2 : 3; const w = 6 / nf; cola.splice(0, nf).forEach((el, j) => pon(el, `${j * w + 1}/span ${w}`, fila)); fila++; } };
    while (Q.length) {
      const el = Q.shift(); if (!grandes.has(el)) { cola.push(el); continue; }
      filas(); const lado = []; let h = 0;
      for (;;) { const i = Q.findIndex(x => !grandes.has(x)); if (i < 0 || (lado.length && h + G + alto.get(Q[i]) / 2 > alto.get(el))) break; h += alto.get(Q[i]) + (lado.length ? G : 0); lado.push(Q.splice(i, 1)[0]); } // los pequeños que siguen, aunque haya otro grande en medio
      const m = Math.max(1, lado.length); pon(el, lado.length ? "1/span 4" : "1/-1", `${fila}/span ${m}`); lado.forEach((x, j) => pon(x, "5/span 2", fila + j)); fila += m;
    }
    filas();
  }
  let rT = 0; addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(() => { if (!D) colocar(document.querySelector("#main > .rz")); }, 80); });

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
    for (const k of ["plan", "mes"]) { const x = m.querySelector(`:scope > .card.pmv-${k}`); if (x) { x.dataset.rz = k; piezas[k] = x; } }
    const tend = m.querySelector(":scope > .tendc"); if (tend) { tend.dataset.rz = "tend"; piezas.tend = tend; }
    g.querySelectorAll(".fcard[data-card]").forEach(cd => { const k = cd.dataset.card; if (OTRAS.includes(k)) return; cd.dataset.rz = k; piezas[k] = cd; });
    rz.querySelectorAll(":scope > [data-rz]").forEach(x => { if (!piezas[x.dataset.rz]) piezas[x.dataset.rz] = x; });
    // «Próxima sesión», siempre la primera: no se arrastra
    if (piezas.prox) {
      const fase = piezas.prox.querySelector(":scope > .nfase"), ult = piezas.prox.querySelector(".nmain > .nlast"); if (fase && ult) fase.prepend(ult);
      piezas.prox.classList.remove("fx-off"); const v = rz.querySelector(':scope > [data-rz="prox"]'); if (v && v !== piezas.prox) v.remove(); rz.prepend(piezas.prox); delete piezas.prox;
    }
    // orden: el del entrenador; lo nuevo, detrás de lo que le precede de serie
    const L = (orden() || DEF).filter(k => piezas[k]);
    Object.keys(piezas).forEach(k => { if (L.includes(k)) return; const antes = DEF.slice(0, Math.max(0, DEF.indexOf(k))).reverse().find(x => L.includes(x)); L.splice(antes ? L.indexOf(antes) + 1 : L.length, 0, k); });
    L.forEach(k => {
      const el = piezas[k]; rz.appendChild(el);
      el.classList.remove("fx-off");
      el.classList.toggle("rz-off", el.classList.contains("fcard") ? !visibleCard(c, k) : false);
      if (!el.querySelector(":scope .rz-grip")) {
        const fh = el.classList.contains("fcard") && el.querySelector(":scope > .fh");
        if (fh) { const fold = fh.querySelector(".fold"); const a = asa(k, (FCARDS[k] || {}).t || k, false); fold ? fold.before(a) : fh.appendChild(a); }
        else el.appendChild(asa(k, NOMBRE[k] || k, true));
      }
    });
    pintarResumenes(c, rz); pintarCaras(c, rz); pintarTendencias(c, piezas.tend);
    // pie con la explicación y volver al orden de serie
    let pie = rz.querySelector(":scope > .rz-pie");
    if (!pie) { pie = document.createElement("div"); pie.className = "rz-pie"; }
    pie.innerHTML = `<span>Arrastra el asa ${GRIP.replace('width="14" height="18"', 'width="10" height="13"')} para colocar los bloques a tu gusto. El orden es tuyo y vale para todos tus clientes.</span>${orden() ? `<button type="button" class="linkbtn" data-act="rz-reset">Volver al orden de serie</button>` : ""}`;
    rz.appendChild(pie);
    rz.classList.toggle("fx-off", !enRes);
    // si todo el Resumen está en la cuadrícula, no es «pestaña vacía»
    if (enRes) {
      const vac = m.querySelector(":scope > .fx-vacio"); const visibles = [...rz.querySelectorAll(":scope > [data-rz]")].some(x => !x.classList.contains("rz-off"));
      if (vac && visibles) vac.remove();
      const quedan = [...g.querySelectorAll(".fcard")].some(x => !x.classList.contains("fx-off"));
      g.classList.toggle("fx-off", !quedan);
    }
    colocar(rz);
  }

  /* ---------- arrastrar: el bloque sigue al dedo y ocupa el sitio del que queda marcado ---------- */
  let D = null;
  const ids = rz => [...rz.children].filter(x => x.dataset.rz && x.dataset.rz !== "prox").map(x => x.dataset.rz);
  const guardaLista = rz => guardarOrden({ ...(propio() || {}), b: ids(rz) });
  const deshace = antes => () => { guardarOrden(antes); render(); };
  document.addEventListener("pointerdown", ev => {
    const h = ev.target.closest && ev.target.closest(".rz-grip"); if (!h) return;
    const el = h.closest(".rz > [data-rz]"); if (!el) return;
    ev.preventDefault(); try { h.setPointerCapture(ev.pointerId); } catch (e) {}
    D = { el, rz: el.closest(".rz"), x: ev.clientX, y: ev.clientY, mov: false, meta: null };
  });
  document.addEventListener("pointermove", ev => {
    if (!D) return;
    if (!D.mov) {
      if (Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 6) return;
      D.mov = true; const r = D.el.getBoundingClientRect(); D.dx = ev.clientX - r.left; D.dy = ev.clientY - r.top;
      D.ph = document.createElement("div"); D.ph.className = "rz-ph"; D.ph.style.cssText = `height:${r.height}px;grid-column:${D.el.style.gridColumn || "auto"};grid-row:${D.el.style.gridRow || "auto"}`;
      D.el.before(D.ph); document.body.classList.add("rz-dragging"); D.el.classList.add("rz-drag"); D.el.style.width = r.width + "px";
    }
    D.el.style.left = (ev.clientX - D.dx) + "px"; D.el.style.top = (ev.clientY - Math.min(D.dy, 40)) + "px";
    // la cuadrícula no se mueve mientras se arrastra: solo se marca el bloque cuyo sitio va a ocupar
    const t = bloques(D.rz).find(x => { if (x === D.el) return false; const r = x.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; }) || null;
    if (t !== D.meta) { if (D.meta) D.meta.classList.remove("rz-meta"); if (t) t.classList.add("rz-meta"); D.meta = t; }
    if (ev.clientY < 80) window.scrollBy(0, -14); else if (ev.clientY > innerHeight - 80) window.scrollBy(0, 14);
  }, { passive: true });
  function soltar(ev) {
    if (!D) return; const d = D; D = null;
    document.body.classList.remove("rz-dragging"); if (!d.mov) return;
    d.ph.replaceWith(d.el); d.el.classList.remove("rz-drag"); d.el.style.width = d.el.style.left = d.el.style.top = "";
    if (d.meta) d.meta.classList.remove("rz-meta");
    if (d.meta && ev.type === "pointerup") {
      const antes = copia(propio()); const baja = d.el.compareDocumentPosition(d.meta) & Node.DOCUMENT_POSITION_FOLLOWING; baja ? d.meta.after(d.el) : d.meta.before(d.el);
      guardaLista(d.rz); toastUndo("Orden guardado para todos tus clientes", deshace(antes));
    }
    colocar(d.rz); const pie = d.rz.querySelector(":scope > .rz-pie"); if (pie) d.rz.appendChild(pie);
  }
  document.addEventListener("pointerup", soltar); document.addEventListener("pointercancel", soltar);
  // teclado: ↑ o ← un puesto antes; ↓ o → un puesto después
  document.addEventListener("keydown", ev => {
    const h = ev.target.closest && ev.target.closest(".rz-grip"); if (!h) return;
    const k = ev.key; if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(k)) return;
    ev.preventDefault();
    const el = h.closest(".rz > [data-rz]"), rz = el.closest(".rz"), L = bloques(rz), i = L.indexOf(el), t = L[k === "ArrowUp" || k === "ArrowLeft" ? i - 1 : i + 1]; if (!t) return;
    L.indexOf(t) < i ? t.before(el) : t.after(el);
    colocar(rz); h.focus(); guardaLista(rz);
  });
  A["rz-reset"] = () => { const antes = copia(propio()); guardarOrden(null); render(); toastUndo("Vuelve el orden de serie", deshace(antes)); };

  /* ---------- enganches ---------- */
  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { montar(); } catch (e) { console.error(e); } return r; }; })(render);
  if (A["fx-tab"]) A["fx-tab"] = (function (prev) { return function (el) { const r = prev(el); try { montar(); } catch (e) { console.error(e); } return r; }; })(A["fx-tab"]);
  window.DMresumen = { montar, orden, colocar };
})();
