/* visual-disenar.js — FASE 2 de la nueva línea visual: pantalla Diseñar (se carga justo después de visual.js).
   Solo cambia el aspecto y la colocación: no toca datos, campos ni base de datos.
   Quitar su <script> de index.html deja Diseñar como estaba (con la base de visual.js).

   En el móvil la franja de arriba (sesion.js) hace de cabecera y «Objetivo de hoy» es una línea que se abre al tocarla
   (`vd-obj`, `S.vdObj`). Cada bloque enseña nombre, minutos y ejercicios; lo demás (medir EVA o fatiga, criterio, descanso,
   tipo, orden y borrar) se abre con su «⋯» (`vd-blk`, `S.vdB` = bloque abierto) y, cerrado, lo que esté puesto se lee en `.vd-bs`.
   De arriba abajo: cabecera (cliente, fecha, plantilla, duración y fase) · UN SOLO AVISO ámbar
   que reúne zonas, última sesión, calendario, pendientes, compartido y logros (plegable) · bloques con punto de
   color, minutos y descanso · UNA LÍNEA por ejercicio (A1 · nombre · indicación · pauta en etiquetas); al tocarla
   se abre su edición en el mismo sitio (las casillas de siempre) · superseries con línea índigo · «+ Añadir
   ejercicio» como enlace · barra fija con «⋯» (`vd-mas`: todo lo secundario, por
   grupos; cada opción llama a la acción de siempre con `vd-m`), «Vista previa» y «Listo para sala». */
