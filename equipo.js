/* ============================================================
   DE MOVEMENT book · equipo.js — Sustituciones › «Equipo» (S.rvw = "eq"; lo pinta cubrir.js con DMequipo.html())
   1. Quién cubre a cada cliente (lo ve todo el equipo), con el día y la hora si ya están confirmados (`citas`, cubrir.js).
   2. Vacaciones del equipo por año. Colección `vacaciones`:
        periodo {id, quien, desde, hasta, dias:{"2026": n}, creado, por}  (`dias` = lo que cuenta en cada año; de serie, L–V)
        cupo    {id: cupo__nombre__año, tipo:"cupo", quien, anio, dias}   (días por año; si falta, el del año anterior o CUPO)
      Cada uno apunta las suyas; los admins, las de todos y los días por año. Los días que le quedan a otro solo los ve un admin.
      No sustituye a `config.vacacionesPor` (las fechas que se están cubriendo ahora): en «Mis vacaciones» sale la línea `.vq-mis`
      para usar un periodo de la tabla (`vq-usar`) o añadir a la tabla las fechas puestas (`vq-pasar`).
   3. Reparto de sustituciones en % (solo admins): sale de `relevo`, `relevosHist` y `sustitucion` de todos los clientes (`unidades`:
      un elemento por día cubierto). Por días o por clientes; mes a mes o acumulado.
   dmCongela(): antes de cambiar mis fechas, las sustituciones ya terminadas se quedan con las suyas (`desde`/`hasta`).
   Se carga tras cubrir.js. Estado S.vq = {anio, modo dias|clientes, acu}, S.vqE (hoja). Quitarlo de index.html quita el apartado.
   ============================================================ */
