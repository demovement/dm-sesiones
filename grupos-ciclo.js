/* DE MOVEMENT book · Smart Groups · parte 4: Semana 9 y «Cómo van los grupos» (se carga tras grupos-sala.js)
   - `sgajustes/tests` = {t: {1..5: {tid, nombre, que, mide}}} (lunes a viernes; mide = rondas | tiempo | reps | metros | kilos | "" sin decidir). `tid` cambia
     si el test pasa a ser otro: solo se comparan resultados con el mismo tid y la misma medida. De serie, `SERIE`.
   - `sgtests` una fila por persona y día, id = fecha__persona {pid, persona, fecha, dia, tid, test, mide, v (tiempo en segundos), r (repeticiones sueltas de
     la ronda sin acabar), rg (con regresión), por}. Se guarda al teclear, como los kilos (guardaFila de grupos-clase.js).
   - «Antes» = su resultado anterior en ese test, de una semana anterior. Con regresión distinta no se compara.
   - Cómo van: `cuentas()`. Los niveles suben solo a mano; `subir()` propone a quién valorar (3 últimos cómodos: RPE ≤7 o RIR ≥3, sin regresión). */
(function () {
  "use strict";
  const G = window.DMgrupos; if (!G || !G.PAT) return; const { X, VISTAS, PADRE, APS, puede, pintar, larga, lunes, semCiclo, nrm, yo, PER, REG, PAT, corto, nombreDe, per, filas, ejDe, baseDe, kgT } = G;
  const RES = {}; let CF = null; const DIA = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"], MIDE = { rondas: "Rondas", tiempo: "Tiempo", reps: "Repeticiones", metros: "Metros", kilos: "Kilos" };
  const SERIE = { 1: { tid: "d1", nombre: "AMRAP de 25 min", que: "", mide: "rondas" }, 2: { tid: "d2", nombre: "5 rondas por tiempo", que: "", mide: "tiempo" }, 3: { tid: "d3", nombre: "EMOM por bloques", que: "", mide: "" }, 4: { tid: "d4", nombre: "Híbrido, AMRAP de 30 min", que: "", mide: "rondas" }, 5: { tid: "d5", nombre: "Chipper, máximo 28 min", que: "", mide: "tiempo" } };
  const testN = d => ((CF && CF.t) || {})[d] || SERIE[d], diaDe = f => new Date(f + "T12:00:00").getDay();
  X.testDe = f => semCiclo(f) === 9 && diaDe(f) >= 1 && diaDe(f) <= 5 ? testN(diaDe(f)) : null;

  /* ---------- resultados ---------- */
  function lee(t, m) { // texto → {v, r} | null (vacío) | undefined (no se entiende)
    const x = String(t || "").trim().replace(",", "."); if (!x) return null; let a;
    if (m === "tiempo") { if ((a = /^(\d{1,3})[:.' ](\d{1,2})$/.exec(x))) return +a[2] < 60 ? { v: +a[1] * 60 + +a[2] } : undefined; if (/^\d{1,2}$/.test(x)) return { v: +x * 60 }; if (/^\d{3,4}$/.test(x)) return +x.slice(-2) < 60 ? { v: +x.slice(0, -2) * 60 + +x.slice(-2) } : undefined; return undefined; }
    if (m === "rondas") return (a = /^(\d{1,3})(?:\s*\+\s*(\d{1,3}))?$/.exec(x)) ? { v: +a[1], r: +(a[2] || 0) } : undefined;
    return /^\d{1,5}(\.\d{1,2})?$/.test(x) ? { v: +x } : undefined;
  }
  const dice = r => r.v == null ? "" : r.mide === "tiempo" ? `${Math.floor(r.v / 60)}:${String(r.v % 60).padStart(2, "0")}` : r.mide === "rondas" ? r.v + (r.r ? ` + ${r.r}` : "") : kgT(r.v), uni = r => dice(r) + ({ rondas: r.v === 1 && !r.r ? " ronda" : " rondas", reps: " repeticiones", metros: " m", kilos: " kg" }[r.mide] || "");
  const deP = pid => Object.values(RES).filter(r => r.pid === pid && r.v != null).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const antes = r => deP(r.pid).find(x => x.tid === r.tid && x.mide === r.mide && x.fecha < lunes(r.fecha));
  function compara(r) { const a = r.v != null && antes(r); if (!a) return null; if (!!a.rg !== !!r.rg) return { a, d: null }; let d = r.v - a.v || (r.r || 0) - (a.r || 0); if (r.mide === "tiempo") d = -d; return { a, d: Math.sign(d) }; }
  const tag = c => !c ? "" : c.d === null ? `<span class="smg-t">No comparable</span>` : c.d > 0 ? `<span class="smg-t ok">Mejora</span>` : c.d < 0 ? `<span class="smg-t no">Baja</span>` : `<span class="smg-t">Igual</span>`;
  X.tests = pid => { const L = deP(pid).slice(0, 10); return L.length ? `<span class="smg-l">Tests de la semana 9</span><ul class="smg-up">${L.map(r => `<li><span>${esc(r.test)}${r.rg ? " (con regresión)" : ""}<br><span class="smg-m" style="margin:0">${esc(fmt(r.fecha))}</span></span><span style="text-align:right"><b>${esc(uni(r))}</b> ${tag(compara(r))}</span></li>`).join("")}</ul>` : ""; };
  X.test = f => { const t = X.testDe(f); return t ? `<div class="smg-av" style="margin-top:12px">${f === today() ? "Hoy toca test" : "Ese día toca test"}: <b>${esc(t.nombre)}</b><div class="smg-bt"><button class="btn" data-act="smg-9ir" data-v="${f}">Apuntar resultados</button></div></div>` : ""; };

  /* ---------- semanas con tests ---------- */
  const delCiclo = () => { const c = G.ciclo(); return c && c.inicio ? addDays(lunes(c.inicio), 56) : ""; };
  function semanas() { const S9 = new Set(Object.values(RES).filter(r => r.v != null).map(r => lunes(r.fecha))); if (delCiclo()) S9.add(delCiclo()); if (S.smg.sw) S9.add(S.smg.sw); return [...S9].sort(); }
  function semana() { const L = semanas(); if (S.smg.sw) return S.smg.sw; return L.filter(x => x <= today()).pop() || L[0] || ""; }

  /* ---------- estilos ---------- */
  const st = document.createElement("style");
  st.textContent = `
  .smg-tr{display:grid;grid-template-columns:minmax(0,1fr) 130px 128px 116px;gap:8px 12px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}
  .smg-tr:first-child{border-top:0}.smg-tr > span:last-child{justify-self:end}
  .smg-tr > div{min-width:0;overflow-wrap:anywhere}
  .smg-pn{border:0;background:none;padding:0;min-height:44px;font:inherit;font-size:15px;font-weight:650;color:var(--ink);text-align:left;cursor:pointer;overflow-wrap:anywhere}
  .smg .smg-tr input{text-align:center;font-family:var(--f-num,inherit);font-size:17px;font-weight:600;min-width:0;width:100%}
  .smg-dia{margin-bottom:14px}
  .smg-kp{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:14px}
  .smg .smg-kp .card{margin:0;padding:14px}.smg-kp b{display:block;font-family:var(--f-num,inherit);font-size:24px;line-height:1.2}
  .smg-bar{display:flex;gap:2px;border-radius:8px;overflow:hidden;margin:4px 0 12px}
  .smg-bar i{min-width:26px;text-align:center;font-style:normal;font-family:var(--f-num,inherit);font-size:13px;font-weight:600;padding:6px 0}
  .smg-n1{background:color-mix(in srgb,var(--accent) 16%,var(--surface));color:var(--ink)}.smg-n2{background:color-mix(in srgb,var(--accent) 45%,var(--surface));color:var(--ink)}.smg-n3{background:var(--vis-acc-fill,var(--accent));color:var(--vis-acc-fill-ink,#fff)}
  .smg-ley{display:flex;flex-wrap:wrap;gap:4px 14px;margin:8px 0 12px;font-size:13px;color:var(--muted)}.smg-ley i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:5px;vertical-align:-1px}
  @media (max-width:760px){.smg-kp{grid-template-columns:repeat(2,minmax(0,1fr))}.smg-tr{grid-template-columns:minmax(0,1fr) 128px}.smg-tr .smg-9i{grid-row:2}.smg-tr .smg-rg{grid-row:2}.smg-tr > span:last-child{grid-row:1;grid-column:2}}`;
  document.head.appendChild(st);

  /* ---------- Semana 9 ---------- */
  const MAS = {}; // personas añadidas a mano hoy, aún sin resultado: fecha → Set
  const idF = (f, pid) => f + "__" + pid;
  function gente(f) { const s = new Set(Object.values(REG).filter(r => r.fecha === f).map(r => r.pid)); Object.values(RES).forEach(r => { if (r.fecha === f) s.add(r.pid); }); (MAS[f] || []).forEach(p => s.add(p)); return [...s].sort((a, b) => nombreDe(a).localeCompare(nombreDe(b), "es")); }
  const encuentra = () => { const q = (S.smg.q9 || "").trim(), ya = new Set(gente(fechaD())); return q ? `<div class="smg-ch">${G.buscar(q).map(x => `<button data-act="smg-9p" data-pid="${esc(x.pid)}" aria-pressed="${ya.has(x.pid)}">${ya.has(x.pid) ? "✓ " : ""}${esc(x.n)}</button>`).join("") || `<p class="smg-m">Nadie con ese nombre. Puedes añadirlo en «Personas».</p>`}</div>` : ""; };
  const fechaD = () => addDays(semana(), S.smg.d9 - 1);
  VISTAS.s9 = () => {
    const w = semana(), cab = x => `<div class="smg-h"><div><h1>Semana 9</h1><p class="smg-m">${x}</p></div>`;
    if (!w) return cab("Los mismos tests en cada ciclo, para poder comparar") + `</div><div class="smg-av">Falta la fecha de inicio del ciclo. Con ella sabremos qué semana toca hacer los tests.<div class="smg-bt"><button class="btn" data-act="smg-ap" data-v="inicio">Poner la fecha</button></div></div>`;
    if (!S.smg.d9) S.smg.d9 = lunes(today()) === w ? Math.min(5, diaDe(today()) || 5) : 1;
    const f = fechaD(), t = testN(S.smg.d9), W = semanas(), i = W.indexOf(w), fut = f > today(), P = fut ? [] : gente(f);
    const fila = pid => { const g = RES[idF(f, pid)], b = g || { pid, fecha: f, tid: t.tid, mide: t.mide }, m = b.mide, a = antes(b), n = nombreDe(pid);
      return `<div class="smg-tr"><div><button class="smg-pn" data-act="smg-pas" data-pid="${esc(pid)}">${esc(n)}</button><div class="smg-m" style="margin:0">${a ? `Antes: ${esc(uni(a))}${a.rg ? ", con regresión" : ""} (${esc(fmt(a.fecha))})` : "Primera vez en este test"}</div></div>
        <input class="smg-9i" id="smg-9i-${esc(pid)}" data-sm9="${esc(pid)}" inputmode="${{ tiempo: "numeric", rondas: "tel", reps: "numeric" }[m] || "decimal"}" autocomplete="off" placeholder="${{ tiempo: "min:seg", rondas: "7 + 12", metros: "metros", kilos: "kg" }[m] || "reps"}" aria-label="${MIDE[m]} de ${esc(n)}" value="${g ? esc(dice(g)) : ""}">
        <button class="smg-rg" data-act="smg-9rg" data-pid="${esc(pid)}" aria-pressed="${!!(g && g.rg)}" ${g && g.v != null ? "" : "disabled"}>${g && g.rg ? "✓ " : ""}Regresión</button><span>${g ? tag(compara(g)) : ""}</span></div>`; };
    return `${cab(`Del ${esc(fmt(w))} al ${esc(fmt(addDays(w, 4)))}. Los mismos tests en cada ciclo, para poder comparar.`)}${W.length > 1 ? `<div class="row" style="gap:6px"><button class="btn" data-act="smg-9w" data-v="${esc(W[i - 1] || "")}" ${i > 0 ? "" : "disabled"} aria-label="Tests anteriores">‹</button><button class="btn" data-act="smg-9w" data-v="${esc(W[i + 1] || "")}" ${i < W.length - 1 ? "" : "disabled"} aria-label="Tests siguientes">›</button></div>` : ""}</div>
    <div class="smg-seg smg-dia" role="group" aria-label="Día">${DIA.map((d, k) => `<button data-act="smg-9d" data-v="${k + 1}" aria-pressed="${S.smg.d9 === k + 1}" aria-label="${d}">${innerWidth < 600 ? "LMXJV"[k] : d}</button>`).join("")}</div>
    <section class="card"><div class="smg-b"><h2>${esc(t.nombre)}</h2><button class="btn" data-act="smg-9ed">Cambiar el test</button></div><p class="smg-m">${esc(larga(f))}${t.mide ? ` · Se apunta: ${MIDE[t.mide].toLowerCase()}` : ""}</p>${t.que ? `<p style="white-space:pre-line">${esc(t.que)}</p>` : ""}
      ${!t.mide ? `<div class="smg-av">Falta decidir qué se apunta este día. Elígelo en «Cambiar el test».</div>` : fut ? `<p class="smg-m">Los resultados se podrán apuntar a partir de ese día.</p>`
      : `<input type="search" id="smg-9q" value="${esc(S.smg.q9 || "")}" placeholder="Buscar a otra persona" aria-label="Buscar a otra persona" autocomplete="off" style="margin-top:12px"><div id="smg-9x">${encuentra()}</div><div style="margin-top:10px">${P.map(fila).join("") || `<p class="smg-m">Saldrán aquí quienes marquéis en las clases de este día. También puedes buscarlos arriba.</p>`}</div>${P.length ? `<p class="smg-m">${{ tiempo: "Escribe 24:10 o 2410. Menos tiempo es mejor.", rondas: "Escribe las rondas enteras y, si quieres, las repeticiones de más: 7 + 12." }[t.mide] || ""}</p>` : ""}`}</section>`;
  };
  A["smg-9d"] = el => { S.smg.d9 = +el.dataset.v; S.smg.q9 = ""; pintar(); }; A["smg-9w"] = el => { if (el.dataset.v) { S.smg.sw = el.dataset.v; pintar(); } };
  A["smg-9ir"] = el => { S.smg.sw = lunes(el.dataset.v); S.smg.d9 = diaDe(el.dataset.v); S.smg.ap = "s9"; pintar(true); };
  A["smg-9p"] = el => { const f = fechaD(), p = el.dataset.pid; if (!gente(f).includes(p)) (MAS[f] = MAS[f] || new Set()).add(p); S.smg.q9 = ""; pintar(); const i = document.getElementById("smg-9i-" + p); if (i) i.focus(); };
  A["smg-9rg"] = el => { const r = RES[idF(fechaD(), el.dataset.pid)]; if (!r) return; G.guardaFila({ ...r, rg: !r.rg }, true, "sgtests", RES); pintar(); };
  function apunta(pid, txt) { // → false si no se entiende
    const f = fechaD(), t = testN(S.smg.d9), id = idF(f, pid), g = RES[id], b = g || { id, pid, persona: nombreDe(pid), fecha: f, dia: S.smg.d9, tid: t.tid, test: t.nombre, mide: t.mide, rg: false, creado: new Date().toISOString() }, x = lee(txt, b.mide); if (x === undefined) return false;
    if (!x) { if (g) { if (g.v != null) (MAS[f] = MAS[f] || new Set()).add(pid); G.guardaFila({ ...g, v: null, r: 0, por: yo() }, false, "sgtests", RES); } return true; }
    G.guardaFila({ ...b, v: x.v, r: x.r || 0, por: yo() }, false, "sgtests", RES); return true;
  }
  document.addEventListener("input", e => { const d = e.target.dataset || {}; if (e.target.id === "smg-9q") { S.smg.q9 = e.target.value; $("#smg-9x").innerHTML = encuentra(); } else if (d.sm9) apunta(d.sm9, e.target.value); });
  document.addEventListener("change", e => { const d = e.target.dataset || {}; if (!d.sm9) return; if (!apunta(d.sm9, e.target.value)) { toast("No entiendo ese resultado. Mira el ejemplo de debajo"); return; }
    const g = RES[idF(fechaD(), d.sm9)], f = e.target.closest(".smg-tr"); if (!g || !f) return; // se retoca solo su fila: así no se pierde el foco al pasar a la siguiente
    e.target.value = dice(g); f.querySelector(".smg-rg").disabled = g.v == null; f.lastElementChild.innerHTML = tag(compara(g)); });

  /* ---------- cambiar un test ---------- */
  const usado = tid => Object.values(RES).some(r => r.tid === tid && r.v != null);
  function hoja() { const E = S.smg.te, t = testN(E.d); modal(`<div class="smgm"><h2>Test del ${DIA[E.d - 1].toLowerCase()}</h2><label class="smg-l" for="smg-9n">Nombre</label><input id="smg-9n" maxlength="80" value="${esc(E.nombre)}"><label class="smg-l" for="smg-9t">En qué consiste</label><textarea id="smg-9t" rows="4" maxlength="800" placeholder="Ejercicios, repeticiones y cargas">${esc(E.que)}</textarea>
    <span class="smg-l">Qué se apunta</span><div class="smg-ch" style="margin-top:0">${Object.entries(MIDE).map(([k, n]) => `<button data-act="smg-9m" data-v="${k}" aria-pressed="${E.mide === k}">${n}</button>`).join("")}</div>
    ${usado(t.tid) ? `<label style="display:flex;gap:10px;align-items:center;min-height:44px;margin-top:12px"><input type="checkbox" id="smg-9o" ${E.otro ? "checked" : ""} style="width:22px;height:22px;flex:none"><span>Es un test distinto: no compararlo con los resultados anteriores</span></label>` : ""}
    <div class="row" style="margin-top:14px"><span class="spacer"></span><button class="btn" data-act="modal-close">Cancelar</button><button class="btn primary" data-act="smg-9ok">Guardar</button></div></div>`); }
  const recoge = () => { const E = S.smg.te; E.nombre = $("#smg-9n").value.trim(); E.que = $("#smg-9t").value.trim(); E.otro = !!($("#smg-9o") || {}).checked; return E; };
  A["smg-9ed"] = () => { const t = testN(S.smg.d9); S.smg.te = { d: S.smg.d9, nombre: t.nombre, que: t.que || "", mide: t.mide, otro: false }; hoja(); };
  A["smg-9m"] = el => { const E = recoge(); E.mide = el.dataset.v; document.querySelectorAll('[data-act="smg-9m"]').forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === E.mide))); };
  A["smg-9ok"] = async () => { const E = recoge(), v = testN(E.d); if (!E.nombre) { toast("Ponle un nombre al test"); return; } if (!E.mide) { toast("Elige qué se apunta"); return; }
    const n = { t: { ...((CF && CF.t) || SERIE), [E.d]: { tid: usado(v.tid) && (E.otro || E.mide !== v.mide) ? "t" + rid() : v.tid, nombre: E.nombre, que: E.que, mide: E.mide } }, por: yo() }; try { await write("sgajustes/tests", n); } catch (e) { return; } CF = n; closeModal(); pintar(); toast("Test guardado"); };

  /* ---------- Cómo van los grupos ---------- */
  function cuentas() {
    const t = today(), c = G.ciclo(), ini = c && c.inicio && lunes(c.inicio) <= t ? lunes(c.inicio) : addDays(t, -63), conC = new Set([...Object.values(REG), ...Object.values(RES).filter(r => r.v != null)].map(r => r.pid)), P = [...new Set([...Object.keys(PER), ...conC])].filter(p => per(p).activo !== false);
    const suben = P.filter(p => { const o = per(p); return PAT.some(x => { const H = (o.nivHist || []).filter(h => h.p === x && h.f >= ini).sort((a, b) => a.f.localeCompare(b.f)); return H.length && ((o.niv || {})[x] || 0) > (H[0].de || H[0].a); }); });
    const W = [...new Set(Object.values(RES).filter(r => r.v != null).map(r => lunes(r.fecha)))].sort().pop() || "", M = {}; Object.values(RES).forEach(r => { if (r.v == null || lunes(r.fecha) !== W) return; const x = compara(r); if (x && x.d !== null) M[r.pid] = (M[r.pid] || 0) + x.d; });
    const R = Object.values(REG).filter(r => r.fecha <= t), pri = R.reduce((a, r) => r.fecha < a ? r.fecha : a, t), nS = Math.max(1, Math.min(4, (daysBetween(pri, t) + 1) / 7)), R4 = R.filter(r => r.fecha > addDays(t, -28)), n4 = new Set(R4.map(r => r.pid)).size;
    const des = P.map(p => { const F = filas(p); return per(p).desde || (F.length ? F[F.length - 1].fecha : ""); }).filter(f => f && f <= t), meses = des.length ? des.reduce((a, f) => a + daysBetween(f, t), 0) / des.length / 30.44 : null;
    const faltan = P.map(p => ({ p, u: (filas(p).find(r => r.fecha <= t) || {}).fecha })).filter(x => x.u && daysBetween(x.u, t) >= 14).sort((a, b) => a.u.localeCompare(b.u));
    return { ini, enCiclo: !!(c && c.inicio && lunes(c.inicio) <= t), P, suben, W, mej: Object.values(M).filter(x => x > 0).length, comp: Object.keys(M).length, frec: n4 ? R4.length / n4 / nS : null, meses, faltan, subir: subir(P) };
  }
  function subir(P) { const L = []; P.forEach(p => PAT.forEach(x => { const n = (per(p).niv || {})[x]; if (!n || n > 2) return; const h = (per(p).nivHist || []).filter(h => h.p === x).map(h => h.f).sort().pop() || "";
    const F = filas(p).filter(r => baseDe(r.patron) === x && r.kg != null && r.e != null && r.fecha > h && r.fecha > addDays(today(), -63)).slice(0, 3); if (F.length === 3 && F.every(r => !r.rg && (r.et === "rir" ? r.e >= 3 : r.e <= 7))) L.push({ p, x, n }); })); return L; }
  VISTAS.van = () => {
    const K = cuentas(), k = (b, t) => `<div class="card"><b>${b}</b><span class="smg-m">${t}</span></div>`, dec = x => (Math.round(x * 10) / 10).toFixed(1).replace(".", ","), m = K.meses == null ? null : Math.round(K.meses), sem = f => { const n = Math.floor(daysBetween(f, today()) / 7); return `${n} semanas`; };
    const fila = (p, t, tg) => `<li><button class="smg-r" data-act="smg-pas" data-pid="${esc(p)}"><span><b>${esc(nombreDe(p))}</b><span class="smg-m">${t}</span></span>${tg}<span aria-hidden="true">›</span></button></li>`;
    if (!K.P.length) return `<div class="smg-h"><div><h1>Cómo van los grupos</h1></div></div><section class="card"><p class="smg-m">Aún no hay datos. Saldrán aquí cuando deis las primeras clases y rellenéis los pasaportes.</p></section>`;
    return `<div class="smg-h"><div><h1>Cómo van los grupos</h1><p class="smg-m">${K.P.length} ${K.P.length === 1 ? "persona" : "personas"} · ${K.enCiclo ? `Ciclo que empezó el ${esc(fmt(K.ini))}` : "Últimas 9 semanas"}</p></div></div>
    <div class="smg-kp">${k(K.suben.length, K.suben.length === 1 ? "ha subido de nivel" : "han subido de nivel")}${k(K.comp ? `${K.mej} de ${K.comp}` : "Sin datos", K.comp ? `${K.mej === 1 ? "mejora" : "mejoran"} en la semana 9 (${esc(fmt(K.W))})` : "para comparar la semana 9: hacen falta dos ciclos")}${k(K.frec == null ? "Sin datos" : dec(K.frec), "clases por semana y persona, último mes")}${k(m == null ? "Sin datos" : m < 1 ? "Menos de 1 mes" : `${m} ${m === 1 ? "mes" : "meses"}`, "de permanencia media")}</div>
    <div class="smg-2"><section class="card"><h2>Personas en cada nivel</h2><div class="smg-ley">${[1, 2, 3].map(n => `<span><i class="smg-n${n}"></i>Nivel ${n}</span>`).join("")}</div>${PAT.map(x => { const N = [1, 2, 3].map(n => K.P.filter(p => (per(p).niv || {})[x] === n).length), s = K.P.length - N[0] - N[1] - N[2]; return `<div class="smg-b"><span>${corto(x)}</span>${s ? `<span class="smg-m" style="margin:0">${s} sin nivel</span>` : ""}</div><div class="smg-bar" role="img" aria-label="${corto(x)}: ${N[0]} en nivel 1, ${N[1]} en nivel 2, ${N[2]} en nivel 3">${N.map((n, i) => n ? `<i class="smg-n${i + 1}" style="flex:${n}">${n}</i>` : "").join("") || `<i style="flex:1;background:var(--surface-2);color:var(--muted)">0</i>`}</div>`; }).join("")}</section>
    <section class="card"><h2>Hace tiempo que no vienen</h2>${K.faltan.length ? `<ul class="smg-li">${K.faltan.map(x => fila(x.p, `Última clase: ${esc(fmt(x.u))}`, `<span class="smg-t no">${sem(x.u)}</span>`)).join("")}</ul>` : `<p class="smg-m">Todos han venido en las últimas 2 semanas.</p>`}
      <h2 style="margin-top:18px">Para valorar si suben de nivel</h2>${K.subir.length ? `<ul class="smg-li">${K.subir.map(x => fila(x.p, `${corto(x.x)}, de ${x.n} a ${x.n + 1}`, "")).join("")}</ul>` : `<p class="smg-m">Nadie por ahora.</p>`}<p class="smg-m">Salen quienes llevan 3 registros seguidos cómodos en un patrón: RPE 7 o menos, o RIR 3 o más. El nivel lo cambia el entrenador en su pasaporte.</p></section></div>`;
  };

  /* ---------- enganche ---------- */
  { const i = APS.findIndex(x => x[0] === "per") + 1; APS.splice(i, 0, ["s9", "Semana 9"], ["van", "Cómo van"]); }
  A["smg-pas"] = (function (prev) { return function (el) { const v = S.smg.ap; prev(el); if (v === "s9" || v === "van") S.smg.pv = v; }; })(A["smg-pas"]);
  X.datos = (function (prev) { return function () { prev(); G.oye("sgtests", RES, "t"); S.db.doc("sgajustes/tests").onSnapshot(d => { CF = d.exists ? dmClone(d.data()) : null; const a = document.activeElement; if (S.view === "grupos" && !(a && a.tagName === "INPUT" && /^smg-/.test(a.id || ""))) G.cuandoPueda(pintar); }, () => {}); }; })(X.datos);
  Object.assign(G, { RES, cuentas, lee, compara });
})();
