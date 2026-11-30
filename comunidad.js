/* DE MOVEMENT book · Comunidad (inteligencia colectiva del equipo)
   - Pestaña «Comunidad»: hilos de tipo Caso de cliente, Pregunta o Idea.
   - Cada hilo tiene respuestas; se puede marcar una respuesta como «útil» y el autor elige la «clave» y lo da por resuelto.
   - Un caso puede enlazar a la ficha de un cliente; desde la ficha, «Consultar al equipo» abre un caso ya enlazado.
   - Datos en la tabla docs: colección «foro» (hilos) y «foromsg» (una fila por respuesta, para que dos personas
     escribiendo a la vez nunca se pisen). Lo leído se guarda solo en este dispositivo (localStorage). */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  const TIPOS = {
    caso: { t: "Caso de cliente", c: "var(--pain)", i: "user", ph: "Contexto del cliente · qué has probado · qué duda tienes" },
    pregunta: { t: "Pregunta", c: "var(--accent)", i: "help", ph: "Cuéntalo con el detalle que necesites para que el equipo pueda ayudarte" },
    idea: { t: "Idea o recurso", c: "var(--ph-F3)", i: "sparkle", ph: "Un ejercicio, un paper, una progresión que te funciona…" }
  };
  const FILTROS = [["todo", "Todo"], ["abiertos", "Sin resolver"], ["caso", "Casos"], ["pregunta", "Preguntas"], ["idea", "Ideas"], ["mios", "Míos"]];
  const H = {}, M = {}; // hilos y respuestas (id → datos)
  let db = null, listo = false;
  S.fo = S.fo || { f: "todo", q: "", id: null, draft: {} };

  /* ---------- utilidades ---------- */
  const yo = () => (window.dmYo ? dmYo() : "") || "Yo";
  const yoId = () => (window.DM && DM.me && DM.me.id) || "";
  const esAdmin = () => !!(window.DM && DM.me && DM.me.rol === "admin");
  const nrm = x => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
  const ini = n => String(n || "?").trim().split(/\s+/).slice(0, 2).map(w => w[0] || "").join("").toUpperCase() || "?";
  const COLS = ["#3b5bdb", "#e8590c", "#2b8a3e", "#ae3ec9", "#c2255c", "#1098ad", "#f08c00", "#5f3dc4"];
  const color = n => { let h = 0; for (const ch of nrm(n)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return COLS[h % COLS.length]; };
  const av = (n, s = 36) => `<span class="fo-av" style="--ac:${color(n)};width:${s}px;height:${s}px;font-size:${Math.round(s * 0.38)}px" aria-hidden="true">${esc(ini(n))}</span>`;
  const texto = t => esc(t || "").replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, "<br>");
  function hace(iso) {
    const d = new Date(iso); if (isNaN(d)) return ""; const s = (Date.now() - d) / 1000;
    if (s < 60) return "ahora"; if (s < 3600) return `hace ${Math.floor(s / 60)} min`; if (s < 86400) return `hace ${Math.floor(s / 3600)} h`;
    if (s < 172800) return "ayer"; if (s < 604800) return `hace ${Math.floor(s / 86400)} días`;
    return d.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
  }
  const msgsDe = hid => Object.entries(M).filter(([, m]) => m.hiloId === hid).map(([id, m]) => ({ id, ...m })).sort((a, b) => String(a.creado).localeCompare(String(b.creado)));
  const ultima = h => { const ms = msgsDe(h.id); const u = ms[ms.length - 1]; return u ? { t: u.creado, por: u.autor } : { t: h.creado, por: h.autor }; };
  const hilos = () => Object.entries(H).map(([id, h]) => ({ id, ...h })).sort((a, b) => String(ultima(b).t).localeCompare(String(ultima(a).t)));

  /* ---------- leído / sin leer (solo en este dispositivo) ---------- */
  const KEY = "dmbook.foro.visto";
  let visto = {}; try { visto = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { visto = {}; }
  if (!visto.__desde) { visto.__desde = new Date().toISOString(); guardarVisto(); }
  function guardarVisto() { try { localStorage.setItem(KEY, JSON.stringify(visto)); } catch (e) {} }
  function sinLeer(h) { const u = ultima(h); if (nrm(u.por) === nrm(yo())) return false; const ref = visto[h.id] || visto.__desde; return String(u.t) > String(ref); }
  function marcarVisto(hid) { const h = H[hid]; if (!h) return; visto[hid] = ultima({ id: hid, ...h }).t; guardarVisto(); }

  /* ---------- estilos ---------- */
  const st = document.createElement("style");
  st.textContent = `
  .fo-av{display:inline-grid;place-items:center;flex:none;border-radius:50%;background:var(--ac);color:#fff;font-family:var(--f-display);font-weight:800;letter-spacing:.02em}
  .fo-head{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:14px}
  .fo-head h1{margin:0}
  .fo-head p{margin:2px 0 0;color:var(--muted)}
  .fo-tools{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
  .fo-flt{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;max-width:100%}
  .fo-flt::-webkit-scrollbar{display:none}
  .fo-flt button{flex:none;border:1px solid var(--line);background:var(--surface);border-radius:999px;padding:6px 13px;font:inherit;font-size:13.5px;font-weight:650;color:var(--muted);cursor:pointer;min-height:36px}
  .fo-flt button[aria-pressed="true"]{background:var(--ink);border-color:var(--ink);color:var(--surface)}
  .fo-q{flex:1 1 200px;min-width:0;border:1px solid var(--line);border-radius:999px;padding:8px 14px;background:var(--surface);font:inherit;color:var(--ink);min-height:38px}
  .fo-list{display:grid;gap:10px}
  .fo-card{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;text-align:left;width:100%;border:1px solid var(--line);background:var(--surface);border-radius:16px;padding:14px;cursor:pointer;font:inherit;color:var(--ink);position:relative;transition:box-shadow .15s,border-color .15s}
  .fo-card:hover{border-color:color-mix(in srgb,var(--tc) 45%,var(--line));box-shadow:0 2px 12px rgba(29,29,27,.07)}
  .fo-card.new::after{content:"";position:absolute;top:16px;right:16px;width:10px;height:10px;border-radius:50%;background:var(--accent)}
  .fo-card h3{margin:2px 0 4px;font-size:16px;line-height:1.25;padding-right:18px;overflow-wrap:anywhere}
  .fo-card .sn{color:var(--muted);font-size:14px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
  .fo-meta{display:flex;gap:6px 10px;flex-wrap:wrap;align-items:center;font-size:12.5px;color:var(--muted);margin-top:8px}
  .fo-meta .bki{vertical-align:-3px}
  .fo-tipo{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:750;text-transform:uppercase;letter-spacing:.04em;color:var(--tc)}
  .fo-ok{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:700;color:var(--ok);background:color-mix(in srgb,var(--ok) 12%,transparent);border-radius:999px;padding:2px 8px}
  .fo-cli{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--line);border-radius:999px;padding:2px 9px 2px 3px;font-size:12.5px;font-weight:650;color:var(--ink);background:var(--surface-2)}
  .fo-cli i{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:var(--pc);color:#fff;font-style:normal;font-size:9.5px;font-weight:800}
  button.fo-cli{cursor:pointer;font:inherit;font-size:12.5px;font-weight:650}
  .fo-empty{text-align:center;padding:40px 16px;border:1px dashed var(--line);border-radius:18px;color:var(--muted)}
  .fo-empty b{display:block;color:var(--ink);font-size:17px;margin:10px 0 4px}
  .fo-empty .bki{color:var(--accent)}
  /* hilo */
  .fo-back{display:inline-flex;align-items:center;gap:6px;border:0;background:none;color:var(--accent);font:inherit;font-weight:650;cursor:pointer;padding:6px 0;margin-bottom:6px;min-height:36px}
  .fo-post{border:1px solid var(--line);background:var(--surface);border-radius:18px;padding:18px;border-top:4px solid var(--tc)}
  .fo-post h1{font-size:24px;margin:6px 0 10px;overflow-wrap:anywhere}
  .fo-by{display:flex;align-items:center;gap:10px;font-size:13.5px;color:var(--muted)}
  .fo-by b{color:var(--ink)}
  .fo-body{margin-top:14px;font-size:15.5px;line-height:1.55;overflow-wrap:anywhere}
  .fo-body a{color:var(--accent)}
  .fo-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
  .fo-acts .spacer{flex:1}
  .fo-rs{margin:18px 0 8px;font-size:13px;font-weight:750;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}
  .fo-msgs{display:grid;gap:10px}
  .fo-msg{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;border:1px solid var(--line);background:var(--surface);border-radius:16px;padding:12px 14px}
  .fo-msg.clave{border-color:color-mix(in srgb,var(--ok) 60%,var(--line));background:color-mix(in srgb,var(--ok) 6%,var(--surface))}
  .fo-msg .hd{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;font-size:13px;color:var(--muted)}
  .fo-msg .hd b{color:var(--ink);font-size:14px}
  .fo-msg .tx{margin-top:4px;font-size:15px;line-height:1.5;overflow-wrap:anywhere}
  .fo-msg .tx a{color:var(--accent)}
  .fo-msg .ft{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
  .fo-pill{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--line);background:var(--surface);border-radius:999px;padding:4px 11px;font:inherit;font-size:12.5px;font-weight:650;color:var(--muted);cursor:pointer;min-height:32px}
  .fo-pill[aria-pressed="true"]{color:var(--accent);border-color:color-mix(in srgb,var(--accent) 50%,var(--line));background:color-mix(in srgb,var(--accent) 8%,var(--surface))}
  .fo-pill.ok[aria-pressed="true"]{color:var(--ok);border-color:color-mix(in srgb,var(--ok) 50%,var(--line));background:color-mix(in srgb,var(--ok) 10%,var(--surface))}
  .fo-pill.del{color:var(--muted)} .fo-pill.del:hover{color:var(--bad)}
  .fo-comp{margin-top:14px;border:1px solid var(--line);background:var(--surface);border-radius:18px;padding:12px;display:grid;gap:10px}
  .fo-comp textarea{width:100%;min-height:84px;border:0;background:transparent;font:inherit;font-size:15px;color:var(--ink);resize:vertical;outline:none}
  .fo-comp .row{display:flex;align-items:center;gap:10px}
  .fo-comp .row small{color:var(--muted);flex:1}
  @media (hover:none){.fo-comp .row small{visibility:hidden}}
  /* nuevo hilo */
  .fo-tps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:4px 0 12px}
  .fo-tp{display:grid;justify-items:center;gap:4px;border:1.5px solid var(--line);background:var(--surface);border-radius:14px;padding:10px 6px;font:inherit;font-size:13px;font-weight:700;color:var(--muted);cursor:pointer;text-align:center}
  .fo-tp .bki{color:var(--tc)}
  .fo-tp[aria-pressed="true"]{border-color:var(--tc);color:var(--ink);background:color-mix(in srgb,var(--tc) 8%,var(--surface))}
  .fo-new textarea{min-height:140px}
  /* ficha del cliente */
  .head.fx-id > .row:last-child .btn.fo-fx,.head .btn.fo-fx{display:inline-flex;align-items:center;gap:6px;background:var(--surface);color:var(--accent);border:1px solid color-mix(in srgb,var(--accent) 40%,var(--line));box-shadow:none}
  .fo-fx .s{display:none}
  .fo-fx i{font-style:normal;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:var(--accent);color:#fff;font-size:11.5px;font-weight:800;display:inline-grid;place-items:center}
  @media (max-width:640px){.fo-fx .l{display:none}.fo-fx .s{display:inline}}
  /* pestaña: insignia de no leídos */
  #tabs button[data-v="comunidad"]{position:relative}
  #tabs button[data-v="comunidad"] .fo-badge{position:absolute;top:2px;right:6px;min-width:17px;height:17px;padding:0 5px;border-radius:9px;background:var(--bad);color:#fff;font-size:10.5px;font-weight:800;display:grid;place-items:center;line-height:1}
  /* con 4 pestañas, en pantallas medianas la cabecera debe seguir cabiendo en una línea */
  @media (min-width:761px) and (max-width:1180px){
    #tabs.tabs button{padding:8px 11px;gap:6px}
    .dmx-teambtn .dmx-tl{display:none}
    .dmx-teambtn{width:38px;padding:0;justify-content:center}
  }
  @media (min-width:761px) and (max-width:1060px){
    #tabs.tabs button:not([aria-current="page"]) > span{display:none}
    #tabs.tabs button{padding:8px 10px}
  }
  @media (max-width:760px){
    .fo-post{padding:16px}
    .fo-post h1{font-size:21px}
    .fo-card{padding:12px}
    .fo-tps{gap:6px}
    #tabs button[data-v="comunidad"] .fo-badge{top:0;right:calc(50% - 22px)}
  }`;
  document.head.appendChild(st);

  /* ---------- datos ---------- */
  window.claude.use("db").then(d => {
    db = d;
    db.collection("foro").onSnapshot(s => { for (const k in H) delete H[k]; s.forEach(x => { H[x.id] = x.data(); }); listo = true; refrescar(); }, () => {});
    db.collection("foromsg").onSnapshot(s => { for (const k in M) delete M[k]; s.forEach(x => { M[x.id] = x.data(); }); refrescar(); }, () => {});
  }).catch(() => {});
  async function escribir(path, data) { try { await db.doc(path).set(data); return true; } catch (e) { toast("No se ha podido guardar. Revisa la conexión."); return false; } }
  async function borrar(path) { try { await db.doc(path).delete(); return true; } catch (e) { toast("No se ha podido borrar."); return false; } }

  /* ---------- vistas ---------- */
  function cliChip(cid, boton) {
    const c = cid && S.clients[cid]; if (!c) return "";
    const pc = c.perfil === "READ" ? "var(--pain)" : "var(--accent)";
    const inner = `<i style="--pc:${pc}">${esc(ini(c.nombre))}</i>${esc(duoShort ? duoShort(c.nombre) : c.nombre)}`;
    return boton ? `<button class="fo-cli" data-act="fo-cli" data-id="${esc(cid)}" title="Abrir la ficha">${inner}</button>` : `<span class="fo-cli">${inner}</span>`;
  }
  function filtrar() {
    const f = S.fo.f, q = nrm(S.fo.q);
    return hilos().filter(h => {
      if (f === "abiertos" && h.resuelto) return false;
      if (TIPOS[f] && h.tipo !== f) return false;
      if (f === "mios" && nrm(h.autor) !== nrm(yo()) && !msgsDe(h.id).some(m => nrm(m.autor) === nrm(yo()))) return false;
      if (q) { const c = h.clientId && S.clients[h.clientId]; const txt = nrm([h.titulo, h.texto, h.autor, c && c.nombre, ...msgsDe(h.id).map(m => m.texto)].join(" ")); if (!q.split(/\s+/).every(w => txt.includes(w))) return false; }
      return true;
    });
  }
  function tarjeta(h) {
    const T = TIPOS[h.tipo] || TIPOS.pregunta; const n = msgsDe(h.id).length; const u = ultima(h);
    return `<button class="fo-card${sinLeer(h) ? " new" : ""}" data-act="fo-open" data-id="${esc(h.id)}" style="--tc:${T.c}">
      ${av(h.autor, 40)}
      <span style="min-width:0;display:block">
        <span class="fo-tipo">${ic(T.i, 13)}${T.t}</span>
        <h3>${esc(h.titulo)}</h3>
        <span class="sn">${esc(h.texto || "")}</span>
        <span class="fo-meta"><span><b style="color:var(--ink)">${esc(h.autor)}</b> · ${hace(h.creado)}</span>
          ${cliChip(h.clientId)}
          <span>${ic("chat", 14)} ${n} ${n === 1 ? "respuesta" : "respuestas"}</span>
          ${n ? `<span>Última: ${esc(u.por)} ${hace(u.t)}</span>` : ""}
          ${h.resuelto ? `<span class="fo-ok">${ic("check", 13)}Resuelto</span>` : ""}</span>
      </span></button>`;
  }
  function listaHtml() {
    if (!listo) return `<p class="muted">Cargando…</p>`;
    const L = filtrar();
    if (!Object.keys(H).length) return `<div class="fo-empty">${ic("chat", 34)}<b>Todavía no hay nada</b>Abre el primer caso o pregunta: el equipo lo verá al momento.<div style="margin-top:14px"><button class="btn primary" data-act="fo-new">Nueva consulta</button></div></div>`;
    if (!L.length) return `<div class="fo-empty">${ic("help", 30)}<b>Nada con este filtro</b>Prueba con «Todo» o con otra búsqueda.</div>`;
    return L.map(tarjeta).join("");
  }
  function viewLista() {
    const nAb = hilos().filter(h => !h.resuelto).length;
    return `<div class="fo-head"><div style="flex:1;min-width:200px"><h1>Comunidad</h1><p>Consulta, pregunta y comparte casos con el equipo. ${nAb ? `${nAb} sin resolver.` : ""}</p></div>
      <button class="btn primary" data-act="fo-new">${ic("note", 16)} Nueva consulta</button></div>
      <div class="fo-tools"><div class="fo-flt" role="group" aria-label="Filtrar">${FILTROS.map(([v, l]) => `<button data-act="fo-f" data-v="${v}" aria-pressed="${S.fo.f === v}">${l}</button>`).join("")}</div>
      <input class="fo-q" id="fo-q" type="search" placeholder="Buscar por palabra, cliente o entrenador" value="${esc(S.fo.q)}"></div>
      <div class="fo-list" id="fo-list">${listaHtml()}</div>`;
  }
  function msgHtml(m, h) {
    const mio = nrm(m.autor) === nrm(yo()); const ut = Object.keys(m.utiles || {}).filter(k => m.utiles[k]); const yoUtil = ut.some(k => nrm(k) === nrm(yo()));
    const autorHilo = nrm(h.autor) === nrm(yo()); const clave = h.claveId === m.id;
    return `<div class="fo-msg${clave ? " clave" : ""}" id="fo-m-${esc(m.id)}">${av(m.autor, 34)}<div style="min-width:0">
      <div class="hd"><b>${esc(m.autor)}</b><span>${hace(m.creado)}</span>${clave ? `<span class="fo-ok">${ic("check", 13)}Respuesta clave</span>` : ""}</div>
      <div class="tx">${texto(m.texto)}</div>
      <div class="ft"><button class="fo-pill" data-act="fo-util" data-id="${esc(m.id)}" aria-pressed="${yoUtil}" ${mio ? "disabled title=\"No puedes votar tu propia respuesta\"" : ""}>${ic("trophy", 14)}Útil${ut.length ? ` · ${ut.length}` : ""}</button>
        ${autorHilo && !mio ? `<button class="fo-pill ok" data-act="fo-clave" data-id="${esc(m.id)}" aria-pressed="${clave}">${ic("check", 14)}${clave ? "Es la clave" : "Marcar como clave"}</button>` : ""}
        ${mio || esAdmin() ? `<button class="fo-pill del" data-act="fo-mdel" data-id="${esc(m.id)}">${ic("trash", 14)}Borrar</button>` : ""}</div>
      ${ut.length ? `<div class="small muted" style="margin-top:4px">Útil para ${esc(ut.join(", "))}</div>` : ""}
    </div></div>`;
  }
  function msgsHtml(h) { const L = msgsDe(h.id); return L.length ? L.map(m => msgHtml(m, h)).join("") : `<p class="muted small" style="margin:0">Aún nadie ha respondido. Sé el primero en aportar.</p>`; }
  function viewHilo(h) {
    const T = TIPOS[h.tipo] || TIPOS.pregunta; const mio = nrm(h.autor) === nrm(yo()); const n = msgsDe(h.id).length;
    return `<button class="fo-back" data-act="fo-back">${ic("chevron", 16).replace("<svg", '<svg style="transform:rotate(90deg)"')}Comunidad</button>
      <article class="fo-post" style="--tc:${T.c}">
        <span class="fo-tipo">${ic(T.i, 14)}${T.t}</span>${h.resuelto ? ` <span class="fo-ok">${ic("check", 13)}Resuelto</span>` : ""}
        <h1>${esc(h.titulo)}</h1>
        <div class="fo-by">${av(h.autor, 38)}<span><b>${esc(h.autor)}</b><br>${hace(h.creado)}</span></div>
        ${h.clientId && S.clients[h.clientId] ? `<div style="margin-top:12px">${cliChip(h.clientId, true)}</div>` : ""}
        <div class="fo-body">${texto(h.texto)}</div>
        <div class="fo-acts">${mio || esAdmin() ? `<button class="btn sm${h.resuelto ? "" : " primary"}" data-act="fo-res">${ic("check", 15)} ${h.resuelto ? "Reabrir" : "Marcar como resuelto"}</button>` : ""}
          <span class="spacer"></span>${mio || esAdmin() ? `<button class="btn sm ghost" data-act="fo-del">${ic("trash", 15)} Borrar</button>` : ""}</div>
      </article>
      <div class="fo-rs" id="fo-rs">${n} ${n === 1 ? "respuesta" : "respuestas"}</div>
      <div class="fo-msgs" id="fo-msgs">${msgsHtml(h)}</div>
      <div class="fo-comp">${(() => { return `<div style="display:flex;gap:10px">${av(yo(), 34)}<textarea id="fo-txt" placeholder="Escribe tu respuesta, experiencia o propuesta…" aria-label="Tu respuesta">${esc(S.fo.draft[h.id] || "")}</textarea></div>`; })()}
        <div class="row"><small>⌘/Ctrl + Enter para enviar</small><button class="btn primary" data-act="fo-send">${ic("send", 15)} Responder</button></div></div>`;
  }
  function viewComunidad() {
    if (S.fo.id) { const h = H[S.fo.id]; if (h) return viewHilo({ id: S.fo.id, ...h }); if (listo) S.fo.id = null; else return `<p class="muted">Cargando…</p>`; }
    return viewLista();
  }

  /* ---------- pintar ---------- */
  function pintar() {
    const m = $("#main"); if (!m) return;
    const ae = document.activeElement; const foco = ae && ae.id && ae.id.startsWith("fo-") ? ae.id : ""; let sel = null; try { sel = ae.selectionStart; } catch (e) {}
    m.innerHTML = viewComunidad();
    document.querySelectorAll("#tabs button").forEach(b => b.toggleAttribute("aria-current", b.dataset.v === "comunidad"));
    document.querySelectorAll("#tabs button").forEach(b => { if (b.dataset.v === "comunidad") b.setAttribute("aria-current", "page"); });
    if (foco) { const e = document.getElementById(foco); if (e) { e.focus({ preventScroll: true }); try { if (sel != null) e.setSelectionRange(sel, sel); } catch (x) {} } }
    if (S.fo.id) marcarVisto(S.fo.id);
  }
  // cuando llegan datos nuevos: si estás escribiendo, solo se actualiza la lista o las respuestas
  function refrescar() {
    insignia();
    if (S.view !== "comunidad" || !S.db) return;
    const ae = document.activeElement;
    if (S.fo.id && H[S.fo.id] && $("#fo-msgs")) { const h = { id: S.fo.id, ...H[S.fo.id] }; const n = msgsDe(h.id).length;
      if (ae && ae.id === "fo-txt") { $("#fo-msgs").innerHTML = msgsHtml(h); $("#fo-rs").textContent = `${n} ${n === 1 ? "respuesta" : "respuestas"}`; marcarVisto(h.id); insignia(); return; } }
    if (!S.fo.id && ae && ae.id === "fo-q" && $("#fo-list")) { $("#fo-list").innerHTML = listaHtml(); return; }
    pintar(); insignia();
  }
  function insignia() {
    const b = document.querySelector('#tabs button[data-v="comunidad"]'); if (!b) return;
    const n = listo ? hilos().filter(sinLeer).length : 0; let i = b.querySelector(".fo-badge");
    if (!n) { if (i) i.remove(); b.setAttribute("aria-label", "Comunidad"); return; }
    if (!i) { i = document.createElement("span"); i.className = "fo-badge"; b.appendChild(i); }
    i.textContent = n > 9 ? "9+" : String(n); b.setAttribute("aria-label", `Comunidad, ${n} sin leer`);
  }
  function pestana() {
    const tabs = $("#tabs"); if (!tabs || tabs.querySelector('[data-v="comunidad"]')) return;
    const b = document.createElement("button"); b.dataset.act = "nav"; b.dataset.v = "comunidad"; b.innerHTML = `${ic("chat", 18)}<span>Comunidad</span>`;
    tabs.appendChild(b); insignia();
    // nombre visible al pasar el ratón y para lectores de pantalla cuando solo se ve el icono
    tabs.querySelectorAll("button[data-v]").forEach(x => { const t = x.textContent.trim(); if (t && !x.title) x.title = t; });
  }
  function botonFicha() {
    if (S.view !== "cliente" || !S.draft || S.draft.scope !== "client") return;
    const head = document.querySelector("#main .head.fx-id"); if (!head || head.querySelector(".fo-fx")) return;
    const fila = head.querySelector(":scope > .row:last-child"); if (!fila) return;
    const c = S.draft.data; const n = hilos().filter(h => h.clientId === c.id).length;
    const b = document.createElement("button"); b.className = "btn fo-fx"; b.dataset.act = "fo-new-cli"; b.title = "Exponer este caso al equipo";
    b.innerHTML = `${ic("chat", 16)}<span class="l">Consultar al equipo</span><span class="s">Consultar</span>${n ? `<i title="${n} consulta${n === 1 ? "" : "s"} sobre este cliente">${n}</i>` : ""}`; fila.prepend(b);
  }

  /* ---------- nueva consulta ---------- */
  function opcionesCliente(sel) {
    const L = Object.values(S.clients).filter(c => c.activo !== false).sort((a, b) => String(a.nombre).localeCompare(String(b.nombre)));
    const mios = L.filter(c => nrm(c.entrenador) === nrm(yo())), otros = L.filter(c => nrm(c.entrenador) !== nrm(yo()));
    const op = c => `<option value="${esc(c.id)}" ${c.id === sel ? "selected" : ""}>${esc(c.nombre)}${c.entrenador && nrm(c.entrenador) !== nrm(yo()) ? ` · ${esc(c.entrenador)}` : ""}</option>`;
    return `<option value="">Sin cliente</option>${mios.length ? `<optgroup label="Mis clientes">${mios.map(op).join("")}</optgroup>` : ""}${otros.length ? `<optgroup label="Del equipo">${otros.map(op).join("")}</optgroup>` : ""}`;
  }
  function nuevo(tipo, cid) {
    S.fo.nt = tipo;
    modal(`<div class="fo-new"><h2>Nueva consulta</h2>
      <div class="fo-tps" role="group" aria-label="Tipo">${Object.entries(TIPOS).map(([k, T]) => `<button type="button" class="fo-tp" data-act="fo-tp" data-v="${k}" style="--tc:${T.c}" aria-pressed="${k === tipo}">${ic(T.i, 20)}${T.t}</button>`).join("")}</div>
      <label class="f">Título<input type="text" id="fo-nt" maxlength="120" placeholder="Resúmelo en una frase"></label>
      <label class="f" id="fo-nc-l">Cliente (opcional)<select id="fo-nc">${opcionesCliente(cid)}</select></label>
      <label class="f">Detalle<textarea id="fo-nx" placeholder="${esc(TIPOS[tipo].ph)}"></textarea></label>
      <p class="small muted" style="margin:0">Lo verá todo el equipo al momento. Son datos de salud: compártelos solo aquí, nunca por WhatsApp.</p>
      <div class="row" style="margin-top:12px"><span class="spacer"></span><button class="btn" data-act="modal-close">Cancelar</button><button class="btn primary" data-act="fo-pub">${ic("send", 15)} Publicar</button></div></div>`);
    setTimeout(() => { const t = $("#fo-nt"); if (t) t.focus(); }, 60);
  }
  A["fo-new"] = () => nuevo("pregunta", "");
  A["fo-new-cli"] = () => { const c = S.draft && S.draft.data; flush(); nuevo("caso", c ? c.id : ""); };
  A["fo-tp"] = el => { S.fo.nt = el.dataset.v; document.querySelectorAll(".fo-tp").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === S.fo.nt))); const x = $("#fo-nx"); if (x) x.placeholder = TIPOS[S.fo.nt].ph; };
  A["fo-pub"] = async () => {
    const t = $("#fo-nt"), x = $("#fo-nx"); const titulo = t.value.trim(), tx = x.value.trim();
    if (!titulo) { t.focus(); toast("Ponle un título"); return; }
    const id = "h_" + rid(); const h = { tipo: S.fo.nt || "pregunta", titulo, texto: tx, autor: yo(), autorId: yoId(), creado: new Date().toISOString(), clientId: $("#fo-nc").value || "", resuelto: false };
    const b = document.querySelector('[data-act="fo-pub"]'); if (b) b.disabled = true;
    if (await escribir("foro/" + id, h)) { closeModal(); visto[id] = h.creado; guardarVisto(); S.fo.id = id; go("comunidad"); toast("Publicado. El equipo ya lo ve."); }
    else if (b) b.disabled = false;
  };

  /* ---------- acciones ---------- */
  A["fo-f"] = el => { S.fo.f = el.dataset.v; pintar(); };
  A["fo-open"] = el => { S.fo.id = el.dataset.id; pintar(); window.scrollTo(0, 0); };
  A["fo-back"] = () => { S.fo.id = null; pintar(); };
  A["fo-cli"] = el => { if (S.clients[el.dataset.id]) go("cliente", { id: el.dataset.id }); };
  A["fo-send"] = async () => {
    const h = S.fo.id && H[S.fo.id]; const ta = $("#fo-txt"); if (!h || !ta) return; const tx = ta.value.trim(); if (!tx) { ta.focus(); return; }
    const b = document.querySelector('[data-act="fo-send"]'); if (b) b.disabled = true;
    const id = "m_" + rid(); const m = { hiloId: S.fo.id, autor: yo(), autorId: yoId(), texto: tx, creado: new Date().toISOString(), utiles: {} };
    if (await escribir("foromsg/" + id, m)) { delete S.fo.draft[S.fo.id]; ta.value = ""; M[id] = m; pintar(); const e = document.getElementById("fo-m-" + id); if (e) e.scrollIntoView({ block: "nearest" }); }
    else if (b) b.disabled = false;
  };
  A["fo-util"] = async el => { const m = M[el.dataset.id]; if (!m) return; const u = { ...(m.utiles || {}) }; const k = Object.keys(u).find(x => nrm(x) === nrm(yo())) || yo(); if (u[k]) delete u[k]; else u[k] = true; await escribir("foromsg/" + el.dataset.id, { ...m, utiles: u }); };
  A["fo-clave"] = async el => { const h = H[S.fo.id]; if (!h) return; const clave = h.claveId === el.dataset.id ? "" : el.dataset.id; await escribir("foro/" + S.fo.id, { ...h, claveId: clave, resuelto: clave ? true : h.resuelto }); if (clave) toast("Marcada como respuesta clave y resuelto"); };
  A["fo-res"] = async () => { const h = H[S.fo.id]; if (!h) return; await escribir("foro/" + S.fo.id, { ...h, resuelto: !h.resuelto }); };
  A["fo-mdel"] = el => { const id = el.dataset.id; confirmBox("¿Borrar esta respuesta?", "Borrar", async () => { if (await borrar("foromsg/" + id)) { delete M[id]; const h = H[S.fo.id]; if (h && h.claveId === id) await escribir("foro/" + S.fo.id, { ...h, claveId: "" }); pintar(); } }); };
  A["fo-del"] = () => { const hid = S.fo.id; const n = msgsDe(hid).length; confirmBox(`¿Borrar la consulta${n ? ` y sus ${n} respuestas` : ""}? No se puede deshacer.`, "Borrar", async () => {
    for (const m of msgsDe(hid)) { await borrar("foromsg/" + m.id); delete M[m.id]; }
    if (await borrar("foro/" + hid)) { delete H[hid]; S.fo.id = null; pintar(); toast("Consulta borrada"); } }); };
  document.addEventListener("input", e => {
    const t = e.target; if (!t) return;
    if (t.id === "fo-q") { S.fo.q = t.value; const l = $("#fo-list"); if (l) l.innerHTML = listaHtml(); }
    if (t.id === "fo-txt" && S.fo.id) S.fo.draft[S.fo.id] = t.value;
  });
  document.addEventListener("keydown", e => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { const t = e.target; if (t && t.id === "fo-txt") { e.preventDefault(); A["fo-send"](); } else if (t && t.id === "fo-nx") { e.preventDefault(); A["fo-pub"](); } }
  });

  /* ---------- enganche ---------- */
  const goBase = go;
  go = function (view, opts) { if (view === "comunidad" && opts && opts.id) S.fo.id = opts.id; return goBase(view, opts); };
  const navBase = A["nav"]; if (navBase) A["nav"] = el => { if (el.dataset.v === "comunidad" && S.view === "comunidad") { S.fo.id = null; } return navBase(el); };
  render = (function (prev) {
    return function (...a) {
      const r = prev.apply(this, a);
      try {
        pestana(); insignia();
        if (S.view === "comunidad" && !S.noDb && !S.err && S.db) { pintar(); insignia(); document.body.classList.toggle("bk-tb", true); }
        botonFicha();
      } catch (e) { console.error(e); }
      return r;
    };
  })(render);
  window.DMforo = { H, M, hilos, msgsDe };
})();
