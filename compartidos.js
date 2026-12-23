/* compartidos.js — clientes compartidos entre entrenadores (tras cubrir.js, antes de arrastre.js).
   1. Quién entrena cada sesión. Hoy (y el botón «Registrar») solo enseñan a cada entrenador las sesiones de un cliente
      compartido que entrena él. Orden para decidirlo (`quienEntrena`):
        sesión `entrena` (elegido a mano) > si está hecha, quien la registró > regla del cliente `diasEntrena` = {"1".."5": nombre}
        > quien la creó (si es del grupo) > titular.
      La ficha sigue enseñando todas las sesiones a los dos, para seguir la progresión.
      Ficha › Contexto: «Quién entrena cada día» (L–V). Diseñar: fila `.qe-row` «Lo entrena …» con «Cambiar» (hoja `qe-open`).
   2. Chat del cliente entre los entrenadores que lo comparten. Colección `chatcli` = {id, cid, autor, txt, creado, fecha};
      lo leído en `chatleido` (id = cid__nombre) = {cid, quien, hasta}. Hoja `cc-open` con dos apartados (`cc-v`): Mensajes y
      Sesiones (quién, qué y cómo fue). Se llega desde: botón `.cc-band` en la cabecera de la ficha, lista `.cc-todos` en Comunidad,
      «⋯» de Registrar (y una línea arriba si hay algo sin leer), `.qe-row` de Diseñar y tarjeta `.cc-hero` en Hoy y Fases. Quitarlo de index.html lo revierte. */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined") return;
  const nrm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
  const same = (a, b) => !!a && !!b && nrm(a) === nrm(b);
  const yo = () => (window.dmYo ? dmYo() : "") || "";
  const comp = c => (c && Array.isArray(c.compartidoCon) ? c.compartidoCon : []).filter(Boolean);
  const grupo = c => { const out = []; [c && c.entrenador, ...comp(c)].forEach(n => { if (n && !out.some(x => same(x, n))) out.push(n); }); return out; };
  const compartido = c => !!c && comp(c).length > 0;
  const enGrupo = (c, n) => grupo(c).some(x => same(x, n));
  const nom1 = c => String((c && c.nombre) || "").trim().split(/\s+/)[0] || "el cliente";
  const DIAS = [["1", "L", "lunes"], ["2", "M", "martes"], ["3", "X", "miércoles"], ["4", "J", "jueves"], ["5", "V", "viernes"]];
  const dsem = f => String(new Date(f + "T12:00:00").getDay());
  const DIA_N = { 0: "domingos", 1: "lunes", 2: "martes", 3: "miércoles", 4: "jueves", 5: "viernes", 6: "sábados" };
  S.cc = S.cc || null; S.qe = S.qe || null;

  /* ---------- 1. quién entrena ---------- */
  function quienEntrena(s) {
    const c = s && S.clients && S.clients[s.clientId]; if (!c) return { n: "", por: "" };
    if (s.entrena) return { n: s.entrena, por: "elegido" };
    if (s.estado === "hecha" && s.registradaPor) return { n: s.registradaPor, por: "registro" };
    const r = (c.diasEntrena || {})[dsem(s.fecha)]; if (r && enGrupo(c, r)) return { n: r, por: "dia" };
    if (s.creadaPor && enGrupo(c, s.creadaPor)) return { n: s.creadaPor, por: "creo" };
    return { n: c.entrenador || "", por: "titular" };
  }
  /* sesión visible en Hoy para quien se está mirando */
  function visible(s, quien) {
    if (!quien) return true; const c = S.clients && S.clients[s.clientId];
    // sustitución repartida por días: a cada uno, solo las sesiones de los días que cubre
    const rv = c && (c.relevo || c.sustitucion), D = (rv && rv.dias || []).filter(d => d && d.q);
    if (D.length && !(c.relevo && enGrupo(c, quien)) && window.dmCubre && (dmCubre(c, quien) || same(c.entrenador, quien))) {
      if (s.estado === "hecha" && s.registradaPor) return same(s.registradaPor, quien);
      const d = D.find(x => x.f === s.fecha), q = d ? d.q : c.relevo ? rv.sustituto : c.entrenador;
      return q ? same(q, quien) : same(s.creadaPor, quien);
    }
    if (!compartido(c) || !enGrupo(c, quien)) return true; // no compartido, o lo ve por otro motivo (sustitución…): como antes
    if (s.duo) return true; // los DUO van por su cuenta
    return same(quienEntrena(s).n, quien);
  }
  function filtrado(fn) {
    return function (...a) {
      const full = S.sessions; const quien = window.dmVer ? dmVer() : yo(); if (!full || !quien) return fn.apply(this, a);
      const f = {}; for (const k in full) if (visible(full[k], quien)) f[k] = full[k];
      S.sessions = f; try { return fn.apply(this, a); } finally { S.sessions = full; }
    };
  }
  if (typeof viewHoy === "function") viewHoy = filtrado(viewHoy);
  if (typeof nextSes === "function") nextSes = filtrado(nextSes);

  /* ---------- 2. chat: datos ---------- */
  const M = {}, L = {}; let db = null;
  const leidoId = (cid, n) => cid + "__" + nrm(n).replace(/[^a-z0-9]+/g, "-");
  window.claude && window.claude.use && window.claude.use("db").then(d => {
    db = d;
    db.collection("chatcli").onSnapshot(s => { for (const k in M) delete M[k]; s.forEach(x => { M[x.id] = x.data(); }); refrescar(); }, () => {});
    db.collection("chatleido").onSnapshot(s => { for (const k in L) delete L[k]; s.forEach(x => { L[x.id] = x.data(); }); refrescar(); }, () => {});
  }).catch(() => {});
  async function guardar(path, data) { try { await db.doc(path).set(data); return true; } catch (e) { toast("No se ha podido guardar. Revisa la conexión."); return false; } }
  async function borrar(path) { try { await db.doc(path).delete(); return true; } catch (e) { toast("No se ha podido borrar."); return false; } }
  let pend = 0; function refrescar() { clearTimeout(pend); pend = setTimeout(() => { if (S.cc && document.querySelector("#modal .cc-hoja")) pintarHilo(); render(); }, 60); }

  const msgs = cid => Object.values(M).filter(x => x.cid === cid).sort((a, b) => String(a.creado || "").localeCompare(String(b.creado || "")));
  const hasta = cid => (L[leidoId(cid, yo())] || {}).hasta || "";
  const nuevos = cid => { const h = hasta(cid); return msgs(cid).filter(x => !same(x.autor, yo()) && String(x.creado || "") > h); };
  function sinLeer() { // clientes compartidos conmigo con mensajes nuevos
    if (!yo()) return [];
    return Object.values(S.clients || {}).filter(c => compartido(c) && enGrupo(c, yo()) && c.activo !== false).map(c => ({ c, L: nuevos(c.id) })).filter(x => x.L.length)
      .sort((a, b) => String(b.L[b.L.length - 1].creado).localeCompare(String(a.L[a.L.length - 1].creado)));
  }
  async function marcarLeido(cid) {
    const L2 = msgs(cid); const ult = L2.length ? L2[L2.length - 1].creado : new Date().toISOString();
    if (hasta(cid) >= ult) return; const k = leidoId(cid, yo()); const d = { cid, quien: yo(), hasta: ult }; L[k] = d; await guardar("chatleido/" + k, d);
  }

  /* ---------- estilos ---------- */
  const IC_CH = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>`;
  const IC_PE = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/></svg>`;
  const st = document.createElement("style"); st.id = "cc-css";
  st.textContent = `
  .qe-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px;padding:8px 8px 8px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}
  .qe-row .qe-t{display:flex;align-items:center;gap:8px;flex:1 1 180px;min-width:0;font-size:15px;color:var(--ink)}
  .qe-row .qe-t svg{flex:none;color:var(--accent)}
  .qe-row .qe-t small{display:block;font-size:13px;color:var(--muted)}
  .qe-row .btn{min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:6px}
  @media (max-width:560px){ .qe-row .qe-t{flex-basis:100%} .qe-row .btn{flex:1} }
  .cc-b{display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:var(--bad,#C2412D);color:#fff;font-size:12px;font-weight:800;line-height:1}
  .qe-dias{display:grid;gap:6px}
  .qe-g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
  .qe-d{display:flex;flex-direction:column;gap:4px;margin:0;font-size:13px;font-weight:700;color:var(--muted);min-width:0}
  .qe-d select{width:100%;min-width:0;min-height:44px;font-size:15px;padding:4px 6px;text-overflow:ellipsis}
  @media (max-width:560px){ .qe-g{grid-template-columns:1fr} .qe-d{flex-direction:row;align-items:center;gap:10px} .qe-d > span{width:80px;flex:none} }
  .qe-op{display:grid;gap:8px;margin:12px 0}
  .qe-op button{font:inherit;display:flex;align-items:center;gap:10px;min-height:52px;padding:8px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);text-align:left;cursor:pointer}
  .qe-op button[aria-pressed="true"]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--surface))}
  .qe-op button small{display:block;font-size:13px;color:var(--muted)}
  .cx-r.cx-ch .cx-lnk{display:inline-flex;align-items:center;gap:6px}
  .cc-hero{display:flex;flex-direction:column;gap:6px;margin:12px 0 0;padding:12px 14px;border-radius:14px;border:1px solid color-mix(in srgb,var(--accent) 35%,var(--line));border-left:5px solid var(--accent);background:color-mix(in srgb,var(--accent) 6%,var(--surface))}
  .cc-hero h2{display:flex;align-items:center;gap:8px;margin:0;font-size:17px}
  .cc-hero button.cc-it{font:inherit;display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);text-align:left;cursor:pointer}
  .cc-hero .cc-it span.t{flex:1;min-width:0;display:flex;flex-direction:column}
  .cc-hero .cc-it span.t small{color:var(--muted);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .cc-hoja h2{margin:0 0 2px}
  .cc-tl{display:flex;flex-direction:column;gap:8px;height:min(56vh,520px);height:min(56dvh,520px);box-sizing:border-box;overflow:auto;margin:10px 0;padding:10px;border-radius:12px;background:var(--surface-2,color-mix(in srgb,var(--ink) 4%,var(--surface)));overscroll-behavior:contain}
  .cc-dia{align-self:center;font-size:13px;font-weight:700;color:var(--muted);padding:2px 10px;border-radius:10px;background:var(--surface);margin-top:4px}
  .cc-tl > *{flex:none}
  .cc-cab{display:flex;align-items:flex-start;gap:10px} .cc-cab > div{flex:1;min-width:0} .cc-cab h2{overflow-wrap:anywhere} .cc-cab p{margin:0;font-size:15px;color:var(--muted)}
  .cc-cx{flex:none;width:44px;height:44px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:17px;cursor:pointer}
  .cc-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:3px;margin:12px 0 0;border:1px solid var(--line);border-radius:12px;background:var(--surface-2)}
  .cc-tabs button{min-height:44px;border:0;border-radius:9px;background:transparent;color:var(--muted);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  .cc-tabs button[aria-pressed="true"]{background:var(--surface);color:var(--accent);box-shadow:0 0 0 1px var(--line)}
  .cc-au{display:block;font-size:13px;color:var(--accent);margin:0 0 2px}
  .cc-m.sg{margin-top:-4px}
  .cc-in[hidden]{display:none}
  .cc-m{max-width:85%;align-self:flex-start;padding:8px 12px;border-radius:14px 14px 14px 4px;background:var(--surface);border:1px solid var(--line);color:var(--ink)}
  .cc-m.yo{align-self:flex-end;border-radius:14px 14px 4px 14px;background:var(--accent);border-color:var(--accent);color:#fff}
  .cc-m p{margin:0;font-size:15px;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere}
  .cc-m small{display:flex;gap:8px;align-items:center;margin-top:2px;font-size:12px;opacity:.85}
  .cc-m .cc-x{font:inherit;font-size:12px;background:transparent;border:0;color:inherit;text-decoration:underline;cursor:pointer;padding:0 2px;min-height:24px}
  .cc-ses{font:inherit;display:flex;flex-direction:column;align-items:stretch;gap:4px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);text-align:left;cursor:pointer;min-height:44px}
  .cc-s1{display:flex;align-items:center;gap:8px} .cc-s1 b{flex:1;min-width:0;font-size:15px} .cc-s1 .pill{flex:none}
  .cc-s2{font-size:15px;line-height:1.35;overflow-wrap:anywhere} .cc-s3{font-size:13px;line-height:1.4;color:var(--muted);overflow-wrap:anywhere}
  .cc-band{font:inherit;grid-column:1/-1;display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;min-height:56px;margin:6px 0 0;padding:8px 12px;border:1.5px solid color-mix(in srgb,var(--accent) 40%,var(--line));border-radius:12px;background:color-mix(in srgb,var(--accent) 7%,var(--surface));color:var(--ink);text-align:left;cursor:pointer}
  .cc-band .i{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:var(--vis-acc-fill,var(--accent));color:var(--vis-acc-fill-ink,#fff)}
  .cc-band .t{flex:1;min-width:0;display:flex;flex-direction:column} .cc-band b{font-size:15px} .cc-band small{font-size:13px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .cc-band .go{color:var(--muted);font-size:20px}
  .cc-todos{margin:0 0 14px;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--surface);display:grid;grid-template-columns:minmax(0,1fr);gap:8px}
  .cc-todos h2{display:flex;align-items:center;gap:8px;margin:0;font-size:17px}
  .cc-todos .cc-band{margin:0;border-width:1px;border-color:var(--line);background:var(--surface)} .cc-todos .cc-band.nv{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 7%,var(--surface))}
  .cc-vacio{margin:6px 0;color:var(--muted);font-size:15px;text-align:center}
  .cc-in{display:flex;gap:8px;align-items:flex-end}
  .cc-in textarea{flex:1;min-width:0;font:inherit;font-size:16px;line-height:1.4;padding:10px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);resize:none;min-height:48px;max-height:140px;box-sizing:border-box}
  .cc-in textarea:focus{outline:none;border-color:var(--accent)}
  .cc-in .btn{min-height:48px;flex:none}`;
  document.head.appendChild(st);

  /* ---------- Ficha › Contexto: quién entrena cada día ---------- */
  function diasHtml(c) {
    const G = grupo(c); const R = c.diasEntrena || {};
    return `<div class="qe-dias"><span class="cmp-lab" id="qe-lab">Quién entrena cada día</span><div class="qe-g" role="group" aria-labelledby="qe-lab">${DIAS.map(([k, l, nm]) =>
      `<label class="qe-d"><span>${esc(nm.charAt(0).toUpperCase() + nm.slice(1))}</span><select data-qe-dia="${k}" aria-label="Quién entrena a ${esc(nom1(c))} los ${nm}"><option value="">Cualquiera</option>${G.map(n => `<option ${same(R[k], n) ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>`).join("")}</div>
      <small>Cada sesión sale en Hoy solo a quien la entrena. Si un día está en «Cualquiera», sale a quien creó la sesión. La ficha y sus sesiones las veis los dos.</small></div>`;
  }
  if (typeof contextoBody === "function") contextoBody = (function (prev) {
    return function (c) {
      const h = prev(c); if (!c || c.tipo === "sustitucion" || !compartido(c)) return h;
      const T = document.createElement("template"); T.innerHTML = h; const f = T.content.querySelector(".cmp-f");
      if (!f) return h; f.insertAdjacentHTML("beforeend", diasHtml(c)); return T.innerHTML;
    };
  })(contextoBody);
  document.addEventListener("change", ev => {
    const t = ev.target; if (!t || !t.dataset || !t.dataset.qeDia) return;
    const d = S.draft && S.draft.scope === "client" && S.draft.data; if (!d) return;
    const R = { ...(d.diasEntrena || {}) }; const k = t.dataset.qeDia; const nm = DIAS.find(x => x[0] === k)[2];
    if (t.value) R[k] = t.value; else delete R[k]; d.diasEntrena = R; queueSave();
    toast(t.value ? `Los ${nm}, ${nom1(d)} sale en Hoy solo a ${t.value}` : `Los ${nm}: a quien cree la sesión`);
  });

  /* ---------- Diseñar / Registrar: «Lo entrena …» ---------- */
  function porTxt(q, s) {
    return q.por === "elegido" ? "elegido para este día" : q.por === "registro" ? "la registró" : q.por === "dia" ? `entrena los ${DIA_N[+dsem(s.fecha)]}` : q.por === "creo" ? "creó la sesión" : "entrenador titular";
  }
  function filaSesion() {
    const m = document.getElementById("main"); if (!m) return;
    const old = m.querySelector(":scope > .qe-row");
    const s = S.view === "sesion" && S.draft && S.draft.scope === "session" && S.draft.data; const c = s && S.clients[s.clientId];
    if (!s || !compartido(c) || S.mode !== "disenar") { if (old) old.remove(); return; }
    const q = quienEntrena(s); const n = nuevos(c.id).length; const hecha = s.estado === "hecha";
    const html = `<span class="qe-t">${IC_PE}<span>${hecha ? "La entrenó" : "Lo entrena"} <b>${esc(q.n || "—")}</b><small>${esc(porTxt(q, s))} · solo sale en su Hoy</small></span></span>
      ${hecha ? "" : `<button type="button" class="btn sm" data-act="qe-open">Cambiar</button>`}
      <button type="button" class="btn sm" data-act="cc-open" data-cid="${esc(c.id)}">${IC_CH}Chat${n ? ` <span class="cc-b">${n}</span>` : ""}</button>`;
    if (old && old.dataset.h === html) return;
    const row = old || document.createElement("div"); row.className = "qe-row"; row.innerHTML = html; row.dataset.h = html;
    if (!old) { const cmp = m.querySelector(":scope > .cmp-box"); const head = m.querySelector(":scope > .head");
      if (cmp) cmp.before(row); else if (head) head.after(row); else m.prepend(row); }
  }
  A["qe-open"] = () => {
    const s = S.draft && S.draft.data; const c = s && S.clients[s.clientId]; if (!c) return;
    const q = quienEntrena(s); const auto = quienEntrena({ ...s, entrena: "" });
    modal(`<div class="qe-hoja"><h2>¿Quién entrena a ${esc(nom1(c))} este día?</h2><p class="small muted" style="margin:0">${esc(fmtLong(s.fecha))}. La sesión solo sale en Hoy a quien la entrena; los dos la seguís viendo en su ficha.</p>
      <div class="qe-op">${grupo(c).map(n => `<button type="button" data-act="qe-set" data-v="${esc(n)}" aria-pressed="${!!s.entrena && same(s.entrena, n)}">${IC_PE}<span><b>${esc(n)}</b>${same(n, c.entrenador) ? "<small>Titular</small>" : ""}</span></button>`).join("")}
      <button type="button" data-act="qe-set" data-v="" aria-pressed="${!s.entrena}"><span aria-hidden="true">↺</span><span><b>Automático</b><small>Ahora sería ${esc(auto.n || "—")} (${esc(porTxt(auto, s))})</small></span></button></div>
      <div class="row"><span class="spacer"></span><button type="button" class="btn" data-act="modal-close">Cerrar</button></div></div>`);
    void q;
  };
  A["qe-set"] = el => {
    const s = S.draft && S.draft.data; if (!s) return; const v = el.dataset.v || "";
    if (v) s.entrena = v; else delete s.entrena; queueSave(); closeModal(); render();
    toast(`Este día lo entrena ${quienEntrena(s).n}`);
  };

  /* ---------- chat: hoja ---------- */
  const hora = iso => { try { return new Date(iso).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } };
  const diaDe = iso => String(iso || "").slice(0, 10);
  /* dos apartados separados: «Mensajes» (solo la conversación) y «Sesiones» (quién la hizo y cómo fue) */
  function hiloHtml(c) {
    const t = today(); const E = msgs(c.id);
    if (!E.length) return `<p class="cc-vacio">Aún no hay mensajes. Escribid aquí objetivos, cambios o lo que el otro deba saber de ${esc(nom1(c))}.</p>`;
    let h = "", ult = "", aut = "";
    for (const x of E) {
      const d = diaDe(x.creado); if (d !== ult) { ult = d; aut = ""; h += `<span class="cc-dia">${d === t ? "Hoy" : d === addDays(t, -1) ? "Ayer" : esc(fmtLong(d))}</span>`; }
      const mio = same(x.autor, yo()); const sigue = same(aut, x.autor); aut = x.autor;
      h += `<div class="cc-m ${mio ? "yo" : ""}${sigue ? " sg" : ""}">${mio || sigue ? "" : `<b class="cc-au">${esc(x.autor)}</b>`}<p>${esc(x.txt)}</p><small><span>${esc(hora(x.creado))}</span>${mio ? `<button type="button" class="cc-x" data-act="cc-borrar" data-id="${esc(x.id)}">Borrar</button>` : ""}</small></div>`;
    }
    return h;
  }
  function sesHtml(c) {
    const t = today(); const L = Object.values(S.sessions || {}).filter(s => s.clientId === c.id && s.estado !== "cancelada" && s.fecha >= addDays(t, -45) && s.fecha <= addDays(t, 14)).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
    if (!L.length) return `<p class="cc-vacio">No hay sesiones recientes.</p>`;
    return L.map(s => { const q = quienEntrena(s); const r = s.registro || {}; const hecha = s.estado === "hecha";
      const est = hecha ? "Hecha" : s.fecha < t ? "Sin registrar" : "Planificada"; const rpe = hecha && r.rpe != null && r.rpe !== "" ? ` · RPE ${esc(r.rpe)}` : "";
      return `<button type="button" class="cc-ses" data-act="cc-ses" data-id="${esc(s.id)}"><span class="cc-s1"><b>${s.fecha === t ? "Hoy" : esc(fmtLong(s.fecha))} · ${esc(q.n || "—")}</b><span class="pill ${esc(s.estado)}">${est}</span></span><span class="cc-s2">${esc(sesTitle(s))}${rpe}</span>${hecha && r.notaProxima ? `<span class="cc-s3">Para la próxima: ${esc(r.notaProxima)}</span>` : ""}</button>`; }).join("");
  }
  function pintarHilo() {
    const tl = document.getElementById("cc-tl"); const c = S.cc && S.clients[S.cc.cid]; if (!tl || !c) return;
    const abajo = tl.scrollHeight - tl.scrollTop - tl.clientHeight < 40; const enS = S.cc.v === "ses"; const h = enS ? sesHtml(c) : hiloHtml(c);
    if (tl.dataset.h !== h) { tl.innerHTML = h; tl.dataset.h = h; if (enS) tl.scrollTop = 0; else if (abajo) tl.scrollTop = tl.scrollHeight; }
    if (!enS) marcarLeido(c.id);
  }
  A["cc-open"] = el => {
    const cid = (el && el.dataset && el.dataset.cid) || (S.draft && S.draft.data && (S.draft.scope === "client" ? S.draft.data.id : S.draft.data.clientId)); const c = S.clients[cid]; if (!c) return;
    S.cc = { cid, v: "msg" }; const otros = grupo(c).filter(n => !same(n, yo()));
    modal(`<div class="cc-hoja"><div class="cc-cab"><div><h2>${esc(c.nombre || "")}</h2><p>${otros.length ? `Chat con ${esc(otros.join(" y "))}` : "Chat"}</p></div><button type="button" class="cc-cx" data-act="cc-cerrar" aria-label="Cerrar el chat">✕</button></div>
      <div class="cc-tabs" role="group" aria-label="Qué ver"><button type="button" data-act="cc-v" data-v="msg" aria-pressed="true">Mensajes</button><button type="button" data-act="cc-v" data-v="ses" aria-pressed="false">Sesiones</button></div>
      <div class="cc-tl" id="cc-tl" role="log" aria-label="Mensajes"></div>
      <div class="cc-in"><textarea id="cc-txt" rows="1" placeholder="Escribe ${otros.length ? "a " + esc(otros.join(" y ")) : "un mensaje"}…" aria-label="Mensaje"></textarea><button type="button" class="btn primary" data-act="cc-send">Enviar</button></div></div>`);
    pintarHilo(); const tl = document.getElementById("cc-tl"); if (tl) tl.scrollTop = tl.scrollHeight;
    const ta = document.getElementById("cc-txt"); if (ta) ta.addEventListener("input", () => { ta.style.height = "auto"; ta.style.height = Math.min(140, ta.scrollHeight) + "px"; });
  };
  A["cc-v"] = el => { if (!S.cc) return; S.cc.v = el.dataset.v; document.querySelectorAll(".cc-tabs button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === S.cc.v)));
    const i = document.querySelector(".cc-in"); if (i) i.hidden = S.cc.v === "ses"; pintarHilo(); const tl = document.getElementById("cc-tl"); if (tl) tl.scrollTop = S.cc.v === "ses" ? 0 : tl.scrollHeight; };
  A["cc-cerrar"] = () => { S.cc = null; closeModal(); render(); };
  A["cc-send"] = async () => {
    const ta = document.getElementById("cc-txt"); const txt = ta ? ta.value.trim() : ""; if (!txt || !S.cc) return;
    const id = "cc_" + rid(); const d = { id, cid: S.cc.cid, autor: yo(), txt, creado: new Date().toISOString(), fecha: today() };
    M[id] = d; ta.value = ""; ta.style.height = ""; pintarHilo(); const tl = document.getElementById("cc-tl"); if (tl) tl.scrollTop = tl.scrollHeight;
    if (!(await guardar("chatcli/" + id, d))) { delete M[id]; pintarHilo(); if (ta) ta.value = txt; }
  };
  A["cc-borrar"] = el => {
    const id = el.dataset.id; const x = M[id]; if (!x || !same(x.autor, yo())) return;
    delete M[id]; pintarHilo(); borrar("chatcli/" + id);
    toastUndo("Mensaje borrado", async () => { M[id] = x; pintarHilo(); await guardar("chatcli/" + id, x); });
  };
  A["cc-ses"] = el => { const s = S.sessions[el.dataset.id]; S.cc = null; closeModal(); if (!s) return;
    go("sesion", { id: s.id, mode: s.estado === "hecha" ? "registrar" : "disenar" }); window.scrollTo(0, 0); };
  document.addEventListener("keydown", ev => { if (ev.key === "Enter" && (ev.metaKey || ev.ctrlKey) && ev.target && ev.target.id === "cc-txt") { ev.preventDefault(); A["cc-send"](); } });

  /* ---------- chat: ficha, Hoy y Fases ---------- */
  /* botón grande del chat: en la cabecera de la ficha (todas las pestañas) y en la lista de Comunidad */
  function banda(c, titulo) {
    const n = nuevos(c.id).length; const T = msgs(c.id); const u = T[T.length - 1];
    return `<button type="button" class="cc-band${n ? " nv" : ""}" data-act="cc-open" data-cid="${esc(c.id)}"><span class="i">${IC_CH}</span><span class="t"><b>${esc(titulo)}</b><small>${u ? `${same(u.autor, yo()) ? "Tú" : esc(u.autor)}: ${esc(u.txt)}` : "Sin mensajes. Toca para escribir"}</small></span>${n ? `<span class="cc-b" aria-label="${n} sin leer">${n}</span>` : `<span class="go" aria-hidden="true">›</span>`}</button>`;
  }
  const conQuien = c => grupo(c).filter(x => !same(x, yo())).join(" y ") || "el equipo";
  function filaFicha() {
    if (S.view !== "cliente") return; const m = document.getElementById("main"); if (!m) return;
    const c = S.draft && S.draft.scope === "client" && S.draft.data; const head = m.querySelector(":scope > .head"); if (!head) return;
    const old = head.querySelector(":scope > .cc-band"); if (!compartido(c)) { if (old) old.remove(); return; }
    const T = document.createElement("template"); T.innerHTML = banda(c, `Chat con ${conQuien(c)}`); const nv = T.content.firstElementChild;
    if (old) { if (old.outerHTML !== nv.outerHTML) old.replaceWith(nv); return; }
    const cx = head.querySelector(":scope > .cx"); if (cx) cx.before(nv); else head.appendChild(nv);
  }
  /* Comunidad: todos los chats de mis clientes compartidos */
  function listaChats() {
    const m = document.getElementById("main"); if (!m) return; const old = m.querySelector(".cc-todos");
    const X = S.view === "comunidad" && !(S.fo && S.fo.id) && yo() ? Object.values(S.clients || {}).filter(c => compartido(c) && enGrupo(c, yo()) && c.activo !== false) : [];
    const head = m.querySelector(".fo-head"); if (!X.length || !head) { if (old) old.remove(); return; }
    const ult = c => { const T = msgs(c.id); return T.length ? String(T[T.length - 1].creado) : ""; };
    X.sort((a, b) => (nuevos(b.id).length > 0) - (nuevos(a.id).length > 0) || ult(b).localeCompare(ult(a)) || String(a.nombre).localeCompare(String(b.nombre), "es"));
    const todos = !!S.ccTodos; const V = todos ? X : X.slice(0, 4);
    const html = `<h2>${IC_CH}Chats de clientes compartidos</h2>${V.map(c => banda(c, `${c.nombre || ""} · con ${conQuien(c)}`)).join("")}${X.length > 4 ? `<button type="button" class="btn sm" data-act="cc-mas">${todos ? "Ver menos" : `Ver los ${X.length}`}</button>` : ""}`;
    if (old && old.dataset.h === html) return; const sec = old || document.createElement("section"); sec.className = "cc-todos"; sec.setAttribute("aria-label", "Chats de clientes compartidos"); sec.innerHTML = html; sec.dataset.h = html; if (!old) head.after(sec);
  }
  A["cc-mas"] = () => { S.ccTodos = !S.ccTodos; listaChats(); };
  /* Registrar: en «⋯», y si hay algo sin leer, una línea arriba */
  function enRegistrar() {
    const m = document.getElementById("main"); if (!m) return; const old = m.querySelector(":scope > .cc-band");
    const s = S.view === "sesion" && S.mode === "registrar" && S.draft && S.draft.scope === "session" && S.draft.data; const c = s && S.clients[s.clientId];
    if (!c || !compartido(c) || !enGrupo(c, yo()) || !nuevos(c.id).length) { if (old) old.remove(); return; }
    const T = document.createElement("template"); T.innerHTML = banda(c, `Chat con ${conQuien(c)}`); const nv = T.content.firstElementChild; nv.style.margin = "0 0 12px";
    if (old) { if (old.outerHTML !== nv.outerHTML) old.replaceWith(nv); return; } const st = m.querySelector(":scope > .stack"); if (st) st.before(nv);
  }
  function engancharMas() {
    if (!A["ss-mas"] || A["ss-mas"]._cc) return; const prev = A["ss-mas"];
    A["ss-mas"] = function (...a) { const r = prev.apply(this, a); const s = S.draft && S.draft.data; const c = s && S.clients[s.clientId]; const me = document.querySelector("#modal .ss-menu");
      if (me && compartido(c)) me.insertAdjacentHTML("afterbegin", `<button type="button" data-act="cc-open" data-cid="${esc(c.id)}"><span class="i">${IC_CH}</span><span>Chat con ${esc(conQuien(c))}<small>Lo que os contáis de ${esc(nom1(c))}</small></span></button>`); return r; };
    Object.assign(A["ss-mas"], prev, { _cc: true });
  }
  function tarjeta() {
    const m = document.getElementById("main"); if (!m) return; const old = m.querySelector(".cc-hero");
    const X = ["hoy", "panel"].includes(S.view) ? sinLeer() : [];
    if (!X.length) { if (old) old.remove(); return; }
    const html = `<h2>${IC_CH}Mensajes de clientes compartidos</h2>${X.map(({ c, L: l }) => { const u = l[l.length - 1];
      return `<button type="button" class="cc-it" data-act="cc-open" data-cid="${esc(c.id)}"><span class="t"><b>${esc(c.nombre || "")}</b><small>${esc(u.autor)}: ${esc(u.txt)}</small></span><span class="cc-b">${l.length}</span></button>`; }).join("")}`;
    if (old && old.dataset.h === html) return;
    const sec = old || document.createElement("section"); sec.className = "cc-hero"; sec.setAttribute("aria-label", "Mensajes de clientes compartidos"); sec.innerHTML = html; sec.dataset.h = html;
    if (!old && !(window.DMvisDash && DMvisDash.trasHoy(sec))) { const r = m.querySelector(":scope > .row") || m.querySelector("h1"); if (r) r.after(sec); else m.prepend(sec); }
  }

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { filaSesion(); filaFicha(); listaChats(); enRegistrar(); engancharMas(); tarjeta(); } catch (e) { console.error(e); } return r; }; })(render);
  window.DMcomp2 = { quienEntrena, visible, msgs, nuevos, sinLeer, M, L };
})();
