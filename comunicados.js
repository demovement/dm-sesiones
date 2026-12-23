/* ============================================================
   DE MOVEMENT book · comunicados.js — notas para varios clientes y comunicados al equipo
   Colección `comunicados` (una fila por envío):
     {id, txt, autor, fecha, creado, para:"clientes"|"equipo", alcance (texto), clientes:[ids] (foto al enviar),
      entrenadores:[nombres] (equipo; vacío = todo el equipo), donde:"ficha"|"ses", hasta}
   - Para clientes: sale en la fila «Notas» de cada uno (y en Diseñar si donde = ses) hasta que se marca
     «Hecho» en ese cliente (cliente.comHechos = {id: {fecha, por}}).
   - Mensajes de admin al equipo: `dura` = "una" (hasta «Hecho 👍🏽») o "fecha" (visible hasta `hasta`
     incluido y después desaparece; salta una vez y «Hecho 👍🏽» solo evita que vuelva a saltar).
   - Para el equipo (cualquiera puede escribir a todo el equipo o a algunos; de un admin = «Comunicado DE
     MOVEMENT», campo adm): salta al abrir la app con el estilo del aviso de cumpleaños (.bdmodal) y queda
     como tarjeta .bdparty arriba en Hoy y Fases hasta «Hecho 👍🏽» (colección `comleido`, una fila por
     persona y comunicado: {com, quien, fecha}).
   - Entrenadores: todos sus clientes, algunos o todo el equipo (no hay mensajes privados entre
     entrenadores: lo que escribe un entrenador lo ve todo el equipo, administración incluida). Admins además: todos
     los clientes y clientes de los entrenadores elegidos (y en «algunos clientes» ven a todos).
   - Menú de cuenta › «Notas y comunicados»: enviados (con quién falta) y recibidos; «Retirar» con Deshacer.
   Se carga tras notas.js y antes de arrastre.js. Quitarlo de index.html lo revierte (los datos quedan).
   ============================================================ */
