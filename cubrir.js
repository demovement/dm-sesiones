/* ============================================================
   DE MOVEMENT book · cubrir.js — Sustituciones: pestaña propia, aviso al sustituto y clientes libres
   Dos modelos que ya existían y que aquí se ven juntos:
     A) cliente de la app con `relevo` = {titular, sustituto, …} (vacaciones del titular)
     B) cliente provisional tipo "sustitucion" con `sustitucion` = {titular, desde, hasta, …} (su `entrenador` es quien cubre)
   Campos nuevos en `relevo` / `sustitucion`:
     pendiente  = true: sin sustituto, «lo elige el equipo» (sale en Libres)
     asignado / asignadoPor = cuándo y quién puso al sustituto; visto = cuándo pulsó «Lo tengo 👍🏽»
     diasSust   = cuántas SESIONES hay que cubrir (número; solo en `relevo`, B ya tiene `sesiones`). Solo lo cambia el titular con − / +.
     disp       = [fechas] en las que el cliente PUEDE venir (disponibilidad). Nunca cuenta como sesiones: puede venir 5 días y necesitar 2.
                  Antes estas fechas se guardaban en `dias` sin `q`; `dispDe` las sigue leyendo y al guardar la ficha pasan a `disp`.
     dias       = días ya repartidos [{f: fecha, q: quién lo cubre, por, asignado, visto, s: lo propuso el sustituto}].
                  Quien no tiene día propio lo cubre `sustituto`/`entrenador`. avisosDia = [{tipo, por, f:[fechas]}] para el titular.
     avisoTit   = {tipo:"cogido"|"soltado", por, fecha}: aviso para el titular hasta «Vale»
     citas      = [{f, h: "18:00", q, creado}]: día y hora ya confirmados con el cliente; los apunta quien cubre, cuando quiera
                  (hoja `cb-cita`, S.cbH). Solo valen mientras `q` siga cubriendo ese día. Aviso al titular: avisosDia tipo "cita" (con h).
     soltado    = {por, fecha, f:[días] | []}: quien lo cubría ya no puede (`cb-nopuedo` → `cb-soltar`, o un día con `cb-sd`). Al resto le salta
                  el aviso otra vez (`libreDesde` nuevo), también a quien ya cubre otro día; a quien lo suelta, no.
     ausencias  = [{f, q, mot, nota, creado, d}]: el cliente al final no viene ese día (f = "" → ninguno; desde `d` si ya había venido alguno).
                  Lo marca quien cubre (`cb-nv`, hoja S.cbN); no cuenta en el reparto. Aviso al titular: avisosDia tipo "noviene" (con m).
   - Pestaña «Sustituciones» (vista `relevos`, S.rvw = cub | lib | vac | eq (equipo.js); null = la que toque) con número
     (nuevas para mí + libres).
   - Sin ventanas al abrir (dic. 2026). En Hoy: lo que me asignan sale en una tarjeta .cb-hero bajo las sesiones hasta
     «Lo tengo»; lo libre, lo que ya cubro y las novedades, en «Cuando tengas un momento» (`lineas`, lo pinta
     visual-dash.js).
   - «Me lo quedo»: lee el cliente del servidor antes y después de guardar, por si otro se adelanta.
   Se carga tras comunicados.js y antes de arrastre.js. Quitarlo de index.html deja la página de antes.
   ============================================================ */
