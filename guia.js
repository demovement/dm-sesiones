/* DE MOVEMENT book · Guía visual
   Sustituye la guía de texto por: un recorrido de un día de trabajo, temas en tarjetas
   y, en cada tema, pasos cortos con una muestra de lo que verás en pantalla. */
(function () {
  "use strict";
  const ic = (n, s) => window.DMicon ? DMicon(n, s || 20) : "";
  const LS = "dmbook.guia.vistos";
  const vistos = () => { try { return JSON.parse(localStorage.getItem(LS) || "{}"); } catch (e) { return {}; } };
  const marcar = id => { const v = vistos(); v[id] = 1; try { localStorage.setItem(LS, JSON.stringify(v)); } catch (e) {} };

  /* ---------- piezas visuales (maquetas de la interfaz, no clicables) ---------- */
  const btn = (t, p) => `<span class="gx-btn${p ? " p" : ""}">${t}</span>`;
  const pill = (t, c) => `<span class="gx-pill" style="--c:${c}">${t}</span>`;
  const dot = (cls, t) => `<span class="gx-dotl"><span class="dot ${cls}"></span>${t}</span>`;
  const row = (...x) => `<div class="gx-row">${x.join("")}</div>`;
  const alerta = (c, t, s) => `<span class="gx-al" style="--c:${c}"><b>${t}</b><small>${s}</small></span>`;
  const tabbar = act => `<span class="gx-tabbar">${[["grid", "Dashboard"], ["users", "Clientes"], ["today", "Hoy"]].map(([i, l]) => `<span class="${l === act ? "on" : ""}">${ic(i, 18)}<small>${l}</small></span>`).join("")}</span>`;
  const avatar = () => `<span class="gx-av">${((window.DM && DM.me && DM.me.nombre) || "D")[0].toUpperCase()}</span>`;
  const menu = items => `<span class="gx-menu">${items.map(([i, l, red]) => `<span class="${red ? "red" : ""}">${ic(i, 16)}${l}</span>`).join("")}</span>`;
  const eva = () => `<span class="gx-eva"><span></span><small>0</small><small>10</small></span>`;
  const select = t => `<span class="gx-sel">${t}${ic("chevron", 14)}</span>`;
  const check = t => `<span class="gx-chk">${ic("check", 16)}${t}</span>`;
  const chip = (t, c) => `<span class="gx-chip"${c ? ` style="--cc:${c}"` : ""}>${t}</span>`;

  /* ---------- contenido ---------- */
  const T = [
    { id: "mover", g: "Empezar", ic: "sparkle", c: "var(--accent)", t: "Moverte por la app", s: "Dónde está cada cosa", go: "panel", cta: "Ir al Dashboard", p: [
      { t: "Arriba tienes las tres secciones del día a día.", v: tabbar("Dashboard") },
      { t: "El círculo con tu inicial abre el menú.", v: row(avatar(), menu([["history", "Histórico"], ["swap", "Sustituciones"], ["clipboard", "Plantillas"], ["help", "Guía"], ["logout", "Cerrar sesión", 1]])) },
      { t: "En el móvil, las secciones pasan a la barra de abajo.", v: `<span class="gx-phone">${tabbar("Hoy")}</span>` },
      { t: "Instálala: Safari → Compartir → «Añadir a pantalla de inicio».", v: row(`<span class="gx-appicon"></span>`, chip("DM book")) }
    ] },
    { id: "dash", g: "Empezar", ic: "grid", c: "var(--ph-F3)", t: "Dashboard", s: "Tus clientes por fase y sus avisos", go: "panel", cta: "Ir al Dashboard", p: [
      { t: "Cada columna es una fase AMMMA.", v: row(pill("Valoración", "var(--ph-F1)"), pill("Aprender", "var(--ph-F2)"), pill("Fijar", "var(--ph-F3)"), pill("Retar", "var(--ph-F4)"), pill("Híbrido", "var(--ph-HIB)"), pill("Smart Ticket", "var(--ph-SMART)")) },
      { t: "Los avisos van por color: rojo es urgente.", v: row(alerta("var(--bad)", "Dolor repetido", "2 de 3 sesiones"), alerta("var(--warn)", "18 días", "sin sesión"), alerta("var(--ok)", "Listo ↑", "cumple criterios")) },
      { t: "Filtra por perfil o busca por nombre.", v: row(`<span class="gx-seg"><span class="on">Todos</span><span>READ</span><span>AFS</span><span>Canjeos</span></span>`) },
      { t: "Cambia a los clientes de un compañero.", v: row(`<span class="gx-lab">Clientes de</span>`, select("Mis clientes")) }
    ] },
    { id: "cliente", g: "Empezar", ic: "user", c: "var(--ph-F2)", t: "Crear un cliente", s: "En menos de un minuto", go: "panel", cta: "Ir al Dashboard", p: [
      { t: "Pulsa «+ Cliente».", v: btn("+ Cliente") },
      { t: "Nombre, perfil y fase. Nada más para empezar.", v: row(chip("NOMBRE"), pill("READ", "var(--pain)"), pill("AFS", "var(--accent)"), pill("Fase 1", "var(--ph-F1)")) },
      { t: "Queda a tu nombre. Puedes pasárselo a otro entrenador.", v: row(`<span class="gx-lab">Entrenador</span>`, select("David")) }
    ] },
    { id: "ficha", g: "Empezar", ic: "note", c: "var(--ph-HIB)", t: "La ficha", s: "Todo sobre el cliente", go: "cliente", cta: "Abrir un cliente", p: [
      { t: "Perfil y fase, arriba. Cada cambio queda guardado en el historial.", v: row(pill("READ", "var(--pain)"), pill("Fase 3 · Fijar", "var(--ph-F3)")) },
      { t: "Ordena los bloques arrastrándolos y pliega los que no uses.", v: `<span class="gx-blocks"><span>⋮⋮ Diario</span><span>⋮⋮ Sesiones</span><span>⋮⋮ Evolución</span></span>` },
      { t: "Se guarda solo. Mira el punto de arriba.", v: row(`<span class="gx-save"><i></i>Guardado</span>`) }
    ] },
    { id: "sesion", g: "En sala", ic: "clipboard", c: "var(--ph-F4)", t: "Crear una sesión", s: "Desde una plantilla", go: "cliente", cta: "Abrir un cliente", p: [
      { t: "En la ficha, pulsa «+ Desde plantilla».", v: btn("+ Desde plantilla", 1) },
      { t: "Elige una de las sugeridas para su perfil y fase.", v: row(chip("READ base"), chip("HIGH · A1"), chip("FAST · B2")) },
      { t: "Marca «partir de la última» para progresar sin reescribir.", v: check("Partir de la última") },
      { t: "Ajusta ejercicios, series, reps y carga.", v: `<span class="gx-ex"><b>Sentadilla goblet</b><span>3 × 8</span><span>16 kg</span><span>RPE 7</span></span>` }
    ] },
    { id: "registrar", g: "En sala", ic: "check", c: "var(--ok)", t: "Registrar en sala", s: "Con el móvil o el iPad", go: "hoy", cta: "Ir a Hoy", p: [
      { t: "Cómo llega: EVA, cansancio y sueño.", v: eva() },
      { t: "Toca cada ejercicio hecho y apunta lo real.", v: row(`<span class="gx-num on">✓</span>`, `<span class="gx-num">2</span>`, `<span class="gx-num">3</span>`) },
      { t: "Termina con EVA final, RPE y cómo ha ido.", v: row(dot("verde", "En objetivo"), dot("amarillo", "Estancado"), dot("rojo", "Ajustar"), dot("dolor", "Dolor 24/48 h")) },
      { t: "Pulsa «Marcar como hecha». Listo.", v: btn("Marcar como hecha", 1) }
    ] },
    { id: "hoy", g: "En sala", ic: "today", c: "var(--ph-F2)", t: "Hoy", s: "Tu pantalla en sala", go: "hoy", cta: "Ir a Hoy", p: [
      { t: "Las sesiones de hoy, arriba.", v: `<span class="gx-list"><span><b>ALEJO</b><small>FAST · A1</small></span><span><b>ESTRELLA</b><small>READ base</small></span></span>` },
      { t: "Debajo, las pasadas que faltan por registrar.", v: alerta("var(--pain)", "Pasadas sin registrar", "2 sesiones") },
      { t: "En el móvil, el botón azul abre la siguiente.", v: `<span class="gx-fab"><small>Registrar</small><b>Alejo</b> →</span>` }
    ] },
    { id: "historico", g: "Seguimiento", ic: "history", c: "var(--accent)", t: "Histórico", s: "Todo lo registrado", go: "historico", cta: "Ver el histórico", p: [
      { t: "Está en el menú.", v: menu([["history", "Histórico"]]) },
      { t: "Elige periodo, entrenador o cliente.", v: row(select("Últimos 30 días"), select("Todos los entrenadores")) },
      { t: "Agrupado por entrenador. Si la dio otro, lo verás.", v: `<span class="gx-list"><span><b>ANDREA</b><small>READ base</small></span><span class="gx-by">Dada por Marina</span></span>` }
    ] },
    { id: "val", g: "Seguimiento", ic: "trend", c: "var(--ph-SMART)", t: "Valoración y tests", s: "Medir y comparar", go: "cliente", cta: "Abrir un cliente", p: [
      { t: "En la ficha → «Evolución»: valoración inicial o retest.", v: row(chip("ISA"), chip("Goniometría"), chip("K-Grip"), chip("K-Power")) },
      { t: "Derecha contra izquierda: el color te dice el LSI.", v: row(`<span class="lsi ok">≥ 90 %</span>`, `<span class="lsi warn">80-89 %</span>`, `<span class="lsi bad">&lt; 80 %</span>`) },
      { t: "Los criterios te dicen cuándo subir de fase.", v: row(check("Criterio cumplido"), pill("Listo para Fase 4", "var(--ok)")) },
      { t: "Más detalle en la pestaña «Valoración inicial» de arriba.", v: `<span class="gx-seg"><span>Uso de la app</span><span class="on">Valoración inicial</span></span>` }
    ] },
    { id: "plantillas", g: "Seguimiento", ic: "clipboard", c: "var(--ph-F1)", t: "Plantillas", s: "Las bases de cada sesión", go: "plantillas", cta: "Ver plantillas", p: [
      { t: "Están en el menú.", v: menu([["clipboard", "Plantillas"]]) },
      { t: "Edítalas o duplícalas para crear variantes.", v: row(chip("READ base"), `<span class="gx-arrow">→</span>`, chip("READ lumbar")) },
      { t: "Son del equipo. Cambiarlas no toca sesiones ya creadas.", v: row(ic("users", 22)) }
    ] },
    { id: "sust", g: "Equipo", ic: "swap", c: "var(--ph-F4)", t: "Sustituciones", s: "Cuando te vas de vacaciones", go: "relevos", cta: "Ir a Sustituciones", p: [
      { t: "Menú → Sustituciones. Pon tus fechas.", v: row(`<span class="gx-lab">Del</span>`, chip("20 dic"), `<span class="gx-lab">al</span>`, chip("6 ene")) },
      { t: "«+ Añadir cliente» y elige quién lo cubre.", v: row(btn("+ Añadir cliente"), chip("Marina", "var(--accent)")) },
      { t: "Rellena la ficha y envíala por WhatsApp.", v: btn(`${ic("send", 16)} Ficha al sustituto`, 1) },
      { t: "Tu compañero lo ve en su Dashboard y en Hoy.", v: pill("Sustitución · titular David", "var(--accent)") },
      { t: "Al volver, lee el registro de vuelta y quítalo.", v: btn("Quitar de sustituciones") }
    ] },
    { id: "equipo", g: "Equipo", ic: "users", c: "var(--bad)", t: "Equipo", s: "Solo admins", admin: true, p: [
      { t: "El número rojo dice cuántos esperan aprobación.", v: `<span class="gx-team">${ic("users", 16)}Equipo<i>1</i></span>` },
      { t: "Dale su rol: entrenador/a o admin.", v: row(select("Pendiente"), `<span class="gx-arrow">→</span>`, select("Entrenador/a")) },
      { t: "Su nombre debe ser el mismo que en las fichas.", v: row(chip("David"), `<span class="gx-arrow">=</span>`, `<span class="gx-lab">Entrenador: David</span>`) },
      { t: "Descarga una copia de los datos de vez en cuando.", v: btn("Exportar copia") }
    ] }
  ];
  const DIA = [["today", "Abre Hoy", "hoy"], ["check", "Registra en sala", "registrar"], ["grid", "Revisa los avisos", "dash"], ["history", "Mira el histórico", "historico"]];
  const temas = () => T.filter(x => !x.admin || (window.DM && DM.me && DM.me.rol === "admin"));

  /* ---------- estilos ---------- */
  const st = document.createElement("style");
  st.textContent = `
  .gx{max-width:980px}
  .gx-hero{margin:16px 0 6px;padding:20px;border-radius:20px;background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 14%,var(--surface)),var(--surface));border:1px solid var(--line)}
  .gx-hero h2{font-size:20px;margin:0 0 14px}
  .gx-day{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;counter-reset:d}
  .gx-dstep{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;border:0;background:transparent;font:inherit;color:var(--ink);cursor:pointer;padding:6px 4px;border-radius:14px}
  .gx-dstep:hover{background:var(--surface-2)}
  .gx-dstep .c{width:56px;height:56px;border-radius:18px;display:grid;place-items:center;background:var(--accent);color:#fff;box-shadow:0 6px 16px color-mix(in srgb,var(--accent) 30%,transparent)}
  .gx-dstep .c .bki{width:26px;height:26px}
  .gx-dstep b{font-size:14px}
  .gx-dstep small{font-size:11px;font-weight:800;color:var(--accent);letter-spacing:.06em}
  .gx-dstep:not(:last-child)::after{content:"";position:absolute;top:34px;left:calc(50% + 38px);right:calc(-50% + 38px);height:2px;background:color-mix(in srgb,var(--accent) 35%,transparent)}
  .gx-sec{margin-top:22px}
  .gx-sec h3{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:0 0 10px}
  .gx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
  .gx-card{position:relative;display:flex;gap:12px;align-items:center;text-align:left;border:1px solid var(--line);background:var(--surface);border-radius:16px;padding:14px;font:inherit;color:var(--ink);cursor:pointer;transition:transform .12s,box-shadow .12s,border-color .12s}
  .gx-card:hover{border-color:color-mix(in srgb,var(--c) 50%,var(--line));box-shadow:0 6px 18px rgba(29,29,27,.08);transform:translateY(-1px)}
  .gx-card:active{transform:scale(.98)}
  .gx-tile{width:44px;height:44px;border-radius:13px;display:grid;place-items:center;flex:none;background:var(--c);color:#fff}
  .gx-tile .bki{width:22px;height:22px}
  .gx-card b{display:block;font-size:15px}
  .gx-card small{display:block;color:var(--muted);font-size:13px}
  .gx-card .ok{position:absolute;top:10px;right:10px;color:var(--ok)}
  .gx-prog{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--muted);margin-top:14px}
  .gx-prog .pbar{flex:1;max-width:240px}
  /* tema */
  .gx-back{display:inline-flex;align-items:center;gap:6px;border:0;background:transparent;color:var(--accent);font:inherit;font-weight:700;padding:6px 0;cursor:pointer}
  .gx-back .bki{transform:rotate(90deg)}
  .gx-head{display:flex;align-items:center;gap:14px;margin:8px 0 18px}
  .gx-head .gx-tile{width:60px;height:60px;border-radius:18px}.gx-head .gx-tile .bki{width:30px;height:30px}
  .gx-head h1{margin:0}.gx-head p{margin:2px 0 0;color:var(--muted)}
  .gx-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;max-width:720px}
  .gx-step{display:grid;grid-template-columns:36px 1fr;gap:14px;align-items:start;background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px 16px}
  .gx-n{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--c);color:#fff;font-weight:800;font-family:var(--f-display)}
  .gx-step p{margin:5px 0 10px;font-size:15.5px;font-weight:600;line-height:1.35}
  .gx-foot{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px;max-width:720px}
  /* maquetas */
  .gx-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .gx-btn{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--surface);border-radius:10px;padding:7px 13px;font-weight:700;font-size:14px}
  .gx-btn.p{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}
  .gx-pill{display:inline-flex;border-radius:999px;padding:3px 10px;font-size:12.5px;font-weight:700;background:color-mix(in srgb,var(--c) 15%,transparent);color:var(--c);border:1px solid color-mix(in srgb,var(--c) 35%,transparent)}
  .gx-chip{display:inline-flex;align-items:center;border-radius:8px;padding:4px 10px;font-size:13px;font-weight:600;background:var(--surface-2);color:var(--cc,var(--ink))}
  .gx-dotl{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;background:var(--surface-2);border-radius:999px;padding:4px 10px}
  .gx-al{display:flex;flex-direction:column;min-width:130px;border:1px solid var(--line);border-left:4px solid var(--c);background:var(--surface);border-radius:10px;padding:6px 10px}
  .gx-al b{font-size:13px}.gx-al small{font-size:12px;color:var(--muted)}
  .gx-tabbar{display:inline-flex;gap:2px;background:var(--surface-2);border-radius:14px;padding:4px}
  .gx-tabbar span{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 14px;border-radius:10px;color:var(--muted)}
  .gx-tabbar span.on{background:var(--surface);color:var(--accent);box-shadow:var(--shadow)}
  .gx-tabbar small{font-size:11px;font-weight:700}
  .gx-phone{display:inline-flex;align-items:flex-end;width:190px;height:110px;border:2px solid var(--line);border-radius:22px;padding:6px;background:var(--bg)}
  .gx-phone .gx-tabbar{width:100%;justify-content:space-around;border-radius:14px}
  .gx-phone .gx-tabbar span{padding:4px 6px}
  .gx-av{width:34px;height:34px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;font-weight:800;font-family:var(--f-display)}
  .gx-menu{display:inline-flex;flex-direction:column;gap:2px;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:5px;box-shadow:var(--shadow);min-width:170px}
  .gx-menu span{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;font-size:13.5px;font-weight:600}
  .gx-menu span .bki{color:var(--muted)}.gx-menu span.red,.gx-menu span.red .bki{color:var(--bad)}
  .gx-appicon{width:48px;height:48px;border-radius:12px;background:url(icon-192.png) center/cover,var(--accent);box-shadow:var(--shadow)}
  .gx-seg{display:inline-flex;background:var(--surface-2);border-radius:9px;padding:3px;gap:2px}
  .gx-seg span{padding:4px 10px;border-radius:7px;font-size:12.5px;font-weight:600;color:var(--muted)}
  .gx-seg span.on{background:var(--surface);color:var(--ink);box-shadow:var(--shadow)}
  .gx-lab{font-size:13px;font-weight:600;color:var(--muted)}
  .gx-sel{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--line);background:var(--surface);border-radius:999px;padding:5px 12px;font-weight:700;font-size:13.5px}
  .gx-blocks{display:flex;flex-direction:column;gap:5px;max-width:240px}
  .gx-blocks span{border:1px solid var(--line);background:var(--surface);border-radius:10px;padding:7px 10px;font-weight:700;font-size:13.5px;color:var(--ink)}
  .gx-blocks span:nth-child(2){transform:translateX(10px) rotate(-1.5deg);box-shadow:0 8px 18px rgba(29,29,27,.15);border-color:var(--accent)}
  .gx-save{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--muted)}.gx-save i{width:8px;height:8px;border-radius:50%;background:var(--ok)}
  .gx-chk{display:inline-flex;align-items:center;gap:8px;font-weight:600;font-size:14px}.gx-chk .bki{color:var(--ok)}
  .gx-ex{display:inline-flex;flex-wrap:wrap;gap:8px;align-items:center;background:var(--surface-2);border-radius:10px;padding:8px 12px;font-size:13.5px}
  .gx-ex span{background:var(--surface);border:1px solid var(--line);border-radius:7px;padding:2px 8px;font-weight:600}
  .gx-eva{position:relative;display:block;max-width:300px;padding-bottom:16px}
  .gx-eva > span{display:block;height:10px;border-radius:99px;background:linear-gradient(90deg,#1F9D6B,#EAB308 50%,#DC2626);position:relative}
  .gx-eva > span::after{content:"";position:absolute;left:28%;top:-8px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.25)}
  .gx-eva small{position:absolute;bottom:0;font-size:11px;color:var(--muted)}.gx-eva small:last-child{right:0}
  .gx-num{width:32px;height:32px;border-radius:50%;border:2px solid var(--accent);color:var(--accent);display:grid;place-items:center;font-weight:800}
  .gx-num.on{background:var(--accent);color:#fff}
  .gx-list{display:flex;flex-direction:column;gap:6px;max-width:300px}
  .gx-list > span{display:flex;justify-content:space-between;align-items:center;gap:8px;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:7px 10px}
  .gx-list b{font-size:13.5px}.gx-list small{font-size:12px;color:var(--muted)}
  .gx-by{align-self:flex-start;border:0!important;background:var(--accent-soft)!important;color:var(--accent);font-size:12px;font-weight:700;padding:2px 8px!important}
  .gx-fab{display:inline-flex;align-items:center;gap:8px;background:#4341EC;color:#fff;border-radius:999px;padding:8px 14px;box-shadow:0 8px 20px rgba(67,65,236,.35);font-size:15px}
  .gx-fab small{font-size:11px;opacity:.85;font-weight:700}
  .gx-arrow{font-weight:800;color:var(--muted)}
  .gx-team{position:relative;display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 14px;border-radius:999px;background:var(--accent-soft);color:var(--accent);font-weight:700}
  .gx-team i{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;border-radius:9px;background:var(--bad);color:#fff;font-size:11px;font-style:normal;font-weight:800;display:grid;place-items:center}
  @media (max-width:640px){
    .gx-day{grid-template-columns:1fr 1fr;row-gap:16px}
    .gx-dstep:nth-child(2)::after{display:none}
    .gx-step{grid-template-columns:30px 1fr;padding:12px}
    .gx-n{width:28px;height:28px}
    .gx-head .gx-tile{width:50px;height:50px}
  }`;
  document.head.appendChild(st);

  /* ---------- vistas ---------- */
  const cab = () => {
    const tabs = `<div class="seg" role="group" aria-label="Guía"><button data-act="guia-tab" data-v="app" aria-pressed="${S.guiaTab !== "val"}">Uso de la app</button><button data-act="guia-tab" data-v="val" aria-pressed="${S.guiaTab === "val"}">Valoración inicial</button></div>`;
    return `<div class="row"><h1>Guía</h1><span class="spacer"></span>${tabs}</div>`;
  };
  function portada() {
    const L = temas(), v = vistos(), n = L.filter(x => v[x.id]).length;
    const grupos = [...new Set(L.map(x => x.g))];
    return `<div class="gx">
      <section class="gx-hero"><h2>Tu día con DE MOVEMENT book</h2>
        <div class="gx-day">${DIA.map(([i, l, id], k) => `<button class="gx-dstep" data-act="gx-open" data-id="${id}"><span class="c">${ic(i, 26)}</span><small>PASO ${k + 1}</small><b>${l}</b></button>`).join("")}</div>
      </section>
      <div class="gx-prog"><span class="pbar"><span style="width:${Math.round(n / L.length * 100)}%"></span></span>${n} de ${L.length} temas vistos</div>
      ${grupos.map(g => `<div class="gx-sec"><h3>${esc(g)}</h3><div class="gx-grid">${L.filter(x => x.g === g).map(x => `
        <button class="gx-card" style="--c:${x.c}" data-act="gx-open" data-id="${x.id}"><span class="gx-tile">${ic(x.ic, 22)}</span><span><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span>${v[x.id] ? `<span class="ok" aria-label="Visto">${ic("check", 18)}</span>` : ""}</button>`).join("")}</div></div>`).join("")}
    </div>`;
  }
  function tema(x) {
    const L = temas(), i = L.indexOf(x), sig = L[i + 1];
    return `<div class="gx" style="--c:${x.c}">
      <button class="gx-back" data-act="gx-back">${ic("chevron", 16)}Todos los temas</button>
      <div class="gx-head"><span class="gx-tile">${ic(x.ic, 30)}</span><div><h1>${esc(x.t)}</h1><p>${esc(x.s)}</p></div></div>
      <ol class="gx-steps">${x.p.map((p, k) => `<li class="gx-step"><span class="gx-n">${k + 1}</span><div><p>${esc(p.t)}</p>${p.v || ""}</div></li>`).join("")}</ol>
      <div class="gx-foot">${x.go ? `<button class="btn primary" data-act="guia-go" data-v="${x.go}">${esc(x.cta)} →</button>` : ""}
        ${sig ? `<button class="btn" data-act="gx-open" data-id="${sig.id}">Siguiente: ${esc(sig.t)} →</button>` : `<button class="btn" data-act="gx-back">Volver a los temas</button>`}</div>
    </div>`;
  }
  viewGuia = function () {
    if (S.guiaTab === "val") return `${cab()}${viewGuiaVal()}`;
    const x = S.gxId && temas().find(t => t.id === S.gxId);
    return `${cab()}${x ? tema(x) : portada()}`;
  };
  A["gx-open"] = el => { S.gxId = el.dataset.id; S.guiaTab = "app"; marcar(S.gxId); if (S.view !== "guia") go("guia"); else { render(); window.scrollTo(0, 0); } };
  const navBase = A["nav"]; A["nav"] = el => { if (el.dataset.v === "guia") S.gxId = null; return navBase(el); };
  A["gx-back"] = () => { S.gxId = null; render(); window.scrollTo(0, 0); };
})();
