/* ============================================================
   DE MOVEMENT book · cubrir.js — Sustituciones: pestaña propia, aviso al sustituto y clientes libres
   Dos modelos que ya existían y que aquí se ven juntos:
     A) cliente de la app con `relevo` = {titular, sustituto, …} (vacaciones del titular)
     B) cliente provisional tipo "sustitucion" con `sustitucion` = {titular, desde, hasta, …} (su `entrenador` es quien cubre)
   Campos nuevos en `relevo` / `sustitucion`:
     pendiente  = true: sin sustituto, «lo elige el equipo» (sale en Libres)
     asignado / asignadoPor = cuándo y quién puso al sustituto; visto = cuándo pulsó «Lo tengo 👍🏽»
     diasSust   = cuántos días de entreno hay que cubrir (número; solo en `relevo`, B ya tiene `sesiones`)
     dias       = días sueltos [{f: fecha, q: quién lo cubre ("" = quien cubra el resto o libre), por, asignado, visto, s: lo propuso el sustituto}].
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
   - Aviso grande al abrir (.cb-pop) con lo que me asignan y lo que hay libre; tarjeta .cb-hero en Hoy y
     Fases mientras dura. No salta dentro de una sesión ni si hay otra ventana abierta (espera).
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
  const LSK = "dmbook-libres-vistos";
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
  const ds = c => dsDe(R(c)), puestos = c => ds(c).filter(d => d.q), misDias = c => ds(c).filter(d => same(d.q, yo()));
  const nDias = c => Math.max(aDias(esB(c) ? R(c).sesiones : R(c).diasSust), ds(c).length); // 0 = no se sabe
  const resto = c => nDias(c) ? nDias(c) - puestos(c).length : null; // null = no se sabe
  const txDias = c => nDias(c) ? pl(nDias(c), "día", "días") : "";
  const txResto = c => { const n = resto(c); return !n ? "" : puestos(c).length ? `${n === 1 ? "Queda" : "Quedan"} ${n} de ${txDias(c)} por cubrir` : `${txDias(c)} por cubrir`; };
  const quienDia = (c, f) => (ds(c).find(d => d.f === f) || {}).q || sust(c);
  const todoYo = c => same(sust(c), yo()); // el cliente entero (o lo que no tenga otro)
  const dTx = f => String(fmtLong(f)).replace(",", ""), dsTx = L => lista(L.map(f => dTx(f.f || f)));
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
  const claveN = c => c.id + (R(c).asignado || "") + misDias(c).map(d => d.f + (d.asignado || "")).join("");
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
  .cb-pop{text-align:center}
  .cb-pop .cb-big{margin:-4px 0 12px;padding:18px 14px 16px;border-radius:16px;background:var(--cb);color:#fff}
  .cb-pop .cb-big > span{display:block;font-size:44px;line-height:1.1;animation:bdbounce 1.6s ease-in-out infinite}
  .cb-pop .cb-big h2{margin:6px 0 2px;color:#fff;font-size:22px;line-height:1.2}
  .cb-pop .cb-big p{margin:0;font-size:15px;color:#fff}
  body:has(#modal > *) .fabnext{display:none!important} /* «Registrar» flotante tapaba las ventanas */
  .cb-pl{display:grid;gap:8px;text-align:left}
  .cb-pi{border:1px solid var(--line);border-left:5px solid var(--cb);border-radius:12px;padding:10px 12px;background:var(--surface)}
  .cb-pi b{font-size:17px;display:block}
  .cb-pi p{margin:2px 0 0;font-size:14px;line-height:1.4;color:var(--muted);overflow-wrap:anywhere}
  .cb-pi p.cb-al{margin-top:8px;color:var(--ink);font-size:15px}
  .cb-pop .btn,.cb-hero .btn,.cb-card .btn{justify-content:center;text-align:center;gap:6px}
  .cb-pop h3{margin:16px 0 8px;font-size:15px;text-align:left}
  .cb-pop .row{margin-top:16px;gap:8px}
  .cb-pop .row .btn{flex:1;min-height:46px}
  @media (prefers-reduced-motion:reduce){.cb-pop .cb-big > span{animation:none}}
  /* tarjeta fija en Hoy y Fases */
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
  .cb-tabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:0 0 16px}
  .cb-tab{font:inherit;color:var(--ink);background:var(--surface);border:1.5px solid var(--line);border-radius:14px;padding:10px 12px;min-height:64px;cursor:pointer;text-align:left;display:flex;flex-direction:column;justify-content:center;gap:2px}
  .cb-tab b{font-size:15px;line-height:1.2}
  .cb-tab .n{font-family:var(--f-num,inherit);font-size:20px;font-weight:700;line-height:1.1}
  .cb-tab[aria-pressed="true"]{border-color:var(--cb);background:var(--cb-s)}
  .cb-tab[aria-pressed="true"] .n{color:var(--cb-t)}
  .cb-in{margin:0 0 12px;font-size:15px;line-height:1.45;color:var(--muted)}
  .cb-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,400px),1fr));gap:12px;margin:0 0 16px;align-items:start}
  .cb-card{border:1px solid var(--line);border-radius:16px;background:var(--surface);padding:14px;min-width:0}
  .cb-card.new{border:2px solid var(--cb)}
  .cb-hd{display:flex;gap:10px;align-items:flex-start}
  .cb-hd > div{flex:1;min-width:0}
  .cb-hd b{font-size:17px;line-height:1.25;overflow-wrap:anywhere}
  .cb-hd small{display:block;font-size:14px;color:var(--muted);margin-top:2px;line-height:1.4}
  .cb-f{display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;margin-top:6px;font-size:15px;font-weight:600}
  .cb-st{flex:none;font-size:13px;font-weight:700;border-radius:999px;padding:4px 10px;background:var(--cb-s);color:var(--cb-t);white-space:nowrap}
  .cb-st.n{background:var(--cb);color:#fff}
  .cb-st.g{background:var(--surface-2);color:var(--muted)}
  .cb-dt{margin:10px 0 0;padding:0;list-style:none;display:grid;gap:6px;font-size:15px;line-height:1.4}
  .cb-dt li{overflow-wrap:anywhere}
  .cb-dt i{font-style:normal;display:block;font-size:13px;color:var(--muted)}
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
  .cb-ay{margin:6px 0 0;font-size:14px;color:var(--muted)}
  #tabs button[data-v="relevos"]{position:relative}
  #tabs button[data-v="relevos"] .cb-badge{position:absolute;top:2px;right:6px;min-width:17px;height:17px;padding:0 5px;border-radius:9px;background:var(--cb);color:#fff;font-size:11px;font-weight:800;display:grid;place-items:center;line-height:1;box-sizing:border-box}
  /* con 5 pestañas, en pantallas medianas solo la actual lleva texto (la cabecera sigue en una línea) */
  @media (min-width:761px) and (max-width:1279px){
    #tabs.tabs button:not([aria-current="page"]) > span:not([class]){display:none}
    #tabs.tabs button{padding:8px 11px}
    #tabs.tabs button > .cb-badge,#tabs.tabs button > .inc-badge,#tabs.tabs button > .fo-badge{display:grid!important;right:0!important}
    .dmx-teambtn .dmx-tl{display:none}.dmx-teambtn{width:38px;padding:0;justify-content:center}
  }
  @media (min-width:761px) and (max-width:880px){#tabs.tabs button > span:not([class]){display:none}.top .save{display:none}html body .top .top-in{gap:8px}html body .top .top-in > *{margin-left:0;margin-right:0}html body #tabs.tabs button{padding:8px 9px}html body .top .mnu{margin-left:0}}
  @media (max-width:1024px),(pointer:coarse){.cb-s .btn,.cb-lk{min-height:44px}}
  @media (max-width:760px){#tabs button[data-v="relevos"] .cb-badge{top:0;right:calc(50% - 27px)}html body #tabs.tabs button{flex:1 1 auto}.cb-tab{padding:8px 10px}}
  @media (max-width:360px){.cb-tab b{font-size:13px}.cb-tabs{gap:6px}.cb-tab{padding:8px}}
  `;
  document.head.appendChild(st);

  /* ---------- tarjetas ---------- */
  const alertaHtml = r => { const a = etAlerta[r.alerta]; if (!a && !r.alertaTxt) return ""; if (a && a[1] === "v" && !r.alertaTxt) return ""; return `<p class="cb-al ${a ? a[1] : ""}">${a && a[1] !== "v" ? `${a[0]}${r.alertaTxt ? ": " : ""}` : ""}${esc(r.alertaTxt || "")}</p>`; };
  const tipoTxt = c => [c.perfil, faseName(c.fase)].filter(x => x && x !== "—").join(" · ");
  const cab = (c, chip, ra) => `<div class="cb-hd"><div><b>${esc(c.nombre)}</b><small>Cliente de ${esc(titular(c) || "—")}${tipoTxt(c) ? " · " + esc(tipoTxt(c)) : ""}</small><div class="cb-f"><span>${esc(ra || rango(c))}</span>${chip}</div></div></div>`;
  const dato = (t, v) => String(v || "").trim() ? `<li><i>${t}</i>${esc(v)}</li>` : "";
  const informe = c => { const r = R(c); return esB(c)
    ? dato("Sesiones", r.sesiones ? pl(r.sesiones, "sesión", "sesiones") : "") + dato("Informe del titular", r.informe && r.informe.length > 180 ? r.informe.slice(0, 180) + "…" : r.informe)
    : dato("Días que hay que cubrir", txDias(c)) + dato("Disponibilidad", r.disponibilidad) + dato("Objetivo", r.objetivo) + dato("Qué no hacer", r.noHacer); };

  // si cubro al cliente entero: lista de días y horas ya confirmados y botón para apuntar otro
  const filaNo = (c, f, a) => `<li class="x"><span><b>${esc(dTx(f))}</b><small>No viene · ${esc(motTx(a))}</small></span><button type="button" class="btn sm" data-act="cb-nvx" data-id="${esc(c.id)}" data-f="${esc(f)}" aria-label="Al final sí viene el ${esc(dTx(f))}">Al final sí</button></li>`;
  function citasHtml(c) {
    const L = [...misCitas(c), ...misAus(c).filter(a => !citaDe(c, a.f, yo()))].sort((a, b) => a.f.localeCompare(b.f)), n = sinCita(c);
    return `<div class="cb-ct"><b>Día y hora con el cliente</b>${L.length ? `<ul class="cb-ds" aria-label="Días y horas confirmados">${L.map(x => falta(c, x.f, yo()) ? filaNo(c, x.f, falta(c, x.f, yo())) : `<li><span>${esc(dTx(x.f))} · ${esc(x.h)}<small>Confirmado con el cliente</small></span><button type="button" class="btn sm" data-act="cb-cita" data-id="${esc(c.id)}" data-f="${esc(x.f)}" aria-label="Cambiar el ${esc(dTx(x.f))}">Cambiar</button><button type="button" class="btn sm" data-act="cb-nv" data-id="${esc(c.id)}" data-f="${esc(x.f)}" aria-label="${esc(capi(c.nombre))} no viene el ${esc(dTx(x.f))}">No viene</button></li>`).join("")}</ul>` : ""}
      ${n ? `<p class="cb-ay">${L.length ? `${n === 1 ? "Falta" : "Faltan"} ${pl(n, "día", "días")} por apuntar.` : "Apúntalo cuando lo confirmes con el cliente. No hace falta que sea ahora."}</p>` : ""}
      <button type="button" class="btn sm" data-act="cb-cita" data-id="${esc(c.id)}">+ ${L.length ? "Apuntar otro día" : "Apuntar día y hora"}</button> <button type="button" class="btn sm" data-act="cb-nv" data-id="${esc(c.id)}">No viene</button></div>`;
  }
  function tarjetaMia(c) {
    const q = cuandoYo(c), n = nueva(c), todo = todoYo(c), D = misDias(c), otros = puestos(c).filter(d => !same(d.q, yo())); const T = today();
    const P = sessionsOf(c.id).filter(s => s.estado === "plan" && s.fecha >= addDays(T, -7) && (same(quienDia(c, s.fecha), yo()) || (!quienDia(c, s.fecha) && same(s.creadaPor, yo())))).sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(0, 3);
    const ses = P.map(s => `<div class="cb-s"><span>${esc(s.fecha === T ? "Hoy" : fmtLong(s.fecha))}<small>${esc(s.plantilla || (s.fecha < T ? "Sin registrar" : "Preparada"))}</small></span>
      <button type="button" class="btn sm" data-act="open-session" data-id="${esc(s.id)}" data-mode="disenar" aria-label="Diseñar la sesión del ${esc(fmt(s.fecha))} de ${esc(capi(c.nombre))}">Diseñar</button>
      <button type="button" class="btn sm primary" data-act="open-session" data-id="${esc(s.id)}" data-mode="registrar" aria-label="Registrar la sesión del ${esc(fmt(s.fecha))} de ${esc(capi(c.nombre))}">Registrar</button></div>`).join("");
    return `<article class="cb-card${n ? " new" : ""}">${cab(c, n ? `<span class="cb-st n">Nueva</span>` : `<span class="cb-st">${esc(q.t)}</span>`, rangoYo(c))}
      ${alertaHtml(R(c))}<ul class="cb-dt">${informe(c)}</ul>
      ${todo ? citasHtml(c) : `<ul class="cb-ds" aria-label="Tus días">${D.map(d => { const x = citaDe(c, d.f, yo()), a = falta(c, d.f, yo()); return a ? filaNo(c, d.f, a) : `<li><span>${esc(dTx(d.f))}${x ? ` · ${esc(x.h)}` : ""}<small>${x ? "Confirmado con el cliente" : "Falta la hora"}</small></span><button type="button" class="btn sm" data-act="cb-cita" data-id="${esc(c.id)}" data-f="${esc(d.f)}" aria-label="${x ? "Cambiar" : "Poner"} la hora del ${esc(dTx(d.f))}">${x ? "Cambiar" : "Poner hora"}</button><button type="button" class="btn sm" data-act="cb-nv" data-id="${esc(c.id)}" data-f="${esc(d.f)}" aria-label="${esc(capi(c.nombre))} no viene el ${esc(dTx(d.f))}">No viene</button>${d.f >= T ? `<button type="button" class="btn sm" data-act="cb-sd" data-id="${esc(c.id)}" data-f="${esc(d.f)}" aria-label="No puedo cubrir el ${esc(dTx(d.f))}">No puedo</button>` : ""}</li>`; }).join("")}</ul>`}
      ${otros.length ? `<p class="cb-no">${esc(otros.map(d => { const x = citaDe(c, d.f, d.q); return `${dTx(d.f)}${falta(c, d.f, d.q) ? " (no viene)" : x ? ` a las ${x.h}` : ""}: ${capi(d.q)}`; }).join(" · "))}</p>` : ""}
      ${ses ? `<div class="cb-ss">${ses}</div>` : `<p class="cb-no">Aún no tiene ninguna sesión preparada.</p>`}
      <div class="cb-bt">${n ? `<button type="button" class="btn primary" data-act="cb-visto" data-id="${esc(c.id)}">${OK}</button>` : ""}<button type="button" class="btn${ses || n ? "" : " primary"}" data-act="cb-nueva" data-id="${esc(c.id)}">${ses ? "Diseñar otra" : "Diseñar sesión"}</button><button type="button" class="btn" data-act="open-client" data-id="${esc(c.id)}">Ver ficha</button>${esB(c) ? "" : `<button type="button" class="btn" data-act="rv-open" data-id="${esc(c.id)}">Informe</button>`}</div>
      ${todo ? `<div class="cb-bt" style="margin-top:8px"><button type="button" class="btn" data-act="cb-nopuedo" data-id="${esc(c.id)}">🙋 Ya no puedo cubrirlo</button></div>` : libre(c) ? `<button type="button" class="cb-lk" data-act="cb-ir" data-v="lib">${esc(txResto(c) || "Faltan días por cubrir")}: ver en Libres</button>` : ""}</article>`;
  }
  function tarjetaLibre(c) {
    const r = R(c), mio = same(titular(c), yo()), D = ds(c), P = puestos(c), n = resto(c), T = today(), sinFecha = !nDias(c) || nDias(c) > D.length;
    const filas = D.map(d => `<li><span>${esc(dTx(d.f))}<small>${d.q ? (same(d.q, yo()) ? "Lo cubres tú" : `Lo cubre ${esc(capi(d.q))}`) : d.f < T ? "Ya ha pasado" : "Libre"}</small></span>${!d.q && !mio && d.f >= T ? `<button type="button" class="btn sm" data-act="cb-dia" data-id="${esc(c.id)}" data-f="${esc(d.f)}" aria-label="Me quedo el ${esc(dTx(d.f))}">Me quedo este día</button>` : ""}</li>`).join("");
    return `<article class="cb-card">${cab(c, `<span class="cb-st">${esc(cuando(c).t)}</span>`)}
      ${soltoTx(c) ? `<p class="cb-no" style="font-weight:600;color:var(--ink)">${esc(soltoTx(c))}. ¿Puedes tú?</p>` : ""}${alertaHtml(r)}<ul class="cb-dt">${informe(c) || `<li><i>Disponibilidad</i>Sin indicar</li>`}</ul>
      ${filas ? `<ul class="cb-ds" aria-label="Días por cubrir">${filas}</ul>` : ""}${P.length && txResto(c) ? `<p class="cb-no">${esc(txResto(c))}${sinFecha && D.length ? " (sin fecha elegida)" : ""}.</p>` : ""}
      <div class="cb-bt">${mio ? `<span class="cb-no" style="flex:1 1 100%;margin:0">Es tu cliente. Espera a que alguien se lo quede.</span><button type="button" class="btn" data-act="${esB(c) ? "open-client" : "rv-open"}" data-id="${esc(c.id)}">Cambiar o asignar</button>`
        : `<button type="button" class="btn primary" data-act="cb-coger" data-id="${esc(c.id)}">🙋 ${P.length ? (n === 1 ? "Me quedo el que falta" : "Me quedo lo que falta") : n > 1 ? `Me quedo los ${n} días` : "Me lo quedo"}</button>${sinFecha && n !== 1 ? `<button type="button" class="btn" data-act="cb-elegir" data-m="coger" data-id="${esc(c.id)}">Solo algunos días</button>` : ""}<button type="button" class="btn" data-act="open-client" data-id="${esc(c.id)}">Ver ficha</button>`}</div></article>`;
  }

  /* ---------- la página ---------- */
  const vacBase = viewRelevos;
  const actual = () => S.rvw || (mias().some(c => !acabadaYo(c)) ? "cub" : libresParaMi().length ? "lib" : "vac");
  const misRel = () => todas().filter(c => !esB(c) && same(titular(c), yo()));
  viewRelevos = function () {
    const v = actual(), M = mias(), ya = M.filter(c => !acabadaYo(c)), fin = M.filter(acabadaYo).reverse(), Lb = libres(), V = misRel();
    const tab = (k, n, t) => `<button type="button" class="cb-tab" data-act="rvw" data-v="${k}" aria-pressed="${v === k}"><span class="n">${n}</span><b>${t}</b></button>`;
    let h = "";
    if (v === "cub") {
      const N = ya.filter(nueva), O = [...N, ...ya.filter(c => !N.includes(c))];
      h = `${ya.length ? `<p class="cb-in">Diseña y registra desde aquí. Al terminar, rellena el registro de vuelta para el titular.</p><div class="cb-list">${O.map(tarjetaMia).join("")}</div>` : `<div class="cb-vac"><b>Ahora no cubres a nadie</b>${libresParaMi().length ? `Hay ${pl(libresParaMi().length, "cliente libre", "clientes libres")} esperando sustituto.` : "Cuando un compañero te deje un cliente, lo verás aquí."}</div>`}
        ${fin.length ? `<details class="cb-mas"${fin.some(c => !esB(c) && !nadaMio(c) && !String(R(c).vuelta || "").trim()) ? " open" : ""}><summary>Terminadas (${fin.length})</summary>${fin.map(c => { const no = nadaMio(c); if (no) return `<div class="cb-r"><span><b>${esc(c.nombre)}</b><small>Cliente de ${esc(titular(c) || "—")} · ${esc(rangoYo(c))}<br>No viene · ${esc(motTx(no))}</small></span>${acabada(c) ? "" : `<button type="button" class="btn sm" data-act="cb-nvx" data-id="${esc(c.id)}">Al final sí viene</button>`}</div>`; const hay = String(R(c).vuelta || R(c).informeFinal || "").trim(); return `<div class="cb-r"><span><b>${esc(c.nombre)}</b><small>Cliente de ${esc(titular(c) || "—")} · ${esc(rangoYo(c))}${hay ? " · registro de vuelta hecho" : ""}</small></span><button type="button" class="btn sm${hay || esB(c) ? "" : " primary"}" data-act="${esB(c) ? "open-client" : "rv-open"}" data-id="${esc(c.id)}">${hay ? "Ver" : esB(c) ? "Abrir ficha" : "Registro de vuelta"}</button></div>`; }).join("")}</details>` : ""}
        <button type="button" class="btn" data-act="sust-new">+ Cliente de sustitución</button>
        <p class="cb-ay">Para un cliente que todavía no está en la app.</p>`;
    } else if (v === "lib") {
      h = `${Lb.length ? `<p class="cb-in">Clientes sin sustituto. Quédate con el cliente entero o solo con los días que te encajen.</p><div class="cb-list">${Lb.map(tarjetaLibre).join("")}</div>` : `<div class="cb-vac"><b>No hay clientes libres</b>Todo está cubierto. Para dejar uno aquí, en «Mis vacaciones» elige «Lo elige el equipo» como sustituto.</div>`}
${window.DMequipo ? `<button type="button" class="cb-lk" data-act="rvw" data-v="eq">Ver quién cubre a cada cliente</button>` : ""}`;
    } else if (v === "eq" && window.DMequipo) {
      h = DMequipo.html();
    } else {
      const g = S.rvw; S.rvw = "vac"; let t = ""; try { t = vacBase(); } finally { S.rvw = g; }
      const i = t.indexOf('<ol class="rvw-steps">'); h = i >= 0 ? t.slice(i) : t;
    }
    return `<div class="viewhead rvview"><div><h1>Sustituciones</h1></div></div>
      <div class="cb-tabs" role="group" aria-label="Qué quieres ver">${tab("cub", ya.length, "Cubro yo")}${tab("lib", Lb.length, "Libres")}${tab("vac", V.length, "Mis vacaciones")}${window.DMequipo ? tab("eq", DMequipo.n(), "Equipo") : ""}</div>${h}`;
  };
  // en «Mis vacaciones»: estado de cada cliente y «dejar libres» a todos los que faltan
  function decorarVac() {
    if (S.view !== "relevos" || actual() !== "vac") return; const m = document.getElementById("main"); if (!m) return;
    m.querySelectorAll(".rvrow[data-id]").forEach(b => { const c = S.clients[b.dataset.id]; if (!c || !c.relevo) return; const r = c.relevo;
      const sm = b.querySelector(".rvnm small"); if (sm && !sm.dataset.cbd) { sm.dataset.cbd = "1"; const Q = sust(c) ? citas(c) : []; sm.textContent = `${txDias(c) || "Faltan los días"} · ${Q.length ? `Agendado: ${Q.map(x => citaTx(x) + (falta(c, x.f, x.q) ? " (no viene)" : "")).join(", ")}` : sm.textContent}`; }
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
      if (r.dias) r.dias = r.dias.map(d => same(d.q, yo()) && d.f >= today() ? { f: d.f } : d); // también mis días con fecha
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
    const { id, m, sel } = S.cbD, c = S.clients[id]; if (!c) return; const D = ds(c), T = today(), cerrado = nDias(c) && D.length >= nDias(c);
    const L = [...new Set([...(cerrado ? [] : rangoLab(c, true)), ...D.map(d => d.f)])].filter(f => f >= T && !(D.find(d => d.f === f) || {}).q).sort(); const n = resto(c);
    modal(`<div class="cb-hoja"><h2>¿Qué días puedes cubrir a ${esc(capi(c.nombre))}?</h2>
      <p class="cb-in">${esc([txResto(c), R(c).disponibilidad].filter(Boolean).join(" · ") || "Marca los días que te encajen.")}</p>
      ${L.length ? `<div class="cb-dg" role="group" aria-label="Días">${L.map(f => `<button type="button" data-act="cb-dtog" data-f="${esc(f)}" aria-pressed="${sel.includes(f)}">${esc(dTx(f))}</button>`).join("")}</div>` : `<p class="cb-in">No quedan días por elegir.</p>`}
      <p class="cb-ay">Los días que no marques quedan libres para otro entrenador.</p>
      <div class="row" style="margin-top:14px"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" id="cb-dok" data-act="cb-dok" disabled>Elige los días</button></div></div>`);
    void m; void n;
  }
  A["cb-dtog"] = el => {
    const X = S.cbD, f = el.dataset.f, c = S.clients[X.id], n = resto(c); const i = X.sel.indexOf(f);
    if (i >= 0) X.sel.splice(i, 1); else { if (n && X.sel.length >= n) { toast(n === 1 ? "Solo hay 1 día por cubrir" : `Solo hay ${n} días por cubrir`); return; } X.sel.push(f); }
    el.setAttribute("aria-pressed", String(i < 0)); const b = document.getElementById("cb-dok"), k = X.sel.length; if (b) { b.disabled = !k; b.textContent = k ? `Cubro ${pl(k, "día", "días")}` : "Elige los días"; }
  };
  A["cb-dok"] = () => { const X = S.cbD; if (!X || !X.sel.length) return; const F = [...X.sel].sort(), c = S.clients[X.id]; closeModal();
    if (X.m === "dejar" && resto(c) && F.length >= resto(c)) { toast("Son todos sus días: lo sigues cubriendo entero"); return; }
    return tomarDias(X.id, F, X.m); };
  A["cb-sd"] = async el => { // devolver un día
    const id = el.dataset.id, f = el.dataset.f, c0 = S.clients[id]; if (!c0) return; const sv = await delServidor(id); if (sv) S.clients[id] = sv;
    const ant = copia(ds(S.clients[id]).find(d => d.f === f) || {}); if (!same(ant.q, yo())) { render(); return; } const cAnt = citaDe(S.clients[id], f, yo()), pe = R(S.clients[id]).pendiente, so = R(S.clients[id]).soltado, av = copia(R(S.clients[id]).avisosDia || []);
    await poner(id, (c, r) => { quitaDia(r, f); if (cAnt) { r.citas = (r.citas || []).filter(x => !(x.f === f && same(x.q, yo()))); if (!r.citas.length) delete r.citas; } if (!sust(c)) { r.pendiente = true; r.libreDesde = new Date().toISOString(); r.soltado = { por: yo(), fecha: today(), f: [f] }; } quitaAvisoCita(r, f); avisaDia(r, "soltado", [f]); });
    render(); toastUndo(`El ${dTx(f)} de ${capi(c0.nombre)} queda libre. Avisamos al equipo`, async () => { await poner(id, (c, r) => { if (!(ds(c).find(d => d.f === f) || {}).q) { ponDia(r, f, ant); if (cAnt) r.citas = [...(r.citas || []), cAnt]; } if (!pe) delete r.pendiente; if (so) r.soltado = so; else delete r.soltado; r.avisosDia = av; if (!r.avisosDia.length) delete r.avisosDia; }); render(); });
  };
  /* ---------- día y hora confirmados ---------- */
  A["cb-cita"] = el => {
    const c = S.clients[el.dataset.id]; if (!c) return; const f0 = el.dataset.f || "", x = f0 && citaDe(c, f0, yo()); S.cbH = { id: c.id, f0, hay: !!x };
    const D = ds(c), F = rangoLab(c, true).filter(f => f === f0 || (!misCitas(c).some(y => y.f === f) && !(D.find(d => d.f === f && d.q && !same(d.q, yo())))));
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
    const F = todo && n > 1 ? [...new Set([...D, ...rangoLab(c, true).filter(f => !falta(c, f, yo()) && !puestos(c).some(d => d.f === f && !same(d.q, yo())))])].sort() : D;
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
    const dp = document.getElementById("rv-disp"), lb = dp && dp.closest("label"); // casilla: cuántos días hay que cubrir
    if (lb) lb.insertAdjacentHTML("beforebegin", `<div class="rvsec"><label class="rvlab" for="rv-dias">¿Cuántos días necesita sustitución?</label>
      <div class="cb-dias"><button type="button" data-act="cb-dias" data-v="-1" aria-label="Un día menos">−</button><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" id="rv-dias" autocomplete="off" placeholder="0" value="${nDias(c) || ""}" aria-describedby="rv-dias-ay"><button type="button" data-act="cb-dias" data-v="1" aria-label="Un día más">+</button></div>
      <p class="cb-ay" id="rv-dias-ay" style="margin:0">Los días de entreno que hay que cubrir, no los de vacaciones.</p><div id="rv-dd"></div></div>`);
    S.rvForm.dias = ds(c).map(d => ({ f: d.f, q: d.q || "", q0: d.q || "" })); S.rvForm.ini = S.rvForm.dias.map(d => d.f); pintaDd();
    return r;
  })(A["rv-open"]);
  A["cb-dias"] = el => { const i = document.getElementById("rv-dias"); if (!i) return; const k = S.rvForm.dias.length, n = aDias(i.value) + (+el.dataset.v); if (n < k) { toast("Quita antes uno de los días marcados"); return; } i.value = Math.max(0, Math.min(MAXD, n)) || ""; };
  // qué días son y, si hace falta, quién cubre cada uno
  function pintaDd() {
    const z = document.getElementById("rv-dd"), c = S.clients[S.rvId]; if (!z || !c) return; const D = S.rvForm.dias, F = fechas(c);
    const L = [...new Set([...(F.d ? rangoLab(c) : []), ...D.map(d => d.f)])].sort(); const eq = [...new Set([...ENTRENADORES, ...D.map(d => d.q)])].filter(n => n && !same(n, titular(c)));
    z.innerHTML = `<div class="rvlab" id="rv-dd-l" style="margin:10px 0 6px">¿Qué días son?</div>${L.length ? `<div class="cb-dg" role="group" aria-labelledby="rv-dd-l">${L.map(f => `<button type="button" data-act="rv-dtog" data-f="${esc(f)}" aria-pressed="${D.some(d => d.f === f)}">${esc(dTx(f))}</button>`).join("")}</div>` : ""}
      <p class="cb-ay" style="margin:6px 0 0">${L.length ? "Márcalos y cada entrenador podrá quedarse solo con los que le encajen." : "Pon tus fechas de vacaciones en «Mis vacaciones» para poder marcarlos."}</p>
      ${D.length ? `<ul class="cb-ds" aria-label="Quién cubre cada día">${D.map(d => `<li><span>${esc(dTx(d.f))}</span><select data-cbq="${esc(d.f)}" aria-label="Quién cubre el ${esc(dTx(d.f))}"><option value="">Quien elijas arriba</option>${eq.map(n => `<option value="${esc(n)}"${same(n, d.q) ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></li>`).join("")}</ul>` : ""}`;
  }
  A["rv-dtog"] = el => {
    const D = S.rvForm.dias, f = el.dataset.f, i = D.findIndex(d => d.f === f), n = document.getElementById("rv-dias"), v = aDias(n && n.value), k = D.length;
    if (i >= 0) { D.splice(i, 1); if (n && v === k) n.value = D.length || ""; } else { D.push({ f, q: "", q0: "" }); D.sort((a, b) => a.f.localeCompare(b.f)); if (n && v < D.length) n.value = D.length; }
    pintaDd(); const b = document.querySelector(`#rv-dd [data-act="rv-dtog"][data-f="${f}"]`); if (b) b.focus({ preventScroll: true });
  };
  document.addEventListener("change", ev => { const t = ev.target, f = t && t.dataset && t.dataset.cbq; if (!f || !S.rvForm || !S.rvForm.dias) return; const d = S.rvForm.dias.find(x => x.f === f); if (d) d.q = t.value; });
  // junta lo que has tocado tú con lo que hayan cogido otros mientras tenías la ficha abierta
  function leeDias(r, a) {
    if (!S.rvForm || !S.rvForm.dias) return; const cur = dsDe(a), F = S.rvForm.dias, h = new Date().toISOString();
    const L = F.map(d => { const x = cur.find(y => y.f === d.f); if (d.q === d.q0) return x ? copia(x) : { f: d.f }; return d.q ? { f: d.f, q: d.q, por: yo(), asignado: h } : { f: d.f }; });
    cur.forEach(x => { if (!S.rvForm.ini.includes(x.f) && !L.some(y => y.f === x.f)) L.push(copia(x)); });
    if (L.length) { r.dias = L.sort((p, q) => p.f.localeCompare(q.f)); r.diasSust = Math.max(aDias(r.diasSust), L.length); } else delete r.dias;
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

  /* ---------- tarjeta en Hoy y Fases ---------- */
  function heroes() {
    const m = document.getElementById("main"); if (!m) return; m.querySelectorAll(":scope > .cb-hero").forEach(x => x.remove());
    if (S.view !== "hoy" && S.view !== "panel") return;
    const L = mias().filter(c => !acabadaYo(c) && (nueva(c) || cuandoYo(c).k !== "prox" || (todoYo(c) ? dias(today(), fechas(c).d) : cuandoYo(c).n) <= 7)), N = L.filter(nueva), F = libresParaMi(), V = avisosTit(); let h = "";
    if (L.length) {
      const X = N.length ? N : L; const T = [...new Set(X.map(c => titular(c)).filter(Boolean))];
      const Q = N.length ? [] : X.flatMap(c => misCitas(c).filter(x => x.f >= today() && !falta(c, x.f, yo())).map(x => ({ c, x }))).sort((a, b) => (a.x.f + a.x.h).localeCompare(b.x.f + b.x.h)), SC = N.length ? 0 : X.filter(sinCita).length;
      const extra = [Q.slice(0, 3).map(({ c, x }) => `${X.length > 1 ? capi(c.nombre) + ": " : ""}${citaTx(x)}`).join(" · "), SC ? (X.length === 1 ? "Falta apuntar día y hora" : `Sin día y hora: ${pl(SC, "cliente", "clientes")}`) : ""].filter(Boolean).map(t => `<span>${esc(t.replace(/^./, m => m.toUpperCase()))}</span>`).join("");
      h += `<div class="cb-hero" role="note"><span class="e" aria-hidden="true">🤝</span><div class="t"><small>${N.length ? "Nueva sustitución" : "Estás cubriendo"}${T.length ? ` · ${N.length ? "de " : "a "}${esc(lista(T))}` : ""}</small><b>${esc(X.slice(0, 4).map(c => capi(c.nombre)).join(" · "))}${X.length > 4 ? ` y ${X.length - 4} más` : ""}</b><span>${esc(X.length === 1 ? `${rangoYo(X[0])} · ${cuandoYo(X[0]).t}` : [...new Set(X.map(rangoYo))].slice(0, 2).join(" · "))}</span>${extra}</div>
        <div class="bt">${N.length ? `<button type="button" class="btn" data-act="cb-visto" data-ids="${esc(N.map(c => c.id).join(","))}">${OK}</button><button type="button" class="btn l" data-act="cb-ir" data-v="cub">Ver</button>` : `<button type="button" class="btn" data-act="cb-ir" data-v="cub">Diseñar y registrar</button>`}</div></div>`;
    }
    if (F.length) h += `<div class="cb-hero lib" role="note"><span class="e" aria-hidden="true">🙋</span><div class="t"><small>Sin sustituto</small><b>${pl(F.length, "cliente libre", "clientes libres")}: ¿puedes tú?</b>${F.map(soltoTx).filter(Boolean).length ? `<span>${esc(F.filter(soltoTx).slice(0, 2).map(c => `${capi(c.nombre)}: ${soltoTx(c)}`).join(" · "))}</span>` : ""}<span>${esc(F.slice(0, 3).map(c => `${capi(c.nombre)} (${rango(c)})`).join(" · "))}${F.length > 3 ? "…" : ""}</span></div><div class="bt"><button type="button" class="btn" data-act="cb-ir" data-v="lib">Ver libres</button></div></div>`;
    if (V.length) h += `<div class="cb-hero lib" role="note"><span class="e" aria-hidden="true">🤝</span><div class="t"><small>Tus sustituciones</small>${V.map(c => avisosDe(c).map(a => `<span>${avisoTx(c, a)}</span>`).join("")).join("")}</div><div class="bt"><button type="button" class="btn" data-act="cb-vale" data-ids="${esc(V.map(c => c.id).join(","))}">Vale</button></div></div>`;
    if (!h) return; const h1 = m.querySelector(":scope > h1"); if (h1) h1.insertAdjacentHTML("afterend", h); else m.insertAdjacentHTML("afterbegin", h);
  }

  /* ---------- aviso que salta ---------- */
  const yaVisto = () => { try { return JSON.parse(localStorage.getItem(LSK) || "[]"); } catch (e) { return []; } };
  const claveLibre = c => `${yo()}|${c.id}|${R(c).libreDesde || fechas(c).d}`;
  const saltado = new Set(); let tS = 0; const programar = (ms = 1800) => { clearTimeout(tS); tS = setTimeout(saltar, ms); };
  function saltar() {
    if (!yo() || !S.clients || !Object.keys(S.clients).length) return;
    const vl = yaVisto(); const N = nuevas().filter(c => !saltado.has(claveN(c))), F = libresParaMi().filter(c => !vl.includes(claveLibre(c)));
    if (!N.length && !F.length) return;
    if (!["hoy", "panel", "clientes", "relevos", "comunidad"].includes(S.view)) return; // dentro de una sesión o ficha no se interrumpe
    const mo = document.getElementById("modal"); if (!mo || mo.innerHTML.trim()) return programar(2000);
    N.forEach(c => saltado.add(claveN(c)));
    if (F.length) try { localStorage.setItem(LSK, JSON.stringify([...vl, ...F.map(claveLibre)].slice(-200))); } catch (e) {}
    const item = (c, lib) => { const yoD = !lib && misDias(c).length; return `<div class="cb-pi"><b>${esc(capi(c.nombre))}</b><p>De ${esc(titular(c) || "—")} · ${esc(yoD ? rangoYo(c) : rango(c))} · ${esc((yoD ? cuandoYo(c) : cuando(c)).t)}</p>${txDias(c) || R(c).disponibilidad ? `<p>${esc([yoD && !todoYo(c) ? `Solo ${pl(misDias(c).length, "día", "días")} de ${nDias(c)}` : txResto(c), R(c).disponibilidad].filter(Boolean).join(" · "))}</p>` : ""}${soltoTx(c) ? `<p style="font-weight:600;color:var(--ink)">${esc(soltoTx(c))}</p>` : ""}${alertaHtml(R(c))}</div>`; };
    const T = [...new Set(N.map(titular).filter(Boolean))];
    modal(`<div class="cb-pop"><div class="cb-big"><span aria-hidden="true">${N.length ? "🤝" : "🙋"}</span><h2>${N.length ? `Te toca cubrir a ${pl(N.length, "cliente", "clientes")}` : `${pl(F.length, "cliente busca", "clientes buscan")} sustituto`}</h2><p>${N.length ? (T.length ? `De ${esc(lista(T))}` : "Sustitución nueva") : "Quédate con los que te encajen por horario."}</p></div>
      ${N.length ? `<div class="cb-pl">${N.map(c => item(c)).join("")}</div>` : ""}${F.length ? `${N.length ? `<h3>Y ${F.length === 1 ? "hay 1 cliente libre" : `hay ${F.length} clientes libres`}</h3>` : ""}<div class="cb-pl">${F.slice(0, 4).map(c => item(c, true)).join("")}</div>${F.length > 4 ? `<p class="cb-ay">Y ${F.length - 4} más.</p>` : ""}` : ""}
      <div class="row">${N.length ? `<button type="button" class="btn" data-act="cb-ir" data-v="cub">Ver sustituciones</button><button type="button" class="btn primary" data-act="cb-visto" data-ids="${esc(N.map(c => c.id).join(","))}">${OK}</button>` : `<button type="button" class="btn" data-act="modal-close">Ahora no</button><button type="button" class="btn primary" data-act="cb-ir" data-v="lib">Ver libres</button>`}</div></div>`);
  }

  const mqM = matchMedia("(max-width:760px)"); // en la barra del móvil «Sustituciones» no cabe holgado: «Relevos»
  mqM.addEventListener("change", () => insignia());
  function insignia() {
    const b = document.querySelector('#tabs button[data-v="relevos"]'); if (!b) return; const corto = mqM.matches, tx = b.querySelector("span:not([class])"), nom = corto ? "Relevos" : "Sustituciones"; if (tx && tx.textContent !== nom) tx.textContent = nom;
    const lab = corto ? "Relevos, sustituciones" : "Sustituciones"; b.title = "Sustituciones"; const n = nuevas().length + libresParaMi().length; let i = b.querySelector(".cb-badge");
    if (!n) { if (i) i.remove(); b.setAttribute("aria-label", lab); return; }
    if (!i) { i = document.createElement("span"); i.className = "cb-badge"; b.appendChild(i); } i.textContent = n > 9 ? "9+" : String(n); b.setAttribute("aria-label", `${lab}, ${pl(n, "pendiente", "pendientes")}`);
  }

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { if (S.db && !S.noDb && !S.err) { heroes(); decorarVac(); insignia(); programar(); } } catch (e) { console.error(e); } return r; }; })(render);
  window.DMcubrir = { mias, libres, nuevas, libre, titular, sust, saltar, todas, acabada, citas, citaTx, citaDe, puestos, ds, dTx, rango, orden, nDias, resto, fechas, sinCita, capi, actual, falta, faltaR, todoFalta, motTx };
})();
