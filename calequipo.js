/* calequipo.js — «Calendario» del equipo (vista `calendario`), de lunes a viernes. Va antes de centro.js. Prefijo `cq-`.
   Solo admins (`adm()`; límite de pantalla: los datos los lee todo el equipo). Solo lee: qué cliente entrena cada día y con quién. Quién lleva cada sesión (`lleva`): si está hecha, quien la registró; si ese día la
   cubre alguien, quien la cubre (cubrir.js); si está pendiente de sustituto, «Sin cubrir»; y si no, DMcomp2.quienEntrena (compartidos.js).
   Las vacaciones salen de equipo.js. Ordenador: tabla de entrenadores por días. Por debajo de 900 px: un día cada vez.
   Estado `S.cqe` = {off (semanas desde esta), dia, q (entrenador; "" = todos)}, no se guarda. Tocar un cliente abre su sesión.
   Quitarlo de index.html lo revierte. Pruebas: datos-privados/_cal.js (`__cal()`). */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined" || !window.DMcubrir || !window.DMcomp2) return;
  const adm = () => typeof dmAdmin === "function" && dmAdmin(), C = window.DMcubrir, $ = s => document.querySelector(s), nrm = x => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(), same = (a, b) => !!nrm(a) && nrm(a) === nrm(b);
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`, ic = (n, z = 18) => window.DMicon ? DMicon(n, z) : "", SIN = "Sin cubrir", NADIE = "Sin entrenador";
  S.cqe = { off: 0, dia: "", q: "" };
  const lunes = () => addDays(weekStart(today()), S.cqe.off * 7), dias = () => [0, 1, 2, 3, 4].map(i => addDays(lunes(), i));
  const nomDia = (f, l = "long") => new Date(f + "T12:00:00").toLocaleDateString("es-ES", { weekday: l }).replace(".", ""), num = f => String(+f.slice(8));

  /* ---------- datos ---------- */
  function lleva(s) {
    const c = S.clients[s.clientId]; if (s.estado === "hecha" && s.registradaPor) return s.registradaPor;
    if (!s.entrena && (c.relevo || c.tipo === "sustitucion") && !C.acabada(c)) {
      const { d, h } = C.fechas(c), p = C.puestos(c).find(x => x.f === s.fecha); if (p && p.q) return p.q;
      if (d && s.fecha >= d && s.fecha <= (h || d)) return C.sust(c) || SIN;
    }
    return DMcomp2.quienEntrena(s).n || NADIE;
  }
  function datos() {
    const D = dias(), L = Object.values(S.sessions || {}).filter(s => s && s.estado !== "cancelada" && s.fecha >= D[0] && s.fecha <= D[4] && S.clients[s.clientId]).map(s => ({ s, q: lleva(s), f: s.fecha, n: C.capi(S.clients[s.clientId].nombre || "Cliente") }));
    const E = [], add = n => { n = String(n || "").trim(); if (n && !E.some(x => same(x, n))) E.push(n); };
    ((window.DM && DM.team) || []).forEach(p => add(p.nombre)); Object.values(S.clients).forEach(c => { if (c.activo !== false && c.tipo !== "sustitucion") add(c.entrenador); }); L.forEach(x => { if (x.q !== SIN && x.q !== NADIE) add(x.q); });
    E.sort((a, b) => a.localeCompare(b, "es")); [SIN, NADIE].forEach(k => { if (L.some(x => x.q === k)) k === SIN ? E.unshift(k) : E.push(k); });
    L.sort((a, b) => ordKey(a.s) - ordKey(b.s) || a.n.localeCompare(b.n, "es")); return { D, L, E };
  }
  const fuera = (q, f) => q !== SIN && q !== NADIE && ((window.DMequipo && DMequipo.periodos(q)) || []).concat((window.dmVac && dmVac(q)) || []).some(v => v && v.desde && f >= v.desde && f <= (v.hasta || v.desde));

  /* ---------- piezas ---------- */
  function ficha(x, sub) {
    const c = S.clients[x.s.clientId], h = x.s.estado === "hecha", falta = !h && C.actual && (c.relevo || c.tipo === "sustitucion") && C.falta(c, x.f, x.q), tarde = !h && x.f < today(), ot = !h && c.entrenador && !same(c.entrenador, x.q) && x.q !== SIN ? `de ${c.entrenador}` : "";
    const e = falta ? "No viene" : h ? "Hecha" : tarde ? "Sin registrar" : "", t = [sub ? sesTitle(x.s) : "", ot].filter(Boolean).join(" · ");
    return `<button type="button" class="cq-c${h ? " si" : ""}${tarde && !falta ? " tar" : ""}" data-act="cq-ab" data-id="${esc(x.s.id)}" aria-label="${esc([x.n, nomDia(x.f), sesTitle(x.s), e, ot].filter(Boolean).join(", "))}"><b>${esc(x.n)}</b>${h ? `<span class="cq-ok">${ic("check", 16)}</span>` : ""}${t ? `<small>${esc(t)}</small>` : ""}${e && !h ? `<small class="cq-e">${e}</small>` : ""}</button>`;
  }
  const celda = (q, f, L, sub) => { const v = fuera(q, f), X = L.filter(x => x.f === f && same(x.q, q)); return (v ? `<p class="cq-v">${ic("plane", 16)}Vacaciones</p>` : "") + X.map(x => ficha(x, sub)).join("") + (!v && !X.length ? `<span class="cq-0" aria-label="Sin sesiones">–</span>` : ""); };
  const ini = q => q === SIN ? "!" : q === NADIE ? "?" : String(q).split(/\s+/).slice(0, 2).map(w => w[0] || "").join("").toUpperCase();
  const quien = (q, n) => `<span class="cq-av${q === SIN ? " no" : ""}" aria-hidden="true">${esc(ini(q))}</span><span><b>${esc(q)}</b><small>${pl(n, "sesión", "sesiones")}</small></span>`;
  function html() {
    const { D, L, E } = datos(), t = today(), Z = S.cqe; if (Z.q && !E.some(q => same(q, Z.q))) Z.q = "";
    const V = Z.q ? E.filter(q => same(q, Z.q)) : E, M = L.filter(x => !Z.q || same(x.q, Z.q)); if (!D.includes(Z.dia)) Z.dia = D.includes(t) ? t : D[0];
    const tit = Z.off === 0 ? "Esta semana" : Z.off === 1 ? "La semana que viene" : Z.off === -1 ? "La semana pasada" : `Semana del ${fmt(D[0])}`, nH = M.filter(x => x.s.estado === "hecha").length, mov = (d, n, s) => `<button type="button" class="btn cq-m" data-act="cq-sem" data-d="${d}" aria-label="${n}">${s}</button>`;
    const de = q => L.filter(x => same(x.q, q)).length, uno = V.length === 1;
    const filtro = `<div class="cq-f" role="group" aria-label="Ver a">${["", ...E].map(q => `<button type="button" data-act="cq-q" data-q="${esc(q)}" aria-pressed="${q ? same(q, Z.q) : !Z.q}">${q ? esc(q) : "Todo el equipo"}</button>`).join("")}</div>`;
    const tabla = `<div class="cq-t"><table><caption class="cq-oc">Sesiones de ${esc(tit.toLowerCase())}, por entrenador y día</caption><thead><tr><th scope="col"><span class="cq-oc">Entrenador</span></th>${D.map(f => `<th scope="col"${f === t ? ` class="hoy" aria-current="date"` : ""}>${nomDia(f)} ${num(f)}<small>${M.filter(x => x.f === f).length || "–"}</small></th>`).join("")}</tr></thead>
      <tbody>${V.map(q => `<tr${q === SIN ? ` class="no"` : ""}><th scope="row"><div class="cq-q">${quien(q, de(q))}</div></th>${D.map(f => `<td${f === t ? ` class="hoy"` : ""}>${celda(q, f, L, uno)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    const f = Z.dia, H = V.filter(q => L.some(x => x.f === f && same(x.q, q)) || fuera(q, f));
    const movil = `<div class="cq-1"><div class="cq-ds" role="group" aria-label="Día">${D.map(x => `<button type="button" data-act="cq-dia" data-f="${x}" aria-pressed="${x === f}" aria-label="${nomDia(x)} ${num(x)}: ${pl(M.filter(y => y.f === x).length, "sesión", "sesiones")}"${x === t ? ` class="hoy"` : ""}><span>${nomDia(x, "short")}</span><b>${num(x)}</b><small>${M.filter(y => y.f === x).length || "–"}</small></button>`).join("")}</div>
      ${H.map(q => `<section class="card cq-s" aria-label="${esc(q)}"><header class="cq-q">${quien(q, L.filter(x => x.f === f && same(x.q, q)).length)}</header>${celda(q, f, L, true)}</section>`).join("") || vacio(`El ${nomDia(f)} no hay sesiones${Z.q ? ` de ${esc(Z.q)}` : ""}.`)}</div>`;
    return `<div class="cq"><div class="cq-h"><div><h1>Calendario</h1><p>${tit}, del ${esc(fmt(D[0]))} al ${esc(fmt(D[4]))}. ${pl(M.length, "sesión", "sesiones")}${nH ? `, ${nH} ${nH === 1 ? "hecha" : "hechas"}` : ""}.</p></div><div class="cq-mv">${mov(-1, "Semana anterior", "←")}<button type="button" class="btn" data-act="cq-sem" data-d="0"${Z.off ? "" : " disabled"}>Hoy</button>${mov(1, "Semana siguiente", "→")}</div></div>
      ${filtro}${V.length ? tabla + movil : vacio("Todavía no hay entrenadores ni sesiones.")}</div>`;
  }
  function pinta() {
    const m = $("#main"); if (!m) return; if (cargando()) { m.innerHTML = esqueleto("Cargando el calendario…", 5, "", "<h1>Calendario</h1>"); return; }
    const h = html(), ya = m.querySelector(":scope > .cq"); if (ya && ya._h === h) return; const a = m.contains(document.activeElement) ? document.activeElement : null, x = ya && ya.querySelector(".cq-f"), sx = x ? x.scrollLeft : 0;
    const s = a && a.dataset.act ? `[data-act="${a.dataset.act}"]` + ["id", "d", "f", "q"].map(k => a.dataset[k] != null ? `[data-${k}="${CSS.escape(a.dataset[k])}"]` : "").join("") : "";
    m.innerHTML = h; m.firstElementChild._h = h; const y = m.querySelector(".cq-f"); if (y) y.scrollLeft = sx; if (s) { const b = m.querySelector(s); if (b) b.focus({ preventScroll: true }); }
  }
  A["cq-sem"] = el => { S.cqe.off = +el.dataset.d ? S.cqe.off + +el.dataset.d : 0; S.cqe.dia = ""; pinta(); if (!S.cqe.off && el.dataset.d === "0") { const b = $('.cq-m[data-d="1"]'); if (b) b.focus({ preventScroll: true }); } };
  A["cq-q"] = el => { S.cqe.q = el.dataset.q; pinta(); };
  A["cq-dia"] = el => { S.cqe.dia = el.dataset.f; pinta(); };
  A["cq-ab"] = el => { const s = S.sessions[el.dataset.id]; if (s) A["open-session"]({ dataset: { id: s.id }, textContent: s.nombre || "" }); };
  A["cq-ir"] = () => { if (!adm()) return; S.cqe = { off: S.weekOff || 0, dia: "", q: "" }; go("calendario"); };

  /* ---------- dónde sale: menú de cuenta (y lateral) y «Esta semana» de Hoy ---------- */
  function menu() { const pop = $("#mnupop"), g = pop && pop.querySelector('.bkm-g[data-g="trabajo"]'); const ya = pop && pop.querySelector('[data-v="calendario"]'); if (!adm()) { if (ya) ya.remove(); return; } if (!g || ya) return; g.insertAdjacentHTML("afterend", `<button data-act="nav" data-v="calendario">${ic("calendar")}Calendario</button>`); }
  function enlace() { if (!adm()) return; const w = $("#main .hsec-week .week"); if (w && !w.parentElement.querySelector(".cq-ir")) w.insertAdjacentHTML("afterend", `<button type="button" class="cq-ir" data-act="cq-ir">Ver a todo el equipo</button>`); }
  render = (prev => function (...a) { menu(); const r = prev.apply(this, a); try { if (S.view === "calendario" && !adm() && window.DM && DM.me) go("hoy"); else if (S.view === "calendario" && S.db && !S.err && !S.noDb) pinta(); else if (S.view === "hoy") enlace(); } catch (e) { console.error(e); errLog("calendario", e); } return r; })(render);
  window.DMcalEq = { lleva, datos, SIN };

  const st = document.createElement("style"); st.id = "cq-css"; st.textContent = `
  .cq h1{margin:0}.cq-oc{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .cq-h{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px 16px}.cq-h p{margin:4px 0 0;font-size:15px;color:var(--muted)}
  .cq-mv{display:flex;gap:4px}.cq-mv .btn{min-height:44px}.cq-m{width:44px;padding:0;justify-content:center;font-size:17px}
  .cq-f{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}
  .cq-f button{flex:none;min-height:44px;padding:4px 16px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  .cq-f button[aria-pressed="true"]{background:var(--accent-soft);border-color:var(--accent);color:var(--accent)}
  .cq-t{border:1px solid var(--line);border-radius:12px;background:var(--surface);overflow:clip}
  .cq-t table{width:100%;border-collapse:collapse;table-layout:fixed}
  .cq-t th,.cq-t td{padding:8px;text-align:left;vertical-align:top;font-weight:400}.cq-t tr > * + *{border-left:1px solid var(--line)}.cq-t tbody tr{border-top:1px solid var(--line)}
  .cq-t thead th{position:sticky;top:var(--navh,64px);z-index:2;background:var(--surface);box-shadow:inset 0 -1px 0 var(--line);font-size:15px;font-weight:650;padding:12px}.cq-t thead th:first-child{width:168px}
  .cq-t thead th::first-letter{text-transform:uppercase}.cq-t thead small{margin-left:8px;font-size:13px;font-weight:600;color:var(--muted)}
  .cq-t thead .hoy{color:var(--accent);box-shadow:inset 0 -2px 0 var(--accent)}.cq-t td.hoy{background:color-mix(in srgb,var(--accent) 4%,var(--surface))}
  .cq-q{display:flex;align-items:center;gap:8px;min-width:0;padding:4px}.cq-q > span:last-child{min-width:0;overflow-wrap:anywhere}.cq-q b{display:block;font-size:15px;font-weight:650;color:var(--ink)}.cq-q small{display:block;font-size:13px;color:var(--muted)}
  .cq-av{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent);font-size:13px;font-weight:700}.cq-av.no{background:var(--warn-soft);color:var(--warn);font-size:17px}
  .cq-c{position:relative;display:block;width:100%;min-height:44px;margin:0;padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);font:inherit;text-align:left;overflow-wrap:anywhere;cursor:pointer}.cq-c + .cq-c,.cq-v + .cq-c{margin-top:4px}
  .cq-c:hover{border-color:var(--accent)}.cq-c b{display:block;font-size:15px;font-weight:600;line-height:1.3}.cq-c small{display:block;margin-top:4px;font-size:13px;line-height:1.35;color:var(--muted)}
  .cq-c.si{background:var(--ok-soft);padding-right:32px}.cq-ok{position:absolute;right:8px;top:10px;color:var(--ok);line-height:0}
  .cq-c small.cq-e{color:var(--ink);font-weight:600}.cq-c.tar small.cq-e{color:var(--warn)}
  .cq-v{display:flex;align-items:center;gap:8px;min-height:44px;margin:0;padding:4px 8px;border-radius:8px;background:var(--surface-2);font-size:13px;font-weight:600;color:var(--muted)}
  .cq-0{display:block;padding:12px 8px;color:var(--muted)}
  .cq-1{display:none}
  .cq-ir{min-height:44px;margin-top:8px;padding:0;border:0;background:none;color:var(--accent);font:inherit;font-size:15px;font-weight:650;cursor:pointer}
  @media (max-width:899px){
    .cq-t{display:none}.cq-1{display:grid;gap:12px}
    .cq-f{flex-wrap:nowrap;overflow-x:auto;margin-inline:-16px;padding-inline:16px;scrollbar-width:none}
    .cq-ds{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
    .cq-ds button{min-width:0;min-height:64px;display:grid;justify-items:center;align-content:center;padding:4px 0;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;cursor:pointer}
    .cq-ds span,.cq-ds small{font-size:13px;color:var(--muted)}.cq-ds b{font-size:17px;line-height:1.25}.cq-ds .hoy b{color:var(--accent)}
    .cq-ds [aria-pressed="true"]{border-color:var(--accent);background:var(--accent-soft)}.cq-ds [aria-pressed="true"] :is(span,b,small){color:var(--accent)}
    .cq-s{margin:0;padding:12px}.cq-s .cq-q{padding:0;margin-bottom:8px}
  }`;
  document.head.appendChild(st);
})();
