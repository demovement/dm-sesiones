/* visual-ficha.js — FASE 3 de la nueva línea visual: la FICHA DEL CLIENTE (se carga justo después de visual-disenar.js).
   Solo cambia el aspecto y la colocación: no toca datos, campos ni base de datos.
   Quitar su <script> de index.html deja la ficha como estaba (con la base de visual.js).

   Cabecera: una franja con iniciales, nombre, etiquetas, meses, entrenos, objetivo del mes y botones; debajo, dos mitades
   desde 1024 px (.vf-med): condición, etiquetas y notas | incidencias, «Para no olvidar» y logros (.vf-der, `derecha()`).
   Pestañas limpias (la activa subrayada). Resumen con menos bordes, «A tener en cuenta» en ámbar suave y el
   objetivo del mes en verde. Sesiones como lista. Evolución con índigo y gris. Ficha en una columna tranquila con
   campos de 16 px. Avisos con los tres colores (rojo actuar, ámbar atención, verde bueno), sin cajas dentro de cajas. */
(function () {
  "use strict";
  if (!document.documentElement.classList.contains("vis")) return; // necesita la base de visual.js

  const css = `
  html.vis{--vf-bad:#b42318;--vf-bad-soft:#fdf0ef}
  @media (prefers-color-scheme:dark){html.vis:not([data-theme="light"]){--vf-bad:#f97066;--vf-bad-soft:#2c1715}}
  html.vis[data-theme="dark"]{--vf-bad:#f97066;--vf-bad-soft:#2c1715}

  /* ---------- cabecera ---------- */
  body.vis-fic #main > .head.fx-id{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto;align-items:start;gap:4px 16px;
    background:var(--surface)!important;border:1px solid var(--line)!important;border-radius:12px!important;box-shadow:none!important;padding:16px!important}
  body.vis-fic #main > .head.fx-id::before,body.vis-fic #main > .head.fx-id::after{display:none!important}
  body.vis-fic .head.fx-id .fx-avatar{width:56px!important;height:56px!important;border-radius:50%!important;background:var(--accent-soft)!important;color:var(--accent)!important;
    border:0!important;box-shadow:none!important;font-family:var(--f-num);font-size:20px!important;font-weight:600;display:grid;place-items:center;outline:0!important}
  body.vis-fic .head.fx-id h1{margin:0 0 4px!important}
  body.vis-fic .head.fx-id h1 input{font-family:var(--f-display)!important;font-size:26px!important;font-weight:700!important;letter-spacing:-.02em;line-height:1.2;padding:0!important;min-height:0!important}
  body.vis-fic .head.fx-id .row.small.muted,body.vis-fic .head.fx-id .fx-meta{display:flex!important;flex-wrap:wrap;align-items:center;gap:4px!important;margin:0 0 4px!important}
  body.vis-fic .head.fx-id .fx-meta > *,body.vis-fic .head.fx-id .fx-fase,body.vis-fic .head.fx-id .pillbtn,body.vis-fic .vf-tag{
    font-size:13px!important;font-weight:600!important;border-radius:999px!important;padding:4px 8px!important;min-height:0!important;line-height:1.5;
    background:var(--surface-2)!important;color:var(--muted)!important;border:0!important;box-shadow:none!important;display:inline-flex;align-items:center;gap:4px}
  body.vis-fic .head.fx-id .fx-fase,body.vis-fic .head.fx-id .pillbtn{background:var(--accent-soft)!important;color:var(--accent)!important}
  body.vis-fic .head.fx-id .fx-fase::before{display:none!important}
  body.vis-fic .head.fx-id .fx-meta .cond{background:var(--warn-soft)!important;color:var(--warn)!important}
  body.vis-fic .head.fx-id .wzbtn{background:var(--surface)!important;color:var(--accent)!important;border:1px solid var(--line)!important;font-size:13px!important;
    min-height:30px!important;padding:4px 8px 4px 4px!important;border-radius:999px!important;box-shadow:none!important}
  body.vis-fic .head.fx-id .hi-chip{display:none!important}
  /* cifras clave */
  .vf-kpis{grid-column:2/-1;display:flex;flex-wrap:wrap;gap:8px 32px;margin-top:4px;padding-top:12px;border-top:1px solid var(--line)}
  .vf-k{display:flex;flex-direction:column;gap:4px;min-width:0}
  .vf-k .v{font-family:var(--f-num);font-size:20px;font-weight:600;line-height:1.05;letter-spacing:-.01em;color:var(--ink)}
  .vf-k .v small{font-size:15px;color:var(--muted);font-weight:500;margin-left:4px}
  .vf-k .l{font-size:13px;color:var(--muted);font-weight:500}
  .vf-k.obj{flex:1 1 220px;max-width:460px}
  .vf-k.obj .v{font-family:var(--f-body);font-size:15px;font-weight:600;line-height:1.3;color:var(--ok);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .vf-k.obj.vacio .v{color:var(--muted);font-weight:500}
  /* botones */
  body.vis-fic #main > .head.fx-id > .row{grid-column:3;grid-row:1;display:flex!important;flex-wrap:wrap;justify-content:flex-end;gap:8px!important;margin:0!important}
  body.vis-fic .head.fx-id > .row .btn[data-act="new-session"]{background:var(--vis-acc-fill)!important;color:var(--vis-acc-fill-ink)!important;border-color:var(--vis-acc-fill)!important}
  body.vis-fic .head.fx-id > .row .fo-fx{background:var(--surface)!important;color:var(--ink)!important;border:1px solid var(--line)!important}
  body.vis-fic .head.fx-id > .row .inc-btn{background:var(--surface)!important;color:var(--vf-bad)!important;border:1px solid var(--line)!important;box-shadow:none!important}
  @media (max-width:900px){
    body.vis-fic #main > .head.fx-id{grid-template-columns:auto minmax(0,1fr);padding:16px!important}
    body.vis-fic .head.fx-id .fx-avatar{width:48px!important;height:48px!important;font-size:17px!important}
    body.vis-fic #main > .head.fx-id > .row{grid-column:1/-1;grid-row:auto;justify-content:stretch}
    body.vis-fic .head.fx-id > .row > *{flex:1 1 auto;justify-content:center}
    .vf-kpis{grid-column:1/-1;gap:8px 24px}
  }
  /* con sesión a la vista en Resumen, el botón principal es el suyo y no el de la cabecera */
  html.vis body.vis-fic[data-vft="res"]:has(.card.now .nb .btn.primary:not([data-act="new-session"])) .head.fx-id > .row .btn[data-act="new-session"]{background:var(--surface)!important;color:var(--ink)!important;border-color:var(--line)!important}
  /* móvil: los mismos datos en menos filas. Entrenador, meses y entrenos en una línea (.vf-lin); etiquetas y botones, una fila cada uno; objetivo en una línea */
  .vf-lin{display:none}
  body.vis-fic .head.fx-id .fx-meta:has(> .vf-comp) > .cmp-meta{display:none!important}
  @media (max-width:760px){
    body.vis-fic #main > .head.fx-id{align-items:center;gap:4px 12px;border:0!important;background:none!important;padding:0!important}
    body.vis-fic .head.fx-id > .row{flex-wrap:nowrap!important} body.vis-fic .head.fx-id > .row > *{padding-left:12px!important;padding-right:12px!important;white-space:nowrap}
    html body.vis-fic .head.fx-id > .row .inc-btn{border-radius:12px;font-size:15px;font-weight:600}
    body.vis-fic #main > .head.fx-id > .vf-id{display:contents}
    body.vis-fic .head.fx-id .fx-avatar{grid-row:1/3}
    body.vis-fic .head.fx-id .vf-id > h1{grid-column:2;margin:0!important;align-self:end}
    body.vis-fic .head.fx-id .vf-id > .vf-lin{display:block;grid-column:2;align-self:start;font-size:13px;line-height:1.4;color:var(--muted)}
    body.vis-fic .head.fx-id .vf-id > *{grid-column:1/-1}
    /* de esa fila solo queda lo que no está ya en la línea ni en «Condición» (titular de una sustitución, compartido) */
    body.vis-fic .head.fx-id .fx-meta > :is([title="Entrenador titular"],.hi-chip),body.vis-fic .head.fx-id .fx-meta:not(:has(> :not([title="Entrenador titular"]):not(.hi-chip):not(.cond):not(.cx-hide))){display:none!important}
    .vf-kpis{margin:0;padding-top:8px} .vf-kpis .vf-k:not(.obj){display:none}
    @media (max-width:360px){body.vis-fic .head.fx-id > .row svg{display:none}body.vis-fic .head.fx-id > .row > *{padding-left:8px!important;padding-right:8px!important}}
    .vf-k.obj{flex-direction:row-reverse;justify-content:flex-end;align-items:baseline;gap:12px;max-width:none} .vf-k.obj .l{flex:none}
  }

  /* ---------- pestañas ---------- */
  body.vis-fic .fx-tabs{background:transparent!important;border:0!important;border-bottom:1px solid var(--line)!important;border-radius:0!important;box-shadow:none!important;
    padding:0!important;gap:4px!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
  body.vis-fic .fx-tabs button{background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;color:var(--muted)!important;
    font-weight:600!important;border-bottom:2px solid transparent!important;margin-bottom:-1px;min-height:44px}
  body.vis-fic .fx-tabs button[aria-selected="true"]{color:var(--accent)!important;border-bottom-color:var(--accent)!important}
  body.vis-fic .fx-tabs button small{background:var(--surface-2)!important;color:var(--muted)!important;font-family:var(--f-num)}
  body.vis-fic .fx-tabs button[aria-selected="true"] small{background:var(--accent-soft)!important;color:var(--accent)!important}
  html.vis body.vis-fic .fx-tabs{background:var(--bg)!important}

  /* ---------- tarjetas (Resumen y bloques) ---------- */
  body.vis-fic #main .card{border-radius:12px!important;box-shadow:none!important;border:1px solid var(--line)!important}
  body.vis-fic #main .hwm > .wm{display:none!important}
  body.vis-fic #main .rz h2,body.vis-fic #main .fcard .fx-tt h2{font-size:17px!important;font-weight:650!important;letter-spacing:-.01em}
  body.vis-fic #main .fcard .fh .fx-tt,body.vis-fic #main .fcard .fh > h2{flex:1 1 auto;min-width:0}
  body.vis-fic #main .fcard .fh .spacer{flex:0 0 0!important;min-width:0!important}
  body.vis-fic #main .tendc .rz-th h2,body.vis-fic #main .tendc h2{flex:1 1 auto;min-width:0}
  body.vis-fic #main .tendc .tdh .spacer{flex:0 0 0!important;min-width:0!important}
  body.vis-fic #main .tendc .tdh .rz-th{flex:1 1 auto!important}
  body.vis-fic #main .fcard .fx-tt small{color:var(--muted)!important;font-weight:500!important}
  body.vis-fic #main .fcard .ficon{background:var(--accent-soft)!important;color:var(--accent)!important;box-shadow:none!important}
  body.vis-fic #main .fcard .ficon svg{color:inherit!important}
  body.vis-fic #main .fcard .fmeta{background:var(--surface-2)!important;color:var(--muted)!important;font-family:var(--f-num)}
  @media (max-width:900px){
    body.vis-fic #main .fcard .fh{gap:4px!important}
    body.vis-fic #main .fcard .fh > h2{flex:1 1 auto;min-width:0;overflow-wrap:anywhere}
    body.vis-fic #main .fcard .fh .fold,body.vis-fic #main .fcard .fh .rz-grip{flex:none!important}
    body.vis-fic #main .fcard .fh .btn.sm{padding-left:8px!important;padding-right:8px!important}
  }
  @media (max-width:480px){body.vis-fic #main .fcard .fh .ficon,body.vis-fic #main .tendc .rz-th > span:first-child,body.vis-fic #main .rz-ah .i,.fi-c > header > svg{display:none!important}}
  body.vis-fic #main .rz-grip,body.vis-fic #main .cdrag{opacity:.45;color:var(--muted)!important}
  body.vis-fic #main .rz-grip:hover,body.vis-fic #main .cdrag:hover,body.vis-fic #main .rz-grip:focus-visible{opacity:1}
  /* Próxima sesión */
  body.vis-fic #main .card.now{background:var(--surface)!important;border:2px solid var(--accent)!important}
  body.vis-fic #main .card.now .btn.ghost{background:var(--surface)!important;border:1px solid var(--line)!important;color:var(--ink)!important}
  body.vis-fic #main .card.now .btn.dangertxt{color:var(--vf-bad)!important;border:0!important;background:none!important}
  /* A tener en cuenta: ámbar suave, sin cajas dentro */
  body.vis-fic #main .rz-aten{background:var(--warn-soft)!important;border-color:transparent!important}
  body.vis-fic #main .rz-aten.ok{background:var(--surface)!important;border-color:var(--line)!important}
  body.vis-fic #main .rz-aten.ok .rz-ah .i{color:var(--ok)!important}
  body.vis-fic #main .rz-aten .rz-ah .i{background:color-mix(in srgb,currentColor 12%,transparent)!important;color:var(--warn)!important;box-shadow:none!important}
  body.vis-fic #main .rz-aten .rz-ah .n{background:var(--warn)!important;color:#fff!important;font-family:var(--f-num)}
  body.vis-fic #main .rz-aten .rz-ab > :not(.nk){background:transparent!important;border:0!important;border-top:1px solid color-mix(in srgb,var(--warn) 22%,transparent)!important;
    border-radius:0!important;box-shadow:none!important;padding:12px 0!important;margin:0!important}
  body.vis-fic #main .rz-aten .rz-ab > :not(.nk):first-of-type{border-top:0!important}
  body.vis-fic #main .rz-aten .zalert{color:var(--ink)}
  /* Tendencias articulares: tarjeta normal */
  body.vis-fic #main .tendc{background:var(--surface)!important;border:1px solid var(--line)!important;border-radius:12px!important;box-shadow:none!important}
  body.vis-fic #main .tendc::before{display:none!important}
  body.vis-fic #main .tendc .tch-i,body.vis-fic #main .tendc .rz-th > span:first-child{background:var(--accent-soft)!important;color:var(--accent)!important}
  /* Plan mes a mes: objetivo del mes en verde */
  body.vis-fic #main .pmv-lp{background:none!important;border:0!important;padding:0!important}
  body.vis-fic #main .pmv-pri{border-left:3px solid var(--ok)!important;background:var(--ok-soft)!important}
  body.vis-fic #main .pmv-pri.vacio{border-left-color:var(--warn)!important;background:var(--warn-soft)!important}
  body.vis-fic #main .pmv-pri label{color:var(--ok)!important}
  body.vis-fic #main .pmv-pri.vacio label{color:var(--warn)!important}
  body.vis-fic #main .pmv-goal{background:none!important;color:var(--ink)!important;padding:0!important;align-items:center;gap:8px}
  body.vis-fic #main .pmv-goal :is(small,span,b,p,div,h3,label){color:inherit}
  body.vis-fic #main .pmv-goal :is(.pmv-gi,svg){color:var(--ok)!important}
  body.vis-fic #main .pmv-goal button{color:var(--ok)!important;background:transparent!important;border-color:color-mix(in srgb,var(--ok) 35%,transparent)!important}
  body.vis-fic #main .pmv-ses{background:none!important;border:0!important;border-radius:0!important;padding:0!important;margin:0}
  /* en el PC, las tarjetas de las cuatro pestañas tienen algo de relieve (lo pidió David, dic. 2026); en móvil y tablet, planos */
  @media (min-width:1024px){
    body.vis-fic #main :is(.vf-med > .cx,.vf-der > .info,.rz > [data-rz],.ev > .ev-c,.ev-k,.fi > .fi-c,.fgrid > .eh-cli,.fgrid > .fcol > .fcard:not([data-card="evolucion"])){box-shadow:0 1px 2px var(--vf-re1),0 10px 28px var(--vf-re2),inset 0 1px 0 var(--vf-re3)!important}
    body.vis-fic #main{--vf-re1:rgba(29,29,27,.12);--vf-re2:rgba(29,29,27,.16);--vf-re3:rgba(255,255,255,.9)}
    ${[':root[data-theme="dark"] body.vis-fic #main{', '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) body.vis-fic #main{'].map((p, i) => p + '--vf-re1:rgba(0,0,0,.5);--vf-re2:rgba(0,0,0,.6);--vf-re3:rgba(255,255,255,.12)}' + (i ? '}' : '')).join('')}
    body.vis-fic #main .rz > .pmv-plan{--vf-re3:rgba(255,255,255,.3)}
  }

  /* ---------- Sesiones: lista limpia ---------- */
  body.vis-fic #main .srowx{border-bottom:1px solid var(--line)}
  body.vis-fic #main .srowx:last-child{border-bottom:0}
  body.vis-fic #main .srow{background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important;padding:12px 4px!important}
  body.vis-fic #main .srow .d{font-family:var(--f-num)!important;font-weight:600!important;color:var(--ink)}
  body.vis-fic #main .srow .t small{font-family:var(--f-num);color:var(--muted)!important}
  body.vis-fic #main .srow .pill{background:transparent!important;border:0!important;padding:0!important;color:var(--muted)!important;font-weight:600}
  body.vis-fic #main .srow .pill.hecha,body.vis-fic #main .srow .pill.ok{color:var(--ok)!important}
  body.vis-fic #main .srow .dot{width:8px!important;height:8px!important}

  /* ---------- Aire: más entre bloques (16) que dentro (8), sin cajas dentro de cajas ---------- */
  body.vis-fic #main :is(.rz,.fgrid,.fgrid > .fcol){gap:16px}
  body.vis-fic #main .fgrid.fx-one > .fcol:not(:has(> :not(.fx-off))){display:none!important}
  body.vis-fic #main .pmv-obj{gap:16px}
  /* Evolución: la pestaña ya lo dice; sus tarjetas van sueltas, sin otra que las envuelva */
  body.vis-fic[data-vft="evo"] #main .fcard[data-card="evolucion"]{overflow:visible;border:0!important;background:none!important;border-radius:0!important}
  body.vis-fic[data-vft="evo"] #main .fcard[data-card="evolucion"] > .fh{position:absolute;width:1px;height:1px;min-height:0;padding:0;overflow:hidden;clip-path:inset(50%)}
  body.vis-fic[data-vft="evo"] #main .fcard[data-card="evolucion"] > .fh button{display:none}
  body.vis-fic[data-vft="evo"] #main .fcard[data-card="evolucion"] > .fb{padding:0}

  /* ---------- Evolución: índigo y gris ---------- */
  body.vis-fic #main .ev-k .v{font-family:var(--f-num)!important;font-weight:600!important}
  body.vis-fic #main .ev-c{box-shadow:none!important;border:1px solid var(--line)!important;background:var(--surface)!important}
  body.vis-fic #main .ev-ch:has(.ev-pt),body.vis-fic #main .ev-c:has(.ev-pt) .ev-leg{--pain:color-mix(in srgb,var(--muted) 78%,var(--surface));--bad:var(--muted)}
  body.vis-fic #main .ev-ch:has(.ev-bar){--ok:var(--accent)}
  body.vis-fic #main .trow .tv{text-align:right;font-variant-numeric:tabular-nums}
  body.vis-fic #main .ev-yl,body.vis-fic #main .ev-xl{font-family:var(--f-num)}
  body.vis-fic #main .ev-c table td:not(:first-child),body.vis-fic #main .ev-c table th:not(:first-child){text-align:right;font-family:var(--f-num);font-variant-numeric:tabular-nums}

  /* ---------- Sesiones: calendario, estímulos, sesiones y diario en una cuadrícula, siempre desplegados ---------- */
  body.vis-fic:is([data-vft="ses"],[data-vft="fic"]) #main .fgrid .fh :is(.fold,.cdrag){display:none!important}
  body.vis-fic:is([data-vft="ses"],[data-vft="fic"]) #main .fgrid .fh{cursor:default;padding-left:16px}
  body.vis-fic[data-vft="ses"] #main .fgrid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;align-items:stretch}
  body.vis-fic[data-vft="ses"] #main .fgrid > .fcol{display:contents!important}
  body.vis-fic[data-vft="ses"] #main .fgrid :is(.eh-cli,.fcard){margin:0;min-width:0}
  body.vis-fic[data-vft="ses"] #main .eh-cli{order:1} body.vis-fic[data-vft="ses"] #main [data-card="sesiones"]{order:2} body.vis-fic[data-vft="ses"] #main [data-card="estimulos"]{order:3} body.vis-fic[data-vft="ses"] #main [data-card="diario"]{order:4}
  body.vis-fic[data-vft="ses"] #main .fcard > .fb > .btn.ghost{width:100%;justify-content:center;margin-top:8px}
  @media (min-width:720px){
    body.vis-fic[data-vft="ses"] #main .fgrid{grid-template-columns:repeat(6,minmax(0,1fr))!important}
    body.vis-fic[data-vft="ses"] #main .fgrid :is(.eh-cli,.fcard){grid-column:1/-1}
    body.vis-fic[data-vft="ses"] #main .fgrid:not(:has(:is([data-card="estimulos"],[data-card="diario"]).fx-off)) :is([data-card="estimulos"],[data-card="diario"]){grid-column:span 3}
  }
  @media (min-width:1024px){
    body.vis-fic[data-vft="ses"] #main [data-card="estimulos"]{order:2}
    body.vis-fic[data-vft="ses"] #main .fgrid:has([data-card="estimulos"]:not(.fx-off)) .eh-cli{grid-column:span 4} body.vis-fic[data-vft="ses"] #main .fgrid [data-card="estimulos"]{grid-column:span 2!important}
    body.vis-fic[data-vft="ses"] #main .fgrid:not(:has(:is([data-card="sesiones"],[data-card="diario"]).fx-off)) :is([data-card="sesiones"],[data-card="diario"]){grid-column:span 3}
    body.vis-fic[data-vft="ses"] #main .fgrid [data-card="sesiones"]{order:3}
  }
  /* en pantalla táctil o justa de ancho, los tres meses necesitan todo el ancho: los días no pueden ser diminutos */
  @media (min-width:1024px) and (max-width:1199px),(min-width:1024px) and (pointer:coarse){
    body.vis-fic[data-vft="ses"] #main .fgrid:has(.fcard) .eh-cli{grid-column:1/-1!important}
    body.vis-fic[data-vft="ses"] #main .fgrid:not(:has(:is([data-card="sesiones"],[data-card="estimulos"]).fx-off)) [data-card="sesiones"]{grid-column:span 4}
    body.vis-fic[data-vft="ses"] #main .fgrid [data-card="diario"]{grid-column:1/-1!important}
  }

  /* ---------- Ficha: por tarjetas (las monta ficha.js) ---------- */
  body.vis-fic[data-vft="fic"] #main .grid2.fgrid{display:block!important}
  body.vis-fic[data-vft="fic"] #main .grid2.fgrid > .fcol{display:flex;flex-direction:column;gap:16px;margin:16px 0 0}
  .fi-orig{display:none!important}
  .fi{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
  body.vis-fic #main .fi-c{margin:0!important;padding:16px!important;min-width:0;display:flex;flex-direction:column;gap:16px}
  .fi-c > header{display:flex;align-items:center;gap:12px;min-height:36px}
  .fi-c > header > svg{flex:none;box-sizing:border-box;width:36px;height:36px;padding:8px;border-radius:8px;background:var(--accent-soft);color:var(--accent)}
  .fi-c > header h2{margin:0;flex:1;min-width:0;font-size:17px;font-weight:650;letter-spacing:-.01em}
  .fi-d,.fi-n{font-size:13px;font-weight:600;color:var(--muted)} .fi-n{color:var(--bad)}
  .fi-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:16px 12px;align-items:start}
  .fi-c label.f{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600;color:var(--muted);min-width:0}
  body.vis-fic #main .fi :is(input:not([type=checkbox]),select,textarea){width:100%;min-height:44px;font-weight:400}
  body.vis-fic #main .fi textarea{min-height:96px;field-sizing:content;line-height:1.45}
  .fi [hidden]{display:none!important}
  /* objetivo: lo primero que hay que tener claro, sobre el índigo de la marca */
  body.vis-fic #main .fi-obj{background:var(--dm-malla,#4341EC)!important;border-color:rgba(255,255,255,.34)!important;color:#fff}
  .fi-obj > header > svg{color:#fff}
  .fi-obj > header h2{color:#fff}
  body.vis-fic #main .fi .fi-obj textarea{flex:1;border:1px solid rgba(255,255,255,.55);background:rgba(18,18,40,.25);color:#fff;font-weight:600;line-height:1.35}
  .fi-obj textarea::placeholder{color:#E4E3FD;opacity:1}
  body.vis-fic #main .fi .fi-obj textarea:focus-visible{outline:2px solid #fff;outline-offset:2px}
  /* cuánto falta por rellenar */
  body.vis-fic #main .fi-est{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:12px 16px}
  .fi-ring{position:relative;width:88px;height:88px;display:grid;place-items:center}
  .fi-ring svg{position:absolute;inset:0} .fi-ring circle{fill:none;stroke:var(--surface-2);stroke-width:9} .fi-ring .v{stroke:var(--accent);stroke-linecap:round} .fi-ring.ok .v{stroke:var(--ok)}
  .fi-ring b{position:relative;font-size:20px;font-variant-numeric:tabular-nums}
  .fi-et h2{margin:0;font-size:17px;font-weight:650} .fi-et p{margin:4px 0 0;font-size:13px;color:var(--muted);line-height:1.4}
  .fi-fal{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:13px;color:var(--muted)}
  .fi-fal button{min-height:36px;padding:0 12px;border:1px solid color-mix(in srgb,var(--warn) 45%,var(--line));border-radius:999px;background:var(--warn-soft);color:var(--ink);font:inherit;font-size:13px;font-weight:600;cursor:pointer}
  .fi-est > .btn{grid-column:1/-1;justify-content:center}
  /* botones en lugar de desplegables */
  .fi-s{min-width:0}
  .fi-sh{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 0 4px;font-size:13px;font-weight:600;color:var(--muted)} .fi-sh small{font-size:13px;font-weight:600;color:var(--ink);text-align:right}
  .fi-seg{display:flex;gap:4px}
  .fi-seg button{flex:1 1 0;min-width:0;min-height:44px;padding:4px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  .fi-seg.niv{flex-wrap:wrap} .fi-seg.niv button{flex:1 1 44px;min-width:44px}
  @media (max-width:1024px),(pointer:coarse){ .fi-fal button{min-height:44px} }
  .fi-seg button:hover{border-color:var(--accent)}
  .fi-seg button.antes{background:var(--accent-soft);border-color:color-mix(in srgb,var(--accent) 35%,var(--line));color:var(--accent)}
  .fi-seg button[aria-pressed="true"]{background:#4341EC;border-color:#4341EC;color:#fff}
  @media (max-width:719px){ .fi-seg.fases{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))} }
  .fi-nv{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px 24px}
  /* salud */
  .fi-ch{display:flex;flex-wrap:wrap;gap:8px}
  .fi-ch > span{display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:0 0 0 12px;border:1px solid color-mix(in srgb,var(--warn) 45%,var(--line));border-radius:12px;background:var(--warn-soft);color:var(--ink);font-size:15px;font-weight:600}
  .fi-ch button{width:44px;height:44px;border:0;background:none;color:var(--muted);font:inherit;font-size:20px;cursor:pointer}
  .fi-no,.fi-z{margin:0;font-size:15px;color:var(--muted)} .fi-z b{color:var(--ink)}
  .fi-add{display:flex;gap:8px} .fi-add input{flex:1;min-width:0}
  /* limitaciones: ámbar lo que manda en la sesión, gris lo que solo hay que vigilar */
  .fi-lim .fi-g{flex:1;align-items:stretch} .fi-lim label.f{padding-left:12px;border-left:3px solid var(--line)} .fi-lim label.f:first-child{border-left-color:var(--warn)}
  .fi-lim label.f textarea{flex:1}
  .fi-ban .flags{grid-template-columns:minmax(0,1fr);gap:4px}
  .fi-ban .flags label{min-height:44px;padding:4px 12px;border:1px solid var(--line);border-radius:8px;font-size:15px;line-height:1.3;cursor:pointer}
  .fi-ban .flags label:has(input:checked){border-color:var(--bad);background:color-mix(in srgb,var(--bad) 10%,var(--surface));font-weight:600}
  .fi-ban .flags input{flex:none;width:20px;height:20px}
  .fi-ban .flags .rev{margin-top:8px;border-style:dashed} .fi-ban .flags .rev:has(input:checked){border-color:var(--ok);border-style:solid;background:var(--ok-soft)} .fi-ban .flags .rev input{accent-color:var(--ok)}
  .fi-not textarea{flex:1}
  body.vis-fic #main .fi .cmp-f{background:none!important;border:0!important;padding:0!important;margin:0!important}
  @media (min-width:720px){
    .fi{grid-template-columns:repeat(6,minmax(0,1fr))} .fi-c{grid-column:1/-1} .fi-obj{grid-column:span 3} .fi-est,.fi-sal,.fi-lim,.fi-equ,.fi-not{grid-column:span 3}
    .fi-ban .flags{grid-template-columns:repeat(2,minmax(0,1fr))}
    .fi-est:first-child,.fi-dep,.fi-equ:last-child,.fi-c:not(.fi-equ) + .fi-not{grid-column:1/-1}
  }
  @media (min-width:1024px){
    .fi-obj,.fi-prog,.fi-niv{grid-column:span 4} .fi-est:not(:first-child),.fi-per,.fi-ban{grid-column:span 2} .fi-ban .flags{grid-template-columns:minmax(0,1fr)}
  }

  /* ---------- avisos de la ficha: verde bueno, ámbar atención, rojo actuar ---------- */
  /* van en la mitad derecha (.vf-der) de la cabecera; a la izquierda, condición, etiquetas y notas (.cx) */
  body.vis-fic .vf-med{grid-column:1/-1;display:grid;gap:12px;min-width:0;margin-top:4px}
  body.vis-fic .vf-med > *{min-width:0}
  body.vis-fic .vf-med > .cx{margin:0;align-content:start}
  .vf-der{display:flex;flex-direction:column;gap:12px} .vf-der:empty{display:none}
  body.vis-fic .vf-der > .info{margin:0!important;border:0!important;border-radius:12px!important;box-shadow:none;padding:16px!important;color:var(--ink)}
  body.vis-fic .vf-der > .info :is(li,.cv-i,.inc-row){background:transparent!important;border:0!important;box-shadow:none!important}
  /* «Para no olvidar»: lo que más pesa de esa mitad */
  body.vis-fic .vf-der > .cv-box{flex:1 0 auto;background:var(--warn-soft)!important;border:1px solid var(--warn)!important}
  body.vis-fic .vf-der .cv-h{gap:8px} body.vis-fic .vf-der .cv-h b{font-size:20px;line-height:1.2} body.vis-fic .vf-der .cv-h svg{color:var(--warn)!important;width:22px;height:22px}
  body.vis-fic .vf-der .cv-box ul{gap:0;margin-top:4px}
  body.vis-fic .vf-der .cv-box li{padding:8px 0!important;border-radius:0} body.vis-fic .vf-der .cv-box li + li{border-top:1px solid color-mix(in srgb,var(--warn) 30%,transparent)!important}
  body.vis-fic .vf-der .cv-box li p{font-size:17px}
  /* logros: una fila; se despliegan con «Ver logros» */
  body.vis-fic .vf-der > .hi-card{background:var(--ok-soft)!important;padding:12px 16px!important}
  .hi-fic .hi-h{flex-wrap:nowrap} .hi-fic .hi-t{flex:1;min-width:0} .hi-fic .hi-t h2{font-size:15px} .hi-fic .hi-t small{display:block;margin-top:4px;font-size:13px;color:var(--muted)} .hi-fic .hi-h .btn{flex:none}
  body.vis-fic .vf-der .hi-msg{background:var(--surface)!important;border:0!important;box-shadow:none!important}
  @media (max-width:760px){body.vis-fic .vf-med > .cx{border-top:1px solid var(--line);padding-top:4px;gap:0}}
  @media (min-width:761px){
    /* el nombre va en una franja sin caja; debajo, las tarjetas */
    body.vis-fic #main > .head.fx-id{background:none!important;border:0!important;padding:0!important;gap:4px 16px;margin-bottom:16px}
    body.vis-fic .head.fx-id .vf-id{display:flex;flex-wrap:wrap;align-items:center;gap:4px} body.vis-fic .head.fx-id .vf-id > h1{flex:1 0 100%} body.vis-fic .head.fx-id .vf-id > .row{margin:0!important}
    body.vis-fic .vf-med{margin-top:8px}
    body.vis-fic .vf-med > .cx{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:12px 16px}
    .vf-kpis{grid-column:1/-1;border:0;padding:0;margin:4px 0 0;gap:4px 24px}
    .vf-k{flex-direction:row;align-items:baseline} .vf-k .v{font-size:15px} .vf-k.obj{flex:0 1 auto;flex-direction:row-reverse;max-width:none;gap:8px} .vf-k.obj .l{flex:none} .vf-k.obj .v{-webkit-line-clamp:1}
  }
  @media (min-width:1024px){
    body.vis-fic .head.fx-id > .vf-id{grid-row:1/3} body.vis-fic .head.fx-id > .fx-avatar{grid-row:1/3}
    .vf-kpis{grid-column:3;grid-row:2;justify-content:flex-end;flex-wrap:nowrap;align-self:center;max-width:620px} .vf-k{white-space:nowrap} .vf-k.obj .v{white-space:normal}
    body.vis-fic .vf-med:has(> .vf-der:not(:empty)){grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
    /* sin nada a la derecha, la tarjeta ocupa todo el ancho y las notas pasan a su mitad derecha */
    body.vis-fic .vf-med:not(:has(> .vf-der:not(:empty))) > .cx{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:32px;grid-template-rows:auto 1fr} body.vis-fic .vf-med:not(:has(> .vf-der:not(:empty))) > .cx > :not(.cx-nt){grid-column:1;align-self:start} body.vis-fic .vf-med:not(:has(> .vf-der:not(:empty))) > .cx > .cx-nt{grid-column:2;grid-row:1/3}
    body.vis-fic .vf-med:has(.hi-l) > .cx{align-self:start} /* logros abiertos: la izquierda no se estira en vacío */
    /* cada nota, en una línea */
    body.vis-fic .cx .nt-i{flex-direction:row;align-items:center;gap:12px} body.vis-fic .cx .nt-i p{flex:1;min-width:0} body.vis-fic .cx .nt-i .nt-m{flex:none;max-width:45%;justify-content:flex-end}
  }
  `;
  const st = document.createElement("style"); st.id = "vis-fic-css"; st.textContent = css; document.head.appendChild(st);

  const on = () => S.view === "cliente" && S.draft && S.draft.scope === "client" && S.draft.data;
  const mesHoy = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };

  function cabecera(c) {
    const head = document.querySelector("#main > .head.fx-id"); if (!head || head.dataset.vf) return;
    head.dataset.vf = "1";
    const meta = head.querySelector(".fx-meta");
    // compartido
    const comp = (c.compartidoCon || []).filter(Boolean);
    if (meta && comp.length && !meta.querySelector(".vf-comp")) meta.insertAdjacentHTML("beforeend", `<span class="vf-tag vf-comp" title="Cliente compartido">Compartido con ${esc(comp.join(", "))}</span>`);
    // cifras clave
    let C = null; try { C = window.DMhitos && DMhitos.contador(c); } catch (e) {}
    const om = (((c.objetivos || {}).mes || {})[mesHoy()] || {}).primario || "";
    const k = [];
    if (C && C.a) k.push(`<div class="vf-k" title="Desde el alta: ${esc(fmt(C.a))}"><span class="v num">${C.meses || "<1"}</span><span class="l">${C.meses === 1 ? "mes" : "meses"} con nosotros</span></div>`);
    if (C) k.push(`<div class="vf-k"${C.completo ? "" : ` title="Entrenos registrados en la app desde el ${esc(fmt(C.desde))}"`}><span class="v num">${C.entrenos}</span><span class="l">${C.entrenos === 1 ? "entreno" : "entrenos"}${C.completo ? "" : " en la app"}</span></div>`);
    k.push(`<div class="vf-k obj${om ? "" : " vacio"}"><span class="v">${om ? esc(om) : "Sin objetivo este mes"}</span><span class="l">Objetivo principal del mes</span></div>`);
    const h1 = head.querySelector("h1"), id = h1 && h1.parentElement;
    if (id && id !== head) { id.classList.add("vf-id"); h1.insertAdjacentHTML("afterend", `<div class="vf-lin">${[c.entrenador ? esc(c.entrenador) : "Sin entrenador", C && C.a ? `${C.meses || "<1"} ${C.meses === 1 ? "mes" : "meses"} con nosotros` : "", C ? `${C.entrenos} ${C.entrenos === 1 ? "entreno" : "entrenos"}${C.completo ? "" : " en la app"}` : ""].filter(Boolean).join(" · ").replace(/<1/g, "&lt;1")}</div>`); }
    if (!head.querySelector(".vf-kpis")) head.insertAdjacentHTML("beforeend", `<div class="vf-kpis">${k.join("")}</div>`);
    // debajo del nombre, dos mitades: condición, etiquetas y notas (etiquetas.js y notas.js) | incidencias, «Para no olvidar» y logros
    if (!head.querySelector(".vf-med")) head.insertAdjacentHTML("beforeend", `<div class="vf-med"><div class="vf-der"></div></div>`);
  }
  // recoge los avisos que otros archivos ponen tras la cabecera (el orden: actuar, recordar, celebrar)
  function derecha() {
    const m = document.getElementById("main"), der = m && m.querySelector(":scope > .head .vf-der"); if (!der) return;
    for (const k of [".inc-card", ".cv-box", ".hi-card"]) { const nv = m.querySelector(":scope > " + k), vj = der.querySelector(":scope > " + k); if (nv) { if (vj) vj.remove(); der.appendChild(nv); } else if (vj) der.appendChild(vj); }
  }

  function aplicar() {
    const B = document.body;
    if (!on()) { B.classList.remove("vis-fic"); delete B.dataset.vft; return; }
    B.classList.add("vis-fic"); B.dataset.vft = S.fxTab || "res";
    cabecera(S.draft.data); derecha();
    // campos de 16 px en la pestaña Ficha (estilo.js reescribe los px de las hojas de estilo, así que va en línea)
    document.querySelectorAll('#main .fcard:is([data-card="contexto"],[data-card="niveles"],[data-card="drive"]) :is(input:not([type=checkbox]):not([type=radio]),select,textarea),#main .fi :is(input:not([type=checkbox]),select,textarea)')
      .forEach(x => { if (x.closest(".fi-obj")) { x.style.setProperty("font-size", "20px", "important"); return; } if (x.style.fontSize !== "17px") x.style.setProperty("font-size", "17px", "important"); });
  }

  const tabPrev = A["fx-tab"];
  if (tabPrev) A["fx-tab"] = function (el) { const r = tabPrev.apply(this, arguments); try { document.body.dataset.vft = S.fxTab || "res"; } catch (e) {} return r; };

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { aplicar(); } catch (e) { console.error("visual-ficha.js", e); } return r; }; })(render);
  window.DMvisFic = { aplicar, derecha };
})();
