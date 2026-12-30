/* DE MOVEMENT book · Incidencias (recordatorio para pasarlas a Notion)
   - Botón «⚠ Incidencia» en Registrar (debajo de la cabecera de la sesión) y en la ficha del cliente.
     Un toque abre una hoja corta: cliente y fecha ya puestos; una línea de qué ha pasado (opcional).
   - Queda «pendiente de pasar a Notion»: línea en Hoy › «Cuando tengas un momento», aviso en la ficha y número
     rojo en la pestaña Dashboard, hasta que se pulsa «Hecho · ya en Notion».
   - «Copiar y abrir Notion»: copia el texto con los campos de la base del mes (Cliente, Fecha de apertura,
     Servicio, Apertura incidencia, Encargado, Estado) y abre la base de incidencias del mes (o la página del año si no hay enlace).
   - Los viernes, recordatorio de la actualización semanal. Los admins ven las pendientes de todo el equipo.
   - Enlace con el cierre de la sesión (Registrar → Finalizar sesión): casilla «Esto es una incidencia» junto a las
     notas (la app la sugiere si el texto suena a incidencia) y botón «Abrir incidencia» en el aviso «Última sesión»
     que sale arriba en las siguientes sesiones (Diseñar y Registrar).
   Datos: colección «incidencias» de la tabla docs (una fila por incidencia). Enlace de cada mes: config.notionMeses.
   - Admins: aviso en Hoy desde el último viernes de cada mes para poner el enlace del mes siguiente. */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  const NOTION_TODAS = "https://app.notion.com/p/2a0d86a9538280e594eff7287daa0cb4"; // INCIDENCIAS (todos los años)
  const NOTION_ANIO = { 2026: "https://app.notion.com/p/2e2d86a9538280628368e0aa021b3475", 2027: "https://www.notion.so/443d86a95382803b81edddf1f6ae4738" }; // INCIDENCIAS 2026 y 2027 (las tablas de cada año)
  const NOTION_DEF = { "2026-12": "https://www.notion.so/426d86a9538280a397c2e600b0690ccf", "2027-01": "https://app.notion.com/p/443d86a9538280e484d7d784d6f65185" }; // ya puestos: DICIEMBRE 2026 y ENERO 2027
  const I = {}; let db = null, listo = false;
  S.inc = S.inc || { todo: false };

  const yo = () => (window.dmYo ? dmYo() : "") || "";
  const yoId = () => (window.DM && DM.me && DM.me.id) || "";
  const esAdmin = () => !!(window.DM && DM.me && DM.me.rol === "admin");
  const nrm = x => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
  const mio = x => (x.autorId && x.autorId === yoId()) || nrm(x.autor) === nrm(yo());
  const capi = s => String(s || "").toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase());
  const ddmmaaaa = f => { const [a, m, d] = String(f || "").split("-"); return d ? `${d}/${m}/${a}` : f; };
  const lista = () => Object.entries(I).map(([id, x]) => ({ id, ...x })).sort((a, b) => String(b.creado).localeCompare(String(a.creado)));
  const pendientes = (todo) => lista().filter(x => !x.notion && (todo || mio(x)));
  const delCliente = cid => pendientes(true).filter(x => x.clientId === cid);
  function enlace() {
    const mes = today().slice(0, 7), u = urlMes(mes);
    return u ? { url: u, mes: true } : { url: NOTION_ANIO[mes.slice(0, 4)] || NOTION_TODAS, mes: false };
  }
  const meses = () => (S.config && S.config.notionMeses) || {};
  function urlMes(mes) { const v = S.config && S.config.notionIncidencias; return meses()[mes] || (v && v.mes === mes && v.url) || NOTION_DEF[mes] || ""; }

  /* ---------- estilos ---------- */
  const st = document.createElement("style");
  st.textContent = `
  .inc-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0 4px}
  .inc-btn{display:inline-flex;align-items:center;gap:8px;border:1px solid color-mix(in srgb,var(--bad) 55%,var(--line));background:color-mix(in srgb,var(--bad) 9%,var(--surface));color:var(--bad);border-radius:999px;padding:8px 16px;min-height:42px;font:inherit;font-weight:750;font-size:15px;cursor:pointer;transition:transform .08s,background .15s}
  .inc-btn:hover{background:color-mix(in srgb,var(--bad) 15%,var(--surface))}
  .inc-btn .bki{flex:none}
  .inc-row .inc-p{font-size:13px;color:var(--muted)}
  .inc-row .inc-p b{color:var(--bad)}
  .inc-card{margin:12px 0 16px;border:1px solid color-mix(in srgb,var(--bad) 40%,var(--line));border-left:5px solid var(--bad);border-radius:12px;background:color-mix(in srgb,var(--bad) 7%,var(--surface));padding:12px 12px}
  .inc-card.vie{border-color:color-mix(in srgb,var(--warn) 45%,var(--line));border-left-color:var(--warn);background:color-mix(in srgb,var(--warn) 10%,var(--surface))}
  .inc-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .inc-h h2{margin:0;font-size:17px;display:flex;align-items:center;gap:8px;color:var(--ink)}
  .inc-h h2 .bki{color:var(--bad)}
  .inc-card.vie .inc-h h2 .bki{color:var(--warn)}
  .inc-h .spacer{flex:1}
  .inc-h p{margin:4px 0 0;flex-basis:100%;font-size:13px;color:var(--muted)}
  .inc-seg{display:inline-flex;gap:4px;background:var(--surface-2);border-radius:999px;padding:4px}
  .inc-seg button{border:0;background:none;border-radius:999px;padding:4px 12px;font:inherit;font-size:13px;font-weight:700;color:var(--muted);cursor:pointer;min-height:30px}
  .inc-seg button[aria-pressed="true"]{background:var(--surface);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line)}
  .inc-l{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:8px}
  .inc-l li{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:8px 12px;display:grid;gap:8px}
  .inc-l .t{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;min-width:0}
  .inc-l .t b{font-size:15px;color:var(--ink)}
  .inc-l .t small{color:var(--muted);font-size:13px}
  .inc-l .tx{font-size:15px;line-height:1.4;color:var(--ink);overflow-wrap:anywhere}
  .inc-l .tx.vacio{color:var(--muted);font-style:italic}
  .inc-l .ac{display:flex;gap:8px;flex-wrap:wrap}
  .inc-l .ac .btn{min-height:38px}
  .inc-foot{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px;font-size:13px;color:var(--muted)}
  .inc-foot .lnk{font-size:13px}
  .inc-new .inc-ctx{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 8px}
  .inc-new .inc-ctx span{background:var(--surface-2);border-radius:999px;padding:4px 8px;font-size:13px;font-weight:650}
  .inc-enl .inc-seg{margin:12px 0 4px} .inc-enl .inc-seg button{display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:4px 16px}
  .inc-enl ol{margin:12px 0;padding-left:20px;font-size:15px;line-height:1.45} .inc-enl li + li{margin-top:8px}
  .inc-enl .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .inc-enl > .btn{width:100%;justify-content:center;min-height:44px} .inc-enl label.f{display:block;margin-top:16px} .inc-enl #inc-url{display:block;width:100%;min-height:44px;margin-top:4px;box-sizing:border-box} .inc-enl .inc-pie{margin-top:16px}
  .inc-new textarea{width:100%;min-height:90px}
  .inc-fin{margin:8px 0 4px;border:1px dashed color-mix(in srgb,var(--bad) 45%,var(--line));border-radius:12px;padding:8px 12px;background:color-mix(in srgb,var(--bad) 5%,var(--surface))}
  .inc-fin.sug{border-style:solid;border-color:var(--bad);background:color-mix(in srgb,var(--bad) 10%,var(--surface))}
  .inc-fin label{display:flex;gap:8px;align-items:flex-start;font-size:15px;font-weight:700;color:var(--bad);cursor:pointer;line-height:1.35}
  .inc-fin input{width:22px;height:22px;flex:none;margin-top:0;accent-color:var(--bad)}
  .inc-fin p{margin:4px 0 0 32px;font-size:13px;color:var(--ink)}
  .inc-fin p[hidden]{display:none}
  .inc-fin .ya{color:var(--ok);font-weight:700;font-size:15px;margin:0}
  .znote .inc-mini{display:inline-flex;align-items:center;gap:4px;margin-top:8px;border:1px solid color-mix(in srgb,var(--bad) 50%,var(--line));background:color-mix(in srgb,var(--bad) 7%,var(--surface));color:var(--bad);border-radius:999px;padding:4px 12px;min-height:44px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
  .znote .inc-mini.sutil{border:0;background:none;margin-top:0;color:var(--muted);padding:4px 0;min-height:44px;font-weight:600;font-size:13px;text-decoration:underline;text-underline-offset:2px}
  .znote .inc-mini.sutil .bki{color:var(--bad)}
  .znote .inc-ok{display:inline-flex;align-items:center;gap:4px;margin-top:8px;font-size:13px;font-weight:700;color:var(--bad)}
  #tabs button[data-v="hoy"]{position:relative}
  #tabs button[data-v="hoy"] .inc-badge{position:absolute;top:-5px;right:-4px;min-width:17px;height:17px;padding:0 4px;border-radius:8px;background:var(--bad);color:#fff;font-size:13px;font-weight:800;display:grid;place-items:center;line-height:1}
  @media (max-width:760px){#tabs button[data-v="hoy"] .inc-badge{top:0;right:calc(50% - 22px)}}
  @media (max-width:640px){.inc-row .inc-btn{flex:1 1 auto;justify-content:center}}`;
  document.head.appendChild(st);

  /* ---------- datos ---------- */
  window.claude.use("db").then(d => {
    db = d;
    db.collection("incidencias").onSnapshot(s => { for (const k in I) delete I[k]; s.forEach(x => { I[x.id] = x.data(); }); listo = true; refrescar(); }, () => {});
  }).catch(() => {});
  async function guardar(id, data) { try { await db.doc("incidencias/" + id).set(data); const vuelve = !I[id]; I[id] = data; if (vuelve && window.DMpap) DMpap.vuelta("incidencias/" + id); return true; } catch (e) { toast("No se ha podido guardar. Revisa la conexión."); return false; } }
  async function borrar(id) { try { if (window.DMpap) await DMpap.guarda("incidencias/" + id); await db.doc("incidencias/" + id).delete(); delete I[id]; return true; } catch (e) { toast("No se ha podido borrar."); return false; } }

  /* ---------- texto para Notion ---------- */
  function textoNotion(x) {
    // mismos nombres de campo que la base del mes en Notion (DICIEMBRE 2026)
    return [`Cliente: ${capi(x.cliente)}`, `Fecha de apertura: ${ddmmaaaa(x.fecha)}`, `Servicio: PT`, `Apertura incidencia: ${x.texto || ""}`, `Encargado: ${x.autor || ""}`, `Estado: Sin empezar`].join("\n");
  }
  function copiar(txt) {
    try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(txt).then(() => true, () => copiarViejo(txt)); } catch (e) {}
    return Promise.resolve(copiarViejo(txt));
  }
  function copiarViejo(txt) { try { const t = document.createElement("textarea"); t.value = txt; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); const ok = document.execCommand("copy"); t.remove(); return ok; } catch (e) { return false; } }

  /* ---------- piezas de interfaz ---------- */
  function filaHtml(x, conAutor) {
    return `<li><div class="t"><b>${esc(capi(x.cliente))}</b><small>${esc(fmt(x.fecha))}${conAutor ? ` · ${esc(x.autor || "")}` : ""}</small></div>
      <div class="tx${x.texto ? "" : " vacio"}">${x.texto ? esc(x.texto) : "Sin descripción: complétala en Notion"}</div>
      <div class="ac"><button type="button" class="btn sm primary" data-act="inc-notion" data-id="${esc(x.id)}">${ic("link", 15)} Copiar y abrir Notion</button><button type="button" class="btn sm" data-act="inc-hecha" data-id="${esc(x.id)}">${ic("check", 15)} Hecho · ya en Notion</button>${mio(x) || esAdmin() ? `<button type="button" class="btn sm ghost" data-act="inc-del" data-id="${esc(x.id)}" aria-label="Borrar incidencia de ${esc(capi(x.cliente))}">${ic("trash", 15)}</button>` : ""}</div></li>`;
  }
  function tarjetaDashboard() {
    const todo = esAdmin() && S.inc.todo; const L = pendientes(todo); const mias = pendientes(false).length; const eq = pendientes(true).length;
    const E = enlace();
    let h = "";
    if (L.length || (esAdmin() && eq)) {
      h += `<section class="inc-card" aria-label="Incidencias pendientes de pasar a Notion"><div class="inc-h"><h2>${ic("alert", 19)}${todo ? `Incidencias del equipo sin pasar a Notion · ${eq}` : `Tienes ${mias} incidencia${mias === 1 ? "" : "s"} por pasar a Notion`}</h2><span class="spacer"></span>
        ${esAdmin() ? `<span class="inc-seg" role="group" aria-label="Ver"><button type="button" data-act="inc-ver" data-v="mias" aria-pressed="${!todo}">Mías</button><button type="button" data-act="inc-ver" data-v="todo" aria-pressed="${todo}">Equipo${eq ? ` · ${eq}` : ""}</button></span>` : ""}
        <p>Regístralas hoy en Notion, como pide el procedimiento: copia el texto, pégalo en una entrada nueva y márcala aquí.</p></div>
        ${L.length ? `<ul class="inc-l">${L.map(x => filaHtml(x, todo)).join("")}</ul>` : `<p class="small muted" style="margin:8px 0 0">No tienes ninguna pendiente.</p>`}
        <div class="inc-foot"><span>Se abre ${E.mes ? "la base de incidencias de este mes" : "la página INCIDENCIAS (elige el mes)"}.</span>${esAdmin() ? `<button type="button" class="lnk linkbtn" data-act="inc-enlace">Cambiar enlace del mes</button>` : ""}</div></section>`;
    }
    return h;
  }
  function tarjetaViernes() {
    let h = ""; if (esViernes() && !viernesHecho()) {
      h += `<section class="inc-card vie" aria-label="Recordatorio de los viernes"><div class="inc-h"><h2>${ic("calendar", 19)}Es viernes: actualiza tus incidencias abiertas</h2>
        <p>Escribe en «Actualizaciones» qué se ha hecho esta semana (aunque sea «sin cambios») y cambia el estado si toca.</p></div>
        <div class="inc-foot" style="margin-top:8px"><button type="button" class="btn sm primary" data-act="inc-abrir">${ic("link", 15)} Abrir Notion</button><button type="button" class="btn sm" data-act="inc-viernes">${ic("check", 15)} Hecho esta semana</button></div></section>`;
    }
    return h;
  }
  const esViernes = () => new Date().getDay() === 5;
  const KV = "dmbook.inc.viernes";
  const viernesHecho = () => { try { return localStorage.getItem(KV) === today(); } catch (e) { return false; } };
  function cajaCliente(cid) {
    const L = delCliente(cid); if (!L.length) return "";
    return `<section class="info inc-card" aria-label="Incidencias de este cliente"><div class="inc-h"><h2>${ic("alert", 18)}Incidencia${L.length > 1 ? "s" : ""} pendiente${L.length > 1 ? "s" : ""} de pasar a Notion</h2></div><ul class="inc-l">${L.map(x => filaHtml(x, true)).join("")}</ul></section>`;
  }
  function insignia() {
    const b = document.querySelector('#tabs button[data-v="hoy"]'); if (!b) return;
    const n = listo ? pendientes(false).length : 0; let i = b.querySelector(".inc-badge");
    if (!n) { if (i) i.remove(); return; }
    if (!i) { i = document.createElement("span"); i.className = "inc-badge"; b.appendChild(i); }
    i.textContent = n > 9 ? "9+" : String(n); i.title = `${n} incidencia${n === 1 ? "" : "s"} por pasar a Notion`;
  }

  function pintar() {
    insignia(); const m = $("#main"); if (!m) return;
    m.querySelectorAll(":scope > .inc-card,.vf-der > .inc-card,.inc-row").forEach(x => x.remove());
    if (S.view === "sesion" && S.mode === "registrar" && S.draft && S.draft.scope === "session") {
      const s = S.draft.data; const n = delCliente(s.clientId).length; const head = m.querySelector(":scope > .head");
      const row = `<div class="inc-row"><button type="button" class="inc-btn" data-act="inc-nueva" data-c="${esc(s.clientId)}">${ic("alert", 18)} Incidencia</button>${n ? `<span class="inc-p"><b>${n}</b> pendiente${n > 1 ? "s" : ""} de pasar a Notion</span>` : `<span class="inc-p">¿Te ha contado algo que afecte a su continuidad? Apúntalo con un toque.</span>`}</div>`;
      if (head) head.insertAdjacentHTML("afterend", row);
    } else if (S.view === "cliente" && S.draft && S.draft.scope === "client") {
      const c = S.draft.data; const head = m.querySelector(":scope > .head");
      const fila = head && head.querySelector(":scope > .row:last-child");
      if (fila && !fila.querySelector(".inc-btn")) fila.insertAdjacentHTML("afterbegin", `<button type="button" class="inc-btn" data-act="inc-nueva" data-c="${esc(c.id)}" title="Registrar una incidencia de este cliente">${ic("alert", 17)} Incidencia</button>`);
      const caja = cajaCliente(c.id); if (caja && head) head.insertAdjacentHTML("afterend", caja); if (window.DMvisFic) DMvisFic.derecha();
    }
  }
  function refrescar() { if (S.db && !S.rendering) { try { if (S.view === "hoy") scheduleRender(); else pintar(); botonAviso(); } catch (e) { console.error(e); } } }

  /* ---------- acciones ---------- */
  A["inc-nueva"] = el => {
    const cid = el.dataset.c; S.inc.origen = el.dataset.o || ""; const c = S.clients[cid] || (S.draft && S.draft.data && S.draft.data.id === cid ? S.draft.data : null); if (!c) return;
    S.inc.cid = cid;
    modal(`<div class="inc-new"><h2>${ic("alert", 20)} Nueva incidencia</h2>
      <div class="inc-ctx"><span>${esc(capi(c.nombre))}</span><span>${esc(fmt(today()))}</span><span>${esc(yo())}</span></div>
      <label class="f">¿Qué ha pasado? <span class="muted">(opcional)</span><textarea id="inc-txt" maxlength="400" placeholder="Ej.: se opera el día 15 y estará 3 semanas sin venir">${esc(el.dataset.t || "")}</textarea></label>
      <p class="small muted" style="margin:4px 0 0">Te lo recordaremos en Hoy hasta que la registres en Notion.</p>
      <div class="row" style="margin-top:12px"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="inc-guardar">Guardar incidencia</button></div></div>`);
    setTimeout(() => { const t = $("#inc-txt"); if (t && !matchMedia("(pointer:coarse)").matches) t.focus(); }, 60);
  };
  A["inc-guardar"] = async () => {
    const cid = S.inc.cid; const c = S.clients[cid] || (S.draft && S.draft.data && S.draft.data.id === cid ? S.draft.data : null); if (!c || !db) return;
    const libre = ocupa(document.querySelector('[data-act="inc-guardar"]'), "Guardando…");
    const x = { clientId: cid, cliente: c.nombre || "", fecha: today(), texto: (($("#inc-txt") || {}).value || "").trim(), autor: yo(), autorId: yoId(), creado: new Date().toISOString(), sid: S.draft && S.draft.scope === "session" ? S.draft.data.id : "", origen: S.inc.origen || "boton" };
    S.inc.origen = "";
    if (await guardar("i_" + rid(), x)) { closeModal(); render(); toast("Incidencia guardada. Pásala hoy a Notion desde Hoy › «Cuando tengas un momento»."); }
    else libre();
  };
  A["inc-notion"] = el => {
    const x = I[el.dataset.id]; if (!x) return; const E = enlace();
    const p = copiar(textoNotion({ id: el.dataset.id, ...x }));
    window.open(E.url, "_blank", "noopener");
    p.then(ok => toast(ok ? "Texto copiado: pégalo en una entrada nueva de Notion" : "Notion abierto (no se ha podido copiar el texto)"));
  };
  // la abre otra pantalla (inactivos.js). `ir`: además copia el texto y abre Notion en el mismo toque
  function crear(c, texto, origen, ir) {
    const x = { clientId: c.id, cliente: c.nombre || "", fecha: today(), texto, autor: yo(), autorId: yoId(), creado: new Date().toISOString(), sid: "", origen }, g = db ? guardar("i_" + rid(), x) : Promise.resolve(false);
    if (ir && db) { copiar(textoNotion(x)); window.open(enlace().url, "_blank", "noopener"); }
    return g;
  }
  A["inc-abrir"] = () => { window.open(enlace().url, "_blank", "noopener"); };
  A["inc-hecha"] = async el => {
    const id = el.dataset.id; const x = I[id]; if (!x) return; const antes = { ...x };
    if (await guardar(id, { ...x, notion: { fecha: today(), por: yo() } })) { render(); toastUndo("Marcada como registrada en Notion", async () => { await guardar(id, antes); render(); }); }
  };
  A["inc-del"] = el => {
    const id = el.dataset.id; const x = I[id]; if (!x) return;
    confirmBox(`¿Borrar la incidencia de ${capi(x.cliente)}? Úsalo solo si la creaste por error.`, "Borrar", async () => { if (await borrar(id)) { render(); toastUndo("Incidencia borrada", async () => { await guardar(id, x); render(); }); } });
  };
  A["inc-ver"] = el => { S.inc.todo = el.dataset.v === "todo"; render(); };
  A["inc-viernes"] = () => { try { localStorage.setItem(KV, today()); } catch (e) {} render(); };
  /* ---------- enlace de Notion de cada mes (solo admins) ----------
     `config.notionMeses` = {"AAAA-MM": url}: se puede dejar puesto el del mes que viene sin tocar el de este. `config.notionIncidencias`
     es el formato antiguo (un solo mes) y se sigue leyendo. Aviso en Hoy desde el último viernes de cada mes hasta que se guarda el
     enlace del mes siguiente, y también si empieza un mes sin enlace. «Recordármelo mañana» solo cuenta en este dispositivo. */
  const LUEGO = "dm-inc-luego", luego = () => { try { return localStorage.getItem(LUEGO) || ""; } catch (e) { return ""; } };
  const ponLuego = v => { try { v ? localStorage.setItem(LUEGO, v) : localStorage.removeItem(LUEGO); } catch (e) {} };
  const ultimoDia = mes => { const [a, m] = mes.split("-").map(Number); return `${mes}-${String(new Date(a, m, 0, 12).getDate()).padStart(2, "0")}`; };
  const sigMes = mes => addDays(ultimoDia(mes), 1).slice(0, 7);
  const ultimoViernes = mes => { const f = ultimoDia(mes), d = new Date(f + "T12:00:00").getDay(); return addDays(f, -((d + 2) % 7)); };
  const nomMes = (mes, anio) => new Date(mes + "-15T12:00:00").toLocaleDateString("es-ES", anio ? { month: "long", year: "numeric" } : { month: "long" });
  function faltaMes() { // el mes que hay que poner, o "" si no toca
    if (!esAdmin() || !S.config) return ""; const h = today(), m = h.slice(0, 7), n = sigMes(m);
    if (h >= ultimoViernes(m) && !urlMes(n)) return n; return urlMes(m) ? "" : m;
  }
  function avisoMes() {
    const m = $("#main"); if (!m) return; m.querySelectorAll(".inc-mes").forEach(x => x.remove());
    if (S.view !== "hoy" || !S.db || S.err || S.noDb || !window.DMvisDash) return; const f = faltaMes(); if (!f || luego() > today()) return;
    const ya = f === today().slice(0, 7), el = document.createElement("section"); el.className = "avi inc-mes" + aviNuevo("notion:" + f + (ya ? ":ya" : "")); el.setAttribute("aria-label", "Enlace de incidencias del mes"); // lo coloca centro.js al final, encima del de la copia
    el.innerHTML = `${aviT("link", ya ? `Falta el enlace de incidencias de ${esc(nomMes(f))}` : `Prepara las incidencias de ${esc(nomMes(f))}`)}<p class="avi-d">${ya ? "Hasta que lo pongas, «Copiar y abrir Notion» no abre la tabla del mes: cada entrenador tiene que buscarla." : `Crea la tabla en Notion y pega aquí su enlace. La app empezará a usarla el día 1; hasta entonces sigue con la de ${esc(nomMes(today().slice(0, 7)))}.`}</p>
      <div class="avi-b"><button type="button" class="btn primary" data-act="inc-enlace" data-m="${f}">Poner el enlace</button><button type="button" class="avi-e" data-act="inc-luego">Recordármelo mañana</button></div>`;
    DMvisDash.trasHoy(el);
  }
  A["inc-luego"] = async el => { ponLuego(addDays(today(), 1)); await aviFuera(el.closest(".avi")); render(); toastUndo("Te lo recordaré mañana", () => { ponLuego(""); render(); }); };
  A["inc-enlace"] = el => {
    if (!esAdmin()) return; const p = document.getElementById("mnupop"); if (p) p.hidden = true;
    const h = today().slice(0, 7), n = sigMes(h), mes = (el && el.dataset && el.dataset.m) || faltaMes() || (today() >= ultimoViernes(h) ? n : h), u = urlMes(mes), N = nomMes(mes, true).replace(" de ", " ").toUpperCase(), A4 = mes.slice(0, 4);
    S.inc.mes = mes;
    modal(`<div class="inc-enl"><h2>Enlace de incidencias</h2>
      <div class="inc-seg" role="group" aria-label="Mes">${[h, n].map(x => `<button type="button" data-act="inc-enlace" data-m="${x}" aria-pressed="${x === mes}">${esc(capi(nomMes(x)))}${urlMes(x) ? ` ${ic("check", 14)}<span class="sr">con enlace</span>` : ""}</button>`).join("")}</div>
      <ol><li>Abre Notion y entra en <b>INCIDENCIAS ${A4}</b>.</li><li>Crea la tabla <b>${esc(N)}</b>, o duplica la del mes anterior, cámbiale el nombre y vacía sus filas.</li><li>Abre esa tabla a pantalla completa y copia su enlace: <b>Compartir › Copiar enlace</b>.</li><li>Pégalo aquí, pulsa <b>Probar</b> para ver que se abre ${esc(nomMes(mes))}, y guarda.</li></ol>
      <button type="button" class="btn" data-act="inc-anio">${ic("link", 16)} Abrir INCIDENCIAS en Notion</button>
      <label class="f">Enlace de ${esc(nomMes(mes, true))}<input id="inc-url" type="url" inputmode="url" autocomplete="off" placeholder="https://app.notion.com/…" value="${esc(u)}"></label>
      <div class="row inc-pie"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn" data-act="inc-probar">Probar</button><button type="button" class="btn primary" data-act="inc-enlace-ok">Guardar</button></div></div>`);
  };
  const idNotion = u => { const m = String(u || "").split(/[?#]/)[0].replace(/-/g, "").match(/[0-9a-f]{32}(?=\/?$)/i); return m ? m[0].toLowerCase() : ""; };
  // devuelve el enlace escrito si vale; si no, dice por qué debajo del campo
  function leeUrl() {
    const v = (($("#inc-url") || {}).value || "").trim(), mes = S.inc.mes, id = idNotion(v); const mal = t => { falla("#inc-url", t); return null; };
    if (!v) return mal("Pega el enlace de la tabla.");
    if (!/^https:\/\/([a-z0-9-]+\.)*notion\.(so|site|com)\//i.test(v) || !id) return mal("No parece un enlace de Notion. En la tabla: Compartir › Copiar enlace.");
    if ([NOTION_TODAS, ...Object.values(NOTION_ANIO)].some(x => idNotion(x) === id)) return mal("Es el enlace de la página del año. Entra en la tabla del mes y copia el suyo.");
    const h = today().slice(0, 7), otro = [addDays(mes + "-01", -1).slice(0, 7), h, sigMes(h)].find(x => x !== mes && idNotion(urlMes(x)) === id);
    if (otro) return mal(`Es el enlace de ${nomMes(otro)}. Copia el de la tabla de ${nomMes(mes)}.`);
    return v;
  }
  A["inc-anio"] = () => { window.open(NOTION_ANIO[(S.inc.mes || today()).slice(0, 4)] || NOTION_TODAS, "_blank", "noopener"); };
  A["inc-probar"] = () => { const v = leeUrl(); if (v) window.open(v, "_blank", "noopener"); };
  A["inc-enlace-ok"] = async () => {
    if (!esAdmin()) return; const v = leeUrl(), mes = S.inc.mes; if (!v) return; const antes = meses()[mes];
    const pon = x => { const M = { ...meses() }; if (x) M[mes] = x; else delete M[mes]; return saveConfig({ notionMeses: M }); };
    const libre = ocupa(document.querySelector('[data-act="inc-enlace-ok"]'), "Guardando…");
    if (!await pon(v)) { libre(); toast("No se ha podido guardar. Revisa la conexión."); return; }
    ponLuego(""); closeModal(); render(); toastUndo(mes === today().slice(0, 7) ? `Enlace de ${nomMes(mes)} guardado para todo el equipo` : `Guardado: desde el 1 de ${nomMes(mes)} se abrirá esa tabla`, async () => { await pon(antes); render(); });
  };
  function menuMes() {
    const pop = document.getElementById("mnupop"); if (!pop || !esAdmin() || pop.querySelector('[data-act="inc-enlace"]')) return;
    const ref = pop.querySelector('[data-g="ayuda"]'), otro = pop.querySelector("button"); if (!ref || !otro) return;
    const b = document.createElement("button"); b.type = "button"; b.className = otro.className; b.dataset.act = "inc-enlace"; b.setAttribute("role", otro.getAttribute("role") || "menuitem"); b.innerHTML = `${ic("link", 18)}Enlace de incidencias`; ref.before(b);
  }

  /* ---------- enlace con el cierre de la sesión y con el aviso «Última sesión» ---------- */
  // palabras que suelen indicar una incidencia según el procedimiento (continuidad, salud, situación personal)
  const PISTAS = [["operación", /\bopera(ci[oó]n|r|n|rse|do|da)?\b|cirug|intervenci|quir[oó]f/], ["hospital", /hospital|urgencias|ingres/], ["baja", /\bbaja\b|darse de baja|dejar el centro|dejar de venir|deja de venir/],
    ["embarazo", /embaraz/], ["lesión nueva", /lesi[oó]n nueva|nueva lesi[oó]n|reca[ií]da|se ha lesionado|rotura|fractura|esguince/], ["enfermedad", /enferm|covid|gripe|neumon|c[aá]ncer|tratamiento m[eé]dico/],
    ["fallecimiento", /falleci|muri[oó]|luto|duelo/], ["viaje o pausa", /\bviaj|vacacion|se va (fuera|de viaje)|pausa|parar unas semanas|no (va a|puede) venir|semanas sin venir/],
    ["horario", /cambi[oa] de (horario|turno|trabajo)|horario|turno de trabajo/], ["pago", /\bpag(o|ar)\b|precio|cuota|dinero/], ["dudas", /no sabe si (sigue|seguir|continuar)|duda(s)? de seguir|se lo est[aá] pensando/]];
  const pista = t => { const x = String(t || "").toLowerCase(); const p = PISTAS.find(([, re]) => re.test(x)); return p ? p[0] : ""; };
  const textosCierre = () => ["#fin-nota", "#fin-fb", "#fin-tn"].map(q => (($(q) || {}).value || "").trim()).filter(Boolean);
  const deSesion = sid => pendientes(true).filter(x => x.sid === sid);
  function cajaCierre() {
    const m = $("#modal .modal"); if (!m || m.querySelector(".inc-fin") || !S.draft || S.draft.scope !== "session") return;
    const anchor = m.querySelector("#fin-nota") && m.querySelector("#fin-nota").closest("label"); if (!anchor) return;
    const ya = deSesion(S.draft.data.id).length;
    anchor.insertAdjacentHTML("afterend", ya ? `<div class="inc-fin"><p class="ya">${ic("check", 15)} Ya hay una incidencia abierta desde esta sesión. La verás en Hoy hasta pasarla a Notion.</p></div>`
      : `<div class="inc-fin" id="inc-fin"><label><input type="checkbox" id="fin-inc"> ${ic("alert", 17)} Esto es una incidencia: avisarme para pasarla a Notion</label><p id="fin-inc-hint" hidden></p></div>`);
    sugerir();
  }
  function sugerir() {
    const box = $("#inc-fin"), h = $("#fin-inc-hint"); if (!box || !h) return;
    const k = textosCierre().map(pista).find(Boolean) || "";
    box.classList.toggle("sug", !!k); h.hidden = !k;
    if (k) h.textContent = `Parece una incidencia (${k}): si afecta a su continuidad, márcala para no olvidarte de Notion.`;
  }
  document.addEventListener("input", e => { const t = e.target; if (t && ["fin-nota", "fin-fb", "fin-tn"].includes(t.id)) sugerir(); });
  A["fin-ses"] = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { cajaCierre(); } catch (e) { console.error(e); } return r; }; })(A["fin-ses"]);
  A["fin-go"] = (function (prev) {
    return async function (...a) {
      const chk = $("#fin-inc"); const crear = !!(chk && chk.checked); const txt = textosCierre()[0] || "";
      const s = S.draft && S.draft.data; const cid = s && s.clientId; const sid = s && s.id; const c = cid && S.clients[cid];
      const r = await prev.apply(this, a);
      if (crear && c && db) {
        const x = { clientId: cid, cliente: c.nombre || "", fecha: today(), texto: txt, autor: yo(), autorId: yoId(), creado: new Date().toISOString(), sid, origen: "cierre" };
        if (await guardar("i_" + rid(), x)) { render(); setTimeout(() => toast("Incidencia guardada: pásala a Notion desde Hoy"), 1200); }
      }
      return r;
    };
  })(A["fin-go"]);
  // aviso «Última sesión · 📌 …» en las siguientes sesiones: botón para abrir la incidencia con esa nota
  function botonAviso() {
    let cid = ""; if (S.view === "sesion" && S.draft && S.draft.scope === "session") cid = S.draft.data.clientId; else if (S.view === "cliente" && S.draft && S.draft.scope === "client") cid = S.draft.data.id;
    if (!cid) return;
    document.querySelectorAll("#main .znote").forEach(n => {
      n.querySelectorAll(".inc-mini,.inc-ok").forEach(x => x.remove());
      const ps = [...n.querySelectorAll(":scope > p")].map(p => p.textContent.replace(/^📌\s*/, "").trim()).filter(Boolean);
      const t = ps.join(" · "); if (!t) return;
      const abierta = delCliente(cid).some(x => x.texto && (t.includes(x.texto) || x.texto.includes(ps[0] || "")));
      n.insertAdjacentHTML("beforeend", abierta ? `<span class="inc-ok">${ic("alert", 14)} Incidencia abierta: pendiente de pasar a Notion</span>`
        : pista(t) ? `<button type="button" class="inc-mini" data-act="inc-nueva" data-c="${esc(cid)}" data-o="aviso" data-t="${esc(t.slice(0, 400))}">${ic("alert", 14)} Parece una incidencia (${esc(pista(t))}): abrirla</button>`
        : `<button type="button" class="inc-mini sutil" data-act="inc-nueva" data-c="${esc(cid)}" data-o="aviso" data-t="${esc(t.slice(0, 400))}">${ic("alert", 13)} Abrir como incidencia</button>`);
    });
  }

  /* ---------- todo lo de incidencias en amarillo (se añade al final para ganar a los estilos visuales) ---------- */
  function amarillo() {
    if (document.getElementById("inc-amarillo")) return;
    const y = document.createElement("style"); y.id = "inc-amarillo";
    y.textContent = `
  :root{--inc-y:#8A6500;--inc-ys:#FDF6DC;--inc-yb:#E8C65A;--inc-yon:#2A2000}
  :root[data-theme="dark"]{--inc-y:#F5C518;--inc-ys:#2A2410;--inc-yb:#7A6414;--inc-yon:#1A1500}
  @media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--inc-y:#F5C518;--inc-ys:#2A2410;--inc-yb:#7A6414;--inc-yon:#1A1500}}
  html body .inc-btn,html body.vis-fic .head.fx-id > .row .inc-btn{color:var(--inc-y)!important;border-color:var(--inc-yb)!important;background:var(--inc-ys)!important}
  html body .inc-btn svg{color:var(--inc-y)!important}
  html body .inc-row .inc-p b{color:var(--inc-y)!important}
  html body .inc-card:not(.vie),html body.vis-fic .vf-der > .inc-card:not(.vie){border-color:var(--inc-yb)!important;border-left-color:var(--inc-y)!important;background:var(--inc-ys)!important}
  html body .inc-card:not(.vie) .inc-h h2,html body.vis-fic .vf-der > .inc-card:not(.vie) .inc-h h2,html body .inc-card:not(.vie) .inc-h h2 .bki{color:var(--inc-y)!important}
  html body .inc-card .inc-l .t b{color:var(--inc-y)!important}
  html body #tabs button[data-v="hoy"] .inc-badge{background:var(--inc-y)!important;color:var(--inc-ys)!important}
  html body .dh-c button[data-k="incid"],html body.vis-dash .dh-c button[data-k="incid"]{color:var(--inc-y)!important;border-color:var(--inc-yb)!important;background:var(--inc-ys)!important}
  html body .dh-c button[data-k="incid"][data-act][type] :is(span,small,i),html body.vis-dash #main .dh-c button.urg[data-k="incid"][data-act][aria-expanded] :is(span,small,i){color:var(--inc-y)!important;-webkit-text-fill-color:var(--inc-y)!important;background:none!important;opacity:1!important}
  html body.vis-dash #main .dh-c button[data-k="incid"][data-act][aria-expanded]::before{background:var(--inc-y)!important}
  html body .inc-fin label,html body .inc-fin .ya,html body .anu-inc{color:var(--inc-y)!important}
  html body .inc-fin input,html body .anu-inc input{accent-color:var(--inc-y)!important}
  html body .inc-fin,html body .inc-fin.on,html body .inc-fin:has(input:checked){border-color:var(--inc-yb)!important;background:var(--inc-ys)!important}
  html body .inc-fin :is(svg,.bki){color:var(--inc-y)!important}
  html body .inc-new h2,html body .inc-new h2 svg{color:var(--inc-y)!important}
  html body [data-act="ss-m-inc"],html body [data-act="ss-m-inc"] :is(b,span,svg){color:var(--inc-y)!important}`;
    document.head.appendChild(y);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", amarillo); else setTimeout(amarillo, 0);

  /* ---------- enganche ---------- */
  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { pintar(); botonAviso(); menuMes(); } catch (e) { console.error(e); } return r; }; })(render);
  window.DMinc = { I, crear, avisoMes, faltaMes, enlace, ultimoViernes, pendientes, tarjeta: tarjetaDashboard, viernes: tarjetaViernes, textoNotion, get listo() { return listo; } };
})();
