/* DE MOVEMENT book · Un solo estilo (paso 3 de la auditoría de UX)
   - Letra: cinco tamaños en toda la app (13 · 15 · 17 · 20 · 26 px) y nada por debajo de 13 px. Se ajustan los tamaños
     que ya ponen las hojas de estilo; los títulos grandes (24 px o más) y los textos dentro de dibujos (SVG) no se tocan.
   - Colores de aviso con tres niveles: rojo = actuar ya, ámbar = atención, verde = algo bueno. Lo neutro, en gris o azul.
     «Recuerda» y «Zonas afectadas» pasan de rojo a ámbar; «Cómo llega hoy» deja de ser ámbar (es un formulario, no un aviso).
   - Un nombre por acción: «Nuevo» también en Clientes, «Anular sesión» también en Diseñar (si la sesión no está hecha).
   - Cabecera del móvil más limpia: el tema claro/oscuro pasa al menú de cuenta y «Guardado» solo sale mientras guarda.
   - Clientes: el nombre siempre en negro con su etiqueta READ/AFS al lado.
   - Ficha: «AFS ▾», «Bloques» y las ✕ de zonas y objetivos con 44 px para el dedo.
   Si algo se viera raro, quitar este archivo de index.html lo deja todo como estaba. */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");

  /* ---------- 1 · escala de letra ---------- */
  const ESCALA = v => v >= 23.5 ? v : v <= 13.75 ? 13 : v <= 15.75 ? 15 : v <= 18.5 ? 17 : 20;
  const SIN_TOCAR = /(^|[\s>,(])(svg|text|tspan)\b|\.bkemo|\.thbtn|\.em\b/;
  const hechas = new WeakSet();
  function escalar(sheet) {
    let rules; try { rules = sheet.cssRules; } catch (e) { return; }
    if (!rules) return;
    for (const r of rules) {
      if (r.cssRules && !r.style) { escalar(r); continue; }          // @media, @supports
      if (!r.style || !r.style.fontSize || hechas.has(r)) continue;
      const m = /^([\d.]+)px$/.exec(r.style.fontSize.trim()); if (!m) continue;
      if (SIN_TOCAR.test(r.selectorText || "")) continue;
      const v = +m[1], n = ESCALA(v); hechas.add(r);
      if (n !== v) r.style.setProperty("font-size", n + "px", r.style.getPropertyPriority("font-size"));
    }
  }
  function escalarTodo() { for (const sh of document.styleSheets) { if (sh.ownerNode && sh.ownerNode.id === "dm-estilo") continue; escalar(sh); } }

  /* ---------- 2-6 · estilos ---------- */
  const st = document.createElement("style"); st.id = "dm-estilo";
  st.textContent = `
  /* <small> sin tamaño propio: nunca por debajo de 13 px */
  small{font-size:max(13px,.8333em)}
  /* nombres largos de ejercicio con la letra nueva: que partan línea en vez de salirse */
  .reg-item .rname,.items .item .nm,.rbody b{overflow-wrap:anywhere}
  /* avisos: ámbar = atención */
  .callout.recu{background:color-mix(in srgb,var(--warn) 11%,var(--surface))!important;border-left-color:var(--warn)!important}
  .zalert{background:color-mix(in srgb,var(--warn) 9%,var(--surface))!important;border-color:color-mix(in srgb,var(--warn) 45%,var(--line))!important}
  .zalert .ztag{border-color:color-mix(in srgb,var(--warn) 55%,var(--line))!important;color:color-mix(in srgb,var(--warn) 70%,var(--ink))!important}
  .zalert .zh,.zalert h3,.zalert b{color:inherit}
  /* «Cómo llega hoy» es un formulario: neutro */
  #main .card.llega{background:var(--surface)!important;border-color:var(--line)!important}
  #main .callout.recu{background:color-mix(in srgb,var(--warn) 11%,var(--surface))!important;border-left-color:var(--warn)!important}
  #main .zalert{background:color-mix(in srgb,var(--warn) 9%,var(--surface))!important}

  /* Clientes: nombre en negro + etiqueta READ/AFS */
  .clrow .hnm{color:var(--ink)!important}
  .clrow .htags .es-perf{flex:none}
  #main .es-nuevo{display:inline-flex;align-items:center;justify-content:center;gap:8px}
  .clrow .htag.hz{background:color-mix(in srgb,var(--warn) 12%,var(--surface))!important;color:color-mix(in srgb,var(--warn) 70%,var(--ink))!important;border-color:color-mix(in srgb,var(--warn) 45%,var(--line))!important}
  .clrow .htag.hz .bki{color:var(--warn)!important}

  /* cabecera del móvil */
  .mnupop .es-tema{display:flex;align-items:center;gap:10px}
  @media (max-width:760px){
    #thbtn{display:none!important}
    .save.idle{display:none!important}
  }

  /* ficha: 44 px para el dedo */
  @media (max-width:1024px), (pointer:coarse){
    body.es-ficha #main .pillbtn,body.es-ficha #main .zx,body.es-ficha #main [data-act="obj-del"]{position:relative}
    body.es-ficha #main .pillbtn::after{content:"";position:absolute;left:-4px;right:-4px;top:-11px;bottom:-11px}
    body.es-ficha #main .zx::after,body.es-ficha #main [data-act="obj-del"]::after{content:"";position:absolute;inset:-11px}
    body.es-ficha #main .fx-edit[data-act="fx-blq"]{min-width:44px;justify-content:center}
    body.es-ficha #main .btn.sm,body.es-ficha #main .btn,body.es-ficha #main .iconbtn,body.es-ficha #main .linkbtn{min-height:44px}
    body.es-ficha #main .iconbtn{min-width:44px}
  }`;
  document.head.appendChild(st);

  // hojas de estilo que otros archivos añaden más tarde
  new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.tagName === "STYLE" || n.tagName === "LINK"))) escalarTodo(); })
    .observe(document.head, { childList: true });
  escalarTodo();
  addEventListener("load", escalarTodo);

  /* ---------- nombres y detalles tras cada repintado ---------- */
  let nHojas = 0;
  function retocar() {
    if (document.styleSheets.length !== nHojas) { nHojas = document.styleSheets.length; escalarTodo(); }
    document.body.classList.toggle("es-ficha", S.view === "cliente");
    const m = $("#main"); if (!m) return;
    // Clientes: «+ Cliente» → «Nuevo» (la misma hoja que en el Dashboard: cliente o sustitución)
    if (A["fx-new"]) m.querySelectorAll('button[data-act="new-client"]').forEach(b => {
      if (b.closest(".fx-opts,.modal,[role=dialog]")) return;
      if (/^\s*\+\s*Cliente\s*$/.test(b.textContent)) { b.dataset.act = "fx-new"; b.innerHTML = `<svg class="bki" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Nuevo`; b.classList.add("primary", "es-nuevo"); b.setAttribute("aria-label", "Nuevo cliente o sustitución"); }
    });
    // Clientes: etiqueta READ/AFS junto al nombre
    m.querySelectorAll(".clrow").forEach(r => {
      if (r.querySelector(".es-perf")) return;
      const n = r.querySelector(".hnm"); if (!n) return;
      const p = n.classList.contains("afs") ? "afs" : n.classList.contains("read") ? "read" : ""; if (!p) return;
      const tags = r.querySelector(".htags"); const t = `<span class="pill ${p} es-perf">${p.toUpperCase()}</span>`;
      if (tags) tags.insertAdjacentHTML("afterbegin", t); else n.insertAdjacentHTML("afterend", t);
    });
    // Diseñar: «Borrar sesión» → «Anular sesión» (motivo y mover o eliminar), si aún no está hecha
    if (S.view === "sesion" && S.draft && S.draft.scope === "session" && !S.draft.data.done && A["anu-open"]) {
      m.querySelectorAll('.ddel[data-act="del-session"]').forEach(b => { b.dataset.act = "anu-open"; const sv = b.querySelector("svg"); b.textContent = "Anular sesión"; if (sv) b.prepend(sv); b.title = "No se hace: moverla a otro día o eliminarla"; });
    }
  }

  /* ---------- tema en el menú de cuenta ---------- */
  function temaEnMenu() {
    const pop = document.getElementById("mnupop"); if (!pop) return;
    const oscuro = document.documentElement.getAttribute("data-theme") === "dark" || (!document.documentElement.getAttribute("data-theme") && matchMedia("(prefers-color-scheme: dark)").matches);
    const txt = oscuro ? "Apariencia: pasar a clara" : "Apariencia: pasar a oscura";
    let b = pop.querySelector(".es-tema");
    if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "es-tema"; b.dataset.act = "theme"; b.setAttribute("role", "menuitem"); const hr = pop.querySelector("hr"); if (hr) hr.before(b); else pop.appendChild(b); }
    if (b.textContent !== txt) b.textContent = txt;
  }
  document.addEventListener("click", () => setTimeout(temaEnMenu, 0), true);

  /* ---------- «Guardado» se va solo ---------- */
  let tGuard = 0;
  setSave = (function (prev) { return function (state) { const r = prev.apply(this, arguments); clearTimeout(tGuard); if (state === "ok") tGuard = setTimeout(() => { if (S.saveState === "ok") prev("idle"); }, 2500); return r; }; })(setSave);
  try { const sv = document.getElementById("save"); if (sv && !/\b(pending|ok|err)\b/.test(sv.className)) sv.classList.add("idle"); } catch (e) {}

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { retocar(); } catch (e) { console.error(e); } return r; }; })(render);
  const main = document.getElementById("main");
  if (main) new MutationObserver(() => { try { retocar(); } catch (e) {} }).observe(main, { childList: true });
  window.DMestilo = { escalarTodo, retocar };
})();
