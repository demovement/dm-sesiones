/* DE MOVEMENT book · Sesión: saber dónde estás, deslizar, cambiar fecha y Registrar más sencillo
   - Al abrir una sesión desde una lista: Diseñar en el ordenador y Registrar en móvil/tablet (pantalla táctil).
     Los botones que ya dicen «Registrar» o «Diseñar» se respetan. Sesiones vacías → siempre Diseñar.
   - Franja fija arriba con el modo (DISEÑAR índigo · REGISTRAR verde azulado), el cliente, la fecha, el avance
     y un botón para cambiar de modo; marco de color alrededor de toda la pantalla.
   - Móvil/tablet: deslizar a la izquierda → Registrar; a la derecha → Diseñar.
   - «Cambiar fecha»: hoja propia con calendario de 3 semanas (L–V), días ocupados marcados y motivo opcional
     (se guarda en `movida`). Si es DUO, se mueve también la del compañero. «Anular sesión» queda para eliminar.
   - Registrar: «Cómo llega hoy» en una línea (se abre por sesión), «Ejercicio hecho ✓» grande en «Ahora»,
     el resto de la sesión plegado, y Incidencia, Cambiar fecha, Anular, + Test, escala y Improvisar en «⋯».
   Quitar su <script> de index.html lo revierte (y la línea de anular.js / visual-disenar.js que lo llama). */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  const tactil = () => matchMedia("(pointer:coarse)").matches;
  const enSes = () => S.view === "sesion" && S.draft && S.draft.scope === "session" && S.draft.data;
  const yo = () => (window.dmYo ? dmYo() : "") || "";
  const conEj = s => (s.bloques || []).some(b => (b.items || []).some(it => it.ejercicio || it.ejemplos || it.cat || it.alt));
  const SVG = (p, w = 18) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    dis: SVG(`<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>`),
    reg: SVG(`<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 12l2 2 4-4"/>`),
    cal: SVG(`<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>`),
    mov: SVG(`<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M9 16h6m-2-2 2 2-2 2"/>`),
    anu: SVG(`<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m10 14 4 4M14 14l-4 4"/>`),
    inc: SVG(`<path d="M12 3 2 21h20L12 3z"/><path d="M12 10v4M12 18h.01"/>`),
    test: SVG(`<path d="M9 3h6M10 3v6L5 20h14L14 9V3"/>`),
    esc: SVG(`<path d="M4 7h11M4 17h7"/><path d="m15 4 3 3-3 3M11 14l3 3-3 3"/>`),
    imp: SVG(`<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>`),
    mas: SVG(`<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>`, 20),
    ok: SVG(`<path d="M5 12l5 5L20 7"/>`, 20),
    izq: SVG(`<path d="m15 6-6 6 6 6"/>`, 16), der: SVG(`<path d="m9 6 6 6-6 6"/>`, 16)
  };

  /* ---------- estilos ---------- */
  const st = document.createElement("style"); st.id = "ses-css";
  st.textContent = `
  :root{--ss-d:#4341EC;--ss-ds:#EEEDFE;--ss-dt:#2B29A8;--ss-r:#0F6E56;--ss-rs:#E1F5EE;--ss-rt:#085041;--ss-on:#fff;--ss-dn:#fff}
  :root[data-theme="dark"]{--ss-d:#8E8CF8;--ss-ds:#24234A;--ss-dt:#D9D8FF;--ss-r:#3DBE93;--ss-rs:#0E3129;--ss-rt:#A8E8D2;--ss-on:#06241D;--ss-dn:#14133A}
  @media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--ss-d:#8E8CF8;--ss-ds:#24234A;--ss-dt:#D9D8FF;--ss-r:#3DBE93;--ss-rs:#0E3129;--ss-rt:#A8E8D2;--ss-on:#06241D;--ss-dn:#14133A}}
  body.ss-dis{--ss-c:var(--ss-d);--ss-s:var(--ss-ds);--ss-t:var(--ss-dt)}
  body.ss-reg{--ss-c:var(--ss-r);--ss-s:var(--ss-rs);--ss-t:var(--ss-rt)}
  body.ss-on::after{content:"";position:fixed;inset:0 0 0 var(--lado-w,0px);border:3px solid var(--ss-c);pointer-events:none;z-index:90}
  body.ss-on:has(#modal .modal-bg)::after{display:none}
  .ss-bar{position:sticky;top:var(--navh,58px);z-index:44;display:flex;align-items:center;gap:8px;min-height:52px;margin:0 0 12px;padding:4px 8px 4px 12px;border-radius:12px;
    background:var(--ss-s);color:var(--ss-t);border:1px solid var(--ss-c);overflow:hidden}
  .ss-bar .ss-m{display:inline-flex;align-items:center;gap:4px;font-weight:800;font-size:13px;letter-spacing:.06em;flex:none}
  .ss-bar .ss-m svg{width:18px;height:18px}
  .ss-bar .ss-w{display:flex;flex-direction:column;min-width:0;flex:1;line-height:1.2}
  button.ss-w{border:0;background:none;padding:0;min-height:44px;justify-content:center;font:inherit;text-align:left;cursor:pointer}
  /* Diseñar/Registrar ya está en la franja; en Diseñar, y en el móvil también en Registrar, la franja hace de cabecera */
  body.ss-on #main > .head .mtabs{display:none}
  body.ss-on.vis-dis #main > .head{display:none}
  @media (max-width:760px){body.vis-reg #main > .head,body:is(.vis-reg,.vis-dis) .ss-bar .ss-m b{display:none}}
  .ss-bar .ss-w b{font-size:15px;font-weight:650;color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .ss-bar .ss-w small{font-size:13px;color:var(--ss-t);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .ss-bar .ss-sw{flex:none;display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:0 12px;border-radius:12px;border:1px solid var(--ss-c);background:var(--surface);color:var(--ss-t);font:inherit;font-size:15px;font-weight:700;cursor:pointer}
  .ss-bar .ss-sw:hover{background:var(--ss-s)}
  .ss-bar .ss-pb{position:absolute;left:0;right:0;bottom:0;height:4px;background:color-mix(in srgb,var(--ss-c) 18%,transparent)}
  .ss-bar .ss-pb i{display:block;height:100%;background:var(--ss-c);transition:width .3s}
  body.ss-on .regtop,body.ss-on .bbnav,body.ss-on .regnav{top:calc(var(--navh,58px) + 64px)!important}
  /* pestañas Diseñar / Registrar de la cabecera con los mismos colores */
  body.ss-on .mtab[aria-pressed="true"][data-v="disenar"]{background:var(--ss-d)!important;color:var(--ss-dn)!important;border-color:var(--ss-d)!important}
  body.ss-on .mtab[aria-pressed="true"][data-v="registrar"]{background:var(--ss-r)!important;color:var(--ss-on)!important;border-color:var(--ss-r)!important}
  body.ss-on .mtab[aria-pressed="true"] .mic{background:rgba(255,255,255,.2)!important;color:inherit!important}
  body.ss-on .mtab[aria-pressed="true"] small{color:inherit!important;opacity:.9}
  /* el botón principal de cada modo, del color del modo */
  body.ss-reg #vr-foot .btn.primary,body.ss-reg .ss-hecho{background:var(--ss-r)!important;border-color:var(--ss-r)!important;color:var(--ss-on)!important}
  body.ss-reg #vr-foot .vr-fin:not(.primary){border-color:var(--ss-r);color:var(--ss-r)}
  body.ss-reg #vr-now{border-color:var(--ss-r)!important}
  body.ss-reg #vr-now .vr-k,body.ss-reg #vr-now .vr-k b{color:var(--ss-r)!important}
  body.ss-on #vr-hp{display:none!important}
  body.ss-reg.vis-reg .stack > .finend{display:none!important}
  body.ss-reg #vr-now .setrow.vr-cur{border-color:var(--ss-r)!important}
  #main.ss-in-izq{animation:ssIzq .22s ease-out}#main.ss-in-der{animation:ssDer .22s ease-out}
  @keyframes ssIzq{from{transform:translateX(36px);opacity:.4}to{transform:none;opacity:1}}
  @keyframes ssDer{from{transform:translateX(-36px);opacity:.4}to{transform:none;opacity:1}}
  @media (prefers-reduced-motion:reduce){#main.ss-in-izq,#main.ss-in-der{animation:none}}
  @media (max-width:420px){.ss-bar{gap:8px;padding-left:8px}.ss-bar .ss-m b{font-size:13px}.ss-bar .ss-sw{padding:0 8px}}
  @media (max-width:350px){.ss-bar .ss-m b{display:none}}

  /* Registrar sencillo */
  body.ss-reg.vis-reg .regtop{display:none!important}
  body.ss-reg.vis-reg #main > .inc-row > .inc-btn,body.ss-reg.vis-reg #main > .inc-row > .anu-btn{display:none!important}
  body.ss-reg.vis-reg #main > .inc-row:not(:has(> :not(.inc-btn):not(.anu-btn))){display:none!important}
  .ss-hecho{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;border-radius:12px;font-size:15px;font-weight:700;margin-top:4px}
  .ss-resto-t{display:flex;align-items:center;gap:8px;width:100%;min-height:52px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:650;cursor:pointer;margin:4px 0 8px;text-align:left}
  .ss-resto-t small{color:var(--muted);font-weight:500;font-size:13px}
  .ss-resto-t .sp{flex:1}
  .ss-resto-t svg{transition:transform .2s;color:var(--muted)}
  .ss-resto-t[aria-expanded="true"] svg{transform:rotate(90deg)}
  .ss-resto[hidden]{display:none!important}
  .vr-foot .btn.ss-mas{flex:0 0 52px;width:52px;padding:0!important;display:inline-flex;align-items:center;justify-content:center}
  .ss-menu{display:grid;gap:8px}
  .ss-menu button{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:650;cursor:pointer;text-align:left}
  .ss-menu button small{display:block;font-size:13px;font-weight:500;color:var(--muted)}
  .ss-menu button .i{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:var(--surface-2);color:var(--muted);flex:none}
  .ss-menu button.bad .i{color:var(--bad)}
  .ss-menu h3{font-size:13px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin:8px 0 0}

  /* Cambiar fecha */
  .cf h2{display:flex;align-items:center;gap:8px}
  .cf .sub{font-size:13px;color:var(--muted);margin:-4px 0 12px}
  .cf-nav{display:flex;align-items:center;gap:8px;margin-bottom:8px}
  .cf-nav b{flex:1;text-align:center;font-size:15px}
  .cf-nav button{width:44px;height:44px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);display:grid;place-items:center;cursor:pointer}
  .cf-cal{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
  .cf-cal .dw{font-size:13px;color:var(--muted);text-align:center;font-weight:700}
  .cf-d{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:52px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:inherit;cursor:pointer;padding:4px}
  .cf-d b{font-size:17px;font-family:var(--f-num,inherit);font-weight:600;line-height:1}
  .cf-d small{font-size:13px;color:var(--muted);line-height:1.1;margin-top:4px}
  .cf-d.past{opacity:.4;cursor:default}
  .cf-d.oc{background:color-mix(in srgb,var(--warn) 14%,var(--surface));border-color:color-mix(in srgb,var(--warn) 45%,transparent)}
  .cf-d.oc small{color:var(--warn);font-weight:700}
  .cf-d.act{border:2px dashed var(--ss-d)}
  .cf-d.act small{color:var(--ink)}
  body.ss-reg .llega .anc{opacity:1}
  .cf-d.hoy b{text-decoration:underline;text-underline-offset:3px}
  .cf-d[aria-pressed="true"]{background:var(--ss-d);border-color:var(--ss-d);color:var(--ss-dn)}
  .cf-d[aria-pressed="true"] small{color:inherit}
  .cf-ley{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;color:var(--muted);margin:8px 0 0}
  .cf-ley i{display:inline-block;width:12px;height:12px;border-radius:8px;vertical-align:-1px;margin-right:4px}
  .cf-otro{display:flex;align-items:center;gap:8px;margin-top:8px;font-size:15px;color:var(--muted)}
  .cf-otro input{flex:1;min-width:0}
  .cf-res{margin-top:12px;padding:12px 12px;border-radius:12px;background:var(--surface-2);font-size:15px;line-height:1.4}
  .cf-res .ar{font-weight:700;color:var(--ink)}
  .cf-res .w{display:flex;gap:8px;margin-top:4px;color:var(--ink);font-size:15px}
  .cf-res .w svg{color:var(--warn);flex:none}
  .cf-mot{margin-top:12px}
  .cf-mot > button{background:none;border:0;padding:8px 0;min-height:44px;font:inherit;font-size:15px;font-weight:700;color:var(--accent);cursor:pointer}
  .cf-mot .ch{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 8px}
  .cf-mot .ch button{border:1px solid var(--line);background:var(--surface);border-radius:999px;padding:8px 12px;min-height:44px;font:inherit;font-size:15px;font-weight:650;color:var(--ink);cursor:pointer}
  .cf-mot .ch button[aria-pressed="true"]{border-color:var(--ss-d);background:var(--ss-d);color:var(--ss-dn)}
  .cf-mot input{width:100%}
  .cf > .row:last-child{position:sticky;bottom:-18px;background:var(--surface);padding:12px 0 calc(4px + env(safe-area-inset-bottom));z-index:2;border-top:1px solid var(--line);gap:8px}
  .cf-anu{display:block;margin:8px auto 0;background:none;border:0;min-height:44px;font:inherit;font-size:15px;color:var(--muted);text-decoration:underline;cursor:pointer}
  `;
  document.head.appendChild(st);

  /* ================= 1 · abrir en el modo de cada dispositivo ================= */
  const modoDe = s => (!s || !conEj(s)) ? "disenar" : (tactil() ? "registrar" : "disenar");
  const explicito = el => !!(el && el.textContent && /regist|diseñ|disen/i.test(el.textContent)); // solo el texto que se ve
  if (A["open-session"]) A["open-session"] = (function (prev) {
    return function (el) {
      if (el && el.dataset && el.dataset.id && !explicito(el)) { const s = S.sessions[el.dataset.id]; return prev({ dataset: { id: el.dataset.id, mode: modoDe(s) }, textContent: "" }); }
      return prev(el);
    };
  })(A["open-session"]);

  /* ================= 2 · franja fija y marco ================= */
  function progreso(s) {
    let d = 0, t = 0;
    (s.bloques || []).forEach(b => { if (b.activo === false || b.noRealizado || b.grupo === "metabolico") return; (b.items || []).forEach(it => { if (!it.noHecho && (it.ejercicio || it.ejemplos || it.cat || it.alt)) { t++; if (it.hecho) d++; } }); });
    return { d, t, pct: t ? Math.round(d / t * 100) : 0 };
  }
  const corto = n => { const w = String(n || "").trim().split(/\s+/)[0] || ""; return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); };
  const fecha = f => { if (!f) return ""; const d = new Date(f + "T12:00:00"); return d.toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" }).replace(/,/g, ""); };
  /* Registrar: el avance y, al lado, qué sesión es (y el día, si no es la de hoy) */
  const avance = (s, p) => [`${p.d} de ${p.t} hechos`, s.fecha !== today() ? fecha(s.fecha) : "", sesTitle(s)].filter(Boolean).join(" · ");
  function franja() {
    const B = document.body;
    if (!enSes()) { B.classList.remove("ss-on", "ss-dis", "ss-reg"); const o = document.getElementById("ss-bar"); if (o) o.remove(); return; }
    const s = S.draft.data; const reg = S.mode === "registrar"; const c = S.clients[s.clientId] || {};
    B.classList.add("ss-on"); B.classList.toggle("ss-reg", reg); B.classList.toggle("ss-dis", !reg);
    const main = document.getElementById("main"); if (!main) return;
    let bar = document.getElementById("ss-bar");
    if (!bar || bar.parentElement !== main) { if (bar) bar.remove(); bar = document.createElement("div"); bar.id = "ss-bar"; bar.className = "ss-bar"; main.prepend(bar); }
    else if (main.firstElementChild !== bar) main.prepend(bar);
    const p = progreso(s); const hecha = s.estado === "hecha";
    const det = reg ? [hecha ? `${fecha(s.fecha)} · registrada ✓` : avance(s, p)] : [fecha(s.fecha)];
    if (!reg && s.plantilla) det.push(s.plantilla);
    const fic = !reg || !hecha; // el nombre completo abre su ficha
    const otro = reg ? "disenar" : "registrar";
    bar.setAttribute("role", "region"); bar.setAttribute("aria-label", reg ? "Estás en Registrar" : "Estás en Diseñar");
    bar.innerHTML = `<span class="ss-m">${reg ? I.reg : I.dis}<b>${reg ? "REGISTRAR" : "DISEÑAR"}</b></span>
      ${fic ? `<button type="button" class="ss-w" data-act="back-client" aria-label="Abrir la ficha de ${esc(c.nombre || "")}">` : `<span class="ss-w">`}<b title="${esc(c.nombre || "")}">${esc(fic ? c.nombre || "" : corto(c.nombre))}</b><small>${esc(det.join(" · "))}</small>${fic ? "</button>" : "</span>"}
      <button type="button" class="ss-sw" data-act="mode" data-v="${otro}" aria-label="Pasar a ${reg ? "Diseñar" : "Registrar"}">${reg ? I.izq + "Diseñar" : "Registrar" + I.der}</button>
      ${reg && !hecha && p.t ? `<span class="ss-pb" aria-hidden="true"><i style="width:${p.pct}%"></i></span>` : ""}`;
  }
  /* cuando se marca un ejercicio, el avance de la franja se actualiza sin repintar */
  if (typeof regProgUpd === "function") regProgUpd = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { if (enSes() && S.mode === "registrar") { const s = S.draft.data, p = progreso(s); const sm = document.querySelector("#ss-bar .ss-w small"); if (sm) sm.textContent = avance(s, p); const i = document.querySelector("#ss-bar .ss-pb i"); if (i) i.style.width = p.pct + "%"; } } catch (e) {} return r; }; })(regProgUpd);

  /* ================= 3 · deslizar entre Diseñar y Registrar ================= */
  function cambiarModo(to, dir) {
    if (!enSes() || S.mode === to) return;
    try { if (typeof flush === "function") flush(); } catch (e) {}
    S.mode = to; render(); window.scrollTo(0, 0);
    const m = document.getElementById("main"); if (m) { m.classList.remove("ss-in-izq", "ss-in-der"); void m.offsetWidth; m.classList.add(dir === "izq" ? "ss-in-izq" : "ss-in-der"); setTimeout(() => m.classList.remove("ss-in-izq", "ss-in-der"), 300); }
  }
  let T0 = null;
  const NOSW = "input,textarea,select,[contenteditable],.rgrip,.drag,.rz-grip,canvas,.modal,.noswipe,.vd-foot,.vr-foot,#tabs";
  document.addEventListener("touchstart", e => {
    T0 = null; if (!enSes() || e.touches.length !== 1) return; if (document.querySelector("#modal .modal-bg")) return;
    const t = e.target; if (!t || !t.closest || t.closest(NOSW)) return;
    const x = e.touches[0].clientX; if (x < 24 || x > innerWidth - 24) return; // bordes: gesto «atrás» del sistema
    for (let n = t; n && n !== document.body; n = n.parentElement) { if (n.scrollWidth > n.clientWidth + 4) { const ox = getComputedStyle(n).overflowX; if (ox === "auto" || ox === "scroll") return; } }
    T0 = { x, y: e.touches[0].clientY, t: Date.now() };
  }, { passive: true });
  document.addEventListener("touchcancel", () => { T0 = null; }, { passive: true });
  document.addEventListener("touchend", e => {
    if (!T0) return; const p = e.changedTouches[0]; const dx = p.clientX - T0.x, dy = p.clientY - T0.y, dt = Date.now() - T0.t; T0 = null;
    if (dt > 700 || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2) return;
    if (window.getSelection && String(getSelection()).trim()) return;
    cambiarModo(dx < 0 ? "registrar" : "disenar", dx < 0 ? "izq" : "der");
  }, { passive: true });
  function consejo() {
    if (!enSes() || !tactil()) return;
    let v = "0"; try { v = localStorage.getItem("dm-ss-desliza") || "0"; } catch (e) {}
    if (v === "1") return; try { localStorage.setItem("dm-ss-desliza", "1"); } catch (e) {}
    setTimeout(() => toast("Consejo: desliza a la izquierda para Registrar y a la derecha para Diseñar"), 600);
  }

  /* ================= 4 · cambiar fecha ================= */
  const MOT = [["noviene", "No viene"], ["estimulo", "Cambio de estímulo"], ["salud", "Enfermedad o lesión"], ["viaje", "Viaje o vacaciones"], ["horario", "Cambio de horario"], ["otro", "Otro"]];
  const DW = ["L", "M", "X", "J", "V"];
  const lunes = f => { const d = new Date(f + "T12:00:00"); const w = (d.getDay() + 6) % 7; return addDays(f, -w); };
  const sesDe = sid => (S.draft && S.draft.scope === "session" && S.draft.data && S.draft.data.id === sid) ? S.draft.data : S.sessions[sid];
  const pareja = s => (s && s.duo && s.duo.sid && S.sessions[s.duo.sid]) ? S.sessions[s.duo.sid] : null;
  function ocupadas(s, f) {
    const pj = pareja(s);
    return sessionsOf(s.clientId).filter(x => x.id !== s.id && x.fecha === f && !x.cancelada && (!pj || x.id !== pj.id));
  }
  function hojaFecha() {
    const C = S.cf; const s = sesDe(C.sid); if (!s) return "";
    const c = S.clients[s.clientId] || {}; const hoy = today();
    let cal = DW.map(d => `<span class="dw">${d}</span>`).join("");
    for (let w = 0; w < 3; w++) for (let k = 0; k < 5; k++) {
      const f = addDays(C.base, w * 7 + k); const oc = ocupadas(s, f); const past = f < hoy;
      const cls = ["cf-d", past ? "past" : "", oc.length ? "oc" : "", f === s.fecha ? "act" : "", f === hoy ? "hoy" : ""].filter(Boolean).join(" ");
      const d = new Date(f + "T12:00:00");
      const lbl = f === s.fecha ? "ahora" : oc.length ? "ocupado" : d.getDate() === 1 || (w === 0 && k === 0) ? d.toLocaleDateString("es-ES", { month: "short" }) : "";
      cal += `<button type="button" class="${cls}" data-act="cf-dia" data-v="${f}" aria-pressed="${C.dia === f}" ${past ? 'aria-disabled="true"' : ""} aria-label="${esc(fmtLong(f))}${oc.length ? ", ya tiene sesión" : ""}${f === s.fecha ? ", fecha actual" : ""}"><b>${d.getDate()}</b><small>${esc(lbl)}</small></button>`;
    }
    const mes0 = new Date(addDays(C.base, 7) + "T12:00:00").toLocaleDateString("es-ES", { month: "long", year: "numeric" }); const mes = mes0.charAt(0).toUpperCase() + mes0.slice(1);
    const oc = C.dia ? ocupadas(s, C.dia) : [];
    const res = C.dia && C.dia !== s.fecha
      ? `<div class="cf-res" role="status"><span>${esc(fmtLong(s.fecha))}</span> → <span class="ar">${esc(fmtLong(C.dia))}</span><br><small class="muted">Se mantiene todo el diseño${pareja(s) ? ". También se mueve la del compañero del DUO" : ""}.</small>${oc.length ? `<div class="w">${ic("alert", 18)}<span>Ese día ya tiene sesión (${esc(oc.map(x => x.plantilla || x.tipo || "otra sesión").join(", "))}). Quedarán las dos.</span></div>` : ""}</div>`
      : `<div class="cf-res muted" role="status">Toca el día nuevo en el calendario.</div>`;
    const mot = C.verMot || C.mot
      ? `<div class="ch" role="group" aria-label="Motivo">${MOT.map(([k, l]) => `<button type="button" data-act="cf-mot" data-v="${k}" aria-pressed="${C.mot === k}">${l}</button>`).join("")}</div><input type="text" id="cf-nota" maxlength="200" placeholder="Detalle (opcional)" value="${esc(C.nota || "")}">`
      : `<button type="button" data-act="cf-vermot">+ Añadir motivo (opcional)</button>`;
    const puedeAnular = s.estado !== "hecha" && enSes() && S.draft.data.id === s.id && A["anu-open"];
    return `<div class="cf"><h2>${I.mov} Cambiar fecha</h2><p class="sub">${esc(c.nombre || "")} · ahora: ${esc(fmtLong(s.fecha || hoy))}${s.plantilla ? ` · ${esc(s.plantilla)}` : ""}</p>
      <div class="cf-nav"><button type="button" data-act="cf-sem" data-v="-1" aria-label="Semanas anteriores">${I.izq}</button><b>${esc(mes)}</b><button type="button" data-act="cf-sem" data-v="1" aria-label="Semanas siguientes">${I.der}</button></div>
      <div class="cf-cal" role="group" aria-label="Elige el día">${cal}</div>
      <div class="cf-ley"><span><i style="border:2px dashed var(--ss-d)"></i>Fecha actual</span><span><i style="background:color-mix(in srgb,var(--warn) 30%,var(--surface))"></i>Ya tiene sesión</span></div>
      <label class="cf-otro">Otro día<input type="date" id="cf-otro" value="${esc(C.dia || "")}"></label>
      ${res}
      <div class="cf-mot">${mot}</div>
      ${puedeAnular ? `<button type="button" class="cf-anu" data-act="cf-anular">¿No se va a hacer? Anular sesión</button>` : ""}
      <div class="row" style="margin-top:8px"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="cf-go">${C.dia && C.dia !== s.fecha ? `Mover al ${esc(fmt(C.dia))}` : "Mover"}</button></div></div>`;
  }
  const leerNota = () => { const n = document.getElementById("cf-nota"); if (n && S.cf) S.cf.nota = n.value; };
  const pintarFecha = () => { leerNota(); const y = document.querySelector("#modal .modal"); const sc = y ? y.scrollTop : 0; modal(hojaFecha()); const y2 = document.querySelector("#modal .modal"); if (y2) y2.scrollTop = sc; const f = document.activeElement; if (f && f.id === "cf-otro") f.blur(); };
  A["cf-open"] = el => {
    const sid = (el && el.dataset && el.dataset.sid) || (enSes() && S.draft.data.id); const s = sid && sesDe(sid); if (!s) return;
    try { if (typeof flush === "function") flush(); } catch (e) {}
    const hoy = today(); S.cf = { sid, dia: "", base: lunes(s.fecha && s.fecha > hoy ? s.fecha : hoy), mot: "", nota: "", verMot: false };
    modal(hojaFecha()); const f = document.activeElement; if (f && f.id === "cf-otro") f.blur();
  };
  A["cf-sem"] = el => { S.cf.base = addDays(S.cf.base, 7 * (+el.dataset.v || 1)); pintarFecha(); };
  A["cf-dia"] = el => { if (el.getAttribute("aria-disabled") === "true") return; S.cf.dia = el.dataset.v; pintarFecha(); };
  A["cf-mot"] = el => { S.cf.mot = S.cf.mot === el.dataset.v ? "" : el.dataset.v; pintarFecha(); };
  A["cf-vermot"] = () => { S.cf.verMot = true; pintarFecha(); const n = document.getElementById("cf-nota"); if (n) n.blur(); };
  A["cf-anular"] = () => { closeModal(); setTimeout(() => A["anu-open"](), 30); };
  document.addEventListener("change", e => { if (e.target && e.target.id === "cf-otro" && S.cf && e.target.value) { S.cf.dia = e.target.value; S.cf.base = lunes(e.target.value); pintarFecha(); } });
  document.addEventListener("input", e => { if (e.target && e.target.id === "cf-nota") leerNota(); });
  /* pasa una sesión a otro día (y la del compañero, si es DUO). Cambia al momento; `listo` avisa cuando está guardada y, si falla, lo deja como estaba.
     La usan «Cambiar fecha» y el arrastre de «Esta semana» (calendario.js) */
  function mueve(sid, nueva, { mot = "", nota = "" } = {}) {
    const s = sesDe(sid), antes = s.fecha, pj = pareja(s), ids = [sid, ...(pj && pj.fecha === antes ? [pj.id] : [])], orden = {};
    const reg = { de: antes, a: nueva, motivo: mot, motivoTxt: (MOT.find(m => m[0] === mot) || [, ""])[1], nota: nota.trim(), por: yo(), cuando: new Date().toISOString() };
    const cambia = async (id, f) => {
      if (S.draft && S.draft.scope === "session" && S.draft.data && S.draft.data.id === id) { f(S.draft.data); S.sessions[id] = S.draft.data; queueSave(); return flush(); }
      const x = clone(S.sessions[id]); f(x); S.sessions[id] = x; return write("sessions/" + id, x);
    };
    const atras = () => Promise.all(ids.filter(id => S.sessions[id] && S.sessions[id].fecha === nueva).map(id => cambia(id, x => { x.fecha = antes; x.movida = (x.movida || []).slice(0, -1); if (orden[id] != null) x.orden = orden[id]; else delete x.orden; })));
    const listo = Promise.all(ids.map(id => cambia(id, x => { orden[id] = x.orden; x.movida = [...(x.movida || []), reg]; x.fecha = nueva; delete x.orden; if (x.estado !== "hecha") x.estado = "plan"; })))
      .catch(e => { console.error(e); atras().catch(() => {}); toast("No se ha podido mover. Prueba otra vez."); throw e; });
    return { ids, listo, deshacer: atras };
  }
  A["cf-go"] = async () => {
    leerNota(); const C = S.cf; if (!C) return; const s = sesDe(C.sid); if (!s) return;
    if (!C.dia || C.dia === s.fecha) { toast("Elige el día nuevo"); return; }
    const nueva = C.dia, M = mueve(s.id, nueva, { mot: C.mot, nota: C.nota });
    try { await M.listo; } catch (e) { render(); return; }
    closeModal(); render();
    toastUndo(`Sesión pasada al ${fmtLong(nueva)}`, async () => { await M.deshacer(); render(); });
  };

  /* ================= 5 · Registrar más sencillo ================= */
  S.ssLlega = S.ssLlega || {}; S.ssResto = S.ssResto || {};
  /* «Cómo llega hoy»: en una línea; se abre solo para esta sesión (no se guarda) */
  if (typeof llegaHtml === "function") {
    llegaHtml = (function (prev) {
      return function (s) {
        let old = "0"; try { old = lsGet("dm-llega", "0"); } catch (e) {}
        const abierta = !!(s && S.ssLlega[s.id]);
        try { lsSet("dm-llega", abierta ? "0" : "1"); } catch (e) {}
        try { return prev.apply(this, arguments); } finally { try { lsSet("dm-llega", old); } catch (e) {} }
      };
    })(llegaHtml);
    A["llega-tog"] = () => { const s = enSes(); if (!s) return; S.ssLlega[s.id] = !S.ssLlega[s.id]; render(); };
  }
  let hechoT = 0;
  A["ss-hecho"] = () => {
    const inp = document.querySelector("#vr-now input[data-mark]:not(:checked)"), now = document.getElementById("vr-now"); if (!inp || Date.now() - hechoT < 400) return; // un doble toque sin querer no marca el ejercicio siguiente
    hechoT = Date.now(); const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
    inp.checked = true; inp.dispatchEvent(new Event("change", { bubbles: true }));
    setTimeout(() => { if (!enSes()) return; if (document.getElementById("vr-now") === now) render(); const n = document.getElementById("vr-now"); if (n) { const y = n.getBoundingClientRect().top + scrollY - (document.getElementById("ss-bar") ? 140 : 80); window.scrollTo({ top: Math.max(0, y), behavior: quieto ? "auto" : "smooth" }); } }, 220);
  };
  A["ss-resto"] = () => { const s = enSes(); if (!s) return; S.ssResto[s.id] = !S.ssResto[s.id]; render(); };
  A["ss-mas"] = () => {
    const s = enSes(); if (!s) return; const e = document.querySelector('[data-act="esc-all"]');
    const it = (act, i, t, sub, cls) => `<button type="button" data-act="${act}" class="${cls || ""}"><span class="i">${i}</span><span>${t}${sub ? `<small>${sub}</small>` : ""}</span></button>`;
    modal(`<h2>Más opciones</h2><div class="ss-menu">
      ${it("ss-m-fecha", I.mov, "Cambiar fecha", "Pasarla a otro día")}
      ${document.querySelector(".inc-btn") ? it("ss-m-inc", I.inc, "Incidencia", "Algo que hay que pasar a Notion") : ""}
      ${document.querySelector(".impbtn") ? it("ss-m-imp", I.imp, "Improvisar sesión", "Viene distinto a lo previsto") : ""}
      ${document.querySelector('[data-act="reg-test"]') ? it("ss-m-test", I.test, "+ Test", "Añadir un test a la sesión") : ""}
      ${e ? it("ss-m-esc", I.esc, `Escala de esfuerzo: ${esc((e.textContent || "").replace("⇄", "").trim())}`, "Toca para cambiarla") : ""}
      ${A["anu-open"] && s.estado !== "hecha" ? it("ss-m-anu", I.anu, "Anular sesión", "No se va a hacer: eliminarla", "bad") : ""}
      </div><div class="row" style="margin-top:12px"><span class="spacer"></span><button type="button" class="btn" data-act="modal-close">Cerrar</button></div>`);
  };
  const tras = f => () => { closeModal(); setTimeout(f, 30); };
  A["ss-m-fecha"] = tras(() => A["cf-open"]());
  A["ss-m-anu"] = tras(() => A["anu-open"]());
  A["ss-m-inc"] = tras(() => { const b = document.querySelector(".inc-btn"); if (b) b.click(); });
  A["ss-m-imp"] = tras(() => { const b = document.querySelector(".impbtn"); if (b) b.click(); });
  A["ss-m-test"] = tras(() => { const b = document.querySelector('[data-act="reg-test"]'); if (b) b.click(); });
  A["ss-m-esc"] = () => { const b = document.querySelector('[data-act="esc-all"]'); if (b) b.click(); setTimeout(() => A["ss-mas"](), 60); };

  function registrar() {
    if (!enSes() || S.mode !== "registrar" || !document.body.classList.contains("vis-reg")) return;
    const s = S.draft.data; const main = document.getElementById("main"); const stack = main && main.querySelector(".stack"); if (!stack) return;
    /* pie: Nota · ⋯ · Finalizar */
    const f = document.getElementById("vr-foot");
    if (f && !f.querySelector(".ss-mas")) { const p = f.querySelector('[data-act="fin-ses"]'); if (p) p.insertAdjacentHTML("beforebegin", `<button type="button" class="btn ss-mas" data-act="ss-mas" aria-label="Más opciones: cambiar fecha, incidencia, anular…" title="Más opciones">${I.mas}</button>`); }
    /* «Ejercicio hecho» grande en «Ahora» */
    const now = document.getElementById("vr-now");
    if (now && !now.querySelector(".ss-hecho") && now.querySelector("input[data-mark]:not(:checked)")) {
      const n = now.querySelectorAll(".reg-item:not(.nh)").length;
      now.insertAdjacentHTML("beforeend", `<button type="button" class="btn primary ss-hecho" data-act="ss-hecho">${I.ok}${n > 1 ? "Superserie hecha" : "Ejercicio hecho"}</button>`);
    }
    /* el resto de la sesión, plegado */
    if (now && !stack.querySelector(".ss-resto")) {
      const bl = [...stack.querySelectorAll(":scope > .rblk")]; if (!bl.length) return;
      const quedan = bl.reduce((a, b) => a + b.querySelectorAll(".reg-item:not(.done):not(.nh)").length, 0);
      const box = document.createElement("div"); box.className = "ss-resto"; box.id = "ss-resto";
      const ab = !!S.ssResto[s.id]; box.hidden = !ab;
      bl[0].before(box); bl.forEach(b => box.appendChild(b));
      box.insertAdjacentHTML("beforebegin", `<button type="button" class="ss-resto-t" data-act="ss-resto" aria-expanded="${ab}" aria-controls="ss-resto">${I.der}<span>Resto de la sesión</span><span class="sp"></span><small>${quedan ? `${quedan} por hacer` : "todo hecho"}</small></button>`);
    }
  }

  /* ================= enganches ================= */
  render = (function (prev) {
    return function (...a) {
      const r = prev.apply(this, a);
      try { franja(); registrar(); consejo(); } catch (e) { console.error("sesion.js", e); }
      return r;
    };
  })(render);
  window.DMses = { cambiarModo, modoDe, franja, mueve };
})();
