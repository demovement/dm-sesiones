/* centro.js — «Centro»: el día del equipo para quien administra (fase 3 de UX). Se carga justo antes de arrastre.js.
   En Hoy, solo admins: «Mi día | Centro» (`.ce-seg`, `S.ce`, no se guarda: la app abre siempre en Mi día). Centro es un bloque `.ce`
   dentro de #main y `body.ce-on` esconde el resto de Hoy. Cuenta a TODO el equipo, no a los de «Clientes de». Apartados, además de «Clientes sin venir» (lo calcula inactivos.js):
   1 Actúa hoy (`actua`): sustituciones sin cubrir que empiezan en 2 días o menos, incidencias sin pasar a Notion (DMinc) y cuentas por
     aprobar (DM.porAprobar). 2 Se está quedando atrás (`atras`): listas plegadas (`S.ceAb`). 3 El equipo (`equipo`): alfabético, sin ranking. 4 Tendencias (`tendencias`): 4 semanas completas frente a las 4 de antes, sin colores de bueno o malo. «Elegir bloques» (`ce-bl`, `ocultos`).
   Al final, el aviso de la copia de seguridad (`copia`), en «Mi día». Lo demás solo lee: cada botón lleva a la pantalla o la hoja que ya existía. Se repasa cada 3 s mientras se ve (`repasa`).
   Quitarlo de index.html lo revierte. Pruebas: datos-privados/_centro.js (`__centro()`). */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined" || typeof render !== "function" || !window.DMcubrir || !window.DMequipo) return;
  const C = window.DMcubrir, T0 = Date.now(), MAX = 8, PRONTO = 2;
  S.ce = false; S.ceAb = {};
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const nrm = x => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase(), same = (a, b) => !!nrm(a) && nrm(a) === nrm(b);
  const adm = () => typeof dmAdmin === "function" && dmAdmin(), yo = () => (window.dmYo ? dmYo() : "") || "";
  const dias = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  const hace = f => { const n = dias(f, today()); return n < 1 ? "hoy" : n === 1 ? "ayer" : `hace ${n} días`; };
  const en = f => { const n = dias(today(), f); return n < 0 ? `empezó ${hace(f)}` : n === 0 ? "empieza hoy" : n === 1 ? "empieza mañana" : `empieza el ${C.dTx(f)}`; };
  const cap = c => C.capi(c.nombre || "Sin nombre"), de = q => q ? `de ${q}` : "sin entrenador";
  const I = d => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const OJO = I('<path d="M12 3 2 20h20zM12 10v4M12 17h.01"/>'), REL = I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), OK = I('<path d="m5 12 5 5 9-10"/>');

  /* ---------- estilos ---------- */
  const st = document.createElement("style"); st.id = "ce-css";
  st.textContent = `
  body.ce-on #main > :not(.ce):not(.ce-seg){display:none!important}
  .ce-seg{display:flex;max-width:420px;margin:0 0 16px;border:1px solid var(--ink);border-radius:12px;overflow:hidden}
  .ce-seg button{flex:1;min-height:46px;border:0;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:650;cursor:pointer}
  .ce-seg button[aria-pressed="true"]{background:var(--ink);color:var(--surface)}
  .ce :focus-visible,.ce-seg :focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
  /* un solo texto grande: «Actúa hoy»; lo demás, 15 y 13 */
  .ce h1{font-size:15px;font-weight:600;color:var(--muted);margin:0}
  .ce #ce-1{font-size:26px;font-weight:700;line-height:1.2}
  .ce h1 + p{margin-top:0}
  .ce p{margin:4px 0 0;font-size:15px;color:var(--muted);line-height:1.45}
  /* cuadrícula: «Actúa hoy» a todo el ancho; debajo, un dato por tarjeta (.bt, visual-dash.js) y el equipo */
  .ce-b{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;margin-top:16px}
  .ce-c{min-width:0;border:1px solid var(--line);border-radius:12px;background:var(--surface);overflow:hidden}
  .ce-c.ya{border:2px solid var(--accent)}
  .ce-c > header{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;padding:12px 16px 8px}
  .ce-c > p{padding:0 16px 16px}
  .ce-c > header.cab{flex-wrap:nowrap;gap:12px;padding:16px 16px 0}
  .ce-todo:not(.ce-c) > .cab .cab-i{background:var(--surface)}
  .ce-h{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 16px}.ce-h .btn{min-height:44px}.ce-h .btn small{margin-left:4px;font-size:13px;color:var(--muted)}
  .ce p.ce-tp{margin:0;padding:0 16px;font-size:13px}.ce-k{display:inline-block;width:12px;height:12px;border-radius:3px;background:var(--ce-an);vertical-align:-1px}.ce-k.on{background:var(--accent)}
  .ce-td{list-style:none;margin:0;padding:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,208px),1fr));gap:24px}
  .ce-td b{display:block;font-size:15px;font-weight:650}.ce-td p{margin:4px 0 8px}.ce-td .n{font-size:20px;font-weight:700;color:var(--ink);font-variant-numeric:tabular-nums}.ce-td p small{font-size:13px}
  .ce-bs{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;height:48px;align-items:end;border-bottom:1px solid var(--line)}.ce-bs span{height:100%;display:flex;align-items:flex-end}.ce-bs i{display:block;width:100%;border-radius:4px 4px 0 0;background:var(--ce-an)}.ce-bs i.on{background:var(--accent)}
  .ce-df{display:flex;align-items:center;gap:4px;margin-top:8px;font-size:13px;color:var(--ink)}
  .ce-el > div:not(.row){display:grid}.ce-el div > label{display:flex;width:100%;margin:0;align-items:center;gap:12px;min-height:44px;font-size:15px;cursor:pointer}.ce-el label + label{border-top:1px solid var(--line)}.ce-el input{width:20px;height:20px;margin:0;flex:none}.ce-el .row{margin-top:16px}
  .ce-l{list-style:none;margin:0;padding:0 4px 4px}
  .ce-l > li + li,.ce-ld > li + li{border-top:1px solid var(--line)}
  .bt-d .ce-ld,.bt-d ul{list-style:none;margin:0;padding:0}
  .bt-d li + li{border-top:1px solid var(--line)}
  .bt-d > p{padding:8px 12px;margin:0}
  .ce-eq{list-style:none;margin:0;padding:0 8px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:0 8px}
  .ce-eq > li > *{height:100%;align-items:flex-start;padding:12px 8px;border-radius:8px}
  .ce-av{flex:none;align-self:flex-start;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent);font-size:15px;font-weight:700}
  .ce-pie{display:flex;flex-wrap:wrap;gap:8px;padding:8px 16px 16px} .ce-pie .btn{min-height:44px}
  @media (min-width:1024px){ .ce-b{grid-template-columns:repeat(6,minmax(0,1fr))} .ce-todo{grid-column:1/-1} .ce-act{grid-column:1/-1} }
  .ce #ce-1{margin:0}
  .ce-e{display:inline-flex;align-items:center;gap:4px;font-size:15px;font-weight:650}
  .ce-e.ro{color:var(--ce-ro)}.ce-e.am{color:var(--ce-am)}.ce-e.ve{color:var(--ce-ve)}
  body{--ce-an:#8E90A3;--ce-ro:#A82828;--ce-am:#7A4A05;--ce-ve:#17653F}
  :root[data-theme="dark"] body{--ce-ro:#FF9B9B;--ce-am:#F0C070;--ce-ve:#6FD3A4}
  @media (prefers-color-scheme:dark){:root:not([data-theme="light"]) body{--ce-ro:#FF9B9B;--ce-am:#F0C070;--ce-ve:#6FD3A4}}
  .ce-i{display:flex;align-items:center;gap:12px;min-height:52px;padding:8px 12px}
  .ce-t{flex:1;min-width:0;overflow-wrap:anywhere}
  .ce-t b{display:block;font-size:15px;font-weight:650;color:var(--ink);line-height:1.3}
  .ce-t small{display:block;font-size:13px;color:var(--muted);line-height:1.4;margin-top:4px}
  .ce-i .btn{flex:none;min-height:44px}
  .ce-f{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:8px 12px;border:0;background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
  .ce-f .n{flex:none;min-width:24px;font-size:15px;font-weight:650;font-variant-numeric:tabular-nums}
  .ce-f i{flex:none;font-style:normal;font-size:15px;font-weight:650;color:var(--accent)}
  .ce-d{border-top:1px solid var(--line);background:var(--surface-2)}
  .ce-d > p{padding:8px 12px;margin:0}
  .ce-d > .ce-f,.bt-d > .ce-f{min-height:48px;justify-content:center;color:var(--accent);font-size:15px;font-weight:650}
  .co-av ol{margin:8px 0;padding-left:20px;font-size:15px;line-height:1.45}
  .co-av li + li,.co-g li + li{margin-top:4px}
  .co-g{margin:0 0 12px;padding:12px;border:1px solid var(--line);border-radius:12px;font-size:15px}
  .co-g ol{margin:8px 0;padding-left:20px;line-height:1.45}`;
  document.head.appendChild(st);

  /* ---------- datos ---------- */
  const listo = () => !!S.loaded && Object.values(S.loaded).every(Boolean);
  const ses = () => Object.values(S.sessions || {}).filter(s => s && S.clients[s.clientId]);
  const activos = () => Object.values(S.clients || {}).filter(c => c && c.activo !== false && c.tipo !== "sustitucion");
  // sustituciones que nadie cubre todavía, enteras o en parte; las que esperan a su titular también
  const sinCubrir = () => C.todas().filter(c => !C.acabada(c) && !C.sust(c) && C.resto(c) !== 0).sort(C.orden);
  const corre = c => { const d = C.fechas(c).d; return !!d && dias(today(), d) <= PRONTO; };
  const filaSust = c => { const f = C.fechas(c).d, n = C.resto(c), p = C.puestos(c).length;
    return { t: `${cap(c)} ${p ? "tiene sesiones sin cubrir" : "no tiene sustituto"}`, s: [C.titular(c) ? `Cliente de ${C.titular(c)}` : "", f ? en(f) : "sin fechas", n ? pl(n, "sesión", "sesiones") : "", C.libre(c) ? "" : "su titular no ha elegido a nadie"], b: "Asignar", a: c.relevo ? "rv-open" : "open-client", id: c.id }; };
  function actua() {
    const o = sinCubrir().filter(corre).map(filaSust);
    if (window.DMinc) DMinc.pendientes(true).forEach(x => o.push({ t: `Incidencia de ${C.capi(x.cliente || "un cliente")}`, s: [String(x.texto || "Sin descripción").slice(0, 90), x.autor, x.fecha ? hace(x.fecha) : "", "sin pasar a Notion"], b: "Abrir", a: "ce-inc" }));
    ((window.DM && DM.porAprobar) || []).forEach(p => o.push({ t: `${p.nombre || p.email} pide entrar en la app`, s: [p.nombre ? p.email : "", /^\d{4}-/.test(p.created_at || "") ? `cuenta creada ${hace(String(p.created_at).slice(0, 10))}` : ""], b: "Revisar", a: "bk-team" }));
    return o;
  }
  // lo que no se ha podido comprobar: nunca se dice «al día» sin saberlo
  function dudas() {
    const o = [], tarde = Date.now() - T0 > 15000;
    if (window.DMinc && !DMinc.listo) o.push(["las incidencias", tarde]);
    if (!window.DM || DM.porAprobar === undefined) o.push(["las cuentas", tarde]); else if (DM.porAprobar === null) o.push(["las cuentas", true]);
    return o;
  }
  function atras() {
    const t = today(), L = ses(), prox = {}, ult = {}, o = [];
    L.forEach(s => { const k = s.clientId; if (s.estado === "plan" && s.fecha >= t && (!prox[k] || s.fecha < prox[k])) prox[k] = s.fecha; if (s.estado === "hecha" && (!ult[k] || s.fecha > ult[k])) ult[k] = s.fecha; });
    const X = sinCubrir().filter(c => !corre(c));
    o.push({ k: "sus", t: "Clientes sin sustituto más adelante", s: "Empiezan en 3 días o más, o no tienen fechas", v: X.map(filaSust).map(x => ({ ...x, t: x.t.replace(/ (no tiene sustituto|tiene sesiones sin cubrir)$/, "") })) });
    const P = L.filter(s => s.estado === "plan" && s.fecha < t).sort((a, b) => a.fecha.localeCompare(b.fecha)), nc = new Set(P.map(s => s.clientId)).size;
    const quien = s => (window.DMcomp2 ? DMcomp2.quienEntrena(s).n : "") || S.clients[s.clientId].entrenador || "";
    o.push({ k: "reg", t: "Sesiones sin registrar", s: P.length ? `De ${pl(nc, "cliente", "clientes")} · la más antigua, ${hace(P[0].fecha)}` : "", nota: P.some(s => !same(quien(s), yo())) ? "Si registras la sesión de otra persona, constará que la has dado tú." : "",
      v: P.map(s => ({ t: cap(S.clients[s.clientId]), s: [de(quien(s)), hace(s.fecha), sesTitle(s)], b: "Abrir", a: "ce-ses", id: s.id })) });
    const N = activos().filter(c => c.fase !== "SMART" && !prox[c.id]), plan = c => ({ t: cap(c), s: [de(c.entrenador), ult[c.id] ? `última, ${hace(ult[c.id])}` : ""], b: "Planificar", a: "ce-plan", id: c.id });
    o.push({ k: "pro", t: "Clientes sin próxima sesión", s: "Ya entrenaban y no tienen nada en el calendario", v: N.filter(c => ult[c.id]).sort((a, b) => ult[a.id].localeCompare(ult[b.id])).map(plan) });
    o.push({ k: "nun", t: "Clientes que aún no han empezado", s: "Sin entrenos registrados ni sesiones planificadas", v: N.filter(c => !ult[c.id]).sort((a, b) => (a.nombre || "").localeCompare(b.nombre || "")).map(plan) });
    const F = activos().filter(c => c.tipo !== "canjeo" && fichaPct(c) < 100).sort((a, b) => (prox[a.id] || "9999").localeCompare(prox[b.id] || "9999") || fichaPct(a) - fichaPct(b));
    o.push({ k: "fic", t: "Fichas incompletas", s: "Primero las que entrenan antes", v: F.map(c => { const n = fichaChecks(c).filter(x => !x.ok).length, p = prox[c.id]; return { t: cap(c), s: [de(c.entrenador), `${n === 1 ? "falta" : "faltan"} ${pl(n, "dato", "datos")}`, p ? `entrena ${p === t ? "hoy" : dias(t, p) === 1 ? "mañana" : `el ${C.dTx(p)}`}` : ""], b: "Completar", a: "wz-open", id: c.id }; }) });
    return o;
  }
  function equipo() {
    const t = today(), E = [], add = n => { n = String(n || "").trim(); if (n && !E.some(x => same(x, n))) E.push(n); };
    ((window.DM && DM.team) || []).forEach(p => add(p.nombre)); const Ac = activos(); Ac.forEach(c => add(c.entrenador));
    const Ab = C.todas().filter(c => !C.acabada(c)), sin = sinCubrir();
    return E.sort((a, b) => a.localeCompare(b, "es")).map(q => {
      const n = Ac.filter(c => same(c.entrenador, q)).length, cu = Ab.filter(c => !same(C.titular(c), q) && (same(C.sust(c), q) || C.puestos(c).some(d => same(d.q, q)))).length;
      let v = DMequipo.periodos(q).filter(x => x.hasta >= t).sort((a, b) => a.desde.localeCompare(b.desde))[0]; if (!v) { const w = (window.dmVac && dmVac(q)) || {}; if (w.desde && (w.hasta || w.desde) >= t) v = { desde: w.desde, hasta: w.hasta || w.desde }; }
      const suyas = Ab.filter(c => same(C.titular(c), q)).length, k = sin.filter(c => same(C.titular(c), q)).length;
      return { q, n, tx: [n ? pl(n, "cliente", "clientes") : "Sin clientes", cu ? `cubre a ${cu}` : ""].filter(Boolean).join(" · "),
        va: v ? `${v.desde <= t ? "De vacaciones ahora" : "Vacaciones"}: ${v.desde === v.hasta ? fmt(v.desde) : `${fmt(v.desde)} a ${fmt(v.hasta)}`}` : "Sin vacaciones apuntadas",
        cb: k ? `${pl(k, "cliente", "clientes")} sin cubrir` : suyas ? "Sustituciones cubiertas" : v && n ? "Sin sustituciones pedidas" : "", mal: !!k };
    });
  }

  /* ---------- tendencias: las 4 últimas semanas completas y las 4 de antes ---------- */
  function tendencias() {
    const l0 = addDays(weekStart(today()), -56), W = [...Array(8)].map((_, i) => addDays(l0, i * 7)), H = ses().filter(s => s.estado === "hecha" && s.fecha), X = W.map(d => H.filter(s => s.fecha >= d && s.fecha <= addDays(d, 6)));
    if (!H.some(s => s.fecha < addDays(l0, 7))) return null; // la app no tiene aún 8 semanas
    const A4 = X.slice(0, 4).flat(), B4 = X.slice(4).flat(), cl = L => new Set(L.map(s => s.clientId)).size, dol = L => L.filter(s => s.registro && s.registro.semaforo === "dolor").length, rpe = L => { const v = L.map(s => n(s.registro && s.registro.rpe)).filter(x => x !== null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; }, r1 = x => x === null ? null : Math.round(x * 10) / 10;
    const M = [["Entrenos registrados", L => L.length, ""], ["Clientes que han entrenado", cl, ""], ["Entrenos con dolor 24/48 h", dol, ""], ["Esfuerzo medio (RPE)", L => r1(rpe(L)), "sobre 10"]];
    return M.map(([t, f, u]) => ({ t, u, a: f(A4), b: f(B4), w: X.map(f), d: W }));
  }
  const nES = x => x === null ? "–" : String(x).replace(".", ",");
  function tendHtml() {
    const T = tendencias(); if (!T) return `<p class="ce-tp">Hacen falta 8 semanas completas de entrenos registrados para comparar.</p>`;
    return `<p class="ce-tp">Las 4 últimas semanas completas (<span class="ce-k on"></span>) frente a las 4 anteriores (<span class="ce-k"></span>).</p><ul class="ce-td">${T.map(x => { const mx = Math.max(1, ...x.w.map(v => v || 0)), hay = x.a !== null && x.b !== null, df = hay ? Math.round((x.b - x.a) * 10) / 10 : 0, pc = hay && x.a > 0 && x.a >= 20 ? ` (${Math.round(Math.abs(df) / x.a * 100)} %)` : "", tx = !hay ? "Sin datos para comparar" : !df ? "Igual que antes" : `${nES(Math.abs(df))} ${df > 0 ? "más" : "menos"} que antes${pc}`;
      return `<li><b>${x.t}</b><p><span class="n">${nES(x.b)}</span>${x.u ? ` <small>${x.u}</small>` : ""}</p><div class="ce-bs" role="img" aria-label="${esc(x.w.map((v, i) => `semana del ${fmt(x.d[i])}, ${v === null ? "sin datos" : nES(v)}`).join("; "))}">${x.w.map((v, i) => `<span title="${esc(`Semana del ${fmt(x.d[i])}: ${nES(v)}`)}"><i class="${i > 3 ? "on" : ""}" style="height:${v ? Math.max(4, Math.round(v / mx * 48)) : 0}px"></i></span>`).join("")}</div><small class="ce-df">${df ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${df > 0 ? "M12 19V5M6 11l6-6 6 6" : "M12 5v14M6 13l6 6 6-6"}"/></svg>` : ""}${tx}</small></li>`; }).join("")}</ul>`;
  }
  /* ---------- qué bloques salen: lo elige cada admin y le vale en todos sus dispositivos (`config.centroOcultos[nombre]` = [claves]). «Actúa hoy» sale siempre ---------- */
  const BL = [["tend", "Tendencias"], ...(window.DMina ? [["ina", "Clientes sin venir"]] : []), ["sus", "Clientes sin sustituto más adelante"], ["reg", "Sesiones sin registrar"], ["pro", "Clientes sin próxima sesión"], ["nun", "Clientes que aún no han empezado"], ["fic", "Fichas incompletas"], ["eq", "El equipo"]];
  const ocultos = () => { const o = ((S.config && S.config.centroOcultos) || {})[nrm(yo())]; return Array.isArray(o) ? o.filter(k => BL.some(b => b[0] === k)) : []; };
  A["ce-bl"] = () => { const O = ocultos(); modal(`<div class="ce-el"><h2>Bloques de Centro</h2><p class="sub">Marca los que quieres ver. Solo cambia para ti. «Actúa hoy» sale siempre.</p><div>${BL.map(([k, t]) => `<label><input type="checkbox" data-ce-bl="${k}"${O.includes(k) ? "" : " checked"}><span>${t}</span></label>`).join("")}</div><div class="row"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="ce-blok">Guardar</button></div></div>`); };
  A["ce-blok"] = async el => {
    const antes = ocultos(), k = nrm(yo()), pon = L => saveConfig({ centroOcultos: { ...((S.config && S.config.centroOcultos) || {}), [k]: L } }), L = [...document.querySelectorAll("[data-ce-bl]")].filter(x => !x.checked).map(x => x.dataset.ceBl), libre = ocupa(el);
    if (await pon(L) === false) return libre(); closeModal(); render(); if (L.join() !== antes.join()) toastUndo("Bloques de Centro guardados", async () => { await pon(antes); render(); });
  };

  /* ---------- pintar ---------- */
  const it = (x, p) => `<li class="ce-i"><span class="ce-t"><b>${esc(x.t)}</b>${x.s.some(Boolean) ? `<small>${esc(x.s.filter(Boolean).join(" · "))}</small>` : ""}</span><button type="button" class="btn${p ? " primary" : ""}" data-act="${x.a}"${x.id ? ` data-id="${esc(x.id)}" data-c="${esc(x.id)}"` : ""} aria-label="${esc(`${x.b}: ${x.t}`)}">${x.b}</button></li>`;
  const tag = (k, i, t) => `<span class="ce-e ${k}">${i}${t}</span>`;
  function html() {
    if (!listo()) return esqueleto("Cargando los datos del equipo…", 3, "", "<h1>Centro</h1>");
    const O = ocultos(), L = actua(), D = dudas(), R = atras(), E = equipo(), V = window.DMina ? DMina.grupos() : [], nV = V.reduce((a, g) => a + g.v.length, 0), n = L.length, mal = D.filter(d => d[1]).map(d => d[0]), esp = D.filter(d => !d[1]).map(d => d[0]);
    const lista = r => { const m = r.v.length, todo = S.ceAb[r.k] === "todo" || m <= MAX + 1; return `${r.nota ? `<p>${r.nota}</p>` : ""}<ul>${(todo ? r.v : r.v.slice(0, MAX)).map(x => it(x)).join("")}</ul>${todo ? "" : `<button type="button" class="ce-f" data-act="ce-ab" data-k="${r.k}" data-v="todo">Ver los ${m - MAX} restantes</button>`}`; };
    const grupo = r => { const m = r.v.length, ab = !!S.ceAb[r.k] && m; // los motivos de «Clientes sin venir»
      if (!m) return `<li class="ce-i"><span class="ce-t"><b>${r.t}</b></span>${tag("ve", OK, "Al día")}</li>`;
      return `<li><button type="button" class="ce-f" data-act="ce-ab" data-k="${r.k}" aria-expanded="${!!ab}"><span class="n">${m}</span><span class="ce-t"><b>${r.t}</b>${r.s ? `<small>${esc(r.s)}</small>` : ""}</span><i>${ab ? "Cerrar" : "Ver"}</i></button>${ab ? `<div class="ce-d">${lista(r)}</div>` : ""}</li>`; };
    // un dato por tarjeta; al abrirla, su lista ocupa toda la fila de debajo
    const K = [...(window.DMina ? [{ k: "ina", t: "Clientes sin venir", s: `Más de ${DMina.LIM} días sin sesiones`, m: nV, esp: !DMina.listo, d: () => `<ul class="ce-ld">${V.map(grupo).join("")}</ul>` }] : []), ...R.map(r => ({ ...r, m: r.v.length, d: () => lista(r) }))].filter(x => !O.includes(x.k)), W = DMvisDash.anchos(K.length);
    const dato = (x, i) => { const ab = !!S.ceAb[x.k] && x.m, cl = `bt-t bt-w${W[i]}${i === K.length - 1 && K.length % 2 ? " bt-u" : ""}`;
      if (x.esp) return `<li class="${cl}"><b>${x.t}</b><small role="status">Comprobando las sesiones…</small></li>`;
      if (!x.m) return `<li class="${cl}"><b>${x.t}</b>${tag("ve", OK, "Al día")}</li>`;
      return `<li class="${cl}${ab ? " on" : ""}"><button type="button" data-act="ce-ab" data-k="${x.k}" aria-expanded="${!!ab}"><span class="n">${x.m}</span><b>${x.t}</b>${x.s ? `<small>${esc(x.s)}</small>` : ""}<i>${ab ? "Cerrar" : "Ver"}</i></button></li>${ab ? `<li class="bt-d" data-d="${x.k}">${x.d()}</li>` : ""}`; };
    const ini = q => String(q).trim().split(/\s+/).slice(0, 2).map(w => w[0] || "").join("").toUpperCase();
    return `<div class="ce-h"><div><h1>Centro</h1><p>${n ? `${n === 1 ? "1 cosa necesita" : `${n} cosas necesitan`} que actúes hoy.` : D.length ? "Todavía no está todo comprobado." : "Hoy no hay nada que te necesite."} Cuenta a todo el equipo.</p></div><button type="button" class="btn" data-act="ce-bl">${window.DMicon ? DMicon("sliders", 18) : ""}Elegir bloques${O.length ? `<small>${pl(O.length, "oculto", "ocultos")}</small>` : ""}</button></div>
      <div class="ce-b"><section class="ce-c ce-act${n ? " ya" : ""}" aria-labelledby="ce-1"><header><h2 id="ce-1">Actúa hoy</h2>${n ? tag("ro", OJO, `${n} por resolver`) : D.length ? "" : tag("ve", OK, "Al día")}</header>
        ${n ? `<ul class="ce-l">${L.map((x, i) => it(x, !i)).join("")}</ul>` : D.length ? "" : `<p>Aquí saldrán los clientes sin sustituto, las incidencias y las cuentas por aprobar.</p>`}
        ${esp.length ? `<p role="status">Comprobando ${esp.join(" y ")}…</p>` : ""}${mal.length ? `<p role="alert">${tag("ro", OJO, `No se han podido comprobar ${mal.join(" ni ")}.`)}</p><button type="button" class="btn" style="margin:8px 16px 16px" data-act="ce-otra">Volver a cargar</button>` : ""}</section>
      ${O.includes("tend") ? "" : `<section class="ce-c ce-todo ce-ten" aria-labelledby="ce-4">${cab("trend", "Tendencias", "", "ce-4")}${tendHtml()}</section>`}
      ${K.length ? `<section class="ce-todo" aria-labelledby="ce-2">${cab("history", "Se está quedando atrás", "", "ce-2")}<ul class="bt">${K.map(dato).join("")}</ul></section>` : ""}
      ${O.includes("eq") ? "" : `<section class="ce-c ce-todo ce-gen" aria-labelledby="ce-3">${cab("users", "El equipo", "", "ce-3")}<ul class="ce-eq">${E.map(e => { const x = `<span class="ce-av" aria-hidden="true">${esc(ini(e.q))}</span><span class="ce-t"><b>${esc(e.q)}</b><small>${esc(e.tx)}</small><small>${esc(e.va)}</small>${e.cb ? `<small>${e.mal ? tag("am", REL, e.cb) : esc(e.cb)}</small>` : ""}</span>`; return `<li>${e.n ? `<button type="button" class="ce-f" data-act="ce-cli" data-q="${esc(e.q)}" aria-label="Ver los clientes de ${esc(e.q)}">${x}<i>Ver</i></button>` : `<div class="ce-i">${x}</div>`}</li>`; }).join("")}</ul>
        <div class="ce-pie"><button type="button" class="btn" data-act="ce-eq">Vacaciones y reparto</button>${window.DMprog ? `<button type="button" class="btn" data-act="pg-lista" title="${esc(DMprog.resumen())}">Mensajes programados</button>` : ""}</div></section>`}</div>`;
  }
  let H = "", N = "";
  const cuenta = () => { const n = listo() ? actua().length : 0; return `Centro${n ? ` · ${n}` : ""}`; };
  function aplicar() {
    const m = document.getElementById("main"), ok = S.view === "hoy" && adm() && !!S.db && !S.err && !S.noDb, on = ok && S.ce;
    document.body.classList.toggle("ce-on", !!on); if (!ok || !m || m.querySelector(":scope > .ce-seg")) return;
    N = cuenta(); const g = document.createElement("div"); g.className = "ce-seg"; g.setAttribute("role", "group"); g.setAttribute("aria-label", "Qué quieres ver");
    g.innerHTML = [["", "Mi día"], ["1", N]].map(([v, t]) => `<button type="button" data-act="ce-ver" data-v="${v}" aria-pressed="${!!v === !!S.ce}">${t}</button>`).join(""); m.prepend(g);
    if (on) { const d = document.createElement("div"); d.className = "ce"; H = html(); d.innerHTML = H; g.after(d); }
  }
  /* incidencias, vacaciones y cuentas llegan por su lado: se vuelve a mirar y solo se repinta lo que cambie */
  function repasa() {
    if (document.hidden || S.view !== "hoy" || !adm()) return; const b = document.querySelector('.ce-seg [data-v="1"]'); if (!b) return;
    const n = cuenta(); if (n !== N) b.textContent = N = n;
    const d = document.querySelector("#main > .ce"); if (!d || !S.ce) return; const h = html(); if (h === H) return;
    const f = d.contains(document.activeElement) ? document.activeElement.getAttribute("aria-label") || document.activeElement.dataset.k : ""; d.innerHTML = H = h;
    if (f) { const x = [...d.querySelectorAll("button")].find(y => y.getAttribute("aria-label") === f || y.dataset.k === f); if (x) x.focus({ preventScroll: true }); }
  }
  setInterval(repasa, 3000); window.addEventListener("dm-pendientes", repasa);

  /* ---------- acciones ---------- */
  A["ce-ver"] = el => { S.ce = !!el.dataset.v; render(); scrollTo(0, 0); const b = document.querySelector('.ce-seg [aria-pressed="true"]'); if (b) b.focus({ preventScroll: true }); };
  A["ce-ab"] = el => { const k = el.dataset.k; S.ceAb[k] = el.dataset.v || !S.ceAb[k]; repasa(); const b = document.querySelector(`.ce [data-k="${k}"]`); if (b) b.focus({ preventScroll: true }); };
  A["ce-inc"] = () => { if (S.inc) S.inc.todo = true; DMdh.abrir("incid"); };
  A["ce-ses"] = el => A["open-session"]({ dataset: { id: el.dataset.id, mode: "registrar" }, textContent: "Registrar" });
  A["ce-plan"] = el => A["pm-open"]({ dataset: { c: el.dataset.id } });
  A["ce-eq"] = () => { S.rvw = "eq"; go("relevos"); };
  // los clientes de otra persona, solo mientras se miran: ni se guarda en el dispositivo ni cambia «Mi día»
  const LS = "dmbook.ver"; let mirando = false;
  A["ce-cli"] = el => {
    go("clientes"); const s = document.getElementById("bk-ver"), q = el.dataset.q, o = s && [...s.options].find(x => same(x.value, q)); if (!o || s.value === o.value) return;
    let g = null; try { g = localStorage.getItem(LS); } catch (e) {}
    s.value = o.value; s.dispatchEvent(new Event("change", { bubbles: true })); mirando = !same(q, yo());
    try { g === null ? localStorage.removeItem(LS) : localStorage.setItem(LS, g); } catch (e) {}
  };
  go = (prev => function (view, ...a) {
    if (view === "hoy" && S.view === "hoy") S.ce = false; // tocar «Hoy» estando en Centro lleva a Mi día
    if (view === "hoy" && mirando) { mirando = false; A["bk-mios"](); }
    return prev.call(this, view, ...a);
  })(go);

  /* ---------- copia de seguridad: aviso a los admins cada 15 días ----------
     `config/copia` = {fecha, por}: la escribe sola la app al descargar una copia (evento `dm-copia` de supabase-shim.js) y vale para
     todos los admins. «Recordármelo mañana» solo cuenta en este dispositivo (localStorage dm-copia-luego). */
  const CADA = () => (window.DMaj ? DMaj.v("copiaCada") : 15), LUEGO = "dm-copia-luego"; let CO; // undefined = todavía no se sabe: no se avisa
  const luego = () => { try { return localStorage.getItem(LUEGO) || ""; } catch (e) { return ""; } };
  const tocaCopia = () => CO !== undefined && adm() && !(CO && CO.fecha && dias(CO.fecha, today()) < CADA()) && luego() <= today();
  // Instrucciones abiertas (localStorage dm-copia-guia): "1" desde que se pulsa «Hacer la copia», "AAAA-MM-DD" cuando se ha descargado. Solo las quita quien las cierra.
  const GUIA = "dm-copia-guia", guia = () => { try { return localStorage.getItem(GUIA) || ""; } catch (e) { return ""; } };
  const ponGuia = v => { try { v ? localStorage.setItem(GUIA, v) : localStorage.removeItem(GUIA); } catch (e) {} };
  const bajada = () => { const g = guia(); return g.length === 10 && dias(g, today()) < CADA(); };
  const PASOS = ["Mejor desde el ordenador. Pulsa «Hacer la copia» y, en la ventana, «Exportar copia».", "Espera a que ponga «Copia completa». El archivo queda en tus descargas.", "Pásalo a un sitio privado y bórralo de Descargas. Guarda también la copia anterior.", "Lleva datos de salud: no lo envíes por WhatsApp ni por correo."];
  const pasos = () => `<ol>${PASOS.map((p, i) => `<li>${bajada() && i < 2 ? `<b>Hecho.</b> ` : ""}${p}</li>`).join("")}</ol>`;
  function copia() {
    const m = document.getElementById("main"); if (!m) return; m.querySelectorAll(".co-av").forEach(x => x.remove());
    if (S.view !== "hoy" || !S.db || S.err || S.noDb || !listo() || !adm() || !(tocaCopia() || guia())) return;
    const ya = bajada(), el = document.createElement("section"); el.className = "avi co-av" + aviNuevo("copia:" + ((CO && CO.fecha) || "0")); el.setAttribute("aria-label", "Copia de seguridad");
    el.innerHTML = `${aviT("save", ya ? "Copia descargada: ahora guárdala" : "Toca hacer la copia de seguridad")}<p class="avi-d">${ya ? "Sigue los pasos 3 y 4. El aviso no se va hasta que lo cierres." : CO && CO.fecha ? `La última es del ${esc(fmt(CO.fecha))}, ${hace(CO.fecha)}${CO.por ? `. La hizo ${esc(CO.por)}` : ""}.` : "La app todavía no tiene apuntada ninguna."}</p>
      ${pasos()}
      <p class="avi-d"><small>${ya ? `Te lo recordaré otra vez en ${CADA()} días.` : "Las instrucciones siguen aquí hasta que las cierres."}</small></p><div class="avi-b">${ya ? `<button type="button" class="btn primary" data-act="co-fin">Ya está guardada</button><button type="button" class="avi-e" data-act="co-ir">Descargarla otra vez</button>` : `<button type="button" class="btn primary" data-act="co-ir">Hacer la copia</button><button type="button" class="avi-e" data-act="co-luego">Recordármelo mañana</button>`}</div>`;
    let a = m.querySelector(":scope > .stack > .hsec-hoy") || m.querySelector(":scope > .ce-seg"); if (!a) return m.prepend(el);
    while (a.nextElementSibling && a.nextElementSibling.querySelector(":scope > .avi")) a = a.nextElementSibling; // después de los otros avisos
    while (a.nextElementSibling && a.nextElementSibling.matches(".avi")) a = a.nextElementSibling;
    a.after(el);
  }
  A["co-ir"] = async () => {
    if (!window.DM || !DM.openTeam) return; if (!bajada()) ponGuia("1"); DM.openTeam(); const b = document.getElementById("dmx-exp"); if (!b) return;
    pintaGuia(b);
    for (let i = 0; i < 30 && !document.querySelector(".dmx-team :is(.dmx-row,#dmx-otra)"); i++) await new Promise(r => setTimeout(r, 100)); // la lista de personas empuja el botón al cargar
    if (b.isConnected) { b.closest("section").scrollIntoView({ block: "center" }); b.focus({ preventScroll: true }); }
  };
  // las mismas instrucciones, dentro de «Personas y copias», encima del botón
  function pintaGuia(b) {
    const sec = b.closest("section"); let g = sec.querySelector(".co-g"); if (!guia()) { if (g) g.remove(); return; }
    if (!g) { g = document.createElement("div"); g.className = "co-g"; b.before(g); g.addEventListener("click", e => { if (e.target.closest("button")) { ponGuia(""); g.remove(); b.focus({ preventScroll: true }); render(); } }); }
    g.innerHTML = `<b>Cómo hacer la copia</b>${pasos()}<button type="button" class="avi-e">Cerrar instrucciones</button>`;
  }
  A["co-fin"] = async el => { const g = guia(); ponGuia(""); await aviFuera(el.closest(".avi")); render(); toastUndo("Aviso cerrado", () => { ponGuia(g); render(); }); };
  A["co-luego"] = async el => { const g = guia(); ponGuia(""); const n = addDays(today(), 1); try { localStorage.setItem(LUEGO, n); } catch (e) {} await aviFuera(el.closest(".avi")); render(); toastUndo("Te lo recordaré mañana", () => { try { localStorage.removeItem(LUEGO); } catch (e) {} ponGuia(g); render(); }); };
  window.addEventListener("dm-copia", () => { if (guia()) { ponGuia(today()); const b = document.getElementById("dmx-exp"); if (b) pintaGuia(b); if (S.view === "hoy") render(); } write("config/copia", { fecha: today(), por: yo() }).catch(() => {}); });
  const oyeCopia = setInterval(() => { if (!S.db) return; clearInterval(oyeCopia); S.db.doc("config/copia").onSnapshot(d => { CO = d.exists ? d.data() : null; if (["hoy", "ajustes"].includes(S.view)) render(); }, () => {}); }, 300);

  render = (prev => function (...a) { const r = prev.apply(this, a); try { aplicar(); if (window.DMinc && DMinc.avisoMes) DMinc.avisoMes(); copia(); } catch (e) { console.error("centro.js", e); } return r; })(render);
  window.DMcentro = { actua, atras, equipo, dudas, get copia() { return CO; } };
  if (S.view === "hoy" && S.db) render();
})();