(function () {
  if (typeof S === "undefined" || typeof A === "undefined" || !window.DMcubrir) return;
  const C = DMcubrir, CUPO = () => (window.DMaj ? DMaj.v("vacaciones") : 22), MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const MESL = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const nrm = x => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const same = (a, b) => !!nrm(a) && nrm(a) === nrm(b);
  const slug = x => nrm(x).replace(/[^a-z0-9]+/g, "-");
  const yo = () => (window.dmYo ? dmYo() : "") || "";
  const adm = () => typeof dmAdmin === "function" && dmAdmin();
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const val = id => (document.getElementById(id) || {}).value || "";
  S.vq = { anio: +today().slice(0, 4), modo: "dias", acu: false };

  /* ---------- datos ---------- */
  const V = {}; let db = null, pend = 0;
  const refrescar = () => { clearTimeout(pend); pend = setTimeout(() => { if (S.view === "relevos") render(); }, 60); };
  window.claude && claude.use && claude.use("db").then(d => { db = d; db.collection("vacaciones").onSnapshot(s => { for (const k in V) delete V[k]; s.forEach(x => { V[x.id] = x.data(); }); refrescar(); }, () => {}); }).catch(() => {});
  async function guardar(x) { try { await db.doc("vacaciones/" + x.id).set(x); V[x.id] = x; return true; } catch (e) { toast("No se ha podido guardar. Revisa la conexión."); return false; } }
  async function borrar(id) { try { await db.doc("vacaciones/" + id).delete(); delete V[id]; return true; } catch (e) { toast("No se ha podido borrar."); return false; } }

  function equipo() { const o = []; const add = n => { if (n && !o.some(x => same(x, n))) o.push(n); }; const T = ((window.DM && DM.team) || []).map(p => p.nombre); (T.length ? T : ENTRENADORES || []).forEach(add); add(yo()); return o; }
  const nombre = q => equipo().find(n => same(n, q)) || C.capi(q);
  const periodos = q => Object.values(V).filter(x => x && !x.tipo && x.desde && x.hasta && (!q || same(x.quien, q))).sort((a, b) => a.desde.localeCompare(b.desde));
  const lab = f => { const w = new Date(f + "T12:00:00").getDay(); return w > 0 && w < 6; };
  function cadaDia(d, h, fn) { for (let i = 0; d <= h && i < 400; i++, d = addDays(d, 1)) fn(d); }
  const autoDias = (d, h) => { const o = {}; cadaDia(d, h, f => { const y = f.slice(0, 4); o[y] = (o[y] || 0) + (lab(f) ? 1 : 0); }); return o; };
  const diasEn = (x, y) => { const a = autoDias(x.desde, x.hasta); if (a[y] === undefined) return 0; const v = (x.dias || {})[y]; return v === undefined ? a[y] : +v || 0; };
  const usados = (q, y) => periodos(q).reduce((n, x) => n + diasEn(x, y), 0);
  const cupoId = (q, y) => `cupo__${slug(q)}__${y}`;
  const cupo = (q, y) => { for (let a = +y; a > y - 6; a--) { const c = V[cupoId(q, a)]; if (c) return +c.dias || 0; } return CUPO(); };
  const rangoP = x => x.desde === x.hasta ? fmt(x.desde) : `${fmt(x.desde)} → ${fmt(x.hasta)}`;
  const puedo = q => adm() || same(q, yo());

  /* ---------- fechas en curso (config.vacacionesPor) ---------- */
  const mias = () => (window.dmVac && dmVac(yo())) || {};
  window.dmCongela = async () => {
    const v = mias(); if (!v.desde || !v.hasta || v.hasta >= today()) return;
    for (const c of C.todas()) if (c.relevo && same(C.titular(c), yo()) && !c.relevo.hasta) { const n = JSON.parse(JSON.stringify(c)); n.relevo.desde = n.relevo.desde || v.desde; n.relevo.hasta = v.hasta; await saveClientObj(n); }
  };
  const ponMias = v => saveConfig({ vacacionesPor: { ...(conf().vacacionesPor || {}), [nrm(yo())]: { ...mias(), ...v } } });

  /* ---------- estilos ---------- */
  const st = document.createElement("style"); st.id = "vq-css";
  st.textContent = `
  .vq-s{border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:16px;margin:0 0 16px;min-width:0}
  .vq-s h2{margin:0;font-size:17px}
  .vq-h{display:flex;align-items:center;gap:8px 12px;flex-wrap:wrap;margin:0 0 8px}
  .vq-h h2{flex:1;min-width:160px}
  .vq-p{margin:0 0 12px;font-size:15px;line-height:1.45;color:var(--muted)}
  .vq-an{display:inline-flex;align-items:center;gap:4px}
  .vq-an button{border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:12px;width:44px;height:44px;font:inherit;font-size:17px;cursor:pointer}
  .vq-an b{min-width:56px;text-align:center;font-family:var(--f-num,inherit);font-size:17px}
  .vq-g{font-size:13px;font-weight:700;color:var(--muted);margin:12px 0 0}
  .vq-r{display:flex;align-items:center;gap:4px 12px;flex-wrap:wrap;padding:8px 0;border-bottom:1px solid var(--line)}
  .vq-r:last-child{border-bottom:0}
  .vq-r > span{flex:1 1 170px;min-width:0;font-size:15px;overflow-wrap:anywhere}
  .vq-r > span small{display:block;font-size:13px;color:var(--muted);line-height:1.4}
  .vq-r .q{flex:0 1 auto;text-align:right}
  .vq-r .q b{display:block}
  @media (max-width:560px){.vq-r .q{flex:1 1 100%;text-align:left}}
  .vq-r .q.no b{color:var(--cb-t)}
  /* quién cubre: mismos tamaños que las tarjetas (22 y 16 px, variables de cubrir.js) */
  .vq-re{margin:0 0 8px;font-size:var(--cb-f3);font-weight:600;color:var(--ok)}.vq-re.no{color:var(--warn)}
  .vq-cu,.vq-cu ul{list-style:none;margin:0;padding:0;font-size:var(--cb-f3);line-height:1.4}
  .vq-cu{border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:0 16px;margin:4px 0 8px}
  .vq-cu > li{display:grid;grid-template-columns:1fr auto;gap:4px 12px;padding:12px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
  .vq-cu > li:last-child{border-bottom:0}
  .vq-cu .s{color:var(--muted)}
  .vq-cu ul{grid-column:1/-1}
  .vq-cu ul li{display:block;padding-left:24px;position:relative;color:var(--ink)}
  .vq-cu ul li::before{content:"✓";position:absolute;left:0;font-weight:800;color:var(--ok)}
  .vq-cu ul li.me::before,.vq-cu ul li.no::before{content:"";top:3px;width:16px;height:16px;box-sizing:border-box;border:2px solid var(--warn);border-radius:50%}
  .vq-cu ul li.no::before{background:var(--warn)}
  @media (min-width:900px){.vq-cu > li{grid-template-columns:minmax(180px,1fr) 100px 2fr}.vq-cu ul{grid-column:auto}}
  .vq-tw{overflow-x:auto;margin:0 -16px;padding:0 16px;-webkit-overflow-scrolling:touch}
  .vq-t{border-collapse:separate;border-spacing:2px;width:100%;font-size:15px}
  .vq-t th,.vq-t td{padding:0;text-align:center;font-weight:400;white-space:nowrap}
  .vq-t thead th{font-size:13px;color:var(--muted);font-weight:600;padding:4px 4px}
  .vq-t th.n{position:sticky;left:-16px;z-index:1;background:var(--surface);text-align:left;font-weight:700;padding:0 8px 0 0}
  .vq-t thead th.n{color:var(--muted);font-weight:600}
  .vq-t .c{display:grid;place-items:center;min-width:44px;min-height:44px;width:100%;box-sizing:border-box;border:0;border-radius:8px;background:var(--surface-2);color:var(--ink);font:inherit;font-family:var(--f-num,inherit);padding:0 4px}
  .vq-t button.c{cursor:pointer}
  .vq-t .c.z{color:var(--muted);background:transparent;border:1px solid var(--line)}
  .vq-t .c.k{background:transparent;font-weight:700;font-size:17px}
  .vq-t button.c.k{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px;font-weight:600;font-size:15px}
  .vq-t .c.mal{color:var(--bad)}
  .vq-t .c.t1{background:color-mix(in srgb,var(--cb) 14%,var(--surface))}
  .vq-t .c.t2{background:color-mix(in srgb,var(--cb) 28%,var(--surface))}
  .vq-t .c.t3{background:color-mix(in srgb,var(--cb) 42%,var(--surface))}
  .vq-t .c.t4{background:var(--cb);color:#fff}
  .vq-t tr.sum .c{background:transparent;font-size:13px;color:var(--muted);min-height:30px}
  .vq-b{display:grid;gap:4px;margin:0 0 16px}
  .vq-bar{display:block;width:100%;border:0;background:none;color:var(--ink);font:inherit;text-align:left;padding:8px 0;cursor:pointer;min-height:44px}
  .vq-bar .l{display:flex;align-items:baseline;gap:8px;font-size:15px}
  .vq-bar .l b{flex:1;min-width:0}
  .vq-bar .l strong{font-family:var(--f-num,inherit);font-size:17px}
  .vq-bar .tr{position:relative;display:block;height:10px;border-radius:8px;background:var(--surface-2);margin:4px 0 4px}
  .vq-bar .tr i{position:absolute;left:0;top:0;bottom:0;border-radius:0 8px 8px 0;background:var(--cb)}
  .vq-bar .tr u{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--ink)}
  .vq-bar small{display:block;font-size:13px;color:var(--muted)}
  .vq-seg{display:inline-flex;gap:4px;flex-wrap:wrap}
  .vq-seg button{min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;cursor:pointer}
  .vq-seg button[aria-pressed="true"]{background:var(--ink);color:var(--surface);border-color:var(--ink)}
  .vq-mis{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0;font-size:15px;color:var(--muted)}
  .vq-mis .btn{min-height:44px}
  .vq-mis .btn[aria-pressed="true"]{border-color:var(--cb);background:var(--cb-s);color:var(--cb-t)}
  .vq-st{display:flex;align-items:center;gap:12px;margin:12px 0 0;font-size:15px;font-weight:600}
  .vq-st > span:first-child{flex:1}
  .vq-st .cb-dias output{display:grid;place-items:center;min-width:54px;height:44px;font-family:var(--f-num,inherit);font-size:17px;font-weight:700}
  .vq-co{margin:12px 0 0;padding:8px 12px;border-radius:12px;background:color-mix(in srgb,var(--warn) 16%,var(--surface));font-size:15px;line-height:1.4}
  `;
  document.head.appendChild(st);

  /* ---------- 1 · quién cubre a cada cliente ---------- */
  const abiertas = () => C.todas().filter(c => !C.acabada(c) && C.titular(c)).sort(C.orden);
  function filaCubre(c) {
    const s = C.sust(c), P = C.puestos(c), L = C.citas(c), n = C.nDias(c), F = [], hora = (f, q) => { const a = C.falta(c, f, q); if (a) return `${C.dTx(f)}, no viene (${C.motTx(a)})`; const x = C.citaDe(c, f, q); return x ? `${C.dTx(f)} a las ${x.h}` : `${C.dTx(f)}, falta la hora`; };
    const por = {}; P.filter(d => !same(d.q, s)).forEach(d => (por[nombre(d.q)] ||= []).push(hora(d.f, d.q)));
    Object.keys(por).forEach(k => F.push([k, por[k].join(" · ")]));
    if (s) { const no = C.todoFalta(c, s), Q = [...L.filter(x => same(x.q, s)), ...((c.relevo || c.sustitucion).ausencias || []).filter(a => a.f && same(a.q, s) && !C.citaDe(c, a.f, s))].sort((a, b) => a.f.localeCompare(b.f)); F.unshift([nombre(s), no ? `No viene (${C.motTx(no)})` : Q.length ? Q.map(x => { const a = C.falta(c, x.f, s); return a ? `${C.dTx(x.f)}, no viene (${C.motTx(a)})` : C.citaTx(x); }).join(" · ") : "Falta apuntar día y hora"]); }
    const sin = !s && C.resto(c) !== 0; if (sin) F.push([P.length ? `${C.resto(c) || "Algún"} ${C.resto(c) === 1 || !C.resto(c) ? "sesión libre" : "sesiones libres"}` : C.libre(c) ? "Libre" : "Sin sustituto", C.libre(c) ? "Lo elige el equipo" : "Pendiente de su titular", 1]);
    return `<li><b>${esc(C.capi(c.nombre))}</b><span class="s">${n ? esc(pl(n, "sesión", "sesiones")) : ""}</span><ul>${F.map(([q, t, no]) => `<li class="${no ? "no" : /[Ff]alta/.test(t) ? "me" : "ok"}"><b>${esc(q)}</b> · ${esc(t[0].toLowerCase() + t.slice(1))}</li>`).join("")}</ul></li>`;
  }
  // un grupo por entrenador que se va: arriba, lo que falta por cubrir. Abiertos los que tienen algo libre y empiezan en 7 días o menos
  function cubreHtml() {
    const L = abiertas(), g = {}; L.forEach(c => (g[nombre(C.titular(c))] ||= []).push(c)); const sin = c => !C.sust(c) && C.resto(c) !== 0, ini = t => C.fechas(g[t][0]).d || "9999", lim = addDays(today(), 7);
    const T = Object.keys(g).sort((a, b) => ini(a).localeCompare(ini(b)) || a.localeCompare(b)), tot = L.filter(sin).length;
    return `<h2 class="cb-gh">Quién cubre a cada cliente</h2>${T.length ? `<p class="vq-re ${tot ? "no" : "ok"}">${tot ? `Quedan ${pl(tot, "cliente", "clientes")} por cubrir de ${L.length}` : `Los ${L.length} están cubiertos`}</p>${T.map(t => { const X = [...g[t]].sort((a, b) => sin(b) - sin(a)), n = X.filter(sin).length;
      return C.grupo(`e-${nrm(t)}`, n > 0 && ini(t) <= lim, `Clientes de ${t}`, `${n ? `${n} de ${X.length} por cubrir` : "✓ Todo cubierto"} · ${C.rango(X[0])}`, `<ul class="vq-cu">${X.map(filaCubre).join("")}</ul>`); }).join("")}${tot ? `<button type="button" class="btn" data-act="cb-ir" data-v="lib">Ver los libres</button>` : ""}` : `<p class="vq-p">Ahora no hay ninguna sustitución abierta.</p>`}`;
  }

  /* ---------- 2 · vacaciones ---------- */
  const anioHtml = q => `<span class="vq-an"><button type="button" data-act="vq-anio" data-v="-1" aria-label="Año anterior (${q})">‹</button><b>${S.vq.anio}</b><button type="button" data-act="vq-anio" data-v="1" aria-label="Año siguiente (${q})">›</button></span>`;
  function sinPasar(q) { const v = (window.dmVac && dmVac(q)) || {}; return v.desde && v.hasta && v.hasta >= v.desde && !periodos(q).some(x => x.desde <= v.hasta && x.hasta >= v.desde) ? v : null; }
  function vacHtml() {
    const y = S.vq.anio, E = equipo(), t = today(), prox = periodos().filter(x => x.hasta >= t).slice(0, 5), F = E.filter(q => puedo(q) && sinPasar(q));
    const fila = q => {
      const m = Array(12).fill(0); periodos(q).forEach(x => cadaDia(x.desde, x.hasta, f => { if (f.slice(0, 4) === String(y) && lab(f)) m[+f.slice(5, 7) - 1]++; }));
      const u = usados(q, y), c = cupo(q, y), r = c - u, ok = puedo(q);
      return `<tr><th class="n" scope="row">${esc(q)}</th><td><span class="c k${ok && r < 0 ? " mal" : ""}">${ok ? r : "–"}</span></td><td><span class="c k" style="font-weight:400;font-size:15px">${ok ? u : "–"}</span></td><td>${adm() ? `<button type="button" class="c k" data-act="vq-cupo" data-q="${esc(q)}" aria-label="Cambiar los días al año de ${esc(q)}: ${c}">${c}</button>` : `<span class="c k" style="font-weight:400;font-size:15px">${ok ? c : "–"}</span>`}</td>
        ${m.map((n, i) => { const k = n ? `t${n > 15 ? 4 : n > 9 ? 3 : n > 4 ? 2 : 1}` : "z", tx = `${q}, ${MESL[i]}: ${n ? pl(n, "día", "días") : "sin vacaciones"}`; return `<td>${ok || n ? `<button type="button" class="c ${k}" data-act="vq-mes" data-q="${esc(q)}" data-m="${i}" aria-label="${esc(tx)}" title="${esc(tx)}">${n || "+"}</button>` : `<span class="c z" title="${esc(tx)}">·</span>`}</td>`; }).join("")}</tr>`;
    };
    return `<section class="vq-s"><div class="vq-h"><h2>Vacaciones del equipo</h2>${anioHtml("vacaciones")}<button type="button" class="btn primary" data-act="vq-new">+ Vacaciones</button></div>
      <p class="vq-p">Toca un mes para apuntar o cambiar días.${adm() ? " Toca «Al año» para cambiar los días de cada uno." : " Los días que le quedan a cada uno solo los ven él y los admins."}</p>
      ${F.map(q => `<p class="vq-co" style="margin:0 0 12px">${same(q, yo()) ? "Tus fechas" : `Las fechas de ${esc(q)}`} (${esc(rangoP(sinPasar(q)))}) no están en la tabla. <button type="button" class="btn sm" data-act="vq-pasar" data-q="${esc(q)}">Añadirlas</button></p>`).join("")}
      <div class="vq-tw" tabindex="0" role="region" aria-label="Tabla de vacaciones de ${y}"><table class="vq-t"><thead><tr><th class="n" scope="col">Entrenador</th><th scope="col">Quedan</th><th scope="col">Puestos</th><th scope="col">Al año</th>${MES.map(m => `<th scope="col">${m}</th>`).join("")}</tr></thead><tbody>${E.map(fila).join("")}</tbody></table></div>
      ${prox.length ? `<p class="vq-g">Próximas ausencias</p>${prox.map(x => `<div class="vq-r"><span><b>${esc(nombre(x.quien))}</b><small>${esc(rangoP(x))}${x.desde <= t ? " · fuera ahora" : ""}</small></span>${puedo(x.quien) ? `<button type="button" class="btn sm" style="min-height:44px" data-act="vq-ed" data-id="${esc(x.id)}" aria-label="Cambiar las vacaciones de ${esc(nombre(x.quien))}">Cambiar</button>` : ""}</div>`).join("")}` : ""}</section>`;
  }
  A["vq-anio"] = el => { S.vq.anio += +el.dataset.v; const s = scrollY; render(); scrollTo(0, s); };
  A["vq-cupo"] = el => { const q = el.dataset.q, y = S.vq.anio; S.vqE = { cupo: q, n: cupo(q, y) };
    modal(`<h2>Días de vacaciones de ${esc(q)}</h2><p class="vq-p">Días laborables que tiene en ${y}. Los años siguientes empiezan con el mismo número.</p>
      <div class="vq-st"><span>Días en ${y}</span><span class="cb-dias"><button type="button" data-act="vq-cn" data-v="-1" aria-label="Un día menos">−</button><output id="vq-co">${S.vqE.n}</output><button type="button" data-act="vq-cn" data-v="1" aria-label="Un día más">+</button></span></div>
      <div class="row" style="margin-top:16px"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="vq-cok">Guardar</button></div>`); };
  A["vq-cn"] = el => { S.vqE.n = Math.max(0, Math.min(99, S.vqE.n + +el.dataset.v)); document.getElementById("vq-co").textContent = S.vqE.n; };
  A["vq-cok"] = async () => { const { cupo: q, n } = S.vqE, y = S.vq.anio; if (!adm()) return; if (await guardar({ id: cupoId(q, y), tipo: "cupo", quien: q, anio: y, dias: n, por: yo() })) { closeModal(); render(); toast(`${q}: ${pl(n, "día", "días")} en ${y}`); } };

  // hoja para apuntar o cambiar un periodo
  function hoja(x) {
    S.vqE = { id: x.id || "", quien: x.quien || yo(), dias: { ...(x.dias || {}) } }; const nuevo = !x.id;
    modal(`<div class="vq-hoja"><h2>${nuevo ? "Apuntar vacaciones" : "Cambiar vacaciones"}</h2>
      ${adm() ? `<div class="cb-hh" style="margin-top:0"><label>Entrenador<select id="vq-q" style="display:block;width:100%;min-height:46px;margin-top:4px;font:inherit;font-size:17px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);padding:0 8px">${equipo().map(n => `<option${same(n, S.vqE.quien) ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label></div>` : ""}
      <div class="cb-hh"><label>Primer día<input type="date" id="vq-d" value="${esc(x.desde || "")}"></label><label>Último día<input type="date" id="vq-h" value="${esc(x.hasta || "")}"></label></div><div id="vq-z"></div>
      <div class="row wrap" style="margin-top:16px">${nuevo ? `<button type="button" class="btn" data-act="modal-close">Cancelar</button>` : `<button type="button" class="btn" data-act="vq-del">Borrar</button>`}<span class="spacer"></span><button type="button" class="btn primary" data-act="vq-ok">Guardar</button></div></div>`);
    if (document.activeElement) document.activeElement.blur(); pintaZ();
  }
  function pintaZ() {
    const z = document.getElementById("vq-z"); if (!z) return; const E = S.vqE, d = val("vq-d"), h = val("vq-h"); if (!d || !h || h < d) { z.innerHTML = d && h ? `<p class="vq-co">El último día es anterior al primero.</p>` : ""; return; }
    const a = autoDias(d, h), Y = Object.keys(a), O = periodos().filter(x => !same(x.quien, E.quien) && x.desde <= h && x.hasta >= d);
    z.innerHTML = Y.map(y => { const n = E.dias[y] === undefined ? a[y] : E.dias[y], r = cupo(E.quien, y) - periodos(E.quien).filter(x => x.id !== E.id).reduce((k, x) => k + diasEn(x, y), 0) - n;
      return `<div class="vq-st"><span>Cuentan en ${y}<small style="display:block;font-weight:400;color:var(--muted);font-size:13px">${r >= 0 ? `Le ${r === 1 ? "quedará" : "quedarán"} ${pl(r, "día", "días")}`.replace(/^Le/, same(E.quien, yo()) ? "Te" : "Le") : `Se pasa ${pl(-r, "día", "días")}`}</small></span><span class="cb-dias"><button type="button" data-act="vq-n" data-y="${y}" data-v="-1" aria-label="Un día menos en ${y}">−</button><output>${n}</output><button type="button" data-act="vq-n" data-y="${y}" data-v="1" aria-label="Un día más en ${y}">+</button></span></div>`; }).join("")
      + `<p class="cb-ay">Contamos de lunes a viernes. Si hay un festivo, resta ese día.</p>` + (O.length ? `<p class="vq-co">Coincide con ${esc([...new Set(O.map(x => `${nombre(x.quien)} (${rangoP(x)})`))].join(", "))}.</p>` : "");
  }
  document.addEventListener("input", ev => { const t = ev.target; if (!t || !S.vqE) return; if (t.id === "vq-d" || t.id === "vq-h") { S.vqE.dias = {}; if (t.id === "vq-d" && t.value && !val("vq-h")) document.getElementById("vq-h").value = t.value; pintaZ(); } else if (t.id === "vq-q") { S.vqE.quien = t.value; pintaZ(); } });
  A["vq-n"] = el => { const y = el.dataset.y, a = autoDias(val("vq-d"), val("vq-h"))[y], v = S.vqE.dias[y] === undefined ? a : S.vqE.dias[y]; S.vqE.dias[y] = Math.max(0, Math.min(99, v + +el.dataset.v)); pintaZ(); const b = document.querySelector(`[data-act="vq-n"][data-y="${y}"][data-v="${el.dataset.v}"]`); if (b) b.focus(); };
  A["vq-new"] = () => hoja({});
  A["vq-ed"] = el => { const x = V[el.dataset.id]; if (x && puedo(x.quien)) hoja(x); };
  A["vq-mes"] = el => {
    const q = el.dataset.q, i = +el.dataset.m, a = `${S.vq.anio}-${String(i + 1).padStart(2, "0")}`, L = periodos(q).filter(x => x.desde.slice(0, 7) <= a && x.hasta.slice(0, 7) >= a), ok = puedo(q);
    if (!L.length) return ok && hoja({ quien: q, desde: a + "-01", hasta: a + "-01" }); if (L.length === 1 && ok) return hoja(L[0]);
    modal(`<h2>${esc(q)} · ${MESL[i]} ${S.vq.anio}</h2>${L.map(x => `<div class="vq-r"><span><b>${esc(rangoP(x))}</b></span>${ok ? `<button type="button" class="btn sm" style="min-height:44px" data-act="vq-ed" data-id="${esc(x.id)}">Cambiar</button>` : ""}</div>`).join("")}<div class="row" style="margin-top:16px"><span class="spacer"></span><button type="button" class="btn" data-act="modal-close">Cerrar</button></div>`);
  };
  A["vq-ok"] = async el => {
    const E = S.vqE, d = val("vq-d"), h = val("vq-h"); if (!puedo(E.quien)) return; if (!d || !h) { falla(!d ? "#vq-d" : "#vq-h", !d ? "Pon el primer día" : "Pon el último día"); return; } if (h < d) { falla("#vq-h", "Tiene que ser después del primer día"); return; }
    if ((new Date(h) - new Date(d)) / 864e5 > 120) { toast("Son más de 4 meses: revisa las fechas"); return; }
    if (periodos(E.quien).some(x => x.id !== E.id && x.desde <= h && x.hasta >= d)) { toast("Esos días ya están apuntados en otro periodo"); return; }
    const lib = ocupa(el); const a = V[E.id], x = { ...(a || { id: "vac_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), creado: new Date().toISOString(), por: yo() }), quien: E.quien, desde: d, hasta: h };
    if (Object.keys(E.dias).length) x.dias = E.dias; else delete x.dias;
    if (!(await guardar(x))) { lib(); return; } closeModal(); render();
    toastUndo(`${nombre(E.quien)}: ${rangoP(x)}`, async () => { a ? await guardar(a) : await borrar(x.id); render(); });
  };
  A["vq-del"] = async () => { const x = V[S.vqE.id]; if (!x || !puedo(x.quien)) return; if (!(await borrar(x.id))) return; closeModal(); render(); toastUndo("Vacaciones borradas", async () => { await guardar(x); render(); }); };
  A["vq-pasar"] = el => { const q = el.dataset.q || yo(), v = sinPasar(q); if (v) hoja({ quien: q, desde: v.desde, hasta: v.hasta }); };
  A["vq-usar"] = async el => { const x = V[el.dataset.id]; if (!x) return; const a = { ...mias() }; await dmCongela(); if (await ponMias({ desde: x.desde, hasta: x.hasta })) { render(); toastUndo(`Tus sustituciones: ${rangoP(x)}`, async () => { await ponMias({ desde: a.desde || "", hasta: a.hasta || "" }); render(); }); } };
  // línea en «Mis vacaciones»
  function misVac() {
    const h = document.querySelector("#main .relevo .rvhead"); if (!h || S.view !== "relevos" || C.actual() !== "vac" || document.querySelector(".vq-mis")) return;
    const v = mias(), y = +today().slice(0, 4), P = periodos(yo()).filter(x => x.hasta >= today()), sp = sinPasar(yo()), r = cupo(yo(), y) - usados(yo(), y);
    h.insertAdjacentHTML("afterend", `<div class="vq-mis"><span>Te quedan ${pl(r, "día", "días")} en ${y}.</span>${P.map(x => `<button type="button" class="btn sm" data-act="vq-usar" data-id="${esc(x.id)}" aria-pressed="${x.desde === v.desde && x.hasta === v.hasta}">${esc(rangoP(x))}</button>`).join("")}${sp ? `<button type="button" class="btn sm" data-act="vq-pasar">Añadir estas fechas a la tabla</button>` : ""}<button type="button" class="btn sm" data-act="rvw" data-v="eq">Ver la tabla</button></div>`);
  }

  /* ---------- 3 · reparto ---------- */
  // un elemento por día cubierto: {f, q, tit, c (cliente), k (sustitución)}
  function unidades() {
    const U = [], S1 = {}; Object.values(S.sessions || {}).forEach(s => { if (s.estado === "hecha" && s.registradaPor) (S1[s.clientId] ||= []).push(s); });
    const una = (c, r, s, tit, F, k) => {
      const D = (r.dias || []).filter(d => d && d.f && d.q), P = D.filter(d => !same(d.q, s)), t = +(r.diasSust || r.sesiones) || 0, L = [], fin = r.cerrado || "9999";
      P.forEach(d => { if (!C.faltaR(r, d.f, d.q)) L.push({ f: d.f, q: d.q }); }); // si no vino, no cuenta
      if (s) {
        const H = new Set([...D.filter(d => !P.includes(d)).map(d => d.f), ...(r.citas || []).filter(x => same(x.q, s)).map(x => x.f), ...(S1[c.id] || []).filter(x => same(x.registradaPor, s) && F.d && x.fecha >= F.d && x.fecha <= (F.h || F.d)).map(x => x.fecha)]);
        const no = (r.ausencias || []).filter(a => same(a.q, s)), nf = no.filter(a => a.f && !P.some(d => d.f === a.f)).length;
        const fs = [...H].filter(f => !P.some(d => d.f === f) && !C.faltaR(r, f, s)).sort(), n = no.some(a => !a.f) ? fs.length : t ? Math.max(0, Math.max(t, D.length) - P.length - nf) : Math.max(nf ? 0 : 1, fs.length), base = F.d || String(r.asignado || r.creado || r.creada || "").slice(0, 10);
        const pu = C.dispDe(r).filter(f => !fs.includes(f) && !P.some(d => d.f === f) && !C.faltaR(r, f, s)); // sin fecha confirmada: un día que puede venir, solo para situarla en el mes
        for (let i = 0; i < n; i++) L.push({ f: fs[i] || pu[i - fs.length] || base, q: s });
      }
      L.forEach(x => { if (x.f && x.f <= fin && !same(x.q, tit)) U.push({ ...x, q: nombre(x.q), tit: tit ? nombre(tit) : "", c, k }); });
    };
    Object.values(S.clients || {}).forEach(c => { if (!c) return;
      if (c.relevo) una(c, c.relevo, c.relevo.sustituto, C.titular(c), C.fechas(c), c.id);
      (c.relevosHist || []).forEach((r, i) => una(c, r, r.sustituto, r.titular || c.entrenador, { d: r.desde || "", h: r.hasta || r.cerrado || "" }, c.id + "#" + i));
      if (c.tipo === "sustitucion") { const r = c.sustitucion || {}; una(c, r, r.pendiente ? "" : c.entrenador, r.titular, { d: r.desde || "", h: r.hasta || r.desde || "" }, c.id); } });
    return U;
  }
  const cuenta = L => S.vq.modo === "dias" ? L.length : new Set(L.map(u => u.q + "|" + u.k)).size;
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  function repartoHtml() {
    const y = String(S.vq.anio), U = unidades().filter(u => u.f.slice(0, 4) === y), E = [...equipo()]; U.forEach(u => { if (!E.some(n => same(n, u.q))) E.push(u.q); });
    const de = (L, q) => L.filter(u => same(u.q, q)), tot = cuenta(U), uni = S.vq.modo === "dias" ? ["día", "días"] : ["cliente", "clientes"];
    const seg = (k, O) => `<span class="vq-seg" role="group">${O.map(([v, t]) => `<button type="button" data-act="vq-mo" data-k="${k}" data-v="${v}" aria-pressed="${String(S.vq[k]) === v}">${t}</button>`).join("")}</span>`;
    const orden = E.map(q => ({ q, L: de(U, q) })).sort((a, b) => cuenta(b.L) - cuenta(a.L) || a.q.localeCompare(b.q)), justo = 100 / equipo().length;
    const M = MES.map((_, i) => U.filter(u => { const m = +u.f.slice(5, 7) - 1; return S.vq.acu ? m <= i : m === i; })), ult = Math.max(-1, ...U.map(u => +u.f.slice(5, 7) - 1));
    return `<section class="vq-s"><div class="vq-h"><h2>Reparto de sustituciones</h2>${anioHtml("reparto")}</div><p class="vq-p">Solo lo ven los admins. ${tot ? `En ${y} hay ${pl(tot, uni[0], uni[1])} con sustituto, contando lo ya asignado.` : `En ${y} no hay sustituciones asignadas.`}</p>
      ${tot ? `<div class="vq-h">${seg("modo", [["dias", "Por días"], ["clientes", "Por clientes"]])}</div>
      <div class="vq-b">${orden.map(({ q, L }) => { const n = cuenta(L), p = pct(n, tot), dj = cuenta(U.filter(u => same(u.tit, q))); return `<button type="button" class="vq-bar" data-act="vq-det" data-q="${esc(q)}" aria-label="${esc(`${q}: ${p} %, cubre ${pl(n, uni[0], uni[1])}. Ver cuáles`)}"><span class="l"><b>${esc(q)}</b><strong>${p} %</strong></span><span class="tr"><i style="width:${n / tot * 100}%"></i><u style="left:${justo}%"></u></span><small>Cubre ${pl(n, uni[0], uni[1])}${dj ? ` · le cubren ${dj}` : ""}</small></button>`; }).join("")}</div>
      <p class="vq-p">La raya vertical marca el reparto igual: ${Math.round(justo)} % cada uno.</p>
      <div class="vq-h"><h2>Evolución</h2>${seg("acu", [["false", "Mes a mes"], ["true", "Acumulado"]])}</div>
      <div class="vq-tw" tabindex="0" role="region" aria-label="Evolución del reparto en ${y}, en porcentaje"><table class="vq-t"><thead><tr><th class="n" scope="col">Entrenador</th>${MES.map(m => `<th scope="col">${m}</th>`).join("")}</tr></thead><tbody>
      ${orden.map(({ q }) => `<tr><th class="n" scope="row">${esc(q)}</th>${M.map((L, i) => { const n = cuenta(de(L, q)), t = i > ult ? 0 : cuenta(L), p = pct(n, t); return `<td><span class="c ${!t || !n ? "z" : p > 60 ? "t4" : p > 40 ? "t3" : p > 20 ? "t2" : "t1"}" title="${esc(`${q}, ${MESL[i]}: ${t ? `${p} % (${n} de ${t})` : "sin sustituciones"}`)}">${t ? p + " %" : "·"}</span></td>`; }).join("")}</tr>`).join("")}
      <tr class="sum"><th class="n" scope="row" style="font-weight:400;font-size:13px;color:var(--muted)">Total ${uni[1]}</th>${M.map((L, i) => `<td><span class="c">${i > ult ? "" : cuenta(L) || ""}</span></td>`).join("")}</tr></tbody></table></div>` : ""}</section>`;
  }
  A["vq-mo"] = el => { const k = el.dataset.k, v = el.dataset.v; S.vq[k] = k === "acu" ? v === "true" : v; const s = scrollY; render(); scrollTo(0, s); };
  A["vq-det"] = el => {
    if (!adm()) return; const q = el.dataset.q, y = String(S.vq.anio), g = {}; unidades().filter(u => same(u.q, q) && u.f.slice(0, 4) === y).sort((a, b) => a.f.localeCompare(b.f)).forEach(u => (g[u.k] ||= []).push(u)); const K = Object.keys(g);
    modal(`<h2>${esc(q)} · sustituciones de ${y}</h2>${K.length ? K.map(k => `<div class="vq-r"><span><b>${esc(C.capi(g[k][0].c.nombre))}</b><small>${g[k][0].tit ? `Cliente de ${esc(g[k][0].tit)} · ` : ""}desde el ${esc(fmt(g[k][0].f))}</small></span><span class="q"><b>${pl(g[k].length, "día", "días")}</b></span></div>`).join("") : `<p class="vq-p">No ha cubierto a nadie.</p>`}<div class="row" style="margin-top:16px"><span class="spacer"></span><button type="button" class="btn" data-act="modal-close">Cerrar</button></div>`);
  };

  render = (prev => function (...a) {
    const x = {}; document.querySelectorAll("#main .vq-tw").forEach((t, i) => { x[i] = t.scrollLeft; }); // la tabla no salta al principio al repintar
    const r = prev.apply(this, a); try { if (S.db && !S.noDb && !S.err) { misVac(); document.querySelectorAll("#main .vq-tw").forEach((t, i) => { if (x[i]) t.scrollLeft = x[i]; }); } } catch (e) { console.error(e); } return r;
  })(render);
  window.DMequipo = { html: () => cubreHtml() + `<h2 class="cb-gh" style="margin-top:24px">Para organizarse</h2>` + C.grupo("e-vac", false, "Vacaciones del equipo", "Quién está fuera cada mes", vacHtml()) + (adm() ? C.grupo("e-rep", false, "Reparto", "Cuánto cubre cada uno · solo admins", repartoHtml()) : ""), n: () => abiertas().length, unidades, cupo, usados, periodos, V };
})();