(function () {
  if (typeof S === "undefined" || typeof A === "undefined") return;

  const C = {}, L = {}; // comunicados y lecturas
  let db = null;
  const coarse = () => matchMedia("(pointer:coarse)").matches;
  const nrm = x => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const same = (a, b) => nrm(a) === nrm(b);
  const yo = () => (window.dmYo ? dmYo() : "") || "";
  const admin = () => (typeof dmAdmin === "function" ? dmAdmin() : false);
  const capi = s => { s = String(s || ""); return s.charAt(0) + s.slice(1).toLowerCase(); };
  const nom1 = c => capi(String((c && c.nombre) || "").split(" ")[0] || "");
  const vigente = x => !x.hasta || x.hasta >= today();
  const IC = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 18-8v18L3 13z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>`;
  const OK = "Hecho 👍🏽";
  const DUR = [["siempre", "Siempre"], ["7", "1 semana"], ["14", "2 semanas"], ["30", "1 mes"], ["fecha", "Hasta…"]];

  /* ---------- quién ---------- */
  const activos = () => Object.values(S.clients || {}).filter(c => c && c.activo !== false && c.tipo !== "sustitucion");
  const esMio = (c, n) => same(c.entrenador, n) || (c.compartidoCon || []).some(x => same(x, n));
  const misClientes = () => activos().filter(c => esMio(c, yo()));
  function equipo() {
    const out = []; const add = n => { const t = String(n || "").trim(); if (t && !out.some(x => same(x, t))) out.push(t); };
    (window.DM && DM.team || []).filter(p => !p.rol || p.rol === "admin" || p.rol === "entrenador").forEach(p => add(p.nombre));
    if (!out.length && typeof ENTRENADORES !== "undefined") ENTRENADORES.forEach(add);
    activos().forEach(c => add(c.entrenador));
    return out.sort((a, b) => a.localeCompare(b, "es"));
  }
  const deEntrenador = n => activos().filter(c => same(c.entrenador, n));
  const leidoId = (id, n) => id + "__" + nrm(n).replace(/[^a-z0-9]+/g, "-");
  const leido = (x, n) => !!L[leidoId(x.id, n)];
    // los mensajes de entrenadores van siempre a todo el equipo (admins incluidos); solo un admin puede elegir a quién
  const aTodos = x => !x.adm || !(x.entrenadores || []).length;
  const destinatarios = x => (aTodos(x) ? equipo() : x.entrenadores).filter(n => !same(n, x.autor));
  const porFecha = x => x.para === "equipo" && x.dura === "fecha";
  const paraMi = x => x.para === "equipo" && vigente(x) && !same(x.autor, yo()) && (aTodos(x) || x.entrenadores.some(n => same(n, yo())));
  const hecho = (c, x) => !!(c && c.comHechos && c.comHechos[x.id]);
  const deCliente = c => Object.values(C).filter(x => x.para === "clientes" && vigente(x) && (x.clientes || []).includes(c.id) && !hecho(c, x))
    .sort((a, b) => String(b.creado || "").localeCompare(String(a.creado || "")));

  /* ---------- datos ---------- */
  window.claude.use("db").then(d => {
    db = d;
    db.collection("comunicados").onSnapshot(s => { for (const k in C) delete C[k]; s.forEach(x => { C[x.id] = x.data(); }); refrescar(); }, () => {});
    db.collection("comleido").onSnapshot(s => { for (const k in L) delete L[k]; s.forEach(x => { L[x.id] = x.data(); }); refrescar(); }, () => {});
  }).catch(() => {});
  async function guardar(path, data) { try { await db.doc(path).set(data); return true; } catch (e) { toast("No se ha podido guardar. Revisa la conexión."); return false; } }
  async function borrar(path) { try { await db.doc(path).delete(); return true; } catch (e) { toast("No se ha podido borrar."); return false; } }
  let pend = 0; function refrescar() { clearTimeout(pend); pend = setTimeout(() => { if (document.querySelector("#modal .cm-hoja")) return; if (document.querySelector("#modal .cm-lista")) pintarLista(); render(); }, 60); }

  /* ---------- estilos ---------- */
  const st = document.createElement("style"); st.id = "cm-css";
  st.textContent = `
  .nt-c{display:flex;gap:10px;align-items:center;width:100%;background:var(--surface);border:1px solid var(--line);border-left:4px solid #7A3BB8;border-radius:10px;padding:6px 6px 6px 10px;min-height:44px;box-sizing:border-box}
  .nt-c > div{flex:1;min-width:0}
  .nt-c p{margin:0;font-size:15px;font-weight:600;line-height:1.35;overflow-wrap:anywhere;white-space:pre-wrap;color:var(--ink)}
  .nt-c .btn{flex:none}
  .nt-t.c{color:color-mix(in srgb,#7A3BB8 85%,var(--ink))}
  :root[data-theme="dark"] .nt-t.c{color:#C9A5F0}
  @media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .nt-t.c{color:#C9A5F0}}
  .nt-ses li.cm-li{border-left:4px solid #7A3BB8}
  .nt-ses li.cm-li > div{flex:1;min-width:0;padding:2px 0}
  /* mensajes al equipo: mismo estilo que el aviso de cumpleaños (.bdparty / .bdmodal de index.html) */
  .cm-party{margin:0 0 10px}
  .cm-party .bdconf{font-size:28px}
  .cm-party .bdpt{min-width:180px}
  .cm-party .bdpt small{color:#5B2BB5}
  .cm-party.adm .bdpt small{color:#C2185B}
  .cm-party .bdpt b{font-size:17px;line-height:1.35;overflow-wrap:anywhere;white-space:pre-wrap}
  .cm-party .bdpt span{color:#4A4A55}
  .cm-party .btn{min-height:40px}
  .cm-pop h2{margin:0 0 4px}
  .cm-pop > p{margin:0 0 6px;color:var(--muted);font-size:14px}
  .cm-mrow{display:block;text-align:left;padding:12px 14px;margin:8px 0;border-radius:12px;background:linear-gradient(90deg,#EDE6FF,#FFE3F1);color:#1D1D1B}
  .cm-mrow.adm{background:linear-gradient(90deg,#FFF3C4,#FFE3F1)}
  .cm-mrow small{display:block;font-weight:800;text-transform:uppercase;letter-spacing:.05em;font-size:11.5px;color:#5B2BB5;margin-bottom:3px}
  .cm-mrow.adm small{color:#C2185B}
  .cm-mrow p{margin:0;font-size:16px;font-weight:650;line-height:1.4;overflow-wrap:anywhere;white-space:pre-wrap}
  .cm-mrow span{display:block;margin-top:4px;font-size:13px;color:#5a4a6a}
  .cm-pop .row{margin-top:12px;gap:8px}
  @media (max-width:1024px),(pointer:coarse){.cm-party .btn{min-height:44px}}
  /* hoja */
  .cm-hoja h2,.cm-lista h2{margin:0 0 12px}
  #cm-txt{width:100%;font:inherit;font-size:16px;line-height:1.4;padding:10px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);resize:vertical;box-sizing:border-box;min-height:84px}
  #cm-txt:focus,#cm-q:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 18%,transparent)}
  .cm-sub{font-size:13px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.03em;margin:14px 0 8px}
  .cm-ops{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .cm-op{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;font:inherit;color:var(--ink);background:var(--surface);border:1.5px solid var(--line);border-radius:12px;padding:9px 12px;cursor:pointer;min-height:56px}
  .cm-op b{font-size:15px}
  .cm-op small{font-size:13px;color:var(--muted);line-height:1.3}
  .cm-op[aria-pressed="true"],.cm-row[aria-pressed="true"]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 8%,var(--surface));box-shadow:0 0 0 1px var(--accent) inset}
  .cm-g{grid-column:1/-1;font-size:12.5px;font-weight:700;color:var(--muted);margin:6px 0 -2px}
  .cm-chips{display:flex;flex-wrap:wrap;gap:6px}
  .cm-chips .chip{min-height:36px}
  #modal .cm-chips .chip[aria-pressed="true"],#modal .nt-du .chip[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:#fff}
  #cm-q{width:100%;box-sizing:border-box;font:inherit;font-size:16px;min-height:44px;padding:8px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink)}
  .cm-lst{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;margin-top:8px}
  .cm-row{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;text-align:left;font:inherit;color:var(--ink);background:var(--surface);border:1.5px solid var(--line);border-radius:10px;padding:6px 12px;min-height:44px;cursor:pointer}
  .cm-row span{flex:1;min-width:0;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .cm-row small{color:var(--muted);font-size:13px;flex:none}
  .cm-sel{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
  .cm-x{display:inline-flex;align-items:center;gap:4px;font:inherit;font-size:13px;font-weight:700;border-radius:999px;padding:4px 6px 4px 10px;border:1px solid var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--surface));color:var(--ink);cursor:pointer;min-height:32px}
  .cm-vacio{color:var(--muted);font-size:14px;padding:6px 2px}
  #cm-fecha{min-height:40px;font:inherit;font-size:16px;padding:4px 10px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink)}
  .cm-hl{font-size:14px;font-weight:600;color:var(--ink);margin-right:4px}
  .cm-pie{display:flex;gap:8px;align-items:center;margin-top:16px;position:sticky;bottom:0;background:var(--surface);padding-top:8px}
  .cm-pie .spacer{flex:1}
  .cm-aviso{font-size:13px;color:var(--muted);margin:8px 0 0}
  /* lista de enviados / recibidos */
  .cm-it{border:1px solid var(--line);border-left:4px solid #7A3BB8;border-radius:12px;padding:10px 12px;margin:0 0 8px;background:var(--surface)}
  .cm-it p{margin:0;font-size:15px;font-weight:650;line-height:1.35;overflow-wrap:anywhere;white-space:pre-wrap}
  .cm-it .cm-m{margin-top:4px;font-size:13px;color:var(--muted);line-height:1.45}
  .cm-it .cm-m b{color:var(--ink)}
  .cm-it .cm-acc{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;align-items:center}
  .cm-falta{font-size:13px;color:var(--muted);margin-top:4px;overflow-wrap:anywhere}
  .cm-nuevo{width:100%}
  @media (max-width:340px){.cm-ops{grid-template-columns:1fr}.cm-op{min-height:48px}}
  @media (max-width:1024px),(pointer:coarse){.cm-chips .chip{min-height:44px}#cm-fecha{min-height:44px}.cm-x{min-height:44px}.cm-eq li .btn,.nt-c .btn{min-height:44px}}
  `;
  document.head.appendChild(st);

  /* ---------- en la ficha y en Diseñar (los pinta notas.js) ---------- */
  const metaCom = x => `<span class="nt-t c">${IC}Para varios${x.donde === "ses" ? " · al diseñar" : x.hasta ? " · hasta " + esc(fmt(x.hasta)) : ""}</span><span>${esc([x.autor, x.fecha ? fmt(x.fecha) : ""].filter(Boolean).join(" · "))}</span>`;
  function fichaHtml(c) {
    return deCliente(c).map(x => `<div class="nt-c"><div><p>${esc(x.txt)}</p><span class="nt-m">${metaCom(x)}</span></div><button type="button" class="btn sm" data-act="cm-hecho" data-id="${esc(x.id)}" data-cid="${esc(c.id)}" aria-label="Hecho con ${esc(nom1(c))}: ${esc(x.txt)}">Hecho</button></div>`).join("");
  }
  function sesItems(c) {
    const X = deCliente(c).filter(x => x.donde === "ses");
    return { n: X.length, html: X.map(x => `<li class="cm-li"><div><p>${esc(x.txt)}</p><small>Para varios · ${esc(x.autor || "")}${x.fecha ? " · " + esc(fmt(x.fecha)) : ""}</small></div><button type="button" class="btn sm" data-act="cm-hecho" data-id="${esc(x.id)}" data-cid="${esc(c.id)}">Hecho</button></li>`).join("") };
  }
  A["cm-hecho"] = async el => {
    const cid = el.dataset.cid, id = el.dataset.id;
    const enFicha = S.draft && S.draft.scope === "client" && S.draft.data && S.draft.data.id === cid;
    const c = enFicha ? S.draft.data : dmClone(S.clients[cid]); if (!c) return;
    const g = async () => { if (enFicha) { S.clients[cid] = c; queueSave(); } else await saveClientObj(c); };
    (c.comHechos ||= {})[id] = { fecha: today(), por: yo() }; await g(); render();
    toastUndo(`Hecho con ${nom1(c)}`, async () => { delete c.comHechos[id]; await g(); render(); });
  };

  /* ---------- tarjeta del equipo en Hoy y Fases ---------- */
  const esAdm = x => !!x.adm;
  const etiq = x => esAdm(x) ? "Comunicado DE MOVEMENT" : `Mensaje de ${x.autor || "un compañero"}`;
  const emoji = x => esAdm(x) ? "📣" : "💬";
  const pendientesMios = () => Object.values(C).filter(x => paraMi(x) && (porFecha(x) || !leido(x, yo()))).sort((a, b) => String(b.creado || "").localeCompare(String(a.creado || "")));
  function tarjetaEquipo() {
    const m = document.getElementById("main"); if (!m) return;
    m.querySelectorAll(".cm-party").forEach(x => x.remove());
    if (S.view !== "hoy" && S.view !== "panel") return;
    const X = pendientesMios(); if (!X.length) return;
    const html = X.map(x => `<div class="bdparty cm-party${esAdm(x) ? " adm" : ""}" role="note"><span class="bdconf" aria-hidden="true">${emoji(x)}</span>
      <div class="bdpt"><small>${esc(etiq(x))}</small><b>${esc(x.txt)}</b><span>${esc(esAdm(x) ? (x.autor || "") + " · " : "")}${esc(fmt(x.fecha || today()))}${porFecha(x) ? " · se ve hasta el " + esc(fmt(x.hasta)) : ""}</span></div>
      ${porFecha(x) && leido(x, yo()) ? "" : `<div class="bdpb"><button type="button" class="btn sm bdwa" data-act="cm-leido" data-id="${esc(x.id)}">${OK}</button></div>`}</div>`).join("");
    if (S.view === "hoy" && window.DMvisDash) { const d = document.createElement("div"); d.innerHTML = html; if (DMvisDash.trasHoy(d)) return; }
    const h = m.querySelector(":scope > h1"); if (h) h.insertAdjacentHTML("afterend", html); else m.insertAdjacentHTML("afterbegin", html);
  }
  /* aviso que salta al abrir la app (como el de cumpleaños) */
  const yaSalto = new Set();
  function saltar() {
    if (!S.clients || !Object.keys(S.clients).length || !db) return;
    const X = pendientesMios().filter(x => !leido(x, yo()) && !yaSalto.has(x.id)); if (!X.length) return;
    const mo = document.getElementById("modal"); if (!mo || mo.innerHTML.trim()) return; // si hay otra ventana (p. ej. cumpleaños), espera
    X.forEach(x => yaSalto.add(x.id));
    const adm = X.some(esAdm); const n = X.length;
    modal(`<div class="bdmodal cm-pop"><div class="bdbig" aria-hidden="true">${adm ? "📣" : "💬"}</div><h2>${n > 1 ? `Tienes ${n} mensajes` : adm ? "Comunicado DE MOVEMENT" : `Mensaje de ${esc(X[0].autor || "un compañero")}`}</h2>
      ${X.map(x => `<div class="cm-mrow${esAdm(x) ? " adm" : ""}">${n > 1 ? `<small>${esc(etiq(x))}</small>` : ""}<p>${esc(x.txt)}</p><span>${esc(esAdm(x) ? (x.autor || "") + " · " : "")}${esc(fmt(x.fecha || today()))}${porFecha(x) ? " · se ve hasta el " + esc(fmt(x.hasta)) : ""}</span></div>`).join("")}
      <div class="row"><button type="button" class="btn" data-act="modal-close">Luego</button><span class="spacer"></span><button type="button" class="btn primary" data-act="cm-leido-todo" data-ids="${esc(X.map(x => x.id).join(","))}">${OK}</button></div></div>`);
  }
  let tSaltar = 0; const programarSalto = () => { clearTimeout(tSaltar); tSaltar = setTimeout(saltar, 1500); };
  A["cm-leido-todo"] = async el => {
    const ids = String(el.dataset.ids || "").split(",").filter(Boolean); closeModal();
    for (const id of ids) { const k = leidoId(id, yo()); const d = { com: id, quien: yo(), fecha: today() }; L[k] = d; await guardar("comleido/" + k, d); }
    render(); toast("Hecho 👍🏽");
  };
  A["cm-leido"] = async el => {
    const id = el.dataset.id; const k = leidoId(id, yo()); const d = { com: id, quien: yo(), fecha: today() };
    L[k] = d; render(); await guardar("comleido/" + k, d);
    toastUndo("Hecho 👍🏽", async () => { delete L[k]; render(); await borrar("comleido/" + k); });
  };

  /* ---------- hoja para escribir ---------- */
  const OPS_CLI = [["mios", "Todos mis clientes", n => `${n.mios} clientes`], ["algunos", "Algunos clientes", () => "Los eliges tú"]];
  const OPS_EQ = [["equipo", "Todo el equipo", () => "Mensaje a los entrenadores"], ["algunosEq", "Algunos entrenadores", () => "Los que elijas"]];
  const OPS_EQ_ENT = [["equipo", "Todo el equipo", () => "Lo ven todos, también administración"]];
  const OPS_ADM = [["todos", "Todos los clientes", n => `${n.todos} · de todo el equipo`], ["ents", "Clientes de…", () => "Los entrenadores que elijas"]];
  const aEquipo = m => m === "equipo" || m === "algunosEq";

  function destino(n) {
    if (n.modo === "mios") return misClientes().map(c => c.id);
    if (n.modo === "algunos") return n.clis.slice();
    if (n.modo === "todos") return activos().map(c => c.id);
    if (n.modo === "ents") return activos().filter(c => n.ents.some(e => same(c.entrenador, e))).map(c => c.id);
    return [];
  }
  function alcanceTxt(n) {
    if (n.modo === "mios") return "Todos mis clientes";
    if (n.modo === "algunos") return n.clis.length === 1 ? "1 cliente" : `${n.clis.length} clientes`;
    if (n.modo === "todos") return "Todos los clientes";
    if (n.modo === "ents") return "Clientes de " + n.ents.join(", ");
    if (n.modo === "equipo") return "Todo el equipo";
    return n.ents.join(", ");
  }
  function listaClientes(q) {
    const base = admin() ? activos() : misClientes(); const t = nrm(q);
    const R = base.filter(c => !t || nrm(c.nombre).includes(t)).sort((a, b) => String(a.nombre).localeCompare(String(b.nombre), "es")).slice(0, 8);
    if (!R.length) return `<div class="cm-vacio">${base.length ? "Ningún cliente con ese nombre" : "No tienes clientes activos"}</div>`;
    return R.map(c => `<button type="button" class="cm-row" data-act="cm-cli" data-id="${esc(c.id)}" aria-pressed="${S.cm.clis.includes(c.id)}"><span>${esc(c.nombre)}</span><small>${esc(c.entrenador || "")}</small></button>`).join("");
  }
  function hoja() {
    const n = S.cm; if (!n) return;
    const num = { mios: misClientes().length, todos: activos().length };
    const op = ([v, t, s]) => `<button type="button" class="cm-op" data-act="cm-modo" data-v="${v}" aria-pressed="${n.modo === v}"><b>${t}</b><small>${esc(s(num))}</small></button>`;
    let det = "";
    if (n.modo === "algunos") {
      det = `<div class="cm-sub">Elige los clientes</div><input id="cm-q" type="search" autocomplete="off" placeholder="Buscar cliente…" aria-label="Buscar cliente" value="${esc(n.q || "")}"><div class="cm-lst" id="cm-lst">${listaClientes(n.q)}</div>
        ${n.clis.length ? `<div class="cm-sel" aria-label="Elegidos">${n.clis.map(id => S.clients[id]).filter(Boolean).map(c => `<button type="button" class="cm-x" data-act="cm-cli" data-id="${esc(c.id)}" aria-label="Quitar ${esc(c.nombre)}">${esc(c.nombre)} ✕</button>`).join("")}</div>` : ""}`;
    } else if (n.modo === "ents" || n.modo === "algunosEq") {
      det = `<div class="cm-sub">Elige los entrenadores</div><div class="cm-chips">${equipo().filter(e => n.modo === "ents" || !same(e, yo())).map(e => `<button type="button" class="chip" data-act="cm-ent" data-v="${esc(e)}" aria-pressed="${n.ents.some(x => same(x, e))}">${esc(e)}${n.modo === "ents" ? ` · ${deEntrenador(e).length}` : ""}</button>`).join("")}</div>`;
    }
    const cli = !aEquipo(n.modo);
    const dn = cli ? `<div class="cm-sub">¿Dónde se ve?</div><div class="cm-ops nt-dn"><button type="button" class="cm-op" data-act="cm-donde" data-v="ficha" aria-pressed="${n.donde === "ficha"}"><b>En su ficha</b><small>En la tarjeta de cada cliente</small></button><button type="button" class="cm-op" data-act="cm-donde" data-v="ses" aria-pressed="${n.donde === "ses"}"><b>También al diseñar</b><small>Y arriba en Diseñar en sus sesiones</small></button></div>
      <div class="cm-sub">¿Hasta cuándo?</div><div class="nt-du">${DUR.map(([v, l]) => `<button type="button" class="chip" data-act="cm-dur" data-v="${v}" aria-pressed="${n.dur === v}">${l}</button>`).join("")}${n.dur === "fecha" ? `<input type="date" id="cm-fecha" aria-label="Hasta qué día" min="${today()}" value="${esc(n.fecha || addDays(today(), 14))}">` : ""}</div>
      <p class="cm-aviso">En cada cliente se quita al pulsar «Hecho».</p>` : (admin() ? `<div class="cm-sub">¿Cuánto tiempo lo ven?</div><div class="cm-ops"><button type="button" class="cm-op" data-act="cm-dura" data-v="una" aria-pressed="${n.dura !== "fecha"}"><b>Una sola vez</b><small>Hasta que pulsen «${OK}»</small></button><button type="button" class="cm-op" data-act="cm-dura" data-v="fecha" aria-pressed="${n.dura === "fecha"}"><b>Hasta una fecha</b><small>Desaparece de su app ese día</small></button></div>
      ${n.dura === "fecha" ? `<div class="nt-du"><label class="cm-hl" for="cm-fecha">Se ve hasta el</label><input type="date" id="cm-fecha" min="${today()}" value="${esc(n.fecha || addDays(today(), 7))}"></div>` : ""}` : "")
      + `<p class="cm-aviso">${n.dura === "fecha" && admin() ? `Les salta al abrir la app (como el aviso de cumpleaños) y queda arriba en Hoy y Fases hasta ese día incluido; después desaparece solo.` : `Les salta al abrir la app (como el aviso de cumpleaños) y queda arriba en Hoy hasta que pulsen «${OK}».`} No aparece en las fichas de sus clientes.${admin() ? " Sale como «Comunicado DE MOVEMENT»." : ""}</p>`;
    const cuantos = cli ? destino(n).length : (n.modo === "equipo" ? equipo().filter(e => !same(e, yo())).length : n.ents.length);
    const enviar = cuantos ? `Enviar a ${cuantos} ${cli ? (cuantos === 1 ? "cliente" : "clientes") : (cuantos === 1 ? "entrenador" : "entrenadores")}` : "Enviar";
    const html = `<div class="cm-hoja"><h2>${admin() ? "Nota o comunicado" : "Nota o mensaje"}</h2>
      <textarea id="cm-txt" rows="3" maxlength="400" aria-label="Texto" placeholder="Ej.: preguntar qué semanas se va de vacaciones · reunión del lunes a las 14:00">${esc(n.txt || "")}</textarea>
      <div class="cm-sub">¿Para quién?</div>
      <div class="cm-ops" role="group" aria-label="Para quién"><div class="cm-g">En la ficha de tus clientes</div>${OPS_CLI.map(op).join("")}${admin() ? OPS_ADM.map(op).join("") : ""}<div class="cm-g">A los entrenadores (no sale en sus clientes)</div>${(admin() ? OPS_EQ : OPS_EQ_ENT).map(op).join("")}</div>
      ${det}${dn}
      <div class="cm-pie"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="cm-enviar"${cuantos ? "" : " aria-disabled=\"true\""}>${enviar}</button></div></div>`;
    const ab = document.querySelector("#modal .cm-hoja");
    const caja = ab && ab.closest("#modal") ; const scroller = ab && (ab.closest(".modal") || ab.parentElement); const top = scroller ? scroller.scrollTop : 0;
    if (ab) { ab.outerHTML = html; if (scroller) scroller.scrollTop = top; } else modal(html);
    const t = document.getElementById("cm-txt"); if (t && !coarse() && !n.yaFoco) { t.focus(); n.yaFoco = true; }
    if (n.foco) { const f = document.getElementById(n.foco); n.foco = null; if (f) { f.focus({ preventScroll: true }); const v = f.value; f.setSelectionRange && f.setSelectionRange(v.length, v.length); } }
  }
  const leer = () => { const n = S.cm; if (!n) return; const t = document.getElementById("cm-txt"); if (t) n.txt = t.value; const f = document.getElementById("cm-fecha"); if (f) n.fecha = f.value; const q = document.getElementById("cm-q"); if (q) n.q = q.value; };
  document.addEventListener("input", ev => { if (ev.target && ev.target.id === "cm-q" && S.cm) { S.cm.q = ev.target.value; const l = document.getElementById("cm-lst"); if (l) l.innerHTML = listaClientes(S.cm.q); } });
  document.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target && ev.target.id === "cm-q") { ev.preventDefault(); const b = document.querySelector("#cm-lst .cm-row"); if (b) b.click(); } });

  A["cm-new"] = el => {
    const cid = el && el.dataset && el.dataset.cid;
    S.cm = { txt: "", modo: cid ? "algunos" : "mios", clis: cid ? [cid] : [], ents: [], q: "", donde: "ficha", dur: "siempre", fecha: "", dura: "una" };
    if (cid && !admin() && !misClientes().some(c => c.id === cid)) S.cm.clis = [];
    const p = document.getElementById("mnupop"); if (p) p.hidden = true;
    hoja();
  };
  A["cm-modo"] = el => { leer(); if (S.cm.modo !== el.dataset.v) S.cm.ents = []; S.cm.modo = el.dataset.v; hoja(); };
  A["cm-cli"] = el => { leer(); const id = el.dataset.id; const L2 = S.cm.clis; const i = L2.indexOf(id); if (i < 0) L2.push(id); else L2.splice(i, 1); if (el.closest("#cm-lst")) S.cm.foco = "cm-q"; hoja(); };
  A["cm-ent"] = el => { leer(); const v = el.dataset.v; const L2 = S.cm.ents; const i = L2.findIndex(x => same(x, v)); if (i < 0) L2.push(v); else L2.splice(i, 1); hoja(); };
  A["cm-dura"] = el => { leer(); S.cm.dura = el.dataset.v; S.cm.fecha = el.dataset.v === "fecha" ? (S.cm.fecha || addDays(today(), 7)) : S.cm.fecha; hoja(); };
  A["cm-donde"] = el => { leer(); S.cm.donde = el.dataset.v; hoja(); };
  A["cm-dur"] = el => { leer(); S.cm.dur = el.dataset.v; if (el.dataset.v === "fecha" && !S.cm.fecha) S.cm.fecha = addDays(today(), 14); hoja(); };
  A["cm-enviar"] = async () => {
    leer(); const n = S.cm; if (!n) return; const txt = String(n.txt || "").trim();
    if (!txt) { toast("Escribe la nota"); document.getElementById("cm-txt")?.focus(); return; }
    if (!db) { toast("Sin conexión con la base de datos"); return; }
    const eq = aEquipo(n.modo);
    if ((n.modo === "ents" || n.modo === "algunosEq") && !n.ents.length) { toast("Elige al menos un entrenador"); return; }
    if (!admin() && !["mios", "algunos", "equipo"].includes(n.modo)) return;
    const clientes = eq ? [] : destino(n);
    if (!eq && !clientes.length) { toast(n.modo === "algunos" ? "Elige al menos un cliente" : "No hay clientes a los que enviarla"); return; }
    let hasta = "";
    if (!eq && n.dur !== "siempre") { hasta = n.dur === "fecha" ? (n.fecha || "") : addDays(today(), +n.dur); if (!hasta || hasta < today()) { toast("Elige un día de hoy en adelante"); return; } }
    const dura = eq && admin() && n.dura === "fecha" ? "fecha" : "una";
    if (dura === "fecha") { hasta = n.fecha || ""; if (!hasta || hasta < today()) { toast("Elige un día de hoy en adelante"); return; } }
    const id = "cm_" + rid();
    const d = { id, txt, autor: yo(), fecha: today(), creado: new Date().toISOString(), para: eq ? "equipo" : "clientes", alcance: alcanceTxt(n), clientes, entrenadores: n.modo === "algunosEq" && admin() ? n.ents.slice() : [], donde: eq ? "" : n.donde, hasta, ...(eq ? { dura } : {}), ...(eq && admin() ? { adm: true } : {}) };
    if (!(await guardar("comunicados/" + id, d))) return;
    C[id] = d; S.cm = null; closeModal(); render();
    toast(eq ? `Enviado a ${n.modo === "equipo" ? "todo el equipo" : n.ents.join(", ")}` : `Nota puesta en ${clientes.length} ${clientes.length === 1 ? "cliente" : "clientes"}`);
  };

  /* ---------- enviados y recibidos ---------- */
  function itemEnviado(x) {
    let est = "", falta = "";
    if (x.para === "clientes") {
      const cs = (x.clientes || []).map(id => S.clients[id]).filter(Boolean); const ok = cs.filter(c => hecho(c, x));
      const fal = cs.filter(c => !hecho(c, x)).map(c => String(c.nombre || "").toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase())).sort((a, b) => a.localeCompare(b, "es"));
      est = `<b>${ok.length} de ${cs.length}</b> hechos · ${esc(x.alcance || "")}${!vigente(x) ? " · caducada" : x.hasta ? " · hasta " + esc(fmt(x.hasta)) : ""}${x.donde === "ses" ? " · también al diseñar" : ""}`;
      if (fal.length && fal.length < cs.length) falta = `Faltan: ${esc(fal.slice(0, 20).join(", "))}${fal.length > 20 ? ` y ${fal.length - 20} más` : ""}`;
    } else {
      const ds = destinatarios(x); const ok = ds.filter(n => leido(x, n)); const fal = ds.filter(n => !leido(x, n));
      est = `<b>${porFecha(x) ? "Visto" : "Hecho"} por ${ok.length} de ${ds.length}</b> · ${esc(x.alcance || "")}${porFecha(x) ? (vigente(x) ? " · se ve hasta el " + esc(fmt(x.hasta)) : " · ya no se ve (caducado)") : " · una sola vez"}`;
      if (fal.length) falta = `${porFecha(x) ? "Sin ver" : "Sin «Hecho»"}: ${esc(fal.join(", "))}`;
    }
    return `<div class="cm-it"><p>${esc(x.txt)}</p><div class="cm-m">${esc(x.autor || "")} · ${esc(fmt(x.fecha || today()))} · ${est}</div>${falta ? `<div class="cm-falta">${falta}</div>` : ""}
      <div class="cm-acc"><button type="button" class="btn sm" data-act="cm-retirar" data-id="${esc(x.id)}">Retirar</button></div></div>`;
  }
  function pintarLista() {
    const env = Object.values(C).filter(x => admin() || same(x.autor, yo())).sort((a, b) => String(b.creado || "").localeCompare(String(a.creado || "")));
    const rec = Object.values(C).filter(paraMi).sort((a, b) => String(b.creado || "").localeCompare(String(a.creado || ""))).slice(0, 10);
    const html = `<div class="cm-lista"><h2>Notas y comunicados</h2>
      <button type="button" class="btn primary cm-nuevo" data-act="cm-new">${admin() ? "Nueva nota o comunicado" : "Nueva nota o mensaje"}</button>
      ${rec.length ? `<div class="cm-sub">Recibidos</div>${rec.map(x => `<div class="cm-it"><p>${esc(x.txt)}</p><div class="cm-m">${esc(etiq(x))} · ${esc(fmt(x.fecha || today()))}${porFecha(x) ? " · hasta el " + esc(fmt(x.hasta)) : ""}${leido(x, yo()) ? " · hecho 👍🏽" : ""}</div>${leido(x, yo()) ? "" : `<div class="cm-acc"><button type="button" class="btn sm" data-act="cm-leido" data-id="${esc(x.id)}">${OK}</button></div>`}</div>`).join("")}` : ""}
      <div class="cm-sub">${admin() ? "Enviados (todo el equipo)" : "Enviados por ti"}</div>
      ${env.length ? env.map(itemEnviado).join("") : `<div class="cm-vacio">Todavía no has enviado ninguna.</div>`}
      <div class="cm-pie"><span class="spacer"></span><button type="button" class="btn" data-act="modal-close">Cerrar</button></div></div>`;
    const ab = document.querySelector("#modal .cm-lista"); if (ab) ab.outerHTML = html; else modal(html);
  }
  A["cm-lista"] = () => { const p = document.getElementById("mnupop"); if (p) p.hidden = true; pintarLista(); };
  A["cm-retirar"] = async el => {
    const x = C[el.dataset.id]; if (!x) return;
    if (!(await borrar("comunicados/" + x.id))) return; delete C[x.id];
    if (document.querySelector("#modal .cm-lista")) pintarLista(); render();
    toastUndo("Retirado", async () => { C[x.id] = x; await guardar("comunicados/" + x.id, x); if (document.querySelector("#modal .cm-lista")) pintarLista(); render(); });
  };

  /* ---------- menú de cuenta ---------- */
  function menu() {
    const pop = document.getElementById("mnupop"); if (!pop || pop.querySelector('[data-act="cm-lista"]')) return;
    const ref = pop.querySelector('[data-act="fo-app-new"]') || pop.querySelector('[data-v="guia"]'); if (!ref) return;
    const b = document.createElement("button"); b.type = "button"; b.className = ref.className; b.dataset.act = "cm-lista"; b.setAttribute("role", ref.getAttribute("role") || "menuitem");
    b.innerHTML = `${IC.replace('width="14" height="14"', 'width="18" height="18"').replace("<svg", '<svg class="bki"')}Notas y comunicados`; ref.after(b);
  }

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { tarjetaEquipo(); menu(); programarSalto(); } catch (e) { console.error(e); } return r; }; })(render);
  window.DMcom = { fichaHtml, sesItems, C, L, deFicha: c => deCliente(c).filter(x => x.donde !== "ses") };
})();
