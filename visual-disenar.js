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
  body.vis-dis #main .items:not(.lay-met) > .ihead{display:none!important}
  /* ejercicio abierto: el nombre manda; debajo, casillas anchas con su nombre; al final, lo secundario (piezas en ficha()) */
  body.vis-dis #main #blocks .items .item.vd-e:not(.wline){display:flex!important;flex-direction:column;align-items:stretch;gap:16px;padding:12px!important;background:var(--surface);border:0}
  #main .vd-e:not(.wline) > *{width:100%;min-width:0;margin:0;box-sizing:border-box}
  #main .vd-fh{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
  #main .vd-fh > .n{position:static!important;inset:auto!important;display:flex;align-items:center;gap:4px;width:auto;flex:none;font-size:15px;font-weight:600;color:var(--muted)}
  #main .vd-ej{position:relative;display:flex;flex:1 1 200px;min-width:0} #main .vd-ej > svg{position:absolute;left:12px;top:50%;width:20px;height:20px;margin-top:-10px;color:var(--accent);pointer-events:none}
  #main .vd-ej > input{flex:1;min-width:0;width:100%;height:52px;padding:0 12px 0 40px;border:1px solid var(--accent)!important;border-radius:12px;background:color-mix(in srgb,var(--accent) 14%,var(--surface))!important;color:var(--ink);font-size:20px;font-weight:700;text-overflow:ellipsis}
  #main .vd-ej > input::placeholder{color:var(--muted);font-weight:500;opacity:1}
  #main .vd-fh > .vd-ok{flex:none;min-height:44px;padding:0 16px;font-size:15px}
  #main .vd-nl{order:4;flex:1 1 100%;margin:0;font-size:15px;line-height:1.35} #main .vd-nl[hidden]{display:none}
  #main .vd-cs{display:flex;flex-wrap:wrap;gap:12px 8px}
  #main .vd-cs .vd-ps{display:flex;gap:8px;flex:1 1 208px;min-width:0}
  #main .vd-ca{flex:1 1 160px;min-width:0;display:flex;flex-direction:column;gap:4px}
  #main .vd-ps .vd-ca{flex:1 1 0}
  .vd-lb{font-size:13px;font-weight:500;color:var(--muted)}
  #main .vd-ca .stp{display:flex;align-items:stretch;width:100%;height:48px;overflow:hidden;border:1px solid transparent!important;border-radius:12px;background:var(--surface-2)!important}
  #main .vd-ca .stp > .stpb{flex:0 0 44px;width:44px;min-width:44px!important;height:auto;padding:0;border:0;background:none;color:var(--accent);font-size:20px;font-weight:600;cursor:pointer}
  #main .vd-ca .stp > .stpb:disabled{color:var(--muted);opacity:.45;cursor:default}
  #main .vd-ca input{flex:1 1 0;width:100%;min-width:0;height:48px;padding:0 4px;border:1px solid transparent!important;border-radius:12px;background:var(--surface-2)!important;color:var(--ink);font-size:17px;font-weight:600;text-align:center}
  #main .vd-ca > input{flex:none} #main .vd-ca .stp > input{height:auto;border:0!important;border-radius:0;background:none!important}
  #main .vd-ca input.lg{font-size:15px} #main .vd-ca input.xl{font-size:13px;padding:0}
  #main .vd-ca input::placeholder{color:var(--muted);font-weight:500;opacity:1}
  #main .vd-ca:focus-within .vd-lb{color:var(--accent)}
  #main .vd-ca .stp:focus-within{border-color:var(--accent)!important}
  @media (hover:hover){#main .vd-ca .stp > .stpb:not(:disabled):hover{background:var(--accent-soft)} #main .vd-ca > input:hover{border-color:var(--accent)!important}}
  @media (max-width:420px){#main .vd-cs > .vd-ca{flex:1 1 100%;flex-direction:row;align-items:center} #main .vd-cs > .vd-ca > .vd-lb{flex:0 0 56px} #main .vd-cs > .vd-ca > :not(.vd-lb){flex:1} #main .vd-fh > .vd-ej{order:3;flex-basis:100%} #main .vd-fh > .vd-ok{margin-left:auto}}
  #main .vd-op{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:13px;color:var(--muted)} #main .vd-op > b{flex:none;min-width:56px;font-weight:600;color:var(--accent)} #main .vd-op[hidden]{display:none}
  #main :is(.vd-op button,.vd-e .hist button.hk){min-width:44px;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:500;text-decoration:none;cursor:pointer}
  #main :is(.vd-op button,.vd-e .hist button.hk)[aria-pressed="true"]{border-color:var(--accent);background:var(--accent-soft);color:var(--accent);font-weight:600}
  @media (hover:hover){#main :is(.vd-op button,.vd-e .hist button.hk):hover{border-color:var(--accent)}}
  #main .vd-e:not(.wline) > .hist{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:0} #main .vd-e:not(.wline) > .hist [data-act="hist"]{min-height:44px}
  #main .vd-fc{display:flex;gap:8px;padding-top:16px;border-top:1px solid var(--line)}
  #main .vd-fc > .vd-ca{flex:1 1 0}
  #main .vd-fc :is(.c-cat,.c-pat){width:100%;height:auto;min-height:44px;padding:4px 12px;font-size:15px;font-weight:500;text-align:left;border-radius:12px}
  #main .vd-fp{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
  #main .vd-fp > .mk-dis{margin:0} #main .vd-fp > .acts{position:static;width:auto;margin-left:auto;display:flex;gap:4px;opacity:1}
  #main .vd-fp > .acts .iconbtn{width:44px;height:44px;opacity:1}
  /* metabólico: el método arriba, con las mismas casillas */
  .vd-wod{display:flex;flex-direction:column;gap:16px;padding:12px 0 16px;border-bottom:1px solid var(--line)}
  .vd-wod p{margin:0;font-size:15px;line-height:1.4} .vd-wod p small{font-size:13px;color:var(--muted)}
  #main :is(.vd-wod,.hint) > .vd-ca.ancha{flex:none}
  #main .vd-ca.ancha input{text-align:left;padding:0 12px;font-size:15px;font-weight:500}
  #main .vd-e .hint{display:flex;flex-direction:column;gap:8px;padding:0}
  .vd-tbs{color:var(--accent)!important;font-weight:600}
  body.vis-dis .items > .vd-add{display:flex;flex-wrap:wrap;gap:0 16px}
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
  body.vis-dis .items > div > .btn:is([data-act="add-item"],[data-act="tb-new"]){width:auto!important;border:0!important;background:none!important;color:var(--accent)!important;font-weight:600;font-size:15px;padding:0 4px!important;justify-content:flex-start;min-height:44px}
  body.vis-dis .items > div > .btn:is([data-act="add-item"],[data-act="tb-new"]):hover{text-decoration:underline}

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
  const pla = () => S.view === "plantilla" && S.draft && S.draft.scope === "template" && S.draft.data && !S.noDb && !S.err; // plantilla: solo los bloques
  const edita = () => on() || pla();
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

  /* un ejercicio abierto: mueve las casillas de siempre (mismos data-f) a su sitio. Opciones de un toque en .vd-op según la casilla en la que estés */
  const LUPA = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>`;
  const tabTx = it => it.tab && window.DMtabata ? `<small class="vd-tbs">Tabata · ${DMtabata.dura(it)}</small>` : "";
  const nombreCaja = e => { const d = document.createElement("div"); d.className = "vd-ej"; d.innerHTML = LUPA; d.append(e); return d; };
  function ficha(row, it, lab, b) {
    if (row.querySelector(":scope > .vd-fh")) return; const met = b && b.grupo === "metabolico";
    const D = (c, ...n) => { const e = document.createElement("div"); e.className = c; e.append(...n.filter(Boolean)); return e; }, q = x => row.querySelector(":scope > " + x);
    const caja = (l, e) => { const m = document.createElement("small"); m.className = "vd-lb"; m.setAttribute("aria-hidden", "true"); m.textContent = l; return D("vd-ca", m, e); };
    const paso = (e, nom) => { if (!e) return e; const b = d => { const x = document.createElement("button"); x.type = "button"; x.className = "stpb"; x.dataset.act = "vd-mm"; x.dataset.d = d; x.textContent = d < 0 ? "−" : "+"; x.setAttribute("aria-label", `${d < 0 ? "Menos" : "Más"} ${nom}`); return x; }; const p = D("stp", b(-1), e, b(1)); p.setAttribute("role", "group"); p.setAttribute("aria-label", nom); return p; };
    const n = q(".n"), ej = q(".c-ej"), ser = q(".c-ser"), rep = q(".c-rep"), car = q(".c-car"), rpe = q(".c-rpe"), des = q(".c-des"), cat = q(".c-cat"), pat = q(".c-pat"), acts = q(".acts"), mk = q(".mk-dis"), hist = q(".hist");
    row.querySelectorAll(":scope > .na").forEach(e => e.remove());
    if (n) [...n.childNodes].forEach(t => { if (t.nodeType === 3 && t.textContent.trim()) t.textContent = lab; });
    if (it.tab && window.DMtabata) { DMtabata.ficha(row, it, { D, caja, nombreCaja, n, acts }); return; }
    const ok = document.createElement("button"); ok.type = "button"; ok.className = "vd-ok"; ok.dataset.act = "vd-ed"; ok.dataset.k = ""; ok.textContent = "Hecho";
    const cs = D("vd-cs", ser && caja("Series", ser), rep && caja(met ? "Reps, cal o metros" : "Reps", paso(rep, "repeticiones")), car && caja("Kilos", paso(car, "kilos")), (rpe || des) && D("vd-ps", rpe && caja("RPE", rpe), des && caja("Descanso", des)));
    const op = D("vd-op"); if (met) row.dataset.met = "1"; else delete row.dataset.met;
    /* las sugerencias pasan a botones: el desplegable del navegador las taparía */
    [car, rpe, des].forEach(e => { if (e && e.getAttribute("list")) { e.dataset.ls = e.getAttribute("list"); e.removeAttribute("list"); } });
    if (rpe) rpe.placeholder = "—"; if (des) des.placeholder = "—"; if (car) car.placeholder = "—"; if (rep) rep.placeholder = "—"; if (cat) cat.placeholder = "Sin elegir"; { const s = pat && pat.classList.contains("empty") && pat.querySelector("span"); if (s) s.textContent = "Sin elegir"; }
    row.prepend(D("vd-fh", n, ej && nombreCaja(ej), ok), cs, op);
    if (hist) { const t = hist.querySelector("span"); if (t) t.textContent = "Últimas veces"; hist.querySelectorAll("span.hk").forEach(h => { const v = h.textContent.split("·").pop().trim(), b = document.createElement("button"); b.type = "button"; b.className = "hk num"; b.dataset.act = "vd-pon"; b.dataset.c = "c-car"; b.dataset.v = v; b.textContent = h.textContent; b.title = `Poner ${v}`; b.setAttribute("aria-label", `Poner ${v}, como el ${h.textContent.split("·")[0].trim()}`); h.replaceWith(b); }); op.after(hist); }
    const hin = q(".hint"), ex = hin && hin.querySelector('input[data-f$=".ejemplos"]'); if (ex) { const c = caja("Ejemplos orientativos, separados por comas", ex); c.classList.add("ancha"); hin.prepend(c); }
    if (cat || pat) row.append(D("vd-fc", cat && caja("Categoría", cat), pat && caja((pat.getAttribute("aria-label") || "Patrón").split(":")[0], pat)));
    const tb = !met && window.DMtabata && it.ejercicio ? DMtabata.boton(row) : null;
    row.append(D("vd-fp", mk, tb, acts));
    opciones(rep || car); repasa(row);
  }
  const unNum = v => { const m = String(v || "").match(/\d+(?:[.,]\d+)?/g) || []; return m.length === 1 ? m[0] : null; };
  const igual = (a, b) => { const z = x => String(x || "").toLowerCase().replace(/\s|kg/g, "").replace(".", ","); return !!z(a) && z(a) === z(b); };
  function repasa(row) {
    /* nombre que no cabe (móvil): entero debajo */
    const ej = row.querySelector(".vd-ej > .c-ej"); if (ej) { let l = row.querySelector(".vd-nl"); const corta = ej.scrollWidth > ej.clientWidth + 1; if (corta && !l) { l = document.createElement("p"); l.className = "vd-nl"; l.setAttribute("aria-hidden", "true"); ej.closest(".vd-fh").append(l); } if (l) { l.hidden = !corta; l.textContent = ej.value; } }
    row.querySelectorAll('.vd-ca input').forEach(e => { e.classList.toggle("lg", e.value.length > 6); e.classList.toggle("xl", e.value.length > 9); });
    row.querySelectorAll('[data-act="vd-mm"]').forEach(b => { const v = b.parentNode.querySelector("input").value.trim(), k = unNum(v); b.disabled = v ? k === null || (+b.dataset.d < 0 && parseFloat(k.replace(",", ".")) <= 0) : +b.dataset.d < 0; });
    row.querySelectorAll('[data-act="vd-pon"]').forEach(b => { const e = row.querySelector("input." + b.dataset.c); b.setAttribute("aria-pressed", String(!!e && igual(e.value, b.dataset.v))); });
  }
  /* lo más usado por el equipo en cada casilla (hasta 6); si aún no hay bastante, se completa con la lista de siempre */
  let US = null, USn = -1;
  function usados(k, base) {
    const n = Object.keys(S.sessions || {}).length;
    if (!US || USn !== n) { USn = n; US = {}; Object.values(S.sessions || {}).forEach(s => (s.bloques || []).forEach(b => (b.items || []).forEach(it => { if (!it.tab) ["reps", "rpe", "descanso"].forEach(c => { const v = String(it[c] || "").trim(), z = (b.grupo === "metabolico" ? "m." : "") + c; if (v && v.length < 11) { const m = US[z] = US[z] || new Map(); m.set(v, (m.get(v) || 0) + 1); } }); }))); }
    const L = [...(US[k] || new Map()).entries()].filter(x => x[1] > 2).sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 6), z = x => (x.match(/[\d.,]+/) || ["999"])[0].replace(",", ".") * (/[′']/.test(x) ? 60 : 1);
    return [...new Set([...L, ...base])].slice(0, 6).sort((a, b) => z(a) - z(b));
  }
  const BASE = { "c-rep": ["6", "8", "10", "12", "15", "8/lado"], "c-rpe": ["5", "6", "7", "8", "9", "7-8"], "c-des": ['30"', '45"', '60"', '90"', "2'", "3'"], met: ["10", "15", "20", "12 cal", "200 m", "400 m"] };
  function opciones(e) {
    const row = e && e.closest(".item.vd-e"), op = row && row.querySelector(":scope > .vd-op"); if (!op) return;
    const c = ["c-rep", "c-car", "c-rpe", "c-des"].find(x => e.classList.contains(x)); if (!c) return; // en las demás casillas se queda la fila que había
    const met = !!row.dataset.met, li = document.getElementById(e.dataset.ls || "");
    const V = c === "c-car" ? [...new Set(li ? [...li.querySelectorAll("option")].map(o => o.value.trim()).filter(Boolean) : [])].slice(0, 6) : usados((met ? "m." : "") + { "c-rep": "reps", "c-rpe": "rpe", "c-des": "descanso" }[c], met ? BASE.met : BASE[c]);
    op.innerHTML = `<b>${{ "c-rep": met ? "Cantidad" : "Reps", "c-car": "Kilos", "c-rpe": "RPE", "c-des": "Descanso" }[c]}</b>` + V.map(v => `<button type="button" data-act="vd-pon" data-c="${c}" data-v="${esc(v)}">${esc(v)}</button>`).join(""); op.setAttribute("role", "group"); op.setAttribute("aria-label", `Opciones para ${e.getAttribute("aria-label")}`); repasa(row);
  }
  const escribe = (e, v) => { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); };
  const raiz = e => e.closest(".item,.vd-wod");
  A["vd-pon"] = el => { const row = raiz(el), e = row && row.querySelector("input." + el.dataset.c); if (e) { escribe(e, el.dataset.v); repasa(row); } };
  A["vd-mm"] = el => {
    const e = el.parentNode.querySelector("input"), kg = e.classList.contains("c-car"), k = unNum(e.value), d = +el.dataset.d; if (e.value.trim() && k === null) return;
    const seg = /[″"]|\bs(eg)?\b/.test(e.value), nv = Math.max(kg ? 0 : 1, (k ? parseFloat(k.replace(",", ".")) : 0) + d * (kg ? 2.5 : seg ? 5 : /\d\s*m\b/i.test(e.value) ? 50 : 1)), tx = String(Math.round(nv * 100) / 100).replace(".", ",");
    escribe(e, k ? e.value.replace(k, tx) : tx); repasa(raiz(e));
  };
  const suya = e => edita() && e.target.matches && e.target.matches("#blocks .item.vd-e input,#blocks .vd-wod input");
  document.addEventListener("focusin", e => { if (!suya(e)) return; if (!e.target.closest(".vd-wod")) opciones(e.target); if (e.target.closest(".vd-cs")) { const t = e.target; setTimeout(() => { if (document.activeElement === t) t.select(); }, 0); } });
  document.addEventListener("input", e => { if (suya(e)) repasa(raiz(e.target)); });
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest('#blocks .vd-e [data-act="ser-step"]'); if (b) repasa(b.closest(".item")); });
  /* Intro pasa a la casilla siguiente; en la última, cierra el ejercicio */
  document.addEventListener("keydown", e => {
    if (e.key !== "Enter" || e.isComposing || !suya(e) || !e.target.dataset.f || !e.target.closest(".vd-fh,.vd-cs") || e.target.closest(".vd-wod")) return; const t = e.target, k = t.dataset.f;
    setTimeout(() => { const r = [...document.querySelectorAll("#blocks .item.vd-e")].find(x => x.querySelector(`[data-f="${k}"]`)); if (!r) return; const L = [...r.querySelectorAll(".vd-fh input,.vd-cs input")], z = L[L.findIndex(x => x.dataset.f === k) + 1]; if (z) z.focus(); else r.querySelector(".vd-ok").click(); }, 30);
  });

  /* metabólico: mismas filas y casillas que los demás. En Registrar sigue siendo la pizarra */
  itemEditorHtml = (function (prev) { return function (data, scope, b, bi, it, ii) {
    const h = prev(data, scope, b, bi, it, ii); if (!edita() || b.grupo !== "metabolico") return h;
    return h.replace('class="item wline"', 'class="item"').replace('class="wr"', 'class="c-rep num"').replace('class="we c-ej"', 'class="c-ej"').replace('class="wc"', 'class="c-car"').replace('placeholder="EJERCICIO"', 'placeholder="Ejercicio"').replace(/(<span class="n">[\s\S]*?<\/button>)/, `$1${ii + 1}`);
  }; })(itemEditorHtml);
  const corto = ([v, l]) => ({ INTERVALOS: "Intervalos", AFAP: "For time" }[v] || l.split(" · ")[0]);
  function wodH(b, bi) {
    const m = b.metodo || {}, f = k => `bloques.${bi}.metodo.${k}`, M = METODOS.find(x => x[0] === m.tipo), ab = !M || S.vdMt === `${S.draft.data.id}.${bi}`, cap = MET_UP.includes(m.tipo || "");
    const caja = (l, k, mm, ph, cls) => `<div class="vd-ca${mm ? "" : " ancha"}"><small class="vd-lb" aria-hidden="true">${l}</small>${mm ? `<div class="stp" role="group" aria-label="${l}"><button type="button" class="stpb" data-act="vd-mm" data-d="-1" aria-label="Menos: ${l}">−</button><input class="num" data-f="${f(k)}" value="${esc(m[k] || "")}" inputmode="decimal" placeholder="—" aria-label="${l}"><button type="button" class="stpb" data-act="vd-mm" data-d="1" aria-label="Más: ${l}">+</button></div>` : `<input class="${cls || ""}" type="text" data-f="${f(k)}" value="${esc(m[k] || "")}" placeholder="${ph}" aria-label="${l}">`}</div>`;
    const R = ["RFT", "INTERVALOS", "TABATA", "EMOM", "ESCALERA", "ESTACIONES"].includes(m.tipo), Q = { INTERVALOS: "Trabajo / descanso", TABATA: "Trabajo / descanso", EMOM: "Cada", RFT: "Descanso entre rondas" }[m.tipo], iv = /^(INTERVALOS|TABATA)$/.test(m.tipo || "");
    return `<div class="vd-wod"><div class="vd-op" role="group" aria-label="Método"><b>Método</b>${(ab ? METODOS : [M]).map(x => `<button type="button" data-act="vd-met" data-b="${bi}" data-v="${x[0]}" aria-pressed="${m.tipo === x[0]}" title="${esc(x[1])}">${esc(corto(x))}</button>`).join("")}${ab ? "" : `<button type="button" data-act="vd-met" data-b="${bi}" data-v="">Cambiar</button>`}</div>
      ${M ? `<div class="vd-cs">${m.tipo === "TABATA" ? "" : caja(cap ? "Tiempo máximo (min)" : "Minutos", "tiempo", 1)}${R ? caja("Rondas", "rondas", 1) : ""}${Q ? caja(Q, "intervalo", 0, m.tipo === "EMOM" ? "1′" : m.tipo === "RFT" ? "1′" : "40″/20″", "c-int") : ""}</div>
      ${iv ? `<div class="vd-op" role="group" aria-label="Trabajo y descanso"><b>Ritmo</b>${["20″/10″", "30″/15″", "40″/20″", "30″/30″"].map(v => `<button type="button" data-act="vd-pon" data-c="c-int" data-v="${v}" aria-pressed="${m.intervalo === v}">${v}</button>`).join("")}</div>` : ""}
      <div class="vd-ca ancha"><small class="vd-lb" aria-hidden="true">Estímulo</small><input type="text" data-f="${f("estimulo")}" value="${esc(m.estimulo || "")}" placeholder="p. ej. glucolítico, 10-12′ a RPE 8, sin impacto" aria-label="Estímulo"></div>` : ""}</div>`;
  }
  blkConfigHtml = (function (prev) { return function (b, bi) { const h = prev(b, bi); if (!edita() || b.grupo !== "metabolico") return h; const i = h.indexOf('<div class="wodh">'); return i < 0 ? h : h.slice(0, i) + wodH(b, bi); }; })(blkConfigHtml);
  A["vd-met"] = el => {
    const bi = +el.dataset.b, b = S.draft.data.bloques[bi], v = el.dataset.v, k = `${S.draft.data.id}.${bi}`, pon = (c, x) => applyField({ type: "text", value: x, dataset: { f: `bloques.${bi}.metodo.${c}` }, closest: () => null });
    if (!v) { S.vdMt = k; render(); return; } S.vdMt = ""; b.metodo = b.metodo || {}; pon("tipo", v);
    if (v === "TABATA") { if (!b.metodo.rondas) pon("rondas", "8"); if (!b.metodo.intervalo) pon("intervalo", "20″/10″"); } render();
  };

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
      if (b.grupo === "metabolico") sec.querySelectorAll(".items.lay-met").forEach(x => x.classList.remove("lay-met"));
      const items = b.items || [];
      sec.querySelectorAll(".items .item[data-i]").forEach(row => {
        if (row.querySelector(".vd-sum")) return;
        const ii = +row.dataset.i; const it = items[ii]; if (!it) return;
        const vacio = !it.ejercicio && !it.cat && !it.ejemplos && !it.reps;
        if (ed === `${bi}.${ii}` || vacio) {
          row.classList.add("vd-e");
          ficha(row, it, `${L}${ii + 1}`, b);
          return;
        }
        row.classList.add("vd-c");
        const nn = row.querySelector(".n");
        if (nn) [...nn.childNodes].forEach(t => { if (t.nodeType === 3 && t.textContent.trim()) { const sp = document.createElement("span"); sp.className = "vd-off"; sp.textContent = t.textContent; t.replaceWith(sp); } });
        const nm = tabTx(it) + (it.ejercicio ? `<b>${esc(it.ejercicio)}</b>` : `<b class="vd-none">${esc(it.cat || it.ejemplos || "Sin elegir")}</b>`);
        const sub = it.cue ? `<small>${esc(it.cue)}</small>` : (!it.ejercicio && it.ejemplos && it.cat ? `<small>Ejemplos: ${esc(it.ejemplos)}</small>` : "");
        const hk = row.querySelector(".hist .hk");
        const rx = pauta(it) + (hk ? `<span class="h" title="Última carga registrada">últ. ${esc(hk.textContent.split("·").pop().trim())}</span>` : "") + (!it.ejercicio ? `<span class="e">Elegir</span>` : "");
        row.insertAdjacentHTML("beforeend", `<button type="button" class="vd-sum" data-act="vd-ed" data-k="${bi}.${ii}" aria-label="Editar ${esc(it.ejercicio || it.cat || "ejercicio")}"><span class="vd-lab">${L}${ii + 1}</span><span class="vd-nm">${nm}${sub}</span><span class="vd-rx">${rx}</span></button>`);
      });
      const add = sec.querySelector('.items > div > .btn[data-act="add-item"]'); if (add && /^\+\s*Ejercicio$/.test(add.textContent.trim())) add.textContent = "+ Añadir ejercicio";
      if (add && window.DMtabata && b.grupo !== "metabolico" && !add.parentNode.querySelector('[data-act="tb-new"]')) { add.parentNode.classList.add("vd-add"); add.insertAdjacentHTML("afterend", `<button type="button" class="btn sm ghost" data-act="tb-new" data-b="${bi}">+ Tabata</button>`); }
    });
  }
  A["vd-ed"] = el => {
    const s = S.draft.data; const k = el.dataset.k || "";
    S.vdEd[s.id] = k; render();
    if (k) setTimeout(() => { const [bi, ii] = k.split("."); const row = document.querySelector(`.items .item[data-b="${bi}"][data-i="${ii}"]`); if (row) { const r = row.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 100) row.scrollIntoView({ block: "center", behavior: "smooth" }); const inp = row.querySelector(".c-ej"); if (inp && matchMedia("(pointer:fine)").matches) inp.focus({ preventScroll: true }); } }, 40);
  };
  A["vd-blk"] = el => { if (!edita()) return; const id = S.draft.data.id, bi = +el.dataset.b, ab = S.vdB[id] === bi || S.cfgOpen.has(bi); S.cfgOpen.delete(bi); S.vdB[id] = ab ? null : bi; render(); const b = document.querySelector(`#blocks .vd-bk[data-b="${bi}"]`); if (b) b.focus({ preventScroll: true }); };
  /* al mover un bloque, la vista y sus opciones se van con él; al borrarlo, se cierran */
  if (A["move-block"]) A["move-block"] = (function (prev) { return function (el, ...x) {
    if (edita()) { const s = S.draft.data, i = +el.dataset.b, j = i + +el.dataset.dir;
      if (j >= 0 && j < (s.bloques || []).length) { const ci = S.cfgOpen.has(i), cj = S.cfgOpen.has(j); S.cfgOpen.delete(i); S.cfgOpen.delete(j); if (ci) S.cfgOpen.add(j); if (cj) S.cfgOpen.add(i);
        if (S.vdB[s.id] === i) S.vdB[s.id] = j; S.vdEd[s.id] = ""; if (S.bb && bbCur(s) === i) S.bbi[s.id] = j; } }
    return prev.call(this, el, ...x); }; })(A["move-block"]);
  if (A["del-block"]) A["del-block"] = (function (prev) { return function (el, ...x) { if (edita()) { S.vdB[S.draft.data.id] = null; S.cfgOpen.delete(+el.dataset.b); } return prev.call(this, el, ...x); }; })(A["del-block"]);
  /* al añadir un ejercicio, se abre para editarlo */
  if (A["add-item"]) A["add-item"] = (function (prev) { return function (el, ...x) {
    const s = S.draft && S.draft.data; const bi = +el.dataset.b; const n0 = s && s.bloques[bi] ? (s.bloques[bi].items || []).length : 0;
    const r = prev.call(this, el, ...x);
    try { const n1 = (s.bloques[bi].items || []).length; if (n1 > n0) { S.vdEd[s.id] = `${bi}.${n1 - 1}`; render(); } } catch (e) {}
    return r; }; })(A["add-item"]);
  /* al arrastrar o reordenar, se cierra la edición (cambian los números) */
  document.addEventListener("pointerdown", ev => { if (edita() && ev.target.closest && ev.target.closest(".items .item .drag")) S.vdEd[S.draft.data.id] = ""; }, true);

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
        const nm = tabTx(it) + (it.ejercicio ? `<b>${esc(it.ejercicio)}</b>` : `<b class="vd-none">${esc(it.cat || it.ejemplos || "Sin elegir")}</b>`);
        return `<div class="vd-sum${ss ? " ss" : ""}"><span class="vd-lab">${L}${ii + 1}</span><span class="vd-nm">${nm}${it.cue ? `<small>${esc(it.cue)}</small>` : ""}</span><span class="vd-rx">${pauta(it)}</span></div>`;
      }).join("");
      const mt = met && typeof metodoTxt === "function" ? metodoTxt(b) : "";
      const ir = cur != null; if (!filas && !mt && !ir) return;
      out.push(`<section${ir && bi === cur ? ` class="cur"` : ""} style="--vd-dot:${DOT[b.grupo] || DOT.otro}">${ir ? `<button type="button" class="vd-rb" data-act="vd-ir" data-i="${bi}"${bi === cur ? ` aria-current="true"` : ""}>` : `<div class="vd-rb">`}<i aria-hidden="true"></i>${esc(b.nombre || "Bloque")}${b.min ? `<span>${esc(b.min)} min</span>` : ""}${ir ? "</button>" : "</div>"}${mt ? `<p class="vd-met">${esc(mt)}</p>` : ""}${filas || (mt ? "" : `<p class="vd-met">Sin ejercicios</p>`)}</section>`);
    });
    return `<div class="vd-res">${out.join("") || `<p class="vd-nada">Todavía no tiene ejercicios.</p>`}</div>`;
  }

  function aplicar() {
    if (pla()) { quitar(); if (document.querySelector("#main #blocks")) { document.body.classList.add("vis-dis"); bloques(S.draft.data); } return; }
    if (!on()) { quitar(); return; }
    const s = S.draft.data;
    if (!document.querySelector("#main #blocks")) { quitar(); return; }
    document.body.classList.add("vis-dis");
    datos(s); const ap = apuntes(s); aviso(s); mitades(s, ap); bloques(s); pie(s); dos(s); mide();
  }

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { aplicar(); } catch (e) { console.error("visual-disenar.js", e); } return r; }; })(render);
  window.DMvisDis = { aplicar, resumen, repasa, edita };
})();
