/* visual-dash.js — FASE 4 de la nueva línea visual: FASES y HOY (se carga justo después de visual-ficha.js).
   Solo cambia el aspecto y la colocación: no toca datos, campos ni base de datos.
   Quitar su <script> de index.html deja el Dashboard y Hoy como estaban (con la base de visual.js).

   Fases (vista «panel», dentro de Clientes desde la fase 5 de UX): tarjetas limpias: punto de estado, nombre, READ/AFS y UN
   dato clave (el aviso más importante o la última sesión); los compartidos llevan una marca discreta. Columnas de fase con
   título y número. La cabecera y los filtros, comunes con Lista, están en index.html (clVista, clFiltros).
   Hoy (fase 1 de UX, dic. 2026): arriba la tarjeta «Siguiente» (.vh-sig: cliente, qué tener en cuenta, última vez y un
   solo botón lleno, `vh-reg`); debajo «Después» (.vh-des) con el resto; «Ordenar» (`vh-ord`, S.vhOrd) enseña la lista entera
   con las asas. Lo que puede esperar va plegado en «Cuando tengas un momento» (.vh-mom, `vh-mom`, S.vhMom): sesiones pasadas
   sin registrar (.hsec-pend, movida dentro), avisos, celebraciones, incidencias y viernes (DMdh.lineas; el detalle se abre
   debajo, `li.vh-x`) y sustituciones (DMcubrir.lineas). El aviso urgente va siempre a la vista: urgente() = .vh-urg. La semana se pliega con
   `vh-sem` (localStorage dm-vh-sem; de serie, abierta solo en ordenador). Avisos de otros archivos: DMvisDash.trasHoy(el)
   los pone detrás de las sesiones. «Clientes de» baja al final para los entrenadores que miran los suyos. */
