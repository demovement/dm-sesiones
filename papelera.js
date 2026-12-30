/* papelera.js — «Papelera»: lo borrado se guarda 30 días y se puede recuperar (vista `papelera`). Va antes de centro.js. Prefijo `pp-`.
   Envuelve `remove`: antes de borrar, copia el registro en la colección `papelera` (id = colección__id) = {ruta, tipo, data, cid, tit, sub, por, creado}.
   Si la copia no se puede guardar, no se borra nada. Vale para los tipos de `T`; incidencias.js llama a DMpap.guarda antes de borrar la suya.
   Recuperar vuelve a escribir el registro; un cliente vuelve con lo que se borró con él. Con «Deshacer» o al recuperar, la copia queda vacía
   (`vuelto`), y un admin la quita de verdad al abrir la app (`limpia`, una vez al día), igual que lo que pasa de 30 días.
   Los admins ven todo; cada entrenador, lo que ha borrado (solo en pantalla). «Borrar para siempre»: solo admins (supabase-schema.sql, sección 12).
   No entra en las copias de seguridad (leeTodo, supabase-shim.js). Quitarlo de index.html lo revierte: se vuelve a borrar sin copia. Pruebas: datos-privados/_pap.js. */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined" || typeof remove !== "function") return;
  const DIAS = 30, $ = s => document.querySelector(s), adm = () => typeof dmAdmin === "function" && dmAdmin(), yo = () => (window.dmYo ? dmYo() : "") || "", same = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`, ic = (n, z = 20) => window.DMicon ? DMicon(n, z) : "", nCli = id => (S.clients[id] || {}).nombre || "";
  // colección: [nombre, plural, icono, título, detalle]
  const T = {
    clients: ["Cliente", "Clientes", "user", d => d.nombre || "Cliente", d => d.entrenador ? `De ${d.entrenador}` : ""],
    sessions: ["Sesión", "Sesiones", "calendar", d => nCli(d.clientId) || "Sesión", d => `Sesión del ${fmt(d.fecha)}${d.estado === "hecha" ? ", hecha" : ""} · ${sesTitle(d)}`],
    templates: ["Plantilla", "Plantillas", "clipboard", d => d.nombre || "Plantilla", () => "Plantilla"],
    metrics: ["Marca", "Marcas", "trophy", d => nCli(d.clientId) || "Marca", d => `Marca de ${d.test || d.ejercicio || "un test"} · ${fmt(d.fecha)}`],
    valoraciones: ["Valoración", "Valoraciones", "target", d => nCli(d.clientId) || "Valoración", d => `Valoración del ${fmt(d.fecha)}`],
    incidencias: ["Incidencia", "Incidencias", "alert", d => d.cliente || "Incidencia", d => `Incidencia · ${String(d.texto || "sin descripción").slice(0, 80)}`],
    sgsesiones: ["Sesión de grupo", "Sesiones de grupo", "dumbbell", d => d.nombre || "Sesión de Smart Groups", d => d.fecha ? `Sesión de grupo del ${fmt(d.fecha)}` : "Sesión de grupo"]
  };
  const parte = r => { const i = String(r).indexOf("/"); return [r.slice(0, i), r.slice(i + 1)]; }, idDe = r => { const [c, i] = parte(r); return c + "__" + i; };
  const hechos = new Set(); let P = null, ver = "", mas = false, mal = false; // hechos = rutas guardadas desde que se abrió la app
  let atras = 0; document.addEventListener("click", e => { if (e.target.closest && e.target.closest(".toast.undo button")) atras = Date.now(); }, true);
  const ref = id => S.db.doc("papelera/" + id);

  /* ---------- guardar antes de borrar ---------- */
  async function guarda(ruta) {
    const [c] = parte(ruta), t = T[c]; if (!t || !S.db) return; await (chains[ruta] || 0); const d = await S.db.doc(ruta).get(); if (!d.exists) return; const x = clone(d.data());
    if (c === "metrics" && x.sgr) return; // las de Smart Groups se rehacen solas
    if (Date.now() - atras < 5e3 && x.creada && Date.now() - Date.parse(x.creada) < 12e4) return; // «Deshacer» algo recién creado: no es un borrado
    await dbRetry(() => ref(idDe(ruta)).set({ ruta, tipo: c, data: x, cid: c === "clients" ? parte(ruta)[1] : x.clientId || "", tit: t[3](x), sub: t[4](x), por: yo(), creado: new Date().toISOString() })); hechos.add(ruta);
  }
  remove = (prev => async function (ruta) {
    try { await guarda(ruta); } catch (e) { errLog("papelera", e); toast("No se ha podido borrar: " + dbMsg(e)); throw e; }
    return prev.call(this, ruta);
  })(remove);
  const vacia = id => ref(id).set({ vuelto: true, creado: new Date().toISOString() });
  write = (prev => function (ruta, ...a) { const p = prev.call(this, ruta, ...a); if (hechos.has(ruta)) p.then(() => { hechos.delete(ruta); return vacia(idDe(ruta)); }).catch(e => errLog("papelera", e)); return p; })(write);

  /* ---------- lista ---------- */
  const queda = x => DIAS - daysBetween(toIso(new Date(x.creado)), today()), vale = x => x && x.data && T[x.tipo] && queda(x) > 0;
  const mios = () => Object.values(P || {}).filter(x => vale(x) && (adm() || same(x.por, yo()))).sort((a, b) => b.creado.localeCompare(a.creado));
  const con = c => mios().filter(x => x.tipo !== "clients" && x.cid === c.cid && Math.abs(Date.parse(c.creado) - Date.parse(x.creado)) < 6e5); // lo que se borró con ese cliente
  const lista = () => { const L = mios(), D = new Set(L.filter(x => x.tipo === "clients").flatMap(c => con(c).map(x => x.id))); return L.filter(x => !D.has(x.id)); };
  let oyendo = false;
  function oye() { if (oyendo || !S.db) return; oyendo = true; S.db.collection("papelera").onSnapshot(s => { P = {}; s.docs.forEach(d => { P[d.id] = { ...d.data(), id: d.id }; }); if (S.view === "papelera") pinta(); }, e => { mal = true; oyendo = false; errLog("papelera", e); if (S.view === "papelera") pinta(); }); }
  const cuando = x => { const n = DIAS - queda(x); return n <= 0 ? "hoy" : n === 1 ? "ayer" : `hace ${n} días`; };
  function fila(x) {
    const C = x.tipo === "clients" ? con(x) : [], G = {}; C.forEach(y => { G[y.tipo] = (G[y.tipo] || 0) + 1; }); const tx = Object.keys(G).map(k => pl(G[k], T[k][0].toLowerCase(), T[k][1].toLowerCase())).join(", "), sin = x.tipo !== "clients" && x.cid && !S.clients[x.cid], q = queda(x);
    return `<li class="pp-i"><span class="cab-i" aria-hidden="true">${ic(T[x.tipo][2])}</span><div class="pp-t"><b>${esc(x.tit)}</b><small>${esc([x.tipo === "clients" ? "Cliente" : x.sub, tx && `con ${tx}`].filter(Boolean).join(", "))}</small><small>${esc(`Lo borró ${x.por || "alguien"} ${cuando(x)}`)} · <span${q <= 5 ? ` class="pp-p"` : ""}>${q === 1 ? "queda 1 día" : `quedan ${q} días`}</span></small>${sin ? `<small>Su cliente ya no está: recupéralo antes.</small>` : ""}</div>
      <div class="pp-b"><button type="button" class="btn" data-act="pp-si" data-id="${esc(x.id)}" aria-label="Recuperar: ${esc(x.tit)}, ${esc(x.sub)}"${sin ? " disabled" : ""}>Recuperar</button>${adm() ? `<button type="button" class="pp-x" data-act="pp-no" data-id="${esc(x.id)}" aria-label="Borrar para siempre: ${esc(x.tit)}">${ic("trash", 18)}</button>` : ""}</div></li>`;
  }
  function html() {
    const cab = `<h1>Papelera</h1><p class="pp-s">Lo que se borra se guarda ${DIAS} días. ${adm() ? "Ves lo de todo el equipo." : "Aquí ves lo que has borrado tú."}</p>`;
    if (mal && !P) return `<div class="pp">${cab}${vacio("No se ha podido cargar la papelera. Revisa la conexión.", "pp-otra", "Volver a cargar")}</div>`;
    const L = lista(), K = Object.keys(T).filter(k => L.some(x => x.tipo === k)); if (ver && !K.includes(ver)) ver = ""; const X = L.filter(x => !ver || x.tipo === ver), Y = mas ? X : X.slice(0, 30);
    return `<div class="pp">${cab}${K.length > 1 ? `<div class="cq-f" role="group" aria-label="Ver">${["", ...K].map(k => `<button type="button" data-act="pp-v" data-v="${k}" aria-pressed="${k === ver}">${k ? T[k][1] : "Todo"} ${k ? L.filter(x => x.tipo === k).length : L.length}</button>`).join("")}</div>` : ""}
      ${X.length ? `<ul class="card pp-l">${Y.map(fila).join("")}</ul>${Y.length < X.length ? `<button type="button" class="btn" data-act="pp-mas">Ver los ${X.length - Y.length} restantes</button>` : ""}` : vacio("La papelera está vacía.")}</div>`;
  }
  function pinta() {
    const m = $("#main"); if (!m) return; oye(); if (!P && !mal || cargando()) { m.innerHTML = esqueleto("Cargando la papelera…", 4, "", "<h1>Papelera</h1>"); return; }
    const h = html(), ya = m.querySelector(":scope > .pp"); if (ya && ya._h === h) return; const a = m.contains(document.activeElement) ? document.activeElement.dataset : null; m.innerHTML = h; m.firstElementChild._h = h;
    if (a) { const b = [...m.querySelectorAll("button")].find(x => x.dataset.act === a.act && x.dataset.id === a.id && x.dataset.v === a.v) || m.querySelector('[data-act="pp-si"]'); if (b) b.focus({ preventScroll: true }); }
  }
  async function devuelve(x) { const [c, id] = parte(x.ruta); DMpap.tal.add(x.ruta); try { await write(x.ruta, x.data); } finally { DMpap.tal.delete(x.ruta); } if (S[c] && typeof S[c] === "object") S[c][id] = { ...clone(x.data), id }; hechos.delete(x.ruta); await vacia(x.id); }
  A["pp-si"] = async el => {
    const x = P[el.dataset.id]; if (!x) return; const L = [x, ...(x.tipo === "clients" ? con(x) : [])], libre = ocupa(el, "Recuperando…"); let n = 0;
    try { for (const y of L) { await devuelve(y); n++; } toast(L.length > 1 ? `${x.tit} vuelve con ${pl(L.length - 1, "registro más", "registros más")}` : `${T[x.tipo][0]} de vuelta: ${x.tit}`); }
    catch (e) { libre(); toast(n ? `No se ha podido recuperar todo: faltan ${L.length - n}. Vuelve a pulsar «Recuperar».` : "No se ha podido recuperar. Revisa la conexión."); } render();
  };
  A["pp-no"] = el => { if (!adm()) return; const x = P[el.dataset.id]; if (!x) return; const L = [x, ...(x.tipo === "clients" ? con(x) : [])];
    confirmBox(`¿Borrar para siempre ${L.length > 1 ? `a ${x.tit} y ${pl(L.length - 1, "registro suyo", "registros suyos")}` : `«${x.tit}»`}?`, "Borrar para siempre", async () => { try { for (const y of L) await ref(y.id).delete(); toast("Borrado para siempre"); } catch (e) { toast("No se ha podido borrar. Revisa la conexión."); } render(); }); };
  A["pp-v"] = el => { ver = el.dataset.v; mas = false; pinta(); }; A["pp-mas"] = () => { mas = true; pinta(); }; A["pp-otra"] = () => { mal = false; oye(); pinta(); };

  /* ---------- limpieza: no hay servidor, la hace la app de un admin una vez al día ---------- */
  const LS = "dm-papelera"; async function limpia() {
    if (!adm() || !S.db) return 0; const s = await S.db.collection("papelera").get(), V = s.docs.map(d => ({ ...d.data(), id: d.id })).filter(x => x.vuelto || !x.creado || queda(x) <= 0);
    for (const x of V) await ref(x.id).delete(); try { localStorage.setItem(LS, today()); } catch (e) {} return V.length;
  }
  setTimeout(() => { let u = ""; try { u = localStorage.getItem(LS); } catch (e) {} if (u !== today()) limpia().catch(e => errLog("papelera", e)); }, 25000);

  function menu() { const pop = $("#mnupop"); if (!pop || pop.querySelector('[data-v="papelera"]')) return; const g = pop.querySelector('.bkm-g[data-g="ayuda"]'); if (g) g.insertAdjacentHTML("beforebegin", `<button data-act="nav" data-v="papelera">${ic("trash", 18)}Papelera</button>`); }
  render = (prev => function (...a) { menu(); const r = prev.apply(this, a); try { if (S.view === "papelera" && S.db && !S.err && !S.noDb) pinta(); } catch (e) { console.error(e); errLog("papelera", e); } return r; })(render);
  window.DMpap = { guarda, limpia, vuelta: r => { if (hechos.delete(r)) vacia(idDe(r)).catch(() => {}); }, DIAS, tal: new Set() }; // tal = rutas que vuelven tal como estaban (supabase-shim.js no les pone autor)

  const st = document.createElement("style"); st.id = "pp-css"; st.textContent = `
  .pp h1{margin:0}.pp-s{margin:4px 0 16px;font-size:15px;color:var(--muted)}
  .pp-l{list-style:none;margin:0 0 16px;padding:0 16px}.pp-i{display:flex;align-items:center;gap:12px;padding:12px 0}.pp-i + .pp-i{border-top:1px solid var(--line)}
  .pp-t{flex:1;min-width:0;overflow-wrap:anywhere}.pp-t b{display:block;font-size:15px;font-weight:650}.pp-t small{display:block;margin-top:4px;font-size:13px;line-height:1.4;color:var(--muted)}.pp-p{color:var(--warn);font-weight:650}
  .pp-b{flex:none;display:flex;align-items:center;gap:4px}.pp-b .btn{min-height:44px}.pp-x{width:44px;height:44px;display:grid;place-items:center;border:0;border-radius:8px;background:none;color:var(--muted);cursor:pointer}.pp-x:hover{color:var(--bad);background:var(--surface-2)}
  @media (max-width:560px){.pp-i{flex-wrap:wrap}.pp-t{flex:1 1 calc(100% - 56px)}.pp-b{width:100%;padding-left:48px}.pp-b .btn{flex:1}}`;
  document.head.appendChild(st);
})();
