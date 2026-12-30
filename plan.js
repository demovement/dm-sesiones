/* DE MOVEMENT book · Plan mes a mes (bloque visual de la ficha, pestaña Resumen)
   - Meta a largo plazo arriba y aparte: se pone al principio y solo cambia cuando se consigue
     («✓ Conseguida» la guarda en «Conseguidas» con la fecha). No se repite cada mes.
   - Tira de meses (los anteriores, el actual y el siguiente): cada mes con su objetivo 🎯 y cuántas sesiones lleva.
     Los meses sin objetivo primario se marcan en ámbar.
   - Para el mes elegido: objetivo primario y secundarios (cada mes los suyos; «Copiar los de …» trae los del mes anterior)
     y una línea de sesiones: hechas (verde), planificadas, sin registrar (rojo) y huecos que faltan hasta su servicio.
     Dice por dónde va («Sesión 3 de 8 · próxima: jue 10») y cada sesión se abre con un toque.
   - Ratón (o foco del teclado) sobre una sesión: resumen del entreno (`#pmv-rv`, mismas filas que Diseñar, `DMvisDis.resumen`); vale también en los
     días con sesión del bloque Calendario. En táctil, el resumen sale en la hoja al tocarla (también en las hechas).
   - Tocar una sesión del mes: Diseñar / Registrar, cambiarla por otra plantilla (avisa de que se pierde la creada y ofrece pasarla
     a otro día) o moverla de día. Mantener pulsada y arrastrarla sobre otra: las dos intercambian el día. Todo con «Deshacer».
   - Objetivo principal del mes en grande (se cambia con ✎); meta a largo plazo en una línea.
   - «Cómo siguen sus sesiones»: «Progresar con sus cargas» o «Las cargas las pongo yo» (ciclo.auto) y «Empezar un entrenamiento nuevo»
     con una hoja que deja elegir plantilla y fecha y explica qué va a pasar (sustituye a la pregunta de ciclo-fin).
   - «Planificar mes» y los días habituales están en periodo.js.
   Sustituye a la tarjeta «Plan de …» de index.html. Datos: objetivos.mes[AAAA-MM] = {primario, secundarios},
   objetivos.largo = [texto], objetivos.largoLogrados = [{txt, fecha}]. */