(function () {
  if (typeof S === "undefined" || typeof A === "undefined" || typeof viewRelevos !== "function") return;

  const nrm = x => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const same = (a, b) => !!nrm(a) && nrm(a) === nrm(b);
  const yo = () => (window.dmYo ? dmYo() : "") || "";
  const copia = o => JSON.parse(JSON.stringify(o));
  const capi = s => String(s || "").toLowerCase().replace(/(^|[\s-])\S/g, m => m.toUpperCase());
  const pl = (n, uno, mas) => `${n} ${n === 1 ? uno : mas}`;
  const lista = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " y " + L[L.length - 1];
  const OK = "Lo tengo 👍🏽";
  S.rvw = null;

  /* ---------- datos: los dos modelos con la misma forma ---------- */
  const K = c => c && c.relevo ? "relevo" : c && c.tipo === "sustitucion" ? "sustitucion" : "";
  const R = c => c[K(c)] || {};
  const esB = c => K(c) === "sustitucion";
  const todas = () => Object.values(S.clients || {}).filter(c => c && c.activo !== false && K(c));
  const titular = c => R(c).titular || (esB(c) ? "" : c.entrenador) || "";
  const sust = c => (esB(c) ? c.entrenador : R(c).sustituto) || "";
  const libre = c => !sust(c) && !!R(c).pendiente && resto(c) !== 0;
  /* días sueltos: cada día puede tener su entrenador */
  const MAXD = 60, aDias = v => { const n = parseInt(v, 10); return n > 0 ? Math.min(MAXD, n) : 0; };
  const dsDe = r => (r.dias || []).filter(d => d && d.f).sort((a, b) => a.f.localeCompare(b.f));
  const dispDe = r => [...new Set([...(r.disp || []), ...dsDe(r).filter(d => !d.s).map(d => d.f)])].sort();
  const disp = c => dispDe(R(c)); // días que puede venir (no son sesiones por cubrir)
  const ds = c => dsDe(R(c)), puestos = c => ds(c).filter(d => d.q), misDias = c => ds(c).filter(d => same(d.q, yo()));
  // sesiones que hay que cubrir; 0 = no se sabe (con disponibilidad y sin número, sigue sin saberse aunque ya haya días repartidos)
  const nDias = c => { const n = aDias(esB(c) ? R(c).sesiones : R(c).diasSust), p = puestos(c).length; return n ? Math.max(n, p) : (R(c).disp || []).length ? 0 : p; };
  const resto = c => nDias(c) ? nDias(c) - puestos(c).length : null; // null = no se sabe
  const txDias = c => nDias(c) ? pl(nDias(c), "sesión", "sesiones") : "";
  const txResto = c => { const n = resto(c); return !n ? "" : puestos(c).length ? `${n === 1 ? "Queda" : "Quedan"} ${n} de ${txDias(c)} por cubrir` : `${txDias(c)} por cubrir`; };
  const quienDia = (c, f) => (ds(c).find(d => d.f === f) || {}).q || sust(c);
  const todoYo = c => same(sust(c), yo()); // el cliente entero (o lo que no tenga otro)
  const dTx = f => String(fmtLong(f)).replace(",", ""), dsTx = L => lista(L.map(f => dTx(f.f || f)));
  // días que puede venir, juntando los seguidos (el fin de semana no corta): «lun 28 dic a vie 1 ene»
  const sigLab = f => { let d = addDays(f, 1); while (!esLab(d)) d = addDays(d, 1); return d; };
  const dispTx = F => { const G = []; F.forEach(f => { const g = G[G.length - 1]; if (g && sigLab(g[g.length - 1]) === f) g.push(f); else G.push([f]); }); return lista(G.flatMap(g => g.length > 2 ? [`${dTx(g[0])} a ${dTx(g[g.length - 1])}`] : g.map(dTx))); };
  const puedeTx = c => [dispTx(disp(c)), R(c).disponibilidad].filter(Boolean).join(" · ");
  /* día y hora confirmados con el cliente */
  const citas = c => (R(c).citas || []).filter(x => x && x.f && (same(x.q, sust(c)) || puestos(c).some(d => d.f === x.f && same(d.q, x.q)))).sort((a, b) => (a.f + a.h).localeCompare(b.f + b.h));
  const misCitas = c => citas(c).filter(x => same(x.q, yo())), citaDe = (c, f, q) => citas(c).find(x => x.f === f && same(x.q, q));
  const citaTx = x => `${x.f === today() ? "hoy" : dTx(x.f)}${x.h ? ` a las ${x.h}` : ""}`;
  /* no viene: devuelve la ausencia de ese día (o de toda la sustitución) si la hay */
  const MOT = [["salud", "Enfermedad o lesión"], ["viaje", "Viaje o vacaciones"], ["horario", "No le va bien el horario"], ["espera", "Prefiere esperar a su entrenador"], ["nocontesta", "No contesta"], ["otro", "Otro"]];
  const motTx = a => { const m = (MOT.find(x => x[0] === a.mot) || [, ""])[1]; return a.mot === "otro" ? a.nota || "Otro" : [m, a.nota].filter(Boolean).join(": "); };
  const faltaR = (r, f, q) => (r.ausencias || []).find(a => a && same(a.q, q) && (a.f ? a.f === f : f >= (a.d || "")));
  const falta = (c, f, q) => faltaR(R(c), f, q), todoFalta = (c, q) => (R(c).ausencias || []).find(a => a && !a.f && same(a.q, q));
  const misAus = c => (R(c).ausencias || []).filter(a => a && a.f && same(a.q, yo()) && (todoYo(c) || misDias(c).some(d => d.f === a.f)));
  const misN = c => nDias(c) - puestos(c).filter(d => !same(d.q, yo())).length; // días que me tocan de un cliente entero (si se sabe el número)
  const nadaMio = c => todoYo(c) ? todoFalta(c, yo()) || (nDias(c) && misAus(c).length >= misN(c) ? misAus(c)[0] : null) : misDias(c).length && misDias(c).every(d => falta(c, d.f, yo())) ? falta(c, misDias(c)[0].f, yo()) : null; // no viene ninguno de mis días
  // cuántos días míos siguen sin día y hora (sin número de días: 1 si no hay ninguno)
  const sinCita = c => { const t = today(); if (!todoYo(c)) return misDias(c).filter(d => d.f >= t && !citaDe(c, d.f, yo()) && !falta(c, d.f, yo())).length;
    if (nadaMio(c)) return 0; const n = nDias(c) ? misN(c) : 1; return Math.max(0, n - new Set([...misCitas(c), ...misAus(c)].map(x => x.f)).size); };
  const esLab = f => { const w = new Date(f + "T12:00:00").getDay(); return w > 0 && w < 6; };
  function rangoLab(c, desdeHoy) { // L–V entre sus fechas; sin fechas, las 3 próximas semanas
    const F = fechas(c), t = today(); let d = F.d || t; if (desdeHoy && d < t) d = t; const h = F.h || addDays(d, 20), o = [];
    for (let i = 0; d <= h && i < 62; i++, d = addDays(d, 1)) if (esLab(d)) o.push(d); return o;
  }
  // días que se ofrecen al elegir: los que puede venir; si el titular no los ha marcado, todos los laborables
  const posibles = c => { const D = disp(c); return D.length ? D.filter(f => f >= today()) : rangoLab(c, true); };
  function fechas(c) {
    const r = R(c); if (esB(c)) return { d: r.desde || "", h: r.hasta || r.desde || "" };
    const q = conf(), v = (q.vacacionesPor || {})[nrm(titular(c))] || (same(titular(c), "David") ? q.vacaciones || {} : {});
    return { d: r.desde || v.desde || "", h: r.hasta || v.hasta || "" };
  }
  const acabada = c => { const { h } = fechas(c); return !!h && h < today(); };
  const dias = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  function cuando(c) {
    const { d, h } = fechas(c); if (!d) return { k: "sin", t: "Sin fechas" }; const t = today();
    if (h && h < t) return { k: "fin", t: "Terminada" };
    if (d > t) { const n = dias(t, d); return { k: "prox", t: n === 1 ? "Empieza mañana" : `Empieza en ${n} días` }; }
    if (!h) return { k: "ya", t: "En curso" };
    const q = dias(t, h); return { k: "ya", t: q ? `En curso · ${q === 1 ? "queda 1 día" : `quedan ${q} días`}` : "Último día" };
  }
  const rango = c => { const { d, h } = fechas(c); return d && h && h !== d ? `${fmt(d)} → ${fmt(h)}` : d ? fmt(d) : "sin fechas"; };
  const orden = (a, b) => (fechas(a).d || "9999").localeCompare(fechas(b).d || "9999") || (a.nombre || "").localeCompare(b.nombre || "");
  const acabadaYo = c => acabada(c) || !!nadaMio(c) || (!todoYo(c) && misDias(c).every(d => d.f < today() || falta(c, d.f, yo())));
  const rangoYo = c => { if (todoYo(c)) return rango(c); const L = misDias(c).filter(d => !falta(c, d.f, yo())); return dsTx(L.length ? L : misDias(c)); };
  const cuandoYo = c => { if (todoYo(c)) return cuando(c); const t = today(), L = misDias(c).filter(d => d.f >= t && !falta(c, d.f, yo())); if (!L.length) return { k: "fin", t: "Terminada" }; const n = dias(t, L[0].f); return { k: n ? "prox" : "ya", t: n ? (n === 1 ? "Mañana" : `En ${n} días`) : "Hoy", n }; };
  const mias = () => todas().filter(c => (todoYo(c) || misDias(c).length) && !same(titular(c), yo())).sort(orden);
  const libres = () => todas().filter(c => libre(c) && !acabada(c)).sort(orden);
  const solto = c => { const x = libre(c) && R(c).soltado; return x && x.por ? x : null; };
  const libresParaMi = () => libres().filter(c => !same(titular(c), yo()) && (solto(c) ? !same(solto(c).por, yo()) : !misDias(c).length)); // si ya cubro algún día suyo no se insiste con el resto, salvo que otro lo haya soltado
  const soltoTx = c => { const x = solto(c); return x && !same(x.por, yo()) ? `${capi(x.por)} ya no puede${x.f && x.f.length ? ` el ${dsTx(x.f)}` : ""}` : ""; };
  // «nueva»: me la ha puesto otra persona y aún no he pulsado «Lo tengo»
  const nueva = c => { const r = R(c); if (acabadaYo(c)) return false; return (todoYo(c) && !r.visto && !same(r.asignadoPor, yo()) && (!esB(c) || !!r.asignado)) || misDias(c).some(d => !d.visto && !same(d.por, yo()) && d.f >= today()); };
  const nuevas = () => mias().filter(nueva);
  const avisosTit = () => todas().filter(c => same(titular(c), yo()) && avisosDe(c).length);
  const avisosDe = c => [...(R(c).avisoTit ? [R(c).avisoTit] : []), ...(R(c).avisosDia || [])].filter(a => a && !same(a.por, yo()));
  const avisoTx = (c, a) => { const n = esc(capi(c.nombre)), q = `<b style="display:inline;font-size:15px">${esc(a.por)}</b>`, f = a.f && a.f.length ? esc(dsTx(a.f)) : "";
    return a.tipo === "noviene" ? `${n} no viene${f ? ` el ${f}` : " a la sustitución"} (${esc(a.m)}). Lo apunta ${q}` : a.tipo === "cita" ? `${q} entrena a ${n} el ${f}${a.h ? ` a las ${esc(a.h)}` : ""}` : a.tipo === "cogido" ? (f ? `${q} cubre a ${n} el ${f}` : `${q} se queda con ${n}`) : a.tipo === "parcial" ? `${q} solo puede cubrir a ${n} el ${f}` : `${q} no puede cubrir a ${n}${f ? ` el ${f}` : ""}${libre(c) ? ": vuelve a estar libre" : ""}`; };
  const etAlerta = { rojo: ["Alerta alta", "r"], amarillo: ["Alerta media", "a"], verde: ["Sin alertas", "v"] };

  async function poner(id, fn) { const c = copia(S.clients[id]); fn(c, R(c)); await saveClientObj(c); return c; }
  async function delServidor(id) {
    try { const { data, error } = await DM.sb.from("docs").select("data").eq("collection", "clients").eq("id", id).maybeSingle(); return error || !data ? null : data.data; } catch (e) { return null; }
  }
  const ponSust = (c, quien) => { if (esB(c)) c.entrenador = quien; else R(c).sustituto = quien; };

  /* ---------- estilos ---------- */
  const st = document.createElement("style"); st.id = "cb-css";
  st.textContent = `
  :root{--cb:#0B6697;--cb-s:#E3F2FA;--cb-t:#0A567F}
  :root[data-theme="dark"]{--cb-s:#12303F;--cb-t:#8FD3F5}
  @media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--cb-s:#12303F;--cb-t:#8FD3F5}}
  /* aviso grande */
  body:has(#modal > *) .fabnext{display:none!important} /* «Registrar» flotante tapaba las ventanas */
  .cb-hero .btn,.cb-card .btn{justify-content:center;text-align:center;gap:6px}
  /* tarjeta en Hoy */
  .cb-hero{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:12px 0;padding:14px 16px;border-radius:16px;background:var(--cb);color:#fff}
  .cb-hero .e{font-size:30px;line-height:1;flex:none}
  .cb-hero .t{flex:1;min-width:190px}
  .cb-hero .t small{display:block;font-size:13px;font-weight:700;color:#fff}
  .cb-hero .t b{display:block;font-size:17px;line-height:1.3;overflow-wrap:anywhere;color:#fff}
  .cb-hero .t span{display:block;font-size:14px;margin-top:2px;color:#fff}
  .cb-hero .bt{display:flex;gap:8px;flex-wrap:wrap}
  html body .cb-hero .btn{min-height:44px;background:#fff!important;color:#0A567F!important;border:1.5px solid #fff!important}
  html body .cb-hero .btn.l{background:transparent!important;color:#fff!important}
  .cb-hero.lib{background:var(--cb-s);color:var(--ink);border:1px solid color-mix(in srgb,var(--cb) 35%,var(--line))}
  .cb-hero.lib .t b,.cb-hero.lib .t span{color:var(--ink)}
  .cb-hero.lib .t small{color:var(--cb-t)}
  html body .cb-hero.lib .btn{background:var(--cb)!important;color:#fff!important;border-color:var(--cb)!important}
  @media (max-width:560px){.cb-hero{padding:12px 14px}.cb-hero .bt{width:100%}.cb-hero .bt .btn{flex:1}}
  /* pestaña */
  .cb-tabs{display:grid;grid-template-columns:repeat(4,1fr);margin:0 0 20px;border-bottom:1px solid var(--line)}
  .cb-tab{font:inherit;color:var(--muted);background:none;border:0;border-bottom:3px solid transparent;margin-bottom:-1px;padding:8px 4px;min-height:60px;min-width:0;cursor:pointer;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px}
  .cb-tab b{font-size:15px;line-height:1.2;font-weight:600}
  .cb-tab .n{font-size:20px;font-weight:700;line-height:24px;height:24px;color:var(--ink)}
  .cb-tab[aria-pressed="true"]{border-bottom-color:var(--cb);color:var(--cb-t)}
  .cb-tab[aria-pressed="true"] .n{color:var(--cb-t)}
  .cb-in{margin:0 0 12px;font-size:15px;line-height:1.45;color:var(--muted)}
  .cb-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,400px),1fr));gap:12px;margin:0 0 16px;align-items:start}
  /* TARJETA: solo tres tamaños de texto, 40 (cliente; 28 en el móvil) · 22 (cuándo puede venir) · 16 (todo lo demás).
     Van en variables para que la escala general de estilo.js (13/15/17/20) no los cambie. */
  :root{--cb-f1:40px;--cb-f2:22px;--cb-f3:16px}
  @media (max-width:760px){:root{--cb-f1:28px}} /* en el móvil, el nombre más pequeño: caben más tarjetas */
  .cb-card{border:1px solid var(--line);border-radius:16px;background:var(--surface);padding:16px;min-width:0;line-height:1.4}
  html body #main .cb-card,html body #main .cb-card *{font-size:var(--cb-f3)}
  .cb-card.new{border:2px solid var(--cb)}
  html body #main .cb-card .cb-1{font-size:var(--cb-f1);line-height:1.05;font-weight:700;letter-spacing:-.02em;margin:0 0 12px;overflow-wrap:anywhere;color:var(--ink)}
  .cb-pv{border-radius:12px;background:var(--cb-s);padding:12px 14px;margin:0 0 12px;overflow-wrap:anywhere;color:var(--ink)}
  .cb-pv i{font-style:normal;font-weight:700;display:flex;align-items:center;gap:6px;color:var(--cb-t)}
  html body #main .cb-card .cb-2{font-size:var(--cb-f2);line-height:1.25;font-weight:700;display:block;margin-top:2px}
  .cb-pv span{display:block;margin-top:2px}
  .cb-pv.no{background:var(--surface-2)}.cb-pv.no i{color:var(--muted)}
  .cb-tx{margin:0;color:var(--ink);overflow-wrap:anywhere}.cb-tx + .cb-tx{margin-top:4px}
  .cb-tx.m{color:var(--muted)}
  .cb-pa{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px}
  .cb-pa li{display:grid;grid-template-columns:22px 1fr;gap:8px;align-items:start}
  .cb-pa li::before{content:"";width:16px;height:16px;margin-top:2px;border:2px solid var(--warn);border-radius:50%;box-sizing:border-box}
  .cb-pa li.ok::before{content:"✓";border:0;color:var(--ok);font-weight:800;line-height:18px;margin-top:1px}
  .cb-pa li.no::before{content:"–";border:0;color:var(--muted);font-weight:800;line-height:18px;margin-top:1px}
  .cb-pa li:not(.ok):not(.no){font-weight:600}
  .cb-ver{margin:8px 0 -8px;border-top:1px solid var(--line)}
  .cb-ver summary,.cb-gr > summary{cursor:pointer;list-style:none;min-height:44px;display:flex;align-items:center;gap:8px}
  .cb-ver summary::-webkit-details-marker,.cb-gr > summary::-webkit-details-marker{display:none}
  .cb-ver summary{font-weight:600;color:var(--cb-t)}
  .cb-ver summary::after,.cb-gr > summary::after{content:"";width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);margin:-4px 4px 0 auto;flex:none}
  .cb-ver[open] summary::after,.cb-gr[open] > summary::after{transform:rotate(-135deg);margin-top:4px}
  .cb-ver > div{padding:0 0 12px}
  /* grupos: de quién son y cuándo se va */
  .cb-gr{margin:0 0 12px}
  .cb-gr > summary{padding:8px 0;flex-wrap:nowrap}
  .cb-gr > summary > span{min-width:0;font-size:var(--cb-f3);line-height:1.35;color:var(--muted)}
  .cb-gr > summary b,.cb-gh{display:block;font-size:var(--cb-f2);line-height:1.25;font-weight:700;color:var(--ink);overflow-wrap:anywhere}
  .cb-gh{margin:8px 0 12px}
  .cb-gr > .cb-list{margin:4px 0 8px}
  .cb-dt{margin:10px 0 0;padding:0;list-style:none;display:grid;gap:6px;line-height:1.4}
  .cb-dt li{overflow-wrap:anywhere}
  .cb-dt i{font-style:normal;display:block;color:var(--muted)}
  .cb-al{margin:10px 0 0;border-radius:10px;padding:8px 10px;font-size:15px;line-height:1.4;font-weight:600;overflow-wrap:anywhere;color:var(--ink);background:var(--surface-2)}
  .cb-al.r{background:color-mix(in srgb,var(--bad) 13%,var(--surface))}
  .cb-al.a{background:color-mix(in srgb,var(--warn) 16%,var(--surface))}
  .cb-ss{margin:12px 0 0;border-top:1px solid var(--line)}
  .cb-s{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--line);flex-wrap:wrap}
  .cb-s > span{flex:1;min-width:110px;font-size:15px;font-weight:600}
  .cb-s > span small{display:block;font-size:13px;font-weight:400;color:var(--muted);overflow-wrap:anywhere}
  .cb-no{font-size:14px;color:var(--muted);margin:12px 0 0}
  .cb-bt{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
  .cb-bt .btn{flex:1 1 auto;min-height:44px}
  .cb-s .btn{min-height:40px}
  .cb-lk{border:0;background:none;color:var(--muted);font:inherit;font-size:14px;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:8px 0;min-height:40px;margin-top:4px}
  .cb-vac{border:1px dashed var(--line);border-radius:14px;padding:18px 16px;margin:0 0 16px;font-size:15px;line-height:1.45;color:var(--muted)}
  .cb-vac b{display:block;color:var(--ink);font-size:17px;margin-bottom:2px}
  .cb-h{font-size:17px;margin:20px 0 10px}
  .cb-mas{margin:0 0 16px}
  .cb-mas summary{cursor:pointer;font-size:15px;font-weight:600;min-height:44px;display:flex;align-items:center;gap:6px}
  .cb-r{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line);flex-wrap:wrap}
  .cb-r > span{flex:1;min-width:150px;font-size:15px;overflow-wrap:anywhere}
  .cb-r > span small{display:block;font-size:13px;color:var(--muted)}
  .rvst.cb-lib{background:var(--cb-s);color:var(--cb-t)}
  html body #rv-sub .rvch.cb-eq{border-style:dashed;border-color:var(--cb)}
  html body #rv-sub .rvch.cb-eq[aria-pressed="true"]{background:var(--cb);color:#fff;border-style:solid}
  .cb-dias{display:inline-flex;align-items:center;align-self:flex-start;border:1.5px solid var(--line);border-radius:12px;overflow:hidden;background:var(--surface)}
  .cb-dias:focus-within{border-color:var(--cb)}
  .cb-dias button{border:0;background:var(--surface-2);width:48px;height:44px;font-size:20px;font-weight:800;color:var(--ink);cursor:pointer}
  html body .rvsec .cb-dias input{width:64px;height:44px;min-height:44px;border:0;border-radius:0;padding:0;margin:0;text-align:center;font-size:17px;font-weight:700;background:transparent;color:var(--ink);outline:0;box-shadow:none}
  .cb-ds{list-style:none;margin:12px 0 0;padding:0;border-top:1px solid var(--line)}
  .cb-ds li{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 0;border-bottom:1px solid var(--line);min-height:44px;box-sizing:border-box}
  .cb-ds li > span{flex:1;min-width:120px;font-size:15px;font-weight:600}
  .cb-ds li > span small{display:block;font-size:13px;font-weight:400;color:var(--muted)}
  .cb-ds li .btn{min-height:44px;justify-content:center}
  .cb-ds li select{flex:0 1 190px;min-width:0;min-height:44px;font:inherit;font-size:15px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);padding:0 8px}
  .cb-ct{margin:12px 0 0}
  .cb-ct > b{display:block;font-size:15px}
  .cb-ct .cb-ds{margin-top:6px}
  .cb-ct > .btn{margin-top:8px;min-height:44px}
  .cb-mo{display:flex;flex-wrap:wrap;gap:8px}
  .cb-mo button{font:inherit;font-size:15px;font-weight:600;min-height:44px;padding:6px 14px;border:1.5px solid var(--line);border-radius:999px;background:var(--surface);color:var(--ink);cursor:pointer}
  .cb-mo button[aria-pressed="true"]{background:var(--cb);border-color:var(--cb);color:#fff}
  .cb-hoja h3{font-size:15px;margin:16px 0 8px}
  .cb-hoja h2 + h3{margin-top:4px}
  .cb-ck{display:flex;gap:10px;align-items:flex-start;margin:14px 0 0;font-size:15px;line-height:1.4;color:var(--ink)}
  .cb-ck[hidden]{display:none}
  .cb-ck input{width:22px;height:22px;flex:none;margin:0;accent-color:var(--cb)}
  .cb-ds li.x > span b{font-weight:600;text-decoration:line-through;color:var(--muted)}
  .cb-hh{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:14px 0 0}
  .cb-hh label{display:block;font-size:14px;font-weight:600;color:var(--ink);margin:0}
  .cb-hh input{display:block;width:100%;box-sizing:border-box;min-height:46px;margin-top:4px;font:inherit;font-size:17px;padding:0 10px;border:1.5px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink)}
  .cb-dg{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin:4px 0}
  .cb-dg button{font:inherit;font-size:15px;font-weight:600;min-height:44px;padding:4px 6px;border:1.5px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);cursor:pointer}
  .cb-dg button[aria-pressed="true"]{background:var(--cb);border-color:var(--cb);color:#fff}
  .cb-lks{display:flex;flex-wrap:wrap;gap:0 18px}
  .cb-cu{margin:0;font-size:15px;font-weight:600;color:var(--ink)}.cb-cu:empty{display:none}.cb-cu.av{color:var(--warn-ink,#8A5200)}
  :root[data-theme="dark"] .cb-cu.av{color:#F2B95E}
  @media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .cb-cu.av{color:#F2B95E}}
  .cb-rep summary{min-height:44px;display:flex;align-items:center;font-size:15px;color:var(--muted);cursor:pointer}.cb-rep summary::before{content:"›";margin-right:8px;font-size:18px}.cb-rep[open] summary::before{transform:rotate(90deg)}.cb-rep .cb-ds{margin-top:0}
  .cb-ay{margin:6px 0 0;font-size:14px;color:var(--muted)}
  #tabs button[data-v="relevos"]{position:relative}
  #tabs button[data-v="relevos"] .cb-badge{position:absolute;top:-5px;right:-4px;min-width:17px;height:17px;padding:0 5px;border-radius:9px;background:var(--cb);color:#fff;font-size:11px;font-weight:800;display:grid;place-items:center;line-height:1;box-sizing:border-box}
  /* pantallas medianas: todas las pestañas con su nombre; por debajo de 1100 px, sin icono para que quepan */
  @media (min-width:761px) and (max-width:1279px){
    #tabs.tabs button{padding:8px 11px;gap:6px}
    .dmx-teambtn .dmx-tl{display:none}.dmx-teambtn{width:38px;padding:0;justify-content:center}
  }
  @media (min-width:761px) and (max-width:1099px){#tabs.tabs button > .bki{display:none}}
  @media (min-width:761px) and (max-width:1000px){.top .save,.top .brand > span{display:none}html body .top .top-in{gap:8px}html body .top .top-in > *{margin-left:0;margin-right:0}html body #tabs.tabs button{padding:8px 9px}html body .top .mnu{margin-left:0}}
  @media (max-width:1024px),(pointer:coarse){.cb-s .btn,.cb-lk{min-height:44px}}
  @media (max-width:760px){#tabs button[data-v="relevos"] .cb-badge{top:0;right:calc(50% - 27px)}html body #tabs.tabs button{flex:1 1 auto}.cb-tab{padding:8px 10px}}
  @media (max-width:360px){.cb-tab b{font-size:13px}.cb-tabs{gap:6px}.cb-tab{padding:8px}}
  `;
  document.head.appendChild(st);

  /* ---------- tarjetas ---------- */
  const alertaHtml = r => { const a = etAlerta[r.alerta]; if (!a && !r.alertaTxt) return ""; if (a && a[1] === "v" && !r.alertaTxt) return ""; return `<p class="cb-al ${a ? a[1] : ""}">${a && a[1] !== "v" ? `${a[0]}${r.alertaTxt ? ": " : ""}` : ""}${esc(r.alertaTxt || "")}</p>`; };
  const tipoTxt = c => [c.perfil, faseName(c.fase)].filter(x => x && x !== "—").join(" · ");
  const dato = (t, v) => String(v || "").trim() ? `<li><i>${t}</i>${esc(v)}</li>` : "";
  const nombreH = c => `<h3 class="cb-1">${esc(c.nombre)}</h3>`;
  // «Puede venir», resaltado: los días a 22 px y el horario debajo; si solo hay horario, sube al hueco grande
  function puedeHtml(c) {
    const d = dispTx(disp(c)), h = String(R(c).disponibilidad || "").trim(), ic = window.DMicon ? DMicon("calendar", 18) : "";
    return `<div class="cb-pv${d || h ? "" : " no"}"><i>${ic}Puede venir</i><b class="cb-2">${esc(d || h || "Sin indicar")}</b>${d && h ? `<span>${esc(h)}</span>` : d || h ? "" : `<span>Pregúntaselo a ${esc(titular(c) || "su entrenador")}.</span>`}</div>`;
  }
  const noHacer = c => String(R(c).noHacer || "").trim() ? `<p class="cb-tx" style="margin-top:8px"><b>No hacer:</b> ${esc(R(c).noHacer)}</p>` : ""; // seguridad: siempre a la vista
  const informe = c => { const r = R(c); return dato("Tipo y fase", tipoTxt(c)) + (esB(c)
    ? dato("Informe del titular", r.informe && r.informe.length > 180 ? r.informe.slice(0, 180) + "…" : r.informe)
    : dato("Objetivo", r.objetivo)); };
  const masHtml = (c, t, h) => `<details class="cb-ver" data-cbg="m-${esc(c.id)}"${S.cbG[`m-${c.id}`] ? " open" : ""}><summary>${t}</summary><div>${h}</div></details>`;
  // grupo plegable; se recuerda mientras la app está abierta (S.cbG, no se guarda)
  const grupo = (k, abierto, t, sub, h) => `<details class="cb-gr" data-cbg="${esc(k)}"${(k in S.cbG ? S.cbG[k] : abierto) ? " open" : ""}><summary><span><b>${esc(t)}</b>${esc(sub)}</span></summary>${h}</details>`;
  S.cbG = {};
  document.addEventListener("toggle", ev => { const d = ev.target; if (d && d.dataset && d.dataset.cbg && d.isConnected) S.cbG[d.dataset.cbg] = d.open; }, true);

  // si cubro al cliente entero: lista de días y horas ya confirmados y botón para apuntar otro
  const filaNo = (c, f, a) => `<li class="x"><span><b>${esc(dTx(f))}</b><small>No viene · ${esc(motTx(a))}</small></span><button type="button" class="btn sm" data-act="cb-nvx" data-id="${esc(c.id)}" data-f="${esc(f)}" aria-label="Al final sí viene el ${esc(dTx(f))}">Al final sí</button></li>`;
  function citasHtml(c) {
    const L = [...misCitas(c), ...misAus(c).filter(a => !citaDe(c, a.f, yo()))].sort((a, b) => a.f.localeCompare(b.f)), n = sinCita(c);
    return `<div class="cb-ct"><b>Día y hora con el cliente</b>${L.length ? `<ul class="cb-ds" aria-label="Días y horas confirmados">${L.map(x => falta(c, x.f, yo()) ? filaNo(c, x.f, falta(c, x.f, yo())) : `<li><span>${esc(dTx(x.f))} · ${esc(x.h)}<small>Confirmado con el cliente</small></span><button type="button" class="btn sm" data-act="cb-cita" data-id="${esc(c.id)}" data-f="${esc(x.f)}" aria-label="Cambiar el ${esc(dTx(x.f))}">Cambiar</button><button type="button" class="btn sm" data-act="cb-nv" data-id="${esc(c.id)}" data-f="${esc(x.f)}" aria-label="${esc(capi(c.nombre))} no viene el ${esc(dTx(x.f))}">No viene</button></li>`).join("")}</ul>` : ""}
      ${n ? `<p class="cb-ay">${L.length ? `${n === 1 ? "Falta" : "Faltan"} ${pl(n, "sesión", "sesiones")} por apuntar.` : "Apúntalo cuando lo confirmes con el cliente. No hace falta que sea ahora."}</p>` : ""}
      <button type="button" class="btn sm" data-act="cb-cita" data-id="${esc(c.id)}">+ ${L.length ? "Apuntar otro día" : "Apuntar día y hora"}</button></div>`;
  }
  function tarjetaMia(c) {
    const q = cuandoYo(c), n = nueva(c), todo = todoYo(c), D = misDias(c), otros = puestos(c).filter(d => !same(d.q, yo())); const T = today();
    const P = sessionsOf(c.id).filter(s => s.estado === "plan" && s.fecha >= addDays(T, -7) && (same(quienDia(c, s.fecha), yo()) || (!quienDia(c, s.fecha) && same(s.creadaPor, yo())))).sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(0, 3);
    const ses = P.map(s => `<div class="cb-s"><span>${esc(s.fecha === T ? "Hoy" : fmtLong(s.fecha))}<small>${esc(s.plantilla || (s.fecha < T ? "Sin registrar" : "Preparada"))}</small></span>
      <button type="button" class="btn sm" data-act="open-session" data-id="${esc(s.id)}" data-mode="disenar" aria-label="Diseñar la sesión del ${esc(fmt(s.fecha))} de ${esc(capi(c.nombre))}">Diseñar</button>
      <button type="button" class="btn sm primary" data-act="open-session" data-id="${esc(s.id)}" data-mode="registrar" aria-label="Registrar la sesión del ${esc(fmt(s.fecha))} de ${esc(capi(c.nombre))}">Registrar</button></div>`).join("");
    // un solo botón principal: lo siguiente que toca con este cliente
    const f = sinCita(c), toca = P.find(s => s.fecha <= T), sig = P[0], id = esc(c.id), Dh = D.find(d => d.f >= T && !citaDe(c, d.f, yo()) && !falta(c, d.f, yo()));
    const abre = (s, m, t) => `<button type="button" class="btn primary" data-act="open-session" data-id="${esc(s.id)}" data-mode="${m}">${t}</button>`, cu = s => s.fecha === T ? "de hoy" : `del ${esc(dTx(s.fecha))}`;
    const nue = p => `<button type="button" class="btn${p ? " primary" : ""}" data-act="cb-nueva" data-id="${id}">${sig ? "Diseñar otra" : "Diseñar sesión"}</button>`;
    const pri = n ? `<button type="button" class="btn primary" data-act="cb-visto" data-id="${id}">${OK}</button>` : toca ? abre(toca, "registrar", `Registrar la ${cu(toca)}`) : f ? `<button type="button" class="btn primary" data-act="cb-cita" data-id="${id}"${!todo && Dh ? ` data-f="${esc(Dh.f)}"` : ""}>${todo ? "Apuntar día y hora" : "Poner la hora"}</button>` : sig ? abre(sig, "disenar", `Ver la sesión ${cu(sig)}`) : nue(true);
    const V = todo ? [...misCitas(c), ...misAus(c)].reduce((o, x) => o.some(y => y.f === x.f) ? o : [...o, x], []).sort((a, b) => a.f.localeCompare(b.f)) : D;
    const pasos = V.map(d => { const a = falta(c, d.f, yo()), x = citaDe(c, d.f, yo()); return a ? `<li class="no">${esc(dTx(d.f))}: no viene (${esc(motTx(a))})</li>` : x ? `<li class="ok">${esc(dTx(d.f))} a las ${esc(x.h)}</li>` : `<li>${esc(dTx(d.f))}: falta la hora</li>`; }).join("")
      + (todo && f ? `<li>${f === 1 ? "Falta" : "Faltan"} ${pl(f, "día y hora", "días y horas")} por apuntar</li>` : "") + (P.length ? `<li class="ok">${P.length === 1 ? `Sesión ${cu(sig)} preparada` : `${P.length} sesiones preparadas`}</li>` : `<li>Falta preparar la sesión</li>`);
    const dias = todo ? citasHtml(c) : `<ul class="cb-ds" aria-label="Tus días">${D.map(d => { const x = citaDe(c, d.f, yo()), a = falta(c, d.f, yo()); return a ? filaNo(c, d.f, a) : `<li><span>${esc(dTx(d.f))}${x ? ` · ${esc(x.h)}` : ""}<small>${x ? "Confirmado con el cliente" : "Falta la hora"}</small></span><button type="button" class="btn sm" data-act="cb-cita" data-id="${id}" data-f="${esc(d.f)}" aria-label="${x ? "Cambiar" : "Poner"} la hora del ${esc(dTx(d.f))}">${x ? "Cambiar" : "Poner hora"}</button><button type="button" class="btn sm" data-act="cb-nv" data-id="${id}" data-f="${esc(d.f)}" aria-label="${esc(capi(c.nombre))} no viene el ${esc(dTx(d.f))}">No viene</button>${d.f >= T ? `<button type="button" class="btn sm" data-act="cb-sd" data-id="${id}" data-f="${esc(d.f)}" aria-label="No puedo cubrir el ${esc(dTx(d.f))}">No puedo</button>` : ""}</li>`; }).join("")}</ul>`;
    return `<article class="cb-card${n ? " new" : ""}">${nombreH(c)}${puedeHtml(c)}
      <p class="cb-tx">Cliente de ${esc(titular(c) || "—")} · ${esc(n ? "nueva para ti" : q.t.toLowerCase())}</p><p class="cb-tx m">${esc([rangoYo(c), todo ? txDias(c) : `cubres ${D.length} de ${txDias(c)}`].filter(Boolean).join(" · "))}</p>
      ${alertaHtml(R(c))}${noHacer(c)}<ul class="cb-pa" aria-label="Cómo va">${pasos}</ul>
      <div class="cb-bt">${pri}<button type="button" class="btn" data-act="open-client" data-id="${id}">Ver ficha</button></div>
      ${todo || D.some(d => d.f >= T) ? `<div class="cb-bt" style="margin-top:8px"><button type="button" class="btn" data-act="cb-nv" data-id="${id}" aria-label="${esc(capi(c.nombre))} no viene">No viene</button><button type="button" class="btn" data-act="cb-nopuedo" data-id="${id}" aria-label="Ya no puedo cubrir a ${esc(capi(c.nombre))}">Ya no puedo</button></div>` : ""}
      ${masHtml(c, "Cambiar algo o ver más", `${dias}${ses ? `<div class="cb-ss">${ses}</div>` : ""}<ul class="cb-dt">${informe(c)}</ul>
        ${otros.length ? `<p class="cb-tx m" style="margin-top:10px">También lo cubren: ${esc(otros.map(d => { const x = citaDe(c, d.f, d.q); return `${capi(d.q)}, ${dTx(d.f)}${falta(c, d.f, d.q) ? " (no viene)" : x ? ` a las ${x.h}` : ""}`; }).join(" · "))}</p>` : ""}
        <div class="cb-bt">${/cb-nueva/.test(pri) ? "" : nue(false)}${esB(c) ? "" : `<button type="button" class="btn" data-act="rv-open" data-id="${id}">Informe</button>`}</div>
        ${!todo && libre(c) ? `<button type="button" class="cb-lk" data-act="cb-ir" data-v="lib">${esc(txResto(c) || "Faltan días por cubrir")}: ver en Libres</button>` : ""}`)}</article>`;
  }
  function tarjetaLibre(c) {
    const r = R(c), mio = same(titular(c), yo()), P = puestos(c), n = resto(c), T = today(), Q = f => (P.find(d => d.f === f) || {}).q;
    const F = disp(c).filter(f => !Q(f) && f >= T), justos = n && F.length && F.length <= n; // si hacen falta todos sus días, se pueden coger uno a uno aquí; si no, se eligen en «Solo algunas»
    const filas = [...P.map(d => d.f), ...(justos ? F : [])].sort().map(f => ({ f, q: Q(f) })).map(d => `<li><span>${esc(dTx(d.f))}<small>${d.q ? (same(d.q, yo()) ? "Lo cubres tú" : `Lo cubre ${esc(capi(d.q))}`) : "Libre"}</small></span>${!d.q && !mio ? `<button type="button" class="btn sm" data-act="cb-dia" data-id="${esc(c.id)}" data-f="${esc(d.f)}" aria-label="Me quedo el ${esc(dTx(d.f))}">Me quedo este día</button>` : ""}</li>`).join("");
    const id = esc(c.id), por = {}; P.forEach(d => (por[capi(d.q)] ||= []).push(dTx(d.f)));
    const coger = `<button type="button" class="btn primary" data-act="cb-coger" data-id="${id}">${P.length ? (n === 1 ? "Me quedo la que falta" : "Me quedo lo que falta") : n > 1 ? `Me quedo las ${n} sesiones` : "Me lo quedo"}</button>`, algunas = n !== 1 ? `<button type="button" class="btn" data-act="cb-elegir" data-m="coger" data-id="${id}">Solo algunas</button>` : "", ficha = `<button type="button" class="btn" data-act="open-client" data-id="${id}">Ver ficha</button>`;
    return `<article class="cb-card">${nombreH(c)}${puedeHtml(c)}
      <p class="cb-tx"><b>${esc(P.length ? txResto(c) || "Faltan días por cubrir" : txDias(c) ? `Necesita ${txDias(c)}` : "Sesiones sin indicar")}</b></p>${P.length ? `<p class="cb-tx m">${esc(Object.keys(por).map(k => `${same(k, yo()) ? "Tú" : k}: ${por[k].join(", ")}`).join(" · "))}</p>` : ""}
      ${soltoTx(c) ? `<p class="cb-tx"><b>${esc(soltoTx(c))}. ¿Puedes tú?</b></p>` : ""}${alertaHtml(r)}${noHacer(c)}
      ${mio ? `<div class="cb-bt"><button type="button" class="btn" data-act="${esB(c) ? "open-client" : "rv-open"}" data-id="${id}">Cambiar o asignar</button></div>` : `<div class="cb-bt">${coger}${algunas || ficha}</div>`}
      ${masHtml(c, "Ver más", `<ul class="cb-dt">${dato("Fechas", rango(c))}${informe(c)}</ul>${filas ? `<ul class="cb-ds" aria-label="Días por cubrir">${filas}</ul>` : ""}${!mio && algunas ? `<div class="cb-bt">${ficha}</div>` : ""}`)}</article>`;
  }

  /* ---------- la página ---------- */
  const vacBase = viewRelevos;
  const actual = () => S.rvw || (mias().some(c => !acabadaYo(c)) ? "cub" : libresParaMi().length ? "lib" : "vac");
  const misRel = () => todas().filter(c => !esB(c) && same(titular(c), yo()));
  viewRelevos = function () {
    const v = actual(), M = mias(), ya = M.filter(c => !acabadaYo(c)), fin = M.filter(acabadaYo).reverse(), Lb = libres(), Lm = Lb.filter(c => same(titular(c), yo())), Lo = Lb.filter(c => !Lm.includes(c)), V = misRel();
    const tab = (k, n, t) => `<button type="button" class="cb-tab" data-act="rvw" data-v="${k}" aria-pressed="${v === k}"><span class="n">${n}</span><b>${t}</b></button>`;
    let h = "";
    if (v === "cub") {
      const N = ya.filter(nueva), O = [...N, ...ya.filter(c => !N.includes(c))], prep = c => sessionsOf(c.id).some(s => s.estado === "plan" && s.fecha >= addDays(today(), -7) && (same(quienDia(c, s.fecha), yo()) || (!quienDia(c, s.fecha) && same(s.creadaPor, yo()))));
      const pte = O.filter(c => nueva(c) || sinCita(c) > 0 || !prep(c)), listo = O.filter(c => !pte.includes(c));
      h = `${ya.length ? `${pte.length ? grupo("c-pte", true, "Te falta algo", pl(pte.length, "cliente", "clientes"), `<div class="cb-list">${pte.map(tarjetaMia).join("")}</div>`) : ""}${listo.length ? grupo("c-ok", true, "Todo listo", `${pl(listo.length, "cliente", "clientes")} con hora y sesión`, `<div class="cb-list">${listo.map(tarjetaMia).join("")}</div>`) : ""}` : `<div class="cb-vac"><b>Ahora no cubres a nadie</b>${libresParaMi().length ? `Hay ${pl(libresParaMi().length, "cliente libre", "clientes libres")} esperando sustituto.` : "Cuando un compañero te deje un cliente, lo verás aquí."}</div>`}
        ${fin.length ? `<details class="cb-mas"${fin.some(c => !esB(c) && !nadaMio(c) && !String(R(c).vuelta || "").trim()) ? " open" : ""}><summary>Terminadas (${fin.length})</summary>${fin.map(c => { const no = nadaMio(c); if (no) return `<div class="cb-r"><span><b>${esc(c.nombre)}</b><small>Cliente de ${esc(titular(c) || "—")} · ${esc(rangoYo(c))}<br>No viene · ${esc(motTx(no))}</small></span>${acabada(c) ? "" : `<button type="button" class="btn sm" data-act="cb-nvx" data-id="${esc(c.id)}">Al final sí viene</button>`}</div>`; const hay = String(R(c).vuelta || R(c).informeFinal || "").trim(); return `<div class="cb-r"><span><b>${esc(c.nombre)}</b><small>Cliente de ${esc(titular(c) || "—")} · ${esc(rangoYo(c))}${hay ? " · registro de vuelta hecho" : ""}</small></span><button type="button" class="btn sm${hay || esB(c) ? "" : " primary"}" data-act="${esB(c) ? "open-client" : "rv-open"}" data-id="${esc(c.id)}">${hay ? "Ver" : esB(c) ? "Abrir ficha" : "Registro de vuelta"}</button></div>`; }).join("")}</details>` : ""}
        <button type="button" class="btn" data-act="sust-new">+ Cliente de sustitución</button>
        <p class="cb-ay">Para un cliente que todavía no está en la app.</p>`;
    } else if (v === "lib") {
      // juntos los del mismo titular y las mismas fechas; abiertos los que empiezan en 7 días o menos
      const G = []; Lo.forEach(c => { const k = `l-${nrm(titular(c))}-${rango(c)}`; let g = G.find(x => x.k === k); if (!g) G.push(g = { k, L: [] }); g.L.push(c); });
      const cerca = c => { const { d } = fechas(c); return !!d && d <= addDays(today(), 7); };
      h = `${G.length ? G.map((g, i) => grupo(g.k, !i || cerca(g.L[0]), `Clientes de ${titular(g.L[0]) || "—"}`, `${pl(g.L.length, "libre", "libres")} · ${rango(g.L[0])}${cuando(g.L[0]).k === "sin" ? "" : ` · ${cuando(g.L[0]).t.toLowerCase()}`}`, `<div class="cb-list">${g.L.map(tarjetaLibre).join("")}</div>`)).join("") : `<div class="cb-vac"><b>${Lm.length ? "No hay clientes libres de otros" : "No hay clientes libres"}</b>${Lm.length ? "Solo quedan los tuyos, debajo." : "Todo está cubierto. Para dejar uno aquí, en «Mis vacaciones» elige «Lo elige el equipo» como sustituto."}</div>`}
        ${Lm.length ? grupo("l-mios", !G.length, "Tus clientes", `${pl(Lm.length, "espera", "esperan")} a que alguien se lo quede`, `<div class="cb-list">${Lm.map(tarjetaLibre).join("")}</div>`) : ""}`;
    } else if (v === "eq" && window.DMequipo) {
      h = DMequipo.html();
    } else {
      const g = S.rvw; S.rvw = "vac"; let t = ""; try { t = vacBase(); } finally { S.rvw = g; }
      const i = t.indexOf('<ol class="rvw-steps">'); h = i >= 0 ? t.slice(i) : t;
    }
    return `<div class="viewhead rvview"><div><h1>Sustituciones</h1></div></div>
      <div class="cb-tabs" role="group" aria-label="Qué quieres ver">${tab("cub", ya.length, "Cubro yo")}${tab("lib", Lo.length, "Libres")}${tab("vac", V.length, "Mis vacaciones")}${window.DMequipo ? tab("eq", window.DMicon ? DMicon("users", 22) : "", "Equipo") : ""}</div>${h}`;
  };
  // en «Mis vacaciones»: estado de cada cliente y «dejar libres» a todos los que faltan
  function decorarVac() {
    if (S.view !== "relevos" || actual() !== "vac") return; const m = document.getElementById("main"); if (!m) return;
    m.querySelectorAll(".rvrow[data-id]").forEach(b => { const c = S.clients[b.dataset.id]; if (!c || !c.relevo) return; const r = c.relevo;
      const sm = b.querySelector(".rvnm small"); if (sm && !sm.dataset.cbd) { sm.dataset.cbd = "1"; const Q = sust(c) ? citas(c) : []; sm.textContent = `${txDias(c) || "Falta el número de sesiones"} · ${Q.length ? `Agendado: ${Q.map(x => citaTx(x) + (falta(c, x.f, x.q) ? " (no viene)" : "")).join(", ")}` : sm.textContent}`; }
      if (b.querySelector(".cb-lib")) return;
      const t = sust(c) && todoFalta(c, sust(c)) ? "No viene" : puestos(c).length ? (resto(c) === 0 || sust(c) ? "Cubierto" : `${puestos(c).length} de ${nDias(c) || "?"}`) : libre(c) ? "Libre" : r.sustituto ? (r.visto ? "Lo sabe ✓" : "Sin confirmar") : ""; if (t) b.querySelector(".rvnm").insertAdjacentHTML("afterend", `<span class="rvst cb-lib">${t}</span>`); });
    const PD = [...m.querySelectorAll(".rvrow[data-id]")].filter(b => { const c = S.clients[b.dataset.id]; return c && c.relevo && !sust(c) && puestos(c).length; }); // repartidos por días: grupo aparte
    if (PD.length && !m.querySelector(".cb-pd")) { const o = PD[0].closest(".rvgrp"), g = document.createElement("div"); g.className = "rvgrp cb-pd"; g.innerHTML = `<div class="rvgh"><b>Repartidos por días</b><span class="small muted">${pl(PD.length, "cliente", "clientes")}</span></div>`;
      PD.forEach(b => { const c = S.clients[b.dataset.id], x = b.querySelector(".rvnm small"); if (x) x.textContent = puestos(c).map(d => { const y = citaDe(c, d.f, d.q); return `${dTx(d.f)}${falta(c, d.f, d.q) ? " (no viene)" : y ? ` a las ${y.h}` : ""}: ${capi(d.q)}`; }).join(" · "); g.appendChild(b); });
      o.before(g); const q = o.querySelectorAll(".rvrow").length; if (!q) o.remove(); else { const s = o.querySelector(".rvgh .muted"); if (s) s.textContent = pl(q, "cliente", "clientes"); } }
    const F = misRel().filter(c => !sust(c) && !R(c).pendiente && resto(c) !== 0);
    m.querySelectorAll(".rvgh").forEach(h => { const b = h.querySelector("b"); if (b && b.textContent === "Sin sustituto" && F.length && !h.querySelector("[data-act=cb-todos]")) h.insertAdjacentHTML("beforeend", `<button type="button" class="btn sm" data-act="cb-todos">Que lo elija el equipo</button>`); });
  }
  A["cb-todos"] = async () => {
    const F = misRel().filter(c => !sust(c) && !R(c).pendiente && resto(c) !== 0).map(c => c.id);
    for (const id of F) await poner(id, (c, r) => { r.pendiente = true; r.libreDesde = new Date().toISOString(); });
    render(); toastUndo(`${pl(F.length, "cliente queda libre", "clientes quedan libres")} para el equipo`, async () => { for (const id of F) if (S.clients[id] && !sust(S.clients[id])) await poner(id, (c, r) => { delete r.pendiente; }); render(); });
  };

  /* ---------- acciones del sustituto ---------- */
  A["cb-visto"] = async el => {
    const ids = String(el.dataset.ids || el.dataset.id || "").split(",").filter(Boolean); if (el.closest && el.closest("#modal")) closeModal();
    for (const id of ids) if (S.clients[id]) await poner(id, (c, r) => { const h = new Date().toISOString(); if (todoYo(c)) r.visto = h; (r.dias || []).forEach(d => { if (same(d.q, yo())) d.visto = h; }); });
    render(); toast("Anotado 👍🏽 Lo tienes en Sustituciones");
  };
  A["cb-ir"] = el => { closeModal(); S.rvw = el.dataset.v || null; go("relevos"); };
  A["cb-nueva"] = el => { S.clientId = el.dataset.id; openNewSession(); };
  A["cb-coger"] = async el => {
    const id = el.dataset.id, c0 = S.clients[id]; if (!c0) return; el.disabled = true;
    const f = await delServidor(id); const base = f || c0;
    if (!libre(base)) { if (f) S.clients[id] = f; render(); toast(sust(base) ? `${capi(base.nombre)} ya lo cubre ${capi(sust(base))}` : "Este cliente ya no está libre"); return; }
    const ant = copia(base); if (f) S.clients[id] = f; const ahora = new Date().toISOString();
    await poner(id, (c, r) => { ponSust(c, yo()); delete r.pendiente; r.asignado = ahora; r.asignadoPor = yo(); r.visto = ahora; delete r.soltado; if (r.ausencias) r.ausencias = r.ausencias.filter(x => !same(x.q, yo())); r.avisoTit = { tipo: "cogido", por: yo(), fecha: today() }; });
    S.rvw = "cub"; render();
    toastUndo(`${capi(base.nombre)} es tuyo esos días`, async () => { await poner(id, (c, r) => { ponSust(c, ""); r.pendiente = true; delete r.asignado; delete r.asignadoPor; delete r.visto; if (R(ant).soltado) r.soltado = R(ant).soltado; if (R(ant).avisoTit) r.avisoTit = R(ant).avisoTit; else delete r.avisoTit; }); S.rvw = "lib"; render(); });
    setTimeout(async () => { const g = await delServidor(id); if (g && sust(g) && !same(sust(g), yo())) { S.clients[id] = g; render(); toast(`${capi(sust(g))} se ha quedado antes con ${capi(g.nombre)}`); } }, 2500);
  };
  A["cb-nopuedo"] = el => {
    const c = S.clients[el.dataset.id]; if (!c) return;
    if (!todoYo(c)) { const D = misDias(c).filter(d => d.f >= today()); if (!D.length) return; // cubre días sueltos: elige cuál deja
      modal(`<div class="cb-hoja"><h2>¿Ya no puedes cubrir a ${esc(capi(c.nombre))}?</h2><p class="cb-in">El día quedará en «Libres». Avisaremos a ${esc(titular(c) || "su entrenador")} y al resto del equipo.</p>
        <div class="cb-bt">${D.map(d => `<button type="button" class="btn${D.length === 1 ? " primary" : ""}" data-act="cb-sd" data-id="${esc(c.id)}" data-f="${esc(d.f)}">Dejar libre el ${esc(dTx(d.f))}</button>`).join("")}</div><div class="row" style="margin-top:14px"><button type="button" class="btn" data-act="modal-close">Cancelar</button></div></div>`); return; }
    modal(`<div class="cb-hoja"><h2>¿Ya no puedes cubrir a ${esc(capi(c.nombre))}?</h2>
      <p class="cb-in">Quedará en «Libres» para que lo coja otro entrenador. Avisaremos a ${esc(titular(c) || "su entrenador")} y al resto del equipo.</p>
      ${resto(c) === 1 ? "" : `<button type="button" class="cb-lk" data-act="cb-elegir" data-m="dejar" data-id="${esc(c.id)}">Puedo algunos días, pero no todos</button>`}
      <div class="row wrap" style="margin-top:14px"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="cb-soltar" data-id="${esc(c.id)}">Dejarlo libre y avisar</button></div></div>`);
  };
  A["cb-soltar"] = async el => {
    const id = el.dataset.id; if (!S.clients[id]) return; el.disabled = true; const sv = await delServidor(id); if (sv) S.clients[id] = sv; const c0 = S.clients[id];
    if (!K(c0) || !todoYo(c0)) { closeModal(); render(); toast("Esta sustitución ha cambiado: míralo otra vez"); return; }
    const ant = copia(c0), h = new Date().toISOString();
    await poner(id, (c, r) => {
      ponSust(c, ""); r.pendiente = true; r.libreDesde = h; r.soltado = { por: yo(), fecha: today(), f: [] }; delete r.visto; delete r.asignado; delete r.asignadoPor;
      if (r.dias) dsDe(r).filter(d => same(d.q, yo()) && d.f >= today()).forEach(d => quitaDia(r, d.f)); // también mis días con fecha
      ["citas", "ausencias"].forEach(k => { r[k] = (r[k] || []).filter(x => !same(x.q, yo())); if (!r[k].length) delete r[k]; }); quitaAvisoCita(r); r.avisoTit = { tipo: "soltado", por: yo(), fecha: today() };
    });
    closeModal(); render(); toastUndo(`${capi(c0.nombre)} queda libre. Avisamos al equipo`, async () => {
      const g = await delServidor(id); if (g) S.clients[id] = g; if (sust(S.clients[id])) { render(); toast(`${capi(c0.nombre)} ya lo cubre ${capi(sust(S.clients[id]))}`); return; } // alguien se lo ha quedado mientras tanto
      await poner(id, (c, r) => { c[K(c)] = R(ant); if (esB(c)) c.entrenador = ant.entrenador; }); render(); });
  };
  /* ---------- solo algunos días ---------- */
  const ponDia = (r, f, x) => { r.dias = (r.dias || []).filter(d => d && d.f); let d = r.dias.find(y => y.f === f); if (!d) r.dias.push(d = { f, s: true }); Object.assign(d, x); r.dias.sort((a, b) => a.f.localeCompare(b.f)); };
  const quitaDia = (r, f) => { r.dias = (r.dias || []).filter(d => !(d.f === f && d.s)).map(d => d.f === f ? { f } : d); if (!r.dias.length) delete r.dias; };
  const quitaAvisoCita = (r, f) => { r.avisosDia = (r.avisosDia || []).filter(a => !(a.tipo === "cita" && same(a.por, yo()) && (!f || (a.f || []).includes(f)))); if (!r.avisosDia.length) delete r.avisosDia; };
  const avisaDia = (r, tipo, F) => { r.avisosDia = [...(r.avisosDia || []), { tipo, por: yo(), f: F, fecha: today() }].slice(-12); };
  // m = "coger" (está libre) | "dejar" (me lo pusieron entero y solo puedo esos días: el resto queda libre)
  async function tomarDias(id, F, m) {
    const c0 = S.clients[id]; if (!c0 || !F.length) return; const sv = await delServidor(id), base = sv || c0; if (sv) S.clients[id] = sv;
    if (m === "dejar" ? !todoYo(base) : !libre(base)) { render(); toast("Esta sustitución ha cambiado: míralo otra vez"); return; }
    let ok = F.filter(f => { const d = ds(base).find(x => x.f === f); return !d || !d.q || same(d.q, yo()); }); const q = m === "coger" ? resto(base) : null; if (q !== null) ok = ok.slice(0, q);
    if (!ok.length) { render(); toast("Ese día ya lo cubre otro entrenador"); return; }
    const ant = copia(base), h = new Date().toISOString(), mio = { q: yo(), por: yo(), asignado: h, visto: h };
    await poner(id, (c, r) => {
      ok.forEach(f => ponDia(r, f, mio));
      if (m === "dejar") { ponSust(c, ""); r.pendiente = true; r.libreDesde = h; r.soltado = { por: yo(), fecha: today(), f: [] }; delete r.visto; delete r.asignado; delete r.asignadoPor; }
      avisaDia(r, m === "dejar" ? "parcial" : "cogido", ok);
    });
    if (m !== "dejar") S.rvw = "cub"; render();
    toastUndo(`${capi(base.nombre)}: cubres el ${dsTx(ok)}`, async () => {
      await poner(id, (c, r) => { ok.forEach(f => quitaDia(r, f)); r.avisosDia = (r.avisosDia || []).filter(a => !(same(a.por, yo()) && String(a.f) === String(ok))); if (!r.avisosDia.length) delete r.avisosDia;
        if (m === "dejar" && !sust(c)) { ponSust(c, yo()); ["pendiente", "libreDesde", "soltado", "visto", "asignado", "asignadoPor"].forEach(k => { if (R(ant)[k] === undefined) delete r[k]; else r[k] = R(ant)[k]; }); } });
      if (m !== "dejar") S.rvw = "lib"; render();
    });
    // si otro entrenador guardó a la vez, se juntan los dos (salvo que sea el mismo día)
    setTimeout(async () => {
      const mios = ok.filter(f => misDias(S.clients[id] || {}).some(d => d.f === f)); if (!mios.length) return; // ya deshecho
      const g = await delServidor(id); if (!g || !K(g)) return; const de = f => (ds(g).find(d => d.f === f) || {}).q;
      const perd = mios.filter(f => de(f) && !same(de(f), yo())), falta = mios.filter(f => !de(f)); if (!perd.length && !falta.length) return;
      S.clients[id] = g; if (falta.length) await poner(id, (c, r) => { falta.forEach(f => ponDia(r, f, mio)); avisaDia(r, "cogido", falta); }); render();
      if (perd.length) toast(`${capi(de(perd[0]))} se ha quedado antes con el ${dsTx(perd)}`);
    }, 2500);
  }
  A["cb-dia"] = el => { el.disabled = true; return tomarDias(el.dataset.id, [el.dataset.f], "coger"); };
  A["cb-elegir"] = el => { S.cbD = { id: el.dataset.id, m: el.dataset.m, sel: [] }; hojaDias(); };
  function hojaDias() {
    const { id, m, sel } = S.cbD, c = S.clients[id]; if (!c) return; const D = puestos(c), L = posibles(c).filter(f => !D.some(d => d.f === f)), n = resto(c);
    modal(`<div class="cb-hoja"><h2>¿Qué días puedes cubrir a ${esc(capi(c.nombre))}?</h2>
      <p class="cb-in">${esc([txResto(c), disp(c).length ? "Estos son los días que puede venir" : "", R(c).disponibilidad].filter(Boolean).join(" · ") || "Marca los días que te encajen.")}</p>
      ${L.length ? `<div class="cb-dg" role="group" aria-label="Días">${L.map(f => `<button type="button" data-act="cb-dtog" data-f="${esc(f)}" aria-pressed="${sel.includes(f)}">${esc(dTx(f))}</button>`).join("")}</div>` : `<p class="cb-in">No quedan días por elegir.</p>`}
      <p class="cb-ay">${n ? `Marca como mucho ${pl(n, "día", "días")}, uno por sesión. ` : ""}Las sesiones que no cubras quedan libres para otro entrenador.</p>
      <div class="row" style="margin-top:14px"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" id="cb-dok" data-act="cb-dok" disabled>Elige los días</button></div></div>`);
    void m;
  }
  A["cb-dtog"] = el => {
    const X = S.cbD, f = el.dataset.f, c = S.clients[X.id], n = resto(c); const i = X.sel.indexOf(f);
    if (i >= 0) X.sel.splice(i, 1); else { if (n && X.sel.length >= n) { toast(n === 1 ? "Solo hay 1 sesión por cubrir" : `Solo hay ${n} sesiones por cubrir`); return; } X.sel.push(f); }
    el.setAttribute("aria-pressed", String(i < 0)); const b = document.getElementById("cb-dok"), k = X.sel.length; if (b) { b.disabled = !k; b.textContent = k ? `Cubro ${pl(k, "día", "días")}` : "Elige los días"; }
  };
  A["cb-dok"] = () => { const X = S.cbD; if (!X || !X.sel.length) return; const F = [...X.sel].sort(), c = S.clients[X.id]; closeModal();
    if (X.m === "dejar" && resto(c) && F.length >= resto(c)) { toast("Son todas sus sesiones: lo sigues cubriendo entero"); return; }
    return tomarDias(X.id, F, X.m); };
  A["cb-sd"] = async el => { // devolver un día
    if (el.closest && el.closest("#modal")) closeModal();
    const id = el.dataset.id, f = el.dataset.f, c0 = S.clients[id]; if (!c0) return; const sv = await delServidor(id); if (sv) S.clients[id] = sv;
    const ant = copia(ds(S.clients[id]).find(d => d.f === f) || {}); if (!same(ant.q, yo())) { render(); return; } const cAnt = citaDe(S.clients[id], f, yo()), pe = R(S.clients[id]).pendiente, so = R(S.clients[id]).soltado, av = copia(R(S.clients[id]).avisosDia || []);
    await poner(id, (c, r) => { quitaDia(r, f); if (cAnt) { r.citas = (r.citas || []).filter(x => !(x.f === f && same(x.q, yo()))); if (!r.citas.length) delete r.citas; } if (!sust(c)) { r.pendiente = true; r.libreDesde = new Date().toISOString(); r.soltado = { por: yo(), fecha: today(), f: [f] }; } quitaAvisoCita(r, f); avisaDia(r, "soltado", [f]); });
    render(); toastUndo(`El ${dTx(f)} de ${capi(c0.nombre)} queda libre. Avisamos al equipo`, async () => { await poner(id, (c, r) => { if (!(ds(c).find(d => d.f === f) || {}).q) { ponDia(r, f, ant); if (cAnt) r.citas = [...(r.citas || []), cAnt]; } if (!pe) delete r.pendiente; if (so) r.soltado = so; else delete r.soltado; r.avisosDia = av; if (!r.avisosDia.length) delete r.avisosDia; }); render(); });
  };
  /* ---------- día y hora confirmados ---------- */
  A["cb-cita"] = el => {
    const c = S.clients[el.dataset.id]; if (!c) return; const f0 = el.dataset.f || "", x = f0 && citaDe(c, f0, yo()); S.cbH = { id: c.id, f0, hay: !!x };
    const D = ds(c), F = posibles(c).filter(f => f === f0 || (!misCitas(c).some(y => y.f === f) && !(D.find(d => d.f === f && d.q && !same(d.q, yo())))));
    const ini = f0 || (F.length === 1 ? F[0] : ""), L = [...new Set([...(f0 && f0 >= today() ? [f0] : []), ...F])].sort();
    modal(`<div class="cb-hoja"><h2>¿Cuándo entrena ${esc(capi(c.nombre))}?</h2><p class="cb-in">${esc([rango(c), R(c).disponibilidad].filter(Boolean).join(" · "))}</p>
      ${L.length ? `<div class="cb-dg" role="group" aria-label="Días">${L.map(f => `<button type="button" data-act="cb-cdia" data-f="${esc(f)}" aria-pressed="${f === ini}">${esc(dTx(f))}</button>`).join("")}</div>` : ""}
      <div class="cb-hh"><label>${L.length ? "U otro día" : "Día"}<input type="date" id="cb-cf" value="${esc(ini)}"></label><label>Hora<input type="time" id="cb-ch" step="300" value="${esc(x ? x.h : "")}"></label></div>
      <p class="cb-ay">Se lo diremos a ${esc(titular(c) || "su entrenador")} y lo verá todo el equipo.</p>
      <div class="row wrap" style="margin-top:14px">${x ? `<button type="button" class="btn" data-act="cb-cq">Quitar</button>` : `<button type="button" class="btn" data-act="modal-close">Cancelar</button>`}<span class="spacer"></span><button type="button" class="btn primary" data-act="cb-cok">Guardar</button></div></div>`);
    const h = document.getElementById("cb-ch"); if (ini && h && !matchMedia("(pointer:coarse)").matches) h.focus(); else if (document.activeElement) document.activeElement.blur();
  };
  const marcaDia = () => { const v = (document.getElementById("cb-cf") || {}).value; document.querySelectorAll('[data-act="cb-cdia"]').forEach(b => b.setAttribute("aria-pressed", String(b.dataset.f === v))); };
  A["cb-cdia"] = el => { const i = document.getElementById("cb-cf"); if (i) i.value = el.dataset.f; marcaDia(); };
  document.addEventListener("input", ev => { if (ev.target && ev.target.id === "cb-cf") marcaDia(); });
  async function guardaCita(f, h) { // sin f: quitar
    const { id, f0 } = S.cbH, sv = await delServidor(id); if (sv) S.clients[id] = sv; const c0 = S.clients[id]; if (!c0 || !K(c0)) return false;
    if (!todoYo(c0) && !misDias(c0).some(d => d.f === f0)) { closeModal(); render(); toast("Esta sustitución ha cambiado: míralo otra vez"); return false; }
    if (f && ds(c0).some(d => d.f === f && d.q && !same(d.q, yo()))) { toast("Ese día ya lo cubre otro entrenador"); return false; }
    if (f && f !== f0 && !todoYo(c0) && misDias(c0).some(d => d.f === f)) { toast("Ese día ya lo tienes: cambia su hora"); return false; }
    const r0 = copia(R(c0)), KS = ["citas", "dias", "avisosDia", "ausencias"];
    await poner(id, (c, r) => {
      const mia = x => same(x.q, yo()) && (x.f === f0 || x.f === f); r.citas = (r.citas || []).filter(x => !mia(x));
      r.avisosDia = (r.avisosDia || []).filter(a => !(a.tipo === "cita" && same(a.por, yo()) && (a.f || []).some(y => y === f0 || y === f)));
      if (f) {
        r.ausencias = (r.ausencias || []).filter(a => !(same(a.q, yo()) && (a.f === f || a.f === f0)));
        r.citas.push({ f, h, q: yo(), creado: new Date().toISOString() }); r.citas.sort((a, b) => a.f.localeCompare(b.f));
        if (!todoYo(c) && f !== f0) { const d = r.dias.find(y => y.f === f0 && same(y.q, yo())); r.dias = r.dias.filter(y => y === d || y.f !== f); d.f = f; r.dias.sort((a, b) => a.f.localeCompare(b.f)); } // el día suelto se mueve con la cita
        r.avisosDia = [...r.avisosDia, { tipo: "cita", por: yo(), f: [f], h, fecha: today() }].slice(-12);
      }
      KS.forEach(k => { if (r[k] && !r[k].length) delete r[k]; });
    });
    closeModal(); render();
    toastUndo(f ? `${capi(c0.nombre)}: ${dTx(f)} a las ${h}` : "Día y hora quitados", async () => { await poner(id, (c, r) => KS.forEach(k => { if (r0[k]) r[k] = r0[k]; else delete r[k]; })); render(); });
    return true;
  }
  A["cb-cok"] = async el => {
    const f = document.getElementById("cb-cf").value, h = document.getElementById("cb-ch").value; if (!f || !h) { toast(!f ? "Elige el día" : "Pon la hora"); return; }
    el.disabled = true; if (!(await guardaCita(f, h))) el.disabled = false;
  };
  A["cb-cq"] = () => guardaCita("", "");
  /* ---------- al final no viene ---------- */
  // sesiones preparadas (no DUO) de esos días que daba yo
  const sesDe = (c, f) => sessionsOf(c.id).filter(s => s.estado === "plan" && !s.duo && (f === "*" ? s.fecha >= today() && s.fecha <= (fechas(c).h || "9999") && same(quienDia(c, s.fecha), yo()) : s.fecha === f));
  A["cb-nv"] = el => {
    const c = S.clients[el.dataset.id]; if (!c) return; const todo = todoYo(c), D = (todo ? misCitas(c) : misDias(c)).map(x => x.f).filter(f => !falta(c, f, yo()));
    const n = todo && nDias(c) ? misN(c) - misAus(c).length : D.length; // días que quedan
    const ini = el.dataset.f || (todo ? (n === 1 || !D.length && !nDias(c) ? "*" : "") : D.length === 1 ? D[0] : ""); S.cbN = { id: c.id, sel: ini, mot: "" };
    const F = todo && n > 1 ? [...new Set([...D, ...posibles(c).filter(f => !falta(c, f, yo()) && !puestos(c).some(d => d.f === f && !same(d.q, yo())))])].sort() : D;
    const elige = !(el.dataset.f || (todo ? n === 1 : D.length === 1)), B = (v, t) => `<button type="button" data-act="cb-ndia" data-v="${esc(v)}" aria-pressed="${ini === v}">${esc(t)}</button>`;
    modal(`<div class="cb-hoja"><h2>${esc(capi(c.nombre))} no viene</h2>${elige ? `<h3>¿Qué día?</h3><div class="cb-mo" role="group" aria-label="Qué día no viene">${B("*", "Ningún día")}${F.map(f => B(f, dTx(f))).join("")}</div>` : `<p class="cb-in">${esc(ini === "*" ? rango(c) : dTx(ini))}</p>`}
      <h3>¿Por qué?</h3><div class="cb-mo" role="group" aria-label="Motivo">${MOT.map(([k, t]) => `<button type="button" data-act="cb-nmot" data-v="${k}" aria-pressed="false">${t}</button>`).join("")}</div>
      <div class="cb-hh" style="margin-top:12px"><label>Detalle (opcional)<input type="text" id="cb-nn" maxlength="200" autocomplete="off" placeholder="Ej.: vuelve el 7 de enero"></label></div>
      <label class="cb-ck" id="cb-ns" hidden><input type="checkbox" id="cb-nsc"><span></span></label>
      <p class="cb-ay" style="margin-top:12px">Se lo diremos a ${esc(titular(c) || "su entrenador")}.</p>
      <div class="row wrap" style="margin-top:14px"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="cb-nok">Guardar</button></div></div>`);
    if (document.activeElement) document.activeElement.blur(); pintaSes();
  };
  function pintaSes() { // «Borrar también la sesión preparada», solo si la hay
    const X = S.cbN, z = document.getElementById("cb-ns"), L = X.sel ? sesDe(S.clients[X.id], X.sel) : []; if (!z) return; z.hidden = !L.length; if (!L.length) { document.getElementById("cb-nsc").checked = false; return; }
    z.querySelector("span").textContent = `Borrar también ${L.length === 1 ? "la sesión preparada" : `las ${L.length} sesiones preparadas`} (${L.map(s => dTx(s.fecha)).join(", ")})`;
  }
  const elegir = el => el.parentElement.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === el)));
  A["cb-ndia"] = el => { S.cbN.sel = el.dataset.v; elegir(el); pintaSes(); };
  A["cb-nmot"] = el => { S.cbN.mot = el.dataset.v; elegir(el); if (el.dataset.v === "otro") { const i = document.getElementById("cb-nn"); if (i) i.focus(); } };
  const limpiaNo = (r, f) => { // quita mis ausencias (de un día o todas) y su aviso
    r.ausencias = (r.ausencias || []).filter(a => !(same(a.q, yo()) && (!f || a.f === f))); r.avisosDia = (r.avisosDia || []).filter(a => !(a.tipo === "noviene" && same(a.por, yo()) && (!f || (a.f || []).includes(f))));
  };
  const sinVacias = r => ["ausencias", "avisosDia"].forEach(k => { if (r[k] && !r[k].length) delete r[k]; });
  A["cb-nok"] = async el => {
    const { id, sel, mot } = S.cbN, nota = document.getElementById("cb-nn").value.trim(), quita = document.getElementById("cb-nsc").checked;
    if (!sel) { toast("Elige qué día no viene"); return; } if (!mot) { toast("Elige el motivo"); return; } if (mot === "otro" && !nota) { toast("Escribe el motivo"); document.getElementById("cb-nn").focus(); return; }
    el.disabled = true; const sv = await delServidor(id); if (sv) S.clients[id] = sv; const c0 = S.clients[id];
    if (!c0 || !K(c0) || !(todoYo(c0) || (sel === "*" ? misDias(c0).length : misDias(c0).some(d => d.f === sel)))) { closeModal(); render(); toast("Esta sustitución ha cambiado: míralo otra vez"); return; }
    const r0 = copia(R(c0)), an0 = c0.anulaciones, h = new Date().toISOString(), base = { q: yo(), mot, nota, creado: h }, ses = quita ? sesDe(c0, sel).map(copia) : [];
    const Fs = sel !== "*" ? [sel] : todoYo(c0) ? [""] : misDias(c0).map(d => d.f).filter(f => !falta(c0, f, yo()));
    const vino = sel === "*" && sessionsOf(id).some(s => s.estado === "hecha" && same(s.registradaPor, yo()) && s.fecha >= (fechas(c0).d || "9999"));
    await poner(id, (c, r) => {
      Fs.forEach(f => { if (f) limpiaNo(r, f); }); r.ausencias = [...(r.ausencias || []), ...Fs.map(f => ({ f, ...base, ...(!f && vino ? { d: today() } : {}) }))];
      r.avisosDia = [...(r.avisosDia || []).filter(a => !(a.tipo === "cita" && same(a.por, yo()) && (sel === "*" || (a.f || []).includes(sel)))), { tipo: "noviene", por: yo(), f: Fs.filter(Boolean), m: motTx(base), fecha: today() }].slice(-12);
      if (ses.length) c.anulaciones = [...(c.anulaciones || []), ...ses.map(s => ({ sid: s.id, fecha: s.fecha, plantilla: s.plantilla || s.tipo || "", motivo: "noviene", motivoTxt: motTx(base), nota, por: yo(), cuando: h }))];
    });
    const fuera = []; for (const s of ses) try { await remove("sessions/" + s.id); delete S.sessions[s.id]; fuera.push(s); } catch (e) { toast("No se ha podido borrar la sesión"); }
    closeModal(); render();
    toastUndo(`${capi(c0.nombre)} no viene${sel === "*" ? "" : ` el ${dTx(sel)}`}`, async () => {
      for (const s of fuera) { await write("sessions/" + s.id, s); S.sessions[s.id] = s; }
      await poner(id, (c, r) => { ["ausencias", "avisosDia"].forEach(k => { if (r0[k]) r[k] = r0[k]; else delete r[k]; }); if (ses.length) { if (an0) c.anulaciones = an0; else delete c.anulaciones; } }); render();
    });
  };
  A["cb-nvx"] = async el => { // al final sí viene
    const id = el.dataset.id, f = el.dataset.f || "", sv = await delServidor(id); if (sv) S.clients[id] = sv; const c0 = S.clients[id]; if (!c0 || !K(c0)) return; const r0 = copia(R(c0));
    await poner(id, (c, r) => { limpiaNo(r, f); sinVacias(r); }); render();
    toastUndo(`${capi(c0.nombre)} sí viene${f ? ` el ${dTx(f)}` : ""}`, async () => { await poner(id, (c, r) => ["ausencias", "avisosDia"].forEach(k => { if (r0[k]) r[k] = r0[k]; else delete r[k]; })); render(); });
  };
  A["cb-vale"] = async el => { for (const id of String(el.dataset.ids || "").split(",")) if (S.clients[id]) await poner(id, (c, r) => { delete r.avisoTit; delete r.avisosDia; }); render(); };

  /* ---------- elegir sustituto en la ficha del titular ---------- */
  A["rv-open"] = (prev => function (el) {
    const r = prev.call(this, el); const c = S.clients[S.rvId], z = document.getElementById("rv-sub"); if (!c || !c.relevo || !z || !S.rvForm) return r;
    S.rvForm.pend = libre(c);
    z.insertAdjacentHTML("afterbegin", `<button type="button" class="rvch cb-eq" data-act="cb-pend" aria-pressed="${S.rvForm.pend}">🙋 Lo elige el equipo</button>`);
    z.insertAdjacentHTML("afterend", `<p class="cb-ay">«Lo elige el equipo» lo deja libre: se lo queda quien tenga hueco y te avisamos.</p>`);
    const dp = document.getElementById("rv-disp"), lb = dp && dp.closest("label"); // cuántas sesiones hay que cubrir y, aparte, qué días puede venir
    if (lb) lb.insertAdjacentHTML("beforebegin", `<div class="rvsec"><label class="rvlab" for="rv-dias">¿Cuántas sesiones hay que cubrir?</label>
      <div class="cb-dias"><button type="button" data-act="cb-dias" data-v="-1" aria-label="Una sesión menos">−</button><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" id="rv-dias" autocomplete="off" placeholder="0" value="${aDias(c.relevo.diasSust) || ""}" aria-describedby="rv-dias-ay"><button type="button" data-act="cb-dias" data-v="1" aria-label="Una sesión más">+</button></div>
      <p class="cb-ay" id="rv-dias-ay" style="margin:0">Las que tiene que entrenar mientras no estás. No cambia al marcar los días de abajo.</p></div>
      <div class="rvsec" id="rv-dd"></div>`);
    if (lb) { const t = lb.querySelector(".rvlab"); if (t) t.textContent = "Horario o detalles (opcional)"; dp.placeholder = "Ej.: por la tarde, a partir de las 18:00"; }
    S.rvForm.dias = puestos(c).map(d => ({ f: d.f, q: d.q, q0: d.q })); S.rvForm.ini = S.rvForm.dias.map(d => d.f); S.rvForm.disp = disp(c); S.rvForm.rep = S.rvForm.dias.length > 0; pintaDd();
    return r;
  })(A["rv-open"]);
  A["cb-dias"] = el => { const i = document.getElementById("rv-dias"); if (!i) return; const k = S.rvForm.dias.length, n = aDias(i.value) + (+el.dataset.v); if (n < k) { toast(k === 1 ? "Ya hay 1 sesión repartida" : `Ya hay ${k} sesiones repartidas`); return; } i.value = Math.max(0, Math.min(MAXD, n)) || ""; pintaCu(); };
  // resumen en una frase, para que se vea que son dos cosas distintas
  function pintaCu() {
    const p = document.getElementById("rv-dd-r"), i = document.getElementById("rv-dias"); if (!p || !i) return; const n = aDias(i.value), k = S.rvForm.disp.length;
    p.textContent = !k ? "" : !n ? `Puede venir ${pl(k, "día", "días")}. Falta poner cuántas sesiones hay que cubrir.` : k < n ? `Hay que cubrir ${pl(n, "sesión", "sesiones")} y solo puede venir ${pl(k, "día", "días")}: revisa si falta alguno.` : `Hay que cubrir ${pl(n, "sesión", "sesiones")}. Puede venir ${k === n ? (k === 1 ? "ese día" : `esos ${k} días`) : `cualquiera de estos ${k} días`}.`;
    p.classList.toggle("av", !!k && k < (n || 1e3));
  }
  document.addEventListener("input", ev => { if (ev.target && ev.target.id === "rv-dias" && S.rvForm && S.rvForm.disp) pintaCu(); });
  // qué días puede venir (disponibilidad) y, si hace falta, quién cubre cada sesión
  function pintaDd() {
    const z = document.getElementById("rv-dd"), c = S.clients[S.rvId]; if (!z || !c) return; const { dias: D, disp: P } = S.rvForm, F = fechas(c), lab = F.d ? rangoLab(c) : [];
    const L = [...new Set([...lab, ...P])].sort(), todos = L.length > 0 && L.every(f => P.includes(f)); const eq = [...new Set([...ENTRENADORES, ...D.map(d => d.q)])].filter(n => n && !same(n, titular(c)));
    const X = [...new Set([...P, ...D.map(d => d.f)])].sort(), de = f => (D.find(d => d.f === f) || {}).q || "";
    z.innerHTML = `<div class="rvlab" id="rv-dd-l">¿Qué días puede venir?</div>${L.length ? `<div class="cb-dg" role="group" aria-labelledby="rv-dd-l">${L.map(f => `<button type="button" data-act="rv-dtog" data-f="${esc(f)}" aria-pressed="${P.includes(f)}">${esc(dTx(f))}</button>`).join("")}</div><button type="button" class="cb-lk" data-act="rv-dtodos" data-v="${todos ? "0" : "1"}" style="align-self:flex-start;margin:0;min-height:44px">${todos ? "Quitar todos" : "Marcar todos"}</button>` : ""}
      <p class="cb-ay" style="margin:0">${L.length ? "Marca todos los que le encajen: es su disponibilidad, no suma sesiones." : "Pon tus fechas de vacaciones en «Mis vacaciones» para poder marcarlos."}</p>
      <p class="cb-cu" id="rv-dd-r" role="status"></p>
      ${X.length ? `<details class="cb-rep"${S.rvForm.rep ? " open" : ""}><summary>Repartir entre varios entrenadores (opcional)</summary><ul class="cb-ds" aria-label="Quién cubre cada día">${X.map(f => `<li><span>${esc(dTx(f))}</span><select data-cbq="${esc(f)}" aria-label="Quién cubre el ${esc(dTx(f))}"><option value="">Sin asignar</option>${eq.map(n => `<option value="${esc(n)}"${same(n, de(f)) ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></li>`).join("")}</ul></details>` : ""}`;
    const dt = z.querySelector(".cb-rep"); if (dt) dt.addEventListener("toggle", () => { if (S.rvForm) S.rvForm.rep = dt.open; }); pintaCu();
  }
  A["rv-dtog"] = el => {
    const P = S.rvForm.disp, f = el.dataset.f, i = P.indexOf(f), d = S.rvForm.dias.find(x => x.f === f);
    if (i >= 0) { if (d) { toast(`Ese día lo cubre ${capi(d.q)}: cámbialo antes en el reparto`); return; } P.splice(i, 1); } else { P.push(f); P.sort(); }
    pintaDd(); const b = document.querySelector(`#rv-dd [data-act="rv-dtog"][data-f="${f}"]`); if (b) b.focus({ preventScroll: true });
  };
  A["rv-dtodos"] = el => {
    const D = S.rvForm.dias.map(d => d.f), c = S.clients[S.rvId]; S.rvForm.disp = [...new Set([...(el.dataset.v === "1" ? [...S.rvForm.disp, ...rangoLab(c)] : S.rvForm.disp.filter(f => D.includes(f)))])].sort();
    pintaDd(); const b = document.querySelector('#rv-dd [data-act="rv-dtodos"]'); if (b) b.focus({ preventScroll: true });
  };
  document.addEventListener("change", ev => {
    const t = ev.target, f = t && t.dataset && t.dataset.cbq; if (!f || !S.rvForm || !S.rvForm.dias) return; const D = S.rvForm.dias, i = D.findIndex(x => x.f === f), i0 = document.getElementById("rv-dias"), n = aDias(i0 && i0.value);
    if (t.value && i < 0 && n && D.length >= n) { t.value = ""; toast(n === 1 ? "Solo hay 1 sesión por cubrir" : `Solo hay ${n} sesiones por cubrir`); return; }
    if (!t.value) { if (i >= 0) D.splice(i, 1); } else if (i >= 0) D[i].q = t.value; else { D.push({ f, q: t.value, q0: "" }); D.sort((a, b) => a.f.localeCompare(b.f)); }
  });
  // junta lo que has tocado tú con lo que hayan cogido otros mientras tenías la ficha abierta
  function leeDias(r, a) {
    if (!S.rvForm || !S.rvForm.dias) return; const cur = dsDe(a).filter(d => d.q), F = S.rvForm.dias, h = new Date().toISOString();
    const L = F.map(d => { const x = cur.find(y => y.f === d.f); return d.q === d.q0 ? x && copia(x) : { f: d.f, q: d.q, por: yo(), asignado: h }; }).filter(Boolean);
    cur.forEach(x => { if (!S.rvForm.ini.includes(x.f) && !L.some(y => y.f === x.f)) L.push(copia(x)); });
    if (L.length) r.dias = L.sort((p, q) => p.f.localeCompare(q.f)); else delete r.dias;
    if (S.rvForm.disp.length) r.disp = [...S.rvForm.disp]; else delete r.disp;
  }
  const pintaPend = () => { const b = document.querySelector("#rv-sub .cb-eq"); if (b) b.setAttribute("aria-pressed", String(!!S.rvForm.pend)); };
  A["cb-pend"] = () => { S.rvForm.pend = !S.rvForm.pend; if (S.rvForm.pend) { S.rvForm.sustituto = ""; const i = document.getElementById("rv-sub-in"); if (i) i.remove(); document.querySelectorAll("#rv-sub .rvch[data-v]").forEach(b => b.setAttribute("aria-pressed", "false")); } pintaPend(); };
  A["rv-sub"] = (prev => function (el) { const r = prev.call(this, el); if (S.rvForm.sustituto) S.rvForm.pend = false; pintaPend(); return r; })(A["rv-sub"]);
  document.addEventListener("input", ev => { if (ev.target && ev.target.id === "rv-sub-in" && S.rvForm) { if (ev.target.value.trim()) S.rvForm.pend = false; pintaPend(); } });
  rvRead = (prev => function () {
    const r = prev(); if (!r) return r; const a = (S.clients[S.rvId] || {}).relevo || {};
    const nd = document.getElementById("rv-dias"); if (nd) { const n = aDias(nd.value); if (n) r.diasSust = n; else delete r.diasSust; leeDias(r, a); }
    if (r.sustituto) { delete r.pendiente; if (!same(r.sustituto, a.sustituto)) { r.asignado = new Date().toISOString(); r.asignadoPor = yo(); delete r.visto; delete r.avisoTit; delete r.soltado; if (r.ausencias) r.ausencias = r.ausencias.filter(x => !same(x.q, r.sustituto)); } }
    else { if (S.rvForm && S.rvForm.pend) { r.pendiente = true; if (!a.pendiente) r.libreDesde = new Date().toISOString(); } else delete r.pendiente; delete r.visto; delete r.asignado; delete r.asignadoPor; }
    return r;
  })(rvRead);

  /* ---------- cliente de sustitución: también para otro o para el equipo ---------- */
  if (A["als-crear"]) {
    A["sust-new"] = (prev => function (...a) {
      const r = prev.apply(this, a); const s = document.querySelectorAll("#modal .al .al-st"); if (s.length < 2) return r; S.alS.quien = "yo";
      const eq = ((window.DM && DM.team) || []).map(p => p.nombre).filter(n => n && !same(n, yo()));
      s[1].insertAdjacentHTML("afterend", `<div class="al-st"><div class="al-h">¿Quién lo cubre?</div><div class="al-chips" role="group" aria-label="Quién lo cubre">${[["yo", "Yo"], ["", "🙋 Lo elige el equipo"], ...eq.map(n => [n, n])].map(([v, t]) => `<button type="button" class="al-chip" data-act="cb-quien" data-v="${esc(v)}" aria-pressed="${v === "yo"}">${esc(t)}</button>`).join("")}</div></div>`);
      const p = document.querySelector("#modal .al-sub"); if (p) p.textContent = "Para un cliente que no está en la app y que alguien cubre unos días. Se diseña y se registra como cualquier otro.";
      const x = document.querySelector("#modal .al-next p"); if (x) x.textContent = "Se crea su ficha de sustitución y quien lo cubra la verá en «Sustituciones». Al terminar, se manda al titular el registro de vuelta.";
      return r;
    })(A["sust-new"]);
    A["cb-quien"] = el => { S.alS.quien = el.dataset.v; el.parentElement.querySelectorAll(".al-chip").forEach(b => b.setAttribute("aria-pressed", String(b === el))); };
    A["als-crear"] = (prev => async function (...a) {
      const q = (S.alS || {}).quien, antes = new Set(Object.keys(S.clients)); await prev.apply(this, a);
      if (q === undefined || q === "yo") return;
      const id = S.clientId; if (S.view !== "cliente" || antes.has(id) || !S.clients[id] || !esB(S.clients[id])) return;
      await poner(id, (c, r) => { c.entrenador = q; if (q) { r.asignado = new Date().toISOString(); r.asignadoPor = yo(); } else { r.pendiente = true; r.libreDesde = new Date().toISOString(); } });
      S.rvw = "lib"; go("relevos"); toast(q ? `Asignado a ${q}: le saldrá un aviso` : "Queda libre para el equipo");
    })(A["als-crear"]);
  }
  A["rvw"] = el => { S.rvw = el.dataset.v; render(); };

  /* ---------- tarjeta en Hoy ---------- */
  const cubroYa = () => mias().filter(c => !acabadaYo(c) && (nueva(c) || cuandoYo(c).k !== "prox" || (todoYo(c) ? dias(today(), fechas(c).d) : cuandoYo(c).n) <= 7));
  const proxCitas = X => X.flatMap(c => misCitas(c).filter(x => x.f >= today() && !falta(c, x.f, yo())).map(x => ({ c, x }))).sort((a, b) => (a.x.f + a.x.h).localeCompare(b.x.f + b.x.h));
  const citasTx = X => proxCitas(X).slice(0, 3).map(({ c, x }) => `${X.length > 1 ? capi(c.nombre) + ": " : ""}${citaTx(x)}`).join(" · ");
  const sinCitaTx = X => { const k = X.filter(sinCita).length; return k ? (X.length === 1 ? "Falta apuntar día y hora" : `Sin día y hora: ${pl(k, "cliente", "clientes")}`) : ""; };
  /* Hoy: lo que puede esperar, en una línea cada cosa (visual-dash.js lo pinta en «Cuando tengas un momento») */
  function lineas() {
    const L = cubroYa(), F = libresParaMi(), V = avisosTit(), o = []; const noms = X => X.slice(0, 3).map(c => capi(c.nombre)).join(" · ") + (X.length > 3 ? ` y ${X.length - 3} más` : "");
    if (L.length && !L.some(nueva)) { const T = [citasTx(L), sinCitaTx(L)].filter(Boolean).join(" · "); o.push({ r: `Cubres a ${noms(L)}`, t: `Estás cubriendo a ${noms(L)}`, s: esc(T || [...new Set(L.map(rangoYo))].slice(0, 2).join(" · ")), b: `<button type="button" class="btn" data-act="cb-ir" data-v="cub" aria-label="Ver los clientes que cubres">Ver</button>` }); }
    if (F.length) { const q = F.map(soltoTx).filter(Boolean)[0], t = pl(F.length, "cliente busca sustituto", "clientes buscan sustituto"); o.push({ r: t + (q ? ` (${q})` : ""), t, s: esc(F.slice(0, 3).map(c => `${capi(c.nombre)} (${rango(c)})${soltoTx(c) ? ": " + soltoTx(c) : ""}`).join(" · ") + (F.length > 3 ? "…" : "")), b: `<button type="button" class="btn" data-act="cb-ir" data-v="lib" aria-label="Ver los clientes sin sustituto">Ver</button>` }); }
    if (V.length) o.push({ r: "Novedades de tus sustituciones", t: "Novedades de tus sustituciones", s: V.map(c => avisosDe(c).map(a => avisoTx(c, a)).join("<br>")).join("<br>"), b: `<button type="button" class="btn" data-act="cb-vale" data-ids="${esc(V.map(c => c.id).join(","))}">Vale</button>` });
    return o;
  }
  function heroes() {
    const m = document.getElementById("main"); if (!m) return; m.querySelectorAll(".cb-hero").forEach(x => x.remove());
    if (S.view !== "hoy") return;
    const enHoy = S.view === "hoy" && !!window.DMvisDash, L = cubroYa(), N = L.filter(nueva), F = enHoy ? [] : libresParaMi(), V = enHoy ? [] : avisosTit(); let h = "";
    if (L.length && (N.length || !enHoy)) { // en Hoy solo la sustitución nueva, hasta «Lo tengo»; el resto va en `lineas`
      const X = N.length ? N : L; const T = [...new Set(X.map(c => titular(c)).filter(Boolean))];
      const extra = (N.length ? [] : [citasTx(X), sinCitaTx(X)]).filter(Boolean).map(t => `<span>${esc(t.replace(/^./, m => m.toUpperCase()))}</span>`).join("");
      h += `<div class="cb-hero" role="note"><span class="e" aria-hidden="true">🤝</span><div class="t"><small>${N.length ? "Nueva sustitución" : "Estás cubriendo"}${T.length ? ` · ${N.length ? "de " : "a "}${esc(lista(T))}` : ""}</small><b>${esc(X.slice(0, 4).map(c => capi(c.nombre)).join(" · "))}${X.length > 4 ? ` y ${X.length - 4} más` : ""}</b><span>${esc(X.length === 1 ? `${rangoYo(X[0])} · ${cuandoYo(X[0]).t}` : [...new Set(X.map(rangoYo))].slice(0, 2).join(" · "))}</span>${extra}</div>
        <div class="bt">${N.length ? `<button type="button" class="btn" data-act="cb-visto" data-ids="${esc(N.map(c => c.id).join(","))}">${OK}</button><button type="button" class="btn l" data-act="cb-ir" data-v="cub">Ver</button>` : `<button type="button" class="btn" data-act="cb-ir" data-v="cub">Diseñar y registrar</button>`}</div></div>`;
    }
    if (F.length) h += `<div class="cb-hero lib" role="note"><span class="e" aria-hidden="true">🙋</span><div class="t"><small>Sin sustituto</small><b>${pl(F.length, "cliente libre", "clientes libres")}: ¿puedes tú?</b>${F.map(soltoTx).filter(Boolean).length ? `<span>${esc(F.filter(soltoTx).slice(0, 2).map(c => `${capi(c.nombre)}: ${soltoTx(c)}`).join(" · "))}</span>` : ""}<span>${esc(F.slice(0, 3).map(c => `${capi(c.nombre)} (${rango(c)})`).join(" · "))}${F.length > 3 ? "…" : ""}</span></div><div class="bt"><button type="button" class="btn" data-act="cb-ir" data-v="lib">Ver libres</button></div></div>`;
    if (V.length) h += `<div class="cb-hero lib" role="note"><span class="e" aria-hidden="true">🤝</span><div class="t"><small>Tus sustituciones</small>${V.map(c => avisosDe(c).map(a => `<span>${avisoTx(c, a)}</span>`).join("")).join("")}</div><div class="bt"><button type="button" class="btn" data-act="cb-vale" data-ids="${esc(V.map(c => c.id).join(","))}">Vale</button></div></div>`;
    if (!h) return; if (enHoy) { const d = document.createElement("div"); d.innerHTML = h; if (DMvisDash.trasHoy(d)) return; } const h1 = m.querySelector(":scope > h1"); if (h1) h1.insertAdjacentHTML("afterend", h); else m.insertAdjacentHTML("afterbegin", h);
  }

  const mqM = matchMedia("(max-width:1000px)"); // en el móvil y en el iPad vertical «Sustituciones» no cabe holgado: «Relevos»
  mqM.addEventListener("change", () => insignia());
  function insignia() {
    const b = document.querySelector('#tabs button[data-v="relevos"]'); if (!b) return; const corto = mqM.matches, tx = b.querySelector("span:not([class])"), nom = corto ? "Relevos" : "Sustituciones"; if (tx && tx.textContent !== nom) tx.textContent = nom;
    const lab = corto ? "Relevos, sustituciones" : "Sustituciones"; b.title = "Sustituciones"; const n = nuevas().length + libresParaMi().length; let i = b.querySelector(".cb-badge");
    if (!n) { if (i) i.remove(); b.setAttribute("aria-label", lab); return; }
    if (!i) { i = document.createElement("span"); i.className = "cb-badge"; b.appendChild(i); } i.textContent = n > 9 ? "9+" : String(n); b.setAttribute("aria-label", `${lab}, ${pl(n, "pendiente", "pendientes")}`);
  }

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { if (S.db && !S.noDb && !S.err) { heroes(); decorarVac(); insignia(); } } catch (e) { console.error(e); } return r; }; })(render);
  window.DMcubrir = { grupo, disp, dispDe, dispTx, posibles, mias, libres, nuevas, libre, titular, sust, lineas, todas, acabada, citas, citaTx, citaDe, puestos, ds, dTx, rango, orden, nDias, resto, fechas, sinCita, capi, actual, falta, faltaR, todoFalta, motTx };
})();
