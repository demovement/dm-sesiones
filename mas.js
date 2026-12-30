/* mas.js — botón «+» de la cabecera: crear cualquier cosa desde cualquier pantalla. Va antes de centro.js. Prefijo `nw-`.
   No crea nada por su cuenta: cada opción abre la hoja que ya existía. Las de «Para un cliente» preguntan antes a quién (el que se está
   viendo sale el primero). Una opción nueva se añade a `G`. Por debajo de 1120 px el botón «Personas» de la cabecera se oculta para dejarle sitio: está en Ajustes
   y su aviso pasa al círculo de la cuenta. Quitarlo de index.html lo revierte. Pruebas: datos-privados/_mas.js (`__mas()`). */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined") return;
  const $ = s => document.querySelector(s), ic = (n, z = 20) => window.DMicon ? DMicon(n, z) : "", nrm = x => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
  const cap = c => window.DMcubrir ? DMcubrir.capi(c.nombre || "Cliente") : c.nombre || "Cliente", act = (k, d) => () => A[k]({ dataset: d || {} });
  const mas = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`;
  // clave: [título, icono, qué hace (id del cliente si lo pide), acción que tiene que existir]
  const G = [
    ["Para un cliente", { ses: ["Sesión", "calendar", id => { S.clientId = id; openNewSession(); }], nota: ["Nota", "note", id => { if (S.view !== "cliente" || S.clientId !== id) go("cliente", { id }); A["nt-new"]({ dataset: {} }); }, "nt-new"], marca: ["Marca", "trophy", id => A["mq-new"]({ dataset: { cid: id } }), "mq-new"], inc: ["Incidencia", "alert", id => A["inc-nueva"]({ dataset: { c: id } }), "inc-nueva"] }, true],
    ["Personas", { cli: ["Cliente nuevo", "user", act("new-client"), "new-client"], sus: ["Sustitución", "relevo", act("sust-new"), "sust-new"], vac: ["Vacaciones", "plane", () => { S.rvw = "eq"; go("relevos"); A["vq-new"]({ dataset: {} }); }, "vq-new"] }],
    ["Equipo y material", { men: ["Mensaje", "send", act("cm-new"), "cm-new"], con: ["Consulta", "chat", () => { S.fo.id = null; S.fo.esp = "equipo"; go("comunidad"); A["fo-new"]({ dataset: {} }); }, "fo-new"], pla: ["Plantilla", "clipboard", act("new-template"), "new-template"], eje: ["Ejercicio", "figura", () => { go("ejercicios"); A["ejh-new"]({ dataset: {} }); }, "ejh-new"] }]
  ];
  const op = k => G.map(g => g[1][k]).find(Boolean); let Q = ""; // Q = opción elegida mientras se busca al cliente
  const actual = () => { const d = S.draft; return !d || !d.data ? "" : d.scope === "client" ? d.data.id : d.scope === "session" ? d.data.clientId : ""; };
  function filas(q) {
    const W = nrm(q).split(/\s+/).filter(Boolean), a = actual(), yo = nrm(window.dmYo ? dmYo() : ""), de = c => nrm(c.entrenador) === yo || (window.dmCubre && dmCubre(c, dmYo())) ? 0 : 1;
    const L = Object.values(S.clients).filter(c => c && c.activo !== false && W.every(w => nrm(c.nombre).includes(w))).sort((x, y) => (y.id === a) - (x.id === a) || de(x) - de(y) || cap(x).localeCompare(cap(y), "es"));
    if (!L.length) return `<p class="nw-p">${W.length ? `Nadie coincide con «${esc(q.trim())}».` : "Todavía no hay clientes."}</p>`;
    return L.slice(0, 40).map(c => `<button type="button" data-act="nw-c" data-id="${esc(c.id)}"><b>${esc(cap(c))}</b><small>${esc([c.id === a ? "El que estás viendo" : "", c.entrenador ? `De ${c.entrenador}` : ""].filter(Boolean).join(" · "))}</small></button>`).join("") + (L.length > 40 ? `<p class="nw-p">Hay ${L.length - 40} más: escribe su nombre.</p>` : "");
  }
  A["nw-open"] = () => { modal(`<div class="nw"><h2>¿Qué quieres crear?</h2>${G.map(([t, O]) => { const K = Object.keys(O).filter(k => !O[k][3] || A[O[k][3]]); return K.length ? `<h3>${t}</h3><div class="nw-g">${K.map(k => `<button type="button" data-act="nw-k" data-k="${k}">${ic(O[k][1])}<span>${O[k][0]}</span></button>`).join("")}</div>` : ""; }).join("")}<div class="row"><span class="spacer"></span><button type="button" class="btn" data-act="modal-close">Cancelar</button></div></div>`); const b = $(".nw-g button"); if (b) b.focus({ preventScroll: true }); };
  A["nw-k"] = el => {
    const k = el.dataset.k, o = op(k); if (!o) return; if (!G[0][1][k]) { closeModal(); return o[2](); } Q = k;
    modal(`<div class="nw"><h2>${o[0]}: ¿para quién?</h2><input type="search" id="nw-q" placeholder="Buscar cliente" aria-label="Buscar cliente" autocomplete="off"><div class="nw-l" id="nw-l">${filas("")}</div><div class="row"><button type="button" class="btn" data-act="nw-open">Atrás</button><span class="spacer"></span><button type="button" class="btn" data-act="modal-close">Cancelar</button></div></div>`);
    if (matchMedia("(pointer:coarse)").matches && document.activeElement) document.activeElement.blur();
  };
  A["nw-c"] = el => { const o = op(Q); closeModal(); if (o && S.clients[el.dataset.id]) o[2](el.dataset.id); };
  document.addEventListener("input", e => { if (e.target.id === "nw-q") $("#nw-l").innerHTML = filas(e.target.value); });
  function boton() {
    const l = $('.top-in [data-act="gsearch"]'); if (!l || !(window.DM && DM.me)) return; if (!$("#nwb")) l.insertAdjacentHTML("afterend", `<button type="button" id="nwb" class="nwb" data-act="nw-open" aria-label="Crear" title="Crear" aria-haspopup="dialog">${mas}<span>Nuevo</span></button>`);
    const b = $("#dmx-team .dmx-badge"), n = $("#mnubtn"), si = !!(b && !b.hidden && b.textContent.trim()); if (n && si !== !!n.querySelector(".nw-pt")) si ? n.insertAdjacentHTML("beforeend", `<span class="nw-pt"></span>`) : n.querySelector(".nw-pt").remove();
  }
  render = (prev => function (...a) { const r = prev.apply(this, a); try { boton(); } catch (e) { console.error(e); } return r; })(render); window.addEventListener("dm-pendientes", boton);
  const st = document.createElement("style"); st.id = "nw-css"; st.textContent = `
  .nwb{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:4px;min-width:44px;height:44px;padding:0 16px 0 12px;border:1px solid var(--accent);border-radius:12px;background:var(--surface);color:var(--accent);font:inherit;font-size:15px;font-weight:650;cursor:pointer}
  .nwb:hover{background:var(--accent-soft)} body.con-lado .nwb{order:-1;margin-right:auto} html body.con-lado .top .srchbtn:has(+ .nwb){margin-right:0!important} html body:not(.con-lado) .top .srchbtn + .nwb{margin-left:0}
  @media (max-width:1119px){.nwb{padding:0;border-radius:50%}.nwb span{display:none}}
  @media (min-width:1120px){.nw-pt{display:none!important}}
  @media (max-width:1119px){body:has(#nwb):has(#mnupop [data-v="ajustes"]) .dmx-me{display:none}.mnubtn:has(.nw-pt){position:relative}.nw-pt{display:block!important;position:absolute;top:-2px;right:-2px;width:12px;height:12px;border:2px solid var(--bg);border-radius:50%;background:var(--bad)}}
  .nw h3{margin:16px 0 8px;font-size:13px;font-weight:650;color:var(--muted)}
  .nw-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
  .nw-g button{min-width:0;min-height:72px;display:grid;justify-items:center;align-content:center;gap:8px;padding:8px 4px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:600;line-height:1.25;text-align:center;cursor:pointer}.nw-g button svg{color:var(--accent)}.nw-g button:hover{border-color:var(--accent)}
  .nw .row{margin-top:16px}.nw #nw-q{width:100%;box-sizing:border-box;min-height:44px;margin:12px 0 8px;padding:8px 12px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);-webkit-appearance:none;appearance:none}
  .nw-l{max-height:min(48vh,420px);overflow-y:auto}.nw-l button{display:block;width:100%;min-height:52px;padding:8px;border:0;border-bottom:1px solid var(--line);background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}.nw-l button:hover{background:var(--surface-2)}.nw-l b{display:block;font-size:15px;font-weight:600}.nw-l small,.nw-p{font-size:13px;color:var(--muted)}
  @media (max-width:480px){.nw-g{grid-template-columns:repeat(2,minmax(0,1fr))}.nw-g button{grid-template-columns:auto 1fr;justify-items:start;align-items:center;min-height:52px;padding:8px 12px}}`;
  document.head.appendChild(st);
})();