(function () {
  "use strict";
  const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const MES3 = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const DN = { L: "Lun", M: "Mar", X: "Mié", J: "Jue", V: "Vie" };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const mesMas = (k, n) => { const d = new Date(k + "-15T12:00:00"); d.setMonth(d.getMonth() + n); return iso(d).slice(0, 7); };
  const nomMes = k => MES[+k.slice(5, 7) - 1] || k;
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const wd = f => ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"][new Date(f + "T12:00:00").getDay()];
  const cupo = c => (window.DMperiodo ? DMperiodo.cupo(c) : null);
  const delMes = (c, k) => sessionsOf(c.id).filter(s => s.fecha && s.fecha.slice(0, 7) === k && s.estado !== "cancelada" && !s.cancelada).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const corto = t => String(t || "").replace(/^[A-ZÁÉÍÓÚ]+\s*·\s*/, "");
  S.pmv = S.pmv || {};
  S.pmvEd = S.pmvEd || {}; // objetivo principal en edición (solo mientras la app está abierta)

  const st = document.createElement("style");
  st.textContent = `
  .pmv{padding:16px}
  .pmv-top{display:flex;align-items:center;gap:8px;margin-bottom:12px}
  .pmv-top h2{margin:0;font-size:20px;flex:1}
  .pmv-lp{border-radius:12px;padding:12px 12px;background:var(--accent-soft);border:1px solid color-mix(in srgb,var(--accent) 30%,var(--line));margin-bottom:12px}
  .pmv-lp-h{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 8px;font-weight:800;color:var(--accent);font-size:13px;text-transform:uppercase;letter-spacing:.04em;margin-bottom:8px}
  .pmv-lp-h small{text-transform:none;letter-spacing:0;font-weight:600;color:var(--muted)}
  .pmv-lpi{display:flex;align-items:center;gap:8px;padding:4px 0}
  .pmv-lpi + .pmv-lpi{border-top:1px dashed color-mix(in srgb,var(--accent) 25%,var(--line))}
  .pmv-lpi b{flex:1;min-width:0;font-size:17px;line-height:1.3;overflow-wrap:anywhere}
  .pmv-lpi .btn{min-height:40px;white-space:nowrap}
  .pmv-lpi .pmv-x{flex:none;width:40px;height:40px;border:0;background:transparent;color:var(--muted);border-radius:12px;cursor:pointer;font-size:15px}
  .pmv-lp input,.pmv-sec input{width:100%;min-height:44px;font:inherit;border:1px dashed var(--line);border-radius:12px;padding:0 12px;background:var(--surface);color:var(--ink)}
  .pmv-lp details{margin-top:8px;font-size:15px}
  .pmv-lp details summary{cursor:pointer;color:var(--muted);font-weight:650;min-height:32px;display:flex;align-items:center}
  .pmv-lp details li{margin:4px 0}
  .pmv-lp details small{color:var(--muted)}
  .pmv-ms{display:flex;gap:8px;overflow-x:auto;padding:4px 4px 8px 4px;margin:0 -4px 4px;scroll-snap-type:x proximity;scrollbar-width:thin}
  .pmv-m{flex:0 0 auto;min-width:68px;scroll-snap-align:center;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 8px 8px;border:1px solid var(--line);border-radius:12px;background:var(--surface);font:inherit;color:var(--ink);cursor:pointer}
  .pmv-m .n{font-weight:800;font-size:15px;text-transform:capitalize}
  .pmv-m .y{font-size:13px;color:var(--muted);font-weight:600;font-variant-numeric:tabular-nums}
  .pmv-m .bar{width:44px;height:5px;border-radius:3px;background:var(--surface-2);overflow:hidden;display:flex}
  .pmv-m .bar i{display:block;height:100%;background:var(--ok)}
  .pmv-m .bar u{display:block;height:100%;background:color-mix(in srgb,var(--accent) 45%,transparent);text-decoration:none}
  .pmv-m .o{position:absolute;top:3px;right:3px;width:10px;height:10px;border-radius:50%;box-sizing:border-box}
  .pmv-m{position:relative}
  .pmv-m .o.si{background:var(--ok)} .pmv-m .o.no{border:2px solid var(--warn)} /* con objetivo: lleno y con ✓; sin él: hueco */
  .pmv-m .o.si::before{content:"";position:absolute;left:3px;top:1px;width:2px;height:4px;border:solid var(--surface);border-width:0 2px 2px 0;transform:rotate(45deg)}
  .pmv-m.hoy .n::after{content:" ·";color:var(--accent)}
  .pmv-m[aria-pressed="true"]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--surface));box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 18%,transparent)}
  .pmv-mh{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin:4px 0 8px}
  .pmv-mh h3{margin:0;font-size:20px;text-transform:capitalize}
  .pmv-mh small{color:var(--muted);font-size:13px;font-weight:650}
  .pmv-obj{display:grid;gap:8px;margin-bottom:12px}
  .pmv-pri{border-left:5px solid var(--ok);border-radius:12px;background:color-mix(in srgb,var(--ok) 8%,var(--surface));padding:8px 12px}
  .pmv-pri.vacio{border-left-color:var(--warn);background:color-mix(in srgb,var(--warn) 9%,var(--surface))}
  .pmv-pri label{display:block;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin-bottom:4px}
  .pmv-pri textarea{display:block;width:100%;min-height:52px;resize:vertical;font:inherit;font-size:17px;font-weight:700;line-height:1.3;border:1px solid transparent;border-radius:12px;padding:8px 8px;background:var(--surface);color:var(--ink)}
  .pmv-pri .pmv-cp{margin-top:8px}
  .pmv-sec .h{font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin-bottom:4px}
  .pmv-chips{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:4px}
  .pmv-chip{display:inline-flex;align-items:center;gap:4px;padding:4px 4px 4px 12px;border-radius:999px;background:var(--surface-2);border:1px solid var(--line);font-size:15px;max-width:100%}
  .pmv-chip span{overflow-wrap:anywhere}
  .pmv-chip button{width:36px;height:36px;border:0;background:transparent;color:var(--muted);border-radius:50%;cursor:pointer;flex:none}
  .pmv-ses{border:1px solid var(--line);border-radius:12px;padding:12px;background:var(--surface-2)}
  .pmv-sh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}
  .pmv-sh > div{flex:1;min-width:170px}
  .pmv-sh b{display:block;font-size:17px}
  .pmv-sh small{color:var(--muted);font-size:13px}
  .pmv-prog{display:flex;gap:4px;height:10px;margin-bottom:12px}
  .pmv-prog span{flex:1;border-radius:3px;background:var(--line)}
  .pmv-prog .h{background:var(--ok)} .pmv-prog .p{background:color-mix(in srgb,var(--accent) 55%,transparent)} .pmv-prog .r{background:var(--bad)}
  .pmv-tl{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:4px}
  .pmv-s{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:1px;min-height:58px;padding:8px 8px;border-radius:12px;border:1px solid var(--line);background:var(--surface);font:inherit;color:var(--ink);text-align:left;cursor:pointer;line-height:1.2}
  .pmv-s .d{font-weight:800;font-size:15px}
  .pmv-s small{font-size:13px;color:var(--muted);font-weight:600;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .pmv-s.h{border-color:color-mix(in srgb,var(--ok) 55%,var(--line));background:color-mix(in srgb,var(--ok) 10%,var(--surface))}
  .pmv-s.h .d::after{content:" ✓";color:var(--ok)}
  .pmv-s.p{border-color:color-mix(in srgb,var(--accent) 45%,var(--line))}
  .pmv-s.r{border-color:color-mix(in srgb,var(--bad) 55%,var(--line));background:color-mix(in srgb,var(--bad) 7%,var(--surface))}
  .pmv-s.r small{color:var(--bad)}
  .pmv-s.sig{border-color:var(--accent);background:var(--accent);color:#fff}
  .pmv-s.sig small{color:#fff;opacity:.9}
  .pmv-s.hoy{box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 30%,transparent)}
  .pmv-s.v{border-style:dashed;background:transparent;color:var(--muted);cursor:default;justify-content:center;align-items:center}
  .pmv-ley{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:8px;font-size:13px;color:var(--muted)}
  .pmv-ley i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}
  .pmv-dias{margin-top:8px;font-size:15px;color:var(--muted)}
  .pmv-dias b{color:var(--ink)}
  .pmv-foot{display:flex;flex-direction:column;gap:12px;margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}
  /* en el Resumen (4 de las 6 columnas): objetivos en dos columnas y el pie en tres */
  /* dos bloques: el plan (meta, meses y objetivos) sobre la malla negra y azul, y las sesiones del mes aparte.
     El plan solo cambia los tokens: todo lo de dentro se recolorea solo, igual en claro y en oscuro. */
  html{--dm-malla:radial-gradient(70% 95% at 0% 0%,#4341EC 0,transparent 70%),radial-gradient(60% 90% at 100% 100%,#4341EC 0,transparent 68%),radial-gradient(45% 80% at 72% 0%,#2A2996 0,transparent 75%),linear-gradient(#1D1D1B,#1D1D1B),#4341EC} /* la usa también «Su objetivo» en la pestaña Ficha (visual-ficha.js) */
  .card.pmv-plan{--ink:#fff;--muted:#DEDDFC;--line:rgba(255,255,255,.34);--line-2:rgba(255,255,255,.5);--surface:rgba(18,18,40,.5);--surface-2:rgba(255,255,255,.16);--accent:#D3D2FF;--accent-soft:rgba(255,255,255,.14);
    --ok:#8FEDB6;--ok-soft:rgba(18,18,40,.5);--warn:#FFD082;--warn-soft:rgba(18,18,40,.5);--bad:#FFB4AE;--vis-acc-fill:#fff;--vis-acc-fill-ink:#1D1D1B;color:var(--ink);
    background:var(--dm-malla)}
  .pmv-sh h2{margin:0 0 4px;font-size:17px;line-height:1.25}
  .pmv-plan input::placeholder,.pmv-plan textarea::placeholder{color:var(--muted);opacity:1}
  .pmv-plan .pmv-ged{color:#fff!important}
  .pmv-mes .pmv-sh{padding-right:48px} /* sitio para el asa */
  .pmv-mes .pmv-tl{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
  .pmv-mes .pmv-s{min-height:64px;padding:8px 12px}
  @media (max-width:719px){ .pmv-mes .pmv-tl{grid-template-columns:repeat(auto-fill,minmax(92px,1fr))} .pmv-mes .pmv-s{padding:8px} }
  .pmv-sh small b{display:inline!important;font-size:inherit!important}
  @media (min-width:1024px){
    .pmv-obj{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}
    .pmv-foot{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:8px}
    .pmv-foot > .pmv-fh{grid-column:1/-1}
  }
  .pmv-foot .pm-row{display:flex;align-items:center;gap:12px}
  .pmv-foot .pm-row > div{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
  .pmv-foot small{color:var(--muted);font-size:13px}
  @media (max-width:420px){ .pmv-mes .pmv-sh{padding-right:0} .pmv-mes .pmv-sh > div{padding-right:44px} }
  .pmv-foot .pm-fin{display:flex;flex-direction:column;align-items:flex-start;gap:4px}
  @media (max-width:420px){ .pmv{padding:12px 12px} .pmv-sh .btn{width:100%;justify-content:center} .pmv-lpi{flex-wrap:wrap} .pmv-lpi b{flex-basis:100%} }
  /* v2: meta compacta, objetivos con presencia y «cómo siguen sus sesiones» */
  .pmv .pmv-lp{padding:8px 12px;margin-bottom:12px}
  .pmv .pmv-lpi{flex-wrap:wrap;gap:4px 8px}
  .pmv .pmv-lpk{flex:none;font-size:13px;font-weight:800;color:var(--accent);text-transform:uppercase;letter-spacing:.03em}
  .pmv .pmv-lpi b{font-size:15px;flex:1 1 140px}
  .pmv .pmv-lpi input{flex:1 1 180px;width:auto}
  .pmv .pmv-lp details{margin-top:4px}
  .pmv-ms .pmv-m{min-width:58px;padding:4px 4px 4px}
  .pmv-goal{display:flex;align-items:flex-start;gap:12px;padding:12px 12px 12px 12px;border-radius:12px;background:var(--ok);color:#fff;box-shadow:none}
  .pmv-gi{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.22);font-size:20px}
  .pmv-gt{flex:1;min-width:0}
  .pmv-gt small{display:block;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;opacity:.9}
  .pmv-gt p{margin:4px 0 0;font-size:20px;font-weight:800;line-height:1.25;overflow-wrap:anywhere}
  .pmv-ged{flex:none;width:44px;height:44px;border:0;border-radius:12px;background:rgba(255,255,255,.18);color:#fff;font-size:17px;cursor:pointer}
  .pmv-ged:hover{background:rgba(255,255,255,.3)}
  .pmv-pra{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px}
  .pmv-pra:empty{display:none}
  .pmv-pri .pmv-cp{margin-top:0}
  .pmv-chip{background:color-mix(in srgb,var(--accent) 9%,var(--surface));border-color:color-mix(in srgb,var(--accent) 35%,var(--line));font-weight:650}
  .pmv-chip i{font-style:normal;color:var(--accent);font-weight:800;margin-right:4px}
  .pmv-sec input.pmv-add{border-style:dashed}
  .pmv-fh{font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}
  .pmv-modo{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}
  .pmv-modo button{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;min-height:64px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);font:inherit;color:var(--ink);cursor:pointer}
  .pmv-modo button b{font-size:15px}
  .pmv-modo button small{font-size:13px;color:var(--muted);line-height:1.3}
  .pmv-modo button[aria-checked="true"]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 9%,var(--surface));box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 16%,transparent)}
  .pmv-modo button[aria-checked="true"] b::after{content:" ✓";color:var(--accent)}
  .pmv-nuevo{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;padding:8px 12px;border:1px dashed color-mix(in srgb,var(--accent) 45%,var(--line));border-radius:12px;background:transparent;font:inherit;color:var(--ink);text-align:left;cursor:pointer}
  .pmv-nuevo:hover{background:color-mix(in srgb,var(--accent) 6%,var(--surface))}
  .pmv-ni{flex:none;font-size:20px}
  .pmv-nuevo b{display:block;font-size:15px;color:var(--accent)}
  .pmv-nuevo small{display:block;font-size:13px;color:var(--muted);line-height:1.3}
  .pmv-ngo{margin-left:auto;font-size:20px;color:var(--muted)}
  /* hoja «Empezar un entrenamiento nuevo» */
  .nv h2{margin:0 0 4px}
  .nv .nv-p{margin:0 0 12px;font-size:15px;color:var(--muted);line-height:1.4}
  .nv .nv-h{font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin:12px 0 4px}
  .nv .nv-tp{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px;max-height:min(38vh,300px);overflow:auto;padding:4px}
  .nv .nv-tp button{min-height:48px;border:1px solid var(--line);border-radius:12px;background:var(--surface);font:inherit;font-size:15px;font-weight:650;color:var(--ink);text-align:left;padding:4px 8px;cursor:pointer;line-height:1.25}
  .nv .nv-tp button small{display:block;font-size:13px;color:var(--muted);font-weight:600}
  .nv .nv-tp button[aria-pressed="true"]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--surface));box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 16%,transparent)}
  .nv input[type=date]{min-height:44px;font:inherit;font-size:17px;padding:0 8px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink)}
  .nv .nv-res{margin:12px 0 12px;padding:8px 12px;border-radius:12px;background:var(--surface-2);font-size:15px;line-height:1.45}
  .nv .nv-res li{margin:4px 0}
  .nv .nv-res ul{margin:4px 0 0;padding-left:16px}
  @media (max-width:420px){ .pmv-gt p{font-size:17px} }`;
  document.head.appendChild(st);

  /* meses que se ven en la tira: desde el alta (máx. 5 atrás) hasta el siguiente */
  function meses(c) {
    const k0 = mesKey(); const O = (c.objetivos || {}).mes || {};
    let desde = mesMas(k0, -5);
    const prim = [c.inicio, ...Object.keys(O).map(k => k + "-01"), ...sessionsOf(c.id).map(s => s.fecha)].filter(Boolean).sort()[0];
    if (prim && prim.slice(0, 7) > desde) desde = prim.slice(0, 7);
    if (desde > k0) desde = k0;
    const out = []; let k = desde; while (k <= mesMas(k0, 1)) { out.push(k); k = mesMas(k, 1); }
    return out;
  }
  function estado(s) { if (s.estado === "hecha") return "h"; return s.fecha < today() ? "r" : "p"; }

  function html(c) {
    const k0 = mesKey(); const L = meses(c);
    let k = S.pmv[c.id]; if (!k || !L.includes(k)) k = k0;
    const O = c.objetivos || {}; const M = (O.mes || {})[k] || {}; const lp = O.largo || []; const ok = O.largoLogrados || [];
    const n = cupo(c); const ses = delMes(c, k);
    const hechas = ses.filter(s => s.estado === "hecha").length;
    const sig = ses.find(s => s.estado !== "hecha" && s.fecha >= today());
    const prev = (O.mes || {})[mesMas(k, -1)] || {};
    const pasado = k < k0, futuro = k > k0;
    // tira de meses
    const tira = L.map(m => { const S2 = delMes(c, m); const h = S2.filter(s => s.estado === "hecha").length; const tot = Math.max(n || 0, S2.length) || 1; const tieneO = !!(((O.mes || {})[m] || {}).primario || "").trim();
      return `<button type="button" class="pmv-m${m === k0 ? " hoy" : ""}" data-act="pmv-mes" data-c="${esc(c.id)}" data-m="${m}" aria-pressed="${m === k}" aria-label="${cap(nomMes(m))}: ${h} hechas de ${S2.length}${tieneO ? "" : ", sin objetivo primario"}">
        <span class="o ${tieneO ? "si" : "no"}" aria-hidden="true"></span><span class="n">${MES3[+m.slice(5, 7) - 1]}</span><span class="bar" aria-hidden="true"><i style="width:${Math.round(100 * h / tot)}%"></i><u style="width:${Math.round(100 * (S2.length - h) / tot)}%"></u></span><span class="y">${h}/${n !== null ? n : S2.length}</span></button>`; }).join("");
    // línea de sesiones
    const huecos = n !== null ? Math.max(0, n - ses.length) : 0;
    const tl = ses.map(s => { const e = estado(s); const cls = [e, s === sig ? "sig" : "", s.fecha === today() ? "hoy" : ""].join(" ");
      return `<button type="button" class="pmv-s ${cls}${e === "h" ? "" : " arr"}" data-act="pmv-ses" data-id="${esc(s.id)}" data-mode="disenar" aria-label="${esc(fmtLong(s.fecha))}, ${esc(s.plantilla || "Sesión")}, ${e === "h" ? "hecha" : e === "r" ? "sin registrar" : "planificada"}"><span class="d">${wd(s.fecha)} ${+s.fecha.slice(8)}</span><small>${e === "r" ? "sin registrar" : esc(corto(s.plantilla) || s.dia || "Sesión")}</small></button>`; }).join("")
      + Array.from({ length: huecos }, () => `<span class="pmv-s v" aria-hidden="true"><small>—</small></span>`).join("");
    const prog = [...ses.map(s => `<span class="${estado(s)}"></span>`), ...Array.from({ length: huecos }, () => "<span></span>")].join("");
    const posTxt = !ses.length ? (pasado ? "No hubo sesiones este mes." : "Aún no hay sesiones este mes.")
      : sig ? `Sesión ${hechas + 1} de ${n !== null ? n : ses.length} · próxima: <b>${esc(wd(sig.fecha))} ${+sig.fecha.slice(8)}</b>`
      : `${hechas} de ${n !== null ? n : ses.length} hechas${ses.some(s => estado(s) === "r") ? " · hay sesiones sin registrar" : ""}`;
    const dias = (c.diasEntreno || []).map(d => `${DN[d]}${(c.plantillaDia || {})[d] && S.templates[c.plantillaDia[d]] ? ` (${esc(corto(S.templates[c.plantillaDia[d]].nombre))})` : ""}`);
    const auto = (c.ciclo || {}).auto !== false;
    return `<section class="card pmv pmv-plan" aria-label="Plan mes a mes">
      <div class="pmv-top"><h2>Plan mes a mes</h2></div>
      <div class="pmv-lp">${lp.map((t, i) => `<div class="pmv-lpi"><span class="pmv-lpk">Meta</span><b>${(typeof capFmt === "function" ? capFmt(t) : esc(t))}</b><button type="button" class="btn sm" data-act="pmv-lp-ok" data-i="${i}" title="Meta conseguida">✓ Conseguida</button><button type="button" class="pmv-x" data-act="pmv-lp-del" data-i="${i}" aria-label="Quitar meta">✕</button></div>`).join("")}
        ${lp.length ? "" : `<div class="pmv-lpi"><span class="pmv-lpk">Meta</span><input type="text" class="pmv-add" data-k="lp" placeholder="¿Qué quiere conseguir a largo plazo?" aria-label="Meta a largo plazo"></div>`}
        ${ok.length ? `<details><summary>${ok.length} meta${ok.length > 1 ? "s" : ""} conseguida${ok.length > 1 ? "s" : ""} 🎉</summary><ul>${ok.map(x => `<li>${esc(x.txt)} <small>· ${esc(fmt(x.fecha))}</small></li>`).join("")}</ul></details>` : ""}
      </div>
      <div class="pmv-ms" role="group" aria-label="Meses">${tira}</div>
      <div class="pmv-mh"><h3>${esc(nomMes(k))} ${k.slice(0, 4)}</h3><small>${pasado ? "mes pasado" : futuro ? "mes siguiente" : "mes actual"}</small></div>
      <div class="pmv-obj">
        ${(M.primario || "").trim() && !S.pmvEd[c.id + k]
          ? `<div class="pmv-goal"><span class="pmv-gi" aria-hidden="true">🎯</span><div class="pmv-gt"><small>Objetivo principal · ${esc(nomMes(k))}</small><p>${(typeof capFmt === "function" ? capFmt(M.primario) : esc(M.primario))}</p></div><button type="button" class="pmv-ged" data-act="pmv-pri-ed" data-k="${k}" aria-label="Cambiar el objetivo principal">✎</button></div>`
          : `<div class="pmv-pri${(M.primario || "").trim() ? "" : " vacio"}"><label for="pmv-pri-${k}">Objetivo principal de ${esc(nomMes(k))}</label>
          <textarea id="pmv-pri-${k}" rows="2" data-f="objetivos.mes.${k}.primario" placeholder="Lo que tiene que conseguir este mes">${esc(M.primario || "")}</textarea>
          <div class="pmv-pra">${(M.primario || "").trim() ? `<button type="button" class="btn sm primary" data-act="pmv-pri-ok" data-k="${k}">Listo</button>` : ""}${!(M.primario || "").trim() && (prev.primario || (prev.secundarios || []).length) ? `<button type="button" class="linkbtn pmv-cp" data-act="pmv-copiar" data-m="${k}">Copiar los de ${esc(nomMes(mesMas(k, -1)))}</button>` : ""}</div></div>`}
        <div class="pmv-sec"><div class="h">Objetivos secundarios</div>
          ${(M.secundarios || []).length ? `<div class="pmv-chips">${M.secundarios.map((t, i) => `<span class="pmv-chip"><i aria-hidden="true">✓</i><span>${(typeof capFmt === "function" ? capFmt(t) : esc(t))}</span><button type="button" data-act="pmv-sec-del" data-m="${k}" data-i="${i}" aria-label="Quitar">✕</button></span>`).join("")}</div>` : ""}
          <input type="text" class="pmv-add" data-k="sec" data-m="${k}" placeholder="＋ Añadir objetivo secundario" aria-label="Añadir objetivo secundario"></div>
      </div>
    </section>
    <section class="card pmv pmv-mes" aria-label="Sesiones de ${esc(nomMes(k))}">
      <div class="pmv-ses">
        <div class="pmv-sh"><div><h2>Sesiones de ${esc(nomMes(k))}</h2><small>${posTxt}</small></div>${pasado ? "" : `<button type="button" class="btn sm primary" data-act="pm-open" data-c="${esc(c.id)}" data-m="${k}">Planificar mes</button>`}</div>
        ${ses.length || huecos ? `<div class="pmv-tl">${tl}</div>
        <div class="pmv-ley" aria-hidden="true">${ses.some(s => estado(s) === "h") ? `<span><i style="background:var(--ok)"></i>Hecha</span>` : ""}${sig ? `<span><i style="background:var(--accent)"></i>Siguiente</span>` : ""}${ses.some(s => estado(s) === "p" && s !== sig) ? `<span><i style="background:color-mix(in srgb,var(--accent) 55%,transparent)"></i>Planificada</span>` : ""}${ses.some(s => estado(s) === "r") ? `<span><i style="background:var(--bad)"></i>Sin registrar</span>` : ""}${huecos ? `<span><i style="border:1px dashed var(--muted)"></i>Falta planificar</span>` : ""}</div>${ses.some(s => s.estado !== "hecha") ? `<p class="pmv-tip">${matchMedia("(hover:hover) and (pointer:fine)").matches ? "Pasa el ratón por un día para ver el entreno. Arrástralo sobre otro para intercambiarlos." : "Toca un día para ver el entreno. Mantén pulsado y suéltalo sobre otro para intercambiarlos."}</p>` : ""}` : ""}
        <div class="pmv-dias">${dias.length ? (c.planModo === "una" && c.plantillaMes && S.templates[c.plantillaMes] ? `Entrena: <b>${(c.diasEntreno || []).map(d => DN[d]).join(" · ")}</b> · todo el mes con <b>${esc(corto(S.templates[c.plantillaMes].nombre))}</b>` : `Entrena: <b>${dias.join(" · ")}</b>`) : "Sin días habituales: márcalos en «Planificar mes»."}</div>
      </div>
      <div class="pmv-foot">
        <div class="pmv-fh">Cómo siguen sus sesiones</div>
        <div class="pmv-modo" role="radiogroup" aria-label="Cómo siguen sus sesiones">
          <button type="button" role="radio" aria-checked="${auto}" data-act="pmv-auto" data-v="1"><b>Progresar con sus cargas</b><small>Al registrar una sesión, sus kg pasan solos a la siguiente con la misma plantilla.</small></button>
          <button type="button" role="radio" aria-checked="${!auto}" data-act="pmv-auto" data-v="0"><b>✋ Las cargas las pongo yo</b><small>Cada sesión se queda como está diseñada; no se copia nada.</small></button>
        </div>
        <button type="button" class="pmv-nuevo" data-act="ciclo-fin"><span class="pmv-ni" aria-hidden="true">🆕</span><span><b>Empezar un entrenamiento nuevo</b><small>Para cambiar de plantilla o de bloque: eliges la plantilla y la fecha, y empieza limpia.</small></span><span class="pmv-ngo" aria-hidden="true">›</span></button>
      </div>
    </section>`;
  }

  planCardHtml = (function (prev) { return function (c) { try { return html(c); } catch (e) { console.error(e); return prev(c); } }; })(planCardHtml);

  /* acciones */
  const C = () => (S.draft && S.draft.scope === "client" ? S.draft.data : null);
  const mesO = (c, k) => { c.objetivos ||= {}; c.objetivos.mes ||= {}; return (c.objetivos.mes[k] ||= {}); };
  const pintar = () => { const y = scrollY; render(); scrollTo(0, y); };
  A["pmv-mes"] = el => { S.pmv[el.dataset.c] = el.dataset.m; pintar(); };
  A["pmv-copiar"] = el => { const c = C(); if (!c) return; const k = el.dataset.m; const p = ((c.objetivos || {}).mes || {})[mesMas(k, -1)] || {}; const m = mesO(c, k);
    if (!(m.primario || "").trim()) m.primario = p.primario || ""; if (!(m.secundarios || []).length) m.secundarios = [...(p.secundarios || [])]; queueSave(); pintar(); toast(`Copiados los objetivos de ${nomMes(mesMas(k, -1))}: cámbialos si hace falta`); };
  A["pmv-sec-del"] = el => { const c = C(); if (!c) return; const m = mesO(c, el.dataset.m); const L = m.secundarios || []; const i = +el.dataset.i; const old = L.splice(i, 1)[0]; queueSave(); pintar();
    toastUndo("Objetivo quitado", () => { L.splice(i, 0, old); queueSave(); pintar(); }); };
  A["pmv-lp-ok"] = el => { const c = C(); if (!c) return; const O = (c.objetivos ||= {}); const L = (O.largo ||= []); const i = +el.dataset.i; const t = L.splice(i, 1)[0]; if (!t) return;
    const x = { txt: t, fecha: today() }; (O.largoLogrados ||= []).push(x); queueSave(); pintar();
    toastUndo("Meta conseguida. Pon la siguiente cuando la tengáis clara", () => { O.largoLogrados = O.largoLogrados.filter(y => y !== x); L.splice(i, 0, t); queueSave(); pintar(); }, 7000); };
  A["pmv-lp-del"] = el => { const c = C(); if (!c) return; const L = ((c.objetivos ||= {}).largo ||= []); const i = +el.dataset.i; const t = L.splice(i, 1)[0]; queueSave(); pintar();
    toastUndo("Meta quitada", () => { L.splice(i, 0, t); queueSave(); pintar(); }); };
  function anadir(t) {
    const v = t.value.trim(); const c = C(); if (!v || !c) return;
    if (t.dataset.k === "lp") { ((c.objetivos ||= {}).largo ||= []).push(v); }
    else { const m = mesO(c, t.dataset.m); (m.secundarios ||= []).push(v); }
    t.value = ""; queueSave(); pintar();
    if (t.dataset.k === "sec") setTimeout(() => { const i = document.querySelector(`.pmv-add[data-k="sec"]`); if (i) i.focus(); }, 30);
  }
  document.addEventListener("keydown", ev => { const t = ev.target; if (ev.key === "Enter" && t && t.classList && t.classList.contains("pmv-add")) { ev.preventDefault(); anadir(t); } });
  document.addEventListener("focusout", ev => { const t = ev.target; if (t && t.classList && t.classList.contains("pmv-add") && t.value.trim()) anadir(t); });
  // el objetivo primario se guarda al escribir (data-f); el color del recuadro se actualiza sin repintar
  document.addEventListener("input", ev => { const t = ev.target; if (t && t.id && t.id.startsWith("pmv-pri-")) { const b = t.closest(".pmv-pri"); if (b) b.classList.toggle("vacio", !t.value.trim()); } });

  /* aviso: mes en curso sin objetivo primario (solo a quien ya trabaja con objetivos) */
  alertsFor = (function (prev) {
    return function (c) {
      const out = prev(c);
      try {
        const O = (c && c.objetivos) || {}; const k = mesKey();
        const usa = Object.values(O.mes || {}).some(m => (m.primario || "").trim()) || (O.largo || []).length;
        if (usa && c.activo !== false && c.tipo !== "canjeo" && c.tipo !== "sustitucion" && !(((O.mes || {})[k] || {}).primario || "").trim()
          && !(S.view === "cliente" && S.draft && S.draft.data && S.draft.data.id === c.id)) out.push({ nivel: "baja", tipo: "plan", txt: `Sin objetivo primario de ${nomMes(k)}` });
      } catch (e) {}
      return out;
    };
  })(alertsFor);

  /* ---------- tocar una sesión: abrir, cambiar plantilla, mover de día ---------- */
  const st2 = document.createElement("style");
  st2.textContent = `
  .pmv-tip{margin:8px 0 0;font-size:13px;color:var(--muted)}
  .pmv-s.arr{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:manipulation}
  .pmv-s.arrastrando{opacity:.35}
  .pmv-s.destino{outline:3px solid var(--accent);outline-offset:2px}
  .pmv-s.nodest{outline:3px dashed var(--bad);outline-offset:2px}
  .pmv-ghost{position:fixed;z-index:200;pointer-events:none;transform:translate(-50%,-60%) scale(1.06) rotate(-2deg);box-shadow:0 12px 30px rgba(0,0,0,.25);opacity:.95}
  body.pmv-drag{-webkit-user-select:none;user-select:none;cursor:grabbing}
  .pms h2{margin:0 0 4px}
  .pms h2::first-letter{text-transform:uppercase}
  .pms .sub{margin:0 0 12px;color:var(--muted);font-size:15px}
  .pms .pms-ab{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .pms .pms-ab .btn{min-height:48px;justify-content:center}
  .pms .pms-h{margin:16px 0 8px;font-weight:750}
  .pms .pms-h small{font-weight:600;color:var(--muted)}
  .pms .pms-tp{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:4px;max-height:min(40vh,320px);overflow:auto;padding:4px}
  .pms .pms-tp button{min-height:44px;border:1px solid var(--line);border-radius:12px;background:var(--surface);font:inherit;font-size:15px;font-weight:650;color:var(--ink);text-align:left;padding:4px 8px;cursor:pointer;line-height:1.25}
  .pms .pms-tp button small{display:block;font-size:13px;color:var(--muted);font-weight:600}
  .pms .pms-tp button[aria-current="true"]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--surface))}
  .pms .pms-mv{display:flex;gap:8px}
  .pms .pms-mv input{flex:1;min-width:0;min-height:44px;font:inherit;border:1px solid var(--line);border-radius:12px;padding:0 8px;background:var(--surface);color:var(--ink)}
  .pms .pms-mv .btn{min-height:44px}
  .pms .pms-n{font-size:13px;color:var(--muted);margin:4px 0 0}
  .pms .pms-av{border-radius:12px;padding:12px;background:color-mix(in srgb,var(--warn) 12%,var(--surface));border:1px solid color-mix(in srgb,var(--warn) 45%,var(--line));font-size:15px;margin:4px 0 12px}
  .pms .pms-op{display:flex;flex-direction:column;gap:8px}
  .pms .pms-op .btn{min-height:48px;justify-content:center}
  .pms .row{margin-top:16px}
  .pms .pms-rs{margin:0 0 8px}
  .pms .pms-rs + .pms-ab,.pms .pms-rs + .row{position:sticky;bottom:0;z-index:1;margin-top:0;padding:8px 0;background:var(--surface)}
  .pms .pms-mas{margin-top:16px;border-top:1px solid var(--line)}
  .pms .pms-mas > summary{display:flex;align-items:center;min-height:48px;font-weight:700;font-size:15px;color:var(--accent);cursor:pointer;list-style:none}
  .pms .pms-mas > summary::-webkit-details-marker{display:none}
  .pms .pms-mas > .pms-h:first-of-type{margin-top:0}
  #pmv-rv{position:fixed;z-index:70;width:min(420px,calc(100vw - 16px));box-sizing:border-box;overflow:auto;padding:16px;border:1px solid color-mix(in srgb,var(--ink) 45%,var(--line));border-radius:12px;background:var(--surface);color:var(--ink)}
  .pmv-rvh{margin:0 0 12px}
  .pmv-rvh b{display:block;font-size:17px;line-height:1.25}
  .pmv-rvh small{font-size:13px;color:var(--muted)}
  #pmv-rv .vd-res + .pmv-rvh{margin-top:16px;padding-top:16px;border-top:1px solid var(--line)}
  :is(#pmv-rv,.vd-pv) .vd-sum{grid-template-columns:28px minmax(0,1fr) auto}
  :is(#pmv-rv,.vd-pv) .vd-rx{max-width:190px}`;
  document.head.appendChild(st2);

  const fLarga = f => { const d = new Date(f + "T12:00:00"); return `${wd(f)} ${d.getDate()} ${MES3[d.getMonth()]}`; };
  const delDia = (cid, f, sin) => sessionsOf(cid).find(x => x.fecha === f && x.id !== sin && x.estado !== "cancelada" && !x.cancelada);
  async function guardar(...L) { for (const x of L) { x.actualizada = new Date().toISOString(); await write("sessions/" + x.id, x); S.sessions[x.id] = x; } }
  function hojaSes() {
    const P = S.pms; const s = S.sessions[P.id]; if (!s) { closeModal(); return; }
    const c = S.clients[s.clientId] || {}; let h;
    if (P.paso === "aviso") {
      const t = S.templates[P.tpl];
      h = `<div class="pms"><h2>Cambiar a ${esc(t ? t.nombre : "")}</h2><p class="sub">${esc(fLarga(s.fecha))} · ${esc(capi1(c))}</p>
        <div class="pms-av">⚠️ Se perderá la sesión creada (<b>${esc(s.plantilla || "Sesión")}</b>) con su diseño. ¿Quieres pasarla a otro día?</div>
        <div class="pms-op">
          <div class="pms-mv"><input type="date" id="pms-otro" value="" aria-label="Otro día para la sesión actual"><button type="button" class="btn primary" data-act="pms-sust" data-pasar="1">Pasarla</button></div>
          <p class="pms-n">Elige el día y pulsa «Pasarla»: la actual se va a ese día y la nueva queda el ${esc(fLarga(s.fecha))}.</p>
          <button type="button" class="btn" data-act="pms-sust" data-pasar="0">No, sustituirla (se pierde)</button>
          <button type="button" class="btn ghost" data-act="pms-volver">Volver</button></div></div>`;
    } else if (s.estado === "hecha") { // solo al tocar: con ratón se abre la sesión
      h = `<div class="pms"><h2>${esc(fLarga(s.fecha))}</h2><p class="sub">${esc(s.plantilla || "Sesión")} · ${esc(capi1(c))} · hecha</p>
        <div class="pms-rs">${resumenDe(s)}</div>
        <div class="row"><button type="button" class="btn" data-act="modal-close">Cerrar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="pms-abrir" data-mode="registrar">Ver registro</button></div></div>`;
    } else {
      const L = window.DMperiodo ? DMperiodo.tplOrden(c) : tplList();
      h = `<div class="pms"><h2>${esc(fLarga(s.fecha))}</h2><p class="sub">${esc(s.plantilla || "Sesión")} · ${esc(capi1(c))}${s.fecha < today() ? " · sin registrar" : ""}</p>
        ${P.tac ? `<div class="pms-rs">${resumenDe(s)}</div>` : ""}
        <div class="pms-ab"><button type="button" class="btn" data-act="pms-abrir" data-mode="disenar">Diseñar</button><button type="button" class="btn primary" data-act="pms-abrir" data-mode="registrar">Registrar</button></div>
        ${P.tac ? `<details class="pms-mas"><summary>Cambiar de plantilla o de día</summary>` : ""}
        <div class="pms-h">Cambiar por otra plantilla</div>
        <div class="pms-tp">${L.map(t => `<button type="button" data-act="pms-tpl" data-v="${esc(t.id)}"${t.id === s.plantillaId ? ' aria-current="true"' : ""}>${esc(corto(t.nombre) || t.nombre)}<small>${esc(t.tipo || "")}${t.id === s.plantillaId ? " · la actual" : ""}</small></button>`).join("")}</div>
        <div class="pms-h">Mover a otro día <small>si ese día ya tiene sesión, se intercambian</small></div>
        <div class="pms-mv"><input type="date" id="pms-fecha" value="${esc(s.fecha)}" aria-label="Nuevo día"><button type="button" class="btn" data-act="pms-mover">Mover</button></div>${P.tac ? "</details>" : ""}
        <div class="row"><span class="spacer"></span><button type="button" class="btn" data-act="modal-close">Cerrar</button></div></div>`;
    }
    const box = document.querySelector("#modal .modal");
    if (box && box.querySelector(".pms")) box.innerHTML = h; else modal(h);
  }
  const capi1 = c => { const n = String((c && c.nombre) || "").split(" ")[0]; return n ? n.charAt(0) + n.slice(1).toLowerCase() : ""; };

  /* mover o intercambiar de día */
  async function mover(s, f) {
    if (!f || f === s.fecha) return false;
    const o = delDia(s.clientId, f, s.id);
    if (o && o.estado === "hecha") { toast(`El ${fLarga(f)} ya tiene una sesión hecha: elige otro día`); return false; }
    const f0 = s.fecha;
    s.fecha = f; if (o) o.fecha = f0;
    try { await guardar(...(o ? [s, o] : [s])); } catch (e) { s.fecha = f0; if (o) o.fecha = f; return false; }
    pintar();
    toastUndo(o ? `Intercambiadas: ${fLarga(f)} ⇄ ${fLarga(f0)}` : `Sesión movida al ${fLarga(f)}`, async () => { s.fecha = f0; if (o) o.fecha = f; await guardar(...(o ? [s, o] : [s])); pintar(); }, 7000);
    return true;
  }

  /* ---------- resumen del entreno: al pasar el ratón (o con el teclado) sobre un día; en táctil, al tocarlo ---------- */
  let toque = matchMedia("(pointer:coarse)").matches; // cómo fue la última pulsación
  document.addEventListener("pointerdown", e => { toque = e.pointerType !== "mouse"; }, true);
  document.addEventListener("keydown", () => { toque = false; }, true);
  const resumenDe = s => (window.DMvisDis && DMvisDis.resumen ? DMvisDis.resumen(s) : `<p>${esc(s.plantilla || "Sesión")}</p>`);
  /* título y ejercicios de una sesión, solo para leer: este recuadro y «Vista previa» de Diseñar */
  const previa = s => `<div class="pmv-rvh"><b>${esc(s.plantilla || "Sesión")}</b><small>${esc(fLarga(s.fecha))} · ${s.estado === "hecha" ? "hecha" : s.fecha < today() ? "sin registrar" : "planificada"}${s.duracion ? ` · ${esc(s.duracion)} min` : ""}</small></div>${resumenDe(s)}`;
  const abreHoja = id => { quitaRv(); S.pms = { id, paso: "", tac: toque }; hojaSes(); };
  A["pmv-ses"] = el => { const s = S.sessions[el.dataset.id]; if (!s) return; if (s.estado === "hecha" && !toque) { quitaRv(); A["open-session"](el); return; } abreHoja(s.id); };

  let RV = null, rvT = 0;
  const RVSEL = ".pmv-s[data-id],.ag-d.se[data-f]";
  function quitaRv() { clearTimeout(rvT); if (!RV) return; RV.el.removeAttribute("aria-describedby"); RV.box.remove(); RV = null; }
  function ponRv(el) {
    if (RV && RV.el === el) { clearTimeout(rvT); return; } quitaRv(); if (!el.isConnected || D) return;
    const c = C(); const L = el.dataset.id ? [S.sessions[el.dataset.id]] : c ? sessionsOf(c.id).filter(s => s.fecha === el.dataset.f && s.estado !== "cancelada" && !s.cancelada) : [];
    if (!L.filter(Boolean).length) return;
    const box = document.createElement("div"); box.id = "pmv-rv"; box.setAttribute("role", "tooltip");
    box.innerHTML = L.filter(Boolean).map(previa).join("");
    document.body.appendChild(box);
    const r = el.getBoundingClientRect(), W = box.offsetWidth, ab = innerHeight - r.bottom - 16, ar = r.top - 16; const abajo = ab >= Math.min(box.offsetHeight, 320) || ab >= ar;
    box.style.maxHeight = Math.max(160, abajo ? ab : ar) + "px";
    box.style.left = Math.max(8, Math.min(r.left, innerWidth - W - 8)) + "px"; box.style.top = (abajo ? r.bottom + 4 : Math.max(8, r.top - 4 - box.offsetHeight)) + "px";
    el.setAttribute("aria-describedby", "pmv-rv"); RV = { el, box };
  }
  document.addEventListener("pointerover", e => {
    if (e.pointerType !== "mouse" || !e.target.closest) return;
    if (e.target.closest("#pmv-rv")) { clearTimeout(rvT); return; }
    const el = e.target.closest(RVSEL); clearTimeout(rvT);
    if (el) rvT = setTimeout(() => ponRv(el), RV ? 60 : 180); else if (RV) rvT = setTimeout(quitaRv, 200); // da tiempo a entrar en el resumen
  });
  document.addEventListener("focusin", e => { const el = e.target.closest && e.target.closest(RVSEL); if (el && el.matches(":focus-visible")) ponRv(el); else if (RV) quitaRv(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") quitaRv(); });
  document.addEventListener("pointerdown", e => { if (RV && !(e.target.closest && e.target.closest("#pmv-rv"))) quitaRv(); }, true);
  document.addEventListener("scroll", e => { if (RV && !RV.box.contains(e.target)) quitaRv(); }, true);
  render = (function (prev) { return function (...a) { quitaRv(); return prev.apply(this, a); }; })(render);
  A["pms-abrir"] = el => { const id = S.pms && S.pms.id; closeModal(); if (id) go("sesion", { id, mode: el.dataset.mode }); };
  A["pms-tpl"] = el => { const s = S.sessions[S.pms.id]; if (!s) return; if (el.dataset.v === s.plantillaId) { toast("Ya es esa plantilla"); return; } S.pms.tpl = el.dataset.v; S.pms.paso = "aviso"; hojaSes(); };
  A["pms-volver"] = () => { S.pms.paso = ""; hojaSes(); };
  A["pms-mover"] = async () => { const s = S.sessions[S.pms.id]; const i = document.getElementById("pms-fecha"); if (!s || !i) return; if (await mover(s, i.value)) closeModal(); };
  A["pms-sust"] = async el => {
    const P = S.pms; const s = S.sessions[P.id]; if (!s) return; const c = S.clients[s.clientId]; if (!c || !window.DMperiodo) return;
    const pasar = el.dataset.pasar === "1"; let otro = "";
    if (pasar) {
      otro = (document.getElementById("pms-otro") || {}).value || "";
      if (!otro) { falla("#pms-otro", "Elige el día al que pasar la sesión actual"); return; }
      if (otro === s.fecha) { falla("#pms-otro", "Elige un día distinto"); return; }
      const o = delDia(s.clientId, otro, s.id); if (o) { toast(`El ${fLarga(otro)} ya tiene sesión: elige otro día`); return; }
    }
    const ns = DMperiodo.crearUna(c, s.fecha, P.tpl, true); if (!ns) return; if (s.planMes) ns.planMes = s.planMes;
    const f0 = s.fecha; const copia = dmClone(s);
    try {
      await guardar(ns);
      if (pasar) { s.fecha = otro; await guardar(s); } else { await remove("sessions/" + s.id); delete S.sessions[s.id]; }
    } catch (e) { toast("No se ha podido cambiar la sesión"); return; }
    closeModal(); pintar();
    toastUndo(pasar ? `Nueva sesión el ${fLarga(f0)}; la anterior, al ${fLarga(otro)}` : `Sesión cambiada a ${ns.plantilla}`, async () => {
      try { await remove("sessions/" + ns.id); delete S.sessions[ns.id]; copia.fecha = f0; await guardar(copia); } catch (e) {} pintar(); }, 8000);
  };

  /* ---------- arrastrar una sesión sobre otra: intercambian los días ---------- */
  let D = null, suprimir = false;
  function empezar() {
    if (!D || D.on) return; D.on = true; clearTimeout(D.timer);
    const r = D.b.getBoundingClientRect(); const g = D.b.cloneNode(true); g.classList.add("pmv-ghost"); g.classList.remove("arr"); g.style.width = r.width + "px"; g.style.left = D.x + "px"; g.style.top = D.y + "px";
    document.body.appendChild(g); D.g = g; D.b.classList.add("arrastrando"); document.body.classList.add("pmv-drag");
    try { navigator.vibrate && navigator.vibrate(12); } catch (e) {}
  }
  function limpiar() { if (!D) return; clearTimeout(D.timer); if (D.g) D.g.remove(); D.b.classList.remove("arrastrando"); document.querySelectorAll(".pmv-s.destino,.pmv-s.nodest").forEach(x => x.classList.remove("destino", "nodest")); document.body.classList.remove("pmv-drag"); D = null; }
  function bajo(x, y) { const e = document.elementFromPoint(x, y); const t = e && e.closest && e.closest(".pmv-tl .pmv-s"); return t && t !== D.b ? t : null; }
  document.addEventListener("pointerdown", e => {
    const b = e.target.closest && e.target.closest(".pmv-tl .pmv-s.arr"); if (!b || (e.pointerType === "mouse" && e.button !== 0)) return;
    D = { b, id: b.dataset.id, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, on: false, mouse: e.pointerType === "mouse" };
    if (!D.mouse) D.timer = setTimeout(empezar, 320);
  });
  document.addEventListener("pointermove", e => {
    if (!D) return; D.x = e.clientX; D.y = e.clientY; const dist = Math.hypot(D.x - D.x0, D.y - D.y0);
    if (!D.on) { if (D.mouse && dist > 6) empezar(); else if (!D.mouse && dist > 10) { clearTimeout(D.timer); D = null; } return; }
    D.g.style.left = D.x + "px"; D.g.style.top = D.y + "px";
    document.querySelectorAll(".pmv-s.destino,.pmv-s.nodest").forEach(x => x.classList.remove("destino", "nodest"));
    const t = bajo(D.x, D.y); if (t) t.classList.add(t.classList.contains("arr") ? "destino" : "nodest");
  });
  document.addEventListener("touchmove", e => { if (D && D.on) e.preventDefault(); }, { passive: false });
  document.addEventListener("contextmenu", e => { if (D) e.preventDefault(); });
  document.addEventListener("pointerup", async e => {
    if (!D) return; if (!D.on) { clearTimeout(D.timer); D = null; return; }
    const t = bajo(e.clientX, e.clientY); const id = D.id; suprimir = true; setTimeout(() => { suprimir = false; }, 400); limpiar();
    if (!t) return;
    if (!t.classList.contains("arr")) { toast("Esa sesión ya está hecha: no se puede cambiar de día"); return; }
    const s = S.sessions[id], o = S.sessions[t.dataset.id]; if (s && o) await mover(s, o.fecha);
  });
  document.addEventListener("pointercancel", () => limpiar());
  document.addEventListener("click", e => { if (suprimir && e.target.closest && e.target.closest(".pmv-s")) { e.stopImmediatePropagation(); e.preventDefault(); suprimir = false; } }, true);


  /* objetivo principal: se ve en grande y se edita con ✎ */
  A["pmv-pri-ed"] = el => { const c = C(); if (!c) return; S.pmvEd[c.id + el.dataset.k] = true; pintar(); setTimeout(() => { const t = document.getElementById("pmv-pri-" + el.dataset.k); if (t) { t.focus(); const n = t.value.length; try { t.setSelectionRange(n, n); } catch (e) {} } }, 30); };
  A["pmv-pri-ok"] = el => { const c = C(); if (!c) return; delete S.pmvEd[c.id + el.dataset.k]; queueSave(); pintar(); };
  document.addEventListener("focusout", ev => { const t = ev.target; if (!t || !t.id || !t.id.startsWith("pmv-pri-")) return; const c = C(); if (!c || !t.value.trim()) return;
    setTimeout(() => { if (document.activeElement && document.activeElement.closest && document.activeElement.closest(".pmv-pri")) return; delete S.pmvEd[c.id + t.id.slice(8)]; pintar(); }, 150); });
  /* cómo siguen sus sesiones */
  A["pmv-auto"] = el => { const c = C(); if (!c) return; const quiere = el.dataset.v === "1"; const ahora = (c.ciclo || {}).auto !== false; if (quiere !== ahora && A["ciclo-auto"]) A["ciclo-auto"](el); };

  /* empezar un entrenamiento nuevo: hoja clara en vez de una pregunta suelta */
  function nvHtml() {
    const N = S.nv; const c = S.clients[N.cid] || C(); if (!c) return "";
    const L = window.DMperiodo && DMperiodo.tplOrden ? DMperiodo.tplOrden(c) : Object.values(S.templates || {});
    const autos = sessionsOf(c.id).filter(x => x.autoCiclo && x.estado === "plan" && !(x.registro || {}).registrada);
    const despues = sessionsOf(c.id).filter(x => x.estado !== "hecha" && x.fecha > N.fecha && !autos.includes(x));
    const t = S.templates[N.tpl];
    return `<div class="nv"><h2>Empezar un entrenamiento nuevo</h2>
      <p class="nv-p">Úsalo cuando cambiáis de plantilla o de bloque. La nueva sesión sale de la plantilla limpia: no arrastra las cargas de antes (sí los ★ favoritos del mes). Desde ahí, las siguientes progresan sobre ella.</p>
      <div class="nv-h">1 · Plantilla</div>
      <div class="nv-tp">${L.map(x => `<button type="button" data-act="nv-tpl" data-v="${esc(x.id)}" aria-pressed="${x.id === N.tpl}">${esc(x.nombre)}${x.dia ? `<small>${esc(x.tipo || "")} · ${esc(x.dia)}</small>` : ""}</button>`).join("") || `<p class="small muted">No hay plantillas.</p>`}</div>
      <div class="nv-h">2 · Fecha</div>
      <input type="date" id="nv-fecha" value="${esc(N.fecha)}" aria-label="Fecha de la nueva sesión">
      <div class="nv-res"><b>Qué va a pasar</b><ul>
        <li>Se crea la sesión del <b>${esc(fmtLong(N.fecha))}</b>${t ? ` con <b>${esc(t.nombre)}</b>` : ""} y se abre para diseñarla.</li>
        ${autos.length ? `<li>Se quita la copia automática del ${esc(fmt(autos[0].fecha))}.</li>` : ""}
        ${despues.length ? `<li>Las ${despues.length} sesiones ya planificadas después siguen con su plantilla; puedes cambiarlas tocándolas en el plan.</li>` : ""}
        <li>A partir de ahora, sus cargas pasan a la siguiente al registrar (progresar con sus cargas).</li></ul></div>
      <div class="row"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="nv-crear"${t ? "" : " disabled"}>Crear y diseñar</button></div></div>`;
  }
  function nvPintar() { const box = document.querySelector("#modal .modal"); if (box && box.querySelector(".nv")) { const y = box.scrollTop; box.innerHTML = nvHtml(); box.scrollTop = y; } else modal(nvHtml()); }
  A["ciclo-fin"] = () => {
    const c = (typeof wzC === "function" && wzC()) || C(); if (!c) return;
    const autos = sessionsOf(c.id).filter(x => x.autoCiclo && x.estado === "plan" && !(x.registro || {}).registrada);
    const last = sessionsOf(c.id).filter(x => x.estado === "hecha").sort(byFechaDesc)[0]; const TL = Object.values(S.templates || {});
    const tpl = S.templates[(last || {}).plantillaId] || (last && (TL.find(t => t.tipo === last.tipo && t.dia === last.dia) || TL.find(t => t.tipo === last.tipo))) || S.templates[suggestedTipo(c)] || TL[0] || null;
    const fecha = autos.length ? autos.sort((a, b) => a.fecha.localeCompare(b.fecha))[0].fecha : ((typeof nextTrainDay === "function" && nextTrainDay(c, today())) || today());
    S.nv = { cid: c.id, tpl: tpl ? tpl.id : "", fecha }; nvPintar();
  };
  A["nv-tpl"] = el => { S.nv.tpl = el.dataset.v; nvPintar(); };
  document.addEventListener("change", ev => { if (ev.target && ev.target.id === "nv-fecha" && S.nv && ev.target.value) { S.nv.fecha = ev.target.value; nvPintar(); } });
  A["nv-crear"] = async () => {
    const N = S.nv; const c = S.clients[N.cid]; const tpl = S.templates[N.tpl]; if (!c || !tpl) return;
    const d = C(); const cc = d && d.id === c.id ? d : c;
    const autos = sessionsOf(c.id).filter(x => x.autoCiclo && x.estado === "plan" && !(x.registro || {}).registrada);
    closeModal();
    for (const x of autos) { try { await remove("sessions/" + x.id); delete S.sessions[x.id]; } catch (e) {} }
    const ns = sessionFromBlocks(cc, tpl, N.fecha, { plantillaId: tpl.id, plantilla: tpl.nombre, tipo: tpl.tipo, dia: tpl.dia, rpe: tpl.rpe, duracion: tpl.duracion, reglas: tpl.reglas, checks: tpl.checks, registroExtra: tpl.registroExtra });
    cc.ciclo = { ...(cc.ciclo || {}), auto: true, desde: N.fecha };
    if (cc === d) { queueSave(); if (typeof flush === "function") flush(); } else await saveClientObj(dmClone(cc));
    try { await write("sessions/" + ns.id, ns); S.sessions[ns.id] = ns; go("sesion", { id: ns.id, mode: "disenar" }); toast(`Entrenamiento nuevo con ${tpl.nombre}: diséñalo y las siguientes progresarán sobre él`); } catch (e) {}
  };
  window.DMplan = { previa, html, meses, mover, abrir: abreHoja, toque: () => toque };
})();
