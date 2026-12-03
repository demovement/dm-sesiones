/* DE MOVEMENT book · Plan mes a mes (bloque visual de la ficha, pestaña Resumen)
   - Meta a largo plazo arriba y aparte: se pone al principio y solo cambia cuando se consigue
     («✓ Conseguida» la guarda en «Conseguidas» con la fecha). No se repite cada mes.
   - Tira de meses (los anteriores, el actual y el siguiente): cada mes con su objetivo 🎯 y cuántas sesiones lleva.
     Los meses sin objetivo primario se marcan en ámbar.
   - Para el mes elegido: objetivo primario y secundarios (cada mes los suyos; «Copiar los de …» trae los del mes anterior)
     y una línea de sesiones: hechas (verde), planificadas, sin registrar (rojo) y huecos que faltan hasta su servicio.
     Dice por dónde va («Sesión 3 de 8 · próxima: jue 10») y cada sesión se abre con un toque.
   - Tocar una sesión del mes: Diseñar / Registrar, cambiarla por otra plantilla (avisa de que se pierde la creada y ofrece pasarla
     a otro día) o moverla de día. Mantener pulsada y arrastrarla sobre otra: las dos intercambian el día. Todo con «Deshacer».
   - «Planificar mes», los días habituales y la progresión de cargas siguen igual (periodo.js), aquí solo se muestran.
   Sustituye a la tarjeta «Plan de …» de index.html. Datos: objetivos.mes[AAAA-MM] = {primario, secundarios},
   objetivos.largo = [texto], objetivos.largoLogrados = [{txt, fecha}]. */
