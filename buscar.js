/* ============================================================
   DE MOVEMENT book · buscar.js — la lupa busca en toda la app
   La lupa de siempre (`gsearch`, Ctrl+K) abre dos apartados: «Toda la app» y «Solo clientes» (el buscador de antes, sin cambios).
   Recuerda el último en este dispositivo (localStorage dm-buscar).
   «Toda la app»: clientes, pantallas y acciones (`SITIOS`), notas pendientes, plantillas, ejercicios (con las sesiones y plantillas
   donde salen), Comunidad y Guía. Solo lee: cada resultado usa una acción que ya existía. Lo de administrador no sale a un entrenador.
   Se carga tras cambiar.js y antes de arrastre.js. Quitarlo de index.html deja la lupa como estaba.
   ============================================================ */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined" || typeof gsRows !== "function") return;
  const ic = (n, s) => (window.DMicon ? DMicon(n, s || 20) : "");
  const adm = () => typeof dmAdmin === "function" && dmAdmin();
  const nav = v => () => A["nav"]({ dataset: { v } }), act = (k, d) => () => A[k]({ dataset: d || {} });
  const LS = "dm-buscar"; let R = [], datos = null; // R = qué hace cada fila; datos = lo que se prepara una vez al abrir
  S.bq = { m: "todo", mas: {}, ej: "", q: "" };

  /* ---------- pantallas y acciones: [nombre, dónde está, otras palabras, icono, qué hace, cuándo sale] ---------- */
  const SITIOS = [
    ["Hoy", "Sesiones del día", "inicio agenda siguiente", "today", () => { S.ce = false; go("hoy"); }],
    ["Centro", "Hoy", "equipo resumen direccion actua", "grid", () => { S.ce = true; go("hoy"); }, adm],
    ["Calendario del equipo", "Menú de cuenta", "semana horario entrenadores quien entrena agenda", "calendar", () => A["cq-ir"](), () => !!window.DMcalEq && dmAdmin()],
    ["Clientes: lista", "Clientes", "personas buscar", "users", () => go("clientes")],
    ["Clientes: fases", "Clientes", "tablero columnas ammma dashboard", "grid", () => go("panel")],
    ["Clientes con notas pendientes", "Clientes", "solucionar filtro", "note", () => { S.etN = true; S.etF = []; S.cq = ""; S.cf = "todos"; go("clientes"); }],
    ["Cliente nuevo", "Clientes", "alta crear añadir", "user", act("new-client")],
    ["Etiquetas del equipo", "Clientes", "gestionar crear color borrar", "note", act("et-gestor")],
    ["Sustituciones: cubro yo", "Sustituciones", "relevos sustituto", "relevo", act("cb-ir", { v: "cub" })],
    ["Sustituciones: libres", "Sustituciones", "relevos sin sustituto coger", "relevo", act("cb-ir", { v: "lib" })],
    ["Mis vacaciones", "Sustituciones", "relevos dias fechas", "plane", act("cb-ir", { v: "vac" })],
    ["Sustituciones: equipo", "Sustituciones", "relevos quien cubre vacaciones", "users", act("cb-ir", { v: "eq" })],
    ["Comunidad", "Consultas del equipo", "chat foro preguntas casos ideas", "chat", () => { S.fo.id = null; S.fo.esp = "equipo"; go("comunidad"); }],
    ["Mejora o error de la app", "Menú de cuenta", "fallo problema sugerencia avisar", "alert", act("fo-app-new")],
    ["Grupos", "Smart Groups", "clases smart sala", "dumbbell", nav("grupos"), () => !!(window.DMgrupos && DMgrupos.puede())],
    ["Biblioteca de ejercicios", "Menú de cuenta", "catalogo hub posicion patron musculo region movilidad activacion plyo", "figura", nav("ejercicios")],
    ["Ejercicios por lesión o patología", "Ejercicios", "condicion rehabilitacion rodilla hombro lumbar readaptacion", "figura", () => DMejer.porLesion()],
    ["Ejercicios repetidos", "Ejercicios", "unificar juntar duplicados fusionar mismo nombre", "figura", () => DMejer.repetidos()],
    ["Plantillas", "Menú de cuenta", "sesiones tipo modelo", "clipboard", nav("plantillas")],
    ["Histórico", "Menú de cuenta", "sesiones pasadas hechas marcas", "history", nav("historico")],
    ["Calculadora de RM", "Menú de cuenta", "1rm marca repeticion maxima fuerza kilos", "trend", act("mc-open")],
    ["Notas y comunicados", "Menú de cuenta", "mensajes equipo avisos recibidos enviados", "chat", act("cm-lista")],
    ["Mensajes programados", "Centro", "recurrentes automaticos aviso equipo recordatorio creditos timp abono fin de mes", "calendar", act("pg-lista"), adm],
    ["Clientes sin venir", "Centro", "inactivos ausentes sin actividad dias motivo", "calendar", () => A["ina-centro"](), adm],
    ["Incidencias", "Hoy", "notion pendiente", "alert", () => { S.ce = false; DMdh.abrir("incid"); }],
    ["Enlace de incidencias", "Menú de cuenta", "notion mes tabla cambiar", "link", act("inc-enlace"), adm],
    ["Ajustes", "Menú de cuenta", "configuracion plazos dias aviso sin venir vacaciones copia opciones", "sliders", nav("ajustes"), () => adm() && !!window.DMaj],
    ["Papelera", "Menú de cuenta", "recuperar borrado eliminado restaurar deshacer", "trash", nav("papelera"), () => !!window.DMpap],
    ["Personas y copias", "Menú de cuenta", "copia seguridad exportar importar equipo permisos cuentas aprobar", "save", act("bk-team"), adm],
    ["Guía de uso", "Menú de cuenta", "ayuda como funciona instrucciones", "help", nav("guia")],
    ["Guía de la valoración inicial", "Guía", "isa goniometria dinamometria test postura", "help", () => { S.guiaTab = "val"; go("guia"); }],
    ["Modo claro u oscuro", "Menú de cuenta", "tema apariencia noche color", "moon", act("theme")]
  ];

  /* ---------- texto ---------- */
  const VACIAS = new Set("a al como con cual de del donde el en es esta la las lo los me mi para por que se un una y o hago hacer puedo ver veo app".split(" "));
  const palabras = q => { const W = normName(q).split(/[^a-z0-9ñ]+/).filter(Boolean), U = W.filter(w => !VACIAS.has(w)); return (U.length ? U : W).map(w => w.length > 5 ? w.replace(/(es|s)$/, "") : w); };
  // 0 = no coincide; 3 = el título empieza así; 2 = todo está en el título; 1 = está en el resto
  function nota(W, titulo, resto) { const t = normName(titulo), h = t + " " + normName(resto || ""); if (!W.every(w => h.includes(w))) return 0; return t.startsWith(W[0]) && W.every(w => t.includes(w)) ? 3 : W.every(w => t.includes(w)) ? 2 : 1; }
  const mejor = (L, W, tit, res) => L.map(x => [nota(W, tit(x), res(x)), x]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  const limpio = h => { const d = document.createElement("div"); d.innerHTML = h || ""; return d.textContent; };
  const nCli = id => ((S.clients[id] || {}).nombre || "Cliente");

  function prepara() {
    return datos || (datos = {
      ej: ejUses().filter(e => e.nombre),
      guia: window.DMguia ? DMguia.temas().map(x => ({ id: x.id, t: x.t, s: x.s, p: x.p.map(p => limpio(p.t)) })) : [],
      foro: window.DMforo ? DMforo.hilos().map(h => ({ id: h.id, t: h.titulo || "", x: h.texto || "", a: h.autor || "", r: DMforo.msgsDe(h.id).map(m => m.texto || "").join(" ") })) : [],
      notas: Object.values(S.clients).filter(c => c.activo !== false).flatMap(c => (window.DMnotas ? DMnotas.pendientes(c) : []).map(t => ({ t, c })))
    });
  }

  /* ---------- filas ---------- */
  const fila = (icono, t, sub, fn, sigue) => { R.push({ fn, sigue }); return `<button type="button" class="bq-r" data-act="bq-go" data-i="${R.length - 1}"><span class="bq-i">${ic(icono)}</span><span class="bq-t"><b>${esc(t)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span></button>`; };
  function grupo(k, titulo, L, pinta, tope) {
    if (!L.length) return ""; const n = S.bq.mas[k] ? 40 : tope;
    return `<section class="bq-g" aria-label="${titulo}"><h3>${titulo}</h3>${L.slice(0, n).map(pinta).join("")}${L.length > n && !S.bq.mas[k] ? `<button type="button" class="bq-mas" data-act="bq-mas" data-k="${k}">Ver más (${L.length - n})</button>` : ""}</section>`;
  }
  const sitios = () => SITIOS.filter(x => !x[5] || x[5]());
  const filaSitio = x => fila(x[3], x[0], x[1], x[4]);
  const filaEj = e => fila("dumbbell", e.nombre, [e.ses ? `${e.ses} ${e.ses === 1 ? "vez" : "veces"} en sesiones` : "", e.tpl ? `${e.tpl} en plantillas` : ""].filter(Boolean).join(" · ") || "En el catálogo", () => { S.bq.ej = e.k; pinta(); }, true);

  function detalleEj() {
    const e = prepara().ej.find(x => x.k === S.bq.ej); if (!e) return "";
    const it = o => { for (const b of o.bloques || []) for (const i of b.items || []) if (i.ejercicio && ejKey(i.ejercicio) === e.k) return i; };
    const Se = Object.values(S.sessions).filter(s => S.clients[s.clientId]).map(s => [s, it(s)]).filter(x => x[1]).sort((a, b) => String(b[0].fecha).localeCompare(String(a[0].fecha)));
    const Pl = Object.values(S.templates).filter(it);
    const pauta = i => [[i.series, i.reps].filter(Boolean).join(" × "), i.carga ? i.carga + (/^[\d.,]+$/.test(String(i.carga)) ? " kg" : "") : ""].filter(Boolean).join(" · ");
    return `<button type="button" class="bq-mas" data-act="bq-atras">Volver a los resultados</button><h3 class="bq-ej">${esc(e.nombre)}</h3>${window.DMejer && DMejer.lista().some(x => x.k === e.k) ? `<button type="button" class="bq-mas" data-act="ejh-ver" data-v="${esc(e.k)}">Ver su ficha</button>` : ""}
      ${grupo("se", "Sesiones", Se, ([s, i]) => fila("today", nCli(s.clientId), [fmt(s.fecha), s.estado === "hecha" ? "hecha" : "planificada", pauta(i)].filter(Boolean).join(" · "), () => A["open-session"]({ dataset: { id: s.id }, textContent: "" })), 8)}
      ${grupo("pl", "Plantillas", Pl, t => fila("clipboard", t.nombre || "Plantilla", "", act("open-template", { id: t.id })), 5)}
      ${Se.length || Pl.length ? "" : `<p class="bq-0">Está en el catálogo, pero no sale en ninguna sesión ni plantilla.</p>`}`;
  }
  function todo(q) {
    R = []; if (cargando()) return esqueleto("Cargando los datos…", 4); if (S.bq.ej) return detalleEj();
    if (!q) return `<p class="bq-0">Clientes, ejercicios, plantillas, notas, consultas del equipo y ayuda.</p>${grupo("si", "Ir a", sitios(), filaSitio, 6)}`;
    const D = prepara(), W = palabras(q); if (!W.length) return `<p class="bq-0">Escribe alguna letra o número.</p>`;
    const h = grupo("cl", "Clientes", cliList(q, "todos").sort((a, b) => normName(b.nombre).includes(normName(q)) - normName(a.nombre).includes(normName(q))), c => cliNameRow(c, "gs-open"), 4)
      + grupo("si", "Ir a", mejor(sitios(), W, x => x[0], x => x[1] + " " + x[2]), filaSitio, 4)
      + grupo("no", "Notas pendientes", mejor(D.notas, W, x => x.t, x => x.c.nombre), x => fila("note", x.t, x.c.nombre, () => go("cliente", { id: x.c.id })), 3)
      + grupo("ej", "Ejercicios", mejor(D.ej.slice().sort((a, b) => (b.ses + b.tpl) - (a.ses + a.tpl)), W, x => x.nombre, () => ""), filaEj, 4)
      + grupo("pl", "Plantillas", mejor(Object.values(S.templates), W, x => x.nombre, x => [x.tipo, x.dia].join(" ")), t => fila("clipboard", t.nombre || "Plantilla", t.tipo || "", act("open-template", { id: t.id })), 3)
      + grupo("fo", "Comunidad", mejor(D.foro, W, x => x.t, x => [x.x, x.a, x.r].join(" ")), x => fila("chat", x.t, x.a, () => { go("comunidad"); A["fo-open"]({ dataset: { id: x.id } }); }), 3)
      + grupo("gu", "Guía", mejor(D.guia, W, x => x.t, x => x.s + " " + x.p.join(" ")), x => fila("help", x.t, x.p.find(p => nota(W, p)) || x.s, act("gx-open", { id: x.id })), 3);
    return h || vacio(`No hay nada con «${esc(q)}».`);
  }

  /* ---------- la hoja ---------- */
  const deTodo = () => S.bq.m === "todo" && !!document.querySelector("#modal .bq");
  gsRows = (prev => q => deTodo() ? todo(q) : prev(q))(gsRows);
  function pinta() { const r = document.getElementById("gres"), i = document.getElementById("gq"); if (!r || !i) return; r.innerHTML = gsRows(i.value.trim()); r.scrollTop = 0; }
  function cabecera() {
    const t = S.bq.m === "todo", i = document.getElementById("gq"); i.placeholder = t ? "Buscar en toda la app" : "Buscar cliente"; i.setAttribute("aria-label", i.placeholder);
    document.querySelectorAll(".bq-m button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === S.bq.m)));
  }
  gsModal = (prev => function () {
    let m = "todo"; try { m = localStorage.getItem(LS) === "cli" ? "cli" : "todo"; } catch (e) {}
    datos = null; S.bq = { m, mas: {}, ej: "", q: "" }; prev();
    const b = document.querySelector("#modal .gsbox"); if (!b) return; b.parentElement.classList.add("bq");
    b.insertAdjacentHTML("afterend", `<div class="bq-m" role="group" aria-label="Dónde buscar"><button type="button" data-act="bq-m" data-v="todo">Toda la app</button><button type="button" data-act="bq-m" data-v="cli">Solo clientes</button></div>`);
    cabecera(); pinta();
  })(gsModal);
  A["bq-m"] = el => { S.bq.m = el.dataset.v; S.bq.ej = ""; S.bq.mas = {}; try { localStorage.setItem(LS, S.bq.m); } catch (e) {} cabecera(); pinta(); const i = document.getElementById("gq"); if (i) i.focus(); };
  A["bq-mas"] = el => { S.bq.mas[el.dataset.k] = true; const r = document.getElementById("gres"), y = r.scrollTop; pinta(); r.scrollTop = y; };
  A["bq-atras"] = () => { S.bq.ej = ""; S.bq.mas = {}; pinta(); };
  A["bq-go"] = el => { const x = R[+el.dataset.i]; if (!x) return; if (!x.sigue) closeModal(); x.fn(); };

  // al escribir se vuelve a empezar (antes de que index.html pinte los resultados)
  document.addEventListener("input", e => { if (e.target && e.target.id === "gq") { S.bq.ej = ""; S.bq.mas = {}; } }, true);
  document.addEventListener("keydown", e => {
    if (!deTodo() || !e.target.closest || !e.target.closest(".bq")) return; const F = [...document.querySelectorAll("#gres button")];
    if (e.key === "Enter" && e.target.id === "gq") { e.preventDefault(); e.stopPropagation(); if (e.target.value.trim() && F[0]) F[0].click(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { const i = F.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1); e.preventDefault(); (i < 0 ? document.getElementById("gq") : F[Math.min(i, F.length - 1)] || e.target).focus(); }
  }, true);

  const lupa = document.querySelector('[data-act="gsearch"]'); if (lupa) { lupa.setAttribute("aria-label", "Buscar en la app (Ctrl+K)"); lupa.title = "Buscar en la app (Ctrl+K)"; }

  const st = document.createElement("style"); st.id = "bq-css";
  st.textContent = `
  .bq .gres{height:min(56vh,520px);max-height:none}
  .bq-m{display:grid;grid-template-columns:1fr 1fr;margin:0 0 8px;border:1px solid var(--grey,var(--line));border-radius:12px;overflow:hidden}
  .bq-m button{min-height:44px;border:0;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  .bq-m button[aria-pressed="true"]{background:var(--ink);color:var(--surface)}
  .bq-m button:focus-visible{outline-offset:-2px}
  .bq-g{margin:0 0 16px}
  .bq-g h3{margin:0;padding:8px 8px 4px;font-size:13px;font-weight:600;color:var(--muted)}
  .bq h3.bq-ej{margin:4px 8px 8px;font-size:17px}
  .bq-r{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:8px;border:0;border-radius:8px;background:transparent;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
  .bq-r:hover{background:var(--surface-2)}
  .bq-i{display:grid;place-items:center;flex:none;width:32px;color:var(--accent)}
  .bq-t{min-width:0;flex:1}
  .bq-t b{display:block;font-size:15px;font-weight:600;line-height:1.35;overflow-wrap:anywhere}
  .bq-t small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13px;line-height:1.4;color:var(--muted)}
  .bq-mas{min-height:44px;padding:4px 8px;border:0;background:transparent;color:var(--accent);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  .bq-0{margin:8px;font-size:15px;color:var(--muted)}`;
  document.head.appendChild(st);
})();
