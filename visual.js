/* visual.js — nueva línea visual (se carga tras estilo.js y antes de arrastre.js).
   Solo cambia el aspecto y la colocación en pantalla: no toca datos, campos ni base de datos.
   Quitar su <script> de index.html deja la app exactamente como estaba.

   FASE 0 · base común: colores (índigo de acción, ámbar avisos, verde hecho), Inter + Space Grotesk,
            botones (principal relleno, secundarios con borde fino, 44 px), sin degradados ni sombras fuertes,
            modo oscuro con los mismos criterios.
   FASE 1 · Registrar, de arriba abajo: cabecera con «X de Y ejercicios» y barra fina · «Ahora» (el ejercicio
            en curso, el mismo elemento de siempre movido arriba, con sus series en tarjetas) · franja de
            descanso (usa el temporizador que ya existía) · lista corta del resto · barra fija «Nota» /
            «Finalizar sesión». Lo que no es visual (marcar, series, RM, EVA, medidas, superseries, arrastre,
            notas, alternativo…) sigue siendo el código de siempre. */
(function () {
  "use strict";
  const H = document.documentElement;
  H.classList.add("vis");

  /* ---------- letra ---------- */
  const lk = document.createElement("link");
  lk.rel = "stylesheet";
  lk.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap";
  document.head.appendChild(lk);

  /* ---------- tokens claro / oscuro ---------- */
  const DARK = `--bg:#0f1014;--surface:#181a20;--surface-2:#20232b;--ink:#ecedf1;--muted:#9a9eab;--line:#2a2d36;--grey:#5c6170;
    --accent:#8a91ff;--accent-ink:#0f1014;--accent-soft:#23264a;--ok:#2fa866;--ok-soft:#13261a;--warn:#e0a84a;--warn-soft:#2b2414;
    --vis-acc-fill:#4f46e5;--vis-acc-fill-ink:#fff;--shadow:none;color-scheme:dark;--pain:#F08A55;--bad:#EE6B6B;`;
  const css = `
  html.vis{--bg:#f6f6f8;--surface:#fff;--surface-2:#f1f1f5;--ink:#14151a;--muted:#5f6370;--line:#e7e8ec;--grey:#c3c5cc;
    --accent:#4338ca;--accent-ink:#fff;--accent-soft:#eef0ff;--ok:#137038;--ok-soft:#ecf8f0;--warn:#a55a0c;--warn-soft:#fdf6e8;--pain:#a94818;--bad:#b42f2f;
    --vis-acc-fill:#4338ca;--vis-acc-fill-ink:#fff;
    --f-body:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif;--f-display:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif;
    --f-num:"Space Grotesk","Inter",system-ui,sans-serif;--shadow:0 1px 2px rgba(20,21,26,.04);--r:12px;--r-sm:8px}
  @media (prefers-color-scheme:dark){html.vis:not([data-theme="light"]){${DARK}}}
  html.vis[data-theme="dark"]{${DARK}}

  html.vis body{font-family:var(--f-body);background:var(--bg);color:var(--ink);-webkit-font-smoothing:antialiased}
  html.vis h1,html.vis h2,html.vis h3{font-family:var(--f-display);font-weight:650;letter-spacing:-.015em}
  html.vis .num{font-family:var(--f-num)}

  /* superficies: bordes finos, sin sombras fuertes ni cristal */
  html.vis .card{box-shadow:none;border:1px solid var(--line)}
  html.vis body.lg{background:var(--bg)!important}
  html.vis body.lg .card,html.vis body.lg .rblk{background:var(--surface);border:1px solid var(--line);-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:none;border-radius:16px}
  html.vis body.lg .rblk{border-left:1px solid var(--line)}
  html.vis body.lg .rbh{background:none}
  html.vis body.lg .top,html.vis .top{background:color-mix(in srgb,var(--bg) 92%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:none;border-bottom:1px solid var(--line)}
  html.vis body.lg .regtop{background:var(--bg);-webkit-backdrop-filter:none;backdrop-filter:none;border-radius:0}
  html.vis body.lg .rnchip,html.vis body.lg .seg,html.vis body.lg .btn:not(.primary),html.vis body.lg .kchips button,html.vis body.lg .sldx{background:var(--surface);border-color:var(--line);-webkit-backdrop-filter:none;backdrop-filter:none}
  html.vis body.lg .rnb{background:transparent}
  html.vis body.lg input[type=text],html.vis body.lg textarea,html.vis body.lg select{background:var(--surface)}
  html.vis body.lg .reg-item{border-bottom-color:var(--line)}
  html.vis body.lg .rbnote{background:var(--surface-2)}

  html.vis .head.fx-id{background:var(--surface)!important;background-image:none!important;box-shadow:none}
  html.vis .pmv-lp{background:var(--accent-soft)!important;background-image:none!important}

  /* botones: principal relleno índigo, secundarios con borde fino, 44 px */
  html.vis .btn{min-height:44px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-weight:600;border-radius:10px;box-shadow:none;background-image:none}
  html.vis .btn.ghost{background:transparent;border-color:transparent}
  html.vis .btn.primary,html.vis body.lg .btn.primary{background:var(--vis-acc-fill);border-color:var(--vis-acc-fill);color:var(--vis-acc-fill-ink);background-image:none;box-shadow:none}
  html.vis .btn.primary:hover{filter:brightness(1.08)}
  html.vis .btn.sm{min-height:36px}
  @media (pointer:coarse){html.vis .btn.sm{min-height:44px}}
  html.vis .btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}

  /* ================= FASE 1 · Registrar ================= */
  body.vis-reg{padding-bottom:calc(84px + env(safe-area-inset-bottom))}
  body.vis-reg #qbfab{display:none!important}
  body.vis-reg .rgp{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  body.vis-reg .rgp .impbtn{margin-left:auto}
  body.vis-reg .rgp .rgbar,body.vis-reg #rg-txt,body.vis-reg .rgp .finbtn,body.vis-reg .rdone{display:none!important}
  body.vis-reg.vr-restvis #restt{display:none!important}

  /* cabecera: X de Y ejercicios + barra fina */
  body.vis-reg #main > .head .fx-back .tx{display:none}
  .vr-cn{font-size:17px;font-weight:700;letter-spacing:-.01em;line-height:1.2;overflow-wrap:anywhere}
  body.vis-reg #main > .head h1{font-size:15px;font-weight:500;color:var(--muted);letter-spacing:0;line-height:1.3;margin-top:1px}
  .vr-hp{display:flex;align-items:center;gap:10px;margin-top:6px;min-width:0}
  .vr-hp .vr-pt{font-size:13px;color:var(--muted);white-space:nowrap}
  .vr-hp .vr-pt b{color:var(--ink);font-weight:600}
  .vr-bar{flex:1;height:4px;border-radius:2px;background:var(--surface-2);overflow:hidden;min-width:40px}
  .vr-bar i{display:block;height:100%;background:var(--vis-acc-fill);border-radius:2px;transition:width .3s}

  /* Ahora */
  .vr-now{position:relative;z-index:0;border:1.5px solid var(--accent);border-radius:16px;background:var(--surface);padding:16px;display:flex;flex-direction:column;gap:6px;scroll-margin-top:calc(var(--navh,58px) + 70px)}
  .vr-k{font-family:var(--f-num);font-size:13px;font-weight:600;letter-spacing:.06em;color:var(--muted);text-transform:uppercase;overflow-wrap:anywhere}
  .vr-k b{color:var(--accent);font-weight:700}
  .vr-now .vr-items{display:flex;flex-direction:column;gap:14px}
  .vr-now .reg-item{border:0;padding:0;grid-template-columns:34px minmax(0,1fr);gap:10px}
  .vr-now .reg-item + .reg-item{border-top:1px solid var(--line);padding-top:14px}
  .vr-now .rgrip,.vr-now .rtmini{display:none!important}
  .vr-now .rname,.vr-now .rtitle b{font-size:20px;font-weight:650;line-height:1.25;letter-spacing:-.01em}
  .vr-now .rx,.vr-now .rxbtn{font-family:var(--f-num);font-size:15px;color:var(--ink)}
  .vr-now .cue,.vr-now .rn1t{font-size:13px;color:var(--muted)}
  .vr-now .reg-item .last{display:block;font-size:13px;color:var(--muted);font-weight:400;margin-top:2px}
  .vr-now .reg-item .last b{display:inline;font-size:13px;color:var(--ink);font-weight:600;font-family:var(--f-num)}
  .vr-now .rnb{width:30px;height:30px;font-size:13px}

  /* series como tarjetas */
  .vr-now .sets2{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(110px,1fr))!important;gap:10px;margin-top:8px}
  .vr-now .setrow{position:relative;display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:4px 6px;align-items:center;
    border:1px solid var(--line);border-radius:12px;padding:8px 8px 8px;background:var(--surface)}
  .vr-now .setrow > .sn,.vr-now .setrow > span.num:first-child{grid-column:1/-1;font-size:13px;color:var(--muted);font-family:var(--f-num);font-weight:500;width:auto;text-align:left}
  .vr-now .setrow > input,html.vis body.lg .vr-now .setrow > input{min-width:0;border:1px solid transparent;background:transparent!important;border-radius:8px;text-align:center;font-family:var(--f-num)}
  .vr-now .setrow > input:nth-of-type(1){grid-column:1/-1;font-size:26px;font-weight:600;min-height:44px;padding:2px 4px;color:var(--ink)}
  .vr-now .setrow > input:nth-of-type(n+2),html.vis body.lg .vr-now .setrow > input:nth-of-type(n+2){font-size:15px;min-height:36px;background:color-mix(in srgb,var(--ink) 5%,transparent)!important}
  .vr-now .setrow > input:focus{border-color:var(--accent);outline:none;background:var(--surface)}
  .vr-now .setrow > .rmb{min-height:36px;font-size:13px}
  @media (pointer:coarse){ .vr-now .setrow > input:nth-of-type(n+2),.vr-now .setrow > .rmb{min-height:44px} }
  .vr-now .setrow:not(:has(.rmb)) > input:nth-of-type(2):last-child{grid-column:1/-1}
  .vr-now .setrow.vr-done{background:var(--ok-soft);border-color:color-mix(in srgb,var(--ok) 30%,transparent)}
  .vr-now .setrow.vr-done > input:nth-of-type(1){color:var(--ok)}
  .vr-now .setrow.vr-done > .sn::after,.vr-now .setrow.vr-done > span.num:first-child::after{content:" ✓";color:var(--ok);font-weight:700}
  .vr-now .setrow.vr-cur{border:2px dashed var(--accent);padding:7px}
  .vr-now .ritools{margin-top:6px}
  .vr-now .reg-item.ss-on,.vr-now .reg-item[class*="ss-"]{background:none!important;border-left:0!important;box-shadow:none!important;margin:0!important;padding-left:0!important;padding-right:0!important;border-radius:0!important}
  .vr-now .reg-item::before,.vr-now .reg-item::after{display:none!important}
  .vr-now .ritools .btn,.vr-now .rinb,.vr-now .rimorebtn,.vr-now .rplus{background:var(--surface)!important;color:var(--ink)!important;border:1px solid var(--line)!important;box-shadow:none!important}
  .vr-now .rinb svg,.vr-now .rimorebtn svg{color:var(--muted)}

  /* franja de descanso */
  .vr-rest{display:flex;align-items:center;gap:12px;background:var(--surface-2);border:0;border-radius:14px;padding:12px 14px;width:100%;color:var(--ink);font:inherit;text-align:left;min-height:56px}
  button.vr-rest{cursor:pointer}
  .vr-rest .vr-rn{font-family:var(--f-num);font-size:28px;font-weight:600;line-height:1;min-width:3.2ch}
  .vr-rest .vr-rl{font-size:13px;color:var(--muted);display:flex;flex-direction:column;min-width:0;flex:1}
  .vr-rest .vr-rl > span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .vr-rest .vr-rl b{color:var(--ink);font-weight:600;font-size:15px}
  .vr-rest .vr-go{border:1px solid var(--line);background:var(--surface);border-radius:10px;padding:0 14px;min-height:44px;display:inline-flex;align-items:center;font-weight:600;font-size:15px;color:var(--ink);flex:none}
  .vr-rest.on{background:var(--accent-soft)}
  .vr-rest.on .vr-rn{color:var(--accent)}
  .vr-rest.last .vr-rn{color:var(--warn)}

  /* lista corta del resto */
  body.vis-reg .rbitems:not(.vr-items) .reg-item{grid-template-columns:30px minmax(0,1fr);align-items:center;padding:8px 2px;gap:10px;min-height:48px;cursor:pointer}
  body.vis-reg .rbitems:not(.vr-items) .reg-item.rgone{display:grid}
  body.vis-reg .rbitems:not(.vr-items) .reg-item.collapse{height:auto!important}
  body.vis-reg .rbitems:not(.vr-items) .reg-item.slideout{animation:none!important;transform:none!important;opacity:1!important}
  body.vis-reg .rbitems:not(.vr-items) .reg-item .rbody{display:flex!important;flex-direction:row!important;align-items:center;gap:10px;min-width:0}
  body.vis-reg .rbitems:not(.vr-items) .reg-item > .rnum{align-self:center;margin:0}
  body.vis-reg .rbitems:not(.vr-items) .reg-item .rbody > :not(.rtitle):not(.rxline):not(.rx){display:none!important}
  body.vis-reg .rbitems:not(.vr-items) .reg-item .rxline .ritools,body.vis-reg .rbitems:not(.vr-items) .reg-item .rxline .rn1,body.vis-reg .rbitems:not(.vr-items) .reg-item .cuepen{display:none!important}
  body.vis-reg .rbitems:not(.vr-items) .reg-item .ssrg{display:none}
  body.vis-reg .rbitems:not(.vr-items) .reg-item .rtitle{flex:1;min-width:0;display:flex;align-items:center;gap:6px}
  body.vis-reg .rbitems:not(.vr-items) .reg-item .rtitle label{flex:1;min-width:0}
  body.vis-reg .rbitems:not(.vr-items) .reg-item .rtitle b,body.vis-reg .rbitems:not(.vr-items) .reg-item .rname{font-size:15px;font-weight:500;line-height:1.3;overflow-wrap:break-word;word-break:normal;hyphens:manual}
  body.vis-reg .rbitems:not(.vr-items) .reg-item .rxline{display:flex;justify-content:flex-end;margin:0 0 0 auto;flex:0 1 auto;max-width:40%;min-width:0}
  body.vis-reg .rbitems:not(.vr-items) .reg-item .rtitle .ctag,body.vis-reg .rbitems:not(.vr-items) .reg-item .alttag,body.vis-reg .rbitems:not(.vr-items) .reg-item .ktag{display:none}
  body.vis-reg #main .rbitems:not(.vr-items) .reg-item .rx{min-height:0!important;height:auto!important}
  @media (max-width:560px){ body.vis-reg .rblk .rbp .rbbar{display:none} }
  body.vis-reg .rbitems:not(.vr-items) .reg-item.done .rname,body.vis-reg .rbitems:not(.vr-items) .reg-item.done .rtitle b{text-decoration:none}
  body.vis-reg .rbitems:not(.vr-items) .reg-item.done .up{color:inherit}
  body.vis-reg .rbitems:not(.vr-items) .reg-item .rx{font-family:var(--f-num);font-size:13px;color:var(--muted);white-space:normal;text-align:right;line-height:1.3;margin:0;padding:0;border:0;background:none;min-height:0;pointer-events:none;overflow:visible;text-overflow:clip;max-width:100%;flex:0 1 auto;font-style:normal;width:auto}
  body.vis-reg .rbitems:not(.vr-items) .reg-item.done .rname,body.vis-reg .rbitems:not(.vr-items) .reg-item.done .rtitle b{color:var(--muted)}
  body.vis-reg .rbitems:not(.vr-items) .rnb{width:26px;height:26px;font-size:12px;border:1.5px solid var(--grey);background:transparent!important;color:var(--muted)}
  body.vis-reg .reg-item.done .rnb{background:var(--ok)!important;border-color:var(--ok)!important;color:transparent!important;position:relative}
  body.vis-reg .reg-item.done .rnb::after{content:"✓";position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-size:15px;font-weight:700}
  /* bloques ya hechos: sin el texto descriptivo ni el botón de descanso */
  body.vis-reg .rblk.bdone .rbnote,body.vis-reg .rblk.bdone .rtrow{display:none!important}
  .vr-ph{display:grid;grid-template-columns:30px minmax(0,1fr) auto;align-items:center;gap:10px;padding:8px 2px;min-height:48px;border:0;border-bottom:1px solid var(--line);background:none;width:100%;font:inherit;color:var(--ink);text-align:left;cursor:pointer}
  .vr-ph .vr-pd{width:26px;height:26px;border-radius:50%;border:2px solid var(--accent);display:grid;place-items:center;margin-left:2px}
  .vr-ph .vr-pd::after{content:"";width:10px;height:10px;border-radius:50%;background:var(--accent)}
  .vr-ph b{font-size:15px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .vr-ph .vr-tag{font-size:13px;font-weight:600;color:var(--accent);background:var(--accent-soft);border-radius:999px;padding:3px 10px}

  /* barra fija abajo */
  .vr-foot{position:fixed;left:0;right:0;bottom:0;z-index:46;display:flex;gap:10px;justify-content:center;padding:10px 16px calc(10px + env(safe-area-inset-bottom));
    background:color-mix(in srgb,var(--bg) 94%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-top:1px solid var(--line)}
  .vr-foot .btn{flex:1;max-width:340px;min-height:48px;font-size:15px}
  .vr-foot .btn{white-space:nowrap;padding:0 14px}
  .vr-foot .btn.vr-nt{flex:0 1 140px;min-width:0;display:inline-flex;align-items:center;justify-content:center;gap:8px}
  .vr-foot .btn.vr-nt svg{width:18px;height:18px}
  .vr-foot .vr-nt .qbk{font-size:12px;font-weight:700;background:var(--accent-soft);color:var(--accent);border-radius:999px;padding:1px 7px}
  @media (max-width:760px){ body.vis-reg #restt.on{bottom:calc(78px + env(safe-area-inset-bottom))} }
  @media (min-width:900px){ .vr-now{padding:20px 22px} }
  @media (max-width:560px){ body.vis-reg .rbitems:not(.vr-items) .reg-item .rbody{flex-wrap:wrap!important;row-gap:0} body.vis-reg .rbitems:not(.vr-items) .reg-item .rtitle{align-items:flex-start} body.vis-reg .rbitems:not(.vr-items) .reg-item .rgrip{min-height:36px!important;padding-top:6px!important;padding-bottom:6px!important;margin-top:-6px} body.vis-reg .rbitems:not(.vr-items) .reg-item .rtitle{flex:1 1 100%} body.vis-reg .rbitems:not(.vr-items) .reg-item .rxline{margin:0;max-width:100%;justify-content:flex-start} body.vis-reg .rbitems:not(.vr-items) .reg-item .rx{text-align:left} }
  @media (max-width:420px){ .vr-now{padding:14px 12px} .vr-now .reg-item{grid-template-columns:30px minmax(0,1fr);gap:8px} .vr-now .sets2{grid-template-columns:repeat(auto-fill,minmax(92px,1fr))!important;gap:8px} .vr-now .setrow > input:nth-of-type(1){font-size:24px} .vr-now .setrow{gap:4px} }
  `;
  const st = document.createElement("style");
  st.id = "vis-css";
  st.textContent = css;
  document.head.appendChild(st);

  /* ================= FASE 1 · lógica de colocación ================= */
  const NOTE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>`;
  S.vrPick = S.vrPick || {};
  const on = () => S.view === "sesion" && S.mode === "registrar" && S.draft && S.draft.data && S.draft.data.estado !== "hecha" && !S.noDb && !S.err;
  const nombre = it => String(it.alt || it.ejercicio || it.ejemplos || it.cat || "").trim();
  const cuenta = b => b && b.activo !== false && !b.noRealizado && b.grupo !== "metabolico";

  /* lista ordenada de ejercicios registrables */
  function todos(s) {
    const L = [];
    (s.bloques || []).forEach((b, bi) => { if (!cuenta(b)) return; (b.items || []).forEach((it, ii) => { if (nombre(it) && !it.noHecho) L.push({ b, bi, it, ii }); }); });
    return L;
  }
  /* grupo de superserie que contiene el ejercicio ii */
  function grupo(items, ii) {
    let a = ii, z = ii;
    while (a > 0 && items[a - 1] && items[a - 1].ss) a--;
    while (z < items.length - 1 && items[z] && items[z].ss) z++;
    const r = []; for (let k = a; k <= z; k++) r.push(k); return r;
  }
  function actual(s) {
    const L = todos(s); if (!L.length) return null;
    const pk = S.vrPick[s.id];
    if (pk) { const [bi, ii] = pk.split(".").map(Number); const x = L.find(e => e.bi === bi && e.ii === ii); if (x) return x; delete S.vrPick[s.id]; }
    return L.find(e => !e.it.hecho) || null;
  }
  function siguiente(s, cur) {
    const L = todos(s); const g = grupo(cur.b.items, cur.ii); const last = g[g.length - 1];
    return L.find(e => (e.bi > cur.bi || (e.bi === cur.bi && e.ii > last)) && !e.it.hecho) || null;
  }

  /* cabecera: X de Y ejercicios */
  function progreso(s) { let d = 0, t = 0; todos(s).forEach(e => { t++; if (e.it.hecho) d++; }); return { d, t, pct: t ? Math.round(d / t * 100) : 0 }; }
  function pintaCabecera(s) {
    const p = progreso(s);
    let box = document.getElementById("vr-hp");
    if (!box) {
      const head = document.querySelector("#main > .head");
      const meta = head && (head.querySelector(":scope > div > .row.small.muted") || head.querySelector(":scope > div:not(.mtabs)"));
      box = document.createElement("div"); box.id = "vr-hp"; box.className = "vr-hp";
      if (meta) meta.insertAdjacentElement("afterend", box);
      else { const stk = document.querySelector("#main .stack"); if (!stk) return; stk.prepend(box); }
    }
    const h1 = document.querySelector("#main > .head h1");
    const c = S.clients && S.clients[s.clientId];
    if (h1 && c && !document.getElementById("vr-cn")) h1.insertAdjacentHTML("beforebegin", `<div class="vr-cn" id="vr-cn">${esc(c.nombre || "")}</div>`);
    box.innerHTML = `<span class="vr-pt num"><b>${p.d}</b> de ${p.t} ejercicios</span><span class="vr-bar" role="progressbar" aria-label="Progreso de la sesión" aria-valuemin="0" aria-valuemax="${p.t}" aria-valuenow="${p.d}"><i style="width:${p.pct}%"></i></span>`;
  }

  /* franja de descanso (temporizador existente: RT / rest-start / rest-stop) */
  function rtActivo() { try { return !!(RT && RT.iv && RT.end > Date.now()); } catch (e) { return false; } }
  function restSeg(cur) {
    const its = document.querySelectorAll("#vr-now .rtmini");
    if (its.length) return { t: +its[0].dataset.s, l: its[0].dataset.l };
    const bt = document.querySelector(`#rb-${cur.bi} .rtbtn`);
    return bt ? { t: +bt.dataset.s, l: bt.dataset.l } : null;
  }
  let REST = null; // {t, l, luego}
  function restHtml() {
    if (!REST) return "";
    const luego = REST.luego ? `luego: <b>${esc(REST.luego)}</b>` : `<b>Último ejercicio</b>`;
    if (rtActivo()) {
      const left = Math.ceil((RT.end - Date.now()) / 1000);
      return `<div class="vr-rest on${left <= 5 ? " last" : ""}" id="vr-rest" role="timer" aria-label="Descanso"><span class="vr-rn num" id="vr-rn">${mmss(left)}</span><span class="vr-rl">Descanso<span>${luego}</span></span><button type="button" class="vr-go" data-act="rest-stop">Saltar</button></div>`;
    }
    if (!REST.t) return REST.luego ? `<div class="vr-rest" id="vr-rest"><span class="vr-rl">Siguiente<b>${esc(REST.luego)}</b></span></div>` : "";
    return `<button type="button" class="vr-rest" id="vr-rest" data-act="rest-start" data-s="${REST.t}" data-l="${esc(REST.l || "Descanso")}"><span class="vr-rn num">${restLbl(REST.t)}</span><span class="vr-rl">Descanso<span>${luego}</span></span><span class="vr-go">Iniciar</span></button>`;
  }
  let restEstado = null;
  setInterval(() => {
    const el = document.getElementById("vr-rest"); if (!el) return;
    const act = rtActivo();
    if (act !== restEstado) { restEstado = act; el.outerHTML = restHtml(); vigilaRest(); return; }
    if (act) { const n = document.getElementById("vr-rn"); const left = Math.ceil((RT.end - Date.now()) / 1000); if (n) n.textContent = mmss(left); el.classList.toggle("last", left <= 5); }
  }, 250);
  let IO = null;
  function vigilaRest() {
    if (IO) IO.disconnect();
    const el = document.getElementById("vr-rest"); document.body.classList.remove("vr-restvis");
    if (!el || !("IntersectionObserver" in window)) return;
    IO = new IntersectionObserver(es => { es.forEach(e => document.body.classList.toggle("vr-restvis", e.isIntersecting)); });
    IO.observe(el);
  }

  /* series: hechas en verde y la actual marcada */
  function marcaSeries(root) {
    (root || document).querySelectorAll("#vr-now .sets2").forEach(box => {
      let cur = false;
      box.querySelectorAll(".setrow").forEach(r => {
        const inp = r.querySelector("input"); const v = inp && String(inp.value || "").trim();
        r.classList.toggle("vr-done", !!v);
        const c = !v && !cur; if (c) cur = true; r.classList.toggle("vr-cur", c);
      });
    });
  }
  function ultimaVez(root) {
    root.querySelectorAll(".reg-item .last").forEach(el => {
      if (el.dataset.vr) return; el.dataset.vr = "1";
      const t = el.textContent; const m = t.match(/^\s*Última vez\s*(\([^)]*\))?\s*:\s*(.*)$/);
      if (m) el.innerHTML = `La última vez${m[1] ? " " + esc(m[1]) : ""}: <b>${esc(m[2])}</b>`;
    });
  }

  /* barra fija abajo */
  function pintaPie() {
    let f = document.getElementById("vr-foot");
    if (!f) { f = document.createElement("div"); f.id = "vr-foot"; f.className = "vr-foot"; document.body.appendChild(f); }
    const q = document.getElementById("qbfab"); const k = q && q.querySelector(".qbk");
    f.innerHTML = `<button type="button" class="btn vr-nt" data-act="vr-nota" aria-label="Nota rápida o tendencia">${NOTE_SVG}Nota${k && k.textContent.trim() ? `<span class="qbk num">${esc(k.textContent.trim())}</span>` : ""}</button><button type="button" class="btn primary" data-act="fin-ses">Finalizar sesión</button>`;
  }
  A["vr-nota"] = () => { const q = document.getElementById("qbfab"); if (q) q.click(); };

  function quitar() {
    document.body.classList.remove("vis-reg", "vr-restvis");
    const f = document.getElementById("vr-foot"); if (f) f.remove();
    if (IO) { IO.disconnect(); IO = null; }
  }

  function aplicar() {
    if (!on()) { quitar(); return; }
    const s = S.draft.data; const main = document.getElementById("main"); if (!main) return;
    const stack = main.querySelector(".stack"); if (!stack || !stack.querySelector(".rblk")) { quitar(); return; }
    document.body.classList.add("vis-reg");
    pintaCabecera(s);
    pintaPie();
    /* «Improvisar sesión» pasa a la fila de herramientas (RPE ⇄ · + Test) para ganar espacio */
    const imp = stack.querySelector(".impbar"); const rgp = stack.querySelector(".regtop .rgp");
    if (imp && rgp) { const b = imp.querySelector(".impbtn"); if (b) { b.title = "¿Viene distinto a lo previsto? Improvisa la sesión"; rgp.appendChild(b); imp.remove(); } }
    REST = null;
    const cur = actual(s);
    if (cur) {
      const g = grupo(cur.b.items, cur.ii).filter(k => nombre(cur.b.items[k] || {}));
      let rows = g.map(k => stack.querySelector(`#rb-${cur.bi} .rbitems .reg-item[data-b="${cur.bi}"][data-i="${k}"]`)).filter(Boolean);
      if (!rows.length) {
        const f = regFold(s.id);
        if (f[cur.bi] && !S._vrUnfold) { f[cur.bi] = false; S._vrUnfold = 1; setTimeout(() => { render(); S._vrUnfold = 0; }, 0); }
        return;
      }
      const L = todos(s).filter(e => cuenta(e.b)); const bl = (s.bloques || []).map((b, i) => ({ b, i })).filter(x => cuenta(x.b));
      const bn = bl.findIndex(x => x.i === cur.bi) + 1;
      const sec = document.createElement("section");
      sec.className = "vr-now"; sec.id = "vr-now"; sec.setAttribute("aria-label", "Ejercicio en curso");
      sec.innerHTML = `<div class="vr-k"><b>Ahora</b> · B${bn} · ${esc(cur.b.nombre || BLK_LABEL[cur.b.grupo] || "Bloque")}${g.length > 1 ? " · superserie" : ""}</div><div class="rbitems vr-items"></div>`;
      const box = sec.querySelector(".vr-items");
      /* hueco en la lista que señala dónde estaba */
      const ph = document.createElement("button");
      ph.type = "button"; ph.className = "vr-ph"; ph.dataset.act = "vr-top";
      ph.innerHTML = `<span class="vr-pd" aria-hidden="true"></span><b>${esc(g.map(k => nombre(cur.b.items[k])).join(" + "))}</b><span class="vr-tag">Ahora ↑</span>`;
      rows[0].before(ph);
      rows.forEach(r => { r.classList.remove("rgone", "slideout", "collapse"); r.style.height = ""; box.appendChild(r); });
      const top = stack.querySelector(".regtop");
      const ref = top ? top.nextElementSibling : stack.querySelector(".rblk");
      stack.insertBefore(sec, ref);
      ultimaVez(sec); marcaSeries(sec);
      const nx = siguiente(s, cur); const rs = restSeg(cur);
      REST = { t: rs ? rs.t : 0, l: rs ? rs.l : "", luego: nx ? nombre(nx.it) : "" };
      restEstado = rtActivo();
      sec.insertAdjacentHTML("afterend", restHtml());
      void L;
    }
    vigilaRest();
  }

  A["vr-top"] = () => { const el = document.getElementById("vr-now"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); };

  /* tocar un ejercicio de la lista → pasa a «Ahora» (no guarda nada) */
  document.addEventListener("click", ev => {
    if (!document.body.classList.contains("vis-reg")) return;
    const row = ev.target.closest && ev.target.closest(".rbitems:not(.vr-items) .reg-item"); if (!row) return;
    if (ev.target.closest(".rnum,.rgrip,.ssrg,.nh")) return;
    ev.preventDefault(); ev.stopPropagation();
    S.vrPick[S.draft.data.id] = `${row.dataset.b}.${row.dataset.i}`;
    render();
    setTimeout(() => A["vr-top"](), 30);
  }, true);
  /* al arrastrar, «Ahora» vuelve a seguir el orden (los números de posición cambian) */
  const soltarPick = () => { if (on()) delete S.vrPick[S.draft.data.id]; };
  document.addEventListener("pointerdown", ev => { if (ev.target.closest && ev.target.closest(".reg-item .rgrip")) soltarPick(); }, true);
  document.addEventListener("keydown", ev => { if (/^Arrow(Up|Down)$/.test(ev.key) && ev.target.closest && ev.target.closest(".reg-item .rgrip")) soltarPick(); }, true);
  /* al marcar o desmarcar un ejercicio, «Ahora» vuelve a seguir el orden */
  document.addEventListener("change", ev => {
    const el = ev.target; if (!el || !el.matches || !el.matches("[data-mark]") || !on()) return;
    delete S.vrPick[S.draft.data.id];
  }, true);
  /* al escribir kg, la tarjeta de la serie se pone verde */
  document.addEventListener("input", ev => { if (ev.target.closest && ev.target.closest("#vr-now .setrow")) marcaSeries(); });

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { aplicar(); } catch (e) { console.error("visual.js", e); } return r; }; })(render);
  regProgUpd = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { if (on()) pintaCabecera(S.draft.data); } catch (e) {} return r; }; })(regProgUpd);

  /* ================= FASE 6 · repaso final =================
     1) contraste: colores de fase, ámbar, rojo y naranja usados como texto o como relleno con letra blanca;
        se recorre cada hoja de estilo y se añade la versión legible para claro y oscuro (sin tocar las reglas originales).
     2) toques de 44 px en móvil y tablet (los iconos pequeños crecen solo por dentro, con una zona invisible). */
  const F6 = document.createElement("style"); F6.id = "vis-f6"; document.head.appendChild(F6);
  const F6T = document.createElement("style"); F6T.id = "vis-f6-tinta"; document.head.appendChild(F6T);
  /* tema(sel, oscuro) → reglas para ese tema: elegido a mano (data-theme) o el del sistema (modo automático) */
  const pre = (sel, t) => sel.split(",").map(x => { x = x.trim(); return /^html\b/.test(x) ? x.replace(/^html(\.vis)?/, "html.vis" + t) : "html.vis" + t + " " + x; }).join(",");
  const tema = (sel, css, oscuro, media) => { const w = c => media ? "@media " + media + "{" + c + "}" : c;
    return oscuro ? [w(pre(sel, '[data-theme="dark"]') + "{" + css + "}"), w("@media (prefers-color-scheme:dark){" + pre(sel, ':not([data-theme="light"])') + "{" + css + "}}")]
                  : [w(pre(sel, '[data-theme="light"]') + "{" + css + "}"), w("@media (prefers-color-scheme:light){" + pre(sel, ':not([data-theme="dark"])') + "{" + css + "}}")]; };
  const FIJAS = () => { const L = [];
    const tx = v => `color:color-mix(in srgb,var(${v}) 72%,#000)`;
    // colores puestos en línea (style="color:var(--ph-…)") y colores por variable de cada sección
    for (const v of ["--ph-F1", "--ph-F2", "--ph-F4", "--ph-SMART"]) L.push(...tema(`[style^="color:var(${v})"],[style*=";color:var(${v})"],[style*=" color:var(${v})"]`, tx(v) + "!important", false));
    L.push(...tema(".hsec > h2,.hsec .row h2", "color:color-mix(in srgb,var(--hc) 72%,#000)", false));
    L.push(...tema(".rz .fcard .fx-tt small b", "color:color-mix(in srgb,var(--cc) 72%,#000)", false));
    L.push(...tema(".cgk", "color:color-mix(in srgb,var(--gc) 72%,#000)", false));
    L.push(...tema(".jg.gB", "background:color-mix(in srgb,var(--ph-F2) 76%,#000)", false));
    L.push(...tema(".tag", "color:color-mix(in srgb,var(--dc,var(--grey)) 45%,var(--ink))", false));
    L.push(...tema(".gv-cr .r", "color:color-mix(in srgb,var(--k) 60%,var(--ink))", false));
    L.push(...tema(".blk.g-fuerza.t-FAST .rbk", "color:color-mix(in srgb,#EAB308 45%,var(--ink))", false));
    L.push(...tema(".jg,.fx-avatar", "color:#0f1014", true));
    L.push(...tema(".tag", "color:color-mix(in srgb,var(--dc,var(--grey)) 45%,var(--ink))", true));
    L.push(...tema(".cgk", "color:color-mix(in srgb,var(--gc) 80%,#fff)", true));
    // «Cómo llega hoy»: «Mostrar»/«Ocultar» como secundarios (el principal de Registrar es «Finalizar sesión»)
    L.push("html.vis[class] .llegahide,html.vis[class] .llegabar .llegashow{background:var(--surface)!important;color:var(--accent)!important;border:1px solid var(--line)!important;box-shadow:none!important}");
    L.push(...tema(".thbtn.mnubtn.bkav", "color:#fff!important", true));
    L.push(...tema(".inc-badge", "background:color-mix(in srgb,var(--bad) 72%,#000)!important", true));
    L.push(".finmore summary{color:var(--accent)}");
    L.push(".gx-card:has(> .ok){padding-right:36px}"); // Guía: el ✓ de «visto» no tapa el título
    return L.join("\n"); };
  F6.textContent = `
  /* --- toques de 44 px (móvil y tablet) --- */
  @media (max-width:1024px),(pointer:coarse){
    html.vis :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]),select){min-height:44px!important}
    html.vis button:is(.btn,.chip,.pkb,.zb,.rvch,.al-chip,.c-pat,.iosw,.linkbtn,.lnk,.gx-back,.ddel,.inc-btn,.srow,.ag-d,.rdone,.fx-x),html.vis .seg>button,html.vis .toolbar .seg button{min-height:44px!important}
    html.vis button:is(.iconbtn,.drag,.bnmenu,.rgrip,.rz-grip,.sdup,.sldx,.thbtn,.dmx-teambtn,.mnubtn),html.vis button.btn.sm{min-width:44px!important;min-height:44px!important}
    html.vis button.stpb{min-width:40px!important;min-height:44px!important}
    html.vis .fx-tabs button{min-width:44px}
    html.vis label:not([hidden]):has(> input[type=checkbox]),html.vis label:not([hidden]):has(> input[type=radio]){min-height:44px;display:inline-flex;align-items:center}
    html.vis .brand,html.vis #hdr .brand{min-height:44px}
    html.vis .bk-phj button,html.vis body.vis-dash .bk-phj button,html.vis .fo-flt button,html.vis .fx-flt button,html.vis .inc-seg button,html.vis .ev-leg button,html.vis :is(.kchips,.scale,.sem,.anu-mot,.qd) button,html.vis button:is(.open,.smetabar,.cdrag,.vd-prev,.si,.no,.fqx),html.vis .dh-c button,html.vis #tabs button,html.vis .mnupop button,html.vis body.vis-fic .head.fx-id .wzbtn{min-height:44px!important}
    html.vis #main .reg-item .rgrip{min-height:44px!important;align-self:stretch}
    html.vis :is(.pillbtn,.zx,.fqx,.hgrip,.cdrag){position:relative}
    html.vis .ssrg::after{content:"";position:absolute;inset:-6px}
    html.vis .cdrag::after{content:"";position:absolute;top:0;bottom:0;left:-10px;right:-10px}
    html.vis .sslink::after{content:"";position:absolute;inset:-14px}
    html.vis .pillbtn::after{content:"";position:absolute;left:-4px;right:-4px;top:-11px;bottom:-11px}
    html.vis .zx::after{content:"";position:absolute;inset:-11px}
    html.vis .fqx::after{content:"";position:absolute;top:0;bottom:0;left:-11px;right:-11px}
    html.vis .hgrip::after{content:"";position:absolute;top:0;bottom:0;left:-7px;right:-7px}
  }
  /* --- escala del cierre (RPE, EVA…): en el móvil, dos filas de botones grandes (0–5 / 6–10) --- */
  @media (max-width:560px){
    html.vis .finsc{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px!important;flex:1 1 100%!important;width:100%}
    html.vis .finsc button{width:auto!important;min-width:0!important;height:48px!important;min-height:48px!important;font-size:17px;border-radius:10px}
  }
  @media (max-width:560px){ html.vis .item > .c-ser.stp,html.vis .item > .c-rep{grid-column:span 3} html.vis button.stpb{min-width:44px!important} }
  /* --- un solo botón principal por pantalla: los de las tarjetas pasan a secundarios --- */
  html.vis :is(.hi-ac,.pmv-sh,.dadd,.card.now .nb) .btn.primary,html.vis .btn.primary[data-act="pc-open"],html.vis body.vis-reg .finend .btn.primary,
  html.vis #main .btn.primary[data-act="fo-new"]:not(.fo-head *){background:var(--surface);border-color:var(--line);color:var(--ink)}
  @media (max-width:760px){ html.vis body.con-fab .btn.primary:is(.fx-new,.es-nuevo){background:var(--surface);border-color:var(--line);color:var(--ink)} }
  /* --- ámbar = atención (también en DUO) --- */
  html.vis .duo-tag.dif{color:var(--warn);background:var(--warn-soft)}
  html.vis .duo-pend .warn{background:var(--warn-soft)}
  /* --- detalles sueltos --- */
  html.vis :is(.hv-go,.clgo,.wempty,.msep),html.vis body.vis-hoy .hv-go{color:var(--muted)!important}
  html.vis .kchips button span{opacity:1}
  html.vis #vr-now .ssrg{display:none}
  html.vis .blk-note>input{min-width:0;max-width:100%;flex:1 1 140px}
  html.vis .blk-note>label{display:flex;flex-wrap:wrap;align-items:center;gap:6px;max-width:100%}
  html.vis .blk-note>label input{flex:1 1 110px;min-width:110px;max-width:100%}
  ${FIJAS()}
  `;
  const PH = ["--ph-F1", "--ph-F2", "--ph-F4", "--ph-SMART", "--ph-HIB", "--ph-F3", "--warn", "--ok", "--bad", "--pain", "--accent"];
  const blanco = v => /^(#fff|#ffffff|white|rgb\(255, 255, 255\))$/i.test((v || "").trim());
  const varDe = v => { const m = (v || "").match(/var\((--[\w-]+)\)/); return m && PH.includes(m[1]) ? m[1] : null; };
  let firma = "";
  function tinta() {
    const out = []; let n = 0, k = 0;
    const visita = (rules, media) => { for (const r of rules) {
      if (r.cssRules && !r.style) { visita(r.cssRules, r.conditionText ? (media ? media + " and " : "") + "(" + r.conditionText.replace(/^\(|\)$/g, "") + ")" : media); continue; }
      if (!r.style || !r.selectorText || /::?(before|after|placeholder|selection|-webkit)/.test(r.selectorText)) continue; n++;
      const bg = r.style.getPropertyValue("background-color") || r.style.getPropertyValue("background"), co = r.style.getPropertyValue("color");
      const imp = r.style.getPropertyPriority("color") || r.style.getPropertyPriority("background") || r.style.getPropertyPriority("background-color") ? "!important" : "";
      const vb = varDe(bg), vc = varDe(co), add = (css, osc) => { k++; out.push(...tema(r.selectorText, css + imp, osc, media)); };
      if (vb && blanco(co)) {           // relleno de color con letra blanca
        if (/F1|F2|F4|SMART/.test(vb)) add(`background-color:color-mix(in srgb,var(${vb}) 76%,#000)`, false);
        if (vb === "--accent") add(`background-color:var(--vis-acc-fill)`, true);
        else if (vb !== "--ph-F3" && vb !== "--ph-HIB" && !/\bbtn\b|button/.test(r.selectorText)) add(`color:#0f1014`, true);
      } else if (vc && !vb) {           // color de fase como texto
        if (/F1|F2|F4|SMART/.test(vc)) add(`color:color-mix(in srgb,var(${vc}) 72%,#000)`, false);
        if (/F3|HIB/.test(vc)) add(`color:color-mix(in srgb,var(${vc}) 62%,#fff)`, true);
      } } };
    for (const sh of document.styleSheets) { if (sh.ownerNode === F6T || sh.ownerNode === F6) continue; try { visita(sh.cssRules, ""); } catch (e) {} }
    const f = n + "·" + k; if (f === firma) return; firma = f;
    F6T.textContent = out.join("\n");
  }
  let tT = 0; const tintaPronto = () => { clearTimeout(tT); tT = setTimeout(() => { try { tinta(); } catch (e) { console.error("visual.js tinta", e); } }, 60); };
  new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(x => x.tagName === "STYLE" || x.tagName === "LINK"))) tintaPronto(); }).observe(document.head, { childList: true });
  document.addEventListener("DOMContentLoaded", tintaPronto); window.addEventListener("load", tintaPronto); tintaPronto();

  window.DMvis = { aplicar, actual, progreso, tinta };
})();
