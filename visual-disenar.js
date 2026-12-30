/* visual-disenar.js — FASE 2 de la nueva línea visual: pantalla Diseñar (se carga justo después de visual.js).
   Solo cambia el aspecto y la colocación: no toca datos, campos ni base de datos.
   Quitar su <script> de index.html deja Diseñar como estaba (con la base de visual.js).

   En el móvil la franja de arriba (sesion.js) hace de cabecera y «Objetivo de hoy» es una línea que se abre al tocarla
   (`vd-obj`, `S.vdObj`). Cada bloque enseña nombre, minutos y ejercicios; lo demás (medir EVA o fatiga, criterio, descanso,
   tipo, orden y borrar) se abre con su «⋯» (`vd-blk`, `S.vdB` = bloque abierto) y, cerrado, lo que esté puesto se lee en `.vd-bs`.
   De arriba abajo: la franja con el cliente · DOS MITADES (`mitades()`): a la izquierda objetivos y «Notas a tener en
   cuenta» (lo anotado en sala las últimas sesiones, `apuntes()`; notas para diseñar; y «Ojo», que reúne zonas,
   calendario, pendientes, compartido y logros), a la derecha las reglas de la plantilla · bloques con punto de
   color, minutos y descanso (con sitio, `dos()`: a la derecha «Así queda», la sesión entera con ese bloque marcado) · UNA LÍNEA por ejercicio (A1 · nombre · indicación · pauta en etiquetas); al tocarla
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

  /* arriba, dos mitades: objetivos y notas a la izquierda; reglas de la plantilla a la derecha (sin reglas: objetivos | notas) */
  .vd-top{display:grid;gap:16px;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-areas:"obj not"}
  .vd-top.con-reg{grid-template-areas:"obj reg" "not reg";grid-template-rows:auto 1fr}
  /* pocas reglas (mide()): a la derecha del objetivo, y las notas a todo el ancho con los apuntes en su propia columna */
  .vd-top.con-reg.corta{grid-template-areas:"obj reg" "not not";grid-template-columns:minmax(0,3fr) minmax(0,2fr);grid-template-rows:none}
  .vd-top.corta .vd-ap:has(ul):has(p){display:grid;grid-template-columns:auto minmax(0,1fr) minmax(0,1fr);column-gap:16px;align-items:start}
  .vd-top.corta .vd-ap:has(ul):has(p) > :is(b,p){grid-column:1/3}
  .vd-top.corta .vd-ap:has(p) > ul{grid-column:3;grid-row:1/span 5;margin:0}
  .vd-top.corta .vd-ap:has(ul):has(p) > .vd-nmas{grid-column:1;margin:0}
  .vd-top.corta .vd-ap:has(ul):has(p) > :is(.inc-mini,.inc-ok){justify-self:start}
  .vd-top > *{margin:0!important;min-width:0}
  .vd-top > .card.stack{grid-area:obj;padding:4px 16px 16px;gap:4px}
  .vd-reg{grid-area:reg;padding:16px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}
  .vd-reg h3,.vd-not h3{margin:0;font-size:17px;font-weight:700;line-height:1.3;flex:1}
  .vd-reg ul{margin:12px 0 0;padding:0;list-style:none;font-size:15px;line-height:1.45}
  .vd-reg li{padding:8px 0;border-top:1px solid var(--line)}
  .vd-reg li:first-child{border-top:0;padding-top:0}
  .vd-reg > button{display:none;align-items:center;gap:8px;width:100%;min-height:44px;padding:0;border:0;background:none;color:var(--ink);font:inherit;font-size:15px;font-weight:700;text-align:left;cursor:pointer}
  .vd-reg > button span{flex:1}
  .vd-reg > button small{font-size:13px;font-weight:500;color:var(--muted)}
  .vd-reg > button svg{color:var(--muted)} .vd-reg > button[aria-expanded="true"] svg{transform:rotate(180deg)}
  .vd-not{grid-area:not;padding:8px 16px;border:1px solid color-mix(in srgb,var(--warn) 45%,var(--line));border-radius:12px;background:var(--warn-soft)}
  .vd-nh{display:flex;align-items:center;gap:8px;min-height:44px}
  .vd-nh .btn{flex:none;min-height:44px}
  .vd-ap + .vd-ap{margin-top:12px;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--warn) 25%,transparent)}
  .vd-ap > b{display:block;font-size:13px;font-weight:600;color:var(--muted)}
  .vd-ap > p{margin:4px 0 0;font-size:17px;font-weight:600;line-height:1.4;overflow-wrap:anywhere;white-space:pre-wrap}
  .vd-ap > p + p{font-size:15px;font-weight:400}
  .vd-ap ul{margin:4px 0 0;padding:0;list-style:none}
  .vd-ap li{padding:4px 0;font-size:15px;line-height:1.4;overflow-wrap:anywhere}
  .vd-ap li small{margin-right:8px;font-size:13px;color:var(--muted)}
  .vd-ap .vd-nmas{margin-right:16px}
  .vd-nmas{border:0;background:none;padding:0;min-height:44px;color:var(--accent);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  .vd-nada{margin:0;font-size:15px;color:var(--muted)}
  .vd-not:has(.nt-ses,.vd-av) .vd-nada{display:none}
  .vd-not:not(:has(.vd-ap,.nt-ses,.vd-av)){border-color:var(--line);background:var(--surface);padding-bottom:16px}
  .vd-not .nt-ses{margin:8px 0 0;padding:0;border:0;border-radius:0;background:none}
  .vd-not .nt-sh{display:none}
  .vd-not .nt-ses ul{margin:0;gap:0}
  .vd-not .nt-ses li{padding:8px 0;border:0;border-top:1px solid color-mix(in srgb,var(--warn) 25%,transparent);border-radius:0;background:none}

  /* editar y ver a la vez: el bloque a la izquierda y la sesión entera a la derecha (dos(); solo «Bloque a bloque» y con sitio) */
  .vd-qd{display:none}
  .vd-dos.on{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:16px;align-items:start}
  .vd-dos.on > *{min-width:0}
  .vd-dos.on .vd-qd{display:block;position:sticky;overflow:auto;overscroll-behavior:contain;padding:16px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}
  .vd-qh{display:flex;align-items:baseline;gap:8px;margin:0 0 8px}
  .vd-qh h3{margin:0;font-size:17px;font-weight:700;line-height:1.3}
  .vd-qh small{font-size:13px;color:var(--muted)}
  .vd-qd .vd-res{gap:4px}
  .vd-qd .vd-res > section{position:relative;margin:0 -8px;padding:8px;border-radius:8px}
  .vd-qd .vd-res > section.cur{background:var(--accent-soft)}
  .vd-qd section.cur .vd-rx span:not(.h){background:var(--surface)}
  .vd-qd .vd-sum{grid-template-columns:28px minmax(0,1fr) auto}
  .vd-qd .vd-rx{max-width:170px}
  .vd-qd button.vd-rb{width:100%;padding:0;border:0;background:none;color:var(--ink);font-family:inherit;text-align:left;cursor:pointer}
  .vd-qd button.vd-rb::after{content:"";position:absolute;inset:0;border-radius:8px}
  .vd-qd button.vd-rb:focus-visible{outline:0} .vd-qd button.vd-rb:focus-visible::after{outline:2px solid var(--accent);outline-offset:-2px}
  /* con la sesión al lado, un ejercicio abierto se edita en filas, con su nombre encima de cada casilla */
  .vd-lb{display:none}
  body.vis-dis #main .vd-dos.on .ihead{display:none!important}
  body.vis-dis #main .vd-dos.on .item.vd-e:not(.wline){position:relative;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;padding:52px 12px 12px}
  #main .vd-dos.on .item.vd-e:not(.wline) > *{order:7;grid-column:1/-1}
  #main .vd-dos.on .item.vd-e:not(.wline) > .n{position:absolute;top:8px;left:8px}
  #main .vd-dos.on .item.vd-e:not(.wline) > .acts{position:absolute;top:4px;right:8px}
  #main .vd-dos.on .item.vd-e:not(.wline) > :is(.c-cat,.c-pat){order:1;grid-column:span 3}
  #main .vd-dos.on .item.vd-e:not(.wline) > .c-ej{order:2}
  #main .vd-dos.on .item.vd-e:not(.wline) > :is(.c-ser,.c-rep,.c-car){order:4;grid-column:span 2}
  #main .vd-dos.on .item.vd-e:not(.wline) > :is(.c-rpe,.c-des){order:6;grid-column:span 3}
  #main .vd-dos.on .item.vd-e:not(.wline) > .vd-lb{display:block;order:3;grid-column:span 2;margin-bottom:-4px;font-size:13px;color:var(--muted)}
  #main .vd-dos.on .item.vd-e:not(.wline) > .vd-lb.b{order:5;grid-column:span 3}
  #main .vd-dos.on .item.vd-e:not(.wline) > .na{display:none}
  @media (max-width:1024px),(pointer:coarse){#main .vd-dos.on .item.vd-e .vd-ok,#main .vd-dos.on .item.vd-e .hist button{min-height:44px} html.vis #main .vd-dos.on .item.vd-e .stpb{min-width:44px!important}}
  body.vis-dis #main .vd-dos.on .items.lay-met .item.wline{grid-template-columns:24px 72px minmax(0,1fr) 56px 100px} #main .vd-dos.on .item.wline .we{font-size:15px}
  @media (hover:hover){.vd-qd .vd-res > section:not(.cur):hover{background:var(--surface-2)}}

  .vd-fs{display:block;font-size:13px;font-weight:500;color:var(--muted)}
  .vd-obj{display:none;align-items:center;gap:8px;width:100%;min-height:48px;padding:4px 0;border:0;border-top:1px solid var(--line);background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
  .vd-obj > span{flex:1;min-width:0}
  .vd-obj b{display:block;font-size:13px;font-weight:600;color:var(--muted)}
  .vd-obj small{display:block;font-size:15px;line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .vd-obj svg{flex:none;color:var(--muted);transition:transform .16s}
  .vd-obj[aria-expanded="true"] svg{transform:rotate(180deg)}
  @media (prefers-reduced-motion:reduce){.vd-obj svg{transition:none}}
  @media (max-width:760px){
    .vd-top,.vd-top.con-reg{grid-template-columns:minmax(0,1fr);grid-template-areas:"obj" "not" "reg";grid-template-rows:none}
    .vd-top:not(.con-reg){grid-template-areas:"obj" "not"}
    .vd-reg{padding:4px 16px} .vd-reg > h3,.vd-reg:not(.ab) ul{display:none} .vd-reg > button{display:flex}
    .vd-reg.ab ul{margin:4px 0 12px}
    .vd-not:not(:has(.vd-ap,.nt-ses,.vd-av)){display:none}
    .vd-obj{display:flex}
    body.vis-dis .objhoy{border-top:0;padding-top:0}
    body.vis-dis .objhoy .objh,body.vis-dis .vd-obj[aria-expanded="false"] + .objhoy,body.vis-dis #bbhint{display:none}
    body.vis-dis #bbnav .bbprog{display:none}
  }

  /* un solo aviso */
  .vd-av{margin-top:8px;border-top:1px solid color-mix(in srgb,var(--warn) 25%,transparent)}
  .vd-avh{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;color:var(--ink);font:inherit;text-align:left;padding:8px 0;min-height:48px;cursor:pointer}
  .vd-avh b{color:var(--warn);font-size:15px}
  .vd-avh span{font-size:13px;color:var(--muted);min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .vd-avh svg{flex:none;transition:transform .2s;color:var(--muted)}
  .vd-av.open .vd-avh svg{transform:rotate(180deg)}
  .vd-avb{display:none;padding:0 0 8px;flex-direction:column;gap:8px}
  .vd-av.open .vd-avb{display:flex}
  #main .vd-avb > *{margin:0!important;padding:0!important;box-shadow:none!important;border:0!important;border-radius:0!important;background:none!important}
  .vd-avb > * + *{padding-top:12px!important;border-top:1px solid color-mix(in srgb,var(--warn) 25%,transparent)!important}
  .vd-avb .zrow{gap:8px} .vd-avb .zrow + .zrow{margin-top:8px}
  .vd-avb .cv-box li{padding:8px 0;border:0;border-radius:0;background:none}
  .vd-avb > .pendc,.vd-avb > .pendc *{color:var(--ink)}
  .vd-avb > .pendc .muted,.vd-avb > .pendc .small{color:var(--muted)!important}
  .vd-avb > .pendc .btn.ghost{color:var(--ink);border-color:var(--line)}
  .vd-avb > .pendc .btn.primary{background:var(--surface);color:var(--accent);border-color:var(--line)}

  /* bloques */
  /* más aire entre apartados (24) que dentro de cada uno (8) */
  body.vis-dis #main > .stack{gap:24px}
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
  body.vis-dis .items.lay-met > div > .btn[data-act="add-item"]{color:#A1A0F5!important}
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
  .vd-pv{max-height:68vh;overflow:auto}
  `;
  const st = document.createElement("style"); st.id = "vis-dis-css"; st.textContent = css; document.head.appendChild(st);

  const I = {
    mas: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>`,
    chev: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`
  };

  S.vdEd = S.vdEd || {};   // ejercicio abierto para editar, por sesión (no se guarda)
  S.vdObj = S.vdObj || {}; // «Objetivo de hoy» abierto en el móvil, por sesión (no se guarda)
  S.vdB = S.vdB || {};     // bloque con las opciones abiertas, por sesión (no se guarda)
  S.vdNt = S.vdNt || {}; S.vdRg = S.vdRg || {}; // apuntes anteriores y reglas (móvil) abiertos, por sesión (no se guarda)
  S.vdAv = S.vdAv || {};   // aviso desplegado, por sesión (no se guarda)
  const on = () => S.view === "sesion" && S.mode === "disenar" && S.draft && S.draft.scope === "session" && S.draft.data && !S.noDb && !S.err;
  const LET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  function quitar() {
    document.body.classList.remove("vis-dis");
    const f = document.getElementById("vd-foot"); if (f) f.remove();
  }

  /* datos de la sesión: la fase bajo la fecha y, en el móvil, el objetivo plegado */
  function datos(s) {
    const c = S.clients && S.clients[s.clientId], fase = c && FASES.find(f => f.id === c.fase);
    const num = document.querySelector("#main .smetabar > .num"); if (num && fase && !num.querySelector(".vd-fs")) num.insertAdjacentHTML("beforeend", `<span class="vd-fs">${esc(fase.largo)}</span>`);
    const o = document.querySelector("#main .objhoy"); if (!o || document.querySelector("#main .vd-obj")) return;
    const v = String(s.objetivo || "").replace(/\*\*/g, "").split("\n").map(x => x.trim()).filter(Boolean).join(" · "), mes = o.querySelector(".objmes b");
    o.insertAdjacentHTML("beforebegin", `<button type="button" class="vd-obj" data-act="vd-obj" aria-expanded="${!!S.vdObj[s.id]}"><span><b>Objetivo de hoy</b><small>${esc(v || (mes ? "Del mes: " + mes.textContent : "Añadir"))}</small></span>${I.chev}</button>`);
  }
  A["vd-obj"] = () => { if (!on()) return; const id = S.draft.data.id; S.vdObj[id] = !S.vdObj[id]; render(); };

  /* apuntes de sala: los de la última sesión y, con «Ver más», los de las dos anteriores. Salen de `lastNoteFor` (para la próxima, notas rápidas, de bloque y de ejercicio) */
  function apuntes(s) {
    const viejo = document.querySelector("#main .zalert .znote"), inc = viejo ? [...viejo.querySelectorAll(".inc-mini,.inc-ok")] : [];
    if (viejo) { const z = viejo.closest(".zalert"); viejo.remove(); if (!z.textContent.trim()) z.remove(); }
    const L = []; let f = s.fecha, ex = s.id;
    for (let k = 0; k < 6 && L.length < 3; k++) { const x = lastNoteFor(s.clientId, f, ex); if (!x) break; if (x.prox || x.nota || x.ex.length) L.push(x); if (!x.s.fecha) break; f = addDays(x.s.fecha, -1); }
    const ab = !!S.vdNt[s.id], fila = t => { const m = String(t).match(/^([^:]{1,60}):\s*([\s\S]+)$/), q = m ? m[1].replace(/(\s·\s)?nota rápida$/, "") : ""; return `<li>${m ? `<small>${esc(q || "En sala")}</small>${esc(m[2])}` : esc(t)}</li>`; };
    const V = ab ? L : L.slice(0, 1), tope = innerWidth <= 760 && L[0] && (L[0].prox || L[0].nota) ? 1 : 3, mas = L.length > 1 || (L[0] && L[0].ex.length > tope); // en el móvil, con nota para la próxima, un solo apunte más
    const html = V.map((x, i) => `<div class="znote vd-ap"><b>${i ? "" : "Última sesión · "}${esc(fmtLong(x.s.fecha))}</b>${x.prox ? `<p>${esc(x.prox)}</p>` : ""}${x.nota && x.nota !== x.prox ? `<p>${esc(x.nota)}</p>` : ""}${x.ex.length ? `<ul>${(ab ? x.ex : x.ex.slice(0, tope)).map(fila).join("")}</ul>` : ""}${mas && i === V.length - 1 ? `<button type="button" class="vd-nmas" data-act="vd-nt" aria-expanded="${ab}">${ab ? "Ver menos" : "Ver más apuntes"}</button>` : ""}</div>`).join("");
    return { html, inc };
  }
  A["vd-nt"] = () => { if (!on()) return; const id = S.draft.data.id; S.vdNt[id] = !S.vdNt[id]; render(); };
  A["vd-ir"] = el => { if (on() && +el.dataset.i !== bbCur(S.draft.data)) A["bb-go"](el); };
  A["vd-reg"] = () => { if (!on()) return; const id = S.draft.data.id; S.vdRg[id] = !S.vdRg[id]; render(); };

  /* dos mitades: junta la tarjeta de objetivos, «Notas a tener en cuenta» y las reglas de la plantilla */
  function mitades(s, ap) {
    const card = document.querySelector("#main > .stack > .card.stack"); if (!card || document.querySelector("#main .vd-top")) return;
    const top = document.createElement("div"), R = (s.reglas || []).filter(Boolean), r0 = card.querySelector(".vd-r0"), ab = !!S.vdRg[s.id];
    top.className = "vd-top" + (R.length ? " con-reg" : ""); card.before(top); top.append(card); if (r0) r0.remove();
    top.insertAdjacentHTML("beforeend", `<section class="vd-not" id="vd-not" aria-label="Notas a tener en cuenta"><div class="vd-nh"><h3>Notas a tener en cuenta</h3>${s.estado !== "hecha" && A["nt-new"] ? `<button type="button" class="btn sm" data-act="nt-new" data-d="ses">+ Nota</button>` : ""}</div>${ap.html || `<p class="vd-nada">Lo que anotes en Registrar saldrá aquí.</p>`}</section>`
      + (R.length ? `<section class="vd-reg${ab ? " ab" : ""}" aria-label="Reglas de la plantilla"><h3>Reglas de la plantilla</h3><button type="button" data-act="vd-reg" aria-expanded="${ab}"><span>Reglas de la plantilla</span><small>${R.length}</small>${I.chev}</button><ul>${R.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>` : ""));
    const not = top.querySelector("#vd-not"), a1 = not.querySelector(".vd-ap"), av = document.getElementById("vd-av");
    if (a1) ap.inc.forEach(x => a1.append(x)); if (av) not.append(av);
  }

  /* reparto según lo que ocupa: si las reglas caben junto al objetivo, van ahí y las notas pasan a todo el ancho */
  function mide() {
    const top = document.querySelector("#main .vd-top.con-reg"), d = document.querySelector("#main .vd-dos"), mv = innerWidth <= 760;
    if (top) {
      top.classList.add("corta"); top.style.alignItems = "start";
      const cabe = !mv && top.querySelector(".vd-reg").offsetHeight <= top.firstElementChild.offsetHeight + 24;
      top.style.alignItems = ""; top.classList.toggle("corta", cabe);
    }
    if (d) {
      const q = d.querySelector(".vd-qd"), nav = document.getElementById("bbnav"), si = innerWidth >= 1024 && d.offsetWidth >= 880; d.classList.toggle("on", si); if (!si) return; q.scrollTop = qdY;
      const y = (parseFloat(getComputedStyle(nav).top) || 0) + nav.offsetHeight + 8; q.style.top = y + "px"; q.style.maxHeight = `max(240px,calc(100vh - ${y + 100}px))`;
      const c = q.querySelector("section.cur"); if (c) { if (c.offsetTop < q.scrollTop || c.offsetTop + c.offsetHeight > q.scrollTop + q.clientHeight) q.scrollTop = Math.max(0, c.offsetTop - 48); }
    }
  }
  addEventListener("resize", () => { if (on()) mide(); });

  /* la sesión entera a la derecha mientras se edita un bloque; tocar un bloque lleva a él */
  let qdY = 0, qdS = "";
  const quedaHtml = s => `<div class="vd-qh"><h3>Así queda</h3><small>${totalMin(s)} de ${esc(s.duracion || 60)} min</small></div>${resumen(s, bbCur(s))}`;
  function dos(s) {
    const bl = document.getElementById("blocks"), cur = bbCur(s); if (!bl || !S.bb || cur === "sum" || (s.bloques || []).length < 2 || bl.parentElement.matches(".vd-dos")) return;
    const d = document.createElement("div"); d.className = "vd-dos"; bl.before(d); d.append(bl);
    d.insertAdjacentHTML("beforeend", `<aside class="vd-qd" aria-label="Así queda la sesión">${quedaHtml(s)}</aside>`);
    const q = d.lastElementChild; q.addEventListener("scroll", () => { qdY = q.scrollTop; }, { passive: true }); if (qdS !== s.id) { qdS = s.id; qdY = 0; }
  }
  const alDia = e => { if (!on() || !e.target.closest || !e.target.closest("#blocks")) return; setTimeout(() => { const q = document.querySelector("#main .vd-qd"); if (q && on()) { const h = quedaHtml(S.draft.data); if (q.dataset.h !== h) { q.innerHTML = h; q.dataset.h = h; } } }, 0); };
  document.addEventListener("input", alDia); document.addEventListener("change", alDia);

  /* un solo aviso */
  const AV_SEL = [".zalert", ".ag-ses", ".cmp-box", ".pendc", ".conv-box", ".cv-box", ".pno", ".hi-card"];
  function aviso(s) {
    const main = document.getElementById("main"); const stack = main.querySelector(":scope > .stack"); if (!stack) return;
    const piezas = [];
    AV_SEL.forEach(sel => main.querySelectorAll(`:scope > ${sel}, :scope > .stack > ${sel}`).forEach(el => { if (!piezas.includes(el)) piezas.push(el); }));
    if (!piezas.length) return;
    const nombres = piezas.map(el => {
      if (el.matches(".zalert")) { const z = el.querySelectorAll(".ztag:not(.tt)").length, d = el.querySelectorAll(".tt").length; return [z ? `${z} zona${z > 1 ? "s" : ""}` : "", d ? `${d} tendencia${d > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · "); }
      if (el.matches(".ag-ses")) return "calendario";
      if (el.matches(".cmp-box")) return "compartido";
      if (el.matches(".pendc")) return "pendientes";
      if (el.matches(".hi-card")) return "logro";
      if (el.matches(".cv-box")) return "para no olvidar"; return "nota";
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
          if (!row.querySelector(".vd-lb")) [["ser", "Series"], ["rep", "Reps"], ["car", "Kilos"], ["rpe", "RPE"], ["des", "Descanso"]].forEach(([k, l], i) => { const e = row.querySelector(":scope > .c-" + k); if (e) e.insertAdjacentHTML("beforebegin", `<small class="vd-lb${i > 2 ? " b" : ""}" aria-hidden="true">${l}</small>`); });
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

  /* vista previa: el mismo resumen que sale al pasar el ratón por una sesión del mes (plan.js) */
  A["vd-prev"] = () => {
    if (!on()) return; const s = S.draft.data;
    modal(`<div class="vd-pv" aria-label="Vista previa" role="document">${window.DMplan ? DMplan.previa(s) : resumen(s)}</div><div class="row" style="margin-top:12px"><button class="btn" data-act="copy-text">Copiar texto</button><span class="spacer"></span><button class="btn primary" data-act="close-modal">Cerrar</button></div>`);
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
  function resumen(s, cur) { // con `cur` (bloque que se edita): lo marca, enseña también los vacíos y cada bloque lleva a él
    let letra = 0; const out = [];
    (s.bloques || []).forEach((b, bi) => {
      if (b.activo === false) return;
      const L = LET[letra++ % 26]; const met = b.grupo === "metabolico"; const items = b.items || [];
      const filas = items.map((it, ii) => {
        if (it.noHecho || !(it.ejercicio || it.cat || it.ejemplos || it.reps)) return "";
        const ss = !met && (it.ss || (ii > 0 && items[ii - 1].ss));
        const nm = it.ejercicio ? `<b>${esc(it.ejercicio)}</b>` : `<b class="vd-none">${esc(it.cat || it.ejemplos || "Sin elegir")}</b>`;
        return `<div class="vd-sum${ss ? " ss" : ""}"><span class="vd-lab">${L}${ii + 1}</span><span class="vd-nm">${nm}${it.cue ? `<small>${esc(it.cue)}</small>` : ""}</span><span class="vd-rx">${pauta(it)}</span></div>`;
      }).join("");
      const mt = met && typeof metodoTxt === "function" ? metodoTxt(b) : "";
      const ir = cur != null; if (!filas && !mt && !ir) return;
      out.push(`<section${ir && bi === cur ? ` class="cur"` : ""} style="--vd-dot:${DOT[b.grupo] || DOT.otro}">${ir ? `<button type="button" class="vd-rb" data-act="vd-ir" data-i="${bi}"${bi === cur ? ` aria-current="true"` : ""}>` : `<div class="vd-rb">`}<i aria-hidden="true"></i>${esc(b.nombre || "Bloque")}${b.min ? `<span>${esc(b.min)} min</span>` : ""}${ir ? "</button>" : "</div>"}${mt ? `<p class="vd-met">${esc(mt)}</p>` : ""}${filas || (mt ? "" : `<p class="vd-met">Sin ejercicios</p>`)}</section>`);
    });
    return `<div class="vd-res">${out.join("") || `<p class="vd-nada">Todavía no tiene ejercicios.</p>`}</div>`;
  }

  function aplicar() {
    if (!on()) { quitar(); return; }
    const s = S.draft.data;
    if (!document.querySelector("#main #blocks")) { quitar(); return; }
    document.body.classList.add("vis-dis");
    datos(s); const ap = apuntes(s); aviso(s); mitades(s, ap); bloques(s); pie(s); dos(s); mide();
  }

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { aplicar(); } catch (e) { console.error("visual-disenar.js", e); } return r; }; })(render);
  window.DMvisDis = { aplicar, resumen };
})();
