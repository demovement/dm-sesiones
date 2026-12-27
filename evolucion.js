/* DE MOVEMENT book · Pestaña Evolución rediseñada
   - Primero, Marcas (tres cuartos del ancho, una tarjeta por ejercicio) y Tests (un cuarto), con Valoraciones debajo de los tests.
   - 4 cifras clave en una fila con su tendencia (últimas 4 sesiones frente a las 4 anteriores): entrenos, dolor (EVA), esfuerzo (RPE)
     y bienestar al llegar. Verde = va a mejor, rojo = va a peor.
   - Gráficas pequeñas, en su tarjeta: dolor y esfuerzo por sesión (EVA inicio, EVA final, RPE; se pueden ocultar tocando la leyenda)
     y bienestar al llegar. Fechas abajo, escala a la izquierda y el valor al pasar el dedo o el ratón por cada punto.
     Rango: últimas 8, 16 o todas (no se guarda).
   - Zonas con dolor (cuántas sesiones y cómo ha ido su EVA) y Tendencias articulares a la vista.
   - El bloque Evolución ya no se pliega: es lo único de su pestaña.
   Si algo no gustara, quitar este archivo de index.html deja la Evolución como estaba. */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  const num = v => (v === null || v === undefined || v === "" || isNaN(+v)) ? null : +v;
  const dec = v => String(Math.round(v * 10) / 10).replace(".", ",");
  const media = a => { const L = a.filter(x => x !== null); return L.length ? L.reduce((s, x) => s + x, 0) / L.length : null; };
  const corta = f => { try { return new Date(f + "T12:00:00").toLocaleDateString("es-ES", { day: "numeric", month: "short" }).replace(".", ""); } catch (e) { return f; } };
  S.evN = S.evN === undefined ? 16 : S.evN; S.evOff = S.evOff || {};

  const st = document.createElement("style");
  st.textContent = `
  .fcard[data-card="evolucion"] .fold{display:none!important}
  /* cuadrícula: en el móvil, una columna; de 720 a 1023 px, marcas a todo el ancho y el resto de dos en dos */
  .ev{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
  .ev-kpis{border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:0 16px;min-width:0}
  .ev-k{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 12px;align-items:center;padding:8px 0;min-width:0}
  .ev-k + .ev-k{border-top:1px solid var(--line)}
  .ev-k .v{grid-column:2;grid-row:1/3}
  @media (min-width:720px){
    .ev{grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
    .ev > .ev-c{grid-column:span 2}
    .ev > :is(.ev-mar,.ev-vacia){grid-column:1/-1}
    .ev-kpis{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;border:0;border-radius:0;background:none;padding:0}
    .ev-mar .mk-go{grid-template-columns:repeat(3,minmax(0,1fr))} .ev-mar .mk-neu{grid-column:auto}
    .ev-k,.ev-k + .ev-k{border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:8px 12px;grid-template-columns:minmax(0,1fr);gap:4px;align-content:center}
    .ev-k .v{grid-column:1;grid-row:auto}
  }
  /* ordenador: marcas y tests en proporción 3:1; dolor y esfuerzo, una tarjeta pequeña más */
  @media (min-width:1024px){
    .ev > .ev-c{grid-column:span 1}
    .ev > .ev-mar{grid-column:1/4;grid-row:1/3} .ev > .ev-tes{grid-column:4;grid-row:1} .ev > .ev-val{grid-column:4;grid-row:2}
    .ev:has(> .ev-mar){grid-template-rows:minmax(0,1fr) auto}
  }
  /* cada marca, una tarjeta con el número grande */
  .ev-mar .mk-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:12px;border:0;border-radius:0;background:none;overflow:visible}
  .ev-mar .mk-list .mk-row{display:flex;flex-direction:column;align-items:stretch;gap:4px;padding:16px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}
  .ev-mar .mk-list .mk-row:hover{border-color:var(--accent);background:var(--surface)}
  .ev-mar .mk-rn{display:contents}
  .ev-mar .mk-rn > b{order:0} .ev-mar .mk-rn > small{order:2}
  .ev-mar .mk-rv{order:1;display:flex;flex-flow:row wrap;align-items:center;gap:4px 12px;text-align:left;margin:4px 0}
  .ev-mar .mk-rv > b{flex:1 0 auto;font-size:26px;line-height:1.1}
  .ev-mar .mk-sp{flex:none;width:100%;max-width:190px;height:auto;color:var(--accent)}
  @media (min-width:360px) and (max-width:1023px){ .ev-mar .mk-list{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px} }
  @media (max-width:559px){ .ev-mar .mk-list .mk-row{padding:12px} }
  .ev-mar .mk-h h3{font-size:20px}
  /* tests: nombre arriba y el valor debajo, en grande */
  .ev-tes .trow{grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;padding:12px 0}
  .ev-tes .trow .tn{grid-column:1/-1;font-size:15px}
  .ev-tes .trow .tv{grid-column:1;grid-row:2;text-align:left!important;font-size:20px;font-weight:700}
  .ev-tes .trow > :nth-child(2){grid-column:2;grid-row:2;width:96px}
  .ev-tes .trow:last-child{border-bottom:0}
  @media (min-width:1024px){ .ev-tes > div:has(> .ev-sin){height:100%;display:flex;flex-direction:column} .ev-sin{margin:auto 0!important;text-align:center} }
  .ev-dol .ev-ch,.ev-bie .ev-ch{height:140px}
  .ev-dol .ev-rg{margin:0 0 8px}
  .ev-k .l{font-size:13px;font-weight:700;color:var(--muted);display:flex;align-items:center;gap:4px}
  .ev-k .v{font-size:20px;font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums}
  .ev-k .v small{font-size:15px;font-weight:700;color:var(--muted)}
  .ev-k .t{font-size:13px;font-weight:700;color:var(--muted)}
  .ev-k .t.bien{color:var(--ok)} .ev-k .t.mal{color:var(--bad)}
  .ev-c{border:1px solid var(--line);border-radius:12px;padding:12px;background:var(--surface);min-width:0}
  .ev-c > h3,.ev-hd h3{margin:0;font-size:17px;display:flex;align-items:center;gap:8px}
  .ev-hd{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 8px}
  .ev-hd .spacer{flex:1}
  .ev-c .ev-sub{margin:4px 0 8px;font-size:13px;color:var(--muted)}
  .ev-rg{display:inline-flex;border:1px solid var(--line);border-radius:12px;overflow:hidden}
  .ev-rg button{border:0;background:transparent;padding:4px 8px;font-size:13px;font-weight:700;color:var(--muted);min-height:36px;cursor:pointer}
  .ev-rg button[aria-pressed="true"]{background:var(--accent);color:#fff}
  .ev-leg{display:flex;flex-wrap:wrap;gap:4px;margin:0 0 12px}
  .ev-leg button{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--line);border-radius:999px;background:var(--surface);padding:4px 12px;font-size:13px;font-weight:700;min-height:34px;cursor:pointer;color:var(--ink)}
  .ev-leg button i{width:14px;height:4px;border-radius:3px;background:var(--c)}
  .ev-leg button i.dash{background:repeating-linear-gradient(90deg,var(--c) 0 4px,transparent 4px 7px)}
  .ev-leg button[aria-pressed="false"]{opacity:.45;text-decoration:line-through}
  .ev-ch{position:relative;height:188px;margin:0 4px 24px 32px}
  .ev-ch svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
  .ev-yl{position:absolute;left:-30px;width:24px;text-align:right;transform:translateY(-50%);font-size:13px;color:var(--muted);font-variant-numeric:tabular-nums}
  .ev-xl{position:absolute;bottom:-24px;transform:translateX(-50%);font-size:13px;color:var(--muted);white-space:nowrap}
  .ev-xl.ult{transform:translateX(-100%)}
  .ev-pt{position:absolute;width:10px;height:10px;margin:-4px 0 0 -4px;border-radius:50%;background:var(--c);border:2px solid var(--surface);box-shadow:0 0 0 1px var(--c);cursor:default}
  .ev-pt:hover{transform:scale(1.5)}
  .ev-bar{position:absolute;bottom:0;transform:translateX(-50%);border-radius:8px 8px 0 0;background:var(--c);min-height:3px}
  .ev-vac{margin:0;font-size:15px;color:var(--muted);line-height:1.45}
  .ev-zs{display:grid}
  .ev-z{display:flex;align-items:center;gap:8px;padding:8px 0}
  .ev-z + .ev-z{border-top:1px solid var(--line)}
  .ev-z::before{content:"";flex:none;width:8px;height:8px;border-radius:50%;background:var(--c)}
  .ev-z b{font-size:15px}
  .ev-z .m{margin-left:auto;font-size:13px;font-weight:700;color:var(--muted);text-align:right}
  .ev-z .m b{font-size:15px;color:var(--c)}
  .ev-td{display:grid;gap:8px}
  .ev-tr{padding:8px 12px;border-radius:12px;background:color-mix(in srgb,#4341EC 6%,var(--surface));border-left:5px solid #4341EC;display:grid;gap:4px}
  .ev-tr b{font-size:15px}
  .ev-tr .z{font-size:13px;font-weight:700;color:#4341EC}
  .ev-tr .d{display:flex;gap:4px;align-items:center;font-size:13px;color:var(--muted)}
  .ev-tr .d i{width:11px;height:11px;border-radius:50%;display:inline-block}
  .ev-c h3 + .spacer{flex:1}
  .ev-c > div > .row:first-child{margin-bottom:8px}
  .ev-c > div > .row:first-child h3{font-size:17px;margin:0}
  .ev-c .rmsec{margin:0}`;
  document.head.appendChild(st);

  function datos(c) {
    return sessionsOf(c.id).filter(s => s.estado === "hecha").sort(byFechaDesc).reverse().map(s => {
      const r = s.registro || {}; let b = null; try { const t = bienTotal(r); b = t && !t.parcial ? t.v : null; } catch (e) {}
      return { f: s.fecha, ini: num(r.evaIni), fin: num(r.evaFin), rpe: num(r.rpe), bien: b, r };
    });
  }
  // tendencia: últimas 4 frente a las 4 anteriores
  function tend(D, k, mejorBaja) {
    const v = D.map(x => x[k]).filter(x => x !== null); if (!v.length) return null;
    const ult = media(v.slice(-4)), ant = v.length > 4 ? media(v.slice(-8, -4)) : null;
    let t = "", cls = "";
    if (ant !== null) { const d = ult - ant; if (Math.abs(d) < 0.3) t = "estable"; else { const baja = d < 0; t = `${baja ? "↓" : "↑"} ${dec(Math.abs(d))} vs antes`; cls = (baja === mejorBaja) ? "bien" : "mal"; } }
    else t = v.length === 1 ? "1 sesión" : `media de ${Math.min(4, v.length)} sesiones`;
    return { v: ult, t, cls };
  }
  function kpis(c, D) {
    const lim = new Date(Date.now() - 29 * 864e5).toISOString().slice(0, 10);
    const mes = D.filter(x => x.f >= lim).length;
    const eva = tend(D.map(x => ({ ...x, e: x.fin !== null ? x.fin : x.ini })), "e", true), rpe = tend(D, "rpe", false), bien = tend(D, "bien", false);
    const k = (l, icn, v, sub, t, cls) => `<div class="ev-k"><span class="l">${ic(icn, 15)}${l}</span><span class="v">${v}${sub ? ` <small>${sub}</small>` : ""}</span><span class="t ${cls || ""}">${t}</span></div>`;
    return `<div class="ev-kpis">
      ${k("Entrenos", "calendar", D.length, "", `${mes} en los últimos 30 días`)}
      ${k("Dolor (EVA)", "alert", eva ? dec(eva.v) : "—", eva ? "/10" : "", eva ? eva.t : "sin datos", eva && eva.cls)}
      ${k("Esfuerzo (RPE)", "trend", rpe ? dec(rpe.v) : "—", rpe ? "/10" : "", rpe ? rpe.t : "sin datos", "")}
      ${k("Bienestar al llegar", "check", bien ? dec(bien.v) : "—", bien ? "/15" : "", bien ? bien.t : "sin datos", bien && bien.cls)}
    </div>`;
  }

  /* gráfica de líneas: escala a la izquierda, fechas abajo, valor en cada punto */
  function lineas(D, series, min, max, ticks) {
    const N = D.length; const X = i => N <= 1 ? 50 : i / (N - 1) * 100; const Y = v => 100 - (v - min) / (max - min) * 100;
    const grid = ticks.map(t => `<line x1="0" x2="100" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--line)" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join("");
    const paths = series.filter(s => !S.evOff[s.k]).map(s => {
      let d = "", pen = false; D.forEach((x, i) => { const v = x[s.k]; if (v === null) { pen = false; return; } d += `${pen ? "L" : "M"}${X(i).toFixed(2)} ${Y(v).toFixed(2)} `; pen = true; });
      return d ? `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" ${s.dash ? 'stroke-dasharray="5 4"' : ""} vector-effect="non-scaling-stroke"/>` : "";
    }).join("");
    const pts = series.filter(s => !S.evOff[s.k]).map(s => D.map((x, i) => x[s.k] === null ? "" : `<span class="ev-pt" style="left:${X(i)}%;top:${Y(x[s.k])}%;--c:${s.c}" title="${esc(fmt(x.f))} · ${esc(s.n)}: ${dec(x[s.k])}"></span>`).join("")).join("");
    const yl = ticks.map(t => `<span class="ev-yl" style="top:${Y(t)}%">${t}</span>`).join("");
    const paso = Math.max(1, Math.ceil((N - 1) / 3)); const xl = D.map((x, i) => (i % paso === 0 || i === N - 1) && !(i !== N - 1 && N - 1 - i < paso * 0.8) ? `<span class="ev-xl${i === N - 1 ? " ult" : ""}" style="left:${X(i)}%">${esc(corta(x.f))}</span>` : "").join("");
    return `<div class="ev-ch" role="img" aria-label="Gráfica de ${series.map(s => s.n).join(", ")}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${grid}${paths}</svg>${pts}${yl}${xl}</div>`;
  }
  function barras(D, k, min, max, ticks, color) {
    const N = D.length; const W = `min(28px, ${(62 / Math.max(N, 1)).toFixed(2)}%)`; const X = i => N <= 1 ? 50 : (i + 0.5) / N * 100; const Y = v => (v - min) / (max - min) * 100;
    const grid = ticks.map(t => `<line x1="0" x2="100" y1="${100 - Y(t)}" y2="${100 - Y(t)}" stroke="var(--line)" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join("");
    const b = D.map((x, i) => x[k] === null ? "" : `<span class="ev-bar" style="left:${X(i)}%;height:${Y(x[k])}%;width:${W};--c:${x[k] <= 7 ? "var(--bad)" : x[k] <= 10 ? "var(--warn)" : color}" title="${esc(fmt(x.f))} · ${dec(x[k])}/15"></span>`).join("");
    const yl = ticks.map(t => `<span class="ev-yl" style="top:${100 - Y(t)}%">${t}</span>`).join("");
    const paso = Math.max(1, Math.ceil((N - 1) / 3)); const xl = D.map((x, i) => (i % paso === 0 || i === N - 1) && !(i !== N - 1 && N - 1 - i < paso * 0.8) ? `<span class="ev-xl" style="left:${X(i)}%">${esc(corta(x.f))}</span>` : "").join("");
    return `<div class="ev-ch" role="img" aria-label="Bienestar al llegar por sesión"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${grid}</svg>${b}${yl}${xl}</div>`;
  }
  const SER = [{ k: "ini", n: "EVA al empezar", c: "var(--pain)", dash: true }, { k: "fin", n: "EVA al terminar", c: "var(--bad)" }, { k: "rpe", n: "RPE (esfuerzo)", c: "var(--accent)" }];
  function rango() { return `<div class="ev-rg" role="group" aria-label="Cuántas sesiones">${[[8, "8"], [16, "16"], [0, "Todas"]].map(([v, l]) => `<button type="button" data-act="ev-n" data-v="${v}" aria-pressed="${S.evN === v}">${l}</button>`).join("")}</div>`; }
  function dolor(D, total) {
    const has = D.some(x => x.ini !== null || x.fin !== null || x.rpe !== null);
    const body = D.length < 2 || !has ? `<p class="ev-vac">La gráfica aparece a partir de dos sesiones registradas con EVA o RPE.</p>`
      : `<div class="ev-leg">${SER.map(s => `<button type="button" data-act="ev-ser" data-v="${s.k}" aria-pressed="${!S.evOff[s.k]}" style="--c:${s.c}"><i class="${s.dash ? "dash" : ""}"></i>${s.n}</button>`).join("")}</div>${lineas(D, SER, 0, 10, [0, 5, 10])}`;
    return `<section class="ev-c ev-dol"><div class="ev-hd"><h3>${ic("trend", 17)}Dolor y esfuerzo por sesión</h3></div>${total > 8 ? rango() : ""}${body}</section>`;
  }
  function bienestar(D) {
    const n = D.filter(x => x.bien !== null).length;
    return `<section class="ev-c ev-bie"><div class="ev-hd"><h3>${ic("check", 17)}Bienestar al llegar</h3></div><p class="ev-sub">De 3 a 15. Ámbar: 10 o menos. Rojo: 7 o menos.</p>${n >= 2 ? barras(D, "bien", 0, 15, [0, 5, 10, 15], "var(--ok)") : `<p class="ev-vac">Aparece cuando haya dos sesiones con el bienestar registrado al llegar.</p>`}</section>`;
  }
  function zonas(c) {
    const ss = sessionsOf(c.id).filter(s => s.estado === "hecha").sort(byFechaDesc).slice(0, 10).reverse(); const Z = {};
    ss.forEach(s => { const r = s.registro || {}; (r.zonas || []).forEach(z => { (Z[z] ||= { c: 0, v: [] }).c++; const e = num((r.evaZonas || {})[z]); if (e !== null) Z[z].v.push(e); }); });
    const L = Object.entries(Z).sort((a, b) => b[1].c - a[1].c);
    const col = v => v === null ? "var(--muted)" : v >= 5 ? "var(--bad)" : v >= 3 ? "var(--warn)" : "var(--ok)";
    return `<section class="ev-c"><div class="ev-hd"><h3>${ic("alert", 17)}Zonas con dolor</h3></div><p class="ev-sub">En sus últimas ${ss.length || 10} sesiones.</p>${L.length ? `<div class="ev-zs">${L.map(([z, o]) => { const u = o.v.length ? o.v[o.v.length - 1] : null;
      return `<div class="ev-z" style="--c:${col(u)}"><b>${esc(z)}</b><span class="m">${o.c} sesi${o.c > 1 ?"ones":"ón"}${o.v.length ? `<br>EVA <b>${o.v.length > 1 ? `${o.v[0]} → ${u}` : u}</b>` : ""}</span></div>`; }).join("")}</div>` : `<p class="ev-vac">Sin zonas con dolor registradas.</p>`}</section>`;
  }
  function tendencias(c) {
    const T = (c.tendencias || []).filter(t => !t.hasta);
    return `<section class="ev-c"><div class="ev-hd"><h3>${ic("trend", 17)}Tendencias articulares</h3><span class="spacer"></span><button type="button" class="btn sm" data-act="tend-add">＋ Añadir</button></div>${T.length ? `<div class="ev-td">${T.map(t => `<div class="ev-tr"><b>${esc(t.txt)}</b>${t.zona ? `<span class="z">${esc(t.zona)}</span>` : ""}<span class="d">desde ${esc(fmt(t.desde))}${(t.obs || []).length ? " · " : ""}${(t.obs || []).slice(-6).map(o => `<i style="${o.r === "controlado" ? "background:var(--ok)" : "box-sizing:border-box;border:2px solid var(--bad)"}" title="${esc(fmt(o.fecha))}: ${o.r === "controlado" ? "controlada" : "aparece"}"></i>`).join("")}</span></div>`).join("")}</div><p class="ev-sub" style="margin:8px 0 0">● verde = controlada · ○ rojo = aparece. Se dan por resueltas en el Resumen.</p>` : `<p class="ev-vac">Ninguna activa.</p>`}</section>`;
  }

  evolucionBody = function (c) {
    const todos = datos(c); const D = S.evN ? todos.slice(-S.evN) : todos;
    let rm = "", tests = "", vals = "";
    try { rm = typeof rmHtml === "function" ? rmHtml(c) : ""; } catch (e) {}
    try { tests = testsHtml(c).replace(/<p class="small muted"[^>]*>Sin tests todavía\.<\/p>/, '<p class="ev-vac ev-sin">Sin tests todavía. Registra el primero y aquí verás su evolución.</p>'); } catch (e) {}
    try { vals = valsHtml(c); } catch (e) {}
    return `<div class="ev">
      ${rm ? `<section class="ev-c ev-mar">${rm}</section>` : ""}<section class="ev-c ev-tes">${tests}</section><section class="ev-c ev-val">${vals}</section>
      ${todos.length ? `${kpis(c, todos)}
      ${dolor(D, todos.length)}${bienestar(D)}${zonas(c)}` : `<div class="ev-vacia">${vacio("Las gráficas aparecen al registrar su primera sesión.")}</div>`}
      ${tendencias(c)}
    </div>`;
  };
  A["ev-n"] = el => { S.evN = +el.dataset.v; render(); };
  A["ev-ser"] = el => { const k = el.dataset.v; S.evOff[k] = !S.evOff[k]; if (SER.every(s => S.evOff[s.k])) S.evOff[k] = false; render(); };
  // Evolución siempre abierta (es lo único de su pestaña)
  if (typeof layout === "function") layout = (function (prev) { return function () { const l = prev(); if (S.view === "cliente" && l && l.plegadas) l.plegadas.evolucion = false; return l; }; })(layout);
  window.DMevo = { datos };
})();
