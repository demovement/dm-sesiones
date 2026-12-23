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
  .top .brand:focus-visible{outline:2px solid var(--accent);outline-offset:4px}

  /* botón y hoja «Nuevo» */
  .fx-new{gap:6px}
  .fx-sheet h2{margin:0 0 4px}
  .fx-opts{display:flex;flex-direction:column;gap:10px;margin:8px 0 4px}
  .fx-opt{display:flex;gap:14px;align-items:center;text-align:left;border:1px solid var(--line);background:var(--surface);border-radius:16px;padding:14px;font:inherit;color:var(--ink);cursor:pointer;transition:border-color .15s,transform .1s}
  .fx-opt:hover{border-color:var(--k)}.fx-opt:active{transform:scale(.98)}
  .fx-opt .t{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:var(--k);color:#fff;flex:none}
  .fx-opt .t .bki{width:24px;height:24px}
  .fx-opt b{display:block;font-size:16px}.fx-opt small{display:block;color:var(--muted);font-size:13.5px;line-height:1.35}
  .fx-opt .go{margin-left:auto;color:var(--muted)}.fx-opt .go .bki{transform:rotate(-90deg)}

  /* avisos */
  .fx-av{margin:14px 0 18px;padding:0;overflow:hidden;border-radius:18px}
  .fx-avh{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:14px 16px 10px}
  .fx-avh h2{margin:0;font-size:17px;display:flex;align-items:center;gap:8px}
  .fx-avh h2 .n{font-size:12px;font-weight:800;background:var(--surface-2);border-radius:999px;padding:1px 8px;color:var(--muted)}
  .fx-flt{display:flex;gap:6px;flex-wrap:wrap;padding:0 16px 10px}
  .fx-flt button{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--surface);border-radius:999px;padding:5px 11px;font:inherit;font-size:13px;font-weight:600;color:var(--ink);cursor:pointer;min-height:32px}
  .fx-flt button i{width:8px;height:8px;border-radius:50%;background:var(--k)}
  .fx-flt button b{font-variant-numeric:tabular-nums}
  .fx-flt button[aria-pressed="true"]{background:color-mix(in srgb,var(--k) 14%,var(--surface));border-color:color-mix(in srgb,var(--k) 50%,var(--line))}
  .fx-task{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 16px 10px;padding:10px 12px;border-radius:12px;background:var(--accent-soft)}
  .fx-task .tx{flex:1;min-width:180px;font-size:14px}.fx-task .bki{color:var(--accent)}
  .fx-list{border-top:1px solid var(--line)}
  .fx-list .swrap{border-bottom:1px solid var(--line)}
  .fx-list .swrap:last-child{border-bottom:0}
  .fx-row{display:flex;align-items:center;gap:0;background:var(--surface)}
  .fx-row .alert{all:unset;box-sizing:border-box;flex:1;min-width:0;display:grid;grid-template-columns:10px minmax(0,1fr) 16px;gap:12px;align-items:center;padding:11px 8px 11px 16px;cursor:pointer}
  .fx-row .alert:hover{background:var(--surface-2)}
  .fx-row .alert:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
  .fx-row .dotk{width:10px;height:10px;border-radius:50%;background:var(--k)}
  .fx-row .who b{display:block;color:var(--ink);font-size:14.5px}.fx-row .who span{display:block;font-size:13px;color:var(--muted)}
  .fx-row .chev{color:var(--muted)}.fx-row .chev .bki{transform:rotate(-90deg)}
  .fx-x{border:0;background:transparent;color:var(--muted);width:44px;height:44px;border-radius:10px;margin-right:6px;cursor:pointer;display:grid;place-items:center;flex:none}
  .fx-x:hover{background:var(--surface-2);color:var(--ink)}
  .fx-lvl{padding:8px 16px 4px;font-size:11.5px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:color-mix(in srgb,var(--k) 45%,var(--ink));background:var(--surface)}
  .fx-avf{display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:10px 16px;border-top:1px solid var(--line);font-size:13px}
  .fx-avf .lnk{font-size:13px}
  .fx-empty{padding:14px 16px;color:var(--muted);font-size:14px;display:flex;gap:8px;align-items:center}
  .fx-empty .bki{color:var(--ok)}
  .swhint{display:none}

  /* ficha: cabecera de identidad */
  .head.fx-id{position:relative;align-items:center;gap:16px;margin-bottom:12px;padding:18px;border-radius:20px;border:1px solid var(--line);
    background:linear-gradient(120deg,color-mix(in srgb,var(--fc) 16%,var(--surface)),var(--surface) 70%)}
  .fx-avatar{width:68px;height:68px;border-radius:50%;display:grid;place-items:center;flex:none;background:var(--pc);color:#fff;font-family:var(--f-display);font-weight:800;font-size:24px;letter-spacing:.02em;box-shadow:0 0 0 4px var(--surface),0 0 0 6px color-mix(in srgb,var(--fc) 55%,transparent)}
  .head.fx-id h1{font-size:28px}
  .head.fx-id h1 input{font-weight:800}
  .fx-fase{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:2px 10px;font-size:12.5px;font-weight:700;background:color-mix(in srgb,var(--fc) 16%,transparent);color:color-mix(in srgb,var(--fc) 80%,var(--ink))}
  .fx-fase::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--fc)}
  .fx-meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
  .fx-meta span{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:600;background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:2px 8px;color:var(--ink)}
  .fx-meta span .bki{width:14px;height:14px;color:var(--muted)}
  .fx-meta span.cond{background:var(--pain-soft);border-color:transparent;color:color-mix(in srgb,var(--pain) 85%,var(--ink))}
  .head.fx-id > .row:last-child .btn{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}
  @media (max-width:640px){.head.fx-id{padding:14px;gap:12px}.fx-avatar{width:52px;height:52px;font-size:19px}.head.fx-id h1{font-size:22px}.head.fx-id > .row:last-child{width:100%}.head.fx-id > .row:last-child .btn{flex:1}}

  /* ficha: pestañas */
  .fx-tabs{position:sticky;top:var(--navh,58px);z-index:6;display:flex;gap:2px;padding:4px;margin:0 0 14px;border-radius:14px;background:color-mix(in srgb,var(--surface-2) 92%,transparent);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);overflow-x:auto;scrollbar-width:none}
  .fx-tabs::-webkit-scrollbar{display:none}
  .fx-tabs button{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:40px;padding:6px 12px;border:0;border-radius:10px;background:transparent;font:inherit;font-size:14.5px;font-weight:650;color:var(--muted);cursor:pointer;white-space:nowrap}
  .fx-tabs button[aria-selected="true"]{background:var(--surface);color:var(--accent);box-shadow:0 1px 2px rgba(29,29,27,.06),0 3px 10px rgba(29,29,27,.07)}
  .fx-tabs button small{font-size:11.5px;font-weight:800;border-radius:999px;padding:0 6px;background:var(--surface-2);color:var(--muted)}
  .fx-tabs button[aria-selected="true"] small{background:var(--accent-soft);color:var(--accent)}
  @media (max-width:640px){.fx-tabs button{flex-direction:column;gap:2px;font-size:12px;padding:6px 4px}.fx-tabs button small{display:none}}
  .fx-off{display:none!important}
  .now [data-act="new-session"]{display:none} /* ya está arriba, en la cabecera */
  .fgrid.fx-one{grid-template-columns:minmax(0,1fr)!important}

  /* ficha: bloques más claros */
  .fcard{border-radius:18px;border-top-width:0;box-shadow:0 1px 2px rgba(29,29,27,.04)}
  .fcard .fh{padding:12px 12px 12px 8px;gap:10px}
  .fcard:not(.pleg) .fh{border-bottom:1px solid var(--line);margin-bottom:12px}
  .fcard .ficon{width:36px;height:36px;border-radius:11px;background:var(--cc);color:#fff}
  .fcard .ficon svg{width:18px;height:18px}
  .fx-tt{display:flex;flex-direction:column;min-width:0}
  .fx-tt h2{font-size:16px!important;line-height:1.2}
  .fx-tt small{font-size:12.5px;color:var(--muted);font-weight:500;line-height:1.3}
  .fcard .fb{padding:0 16px 16px}
  .fcard.pleg{background:var(--surface-2);border-style:dashed}
  .fcard.pleg .ficon{opacity:.75}
  .fcard .fh{cursor:pointer}
  .fcard.pleg{background:var(--surface);border-style:solid}
  .fcard.pleg .fh{border-radius:18px}
  .fcard.pleg .fh:hover{background:var(--surface-2)}
  .fx-edit{flex:none!important;position:relative;color:var(--muted)}
  .fx-edit i{position:absolute;top:2px;right:2px;min-width:16px;height:16px;border-radius:8px;background:var(--accent);color:#fff;font-size:10.5px;font-style:normal;font-weight:800;display:grid;place-items:center;padding:0 4px}
  @media (max-width:640px){.fx-edit span{display:none}}
  .fx-vacio{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:28px 16px;border:1px dashed var(--line);border-radius:18px;color:var(--muted)}
  .fx-vacio b{color:var(--ink)}.fx-vacio .btn{margin-top:6px}
  .fx-blsheet h2{margin:0}
  .fx-blg{margin-top:12px}
  .fx-blg h3{font-size:11.5px;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);margin:0 0 6px}
  .fx-bl{display:flex;align-items:center;gap:12px;padding:10px 4px;border-bottom:1px solid var(--line);cursor:pointer;min-height:56px}
  .fx-bl:last-child{border-bottom:0}
  .fx-bl .ficon{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:var(--cc);color:#fff;flex:none}
  .fx-bl .tx{flex:1;min-width:0}.fx-bl b{display:block;font-size:15px}.fx-bl small{display:block;font-size:12.5px;color:var(--muted)}`;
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
    const al = []; Object.values(S.clients).filter(c => c.activo !== false && c.tipo !== "canjeo").sort((a, b) => (a.nombre || "").localeCompare(b.nombre || "")).forEach(c => alertsFor(c).forEach(a => al.push({ ...a, c })));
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
      g.classList.toggle("fx-one", llenas.length < 2);
      g.classList.toggle("fx-off", !llenas.length);
      let vac = m.querySelector(".fx-vacio");
      if (!llenas.length) {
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
    aplicar(m);
  }
  A["fx-tab"] = el => { S.fxTab = el.dataset.v; const m = $("#main"); if (m) aplicar(m); const bar = m && m.querySelector(".fx-tabs"); if (bar && bar.getBoundingClientRect().top < 0) bar.scrollIntoView({ block: "start" }); };

  /* ---------- 6 · bloques plegados al entrar ----------
     Antes el plegado se guardaba para todas las fichas. Ahora cada vez que entras en un cliente
     todo aparece plegado y tú despliegas lo que necesitas (solo durante esa visita). */
  S.fxOpen = new Set();
  layout = (function (prev) {
    return function () { const l = prev(); if (S.view === "cliente") { const p = {}; [...l.izq, ...l.der].forEach(k => { p[k] = !S.fxOpen.has(k); }); l.plegadas = p; } return l; };
  })(layout);
  const goPrev = go;
  go = function (view, opts) { if (view === "cliente") S.fxOpen = new Set(); return goPrev(view, opts); };
  const foldBase = A["card-fold"];
  A["card-fold"] = el => { if (S.view !== "cliente") return foldBase(el); const k = el.dataset.v; S.fxOpen.has(k) ? S.fxOpen.delete(k) : S.fxOpen.add(k); render(); };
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
      <p class="small muted" style="margin:2px 0 6px">Activa los bloques que quieres ver en su ficha. Los datos no se borran: si vuelves a activar un bloque, todo sigue ahí.</p>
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
  .fx-back{display:inline-flex;align-items:center;gap:10px;border:0;background:none;padding:4px 10px 4px 4px;border-radius:999px;cursor:pointer;font:inherit;color:var(--ink);max-width:260px;flex:none;align-self:flex-start;transition:background .15s}
  .fx-back:hover{background:color-mix(in srgb,var(--pc) 10%,transparent)}
  .fx-back:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
  .fx-back .fx-avatar{width:46px;height:46px;font-size:17px;box-shadow:0 0 0 3px var(--surface),0 0 0 5px color-mix(in srgb,var(--fc) 55%,transparent)}
  .fx-back .tx{display:flex;flex-direction:column;align-items:flex-start;min-width:0;line-height:1.15;text-align:left}
  .fx-back .tx small{font-size:11.5px;color:var(--muted);font-weight:600}
  .fx-back .tx b{font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:180px}
  @media (max-width:640px){.fx-back{padding:2px}.fx-back .tx{display:none}.fx-back .fx-avatar{width:42px;height:42px;font-size:15px}}`;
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
