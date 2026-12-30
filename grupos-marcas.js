/* DE MOVEMENT book · Smart Groups · Marcas en clase (se carga tras grupos-clase.js y marcas.js)
   - «Dar la clase» tiene dos pasos (S.smg.cp): «Lista» y «Marcas». En Marcas se va ejercicio a ejercicio: salen de serie el pesado y el capacitativo
     (bloque multiarticular: pesado + coordinativo + capacitativo; en el generador su columna es ASISTIDO/ANALÍTICO) y se puede añadir cualquier otro de la sesión.
   - Clase (`sgclases`): `mas` = [huecos añadidos], `mide` = {hueco: tipo}, `ejs` = ejercicios tal como se hicieron (al terminar).
   - Fila de la persona (`sgreg`): el pesado sigue en kg/e/et (más `reps`); los demás en `mk` = {hueco: {x, t, kg, reps, e, et, v}}.
   - Cada marca completa se copia sola a la evolución del cliente (`metrics`, id `m_<fila>_<hueco>`, campo `sgr` = id de la fila): 1RM con la fórmula de
     siempre (DMmarcas.calcB) u «otra marca». Corregir la fila la corrige; quitar a la persona la quita. Quien no tiene ficha la conserva en su pasaporte.
   - Tipos: fuerza (kilos, reps y esfuerzo → 1RM), kg, tiempo, m, cm, reps. */