(function () {
  "use strict";
  if (!document.documentElement.classList.contains("vis")) return; // necesita la base de visual.js

  const css = `
  /* ================= DASHBOARD ================= */

  /* saltos a fases */
  body.vis-dash .bk-phj{background:color-mix(in srgb,var(--bg) 94%,transparent)!important;border-bottom:1px solid var(--line);box-shadow:none!important}
  body.vis-dash .bk-phj button{min-height:34px;padding:4px 12px;border:1px solid var(--line);background:var(--surface);font-size:13px;font-weight:600}
  body.vis-dash .bk-phj button i{width:7px;height:7px;border-radius:50%}
  body.vis-dash .bk-phj button b{font-family:var(--f-num);font-weight:600}
  body.vis-dash .bk-phj button.on{background:var(--ink);border-color:var(--ink);color:var(--surface)}
  body.vis-dash .bk-phj button.on b{color:var(--surface);opacity:.75}

  /* columnas de fase */
  body.vis-dash .board{gap:12px}
  body.vis-dash .board > .col{background:transparent!important;border:0!important;border-radius:0;padding:0;gap:8px;box-shadow:none!important}
  body.vis-dash .board > .col .col-h{padding:4px 4px 8px;border-bottom:1px solid var(--line);margin-bottom:4px;gap:8px}
  body.vis-dash .board > .col .col-h .ph{width:8px;height:8px;border-radius:50%}
  body.vis-dash .board > .col .col-h h3{font-size:15px;font-weight:650;margin:0}
  body.vis-dash .board > .col .col-h .n{font-family:var(--f-num);font-size:15px;font-weight:600;color:var(--muted);background:none;padding:0}
  body.vis-dash .board > .col .empty{border:1px dashed var(--line);border-radius:12px;background:none;color:var(--muted);font-size:13px}
  body.vis-dash .cj-grid{gap:8px}
  body.vis-dash #old .olds{border:1px solid var(--line);border-radius:12px;background:var(--surface)}

  /* tarjetas de cliente */
  body.vis-dash .ccard{gap:4px;padding:12px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);box-shadow:none!important}
  body.vis-dash .ccard:hover{border-color:var(--grey)}
  body.vis-dash .ccard:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
  body.vis-dash .ccard .nm{gap:8px;font-size:15px;font-weight:600;color:var(--ink)}
  body.vis-dash .ccard .nm .cn{color:var(--ink)!important}
  body.vis-dash .ccard .nm .dot{width:8px;height:8px;margin-top:4px}
  body.vis-dash .ccard .nm .dot:not(.verde):not(.amarillo):not(.rojo):not(.dolor){background:var(--grey)}
  body.vis-dash .ccard .ccpct{display:none!important}
  body.vis-dash .ccard .chips .chip{display:none!important}
  body.vis-dash .ccard .chips .pill{font-size:13px;font-weight:600;padding:1px 8px;border-radius:999px}
  body.vis-dash .ccard .chips:not(:has(.pill)){display:none}
  body.vis-dash .ccard .nm > .pill{flex:none;margin-left:auto;font-size:13px;font-weight:600;padding:1px 8px;border-radius:999px;line-height:1.4}
  body.vis-dash .ccard[data-vk] > :is(.meta,.flag,.bdline,.cjmini,.sustline):not(.vk){display:none!important}
  body.vis-dash .ccard .meta{font-size:13px;color:var(--muted)}
  body.vis-dash .ccard .flag.vk{font-size:13px;font-weight:500;color:var(--warn);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  body.vis-dash .ccard .sustline.vk,body.vis-dash .ccard .bdline.vk{font-size:13px;color:var(--muted)}
  body.vis-dash .ccard .cjmini.vk{font-size:13px;color:var(--muted)}
  .vd4-sh{flex:none;display:inline-grid;place-items:center;width:20px;height:20px;margin-top:1px;border-radius:50%;background:var(--surface-2);color:var(--muted)}
  .vd4-sh svg{width:13px;height:13px}
  body.vis-dash .ccard .vd4-hide{display:none!important}
  body.vis-dash .ccard .bkown{font-size:13px;font-weight:500;color:var(--muted)}

  /* botón flotante «Registrar» */
  html.vis .fabnext{background:var(--vis-acc-fill)!important;color:var(--vis-acc-fill-ink)!important;border-radius:12px;box-shadow:none!important;padding:8px 16px}
  html.vis .fabnext small{font-size:13px;opacity:.85}
  html.vis .fabnext span{font-family:var(--f-num)}
  html.vis .fabnext.mini{border-radius:50%}

  @media (max-width:760px){
  }

  /* ================= HOY ================= */
  /* un solo texto grande: el nombre del siguiente cliente (26 px); títulos y nombres, 15 en negrita; el resto, 15 o 13 */
  body.vis-hoy #main > .row:first-child h1{font-size:15px;font-weight:600;color:var(--muted);letter-spacing:0}
  body.vis-hoy .bkver{white-space:nowrap}
  body.vis-hoy .bkver select{white-space:normal}
  body.vis-hoy .hsec{border:0!important;background:none!important;box-shadow:none!important;padding:0!important}
  body.vis-hoy .hsec.hv2 h2,body.vis-hoy .hsec-week > .row h2{font-size:15px;font-weight:650}
  body.vis-hoy .hv-cnt{font-family:var(--f-num);font-size:13px;font-weight:600}
  body.vis-hoy .hv-hint{font-size:13px}
  body.vis-hoy .hv2 .hlist,body.vis-hoy .hv2 .hvlist{border:1px solid var(--line);border-radius:12px;background:var(--surface);box-shadow:none!important}
  body.vis-hoy .hv2 .srow.hrow{grid-template-columns:auto minmax(0,1fr) auto!important;min-height:64px;gap:12px!important;background:var(--surface)!important}
  body.vis-hoy .hv2 .hwrap,body.vis-hoy .hv2 .hvlist > .swrap{border-bottom-color:var(--line)}
  body.vis-hoy .hv2 .hgrip{color:var(--grey)}
  .vh-ck{width:26px;height:26px;border-radius:50%;border:2px solid var(--grey);display:grid;place-items:center;flex:none;color:#fff;font-size:13px;font-weight:700;line-height:1}
  .vh-ck.ok{background:var(--ok);border-color:var(--ok)}
  .vh-ck.no{border-color:var(--warn);background:var(--warn-soft);color:var(--warn)}
  body.vis-hoy .hv-nm{font-size:15px;font-weight:600}
  body.vis-hoy .hv-l2{gap:8px}
  body.vis-hoy .hv-slot{font-family:var(--f-num);font-size:13px;font-weight:600;color:var(--muted)}
  body.vis-hoy .hv-ses{font-size:13px;color:var(--muted)}
  body.vis-hoy .hv-pf{font-size:13px;font-weight:600;letter-spacing:0;padding:1px 8px;border-radius:999px}
  body.vis-hoy .hv-pf.read{background:var(--surface-2);color:var(--ink)}
  body.vis-hoy .hv-pf.afs{background:var(--accent-soft);color:var(--accent)}
  body.vis-hoy .hv-ph{font-size:13px;font-weight:500;color:var(--muted);opacity:1}
  body.vis-hoy .hv-z{font-size:13px;font-weight:600;color:var(--warn)}
  body.vis-hoy .hv-dt{font-family:var(--f-num);font-size:13px;font-weight:600;color:var(--warn)}
  body.vis-hoy .hv-sep{display:none}
  body.vis-hoy .hv-go{width:auto;height:auto;background:none!important;color:var(--grey)!important;font-size:20px;font-weight:500}
  body.vis-hoy .hdone{background:var(--ok-soft);color:var(--ok);font-size:13px;font-weight:600;border-radius:12px}
  body.vis-hoy .hallok{font-size:15px}
  html body.vis-hoy .hv2 .srow.hrow .hv-go.tx{color:var(--accent)!important;font-size:15px;font-weight:650;white-space:nowrap}
  /* siguiente */
  .vh-sig{border:2px solid var(--accent);border-radius:12px;background:var(--surface);padding:16px}
  .vh-cab{display:flex;justify-content:space-between;gap:8px;font-size:13px;font-weight:650;color:var(--accent)}
  .vh-cab span + span{color:var(--muted);font-weight:500}
  .vh-sig h2{margin:4px 0 4px!important;font-size:26px!important;font-weight:700!important;line-height:1.2;overflow-wrap:anywhere}
  .vh-sub{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;font-size:15px}
  html body.vis-hoy .vh-sub .hv-ses{font-size:15px;color:var(--ink);flex:0 1 auto!important;margin:0!important;padding:0;text-align:left;white-space:normal;overflow:visible;max-width:100%}
  .vh-ojo{margin:12px 0;padding:8px 12px;border-radius:12px;background:var(--warn-soft);color:var(--ink);font-size:15px}
  .vh-ojo > b{display:flex;gap:4px;align-items:center;color:var(--warn);font-size:15px}
  .vh-ojo ul{list-style:none;margin:0;padding:0}
  .vh-ojo li{display:flex;align-items:center;gap:8px;margin-top:4px;overflow-wrap:anywhere}
  .vh-ojo li > span{flex:1;min-width:0;white-space:pre-line}
  .vh-ojo li .btn{flex:none}
  .vh-ult{margin:8px 0;font-size:15px;color:var(--muted);overflow-wrap:anywhere}
  .vh-bt{display:flex;gap:8px;margin-top:12px}
  .vh-bt .btn{flex:1;min-height:48px;justify-content:center;text-align:center}
  .vh-bt .btn.primary{flex:3}
  .vh-des > .vh-h{display:flex;align-items:center;gap:8px;margin:16px 0 8px}
  .vh-des > .vh-h h2{margin:0;flex:1}
  .vh-lk{border:0;background:none;font:inherit;font-size:15px;font-weight:650;color:var(--accent);min-height:44px;min-width:44px;padding:0 4px;cursor:pointer}
  .vh-lk:focus-visible,.vh-pl:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
  body.vis-hoy .hsec-hoy:not(.vh-ordena) :is(.hgrip,.hv-hint,.hwrap.vh-es){display:none!important}
  @media (min-width:900px){
    body.vis-hoy .hsec-hoy.vh-dos{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:start}
    .vh-dos > .vh-des > .vh-h{margin-top:0}
  }
  /* lo que puede esperar y la semana */
  .vh-pl{display:flex;align-items:center;gap:12px;width:100%;min-height:64px;padding:8px 0;border:0;border-top:1px solid var(--line);background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
  .vh-pl > span:first-child{flex:1;min-width:0}
  .vh-pl b{display:block;font-size:15px;font-weight:650}
  .vh-pl small{display:block;font-size:13px;color:var(--muted);overflow-wrap:anywhere}
  .vh-pl i{font-style:normal;font-weight:650;color:var(--accent);flex:none}
  .vh-in{padding:12px 0 0}
  .vh-in > ul{list-style:none;margin:0 0 12px;padding:0;border:1px solid var(--line);border-radius:12px;background:var(--surface)}
  .vh-in > ul > li{display:flex;align-items:center;gap:12px;padding:8px 12px;min-height:64px}
  .vh-in > ul > li + li{border-top:1px solid var(--line)}
  .vh-in > ul > li > span{flex:1;min-width:0;overflow-wrap:anywhere}
  .vh-in > ul > li > span b{display:block;font-size:15px}
  .vh-in > ul > li > span small{display:block;font-size:13px;color:var(--muted)}
  .vh-in > ul > li > span small b{display:inline!important;font-size:inherit!important}
  .vh-in > ul > li > .btn{flex:none;min-height:44px}
  .vh-in > ul > li.vh-x{display:block;border-top:0;padding:0 12px 12px}
  .vh-x > *,.vh-x .fx-av{margin:0!important} .vh-x > * + *{margin-top:12px!important}
  .vh-urg{display:flex;align-items:center;gap:12px;margin:12px 0 0;padding:12px 12px;border:1px solid var(--bad);border-radius:12px;background:var(--surface)}
  .vh-urg > span{flex:1;min-width:0;overflow-wrap:anywhere}
  .vh-urg b{display:flex;align-items:center;gap:4px;font-size:15px;font-weight:650;color:var(--bad)}
  .vh-urg small{display:block;font-size:15px;color:var(--ink)}
  .vh-urg .btn{flex:none;min-height:44px}
  @media (min-width:900px){.vh-dos > .vh-des > .vh-urg{margin-top:0} .vh-dos > .vh-des > .vh-urg + .vh-h{margin-top:16px}}
  .vh-sem[aria-expanded="false"] + :is(.hsec-week,.eh-eq){display:none!important}
  body.vis-hoy .vh-ver{margin-top:4px}
  /* sin sesiones hoy */
  .vh-empty{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:16px;border:1px dashed var(--line);border-radius:12px;background:var(--surface)}
  .vh-empty .t{flex:1 1 220px;min-width:0}
  .vh-empty b{display:block;font-size:15px;font-weight:600;color:var(--ink)}
  .vh-empty span{font-size:13px;color:var(--muted)}
  /* semana */
  body.vis-hoy .hsec-week{margin-top:4px}
  body.vis-hoy .hsec-week .week{border:1px solid var(--line);border-radius:12px;background:var(--surface);overflow:hidden}
  body.vis-hoy .hsec-week .wday{background:var(--surface);box-shadow:none}
  body.vis-hoy .hsec-week .wday.today{background:var(--accent-soft)}
  body.vis-hoy .bdays{border:1px solid var(--line);border-radius:12px;background:var(--surface);box-shadow:none}
  @media (max-width:760px){
    body.vis-hoy .hv2 .srow.hrow{padding:8px 12px!important;gap:8px!important}
    body.vis-hoy .hv-l2{flex-wrap:wrap}
    body.vis-hoy .hv-l2 > .hv-ses{flex-basis:100%;margin-left:0;padding-left:0;text-align:left}
  }`;
  const st = document.createElement("style"); st.id = "visual-dash-css"; st.textContent = css; document.head.appendChild(st);

  const SH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
  const KEY = [".flag", ".sustline", ".cjmini", ".bdline", ".meta"]; // del más importante al menos

  function tarjetas(root) {
    (root || document).querySelectorAll("#main .ccard").forEach(card => {
      if (!card.dataset.vk) {
        const k = KEY.map(s => card.querySelector(":scope > " + s)).find(Boolean);
        card.querySelectorAll(":scope > .vk").forEach(x => x.classList.remove("vk"));
        if (k) { k.classList.add("vk"); card.dataset.vk = "1"; }
      }
      const nm = card.querySelector(".nm");
      // READ / AFS / CANJEO en la misma línea que el nombre
      const pill = card.querySelector(":scope > .chips > .pill");
      if (nm && pill) nm.appendChild(pill);
      // compartido: book.js pone la línea «👥 Compartido con …»; aquí queda como marca discreta (el texto, al pasar el ratón)
      const own = [...card.querySelectorAll(".bkown.sub")].find(x => /Compartido con/.test(x.textContent));
      if (nm && own && !nm.querySelector(".vd4-sh")) {
        const t = own.textContent.replace(/^[^A-Za-zÁÉÍÓÚ]+/, "").trim();
        (nm.querySelector(".cn") || nm).insertAdjacentHTML(nm.querySelector(".cn") ? "afterend" : "beforeend", `<span class="vd4-sh" title="${esc(t)}" aria-label="${esc(t)}">${SH}</span>`);
        (own.parentElement && own.parentElement !== card ? own.parentElement : own).classList.add("vd4-hide");
      }
    });
  }

  function dash() {
    tarjetas();
  }

  /* ---------- Hoy: siguiente, después y lo que puede esperar ---------- */
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const OJO = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2 20h20zM12 10v4M12 17h.01"/></svg>`;
  const fino = () => !matchMedia("(pointer:coarse)").matches;
  const modo = s => window.DMses ? DMses.modoDe(s) : "registrar";
  const nom1 = c => { const w = String((c && c.nombre) || "").trim().split(/\s+/)[0] || ""; return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); };
  // cada fila dice lo que hace al tocarla (en el ordenador se diseña; en móvil y iPad se registra)
  function accion(btn) {
    const s = S.sessions[btn.dataset.id], go = btn.querySelector(".hv-go"); if (!s || s.estado !== "plan" || !go || go.classList.contains("tx")) return;
    const k = modo(s), t = k === "registrar" ? "Registrar" : "Diseñar"; btn.dataset.mode = k; go.textContent = t; go.classList.add("tx");
    const c = S.clients[s.clientId] || {}; btn.setAttribute("aria-label", `${t} a ${c.nombre || ""}${s.fecha !== today() ? ", " + fmtLong(s.fecha) : ""}`);
  }
  const notasDe = c => window.DMnotas ? DMnotas.notas(c).filter(x => x.donde !== "ses") : [];
  function tarjetaSig(s, fila, quedan) {
    const c = S.clients[s.clientId] || {}, u = lastNoteFor(c.id, s.fecha, s.id), r = (u && u.s.registro) || {}, vacia = modo(s) === "disenar" && !fino();
    const conEj = (s.bloques || []).some(b => b.activo !== false && (b.items || []).length), reg = conEj && !vacia;
    const T = [...zAct(c).map(z => `<li><span>Zona afectada: ${esc(z.zona)}</span></li>`),
      ...notasDe(c).map(x => `<li><span>${esc(x.txt)}</span><button type="button" class="btn sm" data-act="nt-ok" data-cid="${esc(c.id)}" data-id="${esc(x.id)}" aria-label="Solucionado: ${esc(x.txt)}">Solucionado</button></li>`),
      ...(window.DMcom && DMcom.deFicha ? DMcom.deFicha(c) : []).map(x => `<li><span>${esc(x.txt)}</span><button type="button" class="btn sm" data-act="cm-hecho" data-cid="${esc(c.id)}" data-id="${esc(x.id)}" aria-label="Hecho: ${esc(x.txt)}">Hecho</button></li>`),
      ...(u && u.prox ? [`<li><span>Apuntado para hoy: ${esc(u.prox)}</span></li>`] : [])];
    const ult = u ? [n(r.rpe) !== null ? `RPE ${r.rpe}` : "", n(r.evaFin) !== null ? `EVA final ${r.evaFin}` : "", u.nota && u.nota !== u.prox ? u.nota : ""].filter(Boolean).join(" · ") : "";
    const sub = [...fila.querySelectorAll(".hv-pf,.hv-ph,.hv-ses")].map(x => x.outerHTML).join("");
    const el = document.createElement("section"); el.className = "vh-sig"; el.setAttribute("aria-label", "Siguiente sesión");
    el.innerHTML = `<div class="vh-cab"><span>Siguiente</span><span>${quedan === 1 ? "La última de hoy" : `Quedan ${quedan}`}</span></div><h2>${esc(c.nombre || "")}</h2><div class="vh-sub">${sub}</div>
      ${T.length ? `<div class="vh-ojo"><b>${OJO}Ten en cuenta</b><ul>${T.join("")}</ul></div>` : ""}
      ${u ? `<p class="vh-ult">La última vez (${esc(fmt(u.s.fecha))})${ult ? `: ${esc(ult.length > 180 ? ult.slice(0, 179) + "…" : ult)}` : ""}</p>` : ""}${reg ? "" : `<p class="vh-ult">Esta sesión todavía no tiene ejercicios.</p>`}
      <div class="vh-bt">${reg ? `<button type="button" class="btn primary" data-act="vh-reg" data-id="${esc(s.id)}">Registrar a ${esc(nom1(c))}</button>${fino() ? `<button type="button" class="btn" data-act="vh-dis" data-id="${esc(s.id)}">Diseñar</button>` : ""}` : `<button type="button" class="btn primary" data-act="vh-dis" data-id="${esc(s.id)}">Diseñar la sesión</button>`}</div>`;
    return el;
  }
  function siguiente(m) {
    const sec = m.querySelector(".hsec-hoy"); if (!sec || sec.querySelector(".vh-sig")) return;
    const F = [...sec.querySelectorAll(".srow.hrow")]; F.forEach(b => {
      const s = S.sessions[b.dataset.id], c = s && S.clients[s.clientId], l2 = b.querySelector(".hv-l2"); if (!c || s.estado !== "plan") return;
      if (l2 && notasDe(c).length) { const z = document.createElement("span"); z.className = "hv-z"; z.textContent = "Tiene nota"; (l2.querySelector(".hv-ses") || l2.lastChild).before(z); }
      accion(b);
    });
    const P = F.filter(b => (S.sessions[b.dataset.id] || {}).estado === "plan"); if (!P.length) { S.vhOrd = false; return; }
    if (P.length < 2) S.vhOrd = false;
    const des = document.createElement("div"); des.className = "vh-des"; const h2 = sec.querySelector(":scope > h2"); if (h2) h2.remove(); des.append(...sec.children);
    const hw = P[0].closest(".hwrap"); if (hw) hw.classList.add("vh-es");
    if (P.length > 1) des.insertAdjacentHTML("afterbegin", `<div class="vh-h"><h2>${S.vhOrd ? "Orden de hoy" : "Después"}</h2><button type="button" class="vh-lk" data-act="vh-ord">${S.vhOrd ? "Hecho" : "Ordenar"}</button></div>`);
    else if (F.length === 1) des.querySelectorAll(".hlist").forEach(x => { x.hidden = true; });
    sec.classList.toggle("vh-ordena", !!S.vhOrd); sec.classList.toggle("vh-dos", P.length > 1 || F.length > 1 || !!des.querySelector(".hdone"));
    sec.append(tarjetaSig(S.sessions[P[0].dataset.id], P[0], P.length), des);
  }
  function momento(m) {
    const st = m.querySelector(":scope > .stack"), sec = m.querySelector(".hsec-hoy"); if (!st || !sec || st.querySelector(".vh-mom")) return;
    const pen = st.querySelector(".hsec-pend"), nP = pen ? pen.querySelectorAll(".srow.hrow").length : 0;
    const bd = m.querySelector(":scope > .bdays"); if (bd) bd.remove(); // próximos cumpleaños: dentro del recuadro, con los logros
    const L = [...(window.DMdh ? DMdh.lineas(bd) : []), ...(window.DMcubrir && DMcubrir.lineas ? DMcubrir.lineas() : [])];
    if (!nP && !L.length) return;
    const R = [nP ? `${pl(nP, "sesión pasada", "sesiones pasadas")} sin registrar` : "", ...L.map(x => x.r)].filter(Boolean), ab = !!S.vhMom;
    const d = document.createElement("section"); d.className = "vh-mom";
    d.innerHTML = `<button type="button" class="vh-pl" data-act="vh-mom" aria-expanded="${ab}"><span><b>Cuando tengas un momento</b><small>${esc(R.join(" · "))}</small></span><i>${ab ? "Cerrar" : "Ver"}</i></button><div class="vh-in"${ab ? "" : " hidden"}>${L.length ? `<ul>${L.map(x => `<li><span><b>${esc(x.t)}</b>${x.s ? `<small>${x.s}</small>` : ""}</span>${x.b}</li>${x.x ? `<li class="vh-x">${x.x}</li>` : ""}`).join("")}</ul>` : ""}</div>`;
    if (pen) d.querySelector(".vh-in").append(pen);
    sec.after(d);
  }
  // avisos urgentes de los clientes: a la vista, justo debajo de «Siguiente»
  function urgente(m) {
    const sec = m.querySelector(".hsec-hoy"), U = window.DMavisos ? DMavisos.datos().urg : []; if (!sec || !U.length || m.querySelector(".vh-urg")) return;
    const u = U[0], d = document.createElement("section"); d.className = "vh-urg"; d.setAttribute("aria-label", "Avisos urgentes");
    d.innerHTML = `<span><b>${OJO}${pl(U.length, "aviso urgente", "avisos urgentes")}</b><small>${U.length === 1 ? `${esc(u.c.nombre || "")}: ${esc(u.txt)}` : esc([...new Set(U.map(x => x.c.nombre || ""))].slice(0, 3).join(" · "))}</small></span>${U.length === 1 ? `<button type="button" class="btn" data-act="open-client" data-id="${esc(u.c.id)}" aria-label="Ver a ${esc(u.c.nombre || "")}">Ver</button>` : `<button type="button" class="btn" data-act="vh-urg" aria-label="Ver los avisos urgentes">Ver</button>`}`;
    const des = sec.querySelector(".vh-des"); if (des) des.prepend(d); else sec.after(d);
  }
  A["vh-urg"] = () => { S.fxAvF = "alta"; DMdh.abrir("avisos"); };
  const LSEM = "dm-vh-sem", ancho = matchMedia("(min-width:1025px)");
  const semAb = () => { let v = null; try { v = localStorage.getItem(LSEM); } catch (e) {} return v ? v === "1" : ancho.matches && fino(); };
  function semana(m) {
    const w = m.querySelector(".hsec-week, .stack > .eh-eq"); if (!w || m.querySelector(".vh-sem")) return; const ab = semAb();
    w.insertAdjacentHTML("beforebegin", `<button type="button" class="vh-pl vh-sem" data-act="vh-sem" aria-expanded="${ab}"><span><b>Semana y mes</b></span><i>${ab ? "Cerrar" : "Ver"}</i></button>`);
  }
  // avisos de otros archivos en Hoy: siempre detrás de las sesiones
  function trasHoy(el) { const a = document.querySelector("#main > .stack > .hsec-hoy"); if (S.view !== "hoy" || !a) return false; a.after(el); return true; }
  const foco = s => { const b = document.querySelector(s); if (b) b.focus({ preventScroll: true }); };
  A["vh-reg"] = el => { const s = S.sessions[el.dataset.id]; if (!s) return; S.vhNota = s.clientId; A["next-go"]({ dataset: { id: s.id } }); }; // la nota ya se ha leído en la tarjeta: no salta otra vez
  A["vh-dis"] = el => A["open-session"]({ dataset: { id: el.dataset.id, mode: "disenar" }, textContent: "Diseñar" });
  A["vh-ord"] = () => { S.vhOrd = !S.vhOrd; render(); foco('[data-act="vh-ord"]'); };
  A["vh-mom"] = () => { S.vhMom = !S.vhMom; render(); foco('[data-act="vh-mom"]'); };
  A["vh-sem"] = () => { const v = !semAb(); try { localStorage.setItem(LSEM, v ? "1" : "0"); } catch (e) {} render(); foco('[data-act="vh-sem"]'); };

  function hoy() {
    const m = document.getElementById("main"); if (!m) return;
    // filas: estado a la izquierda y hueco (orden del día)
    let i = 0;
    m.querySelectorAll(".hsec-hoy .srow.hrow").forEach(btn => {
      const s = S.sessions[btn.dataset.id]; if (!s) return;
      if (s.estado === "plan") i++;
      if (btn.querySelector(":scope > .vh-ck")) return;
      const done = s.estado === "hecha", no = !done && s.estado !== "plan";
      btn.insertAdjacentHTML("afterbegin", `<span class="vh-ck${done ? " ok" : no ? " no" : ""}" aria-hidden="true">${done ? "✓" : no ? "!" : ""}</span>`);
      const l2 = btn.querySelector(".hv-l2");
      if (l2 && s.estado === "plan") l2.insertAdjacentHTML("afterbegin", `<span class="hv-slot" title="Orden en tu día">${i}º</span>`);
    });
    m.querySelectorAll(".hsec-pend .srow.hrow").forEach(btn => {
      if (btn.querySelector(":scope > .vh-ck")) return;
      btn.insertAdjacentHTML("afterbegin", `<span class="vh-ck no" aria-hidden="true">!</span>`);
      accion(btn);
    });
    siguiente(m); momento(m); urgente(m); semana(m);
    // «Clientes de»: quien mira a los suyos lo tiene al final; los admins, y quien mira a otros, arriba
    const ver = m.querySelector(".bkver"), st = m.querySelector(":scope > .stack");
    if (ver && st && !m.querySelector(".bkbanner") && !(typeof dmAdmin === "function" && dmAdmin())) { const d = document.createElement("div"); d.className = "vh-ver"; d.append(ver); st.append(d); }
    // sin sesiones hoy
    const sec = m.querySelector(".hsec-hoy");
    if (sec && !sec.querySelector(".srow.hrow, .hallok, .vh-empty")) {
      const p = sec.querySelector(":scope > p.muted");
      if (p) {
        p.outerHTML = `<div class="vh-empty"><div class="t"><b>Hoy no hay sesiones planificadas.</b><span>Se planifican desde la ficha de cada cliente, con «Planificar mes».</span></div><button class="btn" data-act="cl-tab">Ir a mis clientes</button></div>`;
        sec.querySelectorAll(":scope > .hv-hint").forEach(x => x.remove());
      }
    }
  }

  function aplicar() {
    const B = document.body;
    B.classList.toggle("vis-dash", S.view === "panel");
    B.classList.toggle("vis-hoy", S.view === "hoy");
    if (S.view === "panel") dash();
    else if (S.view === "hoy") hoy();
  }

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { aplicar(); } catch (e) { console.error("visual-dash.js", e); } return r; }; })(render);
  if (typeof renderBoard === "function") renderBoard = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { if (S.view === "panel") tarjetas(); } catch (e) { console.error("visual-dash.js", e); } return r; }; })(renderBoard);
  window.DMvisDash = { aplicar, trasHoy };
})();
