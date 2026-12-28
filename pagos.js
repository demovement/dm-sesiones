/* pagos.js — «Pendiente de pago»: la mensualidad de todos los clientes, de una vez. Va tras inactivos.js y justo antes de centro.js.
   - Centro › «Mensualidades» (solo admins, lo pinta centro.js con `DMpagos.centro()`): un interruptor por mes. Al encenderlo (hoja `S.mp`, elige el mes),
     todos los clientes activos quedan pendientes de pago. No entran antiguos, canjeos ni fichas de sustitución (el cliente ya está en su ficha).
   - Cada cliente: interruptor en su ficha (`.mp-card`, mitad derecha de la cabecera). Lo apaga cualquiera del equipo cuando ha pagado, con Deshacer.
     En Clientes › Lista, etiqueta `.mp-t` y filtro «Pendientes de pago» (etiquetas.js, `S.etP`).
   - Marcar quién ha pagado: hoja `mp-lista` (`S.mpl`), por entrenador y «Grupos» (`gr()`: fase SMART o persona de grupos sin ficha; los híbridos van con su entrenador).
     Un toque marca y otro desmarca, sin que nadie cambie de sitio (el orden se fija al abrir: primero los que faltan). Un entrenador solo desmarca lo que
     acaba de marcar él en esa hoja; un admin, cualquiera. `mp-todos` marca un grupo entero, con Deshacer. Se guarda al momento (`pon()`, una cola por persona).
     Se abre desde Centro (cada grupo, con su filtro) y desde «Cuando tengas un momento» de Mi día (`lineas()`, solo los tuyos).
   - Entran también las personas de Smart Groups sin ficha (`sgpersonas`). Quien se da de alta con el mes ya encendido: «Añadir» en la hoja (admins).
   No toca las fichas. Colecciones: `pagos` (una fila por mes, id AAAA-MM) = {mes, activa, clientes:[ids al encender], por, fecha}: solo la escriben admins
   (supabase-schema.sql, sección 10); `pagados` (id mes__cliente) = {mes, clientId, por, fecha}: cualquiera del equipo.
   Apagar un mes no borra quién había pagado. Quitarlo de index.html lo revierte. Pruebas: datos-privados/_pagos.js (`__pagos()`, `__pagosEnt()`). */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined" || typeof render !== "function") return;
  const P = {}, H = {}; let lP = false, lH = false; // meses encendidos y quién ha pagado
  const adm = () => typeof dmAdmin === "function" && dmAdmin(), yo = () => (window.dmYo ? dmYo() : "") || "";
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`, cap = c => String(c.nombre || "Sin nombre").toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase());
  const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const mTx = m => MES[+m.slice(5) - 1], mTxA = m => `${mTx(m)} de ${m.slice(0, 4)}`, mayus = t => t.charAt(0).toUpperCase() + t.slice(1);
  const sig = m => { const y = +m.slice(0, 4), k = +m.slice(5); return k === 12 ? `${y + 1}-01` : `${y}-${String(k + 1).padStart(2, "0")}`; };
  const actual = () => today().slice(0, 7), toca = () => +today().slice(8) >= 20 ? sig(actual()) : actual(); // desde el día 20, el mes siguiente
  const key = (m, id) => `${m}__${id}`, listo = () => lP && lH && !!S.loaded && Object.values(S.loaded).every(Boolean);
  const cuenta = c => !!c && c.activo !== false && c.tipo !== "canjeo" && c.tipo !== "sustitucion";
  // personas de Smart Groups sin ficha de cliente
  const PG = () => (window.DMgrupos && DMgrupos.PER) || {}, deGr = id => { const p = PG()[id]; return p && !p.cid && !S.clients[id] && p.activo !== false ? { id, nombre: p.nombre, grupo: true } : null; };
  const quien = id => S.clients[id] ? cuenta(S.clients[id]) ? S.clients[id] : null : deGr(id);
  const paraMarcar = () => [...Object.values(S.clients || {}).filter(cuenta), ...Object.keys(PG()).map(deGr).filter(Boolean)];
  const nrm = x => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase(), GR = "Grupos", SIN = "Sin entrenador";
  const gr = c => c.grupo || c.fase === "SMART" ? GR : String(c.entrenador || "").trim() || SIN;
  // [{k, n, L}] por entrenador, en orden alfabético; después Grupos y los que no tienen
  function porGrupo(L) { const G = {}; L.forEach(c => { const n = gr(c), k = n === GR || n === SIN ? n : nrm(n); (G[k] = G[k] || { k, n, L: [] }).L.push(c); }); const o = g => g.k === GR ? 1 : g.k === SIN ? 2 : 0; return Object.values(G).sort((a, b) => o(a) - o(b) || a.n.localeCompare(b.n, "es")); }
  const meses = () => Object.values(P).filter(p => p.activa).sort((a, b) => a.mes.localeCompare(b.mes));
  const suyos = p => (p.clientes || []).map(quien).filter(Boolean).sort((a, b) => cap(a).localeCompare(cap(b), "es"));
  const faltan = p => suyos(p).filter(c => !H[key(p.mes, c.id)]), pagaron = p => suyos(p).filter(c => H[key(p.mes, c.id)]);
  // meses que debe un cliente; vacío mientras no se sabe
  const debe = c => lP && lH && cuenta(c) ? meses().filter(p => (p.clientes || []).includes(c.id) && !H[key(p.mes, c.id)]).map(p => p.mes) : [];

  /* ---------- estilos ---------- */
  const st = document.createElement("style"); st.id = "mp-css";
  st.textContent = `
  .mp-sw{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:8px 12px;border:0;background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
  .mp-sw .x{flex:1;min-width:0;overflow-wrap:anywhere} .mp-sw b{display:block;font-size:15px;font-weight:650;line-height:1.3} .mp-sw small{display:block;margin-top:4px;font-size:13px;line-height:1.4;color:var(--muted)}
  .mp-sw .p{flex:none;position:relative;width:48px;height:28px;border-radius:999px;border:1px solid var(--muted);background:var(--surface-2);transition:background .16s,border-color .16s}
  .mp-sw .p::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:var(--muted);transition:transform .16s,background .16s}
  .mp-sw[aria-checked="true"] .p{background:var(--vis-acc-fill,var(--accent));border-color:var(--vis-acc-fill,var(--accent))}
  .mp-sw[aria-checked="true"] .p::after{transform:translateX(20px);background:#fff}
  .mp-sw .e{flex:none;font-size:13px;font-weight:650;color:var(--muted)}
  @media (prefers-reduced-motion:reduce){.mp-sw .p,.mp-sw .p::after{transition:none}}
  body.vis-fic .vf-der > .mp-card{background:var(--vf-bad-soft)!important;padding:4px!important}
  .mp-card .mp-sw + .mp-sw{border-top:1px solid var(--line)} .mp-card .mp-sw b{color:var(--vf-bad,var(--bad))} .mp-card .mp-sw small{color:var(--ink)}
  .mp-t{display:inline-block;margin:4px 0 0;padding:4px 8px;border-radius:999px;background:var(--vf-bad-soft,var(--surface-2));color:var(--vf-bad,var(--bad));font-size:13px;font-weight:650;line-height:1.3}
  .mp-r{display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px;align-items:center;padding:12px}
  .mp-r p{margin:0} .mp-r b{display:block;font-size:20px;font-weight:700;color:var(--ink);line-height:1.2}
  .mp-a{display:block;width:88px;height:88px} .mp-a circle{fill:none;stroke-width:9} .mp-a .f{stroke:var(--surface-2)} .mp-a .v{stroke:var(--ok);stroke-linecap:round;transform:rotate(-90deg);transform-origin:50% 50%;transition:stroke-dashoffset .3s}
  .mp-a text{font-size:26px;font-weight:700;fill:var(--ink);text-anchor:middle;font-family:var(--f-num)}
  .mp-gs{list-style:none;margin:0;padding:0 4px 4px}
  .mp-g{display:grid;grid-template-columns:minmax(72px,1fr) minmax(56px,1.4fr) auto 16px;gap:12px;align-items:center;width:100%;min-height:44px;padding:4px 8px;border:0;border-radius:8px;background:none;color:var(--ink);font:inherit;font-size:15px;text-align:left;cursor:pointer}
  .mp-g > span:first-child{font-weight:600;overflow-wrap:anywhere} .mp-g i{font-style:normal;color:var(--accent)} .mp-g small{font-size:13px;color:var(--muted);font-variant-numeric:tabular-nums}
  .mp-b{height:8px;border-radius:999px;background:var(--surface-2);overflow:hidden} .mp-b > span{display:block;height:100%;border-radius:999px;background:var(--ok);transition:width .2s}
  .mp-bt{padding:4px 12px 12px} .mp-bt .btn{width:100%;min-height:44px;justify-content:center}
  .modal:has(> .mp-li){width:min(860px,100%)}
  .mp-li:focus{outline:0} .mp-li h2{margin:0;font-size:20px;line-height:1.3} .mp-cb{display:flex;flex-wrap:wrap;align-items:center;gap:4px 16px} .mp-cb p{margin:0;font-size:15px;color:var(--muted)} .mp-cb .mp-b{flex:1 1 100%;margin-top:4px}
  .mp-li #mp-q{width:100%;min-height:48px;margin-top:12px;padding:8px 12px;border:1px solid var(--muted);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:17px}
  .ce-pag .mp-sw,.ce-pag .mp-r{padding-left:16px;padding-right:16px} .ce-pag .mp-gs{padding:0 8px 4px} .ce-pag .mp-bt{padding:4px 16px 16px}
  .mp-fs{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
  .mp-fs button{min-height:44px;padding:4px 16px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  .mp-fs button small{font-size:13px;font-weight:500;color:var(--muted)} .mp-fs button[aria-pressed="true"]{background:var(--ink);border-color:var(--ink);color:var(--surface)} .mp-fs button[aria-pressed="true"] small{color:inherit}
  .mp-s{margin-top:16px} .mp-s > header{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;min-height:44px} .mp-s h3{margin:0;font-size:15px;font-weight:650} .mp-s header small{flex:1;font-size:13px;color:var(--muted)}
  .mp-s header button{min-height:44px;padding:0 4px;border:0;background:none;color:var(--accent);font:inherit;font-size:15px;font-weight:650;cursor:pointer}
  .mp-ps{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:8px}
  .mp-p{display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;text-align:left;cursor:pointer;transition:background .16s,border-color .16s}
  .mp-p > span:last-child{flex:1;min-width:0} .mp-p b{display:block;font-size:15px;font-weight:600;line-height:1.3;overflow-wrap:anywhere} .mp-p small{display:block;font-size:13px;color:var(--muted)}
  .mp-c{flex:none;width:28px;height:28px;border-radius:50%;border:2px solid var(--muted);display:grid;place-items:center;color:var(--surface)} .mp-c svg{opacity:0}
  .mp-p[aria-pressed="true"]{background:var(--ok-soft);border-color:var(--ok)} .mp-p[aria-pressed="true"] .mp-c{background:var(--ok);border-color:var(--ok)} .mp-p[aria-pressed="true"] .mp-c svg{opacity:1} .mp-p[aria-pressed="true"] small{color:var(--ink)}
  .mp-p[aria-disabled="true"]{cursor:default}
  @media (prefers-reduced-motion:reduce){.mp-p,.mp-b > span,.mp-a .v{transition:none}}
  .mp-h h2{margin:0;font-size:20px;line-height:1.3} .mp-h p{margin:8px 0 0;font-size:15px;line-height:1.45;color:var(--muted)}
  .mp-h > .row{margin-top:16px}
  .mp-m{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}
  .mp-m button{min-height:44px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;cursor:pointer}
  .mp-m button[aria-pressed="true"]{background:var(--vis-acc-fill,var(--accent));border-color:var(--vis-acc-fill,var(--accent));color:var(--vis-acc-fill-ink,#fff)}`;
  document.head.appendChild(st);
  const sw = (on, act, dat, t, s, e) => `<button type="button" class="mp-sw" role="switch" aria-checked="${on}" data-act="${act}" ${dat}><span class="x"><b>${t}</b><small>${s}</small></span>${e ? `<span class="e">${e}</span>` : ""}<span class="p" aria-hidden="true"></span></button>`;

  /* ---------- guardar ---------- */
  const guarda = async (ruta, M, id, d) => { if (d) { await write(`${ruta}/${id}`, d); M[id] = d; } else { await remove(`${ruta}/${id}`); delete M[id]; } };
  const falloG = () => toast("No se ha podido guardar. Prueba otra vez");
  // marcar y desmarcar al momento: se ve ya y se guarda detrás; una cola por persona para que dos toques seguidos no se crucen
  const COLA = {}, PEND = {};
  function pon(k, d) {
    const antes = H[k] || null; if (d) H[k] = d; else delete H[k]; PEND[k] = d;
    const yo1 = COLA[k] = (COLA[k] || Promise.resolve()).then(() => d ? write("pagados/" + k, d) : remove("pagados/" + k)).then(() => true, () => { if (COLA[k] === yo1) { if (antes) H[k] = antes; else delete H[k]; } return false; }).then(ok => { if (COLA[k] === yo1) { delete COLA[k]; delete PEND[k]; } if (!ok) { falloG(); if (S.mpl) pinta(); else render(); } return ok; });
    return yo1;
  }
  async function paga(m, id, si) {
    const k = key(m, id), antes = H[k] || null, c = S.clients[id]; if (!c || !!antes === si) return;
    try { await guarda("pagados", H, k, si ? { mes: m, clientId: id, por: yo(), fecha: today() } : null); } catch (e) { return falloG(); }
    render(); toastUndo(si ? `${cap(c)}: ${mTx(m)} pagado` : `${cap(c)}: ${mTx(m)}, pendiente de pago`, async () => { try { await guarda("pagados", H, k, antes); } catch (e) { falloG(); } render(); });
  }

  /* ---------- Centro ---------- */
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0, barra = (a, b) => `<span class="mp-b" aria-hidden="true"><span style="width:${pct(a, b)}%"></span></span>`;
  const aro = (a, b) => { const l = 2 * Math.PI * 38; return `<svg class="mp-a" viewBox="0 0 88 88" aria-hidden="true"><circle class="f" cx="44" cy="44" r="38"/>${a ? `<circle class="v" cx="44" cy="44" r="38" stroke-dasharray="${l.toFixed(1)}" stroke-dashoffset="${(l * (1 - a / b)).toFixed(1)}"/>` : ""}<text x="44" y="53">${b - a}</text></svg>`; };
  // un interruptor para el mes que toca y otro por cada mes encendido con gente sin pagar
  function centro() {
    if (!listo()) return `<p role="status" style="padding:12px">Comprobando los pagos…</p>`;
    const t = toca(), on = meses().filter(p => p.mes >= actual() || faltan(p).length), L = on.some(p => p.mes === t) ? on : [...on, { mes: t }], n = paraMarcar().length;
    return L.map(p => { if (!p.activa) return sw(false, "mp-abre", `data-v="${p.mes}"`, mayus(mTx(p.mes)), `Al encenderlo, ${pl(n, "cliente queda pendiente", "clientes quedan pendientes")} de pago`, "Apagado") + `<ul class="mp-gs" aria-label="A quién afecta">${porGrupo(paraMarcar()).map(g => `<li class="mp-g" style="cursor:auto"><span>${esc(g.n)}</span><small style="grid-column:2/-1;text-align:right">${pl(g.L.length, "cliente", "clientes")}</small></li>`).join("")}</ul>`;
      const T = suyos(p), o = pagaron(p).length, f = T.length - o;
      return `${sw(true, "mp-off", `data-v="${p.mes}"`, mayus(mTx(p.mes)), "Pendientes de pago", "Encendido")}
        <div class="mp-r">${aro(o, T.length)}<p><b>${f ? `${f === 1 ? "Falta" : "Faltan"} ${f} por pagar` : "Han pagado todos"}</b>${o} de ${T.length} al día</p></div>
        <ul class="mp-gs">${porGrupo(T).map(g => { const a = g.L.filter(c => H[key(p.mes, c.id)]).length; return `<li><button type="button" class="mp-g" data-act="mp-lista" data-v="${p.mes}" data-k="${esc(g.k)}" aria-label="${esc(`${g.n}: han pagado ${a} de ${g.L.length}. Abrir`)}"><span>${esc(g.n)}</span>${barra(a, g.L.length)}<small>${a} de ${g.L.length}</small><i aria-hidden="true">›</i></button></li>`; }).join("")}</ul>
        <div class="mp-bt"><button type="button" class="btn" data-act="mp-lista" data-v="${p.mes}">Marcar pagos de ${mTx(p.mes)}</button></div>`; }).join("");
  }
  // Mi día: solo los clientes de quien mira
  function lineas() {
    if (!listo()) return []; const mi = c => !c.grupo && c.fase !== "SMART" && !!nrm(yo()) && nrm(c.entrenador) === nrm(yo()), M = meses().map(p => [p, faltan(p).filter(mi).length]).filter(x => x[1]); if (!M.length) return [];
    const n = M.reduce((a, x) => a + x[1], 0), t = pl(n, "mensualidad sin pagar", "mensualidades sin pagar");
    return [{ k: "mp", r: t, t, s: M.map(x => mTx(x[0].mes)).join(" y "), b: `<button type="button" class="btn" data-act="mp-lista" data-v="${M[0][0].mes}" data-k="${esc(nrm(yo()))}" aria-label="Marcar pagos: ${t}">Marcar</button>` }];
  }

  /* ---------- hoja para marcar ---------- */
  const TIC = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
  function abreLista(m, g) {
    const p = P[m]; if (!p || !p.activa) return; const G = porGrupo(suyos(p)), ya = new Set(pagaron(p).map(c => c.id));
    S.mpl = { m, g: G.some(x => x.k === g) ? g : "", q: "", ya, mios: new Set(), or: Object.fromEntries([...faltan(p), ...pagaron(p)].map((c, i) => [c.id, i])) };
    modal(`<div class="mp-li" tabindex="-1"></div><div class="row"><span class="spacer"></span><button type="button" class="btn primary" data-act="modal-close">Hecho</button></div>`); pinta(true); document.querySelector("#modal .mp-li").focus({ preventScroll: true });
  }
  function pinta(entera) {
    const L = S.mpl, w = document.querySelector("#modal .mp-li"), p = L && P[L.m]; if (!w) { S.mpl = null; return; } if (!p || !p.activa) { closeModal(); return; }
    const T = suyos(p), G = porGrupo(T), si = c => H[key(L.m, c.id)], a = T.filter(si).length, on = meses(), q = nrm(L.q), fuera = adm() ? paraMarcar().filter(c => !(p.clientes || []).includes(c.id)) : [];
    if (entera) w.innerHTML = `<div class="mp-cb"></div><input type="search" id="mp-q" placeholder="Buscar por nombre" aria-label="Buscar por nombre" autocomplete="off"><div class="mp-fs" role="group" aria-label="De quién"></div><div class="mp-ls"></div>`;
    const Q = s => w.querySelector(s), f = document.activeElement && w.contains(document.activeElement) ? document.activeElement : null, fk = f && f.dataset.act ? `[data-act="${f.dataset.act}"][data-k="${CSS.escape(f.dataset.k || "")}"]` : "";
    Q(".mp-cb").innerHTML = `<h2>Pagos de ${mTx(L.m)}</h2><p role="status">${a} de ${T.length} han pagado</p>${on.length > 1 ? `<div class="mp-fs" role="group" aria-label="Mes" style="margin-top:0">${on.map(x => `<button type="button" data-act="mp-lmes" data-k="${x.mes}" aria-pressed="${x.mes === L.m}">${mayus(mTx(x.mes))}</button>`).join("")}</div>` : ""}${barra(a, T.length)}`;
    const ch = (k, n, X) => { const r = X.filter(c => !si(c)).length; return `<button type="button" data-act="mp-gr" data-k="${esc(k)}" aria-pressed="${L.g === k}" aria-label="${esc(`${n}: ${r ? `faltan ${r}` : "al día"}`)}">${esc(n)} <small>${r || "✓"}</small></button>`; };
    Q(".mp-cb ~ .mp-fs").innerHTML = ch("", "Todos", T) + G.map(g => ch(g.k, g.n, g.L)).join("");
    const V = G.filter(g => q || !L.g || g.k === L.g).map(g => ({ ...g, X: g.L.filter(c => !q || nrm(c.nombre).includes(q)).sort((x, y) => (L.or[x.id] ?? 1e6) - (L.or[y.id] ?? 1e6)) })).filter(g => g.X.length);
    Q(".mp-ls").innerHTML = (V.map(g => { const k = g.L.filter(si).length, r = g.L.length - k; return `<section class="mp-s" aria-label="${esc(g.n)}"><header><h3>${esc(g.n)}</h3><small>${k} de ${g.L.length}</small>${r > 1 && !q ? `<button type="button" data-act="mp-todos" data-k="${esc(g.k)}" aria-label="${esc(`Marcar que han pagado los ${r} que faltan de ${g.n}`)}">Han pagado los ${r}</button>` : ""}</header>
      <div class="mp-ps">${g.X.map(c => { const h = si(c), fijo = h && !adm() && !L.mios.has(c.id); return `<button type="button" class="mp-p" data-act="mp-tog" data-k="${esc(c.id)}" aria-pressed="${!!h}"${fijo ? ' aria-disabled="true"' : ""}><span class="mp-c" aria-hidden="true">${TIC}</span><span><b>${esc(cap(c))}</b><small>${h ? esc(`Pagado · ${h.por || "alguien"}, ${h.fecha ? fmt(h.fecha) : ""}`) : "Sin pagar"}</small></span></button>`; }).join("")}</div></section>`; }).join("") || `<p class="muted">Nadie con ese nombre.</p>`)
      + (fuera.length && !q ? `<section class="mp-s"><header><h3>No están en ${mTx(L.m)}</h3><small>${esc(fuera.slice(0, 3).map(cap).join(" · "))}${fuera.length > 3 ? ` y ${fuera.length - 3} más` : ""}</small><button type="button" data-act="mp-suma" data-k="">Añadir ${fuera.length === 1 ? "" : `a los ${fuera.length}`}</button></header></section>` : "");
    if (fk) { const b = Q(fk); if (b) b.focus({ preventScroll: true }); }
  }
  const fila = m => ({ mes: m, clientId: "", por: yo(), fecha: today() });
  A["mp-lista"] = el => abreLista(el.dataset.v, el.dataset.k || "");
  A["mp-lmes"] = el => { if (S.mpl) abreLista(el.dataset.k, S.mpl.g); };
  A["mp-gr"] = el => { S.mpl.g = el.dataset.k; S.mpl.q = ""; const i = document.getElementById("mp-q"); if (i) i.value = ""; pinta(); };
  A["mp-tog"] = el => { const L = S.mpl, id = el.dataset.k, k = key(L.m, id), h = H[k];
    if (h && !adm() && !L.mios.has(id)) return toast("Ya estaba marcado. Si es un error, lo corrige administración");
    if (h) L.mios.delete(id); else L.mios.add(id); pon(k, h ? null : { ...fila(L.m), clientId: id }); pinta(); };
  A["mp-todos"] = el => { const L = S.mpl, g = porGrupo(suyos(P[L.m])).find(x => x.k === el.dataset.k); if (!g) return; const X = g.L.filter(c => !H[key(L.m, c.id)]), m = L.m;
    X.forEach(c => { L.mios.add(c.id); pon(key(m, c.id), { ...fila(m), clientId: c.id }); }); pinta();
    toastUndo(`${g.n}: ${pl(X.length, "pago marcado", "pagos marcados")}`, () => { X.forEach(c => { if (S.mpl) S.mpl.mios.delete(c.id); pon(key(m, c.id), null); }); if (S.mpl) pinta(); else render(); }); };
  A["mp-suma"] = async el => { const m = S.mpl.m, antes = P[m]; if (!adm() || !antes) return; const X = paraMarcar().filter(c => !(antes.clientes || []).includes(c.id)), libre = ocupa(el, "Añadiendo…");
    try { await guarda("pagos", P, m, { ...antes, clientes: [...(antes.clientes || []), ...X.map(c => c.id)] }); } catch (e) { libre(); return falloG(); }
    if (S.mpl) pinta(); toastUndo(pl(X.length, "persona añadida", "personas añadidas"), async () => { try { await guarda("pagos", P, m, antes); } catch (e) { falloG(); } if (S.mpl) pinta(); else render(); }); };
  document.addEventListener("input", e => { if (e.target.id === "mp-q" && S.mpl) { S.mpl.q = e.target.value; pinta(); } });
  closeModal = (prev => function (...a) { const h = !!S.mpl; S.mpl = null; const r = prev.apply(this, a); if (h) render(); return r; })(closeModal);
  const pendientes = () => new Set(meses().flatMap(p => faltan(p).map(c => c.id))).size;
  function hoja() {
    const m = S.mp, n = paraMarcar().length, o = [actual(), sig(actual())];
    modal(`<div class="mp-h"><h2>¿Marcar a ${pl(n, "cliente", "clientes")} como pendientes de pago?</h2>
      <p>Lo verá el equipo en la ficha de cada uno y en la lista de clientes, hasta que alguien marque que ha pagado. A los clientes no se les envía nada.</p>
      <div class="mp-m" role="group" aria-label="Qué mensualidad">${o.map(x => `<button type="button" data-act="mp-mes" data-v="${x}" aria-pressed="${x === m}"${(P[x] || {}).activa ? " disabled" : ""}>${mayus(mTxA(x))}</button>`).join("")}</div>
      <p>Entran también las personas de Smart Groups. No entran los antiguos, los canjeos ni las fichas de sustitución.</p>
      <div class="row"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="mp-on">Marcar ${mTx(m)}</button></div></div>`);
  }
  A["mp-abre"] = el => { if (!adm()) return; S.mp = el.dataset.v; hoja(); };
  A["mp-mes"] = el => { S.mp = el.dataset.v; hoja(); const b = document.querySelector('.mp-m [aria-pressed="true"]'); if (b) b.focus({ preventScroll: true }); };
  A["mp-on"] = async el => {
    const m = S.mp; if (!adm() || !m) return; const antes = P[m] || null, L = paraMarcar().map(c => c.id), libre = ocupa(el, "Marcando…");
    try { await guarda("pagos", P, m, { mes: m, activa: true, clientes: L, por: yo(), fecha: today() }); } catch (e) { libre(); return falloG(); }
    S.mp = null; closeModal(); render(); toastUndo(`${pl(L.length, "cliente pendiente", "clientes pendientes")} de pago: ${mTx(m)}`, async () => { try { await guarda("pagos", P, m, antes); } catch (e) { falloG(); } render(); });
  };
  A["mp-off"] = async el => {
    const m = el.dataset.v, antes = P[m]; if (!adm() || !antes) return;
    try { await guarda("pagos", P, m, { ...antes, activa: false }); } catch (e) { return falloG(); }
    render(); toastUndo(`Mensualidad de ${mTx(m)} apagada para todos`, async () => { try { await guarda("pagos", P, m, antes); } catch (e) { falloG(); } render(); });
  };
  const parte = el => { const [m, id] = String(el.dataset.id).split("__"); return [m, id]; };
  A["mp-si"] = el => paga(...parte(el), true);
  A["mp-centro"] = () => { S.ce = true; if (S.view !== "hoy") go("hoy"); else render(); const h = document.getElementById("ce-mp"); if (h) scrollTo(0, Math.max(0, h.getBoundingClientRect().top + scrollY - 90)); };

  /* ---------- ficha y lista ---------- */
  function ficha() {
    const m = document.getElementById("main"); if (!m) return; m.querySelectorAll(".mp-card").forEach(x => x.remove());
    const c = S.view === "cliente" && S.draft && S.draft.scope === "client" && S.draft.data, D = c ? debe(c) : [], h = m.querySelector(":scope > .head"); if (!h || !D.length) return;
    h.insertAdjacentHTML("afterend", `<section class="info mp-card" aria-label="Pendiente de pago">${D.map(x => sw(true, "mp-si", `data-id="${esc(key(x, c.id))}"`, `Pendiente de pago · ${mTx(x)}`, "Apágalo solo cuando haya abonado la mensualidad")).join("")}</section>`);
    if (window.DMvisFic) DMvisFic.derecha();
  }
  if (typeof cliRow === "function") cliRow = (prev => function (c, act) { const h = prev(c, act), D = S.view === "clientes" ? debe(c) : []; return D.length ? h.replace(/(<small>)/, `<span class="mp-t">Pendiente de pago · ${D.map(mTx).join(", ")}</span>$1`) : h; })(cliRow);
  render = (prev => function (...a) { const r = prev.apply(this, a); try { ficha(); } catch (e) { console.error("pagos.js", e); } return r; })(render);

  const llega = () => { for (const k in PEND) if (PEND[k]) H[k] = PEND[k]; else delete H[k]; if (S.mpl) return pinta(); if (S.view === "cliente") ficha(); else if (S.view === "clientes" || S.view === "panel" || S.view === "hoy" && !S.ce) scheduleRender(); }; // Centro se repasa solo
  const oye = setInterval(() => { if (!S.db) return; clearInterval(oye);
    S.db.collection("pagos").onSnapshot(s => { for (const k in P) delete P[k]; s.forEach(d => { P[d.id] = d.data(); }); lP = true; llega(); }, () => {});
    S.db.collection("pagados").onSnapshot(s => { for (const k in H) delete H[k]; s.forEach(d => { H[d.id] = d.data(); }); lH = true; llega(); }, () => {});
  }, 300);
  window.DMpagos = { P, H, debe, centro, lineas, pendientes, toca, get listo() { return listo(); }, get hay() { return meses().length > 0; } };
})();