(function () {
  "use strict";
  const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const MES3 = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const DN = { L: "Lun", M: "Mar", X: "Mié", J: "Jue", V: "Vie" };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const mesMas = (k, n) => { const d = new Date(k + "-15T12:00:00"); d.setMonth(d.getMonth() + n); return iso(d).slice(0, 7); };
  const nomMes = k => MES[+k.slice(5, 7) - 1] || k;
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const wd = f => ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"][new Date(f + "T12:00:00").getDay()];
  const cupo = c => (window.DMperiodo ? DMperiodo.cupo(c) : null);
  const delMes = (c, k) => sessionsOf(c.id).filter(s => s.fecha && s.fecha.slice(0, 7) === k && s.estado !== "cancelada" && !s.cancelada).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const corto = t => String(t || "").replace(/^[A-ZÁÉÍÓÚ]+\s*·\s*/, "");
  S.pmv = S.pmv || {};

  const st = document.createElement("style");
  st.textContent = `
  .pmv{padding:16px}
  .pmv-top{display:flex;align-items:center;gap:10px;margin-bottom:12px}
  .pmv-top h2{margin:0;font-size:20px;flex:1}
  .pmv-lp{border-radius:14px;padding:12px 14px;background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 14%,var(--surface)),color-mix(in srgb,var(--accent) 5%,var(--surface)));border:1px solid color-mix(in srgb,var(--accent) 30%,var(--line));margin-bottom:14px}
  .pmv-lp-h{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 8px;font-weight:800;color:var(--accent);font-size:13px;text-transform:uppercase;letter-spacing:.04em;margin-bottom:8px}
  .pmv-lp-h small{text-transform:none;letter-spacing:0;font-weight:600;color:var(--muted)}
  .pmv-lpi{display:flex;align-items:center;gap:8px;padding:6px 0}
  .pmv-lpi + .pmv-lpi{border-top:1px dashed color-mix(in srgb,var(--accent) 25%,var(--line))}
  .pmv-lpi b{flex:1;min-width:0;font-size:17px;line-height:1.3;overflow-wrap:anywhere}
  .pmv-lpi .btn{min-height:40px;white-space:nowrap}
  .pmv-lpi .pmv-x{flex:none;width:40px;height:40px;border:0;background:transparent;color:var(--muted);border-radius:10px;cursor:pointer;font-size:15px}
  .pmv-lp input,.pmv-sec input{width:100%;min-height:44px;font:inherit;border:1.5px dashed var(--line);border-radius:10px;padding:0 12px;background:var(--surface);color:var(--ink)}
  .pmv-lp details{margin-top:8px;font-size:15px}
  .pmv-lp details summary{cursor:pointer;color:var(--muted);font-weight:650;min-height:32px;display:flex;align-items:center}
  .pmv-lp details li{margin:4px 0}
  .pmv-lp details small{color:var(--muted)}
  .pmv-ms{display:flex;gap:8px;overflow-x:auto;padding:4px 4px 8px 2px;margin:0 -2px 6px;scroll-snap-type:x proximity;scrollbar-width:thin}
  .pmv-m{flex:0 0 auto;min-width:68px;scroll-snap-align:center;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 8px 7px;border:1.5px solid var(--line);border-radius:12px;background:var(--surface);font:inherit;color:var(--ink);cursor:pointer}
  .pmv-m .n{font-weight:800;font-size:15px;text-transform:capitalize}
  .pmv-m .y{font-size:13px;color:var(--muted);font-weight:600;font-variant-numeric:tabular-nums}
  .pmv-m .bar{width:44px;height:5px;border-radius:3px;background:var(--surface-2);overflow:hidden;display:flex}
  .pmv-m .bar i{display:block;height:100%;background:var(--ok)}
  .pmv-m .bar u{display:block;height:100%;background:color-mix(in srgb,var(--accent) 45%,transparent);text-decoration:none}
  .pmv-m .o{position:absolute;top:5px;right:5px;width:9px;height:9px;border-radius:50%}
  .pmv-m{position:relative}
  .pmv-m .o.si{background:var(--ok)} .pmv-m .o.no{background:var(--warn)}
  .pmv-m.hoy .n::after{content:" ·";color:var(--accent)}
  .pmv-m[aria-pressed="true"]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--surface));box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 18%,transparent)}
  .pmv-mh{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin:4px 0 10px}
  .pmv-mh h3{margin:0;font-size:20px;text-transform:capitalize}
  .pmv-mh small{color:var(--muted);font-size:13px;font-weight:650}
  .pmv-obj{display:grid;gap:10px;margin-bottom:14px}
  .pmv-pri{border-left:5px solid var(--ok);border-radius:12px;background:color-mix(in srgb,var(--ok) 8%,var(--surface));padding:10px 12px}
  .pmv-pri.vacio{border-left-color:var(--warn);background:color-mix(in srgb,var(--warn) 9%,var(--surface))}
  .pmv-pri label{display:block;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin-bottom:6px}
  .pmv-pri textarea{display:block;width:100%;min-height:52px;resize:vertical;font:inherit;font-size:17px;font-weight:700;line-height:1.3;border:1.5px solid transparent;border-radius:10px;padding:8px 10px;background:var(--surface);color:var(--ink)}
  .pmv-pri textarea:focus{border-color:var(--accent);outline:none}
  .pmv-pri .pmv-cp{margin-top:8px}
  .pmv-sec .h{font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin-bottom:6px}
  .pmv-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}
  .pmv-chip{display:inline-flex;align-items:center;gap:2px;padding:4px 4px 4px 12px;border-radius:999px;background:var(--surface-2);border:1px solid var(--line);font-size:15px;max-width:100%}
  .pmv-chip span{overflow-wrap:anywhere}
  .pmv-chip button{width:36px;height:36px;border:0;background:transparent;color:var(--muted);border-radius:50%;cursor:pointer;flex:none}
  .pmv-ses{border:1px solid var(--line);border-radius:14px;padding:12px;background:var(--surface-2)}
  .pmv-sh{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}
  .pmv-sh > div{flex:1;min-width:170px}
  .pmv-sh b{display:block;font-size:17px}
  .pmv-sh small{color:var(--muted);font-size:13px}
  .pmv-prog{display:flex;gap:3px;height:10px;margin-bottom:12px}
  .pmv-prog span{flex:1;border-radius:3px;background:var(--line)}
  .pmv-prog .h{background:var(--ok)} .pmv-prog .p{background:color-mix(in srgb,var(--accent) 55%,transparent)} .pmv-prog .r{background:var(--bad)}
  .pmv-tl{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:6px}
  .pmv-s{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:1px;min-height:58px;padding:7px 9px;border-radius:11px;border:1.5px solid var(--line);background:var(--surface);font:inherit;color:var(--ink);text-align:left;cursor:pointer;line-height:1.2}
  .pmv-s .d{font-weight:800;font-size:15px}
  .pmv-s small{font-size:13px;color:var(--muted);font-weight:600;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .pmv-s.h{border-color:color-mix(in srgb,var(--ok) 55%,var(--line));background:color-mix(in srgb,var(--ok) 10%,var(--surface))}
  .pmv-s.h .d::after{content:" ✓";color:var(--ok)}
  .pmv-s.p{border-color:color-mix(in srgb,var(--accent) 45%,var(--line))}
  .pmv-s.r{border-color:color-mix(in srgb,var(--bad) 55%,var(--line));background:color-mix(in srgb,var(--bad) 7%,var(--surface))}
  .pmv-s.r small{color:var(--bad)}
  .pmv-s.sig{border-color:var(--accent);background:var(--accent);color:#fff}
  .pmv-s.sig small{color:#fff;opacity:.9}
  .pmv-s.hoy{box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 30%,transparent)}
  .pmv-s.v{border-style:dashed;background:transparent;color:var(--muted);cursor:default;justify-content:center;align-items:center}
  .pmv-ley{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:10px;font-size:13px;color:var(--muted)}
  .pmv-ley i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}
  .pmv-dias{margin-top:10px;font-size:15px;color:var(--muted)}
  .pmv-dias b{color:var(--ink)}
  .pmv-foot{display:flex;flex-direction:column;gap:12px;margin-top:14px;padding-top:12px;border-top:1px solid var(--line)}
  .pmv-foot .pm-row{display:flex;align-items:center;gap:12px}
  .pmv-foot .pm-row > div{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
  .pmv-foot small{color:var(--muted);font-size:13px}
  .pmv-foot .pm-fin{display:flex;flex-direction:column;align-items:flex-start;gap:2px}
  @media (max-width:420px){ .pmv{padding:14px 12px} .pmv-sh .btn{width:100%;justify-content:center} .pmv-lpi{flex-wrap:wrap} .pmv-lpi b{flex-basis:100%} }`;
  document.head.appendChild(st);

  /* meses que se ven en la tira: desde el alta (máx. 5 atrás) hasta el siguiente */
  function meses(c) {
    const k0 = mesKey(); const O = (c.objetivos || {}).mes || {};
    let desde = mesMas(k0, -5);
    const prim = [c.inicio, ...Object.keys(O).map(k => k + "-01"), ...sessionsOf(c.id).map(s => s.fecha)].filter(Boolean).sort()[0];
    if (prim && prim.slice(0, 7) > desde) desde = prim.slice(0, 7);
    if (desde > k0) desde = k0;
    const out = []; let k = desde; while (k <= mesMas(k0, 1)) { out.push(k); k = mesMas(k, 1); }
    return out;
  }
  function estado(s) { if (s.estado === "hecha") return "h"; return s.fecha < today() ? "r" : "p"; }

  function html(c) {
    const k0 = mesKey(); const L = meses(c);
    let k = S.pmv[c.id]; if (!k || !L.includes(k)) k = k0;
    const O = c.objetivos || {}; const M = (O.mes || {})[k] || {}; const lp = O.largo || []; const ok = O.largoLogrados || [];
    const n = cupo(c); const ses = delMes(c, k);
    const hechas = ses.filter(s => s.estado === "hecha").length;
    const sig = ses.find(s => s.estado !== "hecha" && s.fecha >= today());
    const prev = (O.mes || {})[mesMas(k, -1)] || {};
    const pasado = k < k0, futuro = k > k0;
    // tira de meses
    const tira = L.map(m => { const S2 = delMes(c, m); const h = S2.filter(s => s.estado === "hecha").length; const tot = Math.max(n || 0, S2.length) || 1; const tieneO = !!(((O.mes || {})[m] || {}).primario || "").trim();
      return `<button type="button" class="pmv-m${m === k0 ? " hoy" : ""}" data-act="pmv-mes" data-c="${esc(c.id)}" data-m="${m}" aria-pressed="${m === k}" aria-label="${cap(nomMes(m))}: ${h} hechas de ${S2.length}${tieneO ? "" : ", sin objetivo primario"}">
        <span class="o ${tieneO ? "si" : "no"}" aria-hidden="true"></span><span class="n">${MES3[+m.slice(5, 7) - 1]}</span><span class="bar" aria-hidden="true"><i style="width:${Math.round(100 * h / tot)}%"></i><u style="width:${Math.round(100 * (S2.length - h) / tot)}%"></u></span><span class="y">${h}/${n !== null ? n : S2.length}</span></button>`; }).join("");
    // línea de sesiones
    const huecos = n !== null ? Math.max(0, n - ses.length) : 0;
    const tl = ses.map(s => { const e = estado(s); const cls = [e, s === sig ? "sig" : "", s.fecha === today() ? "hoy" : ""].join(" ");
      return `<button type="button" class="pmv-s ${cls}${e === "h" ? "" : " arr"}" data-act="${e === "h" ? "open-session" : "pmv-ses"}" data-id="${esc(s.id)}" data-mode="disenar" title="${esc(fmtLong(s.fecha))} · ${esc(s.plantilla || "")}"><span class="d">${wd(s.fecha)} ${+s.fecha.slice(8)}</span><small>${e === "r" ? "sin registrar" : esc(corto(s.plantilla) || s.dia || "Sesión")}</small></button>`; }).join("")
      + Array.from({ length: huecos }, () => `<span class="pmv-s v" aria-hidden="true"><small>—</small></span>`).join("");
    const prog = [...ses.map(s => `<span class="${estado(s)}"></span>`), ...Array.from({ length: huecos }, () => "<span></span>")].join("");
    const posTxt = !ses.length ? (pasado ? "No hubo sesiones este mes." : "Aún no hay sesiones este mes.")
      : sig ? `Sesión ${hechas + 1} de ${n !== null ? n : ses.length} · próxima: <b>${esc(wd(sig.fecha))} ${+sig.fecha.slice(8)}</b>`
      : `${hechas} de ${n !== null ? n : ses.length} hechas${ses.some(s => estado(s) === "r") ? " · hay sesiones sin registrar" : ""}`;
    const dias = (c.diasEntreno || []).map(d => `${DN[d]}${(c.plantillaDia || {})[d] && S.templates[c.plantillaDia[d]] ? ` (${esc(corto(S.templates[c.plantillaDia[d]].nombre))})` : ""}`);
    const auto = (c.ciclo || {}).auto !== false;
    return `<section class="card pmv" aria-label="Plan mes a mes">
      <div class="pmv-top"><h2>Plan mes a mes</h2></div>
      <div class="pmv-lp"><div class="pmv-lp-h">🏁 Meta a largo plazo <small>se cambia al conseguirla</small></div>
        ${lp.map((t, i) => `<div class="pmv-lpi"><b>${(typeof capFmt === "function" ? capFmt(t) : esc(t))}</b><button type="button" class="btn sm" data-act="pmv-lp-ok" data-i="${i}">✓ Conseguida</button><button type="button" class="pmv-x" data-act="pmv-lp-del" data-i="${i}" aria-label="Quitar meta">✕</button></div>`).join("")}
        ${lp.length ? "" : `<input type="text" class="pmv-add" data-k="lp" placeholder="¿Qué quiere conseguir a largo plazo?" aria-label="Meta a largo plazo">`}
        ${ok.length ? `<details><summary>${ok.length} conseguida${ok.length > 1 ? "s" : ""} 🎉</summary><ul>${ok.map(x => `<li>${esc(x.txt)} <small>· ${esc(fmt(x.fecha))}</small></li>`).join("")}</ul></details>` : ""}
      </div>
      <div class="pmv-ms" role="group" aria-label="Meses">${tira}</div>
      <div class="pmv-mh"><h3>${esc(nomMes(k))} ${k.slice(0, 4)}</h3><small>${pasado ? "mes pasado" : futuro ? "mes siguiente" : "mes actual"}</small></div>
      <div class="pmv-obj">
        <div class="pmv-pri${(M.primario || "").trim() ? "" : " vacio"}"><label for="pmv-pri-${k}">🎯 Objetivo primario de ${esc(nomMes(k))}</label>
          <textarea id="pmv-pri-${k}" rows="2" data-f="objetivos.mes.${k}.primario" placeholder="Lo que tiene que conseguir este mes">${esc(M.primario || "")}</textarea>
          ${!(M.primario || "").trim() && (prev.primario || (prev.secundarios || []).length) ? `<button type="button" class="linkbtn pmv-cp" data-act="pmv-copiar" data-m="${k}">Copiar los de ${esc(nomMes(mesMas(k, -1)))}</button>` : ""}</div>
        <div class="pmv-sec"><div class="h">Objetivos secundarios</div>
          ${(M.secundarios || []).length ? `<div class="pmv-chips">${M.secundarios.map((t, i) => `<span class="pmv-chip"><span>${(typeof capFmt === "function" ? capFmt(t) : esc(t))}</span><button type="button" data-act="pmv-sec-del" data-m="${k}" data-i="${i}" aria-label="Quitar">✕</button></span>`).join("")}</div>` : ""}
          <input type="text" class="pmv-add" data-k="sec" data-m="${k}" placeholder="Añadir objetivo secundario…" aria-label="Añadir objetivo secundario"></div>
      </div>
      <div class="pmv-ses">
        <div class="pmv-sh"><div><b>Sesiones de ${esc(nomMes(k))}</b><small>${posTxt}</small></div>${pasado ? "" : `<button type="button" class="btn sm primary" data-act="pm-open" data-c="${esc(c.id)}" data-m="${k}">Planificar mes</button>`}</div>
        ${ses.length || huecos ? `<div class="pmv-prog" aria-hidden="true">${prog}</div><div class="pmv-tl">${tl}</div>
        <div class="pmv-ley" aria-hidden="true"><span><i style="background:var(--ok)"></i>Hecha</span><span><i style="background:var(--accent)"></i>Siguiente</span><span><i style="background:color-mix(in srgb,var(--accent) 55%,transparent)"></i>Planificada</span><span><i style="background:var(--bad)"></i>Sin registrar</span>${huecos ? `<span><i style="border:1.5px dashed var(--muted)"></i>Falta planificar</span>` : ""}</div>${ses.some(s => s.estado !== "hecha") ? `<p class="pmv-tip">Toca una sesión para abrirla, cambiarla de plantilla o de día. Mantén pulsada y arrástrala sobre otra para intercambiar los días.</p>` : ""}` : ""}
        <div class="pmv-dias">${dias.length ? (c.planModo === "una" && c.plantillaMes && S.templates[c.plantillaMes] ? `Entrena: <b>${(c.diasEntreno || []).map(d => DN[d]).join(" · ")}</b> · todo el mes con <b>${esc(corto(S.templates[c.plantillaMes].nombre))}</b>` : `Entrena: <b>${dias.join(" · ")}</b>`) : "Sin días habituales: márcalos en «Planificar mes»."}</div>
      </div>
      <div class="pmv-foot">
        <div class="pm-row"><div><b>Pasar las cargas a la siguiente sesión</b><small>Al registrar una sesión, las cargas logradas pasan a la próxima con la misma plantilla. Si no hay ninguna planificada, se crea una para el mismo día de la semana siguiente.</small></div><button type="button" class="iosw" role="switch" aria-checked="${auto}" data-act="ciclo-auto" aria-label="Pasar las cargas a la siguiente sesión"><span class="iost" aria-hidden="true"><span class="iosk"></span></span></button></div>
        ${(c.diasEntreno || []).length ? `<div class="pm-fin"><button type="button" class="linkbtn" data-act="ciclo-fin">Empezar un entrenamiento nuevo</button><small>Cambia de ciclo: la siguiente sesión sale de la plantilla limpia (solo se mantienen los ★ del mes).</small></div>` : ""}
      </div>
    </section>`;
  }

  planCardHtml = (function (prev) { return function (c) { try { return html(c); } catch (e) { console.error(e); return prev(c); } }; })(planCardHtml);

  /* acciones */
  const C = () => (S.draft && S.draft.scope === "client" ? S.draft.data : null);
  const mesO = (c, k) => { c.objetivos ||= {}; c.objetivos.mes ||= {}; return (c.objetivos.mes[k] ||= {}); };
  const pintar = () => { const y = scrollY; render(); scrollTo(0, y); };
  A["pmv-mes"] = el => { S.pmv[el.dataset.c] = el.dataset.m; pintar(); };
  A["pmv-copiar"] = el => { const c = C(); if (!c) return; const k = el.dataset.m; const p = ((c.objetivos || {}).mes || {})[mesMas(k, -1)] || {}; const m = mesO(c, k);
    if (!(m.primario || "").trim()) m.primario = p.primario || ""; if (!(m.secundarios || []).length) m.secundarios = [...(p.secundarios || [])]; queueSave(); pintar(); toast(`Copiados los objetivos de ${nomMes(mesMas(k, -1))}: cámbialos si hace falta`); };
  A["pmv-sec-del"] = el => { const c = C(); if (!c) return; const m = mesO(c, el.dataset.m); const L = m.secundarios || []; const i = +el.dataset.i; const old = L.splice(i, 1)[0]; queueSave(); pintar();
    toastUndo("Objetivo quitado", () => { L.splice(i, 0, old); queueSave(); pintar(); }); };
  A["pmv-lp-ok"] = el => { const c = C(); if (!c) return; const O = (c.objetivos ||= {}); const L = (O.largo ||= []); const i = +el.dataset.i; const t = L.splice(i, 1)[0]; if (!t) return;
    const x = { txt: t, fecha: today() }; (O.largoLogrados ||= []).push(x); queueSave(); pintar();
    toastUndo("🎉 Meta conseguida. Pon la siguiente cuando la tengáis clara", () => { O.largoLogrados = O.largoLogrados.filter(y => y !== x); L.splice(i, 0, t); queueSave(); pintar(); }, 7000); };
  A["pmv-lp-del"] = el => { const c = C(); if (!c) return; const L = ((c.objetivos ||= {}).largo ||= []); const i = +el.dataset.i; const t = L.splice(i, 1)[0]; queueSave(); pintar();
    toastUndo("Meta quitada", () => { L.splice(i, 0, t); queueSave(); pintar(); }); };
  function anadir(t) {
    const v = t.value.trim(); const c = C(); if (!v || !c) return;
    if (t.dataset.k === "lp") { ((c.objetivos ||= {}).largo ||= []).push(v); }
    else { const m = mesO(c, t.dataset.m); (m.secundarios ||= []).push(v); }
    t.value = ""; queueSave(); pintar();
    if (t.dataset.k === "sec") setTimeout(() => { const i = document.querySelector(`.pmv-add[data-k="sec"]`); if (i) i.focus(); }, 30);
  }
  document.addEventListener("keydown", ev => { const t = ev.target; if (ev.key === "Enter" && t && t.classList && t.classList.contains("pmv-add")) { ev.preventDefault(); anadir(t); } });
  document.addEventListener("focusout", ev => { const t = ev.target; if (t && t.classList && t.classList.contains("pmv-add") && t.value.trim()) anadir(t); });
  // el objetivo primario se guarda al escribir (data-f); el color del recuadro se actualiza sin repintar
  document.addEventListener("input", ev => { const t = ev.target; if (t && t.id && t.id.startsWith("pmv-pri-")) { const b = t.closest(".pmv-pri"); if (b) b.classList.toggle("vacio", !t.value.trim()); } });

  /* aviso: mes en curso sin objetivo primario (solo a quien ya trabaja con objetivos) */
  alertsFor = (function (prev) {
    return function (c) {
      const out = prev(c);
      try {
        const O = (c && c.objetivos) || {}; const k = mesKey();
        const usa = Object.values(O.mes || {}).some(m => (m.primario || "").trim()) || (O.largo || []).length;
        if (usa && c.activo !== false && c.tipo !== "canjeo" && c.tipo !== "sustitucion" && !(((O.mes || {})[k] || {}).primario || "").trim()
          && !(S.view === "cliente" && S.draft && S.draft.data && S.draft.data.id === c.id)) out.push({ nivel: "baja", tipo: "plan", txt: `Sin objetivo primario de ${nomMes(k)}` });
      } catch (e) {}
      return out;
    };
  })(alertsFor);

  /* ---------- tocar una sesión: abrir, cambiar plantilla, mover de día ---------- */
  const st2 = document.createElement("style");
  st2.textContent = `
  .pmv-tip{margin:8px 0 0;font-size:13px;color:var(--muted)}
  .pmv-s.arr{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:manipulation}
  .pmv-s.arrastrando{opacity:.35}
  .pmv-s.destino{outline:3px solid var(--accent);outline-offset:2px}
  .pmv-s.nodest{outline:3px dashed var(--bad);outline-offset:2px}
  .pmv-ghost{position:fixed;z-index:200;pointer-events:none;transform:translate(-50%,-60%) scale(1.06) rotate(-2deg);box-shadow:0 12px 30px rgba(0,0,0,.25);opacity:.95}
  body.pmv-drag{-webkit-user-select:none;user-select:none;cursor:grabbing}
  .pms h2{margin:0 0 2px}
  .pms h2::first-letter{text-transform:uppercase}
  .pms .sub{margin:0 0 12px;color:var(--muted);font-size:15px}
  .pms .pms-ab{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .pms .pms-ab .btn{min-height:48px;justify-content:center}
  .pms .pms-h{margin:16px 0 8px;font-weight:750}
  .pms .pms-h small{font-weight:600;color:var(--muted)}
  .pms .pms-tp{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:6px;max-height:min(40vh,320px);overflow:auto;padding:2px}
  .pms .pms-tp button{min-height:44px;border:1.5px solid var(--line);border-radius:10px;background:var(--surface);font:inherit;font-size:15px;font-weight:650;color:var(--ink);text-align:left;padding:6px 10px;cursor:pointer;line-height:1.25}
  .pms .pms-tp button small{display:block;font-size:13px;color:var(--muted);font-weight:600}
  .pms .pms-tp button[aria-current="true"]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--surface))}
  .pms .pms-mv{display:flex;gap:8px}
  .pms .pms-mv input{flex:1;min-width:0;min-height:44px;font:inherit;border:1.5px solid var(--line);border-radius:10px;padding:0 10px;background:var(--surface);color:var(--ink)}
  .pms .pms-mv .btn{min-height:44px}
  .pms .pms-n{font-size:13px;color:var(--muted);margin:6px 0 0}
  .pms .pms-av{border-radius:12px;padding:12px;background:color-mix(in srgb,var(--warn) 12%,var(--surface));border:1px solid color-mix(in srgb,var(--warn) 45%,var(--line));font-size:15px;margin:4px 0 12px}
  .pms .pms-op{display:flex;flex-direction:column;gap:8px}
  .pms .pms-op .btn{min-height:48px;justify-content:center}
  .pms .row{margin-top:16px}`;
  document.head.appendChild(st2);

  const fLarga = f => { const d = new Date(f + "T12:00:00"); return `${wd(f)} ${d.getDate()} ${MES3[d.getMonth()]}`; };
  const delDia = (cid, f, sin) => sessionsOf(cid).find(x => x.fecha === f && x.id !== sin && x.estado !== "cancelada" && !x.cancelada);
  async function guardar(...L) { for (const x of L) { x.actualizada = new Date().toISOString(); await write("sessions/" + x.id, x); S.sessions[x.id] = x; } }
  function hojaSes() {
    const P = S.pms; const s = S.sessions[P.id]; if (!s) { closeModal(); return; }
    const c = S.clients[s.clientId] || {}; let h;
    if (P.paso === "aviso") {
      const t = S.templates[P.tpl];
      h = `<div class="pms"><h2>Cambiar a ${esc(t ? t.nombre : "")}</h2><p class="sub">${esc(fLarga(s.fecha))} · ${esc(capi1(c))}</p>
        <div class="pms-av">⚠️ Se perderá la sesión creada (<b>${esc(s.plantilla || "Sesión")}</b>) con su diseño. ¿Quieres pasarla a otro día?</div>
        <div class="pms-op">
          <div class="pms-mv"><input type="date" id="pms-otro" value="" aria-label="Otro día para la sesión actual"><button type="button" class="btn primary" data-act="pms-sust" data-pasar="1">Pasarla</button></div>
          <p class="pms-n">Elige el día y pulsa «Pasarla»: la actual se va a ese día y la nueva queda el ${esc(fLarga(s.fecha))}.</p>
          <button type="button" class="btn" data-act="pms-sust" data-pasar="0">No, sustituirla (se pierde)</button>
          <button type="button" class="btn ghost" data-act="pms-volver">Volver</button></div></div>`;
    } else {
      const L = window.DMperiodo ? DMperiodo.tplOrden(c) : tplList();
      h = `<div class="pms"><h2>${esc(fLarga(s.fecha))}</h2><p class="sub">${esc(s.plantilla || "Sesión")} · ${esc(capi1(c))}${s.fecha < today() ? " · sin registrar" : ""}</p>
        <div class="pms-ab"><button type="button" class="btn" data-act="pms-abrir" data-mode="disenar">Diseñar</button><button type="button" class="btn primary" data-act="pms-abrir" data-mode="registrar">Registrar</button></div>
        <div class="pms-h">Cambiar por otra plantilla</div>
        <div class="pms-tp">${L.map(t => `<button type="button" data-act="pms-tpl" data-v="${esc(t.id)}"${t.id === s.plantillaId ? ' aria-current="true"' : ""}>${esc(corto(t.nombre) || t.nombre)}<small>${esc(t.tipo || "")}${t.id === s.plantillaId ? " · la actual" : ""}</small></button>`).join("")}</div>
        <div class="pms-h">Mover a otro día <small>si ese día ya tiene sesión, se intercambian</small></div>
        <div class="pms-mv"><input type="date" id="pms-fecha" value="${esc(s.fecha)}" aria-label="Nuevo día"><button type="button" class="btn" data-act="pms-mover">Mover</button></div>
        <div class="row"><span class="spacer"></span><button type="button" class="btn" data-act="modal-close">Cerrar</button></div></div>`;
    }
    const box = document.querySelector("#modal .modal");
    if (box && box.querySelector(".pms")) box.innerHTML = h; else modal(h);
  }
  const capi1 = c => { const n = String((c && c.nombre) || "").split(" ")[0]; return n ? n.charAt(0) + n.slice(1).toLowerCase() : ""; };

  /* mover o intercambiar de día */
  async function mover(s, f) {
    if (!f || f === s.fecha) return false;
    const o = delDia(s.clientId, f, s.id);
    if (o && o.estado === "hecha") { toast(`El ${fLarga(f)} ya tiene una sesión hecha: elige otro día`); return false; }
    const f0 = s.fecha;
    s.fecha = f; if (o) o.fecha = f0;
    try { await guardar(...(o ? [s, o] : [s])); } catch (e) { s.fecha = f0; if (o) o.fecha = f; return false; }
    pintar();
    toastUndo(o ? `Intercambiadas: ${fLarga(f)} ⇄ ${fLarga(f0)}` : `Sesión movida al ${fLarga(f)}`, async () => { s.fecha = f0; if (o) o.fecha = f; await guardar(...(o ? [s, o] : [s])); pintar(); }, 7000);
    return true;
  }

  A["pmv-ses"] = el => { S.pms = { id: el.dataset.id, paso: "" }; hojaSes(); };
  A["pms-abrir"] = el => { const id = S.pms && S.pms.id; closeModal(); if (id) go("sesion", { id, mode: el.dataset.mode }); };
  A["pms-tpl"] = el => { const s = S.sessions[S.pms.id]; if (!s) return; if (el.dataset.v === s.plantillaId) { toast("Ya es esa plantilla"); return; } S.pms.tpl = el.dataset.v; S.pms.paso = "aviso"; hojaSes(); };
  A["pms-volver"] = () => { S.pms.paso = ""; hojaSes(); };
  A["pms-mover"] = async () => { const s = S.sessions[S.pms.id]; const i = document.getElementById("pms-fecha"); if (!s || !i) return; if (await mover(s, i.value)) closeModal(); };
  A["pms-sust"] = async el => {
    const P = S.pms; const s = S.sessions[P.id]; if (!s) return; const c = S.clients[s.clientId]; if (!c || !window.DMperiodo) return;
    const pasar = el.dataset.pasar === "1"; let otro = "";
    if (pasar) {
      otro = (document.getElementById("pms-otro") || {}).value || "";
      if (!otro) { toast("Elige el día al que pasar la sesión actual"); const i = document.getElementById("pms-otro"); if (i) i.focus(); return; }
      if (otro === s.fecha) { toast("Elige un día distinto"); return; }
      const o = delDia(s.clientId, otro, s.id); if (o) { toast(`El ${fLarga(otro)} ya tiene sesión: elige otro día`); return; }
    }
    const ns = DMperiodo.crearUna(c, s.fecha, P.tpl, true); if (!ns) return; if (s.planMes) ns.planMes = s.planMes;
    const f0 = s.fecha; const copia = dmClone(s);
    try {
      await guardar(ns);
      if (pasar) { s.fecha = otro; await guardar(s); } else { await remove("sessions/" + s.id); delete S.sessions[s.id]; }
    } catch (e) { toast("No se ha podido cambiar la sesión"); return; }
    closeModal(); pintar();
    toastUndo(pasar ? `Nueva sesión el ${fLarga(f0)}; la anterior, al ${fLarga(otro)}` : `Sesión cambiada a ${ns.plantilla}`, async () => {
      try { await remove("sessions/" + ns.id); delete S.sessions[ns.id]; copia.fecha = f0; await guardar(copia); } catch (e) {} pintar(); }, 8000);
  };

  /* ---------- arrastrar una sesión sobre otra: intercambian los días ---------- */
  let D = null, suprimir = false;
  function empezar() {
    if (!D || D.on) return; D.on = true; clearTimeout(D.timer);
    const r = D.b.getBoundingClientRect(); const g = D.b.cloneNode(true); g.classList.add("pmv-ghost"); g.classList.remove("arr"); g.style.width = r.width + "px"; g.style.left = D.x + "px"; g.style.top = D.y + "px";
    document.body.appendChild(g); D.g = g; D.b.classList.add("arrastrando"); document.body.classList.add("pmv-drag");
    try { navigator.vibrate && navigator.vibrate(12); } catch (e) {}
  }
  function limpiar() { if (!D) return; clearTimeout(D.timer); if (D.g) D.g.remove(); D.b.classList.remove("arrastrando"); document.querySelectorAll(".pmv-s.destino,.pmv-s.nodest").forEach(x => x.classList.remove("destino", "nodest")); document.body.classList.remove("pmv-drag"); D = null; }
  function bajo(x, y) { const e = document.elementFromPoint(x, y); const t = e && e.closest && e.closest(".pmv-tl .pmv-s"); return t && t !== D.b ? t : null; }
  document.addEventListener("pointerdown", e => {
    const b = e.target.closest && e.target.closest(".pmv-tl .pmv-s.arr"); if (!b || (e.pointerType === "mouse" && e.button !== 0)) return;
    D = { b, id: b.dataset.id, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, on: false, mouse: e.pointerType === "mouse" };
    if (!D.mouse) D.timer = setTimeout(empezar, 320);
  });
  document.addEventListener("pointermove", e => {
    if (!D) return; D.x = e.clientX; D.y = e.clientY; const dist = Math.hypot(D.x - D.x0, D.y - D.y0);
    if (!D.on) { if (D.mouse && dist > 6) empezar(); else if (!D.mouse && dist > 10) { clearTimeout(D.timer); D = null; } return; }
    D.g.style.left = D.x + "px"; D.g.style.top = D.y + "px";
    document.querySelectorAll(".pmv-s.destino,.pmv-s.nodest").forEach(x => x.classList.remove("destino", "nodest"));
    const t = bajo(D.x, D.y); if (t) t.classList.add(t.classList.contains("arr") ? "destino" : "nodest");
  });
  document.addEventListener("touchmove", e => { if (D && D.on) e.preventDefault(); }, { passive: false });
  document.addEventListener("contextmenu", e => { if (D) e.preventDefault(); });
  document.addEventListener("pointerup", async e => {
    if (!D) return; if (!D.on) { clearTimeout(D.timer); D = null; return; }
    const t = bajo(e.clientX, e.clientY); const id = D.id; suprimir = true; setTimeout(() => { suprimir = false; }, 400); limpiar();
    if (!t) return;
    if (!t.classList.contains("arr")) { toast("Esa sesión ya está hecha: no se puede cambiar de día"); return; }
    const s = S.sessions[id], o = S.sessions[t.dataset.id]; if (s && o) await mover(s, o.fecha);
  });
  document.addEventListener("pointercancel", () => limpiar());
  document.addEventListener("click", e => { if (suprimir && e.target.closest && e.target.closest(".pmv-s")) { e.stopImmediatePropagation(); e.preventDefault(); suprimir = false; } }, true);

  window.DMplan = { html, meses, mover };
})();