(function () {
  "use strict";
  if (!document.documentElement.classList.contains("vis")) return; // necesita la base de visual.js

  const DOT = { movilidad: "#8b93ff", activacion: "#38bdf8", potencia: "#a78bfa", fuerza: "#f59e0b", complementario: "#14b8a6", metabolico: "#22a06b", otro: "#9ca3af" };
  const css = `
  body.vis-dis{padding-bottom:calc(84px + env(safe-area-inset-bottom))}
  body.vis-dis #qbfab{bottom:calc(92px + env(safe-area-inset-bottom))}

  /* cabecera */
  .vd-cn{font-size:17px;font-weight:700;letter-spacing:-.01em;line-height:1.2;overflow-wrap:anywhere}
  body.vis-dis #main > .head h1{font-size:15px;font-weight:500;color:var(--muted);letter-spacing:0;line-height:1.3;margin-top:1px}
  body.vis-dis #main > .head .fx-back .tx{display:none}
  .vd-meta{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin-top:4px}
  .vd-tag{font-size:13px;font-weight:600;padding:4px 8px;border-radius:999px;background:var(--surface-2);color:var(--muted);white-space:nowrap}
  .vd-tag.a{background:var(--accent-soft);color:var(--accent)}

  .vd-fs{display:none}
  .vd-obj{display:none;align-items:center;gap:8px;width:100%;min-height:48px;padding:4px 0;border:0;border-top:1px solid var(--line);background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
  .vd-obj > span{flex:1;min-width:0}
  .vd-obj b{display:block;font-size:13px;font-weight:600;color:var(--muted)}
  .vd-obj small{display:block;font-size:15px;line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .vd-obj svg{flex:none;color:var(--muted);transition:transform .16s}
  .vd-obj[aria-expanded="true"] svg{transform:rotate(180deg)}
  @media (prefers-reduced-motion:reduce){.vd-obj svg{transition:none}}
  @media (max-width:760px){
    .vd-fs{display:block;font-size:13px;font-weight:500;color:var(--muted)}
    .vd-obj{display:flex}
    body.vis-dis .objhoy{border-top:0;padding-top:0}
    body.vis-dis .objhoy .objh,body.vis-dis .vd-obj[aria-expanded="false"] + .objhoy,body.vis-dis #bbhint{display:none}
    body.vis-dis #bbnav .bbprog{display:none}
  }

  /* un solo aviso */
  .vd-av{background:var(--warn-soft);border:1px solid color-mix(in srgb,var(--warn) 22%,transparent);border-radius:12px;overflow:hidden}
  .vd-avh{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;color:var(--ink);font:inherit;text-align:left;padding:12px 12px;min-height:48px;cursor:pointer}
  .vd-avh b{color:var(--warn);font-size:15px}
  .vd-avh span{font-size:13px;color:var(--muted);min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .vd-avh svg{flex:none;transition:transform .2s;color:var(--muted)}
  .vd-av.open .vd-avh svg{transform:rotate(180deg)}
  .vd-avb{display:none;padding:0 12px 12px;flex-direction:column;gap:8px}
  .vd-av.open .vd-avb{display:flex}
  .vd-avb > *{margin:0!important;box-shadow:none!important;border-radius:12px!important;background:color-mix(in srgb,var(--surface) 70%,transparent)!important;border:1px solid color-mix(in srgb,var(--warn) 14%,transparent)!important}
  .vd-avb > .zalert{border-left:0!important}
  .vd-avb > .pendc,.vd-avb > .pendc *{color:var(--ink)}
  .vd-avb > .pendc .muted,.vd-avb > .pendc .small{color:var(--muted)!important}
  .vd-avb > .pendc .btn.ghost{color:var(--ink);border-color:var(--line)}
  .vd-avb > .pendc .btn.primary{background:var(--surface);color:var(--accent);border-color:var(--line)}

  /* bloques */
  /* más aire entre apartados (24) que dentro de cada uno (8) */
  body.vis-dis #main > .stack{gap:24px}
  body.vis-dis #main > .stack > .card.stack{padding:4px 16px 16px;gap:4px}
  body.vis-dis #bbnav{margin:0;padding:0}
  body.vis-dis #blocks .blk{border-left:1px solid var(--line)!important;box-shadow:none}
  body.vis-dis #blocks .blk-h{background:none!important;border-bottom:1px solid var(--line)}
  body.vis-dis #blocks .blk-h .bname{font-size:15px!important;font-weight:700;border-color:transparent;background:transparent;padding-left:4px}
  body.vis-dis #blocks .blk-h .bnwrap{position:relative;padding-left:12px}
  body.vis-dis #blocks .blk-h .bnwrap::before{content:"";position:absolute;left:2px;top:50%;width:8px;height:8px;border-radius:50%;transform:translateY(-50%);background:var(--vd-dot,#9ca3af)}
  body.vis-dis #blocks .blk-h input.num{border-color:transparent;background:transparent;color:var(--muted)}
  body.vis-dis #blocks .blk-h{flex-wrap:nowrap;gap:8px}
  body.vis-dis #blocks .blk-h > .nh-pw ~ .bnwrap{flex:1 1 0;min-width:0}
  body.vis-dis #blocks .blk .blk-h .cfgbtn{display:none}
  body.vis-dis #blocks .blk:not(.vd-bo) .blk-h > :is(.medsw,.grp,.nfflag,span:last-child),body.vis-dis #blocks .blk:not(.vd-bo) > .blk-note{display:none}
  body.vis-dis #blocks .blk:not(.vd-bo) .bnmenu{display:none}
  body.vis-dis #blocks .blk-h label input.num{width:44px!important;min-width:0;padding:0;text-align:right;appearance:textfield;-moz-appearance:textfield}
  body.vis-dis #blocks .blk-h label input.num::-webkit-calendar-picker-indicator{display:none!important}
  /* abierto: nombre, minutos y «⋯» no se mueven; las opciones, en la fila de debajo */
  body.vis-dis #blocks .blk.vd-bo .blk-h{flex-wrap:wrap}
  body.vis-dis #blocks .blk.vd-bo .blk-h::after{content:"";order:1;flex:0 0 100%;height:0}
  body.vis-dis #blocks .blk.vd-bo .blk-h > :is(.medsw,.grp,.nfflag,span:last-child){order:2}
  body.vis-dis #blocks .blk.vd-bo .blk-h > .grp{display:block}
  .vd-bk{flex:none;width:44px;height:44px;display:grid;place-items:center;border:1px solid transparent;border-radius:12px;background:none;color:var(--muted);cursor:pointer}
  .vd-bk:hover,.vd-bk[aria-expanded="true"]{background:var(--surface-2);color:var(--ink)}
  .vd-bk svg{width:20px;height:20px}
  .vd-bs{display:block;width:100%;min-height:44px;padding:8px 4px;border:0;border-bottom:1px solid var(--line);background:none;color:var(--muted);font:inherit;font-size:13px;line-height:1.4;text-align:left;cursor:pointer;overflow-wrap:anywhere}
  .vd-bs:hover{color:var(--ink)}
  body.vis-dis #blocks .blk-note > input{border-color:transparent;background:var(--surface-2);font-size:13px;color:var(--muted)}

  /* una línea por ejercicio */
  body.vis-dis .items .item.vd-c{display:flex!important;align-items:center;gap:8px;padding:0!important;border-bottom:1px solid var(--line);min-height:56px;grid-template-columns:none!important}
  body.vis-dis .items .item.vd-c > :not(.n):not(.vd-sum){display:none!important}
  body.vis-dis .items .item.vd-c > .n{flex:none;display:flex;align-items:center;width:auto;position:static!important;inset:auto!important}
  body.vis-dis #blocks .items{gap:0!important}
  body.vis-dis #blocks .items .item.vd-c{border:0!important;border-bottom:1px solid var(--line)!important;border-radius:0!important;margin:0!important;box-shadow:none!important;background:none!important}
  body.vis-dis #blocks .items .item.vd-e{margin:8px 0!important}
  body.vis-dis .items .item.vd-c > .n .ssbadge{display:none}
  body.vis-dis .items .ihead.vd-off{display:none!important}
  .vd-sum{flex:1;min-width:0;display:grid;grid-template-columns:30px minmax(0,1fr) auto;align-items:center;gap:4px 12px;border:0;background:none;color:var(--ink);font:inherit;text-align:left;padding:8px 4px 8px 0;cursor:pointer;min-height:56px}
  .vd-sum:hover .vd-nm b{color:var(--accent)}
  .vd-sum:focus-visible{outline:2px solid var(--accent);outline-offset:-2px;border-radius:8px}
  .vd-lab{font-family:var(--f-num);font-size:13px;font-weight:600;color:var(--muted)}
  .vd-nm{min-width:0;display:flex;flex-direction:column}
  .vd-nm b{font-size:15px;font-weight:600;line-height:1.3;overflow-wrap:break-word}
  .vd-nm b.vd-none{color:var(--muted);font-weight:500;font-style:italic}
  .vd-nm small{font-size:13px;color:var(--muted);line-height:1.35}
  .vd-rx{display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end}
  .vd-rx span{font-family:var(--f-num);font-size:13px;font-weight:500;background:var(--surface-2);color:var(--ink);padding:4px 8px;border-radius:8px;white-space:nowrap}
  .vd-rx span.k{background:var(--accent-soft);color:var(--accent);font-weight:600}
  .vd-rx span.e{background:transparent;border:1px dashed var(--grey);color:var(--muted)}
  .vd-rx span.h{background:transparent;color:var(--muted);padding-left:4px;padding-right:4px}
  @media (max-width:600px){ .vd-sum{grid-template-columns:28px minmax(0,1fr)} .vd-rx{grid-column:2;justify-content:flex-start} }

  /* ejercicio en edición (las casillas de siempre) */
  body.vis-dis .items .item.vd-e{background:color-mix(in srgb,var(--accent-soft) 45%,transparent);border-radius:12px;box-shadow:inset 0 0 0 1.5px var(--accent);margin:4px 0}
  .vd-ok{border:1px solid var(--accent)!important;color:var(--accent)!important;background:var(--surface)!important;border-radius:12px;font-weight:700;font-size:13px;padding:0 8px;min-height:36px;cursor:pointer;font-family:inherit}
  @media (pointer:coarse){.vd-ok{min-height:44px}}

  /* superseries: línea fina índigo a la izquierda */
  body.vis-dis .items .item.vd-c::before,body.vis-dis .items .item.vd-c::after{display:none!important}
  body.vis-dis .items .item.vd-c > .n .vd-off{display:none}
  body.vis-dis #blocks .items .item.vd-c.ss-on{border-left:2px solid var(--accent)!important;padding-left:4px!important;margin-left:-8px!important}
  body.vis-dis .items .sslinkrow{min-height:0!important;height:auto;margin:0!important;padding:0!important}
  body.vis-dis #blocks .items .sslinkrow.on{border-left:2px solid var(--accent)!important;margin-left:-8px!important}
  body.vis-dis .items .sslinkrow .sslink{opacity:.55;transform:scale(.85)}
  body.vis-dis .items .sslinkrow .sslink:hover,body.vis-dis .items .sslinkrow .sslink:focus-visible,body.vis-dis .items .sslinkrow.on .sslink{opacity:1}

  /* + Añadir ejercicio como enlace */
  body.vis-dis .items > div > .btn[data-act="add-item"]{width:auto!important;border:0!important;background:none!important;color:var(--accent)!important;font-weight:600;font-size:15px;padding:0 4px!important;justify-content:flex-start;min-height:44px}
  body.vis-dis .items > div > .btn[data-act="add-item"]:hover{text-decoration:underline}

  /* barra fija abajo */
  .vd-foot{position:fixed;left:var(--lado-w,0px);right:0;bottom:0;z-index:46;display:flex;gap:8px;align-items:center;justify-content:center;padding:8px 16px calc(10px + env(safe-area-inset-bottom));
    background:var(--bg);border-top:1px solid var(--line)}
  .vd-foot .btn{min-height:48px;white-space:nowrap;padding:0 12px}
  .vd-foot .btn.primary{flex:1;max-width:320px;justify-content:center;text-align:center}
  .vd-foot .vd-mas{flex:none;width:52px;padding:0;justify-content:center}
  .vd-foot .vd-mas svg{width:22px;height:22px}
  .vd-menu .ss-menu{gap:0;margin-top:0}
  .vd-menu .ss-menu button{min-height:48px;border:0;border-radius:0;border-top:1px solid var(--line);padding:4px 4px;background:none}
  .vd-menu h3{font-size:13px;font-weight:650;color:var(--muted);margin:12px 0 4px}
  .vd-menu .ss-menu.fin{margin-top:12px}
  .vd-menu .ss-menu button.bad{color:var(--bad)}

  /* resumen de una sesión fuera de Diseñar (Plan mes a mes, aviso de mismo día): las mismas filas, sin editar */
  .vd-res{display:flex;flex-direction:column;gap:12px}
  .vd-res .vd-rb{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;margin:0 0 4px}
  .vd-res .vd-rb i{flex:none;width:8px;height:8px;border-radius:50%;background:var(--vd-dot,#9ca3af)}
  .vd-res .vd-rb span{margin-left:auto;font-weight:500;color:var(--muted);white-space:nowrap}
  .vd-res .vd-sum{min-height:0;padding:4px 0;cursor:default;align-items:start}
  .vd-res .vd-sum:hover .vd-nm b{color:inherit}
  .vd-res .vd-sum + .vd-sum{border-top:1px solid var(--line)}
  .vd-res .vd-sum.ss{border-left:2px solid var(--accent);padding-left:8px}
  .vd-res .vd-lab{line-height:20px}
  .vd-res .vd-met{margin:0 0 4px;font-size:13px;color:var(--muted)}
  .vd-res .vd-nada{margin:0;font-size:15px;color:var(--muted)}

  /* vista previa */
  .vd-pv{white-space:pre-wrap;font-family:var(--f-body);font-size:15px;line-height:1.5;background:var(--surface-2);border-radius:12px;padding:12px;max-height:60vh;overflow:auto;margin:8px 0 0}
  `;
  const st = document.createElement("style"); st.id = "vis-dis-css"; st.textContent = css; document.head.appendChild(st);

  const I = {
    mas: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>`,
    chev: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`
  };

  S.vdEd = S.vdEd || {};   // ejercicio abierto para editar, por sesión (no se guarda)
  S.vdObj = S.vdObj || {}; // «Objetivo de hoy» abierto en el móvil, por sesión (no se guarda)
  S.vdB = S.vdB || {};     // bloque con las opciones abiertas, por sesión (no se guarda)
  S.vdAv = S.vdAv || {};   // aviso desplegado, por sesión (no se guarda)
  const on = () => S.view === "sesion" && S.mode === "disenar" && S.draft && S.draft.scope === "session" && S.draft.data && !S.noDb && !S.err;
  const LET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  function quitar() {
    document.body.classList.remove("vis-dis");
    const f = document.getElementById("vd-foot"); if (f) f.remove();
  }

  /* cabecera */
  function cabecera(s) {
    const head = document.querySelector("#main > .head"); if (!head || head.dataset.vd) return;
    head.dataset.vd = "1";
    const c = S.clients && S.clients[s.clientId];
    const h1 = head.querySelector("h1");
    if (h1 && c) h1.insertAdjacentHTML("beforebegin", `<div class="vd-cn">${esc(c.nombre || "")}</div>`);
    const meta = head.querySelector(":scope > div > .row.small.muted");
    const fase = c && FASES.find(f => f.id === c.fase);
    const box = document.createElement("div"); box.className = "vd-meta";
    box.innerHTML = `${s.duracion ? `<span class="vd-tag num">${esc(s.duracion)} min</span>` : ""}${fase ? `<span class="vd-tag a">${esc(fase.largo)}</span>` : ""}`;
    if (meta) { meta.style.display = "flex"; meta.style.flexWrap = "wrap"; meta.style.alignItems = "center"; meta.style.gap = "6px"; meta.after(box); }
    else if (h1) h1.after(box);
  }

  /* datos de la sesión: en el móvil, la fase en la misma línea y el objetivo plegado */
  function datos(s) {
    const c = S.clients && S.clients[s.clientId], fase = c && FASES.find(f => f.id === c.fase);
    const num = document.querySelector("#main .smetabar > .num"); if (num && fase && !num.querySelector(".vd-fs")) num.insertAdjacentHTML("beforeend", `<span class="vd-fs">${esc(fase.largo)}</span>`);
    const o = document.querySelector("#main .objhoy"); if (!o || document.querySelector("#main .vd-obj")) return;
    const v = String(s.objetivo || "").replace(/\*\*/g, "").split("\n").map(x => x.trim()).filter(Boolean).join(" · "), mes = o.querySelector(".objmes b");
    o.insertAdjacentHTML("beforebegin", `<button type="button" class="vd-obj" data-act="vd-obj" aria-expanded="${!!S.vdObj[s.id]}"><span><b>Objetivo de hoy</b><small>${esc(v || (mes ? "Del mes: " + mes.textContent : "Añadir"))}</small></span>${I.chev}</button>`);
  }
  A["vd-obj"] = () => { if (!on()) return; const id = S.draft.data.id; S.vdObj[id] = !S.vdObj[id]; render(); };

  /* un solo aviso */
  const AV_SEL = [".zalert", ".ag-ses", ".cmp-box", ".pendc", ".conv-box", ".cv-box", ".pno", ".hi-card"];
  function aviso(s) {
    const main = document.getElementById("main"); const stack = main.querySelector(":scope > .stack"); if (!stack) return;
    const piezas = [];
    AV_SEL.forEach(sel => main.querySelectorAll(`:scope > ${sel}, :scope > .stack > ${sel}`).forEach(el => { if (!piezas.includes(el)) piezas.push(el); }));
    if (!piezas.length) return;
    const nombres = piezas.map(el => {
      if (el.matches(".zalert")) { const z = el.querySelectorAll(".ztag").length; const u = el.querySelector(".znote"); return [z ? `${z} zona${z > 1 ? "s" : ""}` : "", u ? "última sesión" : ""].filter(Boolean).join(" · "); }
      if (el.matches(".ag-ses")) return "calendario";
      if (el.matches(".cmp-box")) return "compartido";
      if (el.matches(".pendc")) return "pendientes";
      if (el.matches(".hi-card")) return "logro";
      return "nota";
    }).filter(Boolean);
    const open = S.vdAv[s.id] !== undefined ? S.vdAv[s.id] : piezas.length <= (innerWidth <= 600 ? 1 : 2);
    const av = document.createElement("section");
    av.className = "vd-av" + (open ? " open" : ""); av.id = "vd-av";
    av.innerHTML = `<button type="button" class="vd-avh" data-act="vd-av" aria-expanded="${open}"><b>Ojo</b><span>${esc(nombres.join(" · "))}</span>${I.chev}</button><div class="vd-avb"></div>`;
    const body = av.querySelector(".vd-avb");
    const first = piezas[0]; first.before(av);
    piezas.forEach(el => body.appendChild(el));
  }
  A["vd-av"] = el => { const av = el.closest(".vd-av"); const o = !av.classList.contains("open"); av.classList.toggle("open", o); el.setAttribute("aria-expanded", o); S.vdAv[S.draft.data.id] = o; };

  /* pauta en etiquetas */
  function pauta(it) {
    const p = [];
    const sr = it.series && it.reps ? `${it.series}×${it.reps}` : (it.series ? `${it.series} series` : (it.reps || ""));
    if (sr) p.push(`<span>${esc(sr)}</span>`);
    if (it.carga) p.push(`<span class="k">${esc(it.carga)}</span>`);
    if (it.rpe) p.push(`<span>${String(it.escala || "").toUpperCase() === "RIR" ? "RIR" : "RPE"} ${esc(it.rpe)}</span>`);
    if (it.descanso) p.push(`<span>desc. ${esc(it.descanso)}</span>`);
    return p.join("");
  }

  /* bloques y ejercicios */
  function bloques(s) {
    const blocks = document.getElementById("blocks"); if (!blocks) return;
    const ed = S.vdEd[s.id] || "";
    let letra = 0;
    (s.bloques || []).forEach((b, bi) => {
      const sec = blocks.querySelector(`section.blk .items .item[data-b="${bi}"]`)?.closest("section.blk") || [...blocks.querySelectorAll(":scope > section.blk")][bi];
      const activo = b.activo !== false;
      const L = activo ? LET[letra++ % 26] : "";
      if (!sec) return;
      sec.style.setProperty("--vd-dot", DOT[b.grupo] || DOT.otro);
      /* opciones del bloque detrás de «⋯»; cerrado, una línea con lo que esté puesto */
      const hd = sec.querySelector(".blk-h"), ab = S.vdB[s.id] === bi || S.cfgOpen.has(bi) || !b.grupo;
      sec.classList.toggle("vd-bo", ab); sec.classList.toggle("cfg", ab);
      if (hd && !hd.querySelector(".vd-bk")) {
        const lab = hd.querySelector("input.num")?.closest("label"), nom = esc(b.nombre || "Bloque");
        if (lab) lab.insertAdjacentHTML("afterend", `<button type="button" class="vd-bk" data-act="vd-blk" data-b="${bi}" aria-expanded="${ab}" aria-label="Opciones de «${nom}»" title="Opciones del bloque">${I.mas}</button>`);
        const pt = [b.nota, b.descanso && b.grupo !== "metabolico" ? `Descanso ${b.descanso}` : "", b.eva ? "Mide EVA" : b.fatiga ? "Mide fatiga" : "", b.notaFin ? "Nota al terminar" : ""].filter(Boolean);
        if (!ab && pt.length) hd.insertAdjacentHTML("afterend", `<button type="button" class="vd-bs" data-act="vd-blk" data-b="${bi}" title="Cambiar">${esc(pt.join(" · "))}</button>`);
      }
      if (b.grupo === "metabolico") return;
      const items = b.items || [];
      let editando = false;
      sec.querySelectorAll(".items .item[data-i]").forEach(row => {
        if (row.querySelector(".vd-sum")) return;
        const ii = +row.dataset.i; const it = items[ii]; if (!it) return;
        const vacio = !it.ejercicio && !it.cat && !it.ejemplos;
        if (ed === `${bi}.${ii}` || vacio) {
          editando = true; row.classList.add("vd-e");
          const acts = row.querySelector(".acts");
          if (acts && !acts.querySelector(".vd-ok")) acts.insertAdjacentHTML("afterbegin", `<button type="button" class="vd-ok" data-act="vd-ed" data-k="">Listo</button>`);
          return;
        }
        row.classList.add("vd-c");
        const nn = row.querySelector(".n");
        if (nn) [...nn.childNodes].forEach(t => { if (t.nodeType === 3 && t.textContent.trim()) { const sp = document.createElement("span"); sp.className = "vd-off"; sp.textContent = t.textContent; t.replaceWith(sp); } });
        const nm = it.ejercicio ? `<b>${esc(it.ejercicio)}</b>` : `<b class="vd-none">${esc(it.cat || it.ejemplos || "Sin elegir")}</b>`;
        const sub = it.cue ? `<small>${esc(it.cue)}</small>` : (!it.ejercicio && it.ejemplos && it.cat ? `<small>Ejemplos: ${esc(it.ejemplos)}</small>` : "");
        const hk = row.querySelector(".hist .hk");
        const rx = pauta(it) + (hk ? `<span class="h" title="Última carga registrada">últ. ${esc(hk.textContent.split("·").pop().trim())}</span>` : "") + (!it.ejercicio ? `<span class="e">Elegir</span>` : "");
        row.insertAdjacentHTML("beforeend", `<button type="button" class="vd-sum" data-act="vd-ed" data-k="${bi}.${ii}" aria-label="Editar ${esc(it.ejercicio || it.cat || "ejercicio")}"><span class="vd-lab">${L}${ii + 1}</span><span class="vd-nm">${nm}${sub}</span><span class="vd-rx">${rx}</span></button>`);
      });
      const ih = sec.querySelector(".items .ihead"); if (ih) ih.classList.toggle("vd-off", !editando);
      const add = sec.querySelector('.items > div > .btn[data-act="add-item"]'); if (add && /^\+\s*Ejercicio$/.test(add.textContent.trim())) add.textContent = "+ Añadir ejercicio";
    });
  }
  A["vd-ed"] = el => {
    const s = S.draft.data; const k = el.dataset.k || "";
    S.vdEd[s.id] = k; render();
    if (k) setTimeout(() => { const [bi, ii] = k.split("."); const row = document.querySelector(`.items .item[data-b="${bi}"][data-i="${ii}"]`); if (row) { const r = row.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 100) row.scrollIntoView({ block: "center", behavior: "smooth" }); const inp = row.querySelector(".c-ej"); if (inp && matchMedia("(pointer:fine)").matches) inp.focus({ preventScroll: true }); } }, 40);
  };
  A["vd-blk"] = el => { if (!on()) return; const id = S.draft.data.id, bi = +el.dataset.b, ab = S.vdB[id] === bi || S.cfgOpen.has(bi); S.cfgOpen.delete(bi); S.vdB[id] = ab ? null : bi; render(); const b = document.querySelector(`#blocks .vd-bk[data-b="${bi}"]`); if (b) b.focus({ preventScroll: true }); };
  /* al mover un bloque, la vista y sus opciones se van con él; al borrarlo, se cierran */
  if (A["move-block"]) A["move-block"] = (function (prev) { return function (el, ...x) {
    if (on()) { const s = S.draft.data, i = +el.dataset.b, j = i + +el.dataset.dir;
      if (j >= 0 && j < (s.bloques || []).length) { const ci = S.cfgOpen.has(i), cj = S.cfgOpen.has(j); S.cfgOpen.delete(i); S.cfgOpen.delete(j); if (ci) S.cfgOpen.add(j); if (cj) S.cfgOpen.add(i);
        if (S.vdB[s.id] === i) S.vdB[s.id] = j; S.vdEd[s.id] = ""; if (S.bb && bbCur(s) === i) S.bbi[s.id] = j; } }
    return prev.call(this, el, ...x); }; })(A["move-block"]);
  if (A["del-block"]) A["del-block"] = (function (prev) { return function (el, ...x) { if (on()) { S.vdB[S.draft.data.id] = null; S.cfgOpen.delete(+el.dataset.b); } return prev.call(this, el, ...x); }; })(A["del-block"]);
  /* al añadir un ejercicio, se abre para editarlo */
  if (A["add-item"]) A["add-item"] = (function (prev) { return function (el, ...x) {
    const s = S.draft && S.draft.data; const bi = +el.dataset.b; const n0 = s && s.bloques[bi] ? (s.bloques[bi].items || []).length : 0;
    const r = prev.call(this, el, ...x);
    try { const n1 = (s.bloques[bi].items || []).length; if (n1 > n0) { S.vdEd[s.id] = `${bi}.${n1 - 1}`; render(); } } catch (e) {}
    return r; }; })(A["add-item"]);
  /* al arrastrar o reordenar, se cierra la edición (cambian los números) */
  document.addEventListener("pointerdown", ev => { if (on() && ev.target.closest && ev.target.closest(".items .item .drag")) S.vdEd[S.draft.data.id] = ""; }, true);

  /* vista previa: la sesión tal como se copia o se envía */
  A["vd-prev"] = () => {
    let t = ""; try { t = sessionText(S.draft.data); } catch (e) { t = "No se ha podido preparar la vista previa."; }
    modal(`<h2>Vista previa</h2><p class="small muted">Así queda la sesión (es el mismo texto que «Copiar texto»).</p><div class="vd-pv">${esc(t)}</div><div class="row" style="margin-top:12px"><button class="btn" data-act="copy-text">Copiar texto</button><span class="spacer"></span><button class="btn primary" data-act="close-modal">Cerrar</button></div>`);
  };
  if (!A["close-modal"]) A["close-modal"] = () => closeModal();

  /* barra fija abajo */
  function pie(s) {
    let f = document.getElementById("vd-foot");
    if (!f) { f = document.createElement("div"); f.id = "vd-foot"; f.className = "vd-foot"; document.body.appendChild(f); }
    const hecha = s.estado === "hecha";
    f.innerHTML = `<button type="button" class="btn vd-mas" data-act="vd-mas" aria-haspopup="dialog" aria-label="Más opciones: cambiar fecha, duplicar, enviar, anular…" title="Más opciones">${I.mas}</button>
      <button type="button" class="btn" data-act="vd-prev">Vista previa</button><button type="button" class="btn primary" data-act="mode" data-v="registrar">${hecha ? "Ver registro" : "Listo para sala"}</button>`;
  }
  /* «⋯»: todo lo que no es diseñar, por grupos */
  A["vd-mas"] = () => {
    if (!on()) return; const s = S.draft.data, hecha = s.estado === "hecha", ic = n => window.DMicon ? DMicon(n, 18) : "";
    const it = (k, i, t, sub, cls) => A[k] ? `<button type="button" data-act="vd-m" data-k="${k}" class="${cls || ""}"><span class="i">${ic(i)}</span><span>${t}${sub ? `<small>${sub}</small>` : ""}</span></button>` : "";
    const gr = (t, h) => `<h3>${t}</h3><div class="ss-menu">${h}</div>`;
    modal(`<div class="vd-menu"><h2>Más opciones</h2>
      ${gr("Esta sesión", it("cf-open", "calendar", "Cambiar fecha") + (hecha || s.duo ? "" : it("duo-new", "users", "Convertir en DUO")) + it("inc-nueva", "alert", "Abrir incidencia"))}
      ${gr("Usarla otra vez", it("dup-session", "refresh", "Duplicar en otra fecha") + it("ses-dup-otro", "user", "Copiar a otro cliente") + it("save-as-template", "clipboard", "Guardar como modelo o plantilla"))}
      ${gr("Enviar", it("ses-wa", "send", "WhatsApp para entrenador") + it("copy-text", "note", "Copiar texto"))}
      <div class="ss-menu fin">${hecha || !A["anu-open"] ? it("del-session", "trash", "Borrar sesión", "Se pierde también su registro", "bad") : it("anu-open", "trash", "Anular sesión", "No se va a hacer", "bad")}</div>
      <div class="row" style="margin-top:12px"><span class="spacer"></span><button type="button" class="btn" data-act="modal-close">Cerrar</button></div></div>`);
  };
  A["vd-m"] = el => { const k = el.dataset.k, s = on() && S.draft.data; closeModal(); if (s) setTimeout(() => A[k]({ dataset: { id: s.id, c: s.clientId } }), 30); };

  /* la sesión en las mismas filas de Diseñar, solo para leer: sin bloques ni ejercicios apagados */
  function resumen(s) {
    let letra = 0; const out = [];
    (s.bloques || []).forEach(b => {
      if (b.activo === false) return;
      const L = LET[letra++ % 26]; const met = b.grupo === "metabolico"; const items = b.items || [];
      const filas = items.map((it, ii) => {
        if (it.noHecho || !(it.ejercicio || it.cat || it.ejemplos || it.reps)) return "";
        const ss = !met && (it.ss || (ii > 0 && items[ii - 1].ss));
        const nm = it.ejercicio ? `<b>${esc(it.ejercicio)}</b>` : `<b class="vd-none">${esc(it.cat || it.ejemplos || "Sin elegir")}</b>`;
        return `<div class="vd-sum${ss ? " ss" : ""}"><span class="vd-lab">${L}${ii + 1}</span><span class="vd-nm">${nm}${it.cue ? `<small>${esc(it.cue)}</small>` : ""}</span><span class="vd-rx">${pauta(it)}</span></div>`;
      }).join("");
      const mt = met && typeof metodoTxt === "function" ? metodoTxt(b) : "";
      if (!filas && !mt) return;
      out.push(`<section style="--vd-dot:${DOT[b.grupo] || DOT.otro}"><div class="vd-rb"><i aria-hidden="true"></i>${esc(b.nombre || "Bloque")}${b.min ? `<span>${esc(b.min)} min</span>` : ""}</div>${mt ? `<p class="vd-met">${esc(mt)}</p>` : ""}${filas}</section>`);
    });
    return `<div class="vd-res">${out.join("") || `<p class="vd-nada">Todavía no tiene ejercicios.</p>`}</div>`;
  }

  function aplicar() {
    if (!on()) { quitar(); return; }
    const s = S.draft.data;
    if (!document.querySelector("#main #blocks")) { quitar(); return; }
    document.body.classList.add("vis-dis");
    cabecera(s); datos(s); aviso(s); bloques(s); pie(s);
  }

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { aplicar(); } catch (e) { console.error("visual-disenar.js", e); } return r; }; })(render);
  window.DMvisDis = { aplicar, resumen };
})();
