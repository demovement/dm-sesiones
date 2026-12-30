/* visual-dash.js — FASE 4 de la nueva línea visual: FASES y HOY (se carga justo después de visual-ficha.js).
   Solo cambia el aspecto y la colocación: no toca datos, campos ni base de datos.
   Quitar su <script> de index.html deja el Dashboard y Hoy como estaban (con la base de visual.js).

   Fases (vista «panel», dentro de Clientes desde la fase 5 de UX): tarjetas limpias: punto de estado, nombre, READ/AFS y UN
   dato clave (el aviso más importante o la última sesión); los compartidos llevan una marca discreta. Columnas de fase con
   título y número. La cabecera y los filtros, comunes con Lista, están en index.html (clVista, clFiltros).
   Hoy (fase 1 de UX, dic. 2026): arriba la tarjeta «Siguiente» (.vh-sig: cliente, qué tener en cuenta, última vez y un
   solo botón lleno, `vh-reg`); al lado o debajo, «Después» (.vh-des) con el resto; «Ordenar» (`vh-ord`, S.vhOrd) enseña la lista entera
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
  body.vis-hoy #main > :is(.row:first-child,.ce-seg + .row,.esq-hoy) h1{font-size:15px;font-weight:600;color:var(--muted);letter-spacing:0}
  body.vis-hoy .bkver{white-space:nowrap}
  body.vis-hoy .bkver select{white-space:normal}
  body.vis-hoy .hsec{border:0!important;background:none!important;box-shadow:none!important;padding:0!important}
  body.vis-hoy .hsec.hv2 h2,body.vis-hoy .hsec-week > .row h2{font-size:17px;font-weight:650}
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
  /* la misma malla que «Plan mes a mes» (--dm-malla, plan.js): lo único con fondo de color de la pantalla */
  .vh-sig{display:flex;flex-direction:column;border-radius:12px;background:var(--dm-malla,#4341EC);color:#fff;padding:16px}
  .vh-cab{display:flex;justify-content:space-between;gap:8px;font-size:13px;font-weight:650}
  .vh-cab span + span{font-weight:500}
  .vh-tira{display:flex;gap:4px;margin:8px 0 16px} .vh-tira i{flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.28)} .vh-tira .h{background:#fff} .vh-tira .a{background:#C9C8FF}
  .vh-qn{display:flex;align-items:center;gap:16px} .vh-qn > div{min-width:0;flex:1}
  .vh-ini{flex:none;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:#fff;color:#3432C8;font-size:20px;font-weight:700}
  .vh-pl2{display:grid;gap:12px 32px;margin-top:16px}
  .vh-res{margin:0;font-size:15px} @media (min-width:900px){.vh-res{display:none}} @media (max-width:899px){.vh-ses{display:none}}
  .vh-ses h3{margin:0 0 4px;font-size:13px;font-weight:650} .vh-ses ol{list-style:none;margin:0;padding:0} .vh-ses li{display:flex;justify-content:space-between;gap:12px;padding:8px 0;font-size:15px;border-top:1px solid rgba(255,255,255,.28)} .vh-ses li span:first-child{min-width:0;overflow-wrap:anywhere} .vh-ses li span + span{flex:none;font-size:13px;line-height:20px}
  .vh-sig h2{color:#fff!important;margin:0 0 4px!important;font-size:26px!important;font-weight:700!important;line-height:1.2;overflow-wrap:anywhere}
  .vh-sub{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;font-size:15px}
  html body.vis-hoy .vh-sub .hv-ses{font-size:15px;color:#fff;flex:0 1 auto!important;margin:0!important;padding:0;text-align:left;white-space:normal;overflow:visible;max-width:100%}
  html body.vis-hoy .vh-sub .hv-pf{background:#fff;color:#3432C8} html body.vis-hoy .vh-sub .hv-ph{color:#fff}
  .vh-ojo{padding:12px;border-radius:12px;background:var(--surface);color:var(--ink);font-size:15px}
  .vh-ojo > b{display:flex;gap:4px;align-items:center;color:var(--warn);font-size:15px}
  .vh-ojo ul{list-style:none;margin:0;padding:0}
  .vh-ojo li{display:flex;align-items:center;gap:8px;margin-top:4px;overflow-wrap:anywhere}
  .vh-ojo li > span{flex:1;min-width:0;white-space:pre-line}
  .vh-ojo li .btn{flex:none}
  .vh-ult{margin:0;font-size:15px;overflow-wrap:anywhere}
  .vh-bt{display:flex;gap:8px;margin-top:auto;padding-top:16px}
  html body.vis-hoy .vh-bt .btn{background:transparent!important;border:1px solid #fff!important;color:#fff!important} html body.vis-hoy .vh-bt .btn.primary{background:#fff!important;color:#3432C8!important}
  .vh-sig :focus-visible{outline:2px solid #fff!important;outline-offset:2px!important} .vh-ojo :focus-visible{outline-color:var(--accent)!important}
  .vh-bt .btn{flex:1;min-height:48px;justify-content:center;text-align:center}
  .vh-bt .btn.primary{flex:3}
  .vh-des{min-width:0;border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:0 8px 8px} .vh-des:not(:has(> :not([hidden]))){display:none}
  .vh-des > :is(p,.hdone){margin:8px 0 0}
  html body.vis-hoy .vh-des :is(.hlist,.hvlist){border:0;border-radius:0;background:none}
  .vh-des > .vh-h{display:flex;align-items:center;gap:12px;margin:8px 0 4px;padding:0 8px}
  .vh-des > .vh-h h2{margin:0;flex:1}
  .vh-lk{border:0;background:none;font:inherit;font-size:15px;font-weight:650;color:var(--accent);min-height:44px;min-width:44px;padding:0 4px;cursor:pointer}
  body.vis-hoy .hsec-hoy:not(.vh-ordena) :is(.hgrip,.hv-hint,.hwrap.vh-es){display:none!important}
  body.vis-hoy .hsec-hoy:has(> .vh-sig){display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
  @media (min-width:900px){ body.vis-hoy .hsec-hoy.vh-dos{grid-template-columns:minmax(0,2fr) minmax(300px,1fr)} .vh-pl2.dos{grid-template-columns:minmax(0,1fr) minmax(0,1fr)} }
  body.vis-hoy #main > .stack{gap:16px}
  /* «Siguiente» mide lo que ocupa; con un día largo, «Cuando tengas un momento» sube a su lado de «Después» (reparte) */
  body.vis-hoy .hsec-hoy.vh-dos:is(.vh-mide,.vh-corta){align-items:start}
  .vh-mide .vh-mom .bt-d,.vh-mom.vh-mide .bt-d{display:none}
  @media (min-width:900px){
    body.vis-hoy .hsec-hoy.vh-alta{grid-template-rows:auto 1fr} .vh-alta > .vh-des{grid-column:2;grid-row:1/3} .vh-alta > .vh-mom{grid-column:1;grid-row:2;display:flex;flex-direction:column} .vh-alta > .vh-mom > .bt{flex:1}
    .vh-alta.vh-corta > .vh-mom > .bt{flex:none}
  }
  @media (min-width:1024px){ .vh-mom.vh-a2 .bt-t{grid-column:span 6} .vh-mom.vh-a2 .bt-u{grid-column:1/-1} }
  @media (max-width:1024px),(pointer:coarse){ html body.vis-hoy .vh-des .hdone{min-height:44px} }
  /* tarjetas con un dato (.bt): las usan «Cuando tengas un momento» y Centro. En el ordenador, 12 columnas y cada fila llena (\`anchos\`); si no, de dos en dos */
  .bt{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;grid-auto-flow:dense}
  .bt-t{min-width:0;display:flex;flex-direction:column;align-items:flex-start;border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:12px;overflow-wrap:anywhere}
  .bt-t.on{border-color:var(--accent)} .bt-u,.bt-d{grid-column:1/-1}
  .bt-t:has(> button:only-child){padding:0} .bt-t > button:only-child{flex:1;width:100%;display:flex;flex-direction:column;align-items:flex-start;padding:12px;border:0;border-radius:12px;background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
  .bt-t .n{font-family:var(--f-num);font-size:26px;font-weight:700;line-height:1.2} .bt-t b{font-size:15px;font-weight:650;line-height:1.3} .bt-t small{margin-top:4px;font-size:13px;line-height:1.4;color:var(--muted)} .bt-t small b{font-size:inherit}
  .bt-t i,.bt-t .ce-e,.bt-t > .btn{margin-top:auto} .bt-t i{padding-top:8px;font-style:normal;font-size:15px;font-weight:650;color:var(--accent)} .bt-t .ce-e{padding-top:8px}
  .bt-t > .btn{min-height:44px;width:100%;justify-content:center} .bt-t > small + .btn,.bt-t > b + .btn{margin-top:auto} .bt-t > :nth-last-child(2):not(.n){margin-bottom:12px}
  .bt-d{min-width:0;border:1px solid var(--accent);border-radius:12px;background:var(--surface);padding:4px;overflow:hidden}
  @media (min-width:1024px){ .bt{grid-template-columns:repeat(12,minmax(0,1fr));gap:16px} .bt-u{grid-column:auto} .bt-t{padding:16px} .bt-t > button:only-child{padding:16px} .bt-w3{grid-column:span 3} .bt-w4{grid-column:span 4} .bt-w6{grid-column:span 6} .bt-w12{grid-column:span 12} }
  .vh-mom > .cab .cab-i{background:var(--surface)}
  .vh-mom .bt-d{padding:0;border:0;background:none;overflow:visible} .vh-mom .bt-d .hsec-pend > h2{display:none}
  .vh-sc{border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:0 12px} .vh-sc:has([aria-expanded="true"]){padding-bottom:12px}
  html body.vis-hoy .vh-sc .vh-sem{border:0;min-height:52px} html body.vis-hoy .vh-sc > :is(.hsec-week,.eh-eq){margin:0!important;border:0!important;padding:0!important;background:none!important}
  /* lo que puede esperar y la semana */
  .vh-pl{display:flex;align-items:center;gap:12px;width:100%;min-height:64px;padding:8px 0;border:0;border-top:1px solid var(--line);background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
  .vh-pl > span:first-child{flex:1;min-width:0}
  .vh-pl b{display:block;font-size:15px;font-weight:650}
  .vh-pl small{display:block;font-size:13px;color:var(--muted);overflow-wrap:anywhere}
  .vh-pl i{font-style:normal;font-weight:650;color:var(--accent);flex:none}
  .vh-x > *,.vh-x .fx-av{margin:0!important} .vh-x > * + *{margin-top:12px!important}
  .vh-urg{display:flex;align-items:center;gap:12px;margin:12px 0 0;padding:12px 12px;border:1px solid var(--bad);border-radius:12px;background:var(--surface)}
  .vh-urg > span{flex:1;min-width:0;overflow-wrap:anywhere}
  .vh-urg b{display:flex;align-items:center;gap:4px;font-size:15px;font-weight:650;color:var(--bad)}
  .vh-urg small{display:block;font-size:15px;color:var(--ink)}
  .vh-urg .btn{flex:none;min-height:44px}
  .vh-des > .vh-urg{margin:8px 0 0}
  .vh-sem[aria-expanded="false"] + :is(.hsec-week,.eh-eq){display:none!important}
  body.vis-hoy .vh-ver{margin-top:4px}
  /* sin sesiones hoy */
  /* semana */
  body.vis-hoy .hsec-week{margin-top:4px}
  body.vis-hoy .hsec-week .week{border:1px solid var(--line);border-radius:12px;background:var(--surface);overflow:hidden}
  body.vis-hoy .hsec-week .wday{background:var(--surface);box-shadow:none}
  body.vis-hoy .hsec-week .wday.today{background:var(--accent-soft)}
  body.vis-hoy .bdays{border:1px solid var(--line);border-radius:12px;background:var(--surface);box-shadow:none}
  body.vis-hoy .vh-des .srow.hrow{padding:8px!important;gap:8px!important}
  body.vis-hoy .vh-des .hv-l2{flex-wrap:wrap}
  body.vis-hoy .vh-des .hv-l2 > .hv-ses{flex-basis:100%;margin-left:0;padding-left:0;text-align:left}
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
  const ini = c => String((c && c.nombre) || "").trim().split(/\s+/).slice(0, 2).map(w => w[0] || "").join("").toUpperCase();
  // cuántas de 12 columnas ocupa cada tarjeta para que todas las filas queden llenas
  function anchos(n) { if (n < 5) return Array(n).fill(12 / (n || 1)); if (n === 5) return [4, 4, 4, 6, 6]; let b = 0; while ((n - 3 * b) % 4) b++; return [...Array(n - 3 * b).fill(3), ...Array(3 * b).fill(4)]; }
  const bloquesDe = s => (s.bloques || []).filter(b => b.activo !== false && (b.items || []).some(i => i.ejercicio || i.ejemplos || i.cat)).map(b => [b.nombre || "Bloque", b.items.filter(i => i.ejercicio || i.ejemplos || i.cat).length]);
  function tarjetaSig(s, fila, quedan, hechas) {
    const c = S.clients[s.clientId] || {}, u = lastNoteFor(c.id, s.fecha, s.id), r = (u && u.s.registro) || {}, vacia = modo(s) === "disenar" && !fino();
    const conEj = (s.bloques || []).some(b => b.activo !== false && (b.items || []).length), reg = conEj && !vacia;
    const T = [...zAct(c).map(z => `<li><span>Zona afectada: ${esc(z.zona)}</span></li>`),
      ...notasDe(c).map(x => `<li><span>${esc(x.txt)}</span><button type="button" class="btn sm" data-act="nt-ok" data-cid="${esc(c.id)}" data-id="${esc(x.id)}" aria-label="Solucionado: ${esc(x.txt)}">Solucionado</button></li>`),
      ...(window.DMcom && DMcom.deFicha ? DMcom.deFicha(c) : []).map(x => `<li><span>${esc(x.txt)}</span><button type="button" class="btn sm" data-act="cm-hecho" data-cid="${esc(c.id)}" data-id="${esc(x.id)}" aria-label="Hecho: ${esc(x.txt)}">Hecho</button></li>`),
      ...(u && u.prox ? [`<li><span>Apuntado para hoy: ${esc(u.prox)}</span></li>`] : [])];
    const ult = u ? [n(r.rpe) !== null ? `RPE ${r.rpe}` : "", n(r.evaFin) !== null ? `EVA final ${r.evaFin}` : "", u.nota && u.nota !== u.prox ? u.nota : ""].filter(Boolean).join(" · ") : "";
    const sub = [...fila.querySelectorAll(".hv-pf,.hv-ph,.hv-ses")].map(x => x.outerHTML).join("");
    const el = document.createElement("section"); el.className = "vh-sig"; el.setAttribute("aria-label", "Siguiente sesión");
    const B = bloquesDe(s), tot = quedan + hechas, izq = `${T.length ? `<div class="vh-ojo"><b>${OJO}Ten en cuenta</b><ul>${T.join("")}</ul></div>` : ""}${u ? `<p class="vh-ult"${T.length ? ' style="margin-top:12px"' : ""}>La última vez (${esc(fmt(u.s.fecha))})${ult ? `: ${esc(ult.length > 180 ? ult.slice(0, 179) + "…" : ult)}` : ""}</p>` : ""}${reg ? "" : `<p class="vh-ult">Esta sesión todavía no tiene ejercicios.</p>`}`;
    const der = B.length ? `<p class="vh-res">${pl(B.length, "bloque", "bloques")} · ${pl(B.reduce((a, x) => a + x[1], 0), "ejercicio", "ejercicios")}</p><div class="vh-ses"><h3>La sesión</h3><ol>${B.map(([n, k]) => `<li><span>${esc(n)}</span><span>${pl(k, "ejercicio", "ejercicios")}</span></li>`).join("")}</ol></div>` : "";
    el.innerHTML = `<div class="vh-cab"><span>Siguiente</span><span>${quedan === 1 ? "La última de hoy" : `Quedan ${quedan}`}</span></div>${tot > 1 ? `<div class="vh-tira" role="img" aria-label="${pl(hechas, "sesión hecha", "sesiones hechas")} de ${tot}">${Array.from({ length: Math.min(tot, 16) }, (_, i) => `<i${i < hechas ? ' class="h"' : i === hechas ? ' class="a"' : ""}></i>`).join("")}</div>` : ""}
      <div class="vh-qn"><span class="vh-ini" aria-hidden="true">${esc(ini(c))}</span><div><h2>${esc(c.nombre || "")}</h2><div class="vh-sub">${sub}</div></div></div>
      ${izq || der ? `<div class="vh-pl2${der && (T.length || ult) ? " dos" : ""}">${izq ? `<div>${izq}</div>` : ""}${der}</div>` : ""}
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
    if (P.length > 1) des.insertAdjacentHTML("afterbegin", `<div class="vh-h"><span class="cab-i" aria-hidden="true">${window.DMicon ? DMicon("users", 20) : ""}</span><h2>${S.vhOrd ? "Orden de hoy" : "Después"}</h2><button type="button" class="vh-lk" data-act="vh-ord">${S.vhOrd ? "Hecho" : "Ordenar"}</button></div>`);
    else if (F.length === 1) des.querySelectorAll(".hlist").forEach(x => { x.hidden = true; });
    sec.classList.toggle("vh-ordena", !!S.vhOrd); sec.classList.toggle("vh-dos", P.length > 1 || F.length > 1 || !!des.querySelector(".hdone"));
    const hd = des.querySelector(".hdone"), nd = hd ? +((hd.textContent.match(/\d+/) || [0])[0]) : F.filter(b => (S.sessions[b.dataset.id] || {}).estado === "hecha").length;
    sec.append(tarjetaSig(S.sessions[P[0].dataset.id], P[0], P.length, nd), des);
  }
  function momento(m) {
    const st = m.querySelector(":scope > .stack"), sec = m.querySelector(".hsec-hoy"); if (!st || !sec || st.querySelector(".vh-mom")) return;
    const pen = st.querySelector(".hsec-pend"), nP = pen ? pen.querySelectorAll(".srow.hrow").length : 0;
    const bd = m.querySelector(":scope > .bdays"); if (bd) bd.remove(); // próximos cumpleaños: dentro del recuadro, con los logros
    const L = [...(window.DMina ? DMina.lineas() : []), ...(window.DMdh ? DMdh.lineas(bd) : []), ...(window.DMcubrir && DMcubrir.lineas ? DMcubrir.lineas() : [])];
    if (nP) L.unshift({ t: `${pl(nP, "sesión pasada", "sesiones pasadas")} sin registrar`, s: "", b: `<button type="button" class="btn" data-act="vh-mom" aria-expanded="${!!S.vhMom}" aria-label="${S.vhMom ? "Cerrar" : "Ver"}: sesiones pasadas sin registrar">${S.vhMom ? "Cerrar" : "Ver"}</button>`, x: S.vhMom ? pen : "" });
    if (!L.length) { if (pen) pen.remove(); return; }
    const d = document.createElement("section"), W = anchos(L.length), num = t => { const x = /^(\d+) (.+)$/.exec(t); return x ? `<span class="n">${x[1]}</span><b>${esc(x[2].charAt(0).toUpperCase() + x[2].slice(1))}</b>` : `<b>${esc(t)}</b>`; }; d.className = "vh-mom"; d.setAttribute("aria-label", "Cuando tengas un momento");
    d.innerHTML = `${cab("history", "Cuando tengas un momento")}<ul class="bt">${L.map((x, i) => `<li class="bt-t bt-w${W[i]}${i === L.length - 1 && L.length % 2 ? " bt-u" : ""}${x.x ? " on" : ""}">${num(x.t)}${x.s ? `<small>${x.s}</small>` : ""}${x.b}</li>${x.x ? `<li class="bt-d vh-x">${typeof x.x === "string" ? x.x : ""}</li>` : ""}`).join("")}</ul>`;
    if (pen) { if (S.vhMom) d.querySelector(".vh-x").append(pen); else pen.remove(); }
    sec.after(d);
  }
  // que ninguna tarjeta quede vacía para igualar a la de al lado: mide y elige dónde va «Cuando tengas un momento»
  const pc = matchMedia("(min-width:900px)");
  function reparte() {
    const sec = document.querySelector("#main .hsec-hoy.vh-dos"); if (S.view !== "hoy" || !sec || !sec.offsetParent) return;
    const sig = sec.querySelector(":scope > .vh-sig"), des = sec.querySelector(":scope > .vh-des"), mom = document.querySelector("#main .vh-mom"); if (!sig || !des) return;
    let alta = false, a2 = false, corta = false;
    if (pc.matches) {
      const alto = el => el.getBoundingClientRect().height, era = sec.className, eraM = mom && mom.className; sec.classList.remove("vh-corta"); sec.classList.add("vh-mide");
      const W = sig.getBoundingClientRect().width, hs = alto(sig), hd = alto(des); let falta = hd - hs;
      if (falta > 40 && mom) {
        mom.style.width = W + "px"; mom.classList.add("vh-mide"); const con = dos => { mom.classList.toggle("vh-a2", dos); return hd - hs - 16 - alto(mom); }, uno = W >= 760 ? con(false) : Infinity, par = con(true);
        a2 = Math.abs(par) < Math.abs(uno); const r = a2 ? par : uno; if (Math.abs(r) < falta) { alta = true; falta = r; }
        mom.style.width = "";
      }
      sec.className = era; if (mom) mom.className = eraM;
      corta = alta ? Math.abs(falta) > 120 || !!mom.querySelector(".bt-d") : falta > 40;
    }
    sec.classList.toggle("vh-alta", alta); sec.classList.toggle("vh-corta", corta);
    if (!mom) return; mom.classList.toggle("vh-a2", alta && a2);
    if (alta !== (mom.parentNode === sec)) { const f = mom.contains(document.activeElement) && document.activeElement; if (alta) sec.append(mom); else sec.after(mom); if (f) f.focus({ preventScroll: true }); }
  }
  const mira = window.ResizeObserver ? new ResizeObserver(reparte) : null; // letra, ancho de la ventana, volver de Centro…
  function repartir() { reparte(); if (!mira) return; mira.disconnect(); document.querySelectorAll("#main .hsec-hoy, #main .vh-des").forEach(x => mira.observe(x)); }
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
    const sc = document.createElement("section"); sc.className = "vh-sc"; w.before(sc); sc.append(w);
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
    if (sec && !sec.querySelector(".srow.hrow, .hallok, .nohay")) {
      const p = sec.querySelector(":scope > p.muted");
      if (p) {
        p.outerHTML = vacio("Hoy no hay sesiones planificadas.", "cl-tab", "Ir a mis clientes");
        sec.querySelectorAll(":scope > .hv-hint").forEach(x => x.remove());
      }
    }
  }

  function aplicar() {
    const B = document.body;
    B.classList.toggle("vis-dash", S.view === "panel");
    B.classList.toggle("vis-hoy", S.view === "hoy");
    if (S.view === "panel") dash();
    else if (S.view === "hoy") { hoy(); repartir(); }
  }

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { aplicar(); } catch (e) { console.error("visual-dash.js", e); } return r; }; })(render);
  if (typeof renderBoard === "function") renderBoard = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { if (S.view === "panel") tarjetas(); } catch (e) { console.error("visual-dash.js", e); } return r; }; })(renderBoard);
  window.DMvisDash = { aplicar, trasHoy, anchos, reparte };
})();
