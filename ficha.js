/* DE MOVEMENT book · Dashboard y ficha del cliente
   - El logo lleva al Dashboard (y desaparece «← Dashboard» de la ficha).
   - «＋ Nuevo» reúne «+ Cliente» y «+ Sustitución» en una hoja con dos opciones claras.
   - Avisos del Dashboard en una sola tarjeta, por prioridad, con filtro y botón para quitar.
   - Ficha: cabecera de identidad (avatar, fase, entrenador, condiciones) y bloques en 4 pestañas
     (Resumen · Sesiones · Evolución · Ficha), cada bloque con una línea que explica qué contiene. */
(function () {
  "use strict";
  const ic = (n, s) => window.DMicon ? DMicon(n, s || 18) : "";
  const faseColor = f => `var(--ph-${f || "F1"})`;
  const iniciales = nm => String(nm || "?").trim().split(/\s+/).slice(0, 2).map(w => w[0] || "").join("").toUpperCase() || "?";

  /* ---------- estilos ---------- */
  const st = document.createElement("style");
  st.textContent = `
  /* logo como botón */
  .top .brand{cursor:pointer;border-radius:12px;transition:opacity .15s}
  .top .brand:hover{opacity:.8}

  /* botón y hoja «Nuevo» */
  .fx-new{gap:4px}
  .fx-sheet h2{margin:0 0 4px}
  .fx-opts{display:flex;flex-direction:column;gap:8px;margin:8px 0 4px}
  .fx-opt{display:flex;gap:12px;align-items:center;text-align:left;border:1px solid var(--line);background:var(--surface);border-radius:12px;padding:12px;font:inherit;color:var(--ink);cursor:pointer;transition:border-color .15s,transform .1s}
  .fx-opt:hover{border-color:var(--k)}
  .fx-opt .t{width:48px;height:48px;border-radius:12px;display:grid;place-items:center;background:var(--k);color:#fff;flex:none}
  .fx-opt .t .bki{width:24px;height:24px}
  .fx-opt b{display:block;font-size:17px}.fx-opt small{display:block;color:var(--muted);font-size:13px;line-height:1.35}
  .fx-opt .go{margin-left:auto;color:var(--muted)}.fx-opt .go .bki{transform:rotate(-90deg)}

  /* avisos */
  .fx-av{margin:12px 0 16px;padding:0;overflow:hidden;border-radius:12px}
  .fx-avh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:12px 16px 8px}
  .fx-avh h2{margin:0;font-size:17px;display:flex;align-items:center;gap:8px}
  .fx-avh h2 .n{font-size:13px;font-weight:800;background:var(--surface-2);border-radius:999px;padding:1px 8px;color:var(--muted)}
  .fx-flt{display:flex;gap:4px;flex-wrap:wrap;padding:0 16px 8px}
  .fx-flt button{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--line);background:var(--surface);border-radius:999px;padding:4px 12px;font:inherit;font-size:13px;font-weight:600;color:var(--ink);cursor:pointer;min-height:32px}
  .fx-flt button i{width:8px;height:8px;border-radius:50%;background:var(--k)}
  .fx-flt button b{font-variant-numeric:tabular-nums}
  .fx-flt button[aria-pressed="true"]{background:color-mix(in srgb,var(--k) 14%,var(--surface));border-color:color-mix(in srgb,var(--k) 50%,var(--line))}
  .fx-task{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 16px 8px;padding:8px 12px;border-radius:12px;background:var(--accent-soft)}
  .fx-task .tx{flex:1;min-width:180px;font-size:15px}.fx-task .bki{color:var(--accent)}
  .fx-list{border-top:1px solid var(--line)}
  .fx-list .swrap{border-bottom:1px solid var(--line)}
  .fx-list .swrap:last-child{border-bottom:0}
  .fx-row{display:flex;align-items:center;gap:0;background:var(--surface)}
  .fx-row .alert{all:unset;box-sizing:border-box;flex:1;min-width:0;display:grid;grid-template-columns:10px minmax(0,1fr) 16px;gap:12px;align-items:center;padding:12px 8px 12px 16px;cursor:pointer}
  .fx-row .alert:hover{background:var(--surface-2)}
  .fx-row .alert:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
  .fx-row .dotk{width:10px;height:10px;border-radius:50%;background:var(--k)}
  .fx-row .who b{display:block;color:var(--ink);font-size:15px}.fx-row .who span{display:block;font-size:13px;color:var(--muted)}
  .fx-row .chev{color:var(--muted)}.fx-row .chev .bki{transform:rotate(-90deg)}
  .fx-x{border:0;background:transparent;color:var(--muted);width:44px;height:44px;border-radius:12px;margin-right:4px;cursor:pointer;display:grid;place-items:center;flex:none}
  .fx-x:hover{background:var(--surface-2);color:var(--ink)}
  .fx-lvl{padding:8px 16px 4px;font-size:13px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:color-mix(in srgb,var(--k) 45%,var(--ink));background:var(--surface)}
  .fx-avf{display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:8px 16px;border-top:1px solid var(--line);font-size:13px}
  .fx-avf .lnk{font-size:13px}
  .fx-empty{padding:12px 16px;color:var(--muted);font-size:15px;display:flex;gap:8px;align-items:center}
  .fx-empty .bki{color:var(--ok)}
  .swhint{display:none}

  /* ficha: cabecera de identidad */
  .head.fx-id{position:relative;align-items:center;gap:16px;margin-bottom:12px;padding:16px;border-radius:12px;border:1px solid var(--line);
    background:var(--surface)}
  .fx-avatar{width:68px;height:68px;border-radius:50%;display:grid;place-items:center;flex:none;background:var(--pc);color:#fff;font-family:var(--f-display);font-weight:800;font-size:26px;letter-spacing:.02em;box-shadow:0 0 0 4px var(--surface),0 0 0 6px color-mix(in srgb,var(--fc) 55%,transparent)}
  .head.fx-id h1{font-size:26px}
  .head.fx-id h1 input{font-weight:800}
  .fx-fase{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:4px 8px;font-size:13px;font-weight:700;background:color-mix(in srgb,var(--fc) 16%,transparent);color:color-mix(in srgb,var(--fc) 80%,var(--ink))}
  .fx-fase::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--fc)}
  .fx-meta{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}
  .fx-meta span{display:inline-flex;align-items:center;gap:4px;font-size:13px;font-weight:600;background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:4px 8px;color:var(--ink)}
  .fx-meta span .bki{width:14px;height:14px;color:var(--muted)}
  .fx-meta span.cond{background:var(--pain-soft);border-color:transparent;color:color-mix(in srgb,var(--pain) 85%,var(--ink))}
  .head.fx-id > .row:last-child .btn{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}
  @media (max-width:640px){.head.fx-id{padding:12px;gap:12px}.fx-avatar{width:52px;height:52px;font-size:20px}.head.fx-id h1{font-size:20px}.head.fx-id > .row:last-child{width:100%}.head.fx-id > .row:last-child .btn{flex:1}}

  /* ficha: pestañas */
  .fx-tabs{position:sticky;top:var(--navh,58px);z-index:6;display:flex;gap:4px;padding:4px;margin:0 0 12px;border-radius:12px;background:var(--surface-2);overflow-x:auto;scrollbar-width:none}
  .fx-tabs::-webkit-scrollbar{display:none}
  .fx-tabs button{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:4px 12px;border:0;border-radius:12px;background:transparent;font:inherit;font-size:15px;font-weight:650;color:var(--muted);cursor:pointer;white-space:nowrap}
  .fx-tabs button[aria-selected="true"]{background:var(--surface);color:var(--accent);box-shadow:inset 0 0 0 1px var(--line)}
  .fx-tabs button small{font-size:13px;font-weight:800;border-radius:999px;padding:0 4px;background:var(--surface-2);color:var(--muted)}
  .fx-tabs button[aria-selected="true"] small{background:var(--accent-soft);color:var(--accent)}
  @media (max-width:640px){.fx-tabs button{flex-direction:column;gap:4px;font-size:13px;padding:4px 4px}.fx-tabs button small{display:none}}
  .fx-off{display:none!important}
  .now [data-act="new-session"]{display:none} /* ya está arriba, en la cabecera */
  .fgrid.fx-one{grid-template-columns:minmax(0,1fr)!important}

  /* ficha: bloques más claros */
  .fcard{border-radius:12px;border-top-width:0;box-shadow:none}
  .fcard .fh{padding:12px 12px 12px 8px;gap:8px}
  .fcard:not(.pleg) .fh{border-bottom:1px solid var(--line);margin-bottom:12px}
  .fcard .ficon{width:36px;height:36px;border-radius:12px;background:var(--cc);color:#fff}
  .fcard .ficon svg{width:18px;height:18px}
  .fx-tt{display:flex;flex-direction:column;min-width:0}
  .fx-tt h2{font-size:17px!important;line-height:1.2}
  .fx-tt small{font-size:13px;color:var(--muted);font-weight:500;line-height:1.3}
  .fcard .fb{padding:0 16px 16px}
  .fcard.pleg{background:var(--surface-2);border-style:dashed}
  .fcard.pleg .ficon{opacity:.75}
  .fcard .fh{cursor:pointer}
  .fcard.pleg{background:var(--surface);border-style:solid}
  .fcard.pleg .fh{border-radius:12px}
  .fcard.pleg .fh:hover{background:var(--surface-2)}
  .fx-edit{flex:none!important;position:relative;color:var(--muted)}
  .fx-edit i{position:absolute;top:2px;right:2px;min-width:16px;height:16px;border-radius:8px;background:var(--accent);color:#fff;font-size:13px;font-style:normal;font-weight:800;display:grid;place-items:center;padding:0 4px}
  @media (max-width:640px){.fx-edit span{display:none}}
  .fx-vacio{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;padding:24px 16px;border:1px dashed var(--line);border-radius:12px;color:var(--muted)}
  .fx-vacio b{color:var(--ink)}.fx-vacio .btn{margin-top:4px}
  .fx-blsheet h2{margin:0}
  .fx-blg{margin-top:12px}
  .fx-blg h3{font-size:13px;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);margin:0 0 4px}
  .fx-bl{display:flex;align-items:center;gap:12px;padding:8px 4px;border-bottom:1px solid var(--line);cursor:pointer;min-height:56px}
  .fx-bl:last-child{border-bottom:0}
  .fx-bl .ficon{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:var(--cc);color:#fff;flex:none}
  .fx-bl .tx{flex:1;min-width:0}.fx-bl b{display:block;font-size:15px}.fx-bl small{display:block;font-size:13px;color:var(--muted)}`;
  document.head.appendChild(st);

  /* ---------- 1 · logo → Dashboard ---------- */
  function logo() {
    const b = document.querySelector(".top .brand"); if (!b || b.dataset.fx) return;
    b.dataset.fx = "1";
    b.addEventListener("click", () => { if (S.view !== "hoy") go("hoy"); else window.scrollTo({ top: 0, behavior: "smooth" }); });
    b.setAttribute("role", "button"); b.setAttribute("tabindex", "0"); b.setAttribute("aria-label", "Ir a Hoy"); b.title = "Ir a Hoy";
    b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); b.click(); } });
  }

  /* ---------- 2 · «＋ Nuevo» ---------- */
  viewPanel = (function (prev) {
    return function () {
      return prev().replace('<button class="btn" data-act="new-client">+ Cliente</button><button class="btn" data-act="sust-new">+ Sustitución</button>',
        `<button class="btn primary fx-new" data-act="fx-new" aria-haspopup="dialog"><svg class="bki" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Nuevo</button>`);
    };
  })(viewPanel);
  A["fx-new"] = () => modal(`<div class="fx-sheet"><h2>¿Qué quieres crear?</h2>
    <div class="fx-opts">
      <button class="fx-opt" style="--k:var(--accent)" data-act="new-client"><span class="t">${ic("user", 24)}</span><span><b>Cliente</b><small>Alguien nuevo que entrenas tú. Queda a tu nombre.</small></span><span class="go">${ic("chevron", 18)}</span></button>
      <button class="fx-opt" style="--k:var(--ph-F4)" data-act="sust-new"><span class="t">${ic("relevo", 24)}</span><span><b>Sustitución</b><small>Cliente de un compañero que cubres unos días mientras no está.</small></span><span class="go">${ic("chevron", 18)}</span></button>
    </div>
    <div class="row"><span class="spacer"></span><button class="btn ghost" data-act="modal-close">Cancelar</button></div></div>`);

  /* ---------- 3 · avisos de los clientes ---------- */
  const NIV = { alta: ["Urgente", "var(--bad)"], media: ["Atención", "var(--warn)"], ok: ["Listo para subir", "var(--ok)"], baja: ["Pendiente", "var(--grey)"] };
  const ORDEN = ["alta", "media", "ok", "baja"];
  S.fxAvF = S.fxAvF || "todos"; S.fxAvAll = false;
  function todos() {
    const al = []; Object.values(S.clients).filter(c => c.activo !== false && c.tipo !== "canjeo").sort((a, b) => (a.nombre || "").localeCompare(b.nombre || "")).forEach(c => alertsFor(c).forEach(a => { if (!(window.DMina && /^\d+ días sin sesión registrada$/.test(a.txt))) al.push({ ...a, c }); })); // los días sin venir los lleva inactivos.js
    return al.sort((a, b) => ALERT_ORDER[a.nivel] - ALERT_ORDER[b.nivel]);
  }
  function avisosHtml() {
    const al = todos();
    const vis = al.filter(a => !avHidden(a.c, a)), hid = al.filter(a => avHidden(a.c, a));
    const cnt = k => vis.filter(a => a.nivel === k).length;
    if (S.fxAvF !== "todos" && !cnt(S.fxAvF)) S.fxAvF = "todos";
    let L = S.avShow ? [...vis, ...hid] : vis.filter(a => S.fxAvF === "todos" || a.nivel === S.fxAvF);
    const total = L.length, LIM = 6, corto = !S.fxAvAll && !S.avShow && total > LIM;
    if (corto) L = L.slice(0, LIM);
    const fila = a => { const h = avHidden(a.c, a), [, k] = NIV[a.nivel] || NIV.baja;
      return `<div class="swrap avwrap${h ? " avhid" : ""}" data-id="${esc(a.c.id)}" data-k="${esc(avKey(a))}" data-swact="${h ? "av-show" : "av-hide"}"><div class="swbg" aria-hidden="true">${h ? "Volver a mostrar" : "Quitar aviso"}</div>
        <div class="fx-row swrow" style="--k:${k}"><button class="alert ${a.nivel}" data-act="open-client" data-id="${esc(a.c.id)}"><span class="dotk" aria-hidden="true"></span><span class="who"><b>${esc(a.c.nombre)}</b><span>${esc(a.txt)}</span></span><span class="chev">${ic("chevron", 16)}</span></button>
        <button class="fx-x" data-act="${h ? "av-show" : "av-hide"}" data-id="${esc(a.c.id)}" data-k="${esc(avKey(a))}" aria-label="${h ? "Volver a mostrar" : "Quitar"} aviso de ${esc(a.c.nombre)}" title="${h ? "Volver a mostrar" : "Quitar aviso"}">${ic(h ? "refresh" : "trash", 16)}</button></div></div>`; };
    let body = "", prevNiv = null;
    L.forEach(a => { if (S.fxAvF === "todos" && a.nivel !== prevNiv) { const [t, k] = NIV[a.nivel] || NIV.baja; body += `<div class="fx-lvl" style="--k:${k}">${t}</div>`; prevNiv = a.nivel; } body += fila(a); });
    const fp = fichasPend(); const task = fp ? `<div class="fx-task">${ic("note", 18)}<span class="tx"><b>${fp.n} ficha${fp.n === 1 ? "" : "s"} incompleta${fp.n === 1 ? "" : "s"}</b> · primero las que tienen sesión antes</span><button class="btn sm" data-act="wz-open" data-id="${esc(fp.c.id)}">Completar ${esc(duoShort(fp.c.nombre))} (${fp.pct} %)</button></div>` : "";
    if (!vis.length && !hid.length && !task) return "";
    return `<section class="card fx-av" aria-label="Avisos">
      <div class="fx-avh"><h2>${ic("alert", 18)}Avisos <span class="n">${vis.length}</span></h2></div>
      ${vis.length ? `<div class="fx-flt" role="group" aria-label="Filtrar avisos"><button data-act="fx-avf" data-v="todos" aria-pressed="${S.fxAvF === "todos"}" style="--k:var(--accent)">Todos <b>${vis.length}</b></button>${ORDEN.filter(cnt).map(k => `<button data-act="fx-avf" data-v="${k}" aria-pressed="${S.fxAvF === k}" style="--k:${NIV[k][1]}"><i></i>${NIV[k][0]} <b>${cnt(k)}</b></button>`).join("")}</div>` : ""}
      ${task}
      ${L.length ? `<div class="fx-list">${body}</div>` : `<div class="fx-empty">${ic("check", 18)}Sin avisos. Todo en orden.</div>`}
      ${(corto || S.fxAvAll || hid.length) ? `<div class="fx-avf">${corto ? `<button class="lnk" data-act="fx-avall">Ver los ${total} avisos</button>` : S.fxAvAll ? `<button class="lnk" data-act="fx-avall">Ver menos</button>` : ""}<span class="spacer"></span>${hid.length ? `<button class="lnk" data-act="av-tog">${S.avShow ? "Ocultar los quitados" : `${hid.length} quitado${hid.length > 1 ? "s" : ""} · Ver`}</button>` : ""}</div>` : ""}
    </section>`;
  }
  // los pinta visual-dash.js en Hoy: los urgentes a la vista y todos en «Cuando tengas un momento»
  const deVista = fn => () => (window.DMscope ? DMscope(fn) : fn)();
  window.DMavisos = { html: deVista(avisosHtml), datos: deVista(() => { const v = todos().filter(a => !avHidden(a.c, a)), f = fichasPend(); return { n: v.length, urg: v.filter(a => a.nivel === "alta"), fichas: f ? f.n : 0, quitados: todos().length - v.length }; }) };
  const foco = s => { const b = document.querySelector(s); if (b) b.focus({ preventScroll: true }); };
  A["fx-avf"] = el => { const v = el.dataset.v; S.fxAvF = v; S.fxAvAll = false; render(); foco(`[data-act="fx-avf"][data-v="${v}"]`); };
  A["fx-avall"] = () => { S.fxAvAll = !S.fxAvAll; render(); foco('[data-act="fx-avall"]'); };

  /* ---------- 4 · ficha: cabecera de identidad ---------- */
  clientHead = (function (prev) {
    return function (c) {
      let h = prev(c).replace('<button class="btn ghost" data-act="nav" data-v="panel">← Fases</button>', "");
      const fc = c.tipo === "canjeo" ? "var(--ph-F2)" : faseColor(c.fase), pc = c.tipo === "canjeo" ? "var(--ph-F2)" : c.perfil === "READ" ? "var(--pain)" : "var(--accent)";
      FASES.forEach(f => { h = h.replace(`<span>${esc(f.largo)}</span>`, `<span class="fx-fase" style="--fc:var(--ph-${f.id})">${esc(f.largo)}</span>`); });
      const conds = (c.condiciones || []).filter(Boolean);
      const meta = [c.entrenador ? `<span title="Entrenador titular">${ic("user", 14)}${esc(c.entrenador)}</span>` : "",
        c.tipo === "sustitucion" && c.sustitucion && c.sustitucion.titular ? `<span>${ic("relevo", 14)}Titular: ${esc(c.sustitucion.titular)}</span>` : "",
        ...conds.slice(0, 4).map(x => `<span class="cond">${esc(x)}</span>`), conds.length > 4 ? `<span>+${conds.length - 4}</span>` : ""].filter(Boolean).join("");
      h = h.replace('<div class="head">', `<div class="head fx-id" style="--fc:${fc};--pc:${pc}"><span class="fx-avatar" aria-hidden="true">${esc(iniciales(c.nombre))}</span>`);
      // la fila de metadatos va justo después de la línea de perfil y fase
      if (meta) { const i = h.indexOf('<div class="row small muted"');
        if (i >= 0) { let depth = 0, k = i; for (; k < h.length; k++) { if (h.startsWith("<div", k)) depth++; else if (h.startsWith("</div>", k)) { depth--; if (!depth) { k += 6; break; } } } h = h.slice(0, k) + `<div class="fx-meta">${meta}</div>` + h.slice(k); } }
      return h;
    };
  })(clientHead);

  /* ---------- 5 · ficha: pestañas y bloques ---------- */
  const SUB = { semana: "Lo que ha hecho esta semana", estimulos: "Patrones y músculos trabajados", diario: "Notas y observaciones por fecha", sesiones: "Historial y próximas sesiones",
    drive: "Historial anterior importado", resumen: "Visión global del caso", criterios: "Qué le falta para subir de fase", evolucion: "Valoraciones, tests y métricas",
    contexto: "Datos personales, objetivo y limitaciones", niveles: "Niveles AMMMA y banderas rojas", sust: "Cliente que cubres de un compañero", canjeo: "Sesiones de PT a canjear" };
  fcard = (function (prev) {
    return function (id, ...r) { const h = prev(id, ...r); const m = (FCARDS[id] || {}).t; if (!m || !SUB[id]) return h;
      return h.replace(`<h2>${esc(m)}</h2>`, `<div class="fx-tt"><h2>${esc(m)}</h2><small>${esc(SUB[id])}</small></div>`); };
  })(fcard);

  const TABS = [["res", "Resumen", "grid"], ["ses", "Sesiones", "calendar"], ["evo", "Evolución", "trend"], ["fic", "Ficha", "user"]];
  const CARD_TAB = { semana: "res", resumen: "res", criterios: "res", sust: "res", sesiones: "ses", estimulos: "ses", diario: "ses", evolucion: "evo", contexto: "fic", niveles: "fic", drive: "fic" };
  function tabDe(el) {
    if (el.classList.contains("head") || el.classList.contains("info") || el.classList.contains("fx-tabs") || el.classList.contains("fx-vacio")) return null;
    if (el.classList.contains("tendc")) return "res"; // tendencias articulares: a la vista al abrir la ficha
    if (el.querySelector && el.querySelector('[data-f="activo"]')) return "fic";
    return "res";
  }
  /* Bloques que salen quitados de serie. «Historial previo (Drive)» se rellenaba con Claude + Google Drive desde el artefacto;
     en la web no se puede importar, así que solo se muestra en los clientes que ya tienen ese historial guardado.
     En bloquesOcultos: true = quitado, false = puesto a mano aunque de serie esté quitado. */
  const DE_SERIE_OFF = { drive: c => !(c && c.historialDrive) };
  function oculto(c, k) { const oc = (c && c.bloquesOcultos) || {}; if (k in oc) return !!oc[k]; return !!(DE_SERIE_OFF[k] && DE_SERIE_OFF[k](c)); }
  function aplicar(m) {
    const t = S.fxTab || "res";
    [...m.children].forEach(el => { if (el.classList.contains("fgrid")) return; const k = tabDe(el); if (k) el.classList.toggle("fx-off", k !== t); });
    const g = m.querySelector(".fgrid");
    if (g) {
      const c = S.draft && S.draft.data; const sinResumen = !(c && (c.resumenes || []).length); // el resumen se generaba con IA: si no hay ninguno guardado, el bloque no aporta nada
      g.querySelectorAll(".fcard[data-card]").forEach(cd => cd.classList.toggle("fx-off", (CARD_TAB[cd.dataset.card] || "res") !== t || (cd.dataset.card === "resumen" && sinResumen) || oculto(c, cd.dataset.card)));
      const cols = [...g.querySelectorAll(".fcol")]; const llenas = cols.filter(cl => [...cl.children].some(x => !x.classList.contains("fx-off")));
      const fi = g.querySelector(":scope > .fi"); if (fi) fi.classList.toggle("fx-off", t !== "fic");
      const hay = llenas.length || (t === "ses" && !!A["eh-tri"]) || (t === "fic" && !!fi); // el calendario de entrenos y la ficha por tarjetas también cuentan
      g.classList.toggle("fx-one", llenas.length < 2);
      g.classList.toggle("fx-off", !hay);
      let vac = m.querySelector(".fx-vacio");
      if (!hay) {
        if (!vac) { vac = document.createElement("div"); vac.className = "fx-vacio"; g.after(vac); }
        vac.innerHTML = `${ic("sliders", 22)}<b>No hay bloques en esta pestaña</b><span>Los has quitado de la ficha de este cliente.</span><button class="btn sm" data-act="fx-blq">Añadir bloques</button>`;
      } else if (vac) vac.remove();
    }
    m.querySelectorAll(".fx-tabs button").forEach(b => b.setAttribute("aria-selected", String(b.dataset.v === t)));
  }
  function pestanas() {
    const m = $("#main"); if (!m || S.view !== "cliente" || !S.draft || S.draft.scope !== "client") return;
    const c = S.draft.data;
    if (c.tipo === "canjeo" || !m.querySelector(".fgrid")) { m.querySelectorAll(".fx-off").forEach(x => x.classList.remove("fx-off")); return; } // PT canjeo tiene su propia ficha corta
    if (S.fxCid !== c.id) { S.fxCid = c.id; S.fxTab = "res"; }
    if (!m.querySelector(".fx-tabs")) {
      const done = sessionsOf(c.id).filter(s => s.estado === "hecha").length;
      let tests = 0; try { tests = Object.keys(testSeries(c.id)).length; } catch (e) {}
      let pct = null; try { pct = fichaPct(c); } catch (e) {}
      const extra = { ses: done || "", evo: tests || "", fic: pct !== null && pct < 100 ? pct + " %" : "" };
      const bar = document.createElement("div"); bar.className = "fx-tabs"; bar.setAttribute("role", "tablist"); bar.setAttribute("aria-label", "Secciones de la ficha");
      const nOc = Object.keys(c.bloquesOcultos || {}).filter(k => c.bloquesOcultos[k]).length;
      bar.innerHTML = TABS.map(([v, l, i]) => `<button role="tab" data-act="fx-tab" data-v="${v}">${ic(i, 17)}${l}${extra[v] !== undefined && extra[v] !== "" ? `<small>${extra[v]}</small>` : ""}</button>`).join("")
        + `<button class="fx-edit" data-act="fx-blq" aria-label="Añadir o quitar bloques${nOc ? ` (${nOc} quitados)` : ""}" title="Añadir o quitar bloques">${ic("sliders", 17)}<span>Bloques</span>${nOc ? `<i>${nOc}</i>` : ""}</button>`;
      const ancla = m.querySelector(":scope > .info") || m.querySelector(":scope > .head"); if (ancla) ancla.after(bar); else m.prepend(bar); // solo los avisos de primer nivel, no los que hay dentro de un bloque
    }
    fichaBento(m, c); aplicar(m);
  }
  A["fx-tab"] = el => { S.fxTab = el.dataset.v; const m = $("#main"); if (m) aplicar(m); const bar = m && m.querySelector(".fx-tabs"); if (bar && bar.getBoundingClientRect().top < 0) bar.scrollIntoView({ block: "start" }); };

  /* ---------- pestaña Ficha por tarjetas ----------
     Contexto y Niveles se escriben como siempre (index.html y quien los amplía); aquí sus campos se reparten en tarjetas `.fi`.
     Los campos son los mismos (mismo `data-f`), así que se guardan igual. Los desplegables cortos se tocan como botones: el desplegable sigue debajo, oculto. */
  const SEG = { perfil: { n: "Perfil", t: v => v }, fase: { n: "Fase", c: "fases", t: v => (FASES.find(f => f.id === v) || {}).nombre || v },
    nivelMec: { n: "Estrés mecánico", c: "niv", t: v => v }, nivelCoord: { n: "Estrés coordinativo", c: "niv", t: v => v, s: { F1: "Sagital", F2: "Frontal-transversal", F3: "3D" } },
    cc: { n: "Prep. cadera", c: "niv", t: v => v, s: { CC1: "Movilidad", CC2: "Estabilidad", CC3: "Control motor" } }, cr: { n: "Prep. raquis", c: "niv", t: v => v, s: { CR1: "Movilidad", CR2: "Estabilidad", CR3: "Control motor" } },
    plyo: { n: "Pliometría", c: "niv", t: v => v } };
  const fiSel = k => document.querySelector(`#main .fi select[data-f="${k}"]`);
  function segHtml(sel, k) {
    const o = SEG[k], op = [...sel.options].filter(x => x.value !== ""), i = op.findIndex(x => x.value === sel.value);
    const pie = o.c !== "niv" ? "" : i < 0 ? "Sin poner" : o.s ? o.s[sel.value] : k === "plyo" ? op[i].textContent.replace(/^\d+ · /, "") : `Nivel ${i + 1} de ${op.length}`;
    return `<div class="fi-sh"><span>${o.n}</span>${pie ? `<small>${esc(pie)}</small>` : ""}</div><div class="fi-seg ${o.c || ""}" role="group" aria-label="${o.n}">${op.map((x, j) => `<button type="button" data-act="fi-set" data-k="${k}" data-v="${esc(x.value)}" aria-pressed="${j === i}"${o.c && j < i ? ' class="antes"' : ""} title="${esc(x.textContent)}">${esc(o.t(x.value))}</button>`).join("")}</div>`;
  }
  A["fi-set"] = el => {
    const { k, v } = el.dataset, sel = fiSel(k), d = S.draft; if (!sel || !d) return; const antes = sel.value, c = d.data;
    const igual = antes === v; if (igual && !(SEG[k].c === "niv")) return;
    const H = (c.historialFase || []).slice(); sel.value = igual ? "" : v; applyField(sel); // tocar otra vez un nivel lo quita
    const caja = sel.closest(".fi-s"); if (caja) { caja.querySelectorAll(":scope > .fi-sh,:scope > .fi-seg").forEach(x => x.remove()); caja.insertAdjacentHTML("afterbegin", segHtml(sel, k)); fiEstado(c); }
    const b = document.querySelector(`#main .fi [data-act="fi-set"][data-k="${k}"][data-v="${v}"]`); if (b) b.focus({ preventScroll: true });
    if (k === "fase" || k === "perfil") toastUndo(`${SEG[k].n}: ${SEG[k].t(v)}`, () => { if (!S.draft || S.draft.data !== c) return; c[k] = antes; if (k === "fase") c.historialFase = H; queueSave(); render(); });
  };
  const FI_IR = { limitaciones: "limitaciones.directas", banderas: "banderasRevisadas" };
  A["fi-ir"] = el => {
    const k = el.dataset.k; if (k === "zonas") { wzOpen(false); A["wz-goto"]({ dataset: { k } }); return; }
    const x = k === "condiciones" ? document.querySelector("#main #fi-cond") : SEG[k] ? document.querySelector(`#main .fi [data-act="fi-set"][data-k="${k}"]`) : document.querySelector(`#main .fi [data-f="${FI_IR[k] || k}"]`);
    if (x) { x.closest(".fi-c").scrollIntoView({ block: "center" }); x.focus({ preventScroll: true }); }
  };
  function condAdd() {
    const i = document.querySelector("#main #fi-cond"), d = S.draft; if (!i || !d) return; const L = i.value.split(",").map(x => x.trim()).filter(Boolean); if (!L.length) { i.focus(); return; }
    const c = d.data, ya = (c.condiciones || []).map(x => x.toLowerCase()); c.condiciones = [...(c.condiciones || []), ...L.filter(x => !ya.includes(x.toLowerCase()))]; queueSave(); render(); const n = document.querySelector("#main #fi-cond"); if (n) n.focus({ preventScroll: true });
  }
  A["fi-cadd"] = condAdd;
  A["fi-cdel"] = el => { const c = S.draft && S.draft.data; if (!c) return; const antes = (c.condiciones || []).slice(); c.condiciones = antes.filter(x => x !== el.dataset.v); queueSave(); render(); toastUndo("Condición quitada", () => { if (!S.draft || S.draft.data !== c) return; c.condiciones = antes; queueSave(); render(); }); };
  document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "fi-cond") { e.preventDefault(); condAdd(); } });
  document.addEventListener("change", e => { const f = e.target.dataset && e.target.dataset.f; if (f && e.target.closest(".fi") && S.draft && S.draft.scope === "client") fiEstado(S.draft.data); });
  function estadoHtml(c) {
    const p = fichaPct(c), F = fichaChecks(c).filter(x => !x.ok), R = 40, C = 2 * Math.PI * R;
    return `<div class="fi-ring${p >= 100 ? " ok" : ""}"><svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="${R}"/><circle class="v" cx="48" cy="48" r="${R}" stroke-dasharray="${(C * p / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 48 48)"/></svg><b>${p} %</b></div>
      <div class="fi-et"><h2>${F.length ? "Ficha a medias" : "Ficha completa"}</h2><p>${F.length ? `${F.length === 1 ? "Falta 1 dato" : `Faltan ${F.length} datos`}. Toca uno para rellenarlo.` : "Está todo lo que la app necesita para diseñar."}</p></div>
      ${F.length ? `<div class="fi-fal">${F.slice(0, 6).map(x => `<button type="button" data-act="fi-ir" data-k="${esc(x.k)}">${esc(x.l)}</button>`).join("")}${F.length > 6 ? `<span>y ${F.length - 6} más</span>` : ""}</div>` : ""}<button type="button" class="btn sm" data-act="wz-open">Revisar paso a paso</button>`;
  }
  function fiEstado(c) {
    const e = document.querySelector("#main .fi > .fi-est"); if (e) e.innerHTML = estadoHtml(c);
    const n = document.querySelector("#main .fi > .fi-ban .fi-n"); if (n) { const k = Object.values(c.banderas || {}).filter(Boolean).length; n.textContent = k ? `${k} marcada${k > 1 ? "s" : ""}` : ""; }
  }
  function fichaBento(m, c) {
    const g = m.querySelector(":scope > .fgrid"); if (!g || g.querySelector(":scope > .fi")) return;
    const X = g.querySelector('.fcard[data-card="contexto"]'), N = g.querySelector('.fcard[data-card="niveles"]'); if (!X && !N) return;
    const verX = X && !oculto(c, "contexto"), verN = N && !oculto(c, "niveles"); [X, N].forEach(x => x && x.classList.add("fi-orig"));
    const fi = document.createElement("div"); fi.className = "fi"; if (!verX && !verN) return;
    const campo = (r, f) => { const x = r.querySelector(`[data-f="${f}"]`); return x && (x.closest("label") || x); };
    const seg = (r, k) => { const s = r.querySelector(`select[data-f="${k}"]`); if (!s) return null; const d = document.createElement("div"); d.className = "fi-s"; d.innerHTML = segHtml(s, k); s.hidden = true; d.appendChild(s); return d; };
    const tar = (cl, icn, tit, extra, ...P) => { const s = document.createElement("section"); s.className = "card fi-c fi-" + cl; if (tit) s.innerHTML = `<header>${icn ? ic(icn, 18) : ""}<h2>${tit}</h2>${extra || ""}</header>`; P.flat().forEach(x => { if (!x) return; if (typeof x === "string") s.insertAdjacentHTML("beforeend", x); else s.appendChild(x); }); fi.appendChild(s); return s; };
    const grid = (...P) => { const d = document.createElement("div"); d.className = "fi-g"; P.filter(Boolean).forEach(x => d.appendChild(x)); return d; };
    const est = () => { if (fichaChecks(c).length) tar("est", "", "", "", estadoHtml(c)); };
    if (verX) {
      const cmp = X.querySelector(".cmp-f"), dep = X.querySelector(".ag-dep"), guia = X.querySelector(".cguia"), cnd = campo(X, "condiciones"), ed = typeof edad === "function" ? edad(c.nacimiento) : null;
      const ob = campo(X, "objetivo").querySelector("textarea"); ob.setAttribute("aria-label", "Objetivo: por qué viene"); ob.placeholder = "¿Por qué viene? Escríbelo con sus palabras.";
      tar("obj", "target", "Su objetivo", "", ob); est();
      tar("prog", "calendar", "Programa", "", seg(X, "fase"), grid(seg(X, "perfil"), campo(X, "servicio"), campo(X, "inicio"), campo(X, "proximoRetest")));
      tar("per", "user", "Persona", ed !== null ? `<span class="fi-d">${ed} años</span>` : "", grid(campo(X, "nacimiento"), campo(X, "tipo")));
      const L = c.condiciones || [], Z = c.zonas || []; cnd.hidden = true;
      tar("sal", "alert", "Salud", "", `<div class="fi-ch" role="group" aria-label="Condiciones">${L.map(x => `<span>${esc(x)}<button type="button" data-act="fi-cdel" data-v="${esc(x)}" aria-label="Quitar ${esc(x)}">×</button></span>`).join("") || `<p class="fi-no">Sin condiciones apuntadas.</p>`}</div>${Z.length ? `<p class="fi-z">Zona: <b>${esc(Z.join(", "))}</b></p>` : ""}
        <div class="fi-add"><input type="text" id="fi-cond" list="fi-conds" placeholder="Añadir condición" aria-label="Añadir condición" autocomplete="off"><button type="button" class="btn" data-act="fi-cadd">Añadir</button><datalist id="fi-conds">${[...new Set(Object.values(ZONA_COND).flat())].map(x => `<option value="${esc(x)}">`).join("")}</datalist></div>`, guia, cnd);
      tar("lim", "sliders", "Limitaciones", "", grid(campo(X, "limitaciones.directas"), campo(X, "limitaciones.indirectas")));
      if (dep) { const l = dep.querySelector(".ag-lab"); if (l) l.remove(); tar("dep", "figura", "Deportes que practica", '<span class="fi-d">Puedes marcar varios</span>', dep); }
      if (cmp) cmp.remove(); fi._cmp = cmp;
    } else est();
    if (verN) {
      const k = Object.values(c.banderas || {}).filter(Boolean).length, fl = N.querySelector(".flags"), pr = campo(N, "prioridad"), nt = campo(N, "notas").querySelector("textarea"); nt.setAttribute("aria-label", "Notas del entrenador");
      const niv = document.createElement("div"); niv.className = "fi-nv"; ["nivelMec", "nivelCoord", "cc", "cr", "plyo"].forEach(x => { const s = seg(N, x); if (s) niv.appendChild(s); });
      pr.firstChild.textContent = "Limitación prioritaria a limar en la preparación"; pr.querySelector("input").placeholder = "p. ej. 45º hip flex, T8";
      tar("niv", "trend", "Niveles AMMMA", "", niv, pr);
      fl.insertAdjacentHTML("beforeend", `<label class="rev"><input type="checkbox" data-f="banderasRevisadas" ${c.banderasRevisadas ? "checked" : ""}>Revisadas con el cliente</label>`);
      tar("ban", "alert", "Banderas rojas", `<span class="fi-n">${k ? `${k} marcada${k > 1 ? "s" : ""}` : ""}</span>`, fl);
      if (fi._cmp) tar("equ", "users", "Quién lo entrena", "", fi._cmp);
      tar("not", "note", "Notas del entrenador", "", nt);
    } else if (fi._cmp) tar("equ", "users", "Quién lo entrena", "", fi._cmp);
    g.prepend(fi);
  }

  /* ---------- 6 · bloques plegados al entrar ----------
     Antes el plegado se guardaba para todas las fichas. Ahora cada vez que entras en un cliente
     el Resumen aparece plegado y tú despliegas lo que necesitas (solo durante esa visita).
     Sesiones, Evolución y Ficha van siempre desplegadas (lo pidió David, dic. 2026). */
  const SIEMPRE = k => !!CARD_TAB[k] && CARD_TAB[k] !== "res";
  S.fxOpen = new Set();
  layout = (function (prev) {
    return function () { const l = prev(); if (S.view === "cliente") { const p = {}; [...l.izq, ...l.der].forEach(k => { p[k] = !SIEMPRE(k) && !S.fxOpen.has(k); }); l.plegadas = p; } return l; };
  })(layout);
  const goPrev = go;
  go = function (view, opts) { if (view === "cliente") S.fxOpen = new Set(); return goPrev(view, opts); };
  const foldBase = A["card-fold"];
  A["card-fold"] = el => { if (S.view !== "cliente") return foldBase(el); const k = el.dataset.v; if (SIEMPRE(k)) return; S.fxOpen.has(k) ? S.fxOpen.delete(k) : S.fxOpen.add(k); render(); };
  const openBase = A["card-open"];
  if (openBase) A["card-open"] = el => { const k = el.dataset.v; S.fxOpen.add(k); if (CARD_TAB[k]) S.fxTab = CARD_TAB[k]; return openBase(el); };
  // toda la cabecera del bloque sirve para plegar y desplegar
  document.addEventListener("click", e => {
    if (S.view !== "cliente") return; const fh = e.target.closest && e.target.closest(".fcard .fh"); if (!fh) return;
    if (e.target.closest("button,a,input,select,textarea,label,.cdrag")) return;
    const b = fh.querySelector('[data-act="card-fold"]'); if (b) b.click();
  });

  /* ---------- 7 · añadir o quitar bloques de cada cliente ---------- */
  const GRUPOS = [["res", "Resumen"], ["ses", "Sesiones"], ["evo", "Evolución"], ["fic", "Ficha"]];
  function bloquesDe(c) {
    const l = layout(); const ids = [...l.izq, ...l.der].filter(k => FCARDS[k]);
    return ids.filter(k => !(k === "resumen" && !(c.resumenes || []).length));
  }
  function hojaBloques() {
    const c = S.draft && S.draft.data; if (!c) return;
    const ids = bloquesDe(c);
    const fila = k => { const m = FCARDS[k]; return `<label class="fx-bl" style="--cc:${m.c}"><span class="ficon">${typeof ICO !== "undefined" && ICO[k] ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>` : ""}</span>
      <span class="tx"><b>${esc(m.t)}</b><small>${esc(SUB[k] || "")}</small></span>
      <span class="switch"><input type="checkbox" data-blq="${k}" ${oculto(c, k) ? "" : "checked"} aria-label="Mostrar ${esc(m.t)}"><span></span></span></label>`; };
    modal(`<div class="fx-blsheet"><h2>Bloques de ${esc(duoShort ? duoShort(c.nombre) : c.nombre)}</h2>
      <p class="small muted" style="margin:4px 0 4px">Activa los bloques que quieres ver en su ficha. Los datos no se borran: si vuelves a activar un bloque, todo sigue ahí.</p>
      ${GRUPOS.map(([g, t]) => { const L = ids.filter(k => (CARD_TAB[k] || "res") === g); return L.length ? `<div class="fx-blg"><h3>${t}</h3>${L.map(fila).join("")}</div>` : ""; }).join("")}
      <div class="row" style="margin-top:12px"><button class="btn" data-act="fx-blq-all">Usar en todos mis clientes</button><span class="spacer"></span><button class="btn primary" data-act="modal-close">Listo</button></div></div>`);
  }
  A["fx-blq"] = () => hojaBloques();
  document.addEventListener("change", e => {
    const i = e.target; if (!i || !i.dataset || !i.dataset.blq) return;
    const d = S.draft; if (!d || d.scope !== "client") return;
    const oc = { ...(d.data.bloquesOcultos || {}) };
    const k = i.dataset.blq; oc[k] = !i.checked;
    if (oc[k] === !!(DE_SERIE_OFF[k] && DE_SERIE_OFF[k](d.data))) delete oc[k]; // igual que de serie: no hace falta guardarlo
    d.data.bloquesOcultos = oc; queueSave(); render();
  });
  A["fx-blq-all"] = () => {
    const c = S.draft && S.draft.data; if (!c) return; const oc = { ...(c.bloquesOcultos || {}) };
    const yo = window.dmYo ? dmYo() : ""; const nrm = x => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
    const L = Object.values(S.clients).filter(x => x.id !== c.id && x.activo !== false && x.tipo !== "canjeo" && (!x.entrenador || nrm(x.entrenador) === nrm(yo)));
    const quitados = Object.keys(oc).filter(k => oc[k]).map(k => (FCARDS[k] || {}).t).filter(Boolean);
    confirmBox(`¿Usar esta selección en tus otros ${L.length} clientes?`, "Aplicar", async () => {
      flush(); let n = 0;
      for (const x of L) { const c2 = clone(x); c2.bloquesOcultos = { ...oc }; try { await saveClientObj(c2); n++; } catch (e) {} }
      render(); toast(`Listo: ${n} cliente${n === 1 ? "" : "s"} ${quitados.length ? `sin «${quitados.join("», «")}»` : "con todos los bloques"}`);
    });
  };

  // sin historial guardado, el bloque ya no ofrece importar (en la web no hay Drive ni Claude)
  if (typeof driveBody === "function") driveBody = (function (prev) {
    return function (c) { if (!c.historialDrive && !(typeof MCP !== "undefined" && MCP)) return `<p class="small muted" style="margin:0">Este cliente no tiene historial previo. Aquí se guardaba lo importado de la antigua hoja de Drive.</p>`; return prev(c); };
  })(driveBody);

  /* ---------- 8 · sesión y valoración: volver a la ficha tocando el círculo del cliente ---------- */
  const stB = document.createElement("style");
  stB.textContent = `
  .fx-back{display:inline-flex;align-items:center;gap:8px;border:0;background:none;padding:4px 8px 4px 4px;border-radius:999px;cursor:pointer;font:inherit;color:var(--ink);max-width:260px;flex:none;align-self:flex-start;transition:background .15s}
  .fx-back:hover{background:color-mix(in srgb,var(--pc) 10%,transparent)}
  .fx-back .fx-avatar{width:46px;height:46px;font-size:17px;box-shadow:0 0 0 3px var(--surface),0 0 0 5px color-mix(in srgb,var(--fc) 55%,transparent)}
  .fx-back .tx{display:flex;flex-direction:column;align-items:flex-start;min-width:0;line-height:1.15;text-align:left}
  .fx-back .tx small{font-size:13px;color:var(--muted);font-weight:600}
  .fx-back .tx b{font-weight:700;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:180px}
  @media (max-width:640px){.fx-back{padding:4px}.fx-back .tx{display:none}.fx-back .fx-avatar{width:42px;height:42px;font-size:15px}}`;
  document.head.appendChild(stB);
  function botonVolver() {
    if (S.view === "cliente" || !S.draft || !S.draft.data) return;
    document.querySelectorAll('#main button[data-act="back-client"],#main button[data-act="back-client-val"]').forEach(b => {
      if (b.classList.contains("fx-back")) return;
      const c = S.clients[S.draft.data.clientId]; if (!c) return;
      const fc = c.tipo === "canjeo" ? "var(--ph-F2)" : faseColor(c.fase), pc = c.tipo === "canjeo" ? "var(--ph-F2)" : c.perfil === "READ" ? "var(--pain)" : "var(--accent)";
      b.className = "fx-back"; b.style.setProperty("--fc", fc); b.style.setProperty("--pc", pc);
      b.title = "Volver a la ficha de " + c.nombre; b.setAttribute("aria-label", b.title);
      b.innerHTML = `<span class="fx-avatar" aria-hidden="true">${esc(iniciales(c.nombre))}</span><span class="tx"><small>Volver a la ficha</small><b>${esc(duoShort ? duoShort(c.nombre) : c.nombre)}</b></span>`;
    });
  }

  /* ---------- enganche ---------- */
  render = (function (prev) {
    return function (...a) { const r = prev.apply(this, a); try { logo(); pestanas(); botonVolver(); } catch (e) { console.error(e); } return r; };
  })(render);
})();
