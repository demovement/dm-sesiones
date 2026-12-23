/* DE MOVEMENT book · equipo
   Se carga después del código principal de la app y añade:
   - Clientes por entrenador: cada uno ve los suyos (y los compartidos con él: `compartidoCon`) por defecto y puede abrir el dashboard de un compañero.
   - Pestaña «Histórico»: sesiones hechas agrupadas por entrenador, con quién la dio si fue un sustituto.
   - Sustituciones por entrenador: mis vacaciones (clientes que dejo) y a quién sustituyo yo. */
(function () {
  "use strict";
  const TODOS = "__todos";
  const nrm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
  const same = (a, b) => nrm(a) === nrm(b);
  const yo = () => window.dmYo ? window.dmYo() : "";
  const LS = "dmbook.ver";
  const BK = { ver: (() => { try { return localStorage.getItem(LS) || ""; } catch (e) { return ""; } })(), hist: { per: "30", ent: TODOS, q: "" } };

  /* ---------- estilos ---------- */
  const st = document.createElement("style");
  st.textContent = `
  .bkver{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:var(--muted)}
  .bkver select{width:auto;min-height:34px;padding:4px 28px 4px 10px;font-weight:700;color:var(--ink)}
  .bkbanner{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0 0;padding:8px 12px;border-radius:10px;background:var(--accent-soft);border-left:4px solid var(--accent);font-size:13.5px}
  .bkown{font-size:11.5px;font-weight:700;color:var(--muted)}
  .bkown.sub{color:var(--accent)}
  .bkgrp{margin-top:14px}
  .bkgh{display:flex;align-items:baseline;gap:8px;margin-bottom:6px}
  .bkgh h2{font-size:17px}
  .bkrow{display:grid;grid-template-columns:96px minmax(0,1fr) auto;gap:10px;align-items:center;width:100%;text-align:left;padding:9px 6px;border:0;border-bottom:1px solid var(--line);background:transparent}
  .bkrow:hover{background:var(--surface-2)}
  .bkrow .d{font-weight:700;font-size:13px}
  .bkrow .t{font-size:13.5px;min-width:0}.bkrow .t b{font-size:14px}
  .bkrow .t small{display:block;color:var(--muted);font-size:12px}
  .bkrow .by{font-size:11.5px;font-weight:700;color:var(--accent);background:var(--accent-soft);border-radius:6px;padding:1px 7px;white-space:nowrap}
  .bkfil{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px}
  .bkfil select,.bkfil input{width:auto;min-height:36px}
  .bkfil input{min-width:200px}
  .bksec{margin-top:16px}
  @media (max-width:520px){.bkrow{grid-template-columns:70px minmax(0,1fr)}.bkrow .r{grid-column:2}}`;
  document.head.appendChild(st);

  /* ---------- entrenadores ---------- */
  function entrenadores() {
    const out = []; const add = n => { const t = String(n || "").trim(); if (t && !out.some(x => same(x, t))) out.push(t); };
    (window.DM && DM.team || []).forEach(p => add(p.nombre));
    Object.values(S.clients || {}).forEach(c => add(c.entrenador));
    return out.sort((a, b) => a.localeCompare(b, "es"));
  }
  function syncEntrenadores() { const L = entrenadores(); if (L.length) ENTRENADORES.splice(0, ENTRENADORES.length, ...L); }
  window.addEventListener("dm-team", () => { syncEntrenadores(); scheduleRender(); });

  /* ---------- quién ve qué ---------- */
  const ver = () => BK.ver || yo() || TODOS;
  const titular = c => (c && c.entrenador) || "";
  // un cliente es «de» X si X es su entrenador, o si X lo está sustituyendo
  // ¿cubre `quien` a este cliente, entero o solo algún día? (días sueltos: campo `dias` = [{f, q}] de cubrir.js)
  const cubre = (c, quien) => !!(c.relevo && same(c.relevo.sustituto, quien)) || ((c.relevo || c.sustitucion || {}).dias || []).some(d => d && same(d.q, quien));
  window.dmCubre = cubre;
  function esDe(c, quien) {
    if (quien === TODOS) return true;
    if (cubre(c, quien)) return true;
    if (c.tipo === "sustitucion" && !titular(c) && (c.sustitucion || {}).pendiente) return false; // libre para el equipo: solo en Sustituciones
    if (!titular(c)) return true; // sin entrenador asignado: visible para todos hasta que alguien lo asigne
    return same(titular(c), quien) || (c.compartidoCon || []).some(n => same(n, quien));
  }
  function conClientes(pred, fn) {
    return function (...a) {
      const full = S.clients; if (!full) return fn.apply(this, a);
      const f = {}; for (const k in full) if (pred(full[k])) f[k] = full[k];
      S.clients = f; try { return fn.apply(this, a); } finally { S.clients = full; }
    };
  }
  const delVisto = fn => conClientes(c => esDe(c, ver()), fn);
  window.dmVer = () => (ver() === TODOS ? "" : ver()); // lo usa compartidos.js: a quién se está mirando ("" = todo el equipo)
  window.DMscope = delVisto; // lo usa ficha.js para que los avisos solo cuenten los clientes que estás viendo

  viewPanel = delVisto(viewPanel);
  renderBoard = delVisto(renderBoard);
  viewHoy = delVisto(viewHoy);
  viewClientes = delVisto(viewClientes);
  cliRefresh = delVisto(cliRefresh);
  if (typeof nextSes === "function") nextSes = delVisto(nextSes); // botón flotante «Registrar»: solo mis sesiones

  // etiqueta de entrenador en las tarjetas
  clientCard = (function (prev) {
    return function (c) {
      const h = prev(c); let tag = "";
      if (c.relevo && cubre(c, ver()) && !same(titular(c), ver())) tag = `<span class="bkown sub">Sustitución · titular ${esc(titular(c))}</span>`;
      else if (ver() === TODOS) tag = `<span class="bkown">${esc([titular(c) || "Sin entrenador", ...(c.compartidoCon || [])].join(" + "))}</span>`;
      else if ((c.compartidoCon || []).length) { const otros = [titular(c), ...(c.compartidoCon || [])].filter(n => n && !same(n, ver())); if (otros.length) tag = `<span class="bkown sub">👥 Compartido con ${esc(otros.join(", "))}</span>`; }
      if (!tag) return h;
      const i = h.lastIndexOf("</button>"); return h.slice(0, i) + `<div>${tag}</div>` + h.slice(i);
    };
  })(clientCard);

  /* ---------- selector «Clientes de» ---------- */
  function selectorHtml() {
    const me = yo(), v = ver();
    const otros = entrenadores().filter(n => !same(n, me));
    const opt = (val, label) => `<option value="${esc(val)}" ${same(val, v) || (val === TODOS && v === TODOS) ? "selected" : ""}>${esc(label)}</option>`;
    return `<label class="bkver">Clientes de <select id="bk-ver">${me ? opt(me, `Mis clientes (${me})`) : ""}${otros.map(n => opt(n, n)).join("")}${opt(TODOS, "Todo el equipo")}</select></label>`;
  }
  function decorar() {
    const m = $("#main"); if (!m || S.noDb || !S.db) return;
    if (["panel", "clientes", "hoy"].includes(S.view) && !$("#bk-ver")) {
      const h1 = m.querySelector("h1"); if (!h1) return;
      h1.insertAdjacentHTML("afterend", selectorHtml());
      if (!same(ver(), yo())) {
        const quien = ver() === TODOS ? "de todo el equipo" : `de ${esc(ver())}`;
        h1.parentElement.insertAdjacentHTML("afterend", `<div class="bkbanner">Estás viendo los clientes ${quien}.<button class="lnk" data-act="bk-mios">Volver a los míos</button></div>`);
      }
    }
  }
  document.addEventListener("change", ev => {
    const t = ev.target; if (!t) return;
    if (t.id === "bk-ver") { BK.ver = t.value; try { localStorage.setItem(LS, t.value); } catch (e) {} render(); }
    else if (t.id === "bk-per") { BK.hist.per = t.value; render(); }
    else if (t.id === "bk-ent") { BK.hist.ent = t.value; render(); }
  });
  document.addEventListener("input", ev => { const t = ev.target; if (t && t.id === "bk-q") { BK.hist.q = t.value; const b = $("#bk-hbody"); if (b) b.innerHTML = historicoBody(); } });
  A["bk-mios"] = () => { BK.ver = yo(); try { localStorage.setItem(LS, BK.ver); } catch (e) {} render(); };

  /* ---------- pestaña Histórico ---------- */
  function addTab() {
    const tabs = $("#tabs"); if (!tabs || tabs.querySelector('[data-v="historico"]')) return;
    const hoy = tabs.querySelector('[data-v="hoy"]');
    const b = document.createElement("button"); b.dataset.act = "nav"; b.dataset.v = "historico"; b.textContent = "Histórico";
    hoy ? hoy.after(b) : tabs.appendChild(b);
  }
  function rango() {
    const t = today(), p = BK.hist.per;
    if (p === "mes") return [t.slice(0, 8) + "01", t];
    if (p === "mespas") { const d = new Date(t.slice(0, 8) + "01T12:00:00"); d.setMonth(d.getMonth() - 1); const ini = toIso(d); return [ini, addDays(t.slice(0, 8) + "01", -1)]; }
    if (p === "todo") return ["0000-00-00", "9999-99-99"];
    return [addDays(t, -Number(p || 30)), t];
  }
  function sesionesHistorico() {
    const [ini, fin] = rango(), ent = BK.hist.ent, q = nrm(BK.hist.q);
    return Object.values(S.sessions || {}).filter(s => s.estado === "hecha" && s.fecha >= ini && s.fecha <= fin && S.clients[s.clientId])
      .filter(s => { const c = S.clients[s.clientId]; return ent === TODOS || same(titular(c), ent) || same(s.registradaPor, ent); })
      .filter(s => !q || nrm(S.clients[s.clientId].nombre).includes(q));
  }
  function filaHist(s, grupo) {
    const c = S.clients[s.clientId], r = s.registro || {};
    const datos = [n(r.evaIni) !== null || n(r.evaFin) !== null ? `EVA ${r.evaIni ?? "?"}→${r.evaFin ?? "?"}` : "", n(r.rpe) !== null ? `RPE ${r.rpe}` : "", r.semaforo ? semLabel(r.semaforo) : ""].filter(Boolean).join(" · ");
    const por = s.registradaPor && !same(s.registradaPor, grupo) ? `<span class="by">Dada por ${esc(s.registradaPor)}</span>` : "";
    return `<button class="bkrow" data-act="open-session" data-id="${esc(s.id)}" data-mode="disenar">
      <span class="d num">${esc(fmt(s.fecha))}</span>
      <span class="t"><b>${esc(c.nombre || "")}</b><small>${esc(sesTitle(s))}${datos ? " · " + esc(datos) : ""}</small></span>
      <span class="r">${por}<span class="dot ${esc(r.semaforo || "")}" title="${esc(semLabel(r.semaforo || ""))}" style="margin-left:6px"></span></span></button>`;
  }
  function historicoBody() {
    const L = sesionesHistorico().sort(byFechaDesc);
    if (!L.length) return `<p class="muted" style="padding:12px 2px">No hay sesiones registradas con estos filtros.</p>`;
    const g = {};
    L.forEach(s => { const k = titular(S.clients[s.clientId]) || "Sin entrenador"; const key = Object.keys(g).find(x => same(x, k)) || k; (g[key] = g[key] || []).push(s); });
    const orden = Object.keys(g).sort((a, b) => (same(b, yo()) - same(a, yo())) || a.localeCompare(b, "es"));
    return orden.map(k => {
      const clientes = new Set(g[k].map(s => s.clientId)).size;
      return `<section class="card bkgrp"><div class="bkgh"><h2>${esc(k)}</h2><span class="small muted">${g[k].length} sesion${g[k].length === 1 ? "" : "es"} · ${clientes} cliente${clientes === 1 ? "" : "s"}</span></div>${g[k].map(s => filaHist(s, k)).join("")}</section>`;
    }).join("");
  }
  function viewHistorico() {
    const ents = entrenadores(), H = BK.hist;
    const per = [["30", "Últimos 30 días"], ["mes", "Este mes"], ["mespas", "Mes pasado"], ["90", "Últimos 90 días"], ["todo", "Todo"]];
    return `<div class="row"><h1>Histórico de entrenamientos</h1></div>${loadingNote()}
      <p class="small muted" style="margin:4px 0 0">Sesiones registradas, agrupadas por el entrenador titular del cliente. Si la dio un sustituto, aparece «Dada por…».</p>
      <div class="bkfil">
        <select id="bk-per" aria-label="Periodo">${per.map(([v, l]) => `<option value="${v}" ${H.per === v ? "selected" : ""}>${l}</option>`).join("")}</select>
        <select id="bk-ent" aria-label="Entrenador"><option value="${TODOS}">Todos los entrenadores</option>${ents.map(e => `<option value="${esc(e)}" ${same(H.ent, e) ? "selected" : ""}>${esc(e)}</option>`).join("")}</select>
        <input id="bk-q" type="search" placeholder="Buscar cliente" value="${esc(H.q)}" aria-label="Buscar cliente" autocomplete="off">
      </div><div id="bk-hbody">${historicoBody()}</div>`;
  }

  /* ---------- Sustituciones por entrenador ---------- */
  const vacDe = quien => ((conf().vacacionesPor || {})[nrm(quien)]) || (same(quien, "David") ? (conf().vacaciones || {}) : {});
  window.dmVac = vacDe; // lo usa alta.js para marcar el paso «Pon tus fechas»
  rvRango = function (r) {
    const v = vacDe((r && r.titular) || yo()); const d = (r && r.desde) || v.desde, h = (r && r.hasta) || v.hasta;
    return d && h ? `del ${fmt(d)} al ${fmt(h)}` : d ? `desde el ${fmt(d)}` : "";
  };
  // las fechas de vacaciones se guardan por entrenador (antes eran una sola para toda la app)
  document.addEventListener("change", async ev => {
    const el = ev.target; if (!el || !el.dataset || !el.dataset.vac) return;
    ev.stopImmediatePropagation();
    if (window.dmCongela) await dmCongela(); // equipo.js: lo ya terminado conserva sus fechas
    const k = nrm(yo()); const todas = { ...(conf().vacacionesPor || {}) };
    todas[k] = { ...vacDe(yo()), [el.dataset.vac]: el.value };
    if (await saveConfig({ vacacionesPor: todas })) toast("Fechas de vacaciones guardadas");
  }, true);

  const misRelevos = c => c.relevo && c.activo !== false && same(c.relevo.titular || titular(c), yo());
  const susRelevos = c => c.relevo && c.activo !== false && same(c.relevo.sustituto, yo()) && !same(c.relevo.titular || titular(c), yo());
  const relevoBase = relevoHtml;
  relevoHtml = function () {
    // 1) mis vacaciones: solo mis clientes
    const mias = conClientes(misRelevos, relevoBase)().replace(/data-vac="(desde|hasta)" value="[^"]*"/g, (m, k) => `data-vac="${k}" value="${esc(vacDe(yo())[k] || "")}"`);
    // 2) a quién sustituyo yo
    const L = Object.values(S.clients).filter(susRelevos).sort((a, b) => (a.nombre || "").localeCompare(b.nombre || ""));
    const g = {}; L.forEach(c => { const t = c.relevo.titular || titular(c); (g[t] = g[t] || []).push(c); });
    const sus = L.length ? `<section class="card bksec"><h2>Sustituyo a…</h2>
      <p class="small muted" style="margin:4px 0 8px">Clientes de compañeros que llevas tú mientras están fuera. También aparecen en Clientes y en Hoy.</p>
      ${Object.keys(g).sort().map(t => `<div class="rvgrp"><div class="rvgh"><b>${esc(t)}</b><span class="small muted">${esc(rvRango({ titular: t }) || "sin fechas")}</span></div>
        ${g[t].map(c => `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>${rvIcon(c.relevo)}</span><b style="flex:1">${esc(c.nombre)}</b>
          <button class="btn sm" data-act="rv-open" data-id="${esc(c.id)}">Ficha</button><button class="btn sm primary" data-act="open-client" data-id="${esc(c.id)}">Abrir cliente</button></div>`).join("")}</div>`).join("")}</section>` : "";
    return window.DMcubrir ? mias : mias + sus; // con cubrir.js, «a quién sustituyo» tiene su propio apartado
  };
  // «Añadir cliente» a mis vacaciones: solo mis clientes
  A["rv-add"] = conClientes(c => same(titular(c), yo()), A["rv-add"]);
  // «Enviar todo a X»: solo los clientes de mis vacaciones
  A["rv-wa-grupo"] = conClientes(c => !c.relevo || same(c.relevo.titular || titular(c), yo()), A["rv-wa-grupo"]);

  /* ---------- enganche con el render ---------- */
  render = (function (prev) {
    return function (...a) {
      const r = prev.apply(this, a);
      try {
        if (S.view === "historico" && !S.noDb && !S.err && S.db) {
          const m = $("#main"); const f = document.activeElement && document.activeElement.id === "bk-q";
          m.innerHTML = viewHistorico();
          document.querySelectorAll("#tabs button").forEach(b => b.toggleAttribute("aria-current", b.dataset.v === "historico"));
          if (f) { const i = $("#bk-q"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
        }
        decorar();
      } catch (e) { console.error(e); }
      return r;
    };
  })(render);
  onData = (function (prev) { return function (name) { const r = prev(name); if (name === "clients") syncEntrenadores(); return r; }; })(onData);
  if (location.hash === "#historico") S.view = "historico";
  window.addEventListener("hashchange", () => { if (location.hash === "#historico" && S.view !== "historico") go("historico"); });
  const goBase = go;
  go = function (view, opts) { goBase(view, opts); if (view === "historico" && location.hash !== "#historico") history.replaceState(null, "", "#historico"); };
})();