(function () {
  "use strict";
  const G = window.DMgrupos, K = window.DMmarcas; if (!G || !G.CLA || !K || !K.calcB) return;
  const { X, REG, CLA, kgT, min } = G, MOT = window.DMsgMotor, dec = v => { const t = String(v ?? "").trim().replace(",", "."); return t === "" ? null : Number(t); };
  const HUECO = { GLOBAL: ["GLOBAL", "Pesado"], "ASISTIDO/ANALÍTICO": ["CAP", "Capacitativo"], COORDINATIVO: ["CO", "Coordinativo"], Potencia: ["POT", "Potencia"], Deceleracion: ["DEC", "Deceleración"], Tabata: ["TAB", "Tábata"], Metabolico: ["MET", "Metabólico"], Activacion: ["ACT", "Activación"] };
  const TIPOS = [["fuerza", "Kilos y repeticiones (calcula el 1RM)"], ["kg", "Solo kilos"], ["reps", "Repeticiones"], ["tiempo", "Tiempo"], ["cm", "Salto (cm)"], ["m", "Distancia (m)"]], UN = { kg: "kg", reps: "reps", cm: "cm", m: "m" };
  const DE_SERIE = k => k === "GLOBAL" || /^CAP/.test(k);

  /* ---------- ejercicios de la clase ---------- */
  function repsDe(p) { const m = /\d+\s*[x×]\s*(\d+)(?:\s*[-–a]\s*\d+)?\s*(.*)$/i.exec(String(p || "")); return m && !/^(s|seg|["”″'’]|min|m\b|\/)/i.test(m[2]) && +m[1] > 0 && +m[1] <= 30 ? +m[1] : null; }
  function todos(cl) { // los de la sesión del día; en una clase terminada, los que se hicieron
    if (cl.estado === "hecha" && cl.ejs) return cl.ejs; const s = G.delDia(cl.fecha), n = {}, L = [];
    ((s && s.exercises) || []).forEach(e => { const h = HUECO[e.columnKey]; if (!h || !e.name) return; n[h[0]] = (n[h[0]] || 0) + 1; L.push({ k: h[0] + (n[h[0]] > 1 ? n[h[0]] : ""), p: h[1], x: e.name, reg: e.reg || "", pauta: e.pauta || "", patron: e.patron || "" }); });
    return L.sort((a, b) => DE_SERIE(b.k) - DE_SERIE(a.k) || (b.k === "GLOBAL") - (a.k === "GLOBAL"));
  }
  const activos = cl => todos(cl).filter(e => DE_SERIE(e.k) || (cl.mas || []).includes(e.k));
  function tipoDe(cl, e) {
    if (e.k === "GLOBAL") return "fuerza"; if ((cl.mide || {})[e.k]) return cl.mide[e.k];
    const c = Object.values(CLA).filter(c => c.id !== cl.id && c.mide && (c.ejs || []).some(x => x.x === e.x && c.mide[x.k])).sort((a, b) => b.fecha.localeCompare(a.fecha))[0]; if (c) return c.mide[c.ejs.find(x => x.x === e.x && c.mide[x.k]).k]; // como la última vez
    const t = G.nrm(e.x); if (/\b(salto|saltos|jump|cmj|sj)\b/.test(t)) return "cm"; if (/\b(sprint|plancha|plank|carrera|run)\b/.test(t)) return "tiempo"; if (/^(MET|TAB)/.test(e.k)) return "reps"; if (/^(POT|DEC)/.test(e.k)) return "kg"; return "fuerza";
  }
  /* ---------- datos de una persona en un ejercicio ---------- */
  function dato(r, k) { if (k === "GLOBAL") return { x: G.ejDe(r), t: "fuerza", kg: r.kg, reps: r.reps ?? null, e: r.e, et: r.et || "rpe", rg: r.rg }; return (r.mk || {})[k] || null; }
  const datos = r => [["GLOBAL", dato(r, "GLOBAL")], ...Object.entries(r.mk || {})];
  const lleno = d => !!d && (d.t === "fuerza" ? d.kg != null : d.v != null);
  function calc(d) { if (!d || d.t !== "fuerza" || !(d.kg > 0) || !(d.reps > 0) || d.e == null) return null; return K.calcB(d.kg, d.reps, d.et === "rir" ? d.e : 10 - d.e, false); }
  const completo = d => !!d && !!d.x && (d.t === "fuerza" ? !!calc(d) : d.v > 0);
  function edita(pid, k, fn, ya) {
    const cl = CLA[S.smg.cl], r = cl && REG[cl.id + "__" + pid], e = cl && todos(cl).find(e => e.k === k); if (!r || !e) return; const et = G.per(pid).exp ? "rir" : "rpe", ini = repsDe(e.pauta);
    X.edita(pid, r => {
      if (k === "GLOBAL") { const d = { kg: r.kg, reps: r.reps ?? null, e: r.e }; fn(d); if (d.kg != null && d.reps == null) d.reps = d.borraReps ? null : ini; r.kg = d.kg; r.reps = d.reps; r.e = d.e; if (r.rg !== d.rg && d.rg !== undefined) r.rg = d.rg; return; }
      const mk = clone(r.mk || {}), t = tipoDe(cl, e), d = { kg: null, reps: null, e: null, v: null, ...(mk[k] || {}), t }; if (d.et && d.et !== et) d.e = null; d.et = et; fn(d); if (t === "fuerza" && d.kg != null && d.reps == null && !d.borraReps) d.reps = ini;
      delete d.borraReps; d.x = d.rg && e.reg ? e.reg : e.x; if (d.kg == null && d.v == null && d.e == null && d.reps == null && !d.rg) delete mk[k]; else mk[k] = d; r.mk = mk;
    }, ya);
  }

  /* ---------- a la evolución del cliente ---------- */
  function marca(r, k, d, cl) {
    const b = { id: `m_${r.id}_${k}`, clientId: r.pid, fecha: r.fecha, hora: (cl || {}).hora || "", test: d.x, ejercicio: d.x, lado: "bi", nota: "Smart Groups", sgr: r.id };
    if (d.t !== "fuerza") return { ...b, testId: "MARCA", tipo: d.t, valor: d.v, unidad: d.t === "tiempo" ? " s" : ` ${d.t}`, mejor: d.t === "tiempo" && /\b(sprint|carrera|run|remo|row|bici|bike|ski)\b/.test(G.nrm(d.x)) ? "menos" : "mas" };
    const R = calc(d); return { ...b, testId: "RM", test: `RM ${d.x}`, metodo: "rir", e1rm: R.res, kg: d.kg, valor: d.kg, unidad: " kg", reps: d.reps, escala: d.et === "rir" ? "RIR" : "RPE", esf: d.e, conf: R.conf, clinico: false };
  }
  const suyas = id => Object.values(S.metrics || {}).filter(m => m && m.sgr === id);
  X.sinc = async (r, fuera) => { // deja la evolución igual que la fila (fuera = ya no está en la clase)
    if (!r) return; const cl = CLA[r.clase], Q = {}; if (!fuera && S.clients[r.pid]) datos(r).forEach(([k, d]) => { if (completo(d)) { const m = marca(r, k, d, cl); Q[m.id] = m; } });
    const P = []; suyas(r.id).forEach(m => { if (!Q[m.id]) { delete S.metrics[m.id]; P.push(remove("metrics/" + m.id)); } });
    Object.values(Q).forEach(m => { const v = S.metrics[m.id]; if (v && Object.keys(m).every(x => v[x] === m[x])) return; const o = { ...m, mejor: (v && v.mejor) || m.mejor, por: (v && v.por) || G.yo(), registrado: (v && v.registrado) || new Date().toISOString() }; if (o.mejor === undefined) delete o.mejor; S.metrics[m.id] = o; P.push(write("metrics/" + m.id, clone(o))); });
    try { await Promise.all(P); } catch (e) { errLog("grupos marcas", e); }
  };

  /* ---------- referencias: su 1RM y la última vez ---------- */
  const clave = x => ejKey(x);
  function rm(pid, x, r) { // su último 1RM en ese ejercicio, sin contar lo de esta clase
    if (S.clients[pid]) { const L = K.marcas(pid).filter(m => m._k === clave(x) && m._lado === "bi" && m._met !== "transf" && !(r && m.sgr === r.id)); const m = L[L.length - 1]; return m ? { v: m._e, f: m.fecha } : null; }
    for (const o of G.filas(pid)) { if (r && o.id === r.id) continue; for (const [, d] of datos(o)) if (d.x && clave(d.x) === clave(x) && calc(d)) return { v: calc(d).res, f: o.fecha }; } return null;
  }
  const ultima = (pid, x, r) => { for (const o of G.filas(pid)) { if (r && (o.id === r.id || o.fecha > r.fecha)) continue; for (const [, d] of datos(o)) if (d.x && clave(d.x) === clave(x) && lleno(d)) return { d, f: o.fecha }; } return null; };
  const paso = v => v > 30 ? Math.round(v / 2.5) * 2.5 : Math.round(v);
  const mmss = v => { const s = Math.round(v * 10) / 10, m = Math.floor(s / 60); return m ? `${m}:${String(Math.round(s - m * 60)).padStart(2, "0")} min` : `${kgT(s)} s`; };
  const dTx = d => d.t === "fuerza" ? `${kgT(d.kg)} kg${d.reps ? ` × ${d.reps}` : ""}${d.e != null ? ` · ${d.et === "rir" ? "RIR" : "RPE"} ${d.e}` : ""}` : d.t === "tiempo" ? mmss(d.v) : `${kgT(d.v)} ${UN[d.t]}`;
  X.datoTx = r => datos(r).filter(([k, d]) => k !== "GLOBAL" && lleno(d)).map(([, d]) => `${d.x}: ${dTx(d)}`);

  /* ---------- pantalla ---------- */
  const st = document.createElement("style");
  st.textContent = `
  .smg-pa{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:12px;background:var(--surface-2);margin:0 0 12px}
  .smg-pa button{min-height:44px;border:1px solid transparent;border-radius:8px;background:none;color:var(--muted);font:inherit;font-size:15px;font-weight:650;cursor:pointer}
  .smg-pa button[aria-current]{background:var(--surface);border-color:var(--line);color:var(--ink)}
  .smg-ej{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 0 12px}
  .smg-ej::-webkit-scrollbar{display:none}
  .smg-ej button{flex:1 1 0;min-width:112px;display:flex;flex-direction:column;justify-content:center;min-height:56px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:650;text-align:left;padding:8px 12px;cursor:pointer}
  .smg-ej button span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
  .smg-ej button.m{flex:0 0 auto;min-width:0;color:var(--muted)}
  .smg-ej button small{display:block;font-size:13px;font-weight:500;color:var(--muted)}
  .smg-ej button[aria-pressed="true"]{border-color:var(--ss-r);background:color-mix(in srgb,var(--ss-r) 12%,var(--surface))}
  .smg-ej button[aria-pressed="true"] small{color:var(--ss-r)}
  .smg-md{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px;font-size:15px}
  .smg-md select{flex:1 1 200px;min-width:0;max-width:340px;min-height:44px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;padding:0 8px}
  .smg-kr{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:8px}
  .smg-kr .smg-kg{grid-template-columns:44px minmax(0,1fr) 44px;gap:4px;margin-top:4px}
  .smg-tm{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) auto;gap:8px;align-items:center;margin-top:4px}
  .smg .smg-tm input,.smg .smg-1 input{text-align:center;font-size:20px;font-weight:600;min-height:52px}
  .smg-rs{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;font-size:15px}
  .smg-rs > div{min-width:0}.smg-rs b.g{font-size:20px;font-family:var(--f-num,inherit)}
  .smg-rs .ok{color:var(--ok);font-size:13px;font-weight:600;display:block}
  .smg-rs .btn{flex:none;padding:0 12px}
  .smg-cal .smg-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}
  .smg-cal .smg-3 .smg-kg{grid-template-columns:44px minmax(0,1fr) 44px;gap:4px;margin-top:4px}
  .smg-cal .smg-kg input{text-align:center;font-size:20px;font-weight:600;min-height:52px}
  .smg-cr{text-align:center;padding:12px 0 8px}
  .smg-cr b{display:block;font-size:26px;font-family:var(--f-num,inherit)}
  .smg-pt{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin-bottom:12px}
  .smg-pt > div{background:var(--surface-2);border-radius:8px;padding:8px 4px;text-align:center;font-size:13px;color:var(--muted)}
  .smg-pt b{display:block;font-size:15px;color:var(--ink);font-family:var(--f-num,inherit)}
  .smg-ls{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:8px;margin-top:8px}
  .smg-ls button{display:flex;align-items:center;gap:12px;min-height:56px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:17px;font-weight:600;text-align:left;padding:8px 12px;cursor:pointer;overflow-wrap:anywhere}
  .smg-ls button > i{flex:none;width:28px;height:28px;border:2px solid var(--line);border-radius:999px;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:15px}
  .smg-ls button[aria-pressed="true"]{border-color:var(--ss-r)}
  .smg-ls button[aria-pressed="true"] > i{background:var(--ss-r);border-color:var(--ss-r);color:var(--ss-on,#fff)}
  .smg-ls small{display:block;font-size:13px;font-weight:500;color:var(--muted)}
  .smg-cf.ya{border-radius:12px;background:color-mix(in srgb,var(--ss-r) 8%,var(--surface));padding:8px 12px;margin:4px 0}
  @media (max-width:560px){.smg-cal .smg-3{grid-template-columns:minmax(0,1fr)}.smg-cal .smg-3 > div{display:grid;grid-template-columns:112px minmax(0,1fr);align-items:center;gap:8px}.smg-cal .smg-3 .smg-kg{margin:0}}
  @media (max-width:359px){.smg-kr{grid-template-columns:minmax(0,1fr)}}`;
  document.head.appendChild(st);

  X.pasos = cl => { const n = Object.values(REG).filter(r => r.clase === cl.id).length; return `<div class="smg-pa" role="group" aria-label="Pasos de la clase">${[["lista", `1 · Lista${n ? ` (${n})` : ""}`], ["marcas", "2 · Marcas"]].map(([v, t]) => `<button data-act="smg-cp" data-v="${v}" ${S.smg.cp === v ? 'aria-current="step"' : ""}>${t}</button>`).join("")}</div>`; };
  A["smg-cp"] = el => { S.smg.cp = el.dataset.v; S.smg.cq = ""; G.pintar(true); };
  const elegido = cl => { const L = activos(cl); return L.find(e => e.k === S.smg.ek) || L[0] || null; };
  X.hechas = (cl, F) => { const L = activos(cl); return [F.reduce((n, r) => n + L.filter(e => completo(dato(r, e.k))).length, 0), F.length * L.length]; };
  X.aMedias = F => F.reduce((n, r) => n + datos(r).filter(([, d]) => lleno(d) && !completo(d)).length, 0);

  const mas = (r, k, c, v, n, tx, uni) => `<div class="smg-kg"><button data-act="smg-mm" data-pid="${esc(r.pid)}" data-c="${c}" data-v="-1" aria-label="Bajar ${tx} de ${esc(n)}">−</button><input id="smg-${c}-${esc(r.pid)}" data-smk="${c}" data-pid="${esc(r.pid)}" inputmode="decimal" autocomplete="off" placeholder="${uni}" aria-label="${tx} de ${esc(n)}" value="${v != null ? kgT(v) : ""}"><button data-act="smg-mm" data-pid="${esc(r.pid)}" data-c="${c}" data-v="1" aria-label="Subir ${tx} de ${esc(n)}">+</button></div>`;
  function resultado(r, e, t) {
    const d = dato(r, e.k), cli = S.clients[r.pid], sitio = cli ? "Guardado en su evolución" : "Guardado en su pasaporte"; let h = "";
    if (t === "fuerza") { const R = calc(d); if (R) { const x = d.x, ant = rm(r.pid, x, r); h = `<span class="smg-m">1RM estimado</span> <b class="g">${kgT(R.res)} kg</b><span class="ok">✓ ${sitio}${ant && R.res > ant.v ? ` · sube ${kgT(Math.round((R.res - ant.v) * 10) / 10)} kg` : ""}</span>${R.conf === "baja" ? `<span class="smg-m">Orientativo: sale mejor con 3 a 10 reps y cerca del límite.</span>` : ""}`; }
      else h = `<span class="smg-m">${!lleno(d) ? "Pon los kilos y el esfuerzo: el 1RM se calcula solo." : !(d.reps > 0) ? "Faltan las repeticiones para calcular el 1RM." : d.e == null ? "Marca el esfuerzo y se calcula y guarda el 1RM." : "Revisa los kilos."}</span>`; }
    else h = completo(d) ? `<b class="g">${dTx(d)}</b><span class="ok">✓ ${sitio}</span>` : `<span class="smg-m">Se guarda solo al escribirlo.</span>`;
    return `<div>${h}</div>${t === "fuerza" ? `<button class="btn" data-act="smg-cal" data-pid="${esc(r.pid)}">Calculadora</button>` : ""}`;
  }
  function tarjeta(r, cl, e, t) {
    const pid = r.pid, P = G.per(pid), n = G.nombreDe(pid), d = dato(r, e.k) || {}, x = d.rg && e.reg ? e.reg : e.x, base = e.k === "GLOBAL" ? G.baseDe(e.patron) : "", nv = base && (P.niv || {})[base], u = ultima(pid, x, r), M = rm(pid, x, r), et = P.exp ? "rir" : "rpe", rp = d.reps || repsDe(e.pauta), o = !u && e.k === "GLOBAL" && G.anterior(pid, cl, x, e.patron), nota = G.filas(pid).find(y => y.clase !== cl.id && y.fecha <= cl.fecha);
    const ref = [u ? `Última vez: <b style="color:var(--ink)">${dTx(u.d)}</b> (${esc(fmt(u.f))})` : o ? `Último en ${esc(min(G.corto(G.baseDe(o.r.patron))))}: <b style="color:var(--ink)">${kgT(o.r.kg)} kg</b> con ${esc(G.ejDe(o.r))}` : M ? "Primera vez en clase" : "Primera vez en este ejercicio", t === "fuerza" && M ? `Su 1RM: ${kgT(M.v)} kg${rp ? `. Para ${rp} reps dejando 2, unos <b style="color:var(--ink)">${kgT(paso(M.v / (1 + (rp + 2) / 30)))} kg</b>` : ""}` : ""].filter(Boolean).join("<br>");
    const campos = t === "fuerza" ? `<div class="smg-kr"><div><span class="smg-m">Kilos</span>${mas(r, e.k, "kg", d.kg, n, "Kilos", "kg")}</div><div><span class="smg-m">Repeticiones</span>${mas(r, e.k, "reps", d.reps, n, "Repeticiones", String(repsDe(e.pauta) || "reps"))}</div></div>
      <div><span class="smg-m">${P.exp ? "RIR · repeticiones que le quedaban" : "Esfuerzo (RPE)"}</span><div class="smg-es" role="group" aria-label="${P.exp ? "RIR" : "RPE"} de ${esc(n)}">${(P.exp ? [0, 1, 2, 3, 4, 5] : [5, 6, 7, 8, 9, 10]).map(v => `<button data-act="smg-me" data-pid="${esc(pid)}" data-v="${v}" aria-pressed="${d.e === v && d.et === et}">${v}</button>`).join("")}</div></div>`
      : t === "tiempo" ? `<div class="smg-tm"><input id="smg-tm-${esc(pid)}" data-smk="tm" data-pid="${esc(pid)}" inputmode="numeric" placeholder="0" aria-label="Minutos de ${esc(n)}" value="${d.v != null && d.v >= 60 ? Math.floor(d.v / 60) : ""}"><span class="smg-m">min</span><input id="smg-ts-${esc(pid)}" data-smk="ts" data-pid="${esc(pid)}" inputmode="decimal" placeholder="0" aria-label="Segundos de ${esc(n)}" value="${d.v != null ? kgT(d.v % 60) : ""}"><span class="smg-m">s</span></div>`
      : `<div class="smg-1">${mas(r, e.k, "v", d.v, n, UN[t], UN[t])}</div>`;
    return `<section class="card smg-p ${completo(d) ? "ok" : ""}"><header><button data-act="smg-pas" data-pid="${esc(pid)}" aria-label="Pasaporte de ${esc(n)}">${esc(n)}</button>${base ? `<span class="smg-t ${nv ? "ac" : ""}">${nv ? `Nivel ${nv}` : "Sin nivel"}</span>` : ""}</header>
      ${P.evitar ? `<div class="smg-ev">Evitar: ${esc(min(P.evitar))}</div>` : ""}${nota && nota.nota ? `<div class="smg-m">Nota del ${esc(fmt(nota.fecha))}: ${esc(nota.nota)}</div>` : ""}<div class="smg-m">${ref}</div>${campos}
      ${e.reg ? `<button class="smg-rg" data-act="smg-mr" data-pid="${esc(pid)}" aria-pressed="${!!d.rg}">${d.rg ? "✓ " : ""}Ha hecho la regresión: ${esc(e.reg)}</button>` : ""}
      <div class="smg-rs" id="smg-rs-${esc(pid)}">${resultado(r, e, t)}</div>
      <input id="smg-nt-${esc(pid)}" data-smr="nota" data-pid="${esc(pid)}" maxlength="300" placeholder="Molestia o nota" aria-label="Molestia o nota de ${esc(n)}" value="${esc(r.nota || "")}"></section>`;
  }
  X.marcas = (cl, F) => {
    const L = activos(cl), e = elegido(cl), T = todos(cl); if (!T.length) return "";
    if (!F.length) return `<section class="card"><h2>Primero, la lista</h2><p class="smg-m">Marca quién ha venido y aquí saldrá cada persona para apuntar sus marcas.</p><div class="smg-bt"><button class="btn smg-fin" data-act="smg-cp" data-v="lista">Pasar lista</button></div></section>`;
    const barra = `<div class="smg-ej" role="group" aria-label="Ejercicio">${L.map(x => { const n = F.filter(r => completo(dato(r, x.k))).length; return `<button data-act="smg-ek" data-v="${x.k}" aria-pressed="${!S.smg.em && !!e && x.k === e.k}"><small>${x.p}${x.pauta ? ` · ${esc(x.pauta)}` : ""}</small><span>${esc(x.x)}</span><small>${n === F.length ? "✓ Todos" : `${n} de ${F.length}`}</small></button>`; }).join("")}${T.length > L.length || (cl.mas || []).length ? `<button class="m" data-act="smg-em" aria-expanded="${!!S.smg.em}">+ Otro<small>de la sesión</small></button>` : ""}</div>`;
    if (S.smg.em || !e) return `${barra}<section class="card"><h2>¿Qué más queréis medir hoy?</h2><p class="smg-m">El pesado y el capacitativo salen siempre. Añade cualquier otro de la sesión.</p><div class="smg-ch">${T.filter(x => !DE_SERIE(x.k)).map(x => { const si = (cl.mas || []).includes(x.k); return `<button data-act="smg-emt" data-v="${x.k}" aria-pressed="${si}">${si ? "✓ " : ""}${esc(x.x)} <small>${x.p}</small></button>`; }).join("")}</div>${e ? `<div class="smg-bt"><button class="btn" data-act="smg-em">Hecho</button></div>` : ""}</section>`;
    const t = tipoDe(cl, e), con = F.some(r => { const d = dato(r, e.k); return d && (lleno(d) || d.e != null); });
    return `${barra}${e.k === "GLOBAL" ? "" : `<div class="smg-md"><label for="smg-md">Se mide en</label><select id="smg-md" ${con ? "disabled" : ""}>${TIPOS.map(([v, l]) => `<option value="${v}" ${v === t ? "selected" : ""}>${l}</option>`).join("")}</select>${con ? `<span class="smg-m">Para medirlo de otra forma, borra antes las marcas de hoy.</span>` : ""}</div>`}
      <div class="smg-g">${F.map(r => tarjeta(r, cl, e, t)).join("")}</div>`;
  };
  A["smg-ek"] = el => { S.smg.ek = el.dataset.v; S.smg.em = false; G.pintar(); };
  A["smg-em"] = () => { S.smg.em = !S.smg.em; G.pintar(); };
  A["smg-emt"] = async el => { const cl = CLA[S.smg.cl], k = el.dataset.v, L = cl.mas || [], si = L.includes(k);
    if (si && Object.values(REG).some(r => r.clase === cl.id && lleno(dato(r, k)))) { toast("Ese ejercicio ya tiene marcas: bórralas antes de quitarlo"); return; }
    const p = X.claseSet(cl, { mas: si ? L.filter(x => x !== k) : [...L, k] }); if (!si) { S.smg.ek = k; S.smg.em = false; } G.pintar(); await p; };
  const act = () => { const cl = CLA[S.smg.cl]; return cl && elegido(cl); };
  A["smg-mm"] = el => { const { pid, c } = el.dataset, s = +el.dataset.v, e = act(), cl = CLA[S.smg.cl]; if (!e) return; const r0 = REG[cl.id + "__" + pid];
    edita(pid, e.k, d => {
      if (c === "reps") { d.reps = Math.max(1, Math.min(50, (d.reps == null ? (repsDe(e.pauta) || 8) - s : d.reps) + s)); return; }
      const v = d[c]; if (v == null) { const x = d.rg && e.reg ? e.reg : e.k === "GLOBAL" ? dato(r0, "GLOBAL").x || e.x : e.x, u = ultima(pid, x, r0), y = u && (c === "kg" ? u.d.kg : u.d.t === d.t ? u.d.v : null); if (y == null && s < 0) return; d[c] = y != null ? y : 1; return; }
      const kg = c === "kg" || d.t === "kg"; d[c] = Math.min(kg ? 500 : 9999, Math.max(0, Math.round((v + s * (kg && (v > 30 || (v === 30 && s > 0)) ? 2.5 : 1)) * 100) / 100)); }); G.pintar(); };
  A["smg-me"] = el => { const e = act(), v = +el.dataset.v, et = G.per(el.dataset.pid).exp ? "rir" : "rpe"; if (!e) return; const r = REG[S.smg.cl + "__" + el.dataset.pid], a = dato(r, e.k) || {}; edita(el.dataset.pid, e.k, d => { d.e = a.e === v && a.et === et ? null : v; }); G.pintar(); };
  A["smg-mr"] = el => { const e = act(); if (!e) return; const r = REG[S.smg.cl + "__" + el.dataset.pid], a = dato(r, e.k) || {}; edita(el.dataset.pid, e.k, d => { d.rg = !a.rg; }); G.pintar(); };

  /* ---------- calculadora ---------- */
  A["smg-cal"] = el => { const e = act(), pid = el.dataset.pid; if (!e) return; const r = REG[S.smg.cl + "__" + pid], d = dato(r, e.k) || {}, x = d.rg && e.reg ? e.reg : e.x, u = ultima(pid, x, r), exp = !!G.per(pid).exp, f = d.kg != null ? d : u && u.d.t === "fuerza" ? u.d : {};
    S.smgC = { pid, k: e.k, x, exp, kg: f.kg ?? null, reps: f.reps || repsDe(e.pauta) || 8, q: f.e == null ? 2 : Math.max(0, f.et === "rir" ? f.e : 10 - f.e) }; pinCal(); };
  function pinCal() { const C = S.smgC, cam = (c, l, uni) => `<div><label class="smg-l" for="smg-c-${c}" style="margin:0">${l}</label><div class="smg-kg"><button data-act="smg-cc" data-c="${c}" data-v="-1" aria-label="Bajar ${l}">−</button><input id="smg-c-${c}" data-smc="${c}" inputmode="decimal" autocomplete="off" placeholder="${uni}" value="${C[c] == null ? "" : kgT(C[c])}"><button data-act="smg-cc" data-c="${c}" data-v="1" aria-label="Subir ${l}">+</button></div></div>`;
    modal(`<div class="smgm smg-cal"><h2>Calculadora de 1RM</h2><p class="smg-m">${esc(G.nombreDe(C.pid))} · ${esc(C.x)}</p><div class="smg-3">${cam("kg", "Kilos", "kg")}${cam("reps", "Repeticiones", "reps")}${cam("q", "Le quedaban (RIR)", "0")}</div><div id="smg-cr" role="status">${calRes()}</div>
      ${S.clients[C.pid] ? `<p class="smg-m">¿Has medido la velocidad? <button class="linkbtn" data-act="smg-ckp">Abrir K-Power</button></p>` : ""}
      <div class="row" style="flex-wrap:wrap"><span class="spacer"></span><button class="btn" data-act="modal-close">Cerrar</button><button class="btn primary" id="smg-cok" data-act="smg-cok" ${calR() ? "" : "disabled"}>Apuntar esta marca</button></div></div>`); }
  const calR = () => { const C = S.smgC; return C && C.kg > 0 && C.reps > 0 && C.q >= 0 ? K.calcB(C.kg, C.reps, C.q, false) : null; };
  function calRes() { const R = calR(); if (!R) return `<p class="smg-cr smg-m">Pon los kilos que ha movido.</p>`;
    return `<div class="smg-cr"><span class="smg-m">1RM estimado</span><b>${kgT(R.res)} kg</b>${R.conf === "baja" ? `<span class="smg-m">Orientativo: sale mejor con 3 a 10 reps y RIR de 0 a 3.</span>` : ""}</div><span class="smg-l">Kilos para cada intensidad y reps que podría hacer</span><div class="smg-pt">${[90, 85, 80, 75, 70, 65, 60, 50].map(p => `<div>${p} %<b>${kgT(paso(R.res * p / 100))} kg</b>${Math.max(1, Math.round(30 * (100 / p - 1)))} reps</div>`).join("")}</div>`; }
  const refCal = () => { const a = $("#smg-cr"), b = $("#smg-cok"); if (a) a.innerHTML = calRes(); if (b) b.disabled = !calR(); };
  A["smg-cc"] = el => { const C = S.smgC, c = el.dataset.c, s = +el.dataset.v, v = C[c]; if (c === "kg") C.kg = v == null ? 20 : Math.max(0, Math.min(500, v + s * (v > 30 || (v === 30 && s > 0) ? 2.5 : 1))); else C[c] = Math.max(c === "q" ? 0 : 1, Math.min(c === "q" ? 5 : 30, (v || 0) + s)); $("#smg-c-" + c).value = kgT(C[c]); refCal(); };
  A["smg-cok"] = () => { const C = S.smgC; if (!calR()) return; closeModal(); edita(C.pid, C.k, d => { d.kg = C.kg; d.reps = C.reps; d.e = C.exp ? C.q : Math.max(5, 10 - C.q); }, true); G.pintar(); toast(`Apuntado: ${kgT(C.kg)} kg × ${C.reps}`); };
  A["smg-ckp"] = () => { const C = S.smgC; closeModal(); K.abrir({ cid: C.pid, ej: C.x, modo: "a" }); };

  /* ---------- campos ---------- */
  document.addEventListener("input", ev => { const el = ev.target, d = el.dataset || {};
    if (d.smc && S.smgC) { const v = dec(el.value); S.smgC[d.smc] = v !== null && isFinite(v) && v >= 0 ? v : null; refCal(); return; }
    if (!d.smk) return; const e = act(), pid = d.pid; if (!e) return; const t = tipoDe(CLA[S.smg.cl], e);
    if (d.smk === "tm" || d.smk === "ts") { const m = dec($("#smg-tm-" + CSS.escape(pid)).value), s = dec($("#smg-ts-" + CSS.escape(pid)).value); if ((m !== null && !(m >= 0)) || (s !== null && !(s >= 0))) return; const v = (m || 0) * 60 + (s || 0); edita(pid, e.k, o => { o.v = v > 0 ? Math.round(v * 10) / 10 : null; }); }
    else { const v = dec(el.value), tope = d.smk === "reps" ? 50 : d.smk === "kg" || t === "kg" ? 500 : 9999; if (v !== null && !(isFinite(v) && v >= 0 && v <= tope)) return; edita(pid, e.k, o => { o[d.smk] = v; if (d.smk === "reps" && v === null) o.borraReps = true; }); }
    const r = REG[S.smg.cl + "__" + pid], b = $("#smg-rs-" + CSS.escape(pid)); if (b && r) b.innerHTML = resultado(r, e, t);
    if (d.smk === "kg" && r) { const x = $("#smg-reps-" + CSS.escape(pid)), y = dato(r, e.k); if (x && !x.value && y && y.reps) x.value = y.reps; }
  });
  document.addEventListener("change", async ev => { const el = ev.target, d = el.dataset || {};
    if (d.smk) { const v = dec(el.value), tope = d.smk === "reps" ? 50 : d.smk === "kg" ? 500 : 9999; if (v !== null && !(isFinite(v) && v >= 0 && v <= tope)) toast(`Revisa el dato: tiene que ser un número entre 0 y ${tope}`);
      setTimeout(() => G.cuandoPueda(() => { const a = document.activeElement; if (S.view === "grupos" && S.smg.ap === "clase" && !(a && a.dataset && (a.dataset.smk || a.dataset.smr))) G.pintar(); }), 30); }
    else if (el.id === "smg-md") { const cl = CLA[S.smg.cl], e = act(); if (!cl || !e) return; el.blur(); const p = X.claseSet(cl, { mide: { ...(cl.mide || {}), [e.k]: el.value } }); G.pintar(); await p; }
  });
  /* al terminar se guarda qué ejercicios se midieron y cómo */
  X.alTerminar = cl => { const L = todos(cl), mide = { ...(cl.mide || {}) }; activos(cl).forEach(e => { if (e.k !== "GLOBAL") mide[e.k] = tipoDe(cl, e); }); return { ejs: L, mide }; };
  Object.assign(G, { todos, activos, dato, repsDe });
})();
