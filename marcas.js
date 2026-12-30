/* DE MOVEMENT book · Calculadora de RM y marcas (marcas.js)
   Se carga antes de arrastre.js.
   - Calculadora K-Power (A perfil, B RIR, C otros patrones, D asimetría): fórmulas, umbrales, avisos y
     referencias copiados tal cual de la «Calculadora K-Power · 1RM y cargas por velocidad».
   - Marcas: se guardan en la misma colección que los RM de siempre (`metrics`, testId "RM"), con campos nuevos
     (metodo, pts, mvt, r2, conf, lado, clinico, por, registrado, recordar…). Los RM antiguos se leen tal cual.
   - Ejercicios propios del equipo: config.marcasEjercicios.
   - Bloque «Marcas» en Evolución (sustituye a rmHtml) y en Resumen (fcard "marcas"), hoja de detalle por
     ejercicio con gráficas, histórico del equipo en la pestaña Histórico, avisos de re-test, WhatsApp y sustitución. */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined") return;
  const q = s => document.querySelector(s);
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  const yo = () => (window.dmYo ? dmYo() : "") || "";
  const esAdmin = () => { try { return typeof dmAdmin === "function" && dmAdmin(); } catch (e) { return false; } };
  const hoy = () => today();
  const nrm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
  const same = (a, b) => !!a && !!b && nrm(a) === nrm(b);
  const key = x => (typeof ejKey === "function" ? ejKey(x) : nrm(x));
  const fechaL = iso => iso ? new Date(iso + "T12:00:00").toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "2-digit" }) : "—";

  /* ======================================================================
     1 · CÁLCULOS (copiados de la calculadora original: no cambiar números)
     ====================================================================== */
  const EX = [
    { id: 'sq', n: 'Back squat', mvt: 0.30, conf: 'media', ex: [[40, 1.05], [60, 0.86], [80, 0.64], [95, 0.50]] },
    { id: 'bp', n: 'Bench press (pausa)', mvt: 0.17, conf: 'alta', ex: [[30, 1.02], [45, 0.78], [55, 0.58], [62.5, 0.44]] },
    { id: 'dl', n: 'Deadlift convencional', mvt: 0.33, conf: 'media', ex: [[60, 1.00], [100, 0.62]] },
    { id: 'lm2', n: 'Landmine press 2 manos', mvt: 0.25, conf: 'baja', ex: [[10, 1.05], [25, 0.62]] },
    { id: 'lm1', n: 'Landmine press 1 mano', mvt: 0.25, conf: 'baja', ex: [[5, 1.00], [15, 0.58]] },
    { id: 'lp', n: 'Leg press (validada en clínico)', mvt: 0.24, conf: 'media', ex: [[60, 0.95], [100, 0.52]] },
    { id: 'ot', n: 'Otro multiarticular', mvt: 0.25, conf: 'baja', ex: [[20, 1.00], [40, 0.55]] }];
  const TR = {
    sq: [['Front squat', 0.80, 0.85], ['Bulgarian split squat (carga total, por pierna)', 0.40, 0.55], ['Reverse lunge con barra', 0.50, 0.60], ['Step-up con mancuernas (total)', 0.30, 0.40], ['Goblet squat', 0.30, 0.40], ['Leg press 45° (muy variable por máquina)', 1.60, 2.50]],
    dl: [['Hexbar deadlift', 1.00, 1.10], ['Romanian deadlift con barra', 0.70, 0.80], ['Single-leg RDL con mancuernas (total)', 0.25, 0.35], ['Barbell hip thrust', 0.90, 1.30]],
    bp: [['Incline bench press 30°', 0.80, 0.88], ['Close-grip bench press', 0.88, 0.95], ['Floor press', 0.90, 0.98], ['DB bench press (por mancuerna)', 0.36, 0.42], ['Single-arm DB bench press (por mancuerna)', 0.30, 0.38], ['Barbell overhead press', 0.60, 0.67]],
    lm2: [['Landmine press 1 mano (de pie)', 0.55, 0.65], ['Half-kneeling landmine press 1 mano', 0.50, 0.60]],
    lm1: [['Landmine press 2 manos', 1.55, 1.80]]};
  const DS = { l1: 5, lv1: 1.02, l2: 15, lv2: 0.60, r1: 5, rv1: 0.96, r2: 15, rv2: 0.49 };
  const REFS = "Referencias: González-Badillo y Sánchez-Medina 2010; Benavides-Ubric 2020; Fitas 2024; Díez-Fernández 2023 y FISSAC 2026. MVT por defecto obtenidas con transductor lineal en población sana (salvo prensa clínica): corrígelas con el Paso 0 del protocolo. Herramienta de apoyo; no sustituye el juicio clínico.";
  const NOTA_TABLA = "Velocidad objetivo calculada con la recta de este cliente. Ajuste en la primera serie: si la MV supera el máximo de la ventana, sube un 5 %; si queda por debajo del mínimo, baja un 5 %.";
  const f1 = x => Number.isFinite(x) ? x.toLocaleString('es-ES', { maximumFractionDigits: 1 }) : '–';
  const f2 = x => Number.isFinite(x) ? x.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '–';
  const rnd = (x, i) => Math.round(x / i) * i;
  const num = v => { const x = parseFloat(String(v ?? "").replace(',', '.')); return Number.isFinite(x) ? x : NaN; };
  const fit = pts => { const p = pts.filter(q => Number.isFinite(q[0]) && Number.isFinite(q[1])); const n = p.length; if (n < 2) return null;
    const mv = p.reduce((s, q) => s + q[1], 0) / n, ml = p.reduce((s, q) => s + q[0], 0) / n; let sxy = 0, sxx = 0, syy = 0;
    p.forEach(q => { sxy += (q[1] - mv) * (q[0] - ml); sxx += (q[1] - mv) ** 2; syy += (q[0] - ml) ** 2 }); if (sxx === 0) return null;
    const b = sxy / sxx, a = ml - b * mv, r2 = syy ? (sxy * sxy) / (sxx * syy) : 1; return { a, b, r2, n, p, vmin: Math.min(...p.map(q => q[1])), vmax: Math.max(...p.map(q => q[1])), lmax: Math.max(...p.map(q => q[0])), lmin: Math.min(...p.map(q => q[0])) } };

  /* Modo A. pf = perfil del ejercicio {id, conf, sinMvt} */
  function calcA(pts, mvt, inc, mcr, pf, c) {
    mcr = mcr || 0.06; const m = [];
    const F = fit(pts);
    if (!F) return { err: 'Introduce al menos 2 cargas con su velocidad media.' };
    if (F.b >= 0) return { err: 'La velocidad no baja al subir la carga. Revisa los datos: alguna repetición no fue a máxima intención o hay un error de registro.' };
    const rm = F.a + F.b * mvt, l0 = F.a, spread = F.vmax - F.vmin, hp = F.lmax / rm * 100;
    const vPer5 = Math.abs(0.05 * rm / F.b);
    const kv = [['Pendiente', `${f1(F.b)} kg por m/s`], ['Carga a V=0 (L0)', `${f1(l0)} kg`], ['Rango de velocidades', `${f2(spread)} m/s`], [F.n > 2 ? 'R²' : 'Puntos', F.n > 2 ? f2(F.r2) : '2 (método 2 puntos)'], ['Punto más pesado', `${f1(hp)} % 1RM`], ['0,05 × 1RM equivale a', `${f2(vPer5)} m/s`]];
    const conf = c && pf.id !== 'lp' ? 'baja' : pf.conf;
    if (spread < 0.4) m.push(['w', `Los puntos están a ${f2(spread)} m/s. Con menos de 0,40 m/s el error de extrapolación crece: separa más la carga ligera y la pesada.`]); else m.push(['k', `Separación de velocidades correcta (${f2(spread)} m/s).`]);
    if (F.n > 2 && F.r2 < 0.95) m.push(['w', `R² = ${f2(F.r2)}. Por debajo de 0,95: revisa técnica o intención y repite otro día.`]);
    if (F.vmax < 0.8) m.push(['w', 'El punto ligero va por debajo de 0,80 m/s: es demasiado pesado para un buen perfil.']);
    if (pf.sinMvt) m.push(['w', 'Sin MVT publicada para este ejercicio [suposición]. Usa la tabla para velocidades objetivo; trata el 1RM como aproximado.']);
    if (c) { if (hp > 80) m.push(['e', `Paciente clínico: el punto pesado está al ${f1(hp)} %. El protocolo limita el test al 80 %.`]);
      if (pf.id !== 'lp') m.push(['w', 'Paciente clínico: esta MVT viene de población sana. En supervivientes de cáncer las velocidades por %1RM son más bajas (FISSAC 2026). Prefiere Smith o máquina y usa el perfil individual.']);
      else m.push(['k', 'MVT 0,24 m/s validada en supervivientes de cáncer de mama en prensa (Díez-Fernández 2023).']) }
    if (vPer5 < mcr * 0.8) m.push(['w', `Ojo: el cambio mínimo real (${f2(mcr)} m/s) es mayor que lo que vale un 5 % de carga (${f2(vPer5)} m/s). El ajuste diario de ±5 % no se puede detectar bien en este ejercicio.`]);
    const top = c ? 80 : 95, rows = []; for (let p = 40; p <= top; p += 5) { const L = rm * p / 100, v = (L - F.a) / F.b; rows.push({ p, L: rnd(L, inc), v, lo: v - mcr, hi: v + mcr }) }
    return { F, rm, rmR: rnd(rm, inc), conf, kv, msgs: m, rows, mvt, inc, mcr };
  }
  function copiaA(nombre, fecha, R, c) {
    const { rm, F, mvt, inc } = R;
    const rows = [50, 60, 70, 80, 90].map(p => { const Lx = rm * p / 100; return `${p}%: ${f1(rnd(Lx, inc))} kg a ${f2((Lx - F.a) / F.b)} m/s` }).join(' | ');
    return `${nombre} · ${fecha.toLocaleDateString('es-ES')} · 1RM est. ${f1(rnd(rm, inc))} kg (MVT ${f2(mvt)}, ${F.n} cargas${F.n > 2 ? ', R² ' + f2(F.r2) : ''}) · ${rows}${c ? ' · Paciente clínico' : ''}`;
  }
  function calcB(L, r, qq, c) {
    const m = []; if (!(L > 0 && r > 0 && qq >= 0)) return null;
    const t = r + qq, e = L * (1 + t / 30), ec = c ? e * 0.9 : e;
    if (t > 12) m.push(['w', 'Más de 12 repeticiones posibles: la fórmula pierde precisión. Usa una carga mayor (3–10 repeticiones).']);
    if (qq > 3) m.push(['w', 'Con RIR mayor de 3 la estimación del RIR es poco fiable.']);
    m.push([c ? 'w' : 'k', c ? 'En supervivientes de cáncer de mama, Epley y Brzycki sobreestimaron el 1RM (error del 7–10 %, FISSAC 2026). Por eso se resta un 10 %.' : '[probable] Razonable si el cliente estima bien el RIR. En principiantes, el RIR suele infraestimarse.']);
    return { t, e, ec, res: rnd(ec, 0.5), kv: [['Repeticiones posibles', `${t}`], ['Epley sin corregir', `${f1(e)} kg`], ['Corrección aplicada', c ? '−10 % (clínico)' : 'ninguna']], msgs: m, conf: t > 12 || qq > 3 ? 'baja' : 'media' };
  }
  function calcC(t, rm, p, inc, c) {
    const m = []; if (!t || !(rm > 0) || !(p > 0)) return { err: 'Introduce el 1RM del ejercicio base.' };
    const lo = rm * t[1] * p / 100, hi = rm * t[2] * p / 100, start = c ? lo * 0.9 : lo;
    m.push(['w', 'La carga sale del extremo bajo del ratio. Calibra en la primera serie: si el RIR real es 2 o más por encima del previsto, sube un 5–10 %; si es menor, baja.']);
    m.push(['k', 'Mejor opción si el ejercicio es multiarticular: mide 2 puntos con K-Power (pestaña Velocidad) y deja de usar el ratio.']);
    if (c) m.push(['w', 'Paciente clínico: carga inicial un 10 % por debajo del extremo bajo.']);
    return { lo, hi, start, res: rnd(start, inc), kv: [['Rango probable', `${f1(rnd(lo, inc))}–${f1(rnd(hi, inc))} kg`], ['Ratio usado', `${f2(t[1])}–${f2(t[2])}`], ['1RM destino estimado', `${f1(rm * t[1])}–${f1(rm * t[2])} kg`]], msgs: m, rmLo: rm * t[1], rmHi: rm * t[2] };
  }
  function calcD(pf, mvt, d, c) {
    const m = [];
    const L = fit([[num(d.l1), num(d.lv1)], [num(d.l2), num(d.lv2)]]), R = fit([[num(d.r1), num(d.rv1)], [num(d.r2), num(d.rv2)]]);
    if (!L || !R || L.b >= 0 || R.b >= 0) return { err: 'Completa los dos puntos de cada lado (la velocidad debe bajar con la carga).' };
    const rl = L.a + L.b * mvt, rr = R.a + R.b * mvt, hi = Math.max(rl, rr), lo = Math.min(rl, rr), asi = (hi - lo) / hi * 100;
    const common = Math.min(L.lmax, R.lmax), vl = (common - L.a) / L.b, vr = (common - R.a) / R.b, vasi = Math.abs(vl - vr) / Math.max(vl, vr) * 100;
    const col = asi < 10 ? 'ok' : asi <= 15 ? 'warn' : 'bad';
    m.push([col === 'ok' ? 'k' : col === 'warn' ? 'w' : 'e', asi < 10 ? 'Por debajo del 10 %: variación normal [probable].' : asi <= 15 ? 'Entre el 10 y el 15 %: vigilar y re-testear en 4–6 semanas [probable].' : 'Más del 15 %: programar por lado (carga o volumen distintos) [probable]. En readaptación manda el criterio clínico.']);
    if (pf && pf.conf === 'baja') m.push(['w', 'Sin MVT publicada para este ejercicio: compara los lados entre sí, no el valor absoluto del 1RM.']);
    if (c) m.push(['w', 'Paciente clínico: empieza siempre por el lado no operado y no pases del 80 % estimado.']);
    return { L, R, rl, rr, hi, asi, common, vl, vr, vasi, col, msgs: m, kv: [['1RM izq.', `${f1(rl)} kg`], ['1RM der.', `${f1(rr)} kg`], [`MV a ${f1(common)} kg (izq./der.)`, `${f2(vl)} / ${f2(vr)}`], ['Asimetría en velocidad', `${f1(vasi)} %`]] };
  }
  /* asimetría entre dos 1RM ya guardados (mismos umbrales que el modo D) */
  function asiDe(rl, rr) { const hi = Math.max(rl, rr), lo = Math.min(rl, rr); const asi = (hi - lo) / hi * 100; const col = asi < 10 ? 'ok' : asi <= 15 ? 'warn' : 'bad';
    return { asi, col, txt: asi < 10 ? 'Por debajo del 10 %: variación normal [probable].' : asi <= 15 ? 'Entre el 10 y el 15 %: vigilar y re-testear en 4–6 semanas [probable].' : 'Más del 15 %: programar por lado (carga o volumen distintos) [probable]. En readaptación manda el criterio clínico.' }; }

  /* ======================================================================
     2 · EJERCICIOS (calculadora + biblioteca de la app + propios del equipo)
     ====================================================================== */
  const PATS = [["sentadilla", "Sentadilla", "sq"], ["bisagra", "Bisagra", "dl"], ["empuje", "Empuje", "bp"], ["traccion", "Tracción", null], ["otro", "Otro", null]];
  const propios = all => (((typeof conf === "function" ? conf() : S.config) || {}).marcasEjercicios || []).filter(e => e && (all || !e.archivado));
  /* perfil para K-Power: id (para los avisos del original), conf, mvt, sinMvt, etiqueta de la MVT */
  function perfilDe(nombre) {
    const k = key(nombre); if (!k) return null;
    const ex = EX.find(e => key(e.n) === k);
    if (ex) return { tipo: "ex", id: ex.id, n: ex.n, mvt: ex.mvt, conf: ex.conf, sinMvt: ['lm1', 'lm2', 'ot'].includes(ex.id), uni: ex.id === 'lm1', base: TR[ex.id] ? ex.id : "" };
    const p = propios(true).find(e => key(e.nombre) === k);
    if (p) {
      const pat = PATS.find(x => x[0] === p.patron); const exP = pat && pat[2] ? EX.find(e => e.id === pat[2]) : null;
      const own = Number.isFinite(num(p.mvt));
      return { tipo: "propio", id: p.id, n: p.nombre, mvt: own ? num(p.mvt) : exP ? exP.mvt : 0.25, conf: own ? "media" : "baja", sinMvt: !own, uni: !!p.unilateral, propio: p,
        mvtTxt: own ? "MVT propia" : exP ? `MVT del patrón (${pat[1]})` : "MVT sin publicar · confianza baja" };
    }
    return null;
  }
  function libreria() {
    let L = []; try { L = (typeof ejUses === "function" ? ejUses() : []).map(e => e.nombre || e[1] && e[1].nombre || e).filter(x => typeof x === "string"); } catch (e) {}
    return L;
  }
  function sugerencias(txt, soloKp) {
    const k = key(txt); const out = []; const vistos = new Set();
    const add = (n, src, extra) => { const kk = key(n); if (!kk || vistos.has(kk)) return; if (k && !kk.includes(k)) return; vistos.add(kk); out.push({ n, src, ...extra }); };
    EX.forEach(e => add(e.n, "kp", { mvt: e.mvt }));
    propios(false).forEach(p => add(p.nombre, "propio", { id: p.id }));
    if (!soloKp || true) libreria().forEach(n => add(n, "lib"));
    return out.slice(0, 12);
  }
  async function guardarEjs(list) {
    if (!S.config) { toast("Aún no se ha cargado la configuración"); return false; }
    S.config = { ...S.config, marcasEjercicios: list }; try { await write("config/app", S.config); return true; } catch (e) { return false; }
  }
  const puedeArchivar = p => esAdmin() || same(p.por, yo());

  /* ======================================================================
     3 · MARCAS (lectura compatible con los RM de siempre)
     ====================================================================== */
  const MET = {
    "kp-perfil": { t: "K-Power perfil", c: "var(--accent,#4341EC)", g: "vel" },
    "kp-2p": { t: "K-Power 2 puntos", c: "#8E8CF5", g: "vel" },
    rir: { t: "RIR-Epley", c: "#0EA5E9", g: "carga" },
    real: { t: "1RM real", c: "var(--ink,#1D1D1B)", g: "carga" },
    transf: { t: "Transferencia", c: "var(--grey,#B3B3B3)", g: "transf" }
  };
  const LADO = { bi: "Bilateral", izq: "Izq.", der: "Der." };
  const CONF = { alta: "alta", media: "media", baja: "baja" };
  function metodoDe(m) {
    if (m.metodo && MET[m.metodo]) return m.metodo;
    const reps = numOf(m.reps) || 1; const v = numOf(m.esf); const rir = v === null ? 0 : (m.escala === "RPE" ? Math.max(0, 10 - v) : Math.max(0, v));
    return reps + rir <= 1 ? "real" : "rir";
  }
  function norm(m) {
    const met = metodoDe(m); const e = numOf(m.e1rm);
    let cf = m.conf; if (!CONF[cf]) { if (met === "real") cf = "alta"; else if (met === "rir") { const reps = numOf(m.reps) || 1; const v = numOf(m.esf); const rir = v === null ? 0 : (m.escala === "RPE" ? Math.max(0, 10 - v) : v); cf = reps + rir > 12 || rir > 3 ? "baja" : "media"; } else cf = "baja"; }
    return { ...m, _met: met, _e: e, _lado: m.lado || "bi", _conf: cf, _k: key(m.ejercicio) };
  }
  // hora del test: la apuntada (hora) o, en las marcas anteriores, la de guardado si se guardó ese mismo día
  const dos = n => String(n).padStart(2, "0");
  const local = iso => { const d = iso ? new Date(iso) : null; return d && !isNaN(d) ? { f: `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`, h: `${dos(d.getHours())}:${dos(d.getMinutes())}` } : null; };
  const ahora = () => local(new Date().toISOString()).h;
  const horaDe = m => { if (m.hora !== undefined && m.hora !== null) return m.hora; const l = local(m.registrado); return l && l.f === m.fecha ? l.h : ""; };
  const horaForm = st => st.horaT ? (st.hora || "") : st.fecha === hoy() ? ahora() : ""; // sin tocar: ahora si es hoy, vacía si es otro día
  const ordenM = (a, b) => (a.fecha || "").localeCompare(b.fecha || "") || horaDe(a).localeCompare(horaDe(b)) || (a.registrado || "").localeCompare(b.registrado || "");
  const marcas = cid => (typeof rmAll === "function" ? rmAll(cid) : Object.values(S.metrics || {}).filter(m => m && m.clientId === cid && m.testId === "RM")).map(norm).filter(m => m._e !== null).sort(ordenM);
  const comparables = (L, m) => L.filter(x => x.id !== m.id && x._k === m._k && MET[x._met].g === MET[m._met].g && x._lado === m._lado);
  /* rec = supera a todas las anteriores comparables · mej = supera a la anterior · pri = primera de su tipo */
  function insignia(L, m) {
    if (MET[m._met].g === "transf") return "";
    const prev = comparables(L, m).filter(x => ordenM(x, m) < 0); if (!prev.length) return "pri";
    const best = Math.max(...prev.map(x => x._e)); if (m._e > best) return "rec";
    return m._e > prev[prev.length - 1]._e ? "mej" : "";
  }
  const variacion = (L, m) => { const prev = comparables(L, m).filter(x => ordenM(x, m) < 0); const p = prev[prev.length - 1]; if (!p) return null; return { d: m._e - p._e, pc: p._e ? (m._e / p._e - 1) * 100 : 0, p }; };
  const kgTxt = v => `${f1(Math.round(v * 10) / 10)} kg`;
  /* Otras marcas (no son 1RM): testId "MARCA", tipo tiempo | m | cm | reps, valor (el tiempo en segundos), mejor mas | menos */
  const UNI = { tiempo: { t: "Tiempo", du: " s" }, m: { t: "Distancia", du: " m", lab: "Metros" }, cm: { t: "Salto", du: " cm", lab: "Centímetros" }, reps: { t: "Repeticiones", du: " reps", lab: "Repeticiones" }, kg: { t: "Kilos", du: " kg", lab: "Kilos" } }; // kg = solo kilos, sin 1RM (Smart Groups)
  const TIPOS = [["fuerza", "Kilos"], ["tiempo", "Tiempo"], ["m", "Distancia"], ["cm", "Salto"], ["reps", "Reps"]];
  const tTxt = v => { const sg = Math.round(v * 10) / 10; const mi = Math.floor(sg / 60); const r = Math.round((sg - mi * 60) * 10) / 10; return mi ? `${mi}:${String(Math.floor(r)).padStart(2, "0")}${r % 1 ? "," + Math.round(r % 1 * 10) : ""} min` : `${f1(r)} s`; };
  const valTxt = (v, t) => t === "tiempo" ? tTxt(v) : `${f1(Math.round(v * 10) / 10)} ${t === "reps" ? (v === 1 ? "rep" : "reps") : t}`;
  const normO = m => ({ ...m, _k: key(m.ejercicio), _v: numOf(m.valor), _t: UNI[m.tipo] ? m.tipo : "reps", _mej: m.mejor === "menos" ? "menos" : "mas", _lado: m.lado || "bi" });
  const otras = cid => Object.values(S.metrics || {}).filter(m => m && m.clientId === cid && m.testId === "MARCA").map(normO).filter(m => m._v !== null).sort(ordenM);
  const mejorQ = (a, b, mej) => mej === "menos" ? a < b : a > b;
  const compO = (L, m) => L.filter(x => x.id !== m.id && x._k === m._k && x._t === m._t && x._lado === m._lado);
  function insigniaO(L, m) { const prev = compO(L, m).filter(x => ordenM(x, m) < 0); if (!prev.length) return "pri";
    if (prev.every(x => mejorQ(m._v, x._v, m._mej))) return "rec"; return mejorQ(m._v, prev[prev.length - 1]._v, m._mej) ? "mej" : ""; }
  const marcaTxt = m => m && m.testId === "MARCA" ? `${m.ejercicio} · ${valTxt(numOf(m.valor), UNI[m.tipo] ? m.tipo : "reps")}` : `${m.ejercicio} · ${kgTxt(numOf(m.e1rm))}`;
  function detalleTxt(m) {
    if (m._met === "rir") { const esf = m.esf !== null && m.esf !== undefined && m.esf !== "" ? ` @${m.escala || "RIR"} ${String(m.esf).replace(".", ",")}` : ""; return `${f1(numOf(m.kg))} kg × ${m.reps || 1}${esf}`; }
    if (m._met === "real") return `${f1(numOf(m.kg))} kg levantados`;
    if (m._met === "transf") return m.base ? `desde ${m.base.nombre} (${f1(m.base.rm)} kg × ${f2(m.base.ratio[0])}–${f2(m.base.ratio[1])})` : "por ratio";
    const P = (m.pts || []).length; return `${P} carga${P === 1 ? "" : "s"} · MVT ${f2(num(m.mvt))}${m.r2 != null && P > 2 ? ` · R² ${f2(m.r2)}` : ""}`;
  }

  async function grabar(m) { await write("metrics/" + m.id, m); S.metrics[m.id] = m; }
  async function borrar(m) { await remove("metrics/" + m.id); delete S.metrics[m.id]; }
  function toastMarca(m, antes) {
    if (m.testId === "MARCA") { const L = otras(m.clientId); const nm = L.find(x => x.id === m.id); const ins = nm ? insigniaO(L, nm) : "";
      const undo = async () => { try { if (antes) await grabar(antes); else await borrar(m); render(); } catch (e) {} };
      toastUndo(`${ins === "rec" ? "Nuevo récord" : ins === "mej" ? "Mejora" : "Marca guardada"}: ${marcaTxt(m)}`, undo, 6000); return; }
    const L = marcas(m.clientId); const nm = L.find(x => x.id === m.id); const ins = nm ? insignia(L, nm) : "";
    const pre = ins === "rec" ? "Nuevo récord" : ins === "mej" ? "Mejora" : "Marca guardada";
    const undo = async () => { try { if (antes) await grabar(antes); else await borrar(m); render(); } catch (e) {} };
    toastUndo(`${pre}: ${m.ejercicio} · ${kgTxt(m.e1rm)}`, undo, 6000);
  }

  /* ======================================================================
     4 · CALCULADORA (hoja desde abajo en el móvil, panel en el ordenador)
     ====================================================================== */
  const stNuevo = o => ({
    modo: o.modo || "b", ab: {}, clin: false, cid: o.cid || "", sid: o.sid || "", bi: o.b, ii: o.i, k: o.k, fecha: o.fecha || hoy(), lado: "bi", nota: "", recordar: "0",
    editId: o.editId || "", pSel: 70, crear: null, sug: "",
    a: { nombre: "", mvt: 0.25, inc: "2.5", mcr: 0.06, pts: [[NaN, NaN], [NaN, NaN]] },
    b: { nombre: "", load: "", reps: "", rir: "", inc: "2.5" },
    c: { ref: "sq", tgt: 0, rm: "", pct: 70, inc: "2" },
    d: { nombre: "Landmine press 1 mano", mvt: 0.25, ...Object.fromEntries(Object.keys(DS).map(k => [k, NaN])) }
  });
  const cliente = () => S.mc && S.mc.cid && S.clients ? S.clients[S.mc.cid] : null;
  const sesion = () => { const st = S.mc; if (!st || !st.sid) return null; const d = S.draft && S.draft.scope === "session" && S.draft.data; return d && d.id === st.sid ? d : null; };
  const itemSel = () => { const s = sesion(); const st = S.mc; if (!s || st.bi == null) return null; return ((s.bloques[st.bi] || {}).items || [])[st.ii] || null; };

  function precargar(st, s, it, k) {
    const nombre = (typeof ejName === "function" ? ejName(it) : it.ejercicio) || it.ejemplos || "";
    const sets = it.sets || [], med = it.med || [];
    const pmap = new Map();
    for (let x = 0; x < Math.max(sets.length, med.length); x++) {
      const kg = numOf(sets[x]), v = numOf((med[x] || {}).v); if (kg === null || v === null) continue;
      if (!pmap.has(kg) || pmap.get(kg) < v) pmap.set(kg, v); // mejor repetición de cada carga
    }
    const pts = [...pmap.entries()].sort((a, b) => a[0] - b[0]).map(([a, b]) => [a, b]);
    const pf = perfilDe(nombre);
    st.a.nombre = nombre; st.b.nombre = nombre;
    if (pf) st.a.mvt = pf.mvt; else st.a.mvt = 0.25;
    st.a.pts = pts.length >= 2 ? pts : pts.length === 1 ? [pts[0], [NaN, NaN]] : [[NaN, NaN], [NaN, NaN]];
    // RIR: la serie elegida o la más pesada
    let j = k != null ? k : -1; if (j < 0) sets.forEach((x, idx) => { const v = numOf(x); if (v !== null && (j < 0 || v >= numOf(sets[j]))) j = idx; });
    const esc_ = typeof escalaOf === "function" ? escalaOf(it) : "RIR"; const ev = j >= 0 ? numOf((it.rir || [])[j]) : null;
    st.b.load = j >= 0 && numOf(sets[j]) !== null ? numOf(sets[j]) : ""; st.b.reps = numOf(it.reps) || ""; st.b.rir = ev === null ? "" : (esc_ === "RPE" ? Math.max(0, 10 - ev) : ev);
    if (pf && pf.base) st.c.ref = pf.base;
    st.modo = pts.length >= 2 ? "a" : "b";
    if (s && s.fecha) st.fecha = s.fecha > hoy() ? hoy() : s.fecha;
  }

  function abrir(o) {
    const st = stNuevo(o || {}); S.mc = st;
    if (!st.cid && S.view === "cliente" && S.draft && S.draft.scope === "client") st.cid = S.draft.data.id;
    if (!st.cid && S.draft && S.draft.scope === "session" && S.view === "sesion") { st.cid = S.draft.data.clientId; st.sid = S.draft.data.id; st.fecha = S.draft.data.fecha > hoy() ? hoy() : (S.draft.data.fecha || hoy()); }
    const it = itemSel(); if (it) precargar(st, sesion(), it, st.k);
    if (o && o.ej && !it) { st.a.nombre = o.ej; st.b.nombre = o.ej; const pf = perfilDe(o.ej); if (pf) st.a.mvt = pf.mvt; }
    if (o && o.base) { st.modo = "c"; }
    // modo C: el 1RM base sale de la última marca guardada si la hay
    const ult = ultimaBase(st.c.ref); if (ult) st.c.rm = Math.round(ult._e * 2) / 2;
    if (o && o.edit) Object.assign(st, o.edit(st) || {});
    pintar();
  }
  function ultimaBase(ref) {
    const st = S.mc; if (!st || !st.cid) return null; const ex = EX.find(e => e.id === ref); if (!ex) return null;
    const L = marcas(st.cid).filter(m => MET[m._met].g !== "transf" && (m.perfil === ref || m._k === key(ex.n)) && m._lado === "bi");
    return L[L.length - 1] || null;
  }

  const inp = (id, val, extra = "") => `<input id="${id}" type="text" inputmode="decimal" autocomplete="off" value="${esc(val === null || val === undefined || (typeof val === "number" && !Number.isFinite(val)) ? "" : String(val).replace(".", ","))}" ${extra}>`;
  const li = m => `<li class="${m[0]}">${esc(m[1])}</li>`;
  const kvH = kv => kv.map(k => `<div>${esc(k[0])}<b class="num">${esc(k[1])}</b></div>`).join("");
  const badge = cf => `<span class="mk-badge mk-${cf}">Confianza en el 1RM: ${cf}</span>`;

  function buscador(id, val, soloKp) {
    return `<div class="mk-srch"><input id="${id}" type="search" autocomplete="off" value="${esc(val || "")}" placeholder="Busca o escribe un ejercicio" aria-label="Ejercicio" data-kp="${soloKp ? 1 : 0}"><div class="mk-sug" id="${id}-sug" hidden></div></div>`;
  }
  function sugHtml(id, txt, soloKp) {
    const L = sugerencias(txt, soloKp); const ex = L.some(x => key(x.n) === key(txt));
    const src = { kp: "K-Power", propio: "Del equipo", lib: "Biblioteca" };
    return L.map(x => `<button type="button" class="mk-opt" data-act="mc-pick" data-for="${id}" data-n="${esc(x.n)}"><span>${esc(x.n)}</span><small>${src[x.src]}${x.mvt ? ` · MVT ${f2(x.mvt)}` : ""}</small></button>${x.src === "propio" ? `<button type="button" class="mk-opt-ed" data-act="mc-ej-ed" data-id="${esc(x.id)}" aria-label="Editar ${esc(x.n)}">✎</button>` : ""}`).join("")
      + (String(txt || "").trim() && !ex ? `<button type="button" class="mk-opt mk-new" data-act="mc-crear" data-n="${esc(String(txt).trim())}">+ Crear «${esc(String(txt).trim())}»</button>` : "");
  }

  function cabecera(st) {
    const c = cliente(); const tabs = [["b", "Kilos y repes"], ["a", "Velocidad"], ["c", "Desde otro ejercicio"], ["d", "Izquierda y derecha"]];
    return `<div class="mc-top"><div><h2>Calculadora de RM</h2><p class="mc-sub">${c ? esc(c.nombre || "") : "Sin cliente: ábrela desde una ficha para guardar marcas"}${st.editId ? " · editando una marca" : ""}</p></div></div>
      <div class="mc-tabs" role="tablist" aria-label="Cómo lo calculas">${tabs.map(([v, t]) => `<button type="button" role="tab" data-act="mc-modo" data-v="${v}" aria-selected="${st.modo === v}">${t}</button>`).join("")}</div>`;
  }
  /* piezas comunes: casilla con − y +, ejercicios recientes de la persona y apartado plegado que recuerda si está abierto */
  const paso = (id, val, d, o = {}) => `<div class="mc-st"><button type="button" data-act="mc-mm" data-for="${id}" data-d="-${d}" ${o.min ? `data-min="${o.min}"` : ""} ${o.ini ? `data-ini="${o.ini}"` : ""} aria-label="Menos">−</button>${inp(id, val, `placeholder="${o.ph || "—"}"`)}<button type="button" data-act="mc-mm" data-for="${id}" data-d="${d}" ${o.min ? `data-min="${o.min}"` : ""} ${o.ini ? `data-ini="${o.ini}"` : ""} aria-label="Más">+</button></div>`;
  const recientes = (id, nombre) => { const st = S.mc; if (!st.cid || itemSel()) return ""; const V = new Map(); marcas(st.cid).slice().reverse().forEach(m => { if (!V.has(m._k)) V.set(m._k, m.ejercicio); }); const L = [...V.values()].slice(0, 4);
    return L.length ? `<div class="mk-chips mc-rcs" role="group" aria-label="Sus últimos ejercicios">${L.map(n => `<button type="button" data-act="mc-pick" data-for="${id}" data-n="${esc(n)}" aria-pressed="${same(n, nombre)}">${esc(n)}</button>`).join("")}</div>` : ""; };
  const pleg = (k, tit, h) => `<details class="mc-save mc-pl" data-k="${k}" ${S.mc.ab[k] ? "open" : ""}><summary>${tit}</summary>${h}</details>`;
  document.addEventListener("toggle", ev => { const d = ev.target; if (S.mc && d.matches && d.matches("#mc details[data-k]")) S.mc.ab[d.dataset.k] = d.open; }, true);
  const incSel = (id, v, L) => `<label class="mk-l" for="${id}">Redondear los kilos a</label><select id="${id}">${L.map(x => `<option value="${x}" ${v === x ? "selected" : ""}>${x.replace(".", ",")} kg</option>`).join("")}</select>`;
  function inputsA(st) {
    const pf = perfilDe(st.a.nombre);
    return `<label class="mk-l">Ejercicio</label>${buscador("mc-a-ej", st.a.nombre, true)}${recientes("mc-a-ej", st.a.nombre)}
      <div id="mc-a-pf">${pfAviso(st.a.nombre, pf)}</div>
      <h3>Kilos y velocidad de cada carga</h3><p class="mk-note">La mejor repetición de cada una. Con dos basta; con tres o más es más fiable.</p>
      <div class="mc-pts mc-pth" aria-hidden="true"><span></span><span>Kilos</span><span>Velocidad (m/s)</span><span></span></div>
      ${st.a.pts.map((p, i) => `<div class="mc-pts"><span>${i + 1}</span>${inp("mc-a-l" + i, p[0], `aria-label="Carga ${i + 1} en kg"`)}${inp("mc-a-v" + i, p[1], `aria-label="Velocidad media ${i + 1}"`)}<button type="button" class="btn mc-x" data-act="mc-a-del" data-i="${i}" aria-label="Quitar carga ${i + 1}" ${st.a.pts.length > 2 ? "" : "disabled"}>×</button></div>`).join("")}
      <div class="mk-acts"><button type="button" class="btn" data-act="mc-a-add" ${st.a.pts.length >= 6 ? "disabled" : ""}>Añadir carga</button></div>
      ${pleg("aj", "Ajustes del cálculo", `<div class="mk-row2"><div><label class="mk-l" for="mc-a-mvt">MVT: velocidad del 1RM (m/s)</label>${inp("mc-a-mvt", st.a.mvt)}</div><div><label class="mk-l" for="mc-a-mcr">Cambio mínimo real (m/s)</label>${inp("mc-a-mcr", st.a.mcr)}</div></div>${incSel("mc-a-inc", st.a.inc, ["1", "1.25", "2.5", "5"])}`)}`;
  }
  function pfAviso(nombre, pf) {
    if (!String(nombre || "").trim()) return "";
    if (pf && pf.tipo === "propio") return `<p class="mk-pf">Ejercicio del equipo · ${esc(pf.mvtTxt)}${pf.propio.patron ? ` · ${esc((PATS.find(x => x[0] === pf.propio.patron) || [, ""])[1])}` : ""} <button type="button" class="linkbtn" data-act="mc-ej-ed" data-id="${esc(pf.id)}">Editar</button></p>`;
    if (pf) return "";
    return `<p class="mk-pf mk-pfw">«${esc(nombre)}» no está en la lista de K-Power: se calcula con la MVT de «Ajustes del cálculo» como «Otro multiarticular». <button type="button" class="linkbtn" data-act="mc-crear" data-n="${esc(nombre)}">+ Crearlo con su MVT</button></p>`;
  }
  function inputsB(st) {
    const r = st.b.rir, L = [0, 1, 2, 3, 4, 5]; if (Number.isFinite(num(r)) && !L.includes(num(r))) { L.push(num(r)); L.sort((a, b) => a - b); }
    return `<label class="mk-l">Ejercicio</label>${buscador("mc-b-ej", st.b.nombre, false)}${recientes("mc-b-ej", st.b.nombre)}
      <div class="mk-row2 mc-kr"><div><label class="mk-l" for="mc-b-load">Kilos</label>${paso("mc-b-load", st.b.load, 2.5, { ini: 20 })}</div>
      <div><label class="mk-l" for="mc-b-reps">Repeticiones hechas</label>${paso("mc-b-reps", st.b.reps, 1, { min: 1, ini: 5 })}</div></div>
      <div class="mk-l" id="mc-rl">¿Cuántas más podía hacer? (RIR)</div><div class="mc-rir" role="group" aria-labelledby="mc-rl">${L.map(v => `<button type="button" data-act="mc-rir" data-v="${v}" aria-pressed="${num(r) === v}">${String(v).replace(".", ",")}</button>`).join("")}</div><input type="hidden" id="mc-b-rir" value="${Number.isFinite(num(r)) ? r : ""}">
      ${pleg("aj", "Ajustes del cálculo", incSel("mc-b-inc", st.b.inc, ["1", "1.25", "2.5", "5"]))}`;
  }
  function tgtsC(ref) {
    const L = (TR[ref] || []).map((t, i) => ({ v: String(i), t }));
    propios(false).filter(p => p.base === ref && Array.isArray(p.ratio) && p.ratio.length === 2 && Number.isFinite(num(p.ratio[0])) && Number.isFinite(num(p.ratio[1]))).forEach(p => L.push({ v: "p:" + p.id, t: [p.nombre, num(p.ratio[0]), num(p.ratio[1])] }));
    return L;
  }
  function inputsC(st) {
    const ult = ultimaBase(st.c.ref);
    const rc = recien(st);
    return `<label class="mk-l" for="mc-c-ref">Ejercicio que ya tiene medido</label><select id="mc-c-ref">${Object.keys(TR).map(k => `<option value="${k}" ${st.c.ref === k ? "selected" : ""}>${esc(EX.find(e => e.id === k).n)}</option>`).join("")}</select>
      <label class="mk-l" for="mc-c-rm">Su 1RM en ese ejercicio (kg)</label>${paso("mc-c-rm", st.c.rm, 2.5, { ini: 60 })}
      ${ult || rc ? `<div class="mk-acts">${ult ? `<button type="button" class="btn" data-act="mc-c-ult">Su última marca: ${esc(kgTxt(ult._e))} · ${esc(fmt(ult.fecha))}</button>` : ""}${rc ? `<button type="button" class="btn" data-act="mc-c-froma">El que acabas de calcular: ${f1(rc.rm)} kg</button>` : ""}</div>` : ""}
      <label class="mk-l" for="mc-c-tgt">Ejercicio que va a hacer</label><select id="mc-c-tgt">${tgtsC(st.c.ref).map(o => `<option value="${o.v}" ${String(st.c.tgt) === o.v ? "selected" : ""}>${esc(o.t[0])}</option>`).join("")}</select>
      <label class="mk-l" for="mc-c-pct">Intensidad (% de su 1RM)</label>${paso("mc-c-pct", st.c.pct, 5, { min: 30, ini: 70 })}
      ${pleg("aj", "Ajustes del cálculo", incSel("mc-c-inc", st.c.inc, ["1", "1.25", "2", "2.5"]))}`;
  }
  function exD() { const L = EX.filter(e => ['lm1', 'bp', 'lp', 'ot'].includes(e.id)).map(e => e.n); propios(false).filter(p => p.unilateral).forEach(p => L.push(p.nombre)); return L; }
  function inputsD(st) {
    const par = (lab, a, av) => `<div class="mk-row2"><div><label class="mk-l" for="mc-d-${a}">Carga ${lab} (kg)</label>${inp("mc-d-" + a, st.d[a])}</div><div><label class="mk-l" for="mc-d-${av}">Velocidad (m/s)</label>${inp("mc-d-" + av, st.d[av])}</div></div>`;
    return `<label class="mk-l" for="mc-d-ex">Ejercicio unilateral</label><select id="mc-d-ex">${exD().map(n => `<option ${same(n, st.d.nombre) ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>
      <p class="mk-note">Dos cargas con cada lado: una ligera y una pesada, con la velocidad de la mejor repetición.</p>
      <h3>Lado izquierdo</h3>${par("ligera", "l1", "lv1")}${par("pesada", "l2", "lv2")}
      <h3>Lado derecho</h3>${par("ligera", "r1", "rv1")}${par("pesada", "r2", "rv2")}
      ${pleg("aj", "Ajustes del cálculo", `<label class="mk-l" for="mc-d-mvt">MVT: velocidad del 1RM (m/s)</label>${inp("mc-d-mvt", st.d.mvt)}`)}`;
  }
  function guardarCampos(st) {
    const c = cliente(); const alta = c && (c.inicio || "");
    const usar = st.modo !== "d" && itemSel(), dis = usar && S.mode !== "registrar" && !st.editId; // en Diseñar lo principal es poner los kilos
    return `<details class="mc-save" data-k="gu" ${st.editId || st.ab.gu ? "open" : ""}><summary>Fecha, hora, lado, nota y recordatorio</summary>
      <div class="mk-row2"><div><label class="mk-l" for="mc-fecha">Fecha del test</label><input id="mc-fecha" type="date" max="${hoy()}" value="${esc(st.fecha)}"></div>
      <div><label class="mk-l" for="mc-hora">Hora</label><input id="mc-hora" type="time" value="${esc(horaForm(st))}"></div></div>
      ${st.modo === "a" || st.modo === "b" ? `<div><label class="mk-l" for="mc-lado">Lado</label><select id="mc-lado">${Object.entries({ bi: "Bilateral", izq: "Izquierdo", der: "Derecho" }).map(([v, l]) => `<option value="${v}" ${st.lado === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>` : ""}
      <p class="mk-warn" id="mc-fw" ${alta && st.fecha < alta ? "" : "hidden"}>Es anterior a su alta (${esc(fmt(alta))}). Revisa la fecha.</p>
      <label class="mk-l" for="mc-nota">Nota</label><input id="mc-nota" type="text" value="${esc(st.nota)}" placeholder="Opcional: técnica, molestias, condiciones">
      <label class="mk-l" for="mc-rec">Recordar re-test</label><select id="mc-rec">${[["0", "No"], ["4", "En 4 semanas"], ["6", "En 6 semanas"], ["8", "En 8 semanas"]].map(([v, l]) => `<option value="${v}" ${String(st.recordar) === v ? "selected" : ""}>${l}</option>`).join("")}</select>
    </details>
    <div class="row mc-acts"><button type="button" class="btn" data-act="modal-close">Cerrar</button>${st.modo === "a" ? `<button type="button" class="btn" data-act="mc-copy">Copiar resumen</button>` : ""}${usar ? `<button type="button" class="btn ${dis ? "primary" : ""}" id="mc-ub" data-act="mc-usar">Usar en la sesión</button>` : ""}<button type="button" class="btn ${dis ? "" : "primary"}" data-act="mc-save" ${c ? "" : "disabled"}>${st.editId ? "Guardar cambios" : "Guardar como marca"}</button></div>`;
  }
  function crearHtml(st) {
    const e = st.crear; const pat = PATS.find(x => x[0] === e.patron); const exP = pat && pat[2] ? EX.find(x => x.id === pat[2]) : null;
    const nuevo = !e.id; const solo = e.soloRir;
    return `<div class="mc-top"><div><h2>${nuevo ? "Nuevo ejercicio" : "Editar ejercicio"}</h2><p class="mc-sub">Lo verá todo el equipo y cualquiera puede editarlo.</p></div></div>
      <label class="mk-l" for="ce-n">Nombre</label><input id="ce-n" type="text" value="${esc(e.nombre || "")}" autocomplete="off">
      <label class="mk-l">Patrón${solo ? " (opcional)" : ""}</label><div class="mk-chips">${PATS.map(([v, l]) => `<button type="button" data-act="ce-pat" data-v="${v}" aria-pressed="${e.patron === v}">${l}</button>`).join("")}</div>
      ${solo ? `<p class="mk-note">Para RIR basta con el nombre. Si luego lo mides con K-Power, edítalo y añade su MVT.</p>` : `
      <label class="mk-check"><input type="checkbox" id="ce-uni" ${e.unilateral ? "checked" : ""}> Unilateral (se mide por lado)</label>
      <label class="mk-l" for="ce-mvt">MVT propia (m/s, opcional)</label>${inp("ce-mvt", e.mvt, `placeholder="${exP ? `Del patrón: ${f2(exP.mvt)}` : "Sin publicar: 0,25"}"`)}
      <p class="mk-note">${Number.isFinite(num(e.mvt)) ? "Con MVT propia la confianza sube a media." : exP ? `Sin MVT propia se usa la del patrón (${f2(exP.mvt)}) con confianza baja.` : "Sin MVT propia se usa 0,25 · «MVT sin publicar · confianza baja»."}${!nuevo ? " Las marcas ya guardadas mantienen la MVT con la que se calcularon." : ""}</p>
      <label class="mk-l" for="ce-base">Ejercicio base para «Desde otro ejercicio» (opcional)</label><select id="ce-base"><option value="">Ninguno</option>${Object.keys(TR).map(k => `<option value="${k}" ${e.base === k ? "selected" : ""}>${esc(EX.find(x => x.id === k).n)}</option>`).join("")}</select>
      <div class="mk-row2"><div><label class="mk-l" for="ce-r1">Ratio mínimo</label>${inp("ce-r1", (e.ratio || [])[0])}</div><div><label class="mk-l" for="ce-r2">Ratio máximo</label>${inp("ce-r2", (e.ratio || [])[1])}</div></div>`}
      ${!nuevo && (e.historialMvt || []).length ? `<p class="mk-note">MVT anteriores: ${(e.historialMvt || []).map(h => `${h.mvt === null || h.mvt === undefined || h.mvt === "" ? "sin MVT" : f2(num(h.mvt))} (hasta ${esc(fmt(h.hasta))})`).join(" · ")}</p>` : ""}
      ${!nuevo ? `<p class="mk-note">Creado por ${esc(e.por || "—")}${e.creado ? ` el ${esc(fmt(e.creado.slice(0, 10)))}` : ""}.</p>` : ""}
      <div class="row mc-acts">${!nuevo && puedeArchivar(e) ? `<button type="button" class="btn mk-danger" data-act="ce-arch">Archivar</button>` : ""}<button type="button" class="btn" data-act="ce-cancel">Cancelar</button><button type="button" class="btn primary" data-act="ce-ok">${nuevo ? "Crear" : "Guardar"}</button></div>`;
  }

  function pintar() {
    const st = S.mc; if (!st) return;
    if (st.crear) { modal(`<div id="mc" class="mc mc-crear">${crearHtml(st)}</div>`); prepModal(); return; }
    const ins = { a: inputsA, b: inputsB, c: inputsC, d: inputsD }[st.modo](st);
    const res = st.modo === "c" ? "Carga de la primera serie" : st.modo === "d" ? "Índice de asimetría" : "1RM estimado";
    modal(`<div id="mc" class="mc">${cabecera(st)}
      <div class="mc-grid"><div class="mc-in">${ins}<label class="mc-clin"><input type="checkbox" id="mc-clin" ${st.clin ? "checked" : ""}> Paciente clínico</label></div>
      <div class="mc-out"><div class="mc-res"><div><div class="mk-note" style="margin:0 0 4px">${res}</div><div class="mc-big num" id="mc-big">–</div></div><div class="mc-cmp" id="mc-cmp"></div></div>
        <div id="mc-conf"></div>${expl(st)}${st.modo === "c" ? `<span class="mk-badge mk-baja">Orientativo: la relación entre ejercicios viene de la práctica, no de estudios</span>` : ""}
        ${st.modo === "a" ? `<div class="mc-fig" id="mc-fig"></div>` : ""}${st.modo === "d" ? `<div id="mc-bars"></div>` : ""}
        <ul class="mc-msgs" id="mc-msgs"></ul></div></div>
      ${st.modo === "a" ? pleg("tb", "Tabla de kilos y velocidades", `<p class="mk-note">${esc(NOTA_TABLA)}</p><div class="mk-scroll"><table class="mc-t" id="mc-t"><thead><tr><th>%1RM</th><th>Carga (kg)</th><th>MV objetivo</th><th>Ventana (m/s)</th></tr></thead><tbody></tbody></table></div>${sesion() && st.bi != null ? `<p class="mk-note">Toca una fila para elegir esos kilos.</p>` : ""}`) : ""}
      ${pleg("co", "Cómo se calcula", `<div class="mc-kv" id="mc-kv"></div><ul class="mc-msgs" id="mc-msk"></ul>${st.modo === "b" ? `<p class="mk-note">Fórmula de Epley con las repeticiones hechas más las que quedaban.</p>` : ""}<p class="mc-ref">${esc(REFS)}</p>`)}
      ${guardarCampos(st)}
      <div class="mc-stk" id="mc-stk" aria-live="polite"><span class="mc-stk-l">${res}</span><b class="num" id="mc-stk-v">–</b>${itemSel() && S.mode !== "registrar" && !st.editId && st.modo !== "d" ? `<button type="button" class="btn primary" data-act="mc-usar">Poner</button>` : st.modo === "c" || st.modo === "d" || !cliente() ? "" : `<button type="button" class="btn primary" data-act="mc-save">Guardar</button>`}</div></div>`);
    prepModal(); calcular();
  }
  /* deslizador: el 1RM pasa a kilos de trabajo mientras se mueve */
  const tope = st => st.modo === "a" ? (st.clin ? 80 : 95) : 100;
  const carga = st => { const R = st.R, p = st.pSel; if (!R) return null; if (st.modo === "c") return { kg: R.res }; const rm = st.modo === "a" ? R.rm : R.res, inc = parseFloat(st.modo === "a" ? st.a.inc : st.b.inc), kg = Math.round(rnd(rm * p / 100, inc) * 100) / 100; if (st.modo !== "a") return { kg, p }; const v = (kg - R.F.a) / R.F.b; return { kg, p, v, lo: v - R.mcr, hi: v + R.mcr }; };
  const kgE = x => String(Math.round(x * 100) / 100).replace(".", ",");
  function expl(st) {
    if (st.modo !== "a" && st.modo !== "b") return "";
    return `<div class="mc-xp" id="mc-xp" hidden><label class="mk-l" for="mc-x-r">Kilos para entrenar</label><div class="mc-xv"><b class="num" id="mc-x-k"></b><span id="mc-x-t"></span></div>
      <div class="prm-sl"><button type="button" class="btn" data-act="mc-x-mm" data-d="-5" aria-label="Bajar 5 %">−</button><input type="range" id="mc-x-r" min="40" max="${tope(st)}" step="1" value="${st.pSel}"><button type="button" class="btn" data-act="mc-x-mm" data-d="5" aria-label="Subir 5 %">+</button></div></div>`;
  }
  function trasCalcular() {
    const st = S.mc; if (!st || st.crear || !q("#mc-big")) return; const R = st.R;
    // lo explicativo, plegado; los avisos, a la vista. Sin datos todavía no se riñe
    const ms = q("#mc-msgs"), mk = q("#mc-msk"); if (mk) mk.innerHTML = ""; ms.querySelectorAll("li.k").forEach(x => mk && mk.append(x));
    const falta = { b: "Pon los kilos, las repeticiones y cuántas más podía hacer.", a: "Pon los kilos y la velocidad de dos cargas.", c: "Pon el 1RM del ejercicio que ya tiene medido.", d: "Pon las dos cargas de cada lado con su velocidad." }[st.modo];
    const medio = st.modo === "a" ? st.a.pts.filter(p => Number.isFinite(p[0]) && Number.isFinite(p[1])).length < 2 : st.modo === "c" ? !(st.c.rm > 0) : st.modo === "d" ? Object.keys(DS).some(k => !Number.isFinite(st.d[k])) : true;
    if (!R && medio) ms.innerHTML = `<li class="n">${falta}</li>`; const fig = q("#mc-fig"); if (fig) fig.hidden = !R;
    const cmp = q("#mc-cmp"); if (cmp) { let h = ""; const nom = st.modo === "a" ? st.a.nombre : st.modo === "b" ? st.b.nombre : ""; if (R && nom && st.cid) { const u = marcas(st.cid).filter(m => m._k === key(nom) && m._lado === (st.lado || "bi") && m.id !== st.editId).pop(); if (u) { const d = Math.round(((st.modo === "a" ? R.rmR : R.res) - u._e) * 10) / 10; h = `Su última marca: <b>${esc(kgTxt(u._e))}</b> (${esc(fmt(u.fecha))}) · ${d ? `${d > 0 ? "+" : "−"}${f1(Math.abs(d))} kg` : "igual"}`; } } cmp.innerHTML = h; }
    const x = q("#mc-xp"), r = q("#mc-x-r"); if (r) { st.pSel = Math.min(tope(st), Math.max(40, st.pSel)); r.max = tope(st); r.value = st.pSel; x.hidden = !R; }
    const C = carga(st); if (x && C) { q("#mc-x-k").innerHTML = `${kgE(C.kg)}<small> kg</small>`; const n = repsEpley(C.p); q("#mc-x-t").textContent = `${C.p} %` + (st.modo === "a" ? ` · velocidad ${f2(C.v)} m/s (${f2(C.lo)} a ${f2(C.hi)})` : n === "1" ? " · 1 repetición" : ` · ${n === "más de 15" ? n : "unas " + n} repeticiones al fallo`); r.setAttribute("aria-valuetext", `${C.p} %, ${kgE(C.kg)} kilos`); }
    const ub = q("#mc-ub"); if (ub) { ub.disabled = !C; ub.textContent = C ? `Poner ${kgE(C.kg)} kg` : "Poner los kilos"; } const sb = q('#mc-stk [data-act="mc-usar"]'); if (sb) { sb.disabled = !C; sb.textContent = C ? `Poner ${kgE(C.kg)} kg` : "Poner"; } const g = q('#mc .mc-acts [data-act="mc-save"]'); if (g) g.disabled = !cliente() || !R;
  }
  // copia el resultado grande en la barra fija de abajo
  function stk() { const b = q("#mc-big"), v = q("#mc-stk-v"); if (b && v) v.innerHTML = b.innerHTML; }
  { const calc0 = calcular; calcular = function () { const r = calc0.apply(this, arguments); try { trasCalcular(); stk(); } catch (e) { console.error(e); } return r; }; }
  let stkIO = null;
  function prepModal() {
    const md = q("#modal .modal"); if (md) md.classList.add("mc-modal");
    // la barra de abajo solo sale cuando no se ven ni el resultado grande ni los botones del final
    try { if (stkIO) stkIO.disconnect(); const bar = q("#mc-stk"), res = q("#mc .mc-res"), acts = q("#mc .mc-acts");
      if (bar && md && "IntersectionObserver" in window) { const vis = new Map();
        stkIO = new IntersectionObserver(en => { en.forEach(e => vis.set(e.target, e.isIntersecting)); bar.classList.toggle("off", [...vis.values()].some(Boolean)); }, { root: md, threshold: 0.35 });
        [res, acts].filter(Boolean).forEach(x => stkIO.observe(x)); } } catch (e) {}
    try { if (matchMedia("(pointer:coarse)").matches && document.activeElement) document.activeElement.blur(); } catch (e) {}
    { const m = q("#mc"), tb = m && m.querySelector('.mc-tabs [aria-selected="true"]'); if (tb && document.activeElement && document.activeElement.type === "search") { tb.focus({ preventScroll: true }); m.querySelectorAll(".mk-sug").forEach(x => { x.hidden = true; }); } } // que la lista de ejercicios no se abra sola y tape los kilos
  }
  function leer() {
    const st = S.mc; if (!st || !q("#mc") || st.crear) return;
    const v = id => { const el = q("#" + id); return el ? el.value : undefined; };
    if (q("#mc-clin")) st.clin = q("#mc-clin").checked;
    if (st.modo === "a") {
      if (v("mc-a-ej") !== undefined) st.a.nombre = v("mc-a-ej");
      st.a.mvt = num(v("mc-a-mvt")); st.a.inc = v("mc-a-inc") || "2.5"; st.a.mcr = num(v("mc-a-mcr"));
      st.a.pts = st.a.pts.map((p, i) => [num(v("mc-a-l" + i)), num(v("mc-a-v" + i))]);
    } else if (st.modo === "b") { st.b.nombre = v("mc-b-ej") || ""; st.b.load = num(v("mc-b-load")); st.b.reps = num(v("mc-b-reps")); st.b.rir = num(v("mc-b-rir")); st.b.inc = v("mc-b-inc") || "2.5"; }
    else if (st.modo === "c") { st.c.ref = v("mc-c-ref") || "sq"; st.c.rm = num(v("mc-c-rm")); st.c.tgt = v("mc-c-tgt") || "0"; st.c.pct = num(v("mc-c-pct")); st.c.inc = v("mc-c-inc") || "2"; }
    else if (st.modo === "d") { st.d.nombre = v("mc-d-ex") || st.d.nombre; st.d.mvt = num(v("mc-d-mvt")); ["l1", "lv1", "l2", "lv2", "r1", "rv1", "r2", "rv2"].forEach(k => st.d[k] = num(v("mc-d-" + k))); }
    if (v("mc-fecha") !== undefined) st.fecha = v("mc-fecha") || hoy();
    if (st.horaT && v("mc-hora") !== undefined) st.hora = v("mc-hora");
    if (v("mc-lado") !== undefined) st.lado = v("mc-lado");
    if (v("mc-nota") !== undefined) st.nota = v("mc-nota");
    if (v("mc-rec") !== undefined) st.recordar = v("mc-rec");
  }
  const pfA = st => { const pf = perfilDe(st.a.nombre); return pf ? { id: pf.tipo === "ex" ? pf.id : "", conf: pf.conf, sinMvt: pf.sinMvt } : { id: "ot", conf: "baja", sinMvt: true }; };
  const tgtC = st => { const o = tgtsC(st.c.ref).find(x => x.v === String(st.c.tgt)) || tgtsC(st.c.ref)[0]; return o ? o.t : null; };
  const pfD = st => { const ex = EX.find(e => same(e.n, st.d.nombre)); if (ex) return ex; const pf = perfilDe(st.d.nombre); return pf ? { conf: pf.conf } : { conf: "baja" }; };
  function calcular() {
    const st = S.mc; if (!st || !q("#mc") || st.crear) return; const c = st.clin;
    const big = q("#mc-big"), kv = q("#mc-kv"), ms = q("#mc-msgs"), cf = q("#mc-conf");
    st.R = null;
    if (st.modo === "a") {
      const R = calcA(st.a.pts, st.a.mvt, parseFloat(st.a.inc), st.a.mcr, pfA(st), c); const tb = q("#mc-t tbody");
      if (R.err) { big.innerHTML = "–"; kv.innerHTML = ""; cf.innerHTML = ""; ms.innerHTML = li(['e', R.err]); if (tb) tb.innerHTML = ""; dibujarPerfil(q("#mc-fig"), null); return; }
      st.R = R; big.innerHTML = `${f1(R.rmR)}<small> kg</small>`; kv.innerHTML = kvH(R.kv); cf.innerHTML = badge(R.conf); ms.innerHTML = R.msgs.map(li).join("");
            if (tb) tb.innerHTML = R.rows.map(r => `<tr class="${r.p === 70 ? "hi" : ""} ${r.p === st.pSel && sesion() && st.bi != null ? "sel" : ""}" data-mkp="${r.p}" tabindex="0"><td>${r.p} %</td><td>${f1(r.L)}</td><td>${f2(r.v)}</td><td>${f2(r.lo)} – ${f2(r.hi)}</td></tr>`).join("");
      dibujarPerfil(q("#mc-fig"), { F: R.F, rm: R.rm, mvt: R.mvt, inc: R.inc });
    } else if (st.modo === "b") {
      const R = calcB(st.b.load, st.b.reps, st.b.rir, c);
      if (!R) { big.textContent = "–"; kv.innerHTML = ""; ms.innerHTML = ""; return; }
      st.R = R; big.innerHTML = `${f1(R.res)}<small> kg</small>`; kv.innerHTML = kvH(R.kv); ms.innerHTML = R.msgs.map(li).join("");
    } else if (st.modo === "c") {
      const R = calcC(tgtC(st), st.c.rm, st.c.pct, parseFloat(st.c.inc), c);
      if (R.err) { big.textContent = "–"; kv.innerHTML = ""; ms.innerHTML = li(['e', R.err]); return; }
      st.R = R; big.innerHTML = `${f1(R.res)}<small> kg</small>`; kv.innerHTML = kvH(R.kv); ms.innerHTML = R.msgs.map(li).join("");
    } else {
      const R = calcD(pfD(st), st.d.mvt, st.d, c); const bars = q("#mc-bars");
      if (R.err) { big.textContent = "–"; kv.innerHTML = ""; bars.innerHTML = ""; ms.innerHTML = li(['e', R.err]); return; }
      st.R = R; big.innerHTML = `<span style="color:var(--mk-${R.col})">${f1(R.asi)}<small> %</small></span>`; kv.innerHTML = kvH(R.kv);
      bars.innerHTML = [['Izquierdo', R.rl], ['Derecho', R.rr]].map(s => `<div class="mk-note" style="margin-top:8px">${s[0]} · ${f1(s[1])} kg</div><div class="mk-meter"><i style="width:${(s[1] / R.hi * 100).toFixed(1)}%"></i></div>`).join("");
      ms.innerHTML = R.msgs.map(li).join("");
    }
  }

  /* gráfica del perfil carga-velocidad (dibujo del original, a la medida del hueco) */
  function dibujarPerfil(box, D) {
    if (!box) return; const W = box.clientWidth, H = box.clientHeight || 280; if (!W) return;
    if (!D) { box.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Perfil carga-velocidad"><text x="${W / 2}" y="${H / 2}" text-anchor="middle">Sin perfil todavía</text></svg>`; return; }
    const { F, rm, mvt, inc } = D, ml = W < 520 ? 44 : 56, mr = 18, mt = 18, mb = 42, iw = W - ml - mr, ih = H - mt - mb;
    const vmax = Math.max(1.2, F.vmax + 0.1), Lmax = Math.max(rm, F.lmax) * 1.1;
    const X = v => ml + v / vmax * iw, Y = L => mt + ih - L / Lmax * ih;
    let g = ''; const tk = W < 520 ? 0.4 : 0.2; for (let v = 0; v <= vmax + 1e-9; v += tk) { g += `<line x1="${X(v)}" x2="${X(v)}" y1="${mt}" y2="${mt + ih}" stroke="var(--line)"/><text x="${X(v)}" y="${H - mb + 18}" text-anchor="middle">${f1(v)}</text>` }
    const stp = Lmax > 150 ? 50 : Lmax > 60 ? 20 : 10; for (let L = 0; L <= Lmax; L += stp) { g += `<line x1="${ml}" x2="${W - mr}" y1="${Y(L)}" y2="${Y(L)}" stroke="var(--line)"/><text x="${ml - 8}" y="${Y(L) + 4}" text-anchor="end">${L}</text>` }
    g += `<text x="${ml + iw / 2}" y="${H - 6}" text-anchor="middle">Velocidad media (m/s)</text><text x="${ml}" y="${mt - 4}">kg</text>`;
    const yAt = v => F.a + F.b * v;
    g += `<line x1="${X(mvt)}" y1="${Y(yAt(mvt))}" x2="${X(F.vmin)}" y2="${Y(yAt(F.vmin))}" stroke="var(--accent)" stroke-width="2.5" stroke-dasharray="6 6"/>`;
    g += `<line x1="${X(F.vmin)}" y1="${Y(yAt(F.vmin))}" x2="${X(F.vmax)}" y2="${Y(yAt(F.vmax))}" stroke="var(--accent)" stroke-width="3"/>`;
    g += `<line x1="${X(mvt)}" x2="${X(mvt)}" y1="${mt}" y2="${mt + ih}" stroke="var(--grey,#B3B3B3)" stroke-dasharray="3 4"/><text x="${X(mvt) + 6}" y="${mt + ih - 8}">MVT ${f2(mvt)}</text>`;
    g += F.p.map(q => `<circle cx="${X(q[1])}" cy="${Y(q[0])}" r="6" fill="var(--surface,#fff)" stroke="var(--accent)" stroke-width="3"/>`).join('');
    const lx = X(mvt) + 14, lab = `1RM ≈ ${f1(rnd(rm, inc))} kg`, anchor = lx + lab.length * 7.5 > W ? "end" : "start";
    g += `<circle cx="${X(mvt)}" cy="${Y(rm)}" r="9" fill="var(--accent)"/><text x="${anchor === "end" ? X(mvt) - 14 : lx}" y="${Y(rm) + 5}" text-anchor="${anchor}" class="mk-strong">${lab}</text>`;
    box.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Perfil carga-velocidad">${g}</svg>`;
  }

  /* --- acciones de la calculadora --- */
  A["mc-open"] = el => { const d = el.dataset; abrir({ b: d.b != null ? +d.b : undefined, i: d.i != null ? +d.i : undefined, k: d.k != null ? +d.k : undefined }); };
  A["mc-open-c"] = el => { const c = S.draft && S.draft.scope === "client" ? S.draft.data : null; abrir({ cid: el.dataset.cid || (c && c.id) || "", ej: el.dataset.ej || "" }); };
  A["mc-open-menu"] = () => { const p = q("#mnupop"); if (p) p.hidden = true; abrir({}); };
  A["mc-open-rm"] = () => { const o = S.rmCtx || {}; abrir({ b: o.b, i: o.i, k: o.serie ? o.serie - 1 : undefined }); };
  A["mc-modo"] = el => { leer(); const st = S.mc, v = el.dataset.v; // el ejercicio ya elegido pasa de una pestaña a otra
    if (v === "a" && !st.a.nombre && st.b.nombre) { st.a.nombre = st.b.nombre; const pf = perfilDe(st.a.nombre); if (pf) st.a.mvt = pf.mvt; } if (v === "b" && !st.b.nombre) st.b.nombre = st.a.nombre;
    if (v === "c" && !(st.c.rm > 0)) { const u = ultimaBase(st.c.ref); if (u) st.c.rm = Math.round(u._e * 2) / 2; } st.modo = v; pintar(); const b = q(`#mc [data-act="mc-modo"][data-v="${v}"]`); if (b) b.focus({ preventScroll: true }); };
  A["mc-mm"] = el => { const e = q("#" + el.dataset.for); if (!e) return; const d = +el.dataset.d, v = num(e.value), min = +el.dataset.min || 0; const n = Number.isFinite(v) ? Math.max(min, Math.round((v + d) * 100) / 100) : el.dataset.ini ? +el.dataset.ini : Math.max(min, Math.abs(d)); e.value = String(n).replace(".", ","); leer(); calcular(); };
  A["mc-rir"] = el => { q("#mc-b-rir").value = el.dataset.v; leer(); el.parentNode.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === el))); calcular(); };
  A["mc-x-mm"] = el => { const r = q("#mc-x-r"); if (!r) return; r.value = +r.value + +el.dataset.d; S.mc.pSel = +r.value; calcular(); };
  A["mc-a-add"] = () => { leer(); if (S.mc.a.pts.length < 6) S.mc.a.pts.push([NaN, NaN]); pintar(); const i = S.mc.a.pts.length - 1; const el = q("#mc-a-l" + i); if (el) el.focus(); };
  A["mc-a-del"] = el => { leer(); if (S.mc.a.pts.length > 2) { S.mc.a.pts.splice(+el.dataset.i, 1); } pintar(); };
  const filaClick = tr => { if (tr.dataset.mkp && S.mc) { S.mc.pSel = +tr.dataset.mkp; calcular(); const n = q(`#mc-t tr[data-mkp="${S.mc.pSel}"]`); if (n) n.focus(); } else if (tr.dataset.mkmd) { S.mkd = { cid: tr.dataset.cid, k: tr.dataset.k, abre: tr.dataset.id }; abrirDetalle(); } };
  document.addEventListener("click", ev => { const tr = ev.target.closest && ev.target.closest("tr[data-mkp],tr[data-mkmd]"); if (tr) filaClick(tr); });
  document.addEventListener("keydown", ev => { if (ev.key !== "Enter" && ev.key !== " ") return; const tr = ev.target.closest && ev.target.closest("tr[data-mkp],tr[data-mkmd]"); if (tr) { ev.preventDefault(); filaClick(tr); } });
  // el 1RM que se acaba de calcular en Velocidad o, si no, en Kilos y repes
  const recien = st => { const A1 = calcA(st.a.pts, st.a.mvt, parseFloat(st.a.inc), st.a.mcr, pfA(st), st.clin); if (!A1.err) return { rm: rnd(A1.rm, 0.5), n: st.a.nombre }; const B1 = calcB(st.b.load, st.b.reps, st.b.rir, st.clin); return B1 ? { rm: B1.res, n: st.b.nombre } : null; };
  A["mc-c-froma"] = () => { leer(); const st = S.mc; const R = recien(st); if (!R) return; st.c.rm = R.rm; const pf = perfilDe(R.n); if (pf && pf.tipo === "ex" && TR[pf.id]) st.c.ref = pf.id; st.c.tgt = "0"; pintar(); };
  A["mc-c-ult"] = () => { leer(); const u = ultimaBase(S.mc.c.ref); if (u) { S.mc.c.rm = Math.round(u._e * 2) / 2; pintar(); } };
  A["mc-pick"] = el => { leer(); const st = S.mc; const n = el.dataset.n; const id = el.dataset.for; const sg = q("#" + id + "-sug"); if (sg) sg.hidden = true;
    if (id === "mc-a-ej") { const pf = perfilDe(n); st.a.nombre = n; if (pf) st.a.mvt = pf.mvt; pintar(); }
    else if (id === "mc-b-ej") { st.b.nombre = n; pintar(); }
    else if (id === "mq-ej") { S.mq.nombre = n; pintarMq(); } };
  A["mc-crear"] = el => { if (S.mc && q("#mc")) leer(); const n = el.dataset.n || ""; const desdeMq = !!q("#mq");
    if (!S.mc) S.mc = stNuevo({}); S.mc.volverMq = desdeMq; S.mc.crear = { nombre: n, patron: "", unilateral: false, mvt: "", base: "", ratio: ["", ""], soloRir: desdeMq || S.mc.modo === "b" }; pintar(); };
  A["mc-ej-ed"] = el => { if (S.mc && q("#mc")) leer(); const p = propios(true).find(x => x.id === el.dataset.id); if (!p) return; if (!S.mc) S.mc = stNuevo({}); S.mc.volverMq = !!q("#mq");
    S.mc.crear = { ...p, ratio: (p.ratio || ["", ""]).slice(), soloRir: false }; pintar(); };
  A["ce-pat"] = el => { leerCe(); S.mc.crear.patron = S.mc.crear.patron === el.dataset.v ? "" : el.dataset.v; pintar(); };
  A["ce-cancel"] = () => { S.mc.crear = null; volverDeCrear(); };
  function volverDeCrear() { if (S.mc.volverMq && S.mq) { S.mc.volverMq = false; pintarMq(); } else pintar(); }
  function leerCe() { const e = S.mc.crear; const v = id => { const el = q("#" + id); return el ? el.value : undefined; };
    if (v("ce-n") !== undefined) e.nombre = v("ce-n"); if (q("#ce-uni")) e.unilateral = q("#ce-uni").checked;
    if (v("ce-mvt") !== undefined) e.mvt = v("ce-mvt"); if (v("ce-base") !== undefined) e.base = v("ce-base");
    if (v("ce-r1") !== undefined) e.ratio = [v("ce-r1"), v("ce-r2")]; }
  A["ce-ok"] = async () => {
    leerCe(); const e = S.mc.crear; const nombre = String(e.nombre || "").trim(); if (!nombre) { toast("Pon el nombre"); return; }
    const L = propios(true).slice(); const choque = L.find(x => x.id !== e.id && !x.archivado && key(x.nombre) === key(nombre)) || (!e.id && EX.find(x => key(x.n) === key(nombre)));
    if (choque) { toast("Ya existe un ejercicio con ese nombre"); return; }
    const mvt = Number.isFinite(num(e.mvt)) ? num(e.mvt) : null;
    if (mvt !== null && (mvt < 0.05 || mvt > 0.8)) { toast("La MVT debe estar entre 0,05 y 0,8 m/s"); return; }
    const r1 = num((e.ratio || [])[0]), r2 = num((e.ratio || [])[1]); const ratio = Number.isFinite(r1) && Number.isFinite(r2) ? [Math.min(r1, r2), Math.max(r1, r2)] : null;
    if (e.base && !ratio) { toast("Pon el ratio mínimo y máximo, o quita el ejercicio base"); return; }
    const now = new Date().toISOString();
    let item;
    if (e.id) { const i = L.findIndex(x => x.id === e.id); const old = L[i]; item = { ...old, nombre, patron: e.patron || "", unilateral: !!e.unilateral, mvt, base: e.base || "", ratio, editado: now, editadoPor: yo() };
      const oldM = Number.isFinite(num(old.mvt)) ? num(old.mvt) : null; if (oldM !== mvt) item.historialMvt = [...(old.historialMvt || []), { mvt: oldM, hasta: hoy(), por: yo() }];
      L[i] = item; }
    else { item = { id: "ej_" + rid(), nombre, patron: e.patron || "", unilateral: !!e.unilateral, mvt, base: e.base || "", ratio, por: yo(), creado: now }; L.push(item); }
    if (!(await guardarEjs(L))) return;
    const st = S.mc; st.crear = null; toast(e.id ? "Ejercicio guardado" : `«${nombre}» creado para todo el equipo`);
    if (st.volverMq && S.mq) { S.mq.nombre = nombre; st.volverMq = false; pintarMq(); return; }
    if (st.modo === "b") st.b.nombre = nombre; else { st.a.nombre = nombre; const pf = perfilDe(nombre); if (pf) st.a.mvt = pf.mvt; }
    pintar();
  };
  A["ce-arch"] = async () => {
    const e = S.mc.crear; const L = propios(true).slice(); const i = L.findIndex(x => x.id === e.id); if (i < 0) return;
    if (!confirm(`¿Archivar «${L[i].nombre}»? Dejará de salir en la búsqueda. Sus marcas no se borran.`)) return;
    const antes = L[i]; L[i] = { ...antes, archivado: new Date().toISOString(), archivadoPor: yo() };
    if (!(await guardarEjs(L))) return; S.mc.crear = null; volverDeCrear();
    toastUndo(`«${antes.nombre}» archivado · sus marcas se mantienen`, async () => { const M = propios(true).slice(); const j = M.findIndex(x => x.id === antes.id); if (j >= 0) { M[j] = antes; await guardarEjs(M); } });
  };
  A["mc-copy"] = async () => { leer(); const st = S.mc; const R = st.R; if (!R || st.modo !== "a") return;
    const t = copiaA(st.a.nombre || "Ejercicio", new Date(st.fecha + "T12:00:00"), R, st.clin);
    try { await navigator.clipboard.writeText(t); toast("Resumen copiado"); } catch (e) { toast(t); } };
  A["mc-usar"] = () => {
    leer(); const st = S.mc; const s = sesion(); const it = itemSel(); if (!s || !it || !st.R) { toast("No hay nada que usar"); return; }
    let kg, txt;
    if (st.modo === "a") { const r = carga(st); kg = r.kg; txt = `${kgE(kg)} kg · ${r.p} % · MV ${f2(r.v)} (${f2(r.lo)}–${f2(r.hi)})`; }
    else if (st.modo === "b") { kg = carga(st).kg; txt = `${kgE(kg)} kg`; }
    else if (st.modo === "c") { kg = st.R.res; txt = `${f1(kg)} kg (1.ª serie, calibrar)`; }
    else return;
    if (S.mode === "registrar") {
      const sets = (it.sets ||= []); let k = st.k; if (k == null) { k = sets.findIndex(x => !String(x ?? "").trim()); if (k < 0) k = Math.max(sets.length, 0); }
      sets[k] = String(kg).replace(".", ","); toast(`S${k + 1}: ${f1(kg)} kg`);
    } else { it.carga = txt; toast(`Carga: ${txt}`); }
    queueSave(); closeModal(); render();
  };
  A["mc-save"] = async () => {
    leer(); const st = S.mc; const c = cliente(); if (!c) { toast("Ábrela desde un cliente para guardar"); return; }
    if (!st.R) { toast("Completa los datos: no hay resultado que guardar"); return; }
    if (!st.fecha || st.fecha > hoy()) { toast("La fecha no puede ser futura"); return; }
    const base = (ej, extra) => {
      const m = { id: st.editId && extra.lado !== "der" ? st.editId : "m_" + rid(), clientId: c.id, fecha: st.fecha, hora: horaForm(st), testId: "RM", test: `RM ${ej}`, ejercicio: ej, valor: null, unidad: " kg",
        lado: st.lado || "bi", clinico: !!st.clin, por: yo(), registrado: new Date().toISOString(), nota: st.nota.trim(), ...extra };
      if (+st.recordar) m.recordar = +st.recordar;
      const s = sesion(); if (s && s.clientId === c.id) { m.sid = s.id; if (st.k != null) m.serie = st.k + 1; }
      if (st.editId) { const old = S.metrics[st.editId]; if (old) { m.por = old.por || ""; m.registrado = old.registrado || ""; if (old.sid) m.sid = old.sid; if (old.serie) m.serie = old.serie; m.editado = new Date().toISOString(); m.editadoPor = yo(); } }
      m.valor = m.kg; return m;
    };
    const R = st.R; const out = [];
    if (st.modo === "a") {
      const ej = String(st.a.nombre || "").trim(); if (!ej) { toast("Pon el ejercicio"); return; }
      const pf = perfilDe(ej);
      out.push(base(ej, { metodo: R.F.n > 2 ? "kp-perfil" : "kp-2p", e1rm: R.rmR, rmBruto: Math.round(R.rm * 100) / 100, kg: R.rmR, reps: 1, escala: "RIR", esf: null,
        pts: R.F.p.map(p => [p[0], p[1]]), mvt: R.mvt, mcr: R.mcr, inc: R.inc, r2: R.F.n > 2 ? Math.round(R.F.r2 * 1000) / 1000 : null, conf: R.conf, perfil: pf ? pf.id : "" }));
    } else if (st.modo === "b") {
      const ej = String(st.b.nombre || "").trim(); if (!ej) { toast("Pon el ejercicio"); return; }
      out.push(base(ej, { metodo: "rir", e1rm: R.res, kg: st.b.load, reps: st.b.reps, escala: "RIR", esf: st.b.rir, conf: R.conf }));
    } else if (st.modo === "c") {
      const t = tgtC(st); if (!t) return;
      out.push(base(t[0], { metodo: "transf", lado: "bi", e1rm: Math.round(R.rmLo * 10) / 10, e1rmMax: Math.round(R.rmHi * 10) / 10, kg: Math.round(R.rmLo * 10) / 10, reps: 1, escala: "RIR", esf: null,
        cargaInicial: R.res, conf: "baja", base: { perfil: st.c.ref, nombre: EX.find(e => e.id === st.c.ref).n, rm: st.c.rm, ratio: [t[1], t[2]], pct: st.c.pct } }));
    } else {
      const ej = st.d.nombre; const grupo = "g_" + rid(); const pf = pfD(st); const cfv = st.clin && pf.id !== 'lp' ? 'baja' : pf.conf;
      const asim = { asi: Math.round(R.asi * 10) / 10, vasi: Math.round(R.vasi * 10) / 10, comun: R.common };
      [["izq", R.rl, [[num(st.d.l1), num(st.d.lv1)], [num(st.d.l2), num(st.d.lv2)]]], ["der", R.rr, [[num(st.d.r1), num(st.d.rv1)], [num(st.d.r2), num(st.d.rv2)]]]].forEach(([lado, rm1, pts]) => {
        const v = Math.round(rm1 * 10) / 10; out.push(base(ej, { metodo: "kp-2p", lado, e1rm: v, kg: v, reps: 1, escala: "RIR", esf: null, pts, mvt: st.d.mvt, conf: cfv, grupo, asim, perfil: pf.id || "" }));
      });
    }
    const antes = st.editId && S.metrics[st.editId] ? { ...S.metrics[st.editId] } : null;
    closeModal(); S.mc = null;
    try { for (const m of out) await grabar(m); render(); if (out.length === 1) toastMarca(out[0], antes); else toastUndo(`Marcas guardadas: ${out[0].ejercicio} (izq. y der.)`, async () => { for (const m of out) await borrar(m); render(); }, 6000); }
    catch (e) { toast("No se ha podido guardar"); }
  };

  /* eventos de escritura (no se repinta todo: se recalcula) */
  document.addEventListener("input", ev => {
    const t = ev.target; if (!t || !t.id) return;
    if (t.closest && t.closest("#mc")) {
      if (S.mc && S.mc.crear) { if (t.id === "ce-mvt") { leerCe(); } return; }
      if (t.id === "mc-x-r") S.mc.pSel = +t.value;
      if (t.id === "mc-hora") S.mc.horaT = true;
      leer();
      if (t.type === "search") { const sg = q("#" + t.id + "-sug"); if (sg) { sg.innerHTML = sugHtml(t.id, t.value, t.dataset.kp === "1"); sg.hidden = !t.value.trim() && false; sg.hidden = false; }
        if (t.id === "mc-a-ej") { const pf = perfilDe(t.value); const box = q("#mc-a-pf"); if (box) box.innerHTML = pfAviso(t.value, pf); if (pf) { S.mc.a.mvt = pf.mvt; const m = q("#mc-a-mvt"); if (m) m.value = String(pf.mvt).replace(".", ","); } } }
      if (t.id === "mc-fecha") { const hh = q("#mc-hora"); if (hh && !S.mc.horaT) hh.value = horaForm(S.mc); const c = cliente(); const w = q("#mc-fw"); if (w) w.hidden = !(c && c.inicio && t.value < c.inicio); }
      calcular(); return;
    }
    if (t.closest && t.closest("#mq")) { if (t.id === "mq-hora") S.mq.horaT = true; leerMq(); if (t.id === "mq-fecha" && !S.mq.horaT) { const hh = q("#mq-hora"); if (hh) hh.value = horaForm(S.mq); } if (t.type === "search") { const sg = q("#mq-ej-sug"); if (sg) { sg.innerHTML = sugHtml("mq-ej", t.value, false); sg.hidden = false; } } prevMq(); }
    if (t.closest && t.closest("#mf")) { filtrosLeer(t); }
  });
  document.addEventListener("change", ev => {
    const t = ev.target; if (!t) return;
    if (t.closest && t.closest("#mc") && S.mc && !S.mc.crear) {
      if (t.id === "mc-c-ref") { leer(); S.mc.c.tgt = "0"; const u = ultimaBase(S.mc.c.ref); if (u) S.mc.c.rm = Math.round(u._e * 2) / 2; pintar(); return; }
      if (t.id === "mc-d-ex") { leer(); const ex = EX.find(e => same(e.n, t.value)); const pf = perfilDe(t.value); S.mc.d.mvt = ex ? ex.mvt : pf ? pf.mvt : 0.25; pintar(); return; }
      leer(); calcular();
    }
    if (t.closest && t.closest("#mq")) { leerMq(); if (t.name === "mq-tipo" && S.mq.tipo !== "fuerza") { const u = otras(S.mq.cid).filter(o => o._k === key(S.mq.nombre) && o._t === S.mq.tipo).pop(); if (u) S.mq.mejor = u._mej; } prevMq(); if (t.name === "mq-met" || t.name === "mq-tipo") pintarMq(); }
    if (t.closest && t.closest("#mf")) filtrosLeer(t, true);
  });
  document.addEventListener("focusin", ev => { const t = ev.target; if (t && t.type === "search" && (t.closest("#mc") || t.closest("#mq"))) { const sg = q("#" + t.id + "-sug"); if (sg) { sg.innerHTML = sugHtml(t.id, t.value, t.dataset.kp === "1"); sg.hidden = false; } } });
  document.addEventListener("click", ev => { document.querySelectorAll(".mk-sug:not([hidden])").forEach(sg => { if (!sg.parentElement.contains(ev.target)) sg.hidden = true; }); }, true);
  window.addEventListener("resize", () => { if (S.mc && S.mc.R && S.mc.modo === "a" && q("#mc-fig")) dibujarPerfil(q("#mc-fig"), { F: S.mc.R.F, rm: S.mc.R.rm, mvt: S.mc.R.mvt, inc: S.mc.R.inc }); if (S.mkd && q("#md")) dibujarDetalle(); });

  /* ======================================================================
     5 · ENTRADA RÁPIDA (1RM real o RIR, una pantalla) y EDITAR
     ====================================================================== */
  function abrirMq(o) {
    const c = S.draft && S.draft.scope === "client" ? S.draft.data : null;
    S.mq = { cid: o.cid || (c && c.id) || "", nombre: o.ej || "", tipo: "fuerza", val: "", min: "", seg: "", mejor: "mas", met: "real", fecha: hoy(), kg: "", reps: 1, rir: 0, lado: "bi", nota: "", recordar: "0", clin: false, editId: "" };
    if (o.edit) Object.assign(S.mq, o.edit);
    if (o.pre) Object.assign(S.mq, o.pre); // datos de partida (ejercicio de test en Registrar)
    pintarMq();
  }
  function pintarMq() {
    const m = S.mq; const c = S.clients && S.clients[m.cid]; const ed = !!m.editId; const old = ed ? norm(S.metrics[m.editId] || {}) : null;
    const kp = ed && old && old.testId === "RM" && (MET[old._met].g === "vel" || old._met === "transf"); const ot = m.tipo !== "fuerza";
    modal(`<div id="mq" class="mc mq"><div class="mc-top"><div><h2>${ed ? "Editar marca" : "Nueva marca"}</h2><p class="mc-sub">${esc(c ? c.nombre : "")}</p></div></div>
      ${kp ? `<p class="mk-pf">${esc(old.ejercicio)} · <b class="num">${esc(kgTxt(old._e))}</b> · ${esc(MET[old._met].t)} · ${esc(detalleTxt(old))}</p>
        <button type="button" class="btn" data-act="mq-recalc">Recalcular en la calculadora</button>` : `
      <label class="mk-l">Ejercicio</label>${buscador("mq-ej", m.nombre, false)}
      <label class="mk-l">Qué mides</label><div class="mk-seg mk-tipos" role="radiogroup">${TIPOS.concat(m.tipo === "kg" ? [["kg", "Solo kilos"]] : []).map(([v, l]) => `<label><input type="radio" name="mq-tipo" value="${v}" ${m.tipo === v ? "checked" : ""}><span>${l}</span></label>`).join("")}</div>
      ${ot ? `<div class="mk-row2 mk-otr">${m.tipo === "tiempo" ? `<div class="mk-tt"><label class="mk-l" for="mq-min">Tiempo</label><span class="mk-mmss">${inp("mq-min", m.min, 'inputmode="numeric" aria-label="Minutos" placeholder="0"')}<small>min</small>${inp("mq-seg", m.seg, 'aria-label="Segundos" placeholder="0"')}<small>s</small></span></div>` : `<div><label class="mk-l" for="mq-val">${UNI[m.tipo].lab}</label>${inp("mq-val", m.val)}</div>`}
        <div><label class="mk-l">Es mejor cuanto</label><div class="mk-seg" role="radiogroup">${[["mas", "Más"], ["menos", "Menos"]].map(([v, l]) => `<label><input type="radio" name="mq-mej" value="${v}" ${m.mejor === v ? "checked" : ""}><span>${l}</span></label>`).join("")}</div></div></div>
      <div class="mq-prev" id="mq-prev"></div>` : `
      <label class="mk-l">Cómo lo has medido</label><div class="mk-seg" role="radiogroup">${[["real", "1RM real"], ["rir", "Reps + RIR"]].map(([v, l]) => `<label><input type="radio" name="mq-met" value="${v}" ${m.met === v ? "checked" : ""}><span>${l}</span></label>`).join("")}</div>
      <div class="mk-row3"><div><label class="mk-l" for="mq-kg">Carga (kg)</label>${inp("mq-kg", m.kg)}</div>
      ${m.met === "rir" ? `<div><label class="mk-l" for="mq-reps">Reps</label>${inp("mq-reps", m.reps, 'inputmode="numeric"')}</div><div><label class="mk-l" for="mq-rir">RIR</label>${inp("mq-rir", m.rir, 'inputmode="numeric"')}</div>` : ""}</div>
      ${m.met === "rir" ? `<label class="mk-check"><input type="checkbox" id="mq-clin" ${m.clin ? "checked" : ""}> Paciente clínico (−10 %)</label>` : ""}
      <div class="mq-prev" id="mq-prev"></div>
      ${ed ? "" : `<p class="mk-note">¿Con K-Power? <button type="button" class="linkbtn" data-act="mq-kp">Abre la calculadora</button></p>`}`}`}
      <div class="mk-row2"><div><label class="mk-l" for="mq-fecha">Fecha</label><input id="mq-fecha" type="date" max="${hoy()}" value="${esc(m.fecha)}"></div><div><label class="mk-l" for="mq-hora">Hora</label><input id="mq-hora" type="time" value="${esc(horaForm(m))}"></div></div>
      <div><label class="mk-l" for="mq-lado">Lado</label><select id="mq-lado">${Object.entries({ bi: "Bilateral", izq: "Izquierdo", der: "Derecho" }).map(([v, l]) => `<option value="${v}" ${m.lado === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      <p class="mk-warn" id="mq-fw" ${c && c.inicio && m.fecha < c.inicio ? "" : "hidden"}>Es anterior a su alta (${esc(c && c.inicio ? fmt(c.inicio) : "")}). Revisa la fecha.</p>
      <label class="mk-l" for="mq-nota">Nota</label><input id="mq-nota" type="text" value="${esc(m.nota)}" placeholder="Opcional">
      ${ot ? "" : `<label class="mk-l" for="mq-rec">Recordar re-test</label><select id="mq-rec">${[["0", "No"], ["4", "En 4 semanas"], ["6", "En 6 semanas"], ["8", "En 8 semanas"]].map(([v, l]) => `<option value="${v}" ${String(m.recordar) === v ? "selected" : ""}>${l}</option>`).join("")}</select>`}
      <div class="row mc-acts">${ed ? `<button type="button" class="btn mk-danger" data-act="mq-del">Borrar</button>` : ""}<button type="button" class="btn" data-act="modal-close">Cancelar</button><button type="button" class="btn primary" data-act="mq-save">${ed ? "Guardar cambios" : "Guardar marca"}</button></div></div>`);
    prepModal(); prevMq();
  }
  function leerMq() {
    const m = S.mq; if (!m || !q("#mq")) return; const v = id => { const el = q("#" + id); return el ? el.value : undefined; };
    if (v("mq-ej") !== undefined) m.nombre = v("mq-ej"); const r = q('#mq input[name="mq-met"]:checked'); if (r) m.met = r.value;
    const rt = q('#mq input[name="mq-tipo"]:checked'); if (rt) m.tipo = rt.value; const rm = q('#mq input[name="mq-mej"]:checked'); if (rm) m.mejor = rm.value;
    if (v("mq-val") !== undefined) m.val = v("mq-val"); if (v("mq-min") !== undefined) m.min = v("mq-min"); if (v("mq-seg") !== undefined) m.seg = v("mq-seg");
    if (v("mq-kg") !== undefined) m.kg = v("mq-kg"); if (v("mq-reps") !== undefined) m.reps = v("mq-reps"); if (v("mq-rir") !== undefined) m.rir = v("mq-rir");
    if (q("#mq-clin")) m.clin = q("#mq-clin").checked; m.fecha = v("mq-fecha") || hoy(); if (m.horaT) m.hora = v("mq-hora") || ""; m.lado = v("mq-lado") || "bi"; m.nota = v("mq-nota") || ""; m.recordar = v("mq-rec") || "0";
    const c = S.clients && S.clients[m.cid]; const w = q("#mq-fw"); if (w) w.hidden = !(c && c.inicio && m.fecha < c.inicio);
  }
  function calcMq() { const m = S.mq; const kg = num(m.kg); if (!(kg > 0)) return null; if (m.met === "real") return { res: kg, conf: "alta", msgs: [] }; return calcB(kg, num(m.reps), num(m.rir), m.clin); }
  function valorMq() { const m = S.mq; if (m.tipo === "tiempo") { const mi = num(m.min), sg = num(m.seg); const t = (Number.isFinite(mi) ? mi : 0) * 60 + (Number.isFinite(sg) ? sg : 0); return t > 0 ? Math.round(t * 10) / 10 : null; } const x = num(m.val); return x > 0 ? x : null; }
  function prevMq() { const el = q("#mq-prev"); if (!el) return;
    if (S.mq.tipo !== "fuerza") { const x = valorMq(); const L = otras(S.mq.cid).filter(o => o._k === key(S.mq.nombre) && o._t === S.mq.tipo && o.id !== S.mq.editId);
      const best = L.reduce((p, o) => !p || mejorQ(o._v, p._v, o._mej) ? o : p, null);
      el.innerHTML = (x === null ? "" : `<span class="mk-note">Marca</span><b class="mc-big num">${esc(valTxt(x, S.mq.tipo))}</b>`) + (best ? `<p class="mk-note">Su mejor marca: <b>${esc(valTxt(best._v, best._t))}</b> · ${esc(fechaL(best.fecha))}${x !== null && mejorQ(x, best._v, S.mq.mejor) ? " · 🏆 ¡la supera!" : ""}</p>` : ""); return; }
    const R = calcMq(); if (!R) { el.innerHTML = ""; return; }
    el.innerHTML = `<span class="mk-note">1RM ${S.mq.met === "real" ? "real" : "estimado"}</span><b class="mc-big num">${f1(R.res)}<small> kg</small></b>${(R.msgs || []).filter(x => x[0] !== "k").map(x => `<p class="mk-warn">${esc(x[1])}</p>`).join("")}`; }
  A["mq-new"] = el => abrirMq({ cid: el.dataset.cid || "", ej: el.dataset.ej || "" });
  A["mq-kp"] = () => { leerMq(); const m = S.mq; abrir({ cid: m.cid, ej: m.nombre, modo: "a" }); };
  A["mq-save"] = async () => {
    leerMq(); const m = S.mq; const c = S.clients && S.clients[m.cid]; if (!c) return;
    if (!m.fecha || m.fecha > hoy()) { toast("La fecha no puede ser futura"); return; }
    const old = m.editId ? S.metrics[m.editId] : null; const oldN = old ? norm(old) : null; let nm;
    if (old && old.testId === "RM" && (MET[oldN._met].g === "vel" || oldN._met === "transf")) nm = { ...old, fecha: m.fecha, hora: horaForm(m), lado: m.lado, nota: m.nota.trim() };
    else if (m.tipo !== "fuerza") {
      const ej = String(m.nombre || "").trim(); if (!ej) { toast("Pon el ejercicio"); return; } const x = valorMq(); if (x === null) { toast(m.tipo === "tiempo" ? "Pon el tiempo" : "Pon el resultado"); return; }
      nm = { id: old ? old.id : "m_" + rid(), clientId: c.id, fecha: m.fecha, hora: horaForm(m), testId: "MARCA", test: ej, ejercicio: ej, tipo: m.tipo, valor: x, unidad: UNI[m.tipo].du, mejor: m.mejor === "menos" ? "menos" : "mas", lado: m.lado, nota: m.nota.trim(),
        por: old ? (old.por || "") : yo(), registrado: old ? (old.registrado || "") : new Date().toISOString() };
      if (old && old.sid) { nm.sid = old.sid; nm.deTest = !!old.deTest; }
    } else {
      const ej = String(m.nombre || "").trim(); if (!ej) { toast("Pon el ejercicio"); return; } const R = calcMq(); if (!R) { toast("Pon la carga (y reps y RIR)"); return; }
      nm = { ...(old && old.testId === "RM" ? old : old ? { sid: old.sid, deTest: old.deTest } : {}), id: old ? old.id : "m_" + rid(), clientId: c.id, fecha: m.fecha, hora: horaForm(m), testId: "RM", test: `RM ${ej}`, ejercicio: ej, metodo: m.met, e1rm: R.res, kg: num(m.kg), valor: num(m.kg), unidad: " kg",
        reps: m.met === "real" ? 1 : num(m.reps), escala: "RIR", esf: m.met === "real" ? 0 : num(m.rir), conf: R.conf, lado: m.lado, clinico: m.met === "rir" && !!m.clin, nota: m.nota.trim(),
        por: old ? (old.por || "") : yo(), registrado: old ? (old.registrado || "") : new Date().toISOString() };
    }
    if (m.sid && !old) { nm.sid = m.sid; nm.deTest = true; }
    if (+m.recordar && nm.testId === "RM") nm.recordar = +m.recordar; else delete nm.recordar;
    Object.keys(nm).forEach(k => nm[k] === undefined && delete nm[k]);
    if (old) { nm.editado = new Date().toISOString(); nm.editadoPor = yo(); if (old.fecha !== nm.fecha || old.recordar !== nm.recordar) delete nm.recordarHecho; }
    closeModal(); const antes = old ? { ...old } : null; const vo = m.volverO; S.mq = null;
    try { await grabar(nm); render(); if (S.mkd) setTimeout(abrirDetalle, 0); if (vo && S.mko) setTimeout(abrirODet, 0); toastMarca(nm, antes); } catch (e) { toast("No se ha podido guardar"); }
  };
  A["mq-del"] = async () => { const m = S.mq; const old = S.metrics[m.editId]; if (!old) return; closeModal(); const vo = m.volverO; S.mq = null;
    try { await borrar(old); render(); if (S.mkd) setTimeout(abrirDetalle, 0); if (vo && S.mko) setTimeout(abrirODet, 0); toastUndo(`Marca borrada: ${marcaTxt(old)}`, async () => { await grabar(old); render(); if (S.mkd && q("#md")) abrirDetalle(); }, 6000); } catch (e) {} };
  A["mq-recalc"] = () => {
    const old = norm(S.metrics[S.mq.editId] || {}); if (!old.id) return; const cid = old.clientId; S.mq = null;
    if (old._met === "transf") { abrir({ cid, edit: st => ({ modo: "c", editId: old.id, fecha: old.fecha, hora: horaDe(old), horaT: true, nota: old.nota || "", clin: !!old.clinico, c: { ...st.c, ref: (old.base || {}).perfil || "sq", rm: (old.base || {}).rm || 100, pct: (old.base || {}).pct || 70, tgt: String(Math.max(0, (TR[(old.base || {}).perfil] || []).findIndex(t => same(t[0], old.ejercicio)))) } }) }); return; }
    abrir({ cid, edit: st => ({ modo: "a", editId: old.id, fecha: old.fecha, hora: horaDe(old), horaT: true, lado: old._lado, nota: old.nota || "", clin: !!old.clinico, recordar: String(old.recordar || 0),
      a: { ...st.a, nombre: old.ejercicio, mvt: num(old.mvt) || 0.25, inc: String(old.inc || "2.5"), mcr: num(old.mcr) || 0.06, pts: (old.pts || []).map(p => p.slice()) } }) });
  };
  A["mk-edit"] = el => { const m = S.metrics[el.dataset.id]; if (!m) return;
    if (m.testId === "MARCA") { const vo = !!q("#mko"); const o = normO(m); const mi = o._t === "tiempo" ? Math.floor(o._v / 60) : ""; closeModal();
      abrirMq({ cid: m.clientId, edit: { volverO: vo, editId: m.id, nombre: m.ejercicio, tipo: o._t, val: o._t === "tiempo" ? "" : o._v, min: o._t === "tiempo" ? (mi || "") : "", seg: o._t === "tiempo" ? Math.round((o._v - mi * 60) * 10) / 10 : "", mejor: o._mej, fecha: m.fecha, hora: horaDe(m), horaT: true, lado: o._lado, nota: m.nota || "" } }); return; }
    const n = norm(m);
    abrirMq({ cid: m.clientId, edit: { editId: m.id, nombre: m.ejercicio, met: n._met === "rir" ? "rir" : "real", fecha: m.fecha, hora: horaDe(m), horaT: true, kg: m.kg ?? "", reps: m.reps ?? 1, rir: n._met === "rir" ? (m.escala === "RPE" && numOf(m.esf) !== null ? 10 - numOf(m.esf) : m.esf ?? "") : 0, lado: n._lado, nota: m.nota || "", recordar: String(m.recordar || 0), clin: !!m.clinico } }); };
  A["mk-del"] = async el => { const m = S.metrics[el.dataset.id]; if (!m) return;
    try { await borrar(m); render(); if (S.mkd && q("#md")) abrirDetalle(); toastUndo(`Marca borrada: ${marcaTxt(m)}`, async () => { await grabar(m); render(); if (S.mkd && q("#md")) abrirDetalle(); }, 6000); } catch (e) {} };

  /* ======================================================================
     6 · CONSULTA: bloque «Marcas» (Evolución y Resumen)
     ====================================================================== */
  S.mf = S.mf || {};
  const PER = [["mes", "Último mes"], ["3m", "3 meses"], ["6m", "6 meses"], ["ano", "Año"], ["todo", "Todo"], ["rango", "Entre dos fechas"]];
  const desdeDe = per => { const d = new Date(hoy() + "T12:00:00"); if (per === "mes") d.setMonth(d.getMonth() - 1); else if (per === "3m") d.setMonth(d.getMonth() - 3); else if (per === "6m") d.setMonth(d.getMonth() - 6); else if (per === "ano") d.setFullYear(d.getFullYear() - 1); else return ""; return d.toISOString().slice(0, 10); };
  function filtro(cid) { return S.mf[cid] || (S.mf[cid] = { q: "", met: "", lado: "", per: "todo", desde: "", hasta: "" }); }
  function filtrar(L, f) {
    const k = key(f.q); let d = "", h = "";
    if (f.per === "rango") { d = f.desde || ""; h = f.hasta || ""; } else d = desdeDe(f.per);
    return L.filter(m => (!k || m._k.includes(k)) && (!f.met || m._met === f.met) && (!f.lado || m._lado === f.lado) && (!d || m.fecha >= d) && (!h || m.fecha <= h));
  }
  function porEjercicio(L) { const g = {}; L.forEach(m => (g[m._k] ||= []).push(m)); return Object.values(g).sort((a, b) => ordenM(b[b.length - 1], a[a.length - 1])); }
  // mini gráfica de la evolución (mismo tipo de método y lado que la última)
  function spark(L) {
    const v = L.slice(-8).map(x => x._e); if (v.length < 2) return "";
    const W = 84, H = 26, mn = Math.min(...v), mx = Math.max(...v), r = mx - mn || 1;
    const pts = v.map((y, i) => [Math.round(i / (v.length - 1) * (W - 6) + 3), Math.round(H - 4 - (y - mn) / r * (H - 8))]);
    const u = pts[pts.length - 1];
    return `<svg class="mk-sp" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${u[0]}" cy="${u[1]}" r="3.2" fill="currentColor"/></svg>`;
  }
  const metaFila = m => `<span class="mk-m1"><i class="mk-dot" style="--mc:${MET[m._met].c}"></i>${esc(MET[m._met].t)}</span> · ${esc(fechaL(m.fecha))}${m._conf === "baja" ? ` · <span class="mk-cb">conf. baja</span>` : ""}`;
  const nReg = a => `<small class="mk-nr">${a.length === 1 ? "Ver el registro" : `Ver los ${a.length} registros`}</small>`;
  function filaEj(a, todas) {
    const last = a[a.length - 1]; const best = a.filter(x => MET[x._met].g === MET[last._met].g && x._lado === last._lado).reduce((p, x) => !p || x._e > p._e ? x : p, null);
    const v = variacion(todas, last); const ins = insignia(todas, last);
    const vt = v ? `<span class="mk-var ${v.d > 0 ? "up" : v.d < 0 ? "down" : ""}">${v.d > 0 ? "▲ +" : v.d < 0 ? "▼ " : "= "}${f1(Math.round(v.d * 10) / 10)} kg${v.d ? ` (${v.pc > 0 ? "+" : ""}${f1(Math.round(v.pc))} %)` : ""}</span>` : "";
    const otro = last._lado !== "bi" ? a.filter(x => x._lado === (last._lado === "izq" ? "der" : "izq") && (x.grupo && x.grupo === last.grupo || x.fecha === last.fecha)).pop() : null;
    if (otro) { const iz = last._lado === "izq" ? last : otro, de = last._lado === "izq" ? otro : last; const A_ = asiDe(iz._e, de._e);
      return `<button type="button" class="mk-row" data-act="mk-det" data-cid="${esc(last.clientId)}" data-k="${esc(last._k)}">
      <span class="mk-rn"><b>${esc(last.ejercicio)} <small>· izq. / der.</small></b><small>${metaFila(last)}</small>${nReg(a)}</span>
      <span class="mk-rv"><b class="num">${esc(f1(Math.round(iz._e * 10) / 10))} / ${esc(f1(Math.round(de._e * 10) / 10))}<small> kg</small></b><span class="mk-var" style="color:var(--mk-${A_.col})">Asimetría ${f1(A_.asi)} %</span></span></button>`; }
    return `<button type="button" class="mk-row" data-act="mk-det" data-cid="${esc(last.clientId)}" data-k="${esc(last._k)}">
      <span class="mk-rn"><b>${esc(last.ejercicio)}${last._lado !== "bi" ? ` <small>· ${LADO[last._lado]}</small>` : ""}</b><small>${metaFila(last)}</small>${nReg(a)}
        ${best && best.id !== last.id ? `<small class="mk-best">🏆 Mejor: ${esc(kgTxt(best._e))} · ${esc(fechaL(best.fecha))}</small>` : ""}</span>
      <span class="mk-rv"><b class="num">${esc(f1(Math.round(last._e * 10) / 10))}<small> kg</small></b>${spark(a.filter(x => MET[x._met].g === MET[last._met].g && x._lado === last._lado))}${ins === "rec" ? `<span class="mk-rec">🏆 Récord</span>` : ins === "mej" ? `<span class="mk-mej">📈 Mejora</span>` : ""}${vt}</span></button>`;
  }
  function retests(cid) {
    const L = marcas(cid); const out = [];
    L.filter(m => m.recordar && !m.recordarHecho).forEach(m => {
      const due = new Date(m.fecha + "T12:00:00"); due.setDate(due.getDate() + m.recordar * 7); const f = due.toISOString().slice(0, 10);
      const despues = L.some(x => x.id !== m.id && x._k === m._k && x.fecha > m.fecha); if (despues) return;
      out.push({ m, f, dias: Math.round((due - new Date(hoy() + "T12:00:00")) / 864e5) });
    });
    return out.sort((a, b) => a.f.localeCompare(b.f));
  }
  const CALC_I = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15v3M8 18h.01M12 18h.01"/></svg>`;
  // botón grande «Calcular 1RM» + «+ Marca» y, debajo, «Medir otra vez» con los últimos ejercicios (abre la calculadora ya preparada)
  function lanzador(c, todas) {
    const vistos = []; for (let i = todas.length - 1; i >= 0 && vistos.length < 4; i--) { const m = todas[i]; if (MET[m._met].g === "transf" || vistos.some(x => x._k === m._k)) continue; vistos.push(m); }
    const rep = vistos.length ? `<div class="mk-rep"><span>Medir otra vez</span>${vistos.map(m => `<button type="button" class="mk-rb" data-act="mk-calc-ej" data-cid="${esc(c.id)}" data-ej="${esc(m.ejercicio)}" data-g="${MET[m._met].g}" title="Abrir la calculadora con ${esc(m.ejercicio)} (${esc(MET[m._met].t)})">${esc(m.ejercicio)}<small>${MET[m._met].g === "vel" ? "K-Power" : "RIR"}</small></button>`).join("")}</div>` : "";
    return `<div class="mk-go"><button type="button" class="mk-calc" data-act="mc-open-c" data-cid="${esc(c.id)}"><span class="mk-ci">${CALC_I}</span><span class="mk-ct"><b>Calcular 1RM</b><small>K-Power, RIR, otros patrones o asimetría</small></span></button>
      <button type="button" class="mk-calc" data-act="prm-open" data-cid="${esc(c.id)}"><span class="mk-ci" aria-hidden="true"><b>%</b></span><span class="mk-ct"><b>% de RM</b><small>Kilos para cada % a partir de sus marcas</small></span></button>
      <button type="button" class="mk-neu" data-act="mq-new" data-cid="${esc(c.id)}">+ Marca</button></div>${rep}`;
  }
  // cara del bloque en el Resumen mientras está plegado: sus últimas marcas y los tres botones
  function cara(c) {
    const T = marcas(c.id); const G = porEjercicio(T); const O = otras(c.id);
    const filas = G.slice(0, 3).map(a => { const m = a[a.length - 1]; return `<button type="button" class="mk-cf" data-act="mk-det" data-cid="${esc(c.id)}" data-k="${esc(m._k)}"><span>${esc(m.ejercicio)}${m._lado !== "bi" ? ` <small>${LADO[m._lado]}</small>` : ""}</span><b>${esc(kgTxt(m._e))}</b></button>`; }).join("");
    return `<div class="mk mk-cara">${filas ? `<div class="mk-cfs">${filas}</div>` : `<p class="mk-vacio">${O.length ? "Sin 1RM. Sus marcas de tiempo, distancia o salto están dentro." : "Sin marcas todavía."}</p>`}${lanzador(c, [])}</div>`;
  }

  /* ======================================================================
     CALCULADORA DE % DE RM: kilos para cada % a partir de una marca guardada (o de un 1RM escrito a mano).
     Estado S.prm (no se guarda). Desde Diseñar pone los kilos en la carga del ejercicio.
     ====================================================================== */
  const INCS = [["0.5", "0,5 kg"], ["1", "1 kg"], ["2", "2 kg"], ["2.5", "2,5 kg"], ["5", "5 kg"]];
  const gruposRM = cid => { const g = {}; marcas(cid).forEach(m => (g[m._k + "|" + m._lado] ||= []).push(m)); return Object.entries(g).sort((a, b) => ordenM(b[1][b[1].length - 1], a[1][a[1].length - 1])); };
  // el récord solo se compara con marcas del mismo tipo que la última
  const mejorDe = a => { const u = a[a.length - 1]; return a.filter(x => MET[x._met].g === MET[u._met].g).reduce((p, x) => !p || x._e > p._e ? x : p, null); };
  function basePrm() {
    const P = S.prm; if (P.k === "mano") { const v = num(P.man); return v > 0 ? { rm: v, m: null } : null; }
    const a = (gruposRM(P.cid).find(x => x[0] === P.k) || [])[1]; if (!a) return null; const m = P.base === "mejor" ? mejorDe(a) : a[a.length - 1]; return { rm: m._e, m };
  }
  const redondea = (kg, inc) => Math.round(Math.round(kg / inc) * inc * 100) / 100;
  const repsEpley = p => { const r = Math.max(1, Math.floor(30 * (100 / p - 1) + 1e-9)); return r > 15 ? "más de 15" : String(r); }; // la fórmula que ya usa la app; con más de 15 repeticiones no es fiable
  function prmRes() {
    const P = S.prm, B = basePrm(), inc = num(P.inc); if (!B) return `<p class="prm-no">${P.k === "mano" ? "Escribe el 1RM para ver los kilos." : "Elige una marca."}</p>`;
    const ex = B.rm * P.pct / 100, kg = redondea(ex, inc), r = repsEpley(P.pct);
    return `<div class="prm-big"><b>${f1(kg)}<small> kg</small></b><span>${P.pct} % de ${f1(Math.round(B.rm * 10) / 10)} kg${Math.abs(kg - ex) >= 0.05 ? ` · exacto ${f1(Math.round(ex * 10) / 10)}` : ""}<br>${r === "1" ? "1 repetición máxima" : r === "más de 15" ? "Más de 15 repeticiones al fallo" : `Unas ${r} repeticiones al fallo`}</span></div>`;
  }
  function prmTabla() {
    const P = S.prm, B = basePrm(), inc = num(P.inc); if (!B) return "";
    return `<div class="prm-t" role="group" aria-label="Kilos para cada porcentaje"><div class="prm-th" aria-hidden="true"><span>%</span><span>Kilos</span><span>Reps al fallo</span></div>${[100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50].map(p => `<button type="button" data-act="prm-pct" data-v="${p}" aria-pressed="${P.pct === p}"><span>${p} %</span><b>${f1(redondea(B.rm * p / 100, inc))}<small> kg</small></b><span>${repsEpley(p)}</span></button>`).join("")}</div>`;
  }
  function prmInv() { const B = basePrm(), v = num(S.prm.kg); return B && v > 0 ? `Es el <b>${f1(Math.round(v / B.rm * 1000) / 10)} %</b> de su 1RM.` : ""; }
  function prmAviso() {
    const P = S.prm, B = basePrm(), L = []; if (P.falta) L.push(`«${esc(P.falta)}» no tiene marca. Elige otra o escribe el 1RM a mano.`);
    if (B && B.m) { const sem = Math.floor((new Date(hoy() + "T12:00:00") - new Date(B.m.fecha + "T12:00:00")) / 6048e5); if (sem >= 8) L.push(`Marca de hace ${sem} semanas: puede haber cambiado.`); if (B.m._conf === "baja") L.push("Es una estimación con confianza baja."); }
    return L.map(t => `<p class="prm-av">${t}</p>`).join("");
  }
  const sesPrm = () => (S.view === "sesion" && S.draft && S.draft.scope === "session" ? S.draft.data : null);
  const itPrm = () => { const P = S.prm, s = sesPrm(); return P && P.bi != null && s && S.mode === "disenar" ? ((s.bloques[P.bi] || {}).items || [])[P.ii] : null; };
  const prmBtn = () => { const P = S.prm, B = basePrm(); return B && itPrm() ? `Poner ${f1(redondea(B.rm * P.pct / 100, num(P.inc)))} kg` : ""; };
  function abrirPrm(o) {
    const G = gruposRM(o.cid); const kk = key(o.ej || ""); const g = kk ? G.find(x => x[1][0]._k === kk) : G[0];
    S.prm = { cid: o.cid, k: g ? g[0] : G.length && kk ? G[0][0] : "mano", falta: kk && !g ? o.ej : "", base: "ult", man: "", pct: 75, inc: "2.5", kg: "", bi: o.b, ii: o.i };
    if (kk && !g) S.prm.k = "mano"; pintaPrm();
  }
  function pintaPrm() {
    const P = S.prm; if (!P) return; const c = S.clients[P.cid]; const G = gruposRM(P.cid); const a = (G.find(x => x[0] === P.k) || [])[1]; const u = a && a[a.length - 1], mj = a && mejorDe(a);
    const en = itPrm(); const md0 = q("#modal .modal"), y = q("#prm") && md0 ? md0.scrollTop : 0;
    modal(`<div id="prm" class="mc prm"><div class="mc-top"><div><h2>Calculadora de % de RM</h2><p class="mc-sub">${esc(c ? c.nombre : "")}${en ? ` · para ${esc(ejName(en) || "el ejercicio")}` : ""}</p></div></div>
      <div class="mc-grid"><div class="prm-a">
        <label class="mk-l" for="prm-k">Marca</label>
        <select id="prm-k">${G.map(([k, L]) => { const m = L[L.length - 1]; return `<option value="${esc(k)}" ${P.k === k ? "selected" : ""}>${esc(m.ejercicio)}${m._lado !== "bi" ? ` (${LADO[m._lado]})` : ""}: ${esc(kgTxt(m._e))}</option>`; }).join("")}<option value="mano" ${P.k === "mano" ? "selected" : ""}>Escribir el 1RM a mano</option></select>
        ${P.k === "mano" ? `<label class="mk-l" for="prm-man">1RM en kilos</label><input type="text" id="prm-man" inputmode="decimal" value="${esc(P.man)}" placeholder="p. ej. 100" autocomplete="off">` : ""}
        ${u && mj && mj.id !== u.id ? `<div class="prm-seg" role="group" aria-label="Qué marca usar"><button type="button" data-act="prm-base" data-v="ult" aria-pressed="${P.base !== "mejor"}">Última: ${esc(kgTxt(u._e))}<small>${esc(fechaL(u.fecha))}</small></button><button type="button" data-act="prm-base" data-v="mejor" aria-pressed="${P.base === "mejor"}">Mejor: ${esc(kgTxt(mj._e))}<small>${esc(fechaL(mj.fecha))}</small></button></div>` : u ? `<p class="prm-f">${esc(MET[u._met].t)} · ${esc(fechaL(u.fecha))}</p>` : ""}
        <div id="prm-av">${prmAviso()}</div>
        <label class="mk-l" for="prm-r">Porcentaje</label>
        <div class="prm-sl"><button type="button" class="btn" data-act="prm-paso" data-v="-1" aria-label="Bajar 1 %">−</button><input type="range" id="prm-r" min="30" max="100" step="1" value="${P.pct}" aria-valuetext="${P.pct} %"><button type="button" class="btn" data-act="prm-paso" data-v="1" aria-label="Subir 1 %">+</button></div>
        <div id="prm-res" role="status">${prmRes()}</div>
        <div class="mk-row2"><div><label class="mk-l" for="prm-inc">Redondear a</label><select id="prm-inc">${INCS.map(([v, t]) => `<option value="${v}" ${P.inc === v ? "selected" : ""}>${t}</option>`).join("")}</select></div>
        <div><label class="mk-l" for="prm-kg">¿Qué % son estos kilos?</label><input type="text" id="prm-kg" inputmode="decimal" value="${esc(P.kg)}" placeholder="p. ej. 80" autocomplete="off"></div></div>
        <p id="prm-inv" class="prm-f" role="status">${prmInv()}</p>
      </div><div><div id="prm-tb">${prmTabla()}</div><p class="mk-note">Reps al fallo: estimación con la fórmula de Epley. Cambia según el ejercicio y la persona.</p></div></div>
      <div class="row mc-acts"><button type="button" class="btn" data-act="modal-close">Cerrar</button>${en ? `<button type="button" class="btn primary" id="prm-go" data-act="prm-usar"${prmBtn() ? "" : " disabled"}>${prmBtn() || "Poner en la carga"}</button>` : ""}</div></div>`);
    prepModal(); const md = q("#modal .modal"); if (md) md.scrollTop = y;
  }
  // al mover el % o escribir, cambian solo los resultados: no se pierde el foco ni el arrastre
  function refPrm(sinRango) {
    const P = S.prm; if (!P || !q("#prm")) return; const pon = (id, h) => { const e = q(id); if (e) e.innerHTML = h; };
    pon("#prm-res", prmRes()); pon("#prm-inv", prmInv()); pon("#prm-av", prmAviso());
    const T = q("#prm-tb"); const act = document.activeElement && T && T.contains(document.activeElement) ? document.activeElement.dataset.v : ""; pon("#prm-tb", prmTabla()); if (act) { const b = T.querySelector(`[data-v="${act}"]`); if (b) b.focus({ preventScroll: true }); }
    const r = q("#prm-r"); if (r) { if (!sinRango) r.value = P.pct; r.setAttribute("aria-valuetext", P.pct + " %"); }
    const g = q("#prm-go"); if (g) { const t = prmBtn(); g.disabled = !t; g.textContent = t || "Poner en la carga"; }
  }
  A["prm-open"] = el => { const d = el.dataset; const s = sesPrm(); const b = d.b != null ? +d.b : undefined, i = d.i != null ? +d.i : undefined; const it = b != null && s ? ((s.bloques[b] || {}).items || [])[i] : null;
    const cid = d.cid || (s && s.clientId); if (cid) abrirPrm({ cid, ej: d.ej || (it ? ejName(it) : ""), b, i }); };
  A["prm-pct"] = el => { S.prm.pct = +el.dataset.v; refPrm(); };
  A["prm-paso"] = el => { S.prm.pct = Math.max(30, Math.min(100, S.prm.pct + +el.dataset.v)); refPrm(); };
  A["prm-base"] = el => { const v = el.dataset.v; S.prm.base = v; pintaPrm(); const b = q(`#prm [data-act="prm-base"][data-v="${v}"]`); if (b) b.focus({ preventScroll: true }); };
  A["prm-usar"] = () => { const it = itPrm(), B = basePrm(); if (!it || !B) return; const kg = redondea(B.rm * S.prm.pct / 100, num(S.prm.inc)); const antes = it.carga; const pct = S.prm.pct;
    it.carga = `${f1(kg)} kg`; S.prm = null; queueSave(); closeModal(); render(); toastUndo(`Carga: ${f1(kg)} kg (${pct} % de RM)`, () => { it.carga = antes; queueSave(); render(); }); };
  document.addEventListener("input", ev => { const t = ev.target; if (!S.prm || !t || !t.id) return;
    if (t.id === "prm-r") { S.prm.pct = +t.value; refPrm(true); } else if (t.id === "prm-man") { S.prm.man = t.value; refPrm(); } else if (t.id === "prm-kg") { S.prm.kg = t.value; refPrm(); } });
  document.addEventListener("change", ev => { const t = ev.target; if (!S.prm || !t) return;
    if (t.id === "prm-k") { S.prm.k = t.value; S.prm.falta = ""; S.prm.base = "ult"; pintaPrm(); const e = q(S.prm.k === "mano" ? "#prm-man" : "#prm-k"); if (e) e.focus({ preventScroll: true }); } else if (t.id === "prm-inc") { S.prm.inc = t.value; refPrm(); } });

  A["mk-calc-ej"] = el => { const d = el.dataset; abrir({ cid: d.cid, ej: d.ej, modo: d.g === "vel" ? "a" : "b" }); };
  function marcasBlock(c, donde) {
    const todas = marcas(c.id); const f = filtro(c.id); const full = donde === "evo";
    const L = full ? filtrar(todas, f) : todas; const G = porEjercicio(L);
    const rt = retests(c.id); const rtH = rt.length ? `<div class="mk-rt">${rt.slice(0, 3).map(r => `<p class="${r.dias <= 0 ? "due" : ""}">${ic("calendar", 15)} Re-test de <b>${esc(r.m.ejercicio)}</b> ${r.dias <= 0 ? `pendiente desde el ${esc(fmt(r.f))}` : `el ${esc(fmt(r.f))} (en ${r.dias} día${r.dias === 1 ? "" : "s"})`} <button type="button" class="linkbtn" data-act="mk-rt-ok" data-id="${esc(r.m.id)}">Quitar aviso</button></p>`).join("")}</div>` : "";
    const fil = full && todas.length ? `<div class="mk-fil" id="mf" data-cid="${esc(c.id)}">
      <input type="search" id="mf-q" placeholder="Buscar ejercicio" value="${esc(f.q)}" aria-label="Buscar ejercicio" autocomplete="off">
      <select id="mf-met" aria-label="Método"><option value="">Todos los métodos</option>${Object.entries(MET).map(([k, v]) => `<option value="${k}" ${f.met === k ? "selected" : ""}>${v.t}</option>`).join("")}</select>
      <select id="mf-lado" aria-label="Lado"><option value="">Todos los lados</option>${Object.entries({ bi: "Bilateral", izq: "Izquierdo", der: "Derecho" }).map(([k, v]) => `<option value="${k}" ${f.lado === k ? "selected" : ""}>${v}</option>`).join("")}</select>
      <select id="mf-per" aria-label="Periodo">${PER.map(([k, v]) => `<option value="${k}" ${f.per === k ? "selected" : ""}>${v}</option>`).join("")}</select>
      ${f.per === "rango" ? `<span class="mk-rango"><input type="date" id="mf-d" value="${esc(f.desde)}" max="${hoy()}" aria-label="Desde"><input type="date" id="mf-h" value="${esc(f.hasta)}" max="${hoy()}" aria-label="Hasta"></span>` : ""}</div>` : "";
    const lim = full ? G : G.slice(0, 4);
    const OT = otrasHtml(c, full, f);
    const lista = lim.length ? `<div class="mk-list">${lim.map(a => filaEj(a, todas)).join("")}</div>`
      : OT ? "" : `<p class="mk-vacio">${todas.length ? "Ninguna marca con estos filtros." : "Sin marcas todavía."}</p>`;
    const mas = !full && G.length > 4 ? `<button type="button" class="linkbtn mk-mas" data-act="fx-tab" data-v="evo">Ver las ${G.length} en Evolución</button>` : "";
    const head = full ? `<div class="row mk-h"><h3>Marcas</h3><span class="mk-n">${todas.length ? `${todas.length} marca${todas.length === 1 ? "" : "s"}` : ""}</span></div>` : "";
    return `<div class="rmsec mk" data-mk="${donde}">${head}${lanzador(c, todas)}${rtH}${fil}<div id="mf-body">${lista}${OT}</div>${mas}${todas.length ? `<button type="button" class="btn mk-todos" data-act="mk-todos" data-cid="${esc(c.id)}">${ic("calendar", 17)} Todos los registros (${todas.length})</button>` : ""}</div>`;
  }
  // tiempo, distancia, salto y reps: una fila por ejercicio y tipo; al tocar, sus registros
  function otrasHtml(c, full, f) {
    let L = otras(c.id); if (full && f) { const k = key(f.q); const d = f.per === "rango" ? f.desde || "" : desdeDe(f.per), h = f.per === "rango" ? f.hasta || "" : ""; L = L.filter(m => (!k || m._k.includes(k)) && (!f.lado || m._lado === f.lado) && (!d || m.fecha >= d) && (!h || m.fecha <= h)); }
    if (!L.length) return ""; const g = {}; L.forEach(m => (g[m._k + "|" + m._t + "|" + m._lado] ||= []).push(m));
    let G = Object.values(g).sort((a, b) => ordenM(b[b.length - 1], a[a.length - 1])); const n = G.length; if (!full) G = G.slice(0, 3);
    const fila = a => { const last = a[a.length - 1]; const best = a.reduce((p, x) => !p || mejorQ(x._v, p._v, x._mej) ? x : p, null); const ins = insigniaO(L, last);
      const sp = spark(a.map(x => ({ _e: x._mej === "menos" ? -x._v : x._v })));
      return `<button type="button" class="mk-row" data-act="mk-odet" data-cid="${esc(c.id)}" data-g="${esc(last._k + "|" + last._t + "|" + last._lado)}">
        <span class="mk-rn"><b>${esc(last.ejercicio)}${last._lado !== "bi" ? ` <small>· ${LADO[last._lado]}</small>` : ""}</b><small><span class="mk-m1"><i class="mk-dot" style="--mc:#0F6E56"></i>${esc(UNI[last._t].t)}${last._mej === "menos" ? " · mejor cuanto menos" : ""}</span> · ${esc(fechaL(last.fecha))}</small>${nReg(a)}
          ${best && best.id !== last.id ? `<small class="mk-best">🏆 Mejor: ${esc(valTxt(best._v, best._t))} · ${esc(fechaL(best.fecha))}</small>` : ""}</span>
        <span class="mk-rv"><b class="num">${esc(valTxt(last._v, last._t))}</b>${sp}${ins === "rec" && a.length > 1 ? `<span class="mk-rec">🏆 Récord</span>` : ins === "mej" ? `<span class="mk-mej">📈 Mejora</span>` : ""}</span></button>`; };
    return `<div class="mk-ot"><h4 class="mk-oth">Tiempo, distancia, salto y reps</h4><div class="mk-list">${G.map(fila).join("")}</div>${!full && n > 3 ? `<button type="button" class="linkbtn mk-mas" data-act="fx-tab" data-v="evo">Ver las ${n} en Evolución</button>` : ""}</div>`;
  }
  A["mk-odet"] = el => { S.mko = { cid: el.dataset.cid, g: el.dataset.g }; abrirODet(); };
  function abrirODet() {
    const st = S.mko; if (!st) return; const L = otras(st.cid).filter(m => m._k + "|" + m._t + "|" + m._lado === st.g); if (!L.length) { closeModal(); S.mko = null; return; }
    const last = L[L.length - 1]; const c = S.clients && S.clients[st.cid];
    modal(`<div id="mko" class="mc mq"><div class="mc-top"><div><h2>${esc(last.ejercicio)}</h2><p class="mc-sub">${esc(c ? c.nombre : "")} · ${esc(UNI[last._t].t)}${last._lado !== "bi" ? ` · ${LADO[last._lado]}` : ""} · mejor cuanto ${last._mej === "menos" ? "menos" : "más"}</p></div></div>
      <div class="mk-list">${L.slice().reverse().map(m => { const ins = insigniaO(L, m); return `<button type="button" class="mk-row" data-act="mk-edit" data-id="${esc(m.id)}"><span class="mk-rn"><b>${esc(fechaL(m.fecha))}${horaDe(m) ? ` · ${esc(horaDe(m))}` : ""}</b><small>${m.deTest ? "Test en sesión" : "Apuntada a mano"}${m.por ? ` · ${esc(m.por)}` : ""}${m.nota && !(m.deTest && /^test en sesi/i.test(m.nota)) ? ` · ${esc(m.nota)}` : ""}</small><small class="mk-nr">Editar</small></span><span class="mk-rv"><b class="num">${esc(valTxt(m._v, m._t))}</b>${ins === "rec" && L.length > 1 ? `<span class="mk-rec">🏆 Récord</span>` : ins === "mej" ? `<span class="mk-mej">📈 Mejora</span>` : ""}</span></button>`; }).join("")}</div>
      <div class="row mc-acts"><button type="button" class="btn" data-act="modal-close">Cerrar</button><button type="button" class="btn primary" data-act="mk-onew">+ Nueva marca</button></div></div>`);
    prepModal();
  }
  A["mk-onew"] = () => { const st = S.mko; if (!st) return; const L = otras(st.cid).filter(m => m._k + "|" + m._t + "|" + m._lado === st.g); const u = L[L.length - 1]; S.mko = null; closeModal();
    if (u) abrirMq({ cid: st.cid, ej: u.ejercicio, pre: { tipo: u._t, mejor: u._mej, lado: u._lado } }); };
  function filtrosLeer(t, cambio) {
    const box = q("#mf"); if (!box) return; const cid = box.dataset.cid; const f = filtro(cid); const v = id => { const el = q("#" + id); return el ? el.value : ""; };
    f.q = v("mf-q"); f.met = v("mf-met"); f.lado = v("mf-lado"); const per = v("mf-per"); const cambiaPer = per !== f.per; f.per = per; f.desde = v("mf-d"); f.hasta = v("mf-h");
    if (cambiaPer && cambio) { render(); return; }
    const c = S.clients[cid]; const body = q("#mf-body"); if (!c || !body) return;
    const tmp = document.createElement("div"); tmp.innerHTML = marcasBlock(c, "evo"); const nb = tmp.querySelector("#mf-body"); if (nb) body.innerHTML = nb.innerHTML;
  }
  A["mk-rt-ok"] = async el => { const m = S.metrics[el.dataset.id]; if (!m) return; const antes = { ...m }; const nm = { ...m, recordarHecho: new Date().toISOString() };
    try { await grabar(nm); render(); toastUndo("Aviso de re-test quitado", async () => { await grabar(antes); render(); }); } catch (e) {} };

  /* Evolución: sustituye la lista «RMs» de siempre */
  if (typeof rmHtml === "function") rmHtml = function (c) { try { return marcasBlock(c, "evo"); } catch (e) { console.error(e); return ""; } };

  /* Resumen: bloque arrastrable «Marcas» */
  if (typeof FCARDS !== "undefined") {
    FCARDS.marcas = { t: "Marcas", c: "#4341EC" };
    if (typeof ICO !== "undefined") ICO.marcas = '<path d="M6 4v16M18 4v16M3 8v8M21 8v8M6 12h12"/>';
    if (typeof LAYOUT_DEF !== "undefined" && ![...LAYOUT_DEF.izq, ...LAYOUT_DEF.der].includes("marcas")) { const i = LAYOUT_DEF.der.indexOf("criterios"); LAYOUT_DEF.der.splice(i >= 0 ? i + 1 : LAYOUT_DEF.der.length, 0, "marcas"); }
  }
  if (typeof viewCliente === "function" && typeof fcard === "function") viewCliente = (function (prev) {
    return function () {
      const h = prev(); const c = S.draft && S.draft.scope === "client" && S.draft.data; if (!c || c.tipo === "canjeo" || h.indexOf('data-card="marcas"') >= 0) return h;
      let card; try {
        const L = marcas(c.id); const u = L[L.length - 1];
        const nEj = new Set(L.map(m => m._k)).size;
        const meta = u ? `${nEj} ejercicio${nEj === 1 ? "" : "s"} · última ${esc(fechaL(u.fecha))}` : "Sin marcas";
        card = fcard("marcas", meta, "", marcasBlock(c, "res"));
        // botón «1RM» en la cabecera: abre la calculadora sin desplegar el bloque
        card = card.replace(/(<h2>Marcas<\/h2>[\s\S]*?<span class="spacer"><\/span>)/, `$1<button type="button" class="mk-fhc" data-act="mc-open-c" data-cid="${esc(c.id)}" aria-label="Abrir la calculadora de RM" title="Calculadora de RM">${CALC_I}<span>1RM</span></button>`);
      } catch (e) { console.error(e); return h; }
      const tpl = document.createElement("template"); tpl.innerHTML = h; const g = tpl.content.querySelector(".fgrid"); if (!g) return h + card;
      const l = layout(); const enIzq = l.izq.includes("marcas"); const col = g.querySelectorAll(".fcol")[enIzq ? 0 : 1] || g.querySelector(".fcol");
      const orden = enIzq ? l.izq : l.der; const i = orden.indexOf("marcas");
      let ref = null; for (const k of orden.slice(i + 1)) { ref = col.querySelector(`:scope > [data-card="${k}"]`); if (ref) break; }
      const tmp = document.createElement("template"); tmp.innerHTML = card; const node = tmp.content.firstElementChild;
      if (ref) ref.before(node); else col.appendChild(node);
      return tpl.innerHTML;
    };
  })(viewCliente);

  /* ======================================================================
     7 · DETALLE DE UN EJERCICIO e HISTÓRICO (gráfica en el tiempo y tabla)
     ====================================================================== */
  A["mk-det"] = el => { S.mkd = { cid: el.dataset.cid, k: el.dataset.k }; abrirDetalle(); };
  function abrirDetalle() {
    const D = S.mkd; if (!D) return; if (D.todos) return abrirTodos(); const c = S.clients[D.cid]; const todas = marcas(D.cid); const a = todas.filter(m => m._k === D.k);
    if (!a.length) { closeModal(); S.mkd = null; return; }
    const last = a[a.length - 1]; const nombre = last.ejercicio;
    const vel = a.filter(m => MET[m._met].g === "vel" && (m.pts || []).length >= 2 && m._lado === "bi"); const pv = vel[vel.length - 1] || a.filter(m => MET[m._met].g === "vel" && (m.pts || []).length >= 2).pop();
    const izq = a.filter(m => m._lado === "izq").pop(), der = a.filter(m => m._lado === "der").pop();
    let asiH = "";
    if (izq && der) { const A_ = asiDe(izq._e, der._e); asiH = `<section class="md-sec"><h3>Asimetría</h3><div class="mc-res"><div class="mc-big num" style="color:var(--mk-${A_.col})">${f1(A_.asi)}<small> %</small></div><div class="mc-kv"><div>Izquierdo<b class="num">${esc(kgTxt(izq._e))}</b></div><div>Derecho<b class="num">${esc(kgTxt(der._e))}</b></div><div>Fechas<b>${esc(fmt(izq.fecha))} / ${esc(fmt(der.fecha))}</b></div></div></div>
      ${[['Izquierdo', izq._e], ['Derecho', der._e]].map(s => `<div class="mk-note" style="margin-top:8px">${s[0]} · ${f1(s[1])} kg</div><div class="mk-meter"><i style="width:${(s[1] / Math.max(izq._e, der._e) * 100).toFixed(1)}%"></i></div>`).join("")}
      <ul class="mc-msgs"><li class="${A_.col === "ok" ? "k" : A_.col === "warn" ? "w" : "e"}">${esc(A_.txt)}</li>${(izq.asim && izq.grupo && der.grupo === izq.grupo) ? `<li>Asimetría en velocidad (mismo test): ${f1(izq.asim.vasi)} %</li>` : ""}</ul></section>`; }
    let pfH = "";
    if (pv) {
      const pf = perfilDe(pv.ejercicio); const R = calcA(pv.pts, num(pv.mvt), num(pv.inc) || 2.5, num(pv.mcr) || 0.06, pf ? { id: pf.tipo === "ex" ? pf.id : "", conf: pf.conf, sinMvt: pf.sinMvt } : { id: "ot", conf: "baja", sinMvt: true }, !!pv.clinico);
      if (!R.err) {
        D.R = R; const aviso = pf && pf.tipo === "propio" && Math.abs(pf.mvt - num(pv.mvt)) > 1e-6 ? `<p class="mk-warn">Calculada con MVT ${f2(num(pv.mvt))}; la de ahora es ${f2(pf.mvt)}. La marca se mantiene como se guardó.</p>` : "";
        pfH = `<section class="md-sec"><h3>Perfil carga-velocidad · ${esc(fechaL(pv.fecha))}${pv._lado !== "bi" ? ` · ${LADO[pv._lado]}` : ""}</h3>${aviso}<div class="mc-fig" id="md-prof"></div>
        <h3 class="mc-h">Tabla de prescripción</h3><p class="mk-note">${esc(NOTA_TABLA)}</p><div class="mk-scroll"><table class="mc-t"><thead><tr><th>%1RM</th><th>Carga (kg)</th><th>MV objetivo</th><th>Ventana (m/s)</th></tr></thead><tbody>${R.rows.map(r => `<tr class="${r.p === 70 ? "hi" : ""}"><td>${r.p} %</td><td>${f1(r.L)}</td><td>${f2(r.v)}</td><td>${f2(r.lo)} – ${f2(r.hi)}</td></tr>`).join("")}</tbody></table></div></section>`;
      } else D.R = null;
    } else D.R = null;
    const metsPres = [...new Set(a.map(m => m._met))];
    modal(`<div id="md" class="mc md"><div class="mc-top"><div><h2>${esc(nombre)}</h2><p class="mc-sub">${esc(c ? c.nombre : "")} · ${a.length} registro${a.length === 1 ? "" : "s"}</p></div></div>
      <div class="mc-res"><div><div class="mk-note" style="margin:0 0 4px">Última marca${izq && der && last._lado !== "bi" ? " · izq. / der." : ""}</div><div class="mc-big num">${izq && der && last._lado !== "bi" ? `${esc(f1(Math.round(izq._e * 10) / 10))} / ${esc(f1(Math.round(der._e * 10) / 10))}` : esc(f1(Math.round(last._e * 10) / 10))}<small> kg</small></div></div><div class="mc-kv"><div>Método<b>${esc(MET[last._met].t)}</b></div><div>Fecha<b>${esc(fechaL(last.fecha))}${horaDe(last) ? ` · ${horaDe(last)}` : ""}</b></div><div>Confianza<b>${last._conf}</b></div>${last.r2 != null ? `<div>R²<b class="num">${f2(last.r2)}</b></div>` : ""}</div></div>
      <section class="md-sec"><h3>Evolución del 1RM</h3><div class="md-hist" id="md-hist"></div>
        <p class="md-ley">${metsPres.map(k => `<span><i class="mk-dot" style="--mc:${MET[k].c}"></i>${MET[k].t}</span>`).join("")}<span><i class="mk-dot hueco"></i>hueco = confianza baja</span>${["bi", "izq", "der"].some(ld => new Set(a.filter(m => m._lado === ld).map(m => m.fecha)).size > 1) ? `<span><i class="mk-tl"></i>tendencia</span>` : ""}</p></section>
      <section class="md-sec"><h3>Registros por fecha</h3><p class="mk-note" style="margin:0 0 8px">Toca un registro, o su punto en la gráfica, para ver todos sus datos.</p>${listaReg(a, todas, false)}</section>
      ${pfH}${asiH}
      <div class="row mc-acts"><button type="button" class="btn" data-act="modal-close">Cerrar</button><button type="button" class="btn" data-act="mk-det-copy">Copiar resumen</button><button type="button" class="btn" data-act="mc-open-c" data-cid="${esc(D.cid)}" data-ej="${esc(nombre)}">Calculadora</button><button type="button" class="btn primary" data-act="mq-new" data-cid="${esc(D.cid)}" data-ej="${esc(nombre)}">+ Marca</button></div></div>`);
    prepModal(); dibujarDetalle(); if (D.abre) { const id = D.abre; D.abre = ""; abrirReg(id); }
  }

  /* --- registros uno a uno: agrupados por día, con su hora y todos sus datos --- */
  const diaL = iso => { const t = iso ? new Date(iso + "T12:00:00").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Sin fecha"; return t.charAt(0).toUpperCase() + t.slice(1); };
  const cuando = iso => { const l = local(iso); return l ? `${fechaL(l.f)} · ${l.h}` : ""; };
  function datosReg(m, todas) {
    const D = []; const add = (k, v) => { if (v !== "" && v !== null && v !== undefined) D.push([k, v]); };
    const nk = (v, u) => numOf(v) === null ? "" : `${f1(numOf(v))}${u || ""}`;
    add("Fecha del test", fechaL(m.fecha)); add("Hora", horaDe(m) || "Sin hora"); add("Lado", { bi: "Bilateral", izq: "Izquierdo", der: "Derecho" }[m._lado]);
    add("Método", MET[m._met].t); add("Confianza", m._conf);
    if (m._met === "rir") { add("Carga", nk(m.kg, " kg")); add("Repeticiones", m.reps); if (numOf(m.esf) !== null) add(m.escala || "RIR", nk(m.esf)); }
    if (m._met === "real") add("Carga levantada", nk(m.kg, " kg"));
    if (MET[m._met].g === "vel") { if (numOf(m.rmBruto) !== null) add("1RM sin redondear", `${f2(numOf(m.rmBruto))} kg`); add("MVT", `${f2(num(m.mvt))} m/s`); if (m.r2 != null) add("R²", f2(m.r2)); if (m.mcr) add("MCR", `${f2(num(m.mcr))} m/s`); if (m.inc) add("Incremento", nk(m.inc, " kg")); }
    if (m._met === "transf") { if (numOf(m.e1rmMax) !== null) add("1RM máximo", nk(m.e1rmMax, " kg")); if (m.base) { add("Desde", `${m.base.nombre} (${f1(m.base.rm)} kg)`); add("Ratio", `${f2(m.base.ratio[0])} – ${f2(m.base.ratio[1])}`); if (m.base.pct) add("% de la 1.ª serie", `${f1(m.base.pct)} %`); } if (numOf(m.cargaInicial) !== null) add("Carga 1.ª serie", nk(m.cargaInicial, " kg")); }
    if (m.asim) { if (m.asim.asi != null) add("Asimetría en 1RM", `${f1(m.asim.asi)} %`); if (m.asim.vasi != null) add("Asimetría en velocidad", `${f1(m.asim.vasi)} %`); }
    if (m.clinico) add("Paciente clínico", "Sí");
    if (m.serie) add("Serie de la sesión", `S${m.serie}`);
    const v = variacion(todas, m); if (v) add("Respecto a la anterior", `${v.d > 0 ? "+" : ""}${f1(Math.round(v.d * 10) / 10)} kg (${fechaL(v.p.fecha)})`);
    if (m.recordar) add("Re-test", `${m.recordar} semanas${m.recordarHecho ? " · quitado" : ""}`);
    add("Anotada por", m.por || "No consta"); if (m.registrado) add("Guardada", cuando(m.registrado));
    if (m.editado) add("Editada", `${cuando(m.editado)}${m.editadoPor ? ` · ${m.editadoPor}` : ""}`);
    return D;
  }
  function filaReg(m, todas, conEj) {
    const ins = insignia(todas, m), v = variacion(todas, m); const pf = m.perfil ? perfilDe(m.ejercicio) : null; const old = pf && pf.tipo === "propio" && m.mvt != null && Math.abs(pf.mvt - num(m.mvt)) > 1e-6;
    const pts = (m.pts || []).filter(p => Number.isFinite(num(p[0]))); const ses = m.sid && S.sessions && S.sessions[m.sid]; const lado = m._lado !== "bi" ? ` · ${LADO[m._lado]}` : "";
    return `<details class="rg" data-rg="${esc(m.id)}"><summary><span class="rg-h num">${horaDe(m) || "—"}</span>
      <span class="rg-c"><b>${conEj ? esc(m.ejercicio) : `<i class="mk-dot" style="--mc:${MET[m._met].c}"></i>${esc(MET[m._met].t)}`}${lado}</b><small>${conEj ? `${esc(MET[m._met].t)} · ` : ""}${esc(detalleTxt(m))}</small></span>
      <span class="rg-v"><b class="num">${esc(f1(Math.round(m._e * 10) / 10))}<small> kg</small></b>${ins === "rec" ? `<span class="mk-rec">🏆 Récord</span>` : v && v.d ? `<span class="mk-var ${v.d > 0 ? "up" : "down"}">${v.d > 0 ? "▲ +" : "▼ "}${f1(Math.round(v.d * 10) / 10)} kg</span>` : ""}</span><span class="mk-go1" aria-hidden="true">›</span></summary>
      <div class="rg-b"><dl class="rg-d">${datosReg(m, todas).map(([k, x]) => `<div><dt>${esc(k)}</dt><dd>${esc(String(x))}</dd></div>`).join("")}</dl>
      ${old ? `<p class="mk-warn">Calculada con MVT ${f2(num(m.mvt))}; la de ahora es ${f2(pf.mvt)}. La marca se mantiene como se guardó.</p>` : ""}
      ${m.nota ? `<p class="rg-n"><b>Nota</b> ${esc(m.nota)}</p>` : ""}
      ${pts.length ? `<h4>Cargas medidas</h4><table class="mc-t rg-t"><thead><tr><th>Carga (kg)</th><th>Velocidad (m/s)</th><th>% del 1RM</th></tr></thead><tbody>${pts.map(p => `<tr><td>${f1(num(p[0]))}</td><td>${f2(num(p[1]))}</td><td>${m._e ? `${Math.round(num(p[0]) / m._e * 100)} %` : "—"}</td></tr>`).join("")}</tbody></table>${pts.length > 1 ? `<div class="mc-fig rg-f"></div>` : ""}` : ""}
      <div class="rg-a">${conEj ? `<button type="button" class="btn" data-act="mk-det" data-cid="${esc(m.clientId)}" data-k="${esc(m._k)}">Ver evolución</button>` : ""}${ses ? `<button type="button" class="btn" data-act="rg-ses" data-id="${esc(m.sid)}">Abrir la sesión</button>` : ""}<button type="button" class="btn" data-act="mk-edit" data-id="${esc(m.id)}">Editar</button><button type="button" class="btn mk-danger" data-act="mk-del" data-id="${esc(m.id)}">Borrar</button></div></div></details>`;
  }
  function listaReg(L, todas, conEj) {
    const g = new Map(); L.slice().sort((a, b) => ordenM(b, a)).forEach(m => { if (!g.has(m.fecha)) g.set(m.fecha, []); g.get(m.fecha).push(m); });
    return [...g].map(([f, X]) => `<div class="rg-g"><h4 class="rg-dia">${esc(diaL(f))}</h4><div class="mk-list">${X.map(m => filaReg(m, todas, conEj)).join("")}</div></div>`).join("");
  }
  // al abrir un registro de K-Power se dibuja su propio perfil
  function figReg(d) {
    const box = d.querySelector(".rg-f"); const m = box && S.metrics[d.dataset.rg]; if (!m || !d.open) return; const pf = perfilDe(m.ejercicio);
    const R = calcA(m.pts, num(m.mvt), num(m.inc) || 2.5, num(m.mcr) || 0.06, pf ? { id: pf.tipo === "ex" ? pf.id : "", conf: pf.conf, sinMvt: pf.sinMvt } : { id: "ot", conf: "baja", sinMvt: true }, !!m.clinico);
    if (R.err) { box.remove(); return; } dibujarPerfil(box, { F: R.F, rm: R.rm, mvt: R.mvt, inc: R.inc });
  }
  document.addEventListener("toggle", ev => { const d = ev.target; if (d && d.matches && d.matches("details.rg")) figReg(d); }, true);
  function abrirReg(id) { const d = [...document.querySelectorAll("#md details.rg")].find(x => x.dataset.rg === id); if (!d) return; d.open = true; setTimeout(() => { const s = d.querySelector("summary"); if (s) s.focus({ preventScroll: true }); (d.previousElementSibling ? d : d.closest(".rg-g")).scrollIntoView({ block: "start" }); }, 80); }
  const puntoClick = ev => { const p = ev.target.closest && ev.target.closest("[data-mkpt]"); if (!p) return; if (ev.type === "keydown") { if (ev.key !== "Enter" && ev.key !== " ") return; ev.preventDefault(); } abrirReg(p.dataset.mkpt); };
  document.addEventListener("click", puntoClick); document.addEventListener("keydown", puntoClick);
  A["rg-ses"] = el => { closeModal(); S.mkd = null; A["open-session"](el); };
  A["mk-todos"] = el => { S.mkd = { cid: el.dataset.cid, todos: true, ej: "" }; abrirTodos(); };
  function abrirTodos() {
    const D = S.mkd; const c = S.clients[D.cid]; const todas = marcas(D.cid); if (!todas.length) { closeModal(); S.mkd = null; return; }
    const G = porEjercicio(todas); if (D.ej && !G.some(a => a[0]._k === D.ej)) D.ej = ""; const L = D.ej ? todas.filter(m => m._k === D.ej) : todas;
    modal(`<div id="md" class="mc md"><div class="mc-top"><div><h2>Registros por fecha</h2><p class="mc-sub">${esc(c ? c.nombre : "")} · ${L.length} registro${L.length === 1 ? "" : "s"}</p></div></div>
      <label class="mk-l" for="md-ej">Ejercicio</label><select id="md-ej"><option value="">Todos los ejercicios</option>${G.map(a => `<option value="${esc(a[0]._k)}" ${D.ej === a[0]._k ? "selected" : ""}>${esc(a[a.length - 1].ejercicio)} (${a.length})</option>`).join("")}</select>
      <section class="md-sec">${listaReg(L, todas, true)}</section>
      <div class="row mc-acts"><button type="button" class="btn" data-act="modal-close">Cerrar</button><button type="button" class="mk-neu" data-act="mq-new" data-cid="${esc(D.cid)}">+ Marca</button></div></div>`);
    prepModal();
  }
  document.addEventListener("change", ev => { if (ev.target && ev.target.id === "md-ej" && S.mkd) { S.mkd.ej = ev.target.value; abrirTodos(); } });
  function dibujarDetalle() {
    const D = S.mkd; if (!D) return; const a = marcas(D.cid).filter(m => m._k === D.k); const box = q("#md-hist");
    if (box) dibujarHist(box, a);
    if (D.R && q("#md-prof")) dibujarPerfil(q("#md-prof"), { F: D.R.F, rm: D.R.rm, mvt: D.R.mvt, inc: D.R.inc });
  }
  const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  function dibujarHist(box, a) {
    const W = box.clientWidth, H = W < 480 ? 200 : 240; if (!W) return;
    const P = a.map(m => ({ t: new Date(`${m.fecha}T${horaDe(m) || "12:00"}:00`).getTime(), v: m._e, m }));
    let t0 = Math.min(...P.map(p => p.t)), t1 = Math.max(...P.map(p => p.t)); if (t1 - t0 < 20 * 864e5) { t0 -= 15 * 864e5; t1 += 15 * 864e5; }
    const pad = (t1 - t0) * 0.04; t0 -= pad; t1 += pad;
    let v0 = Math.min(...P.map(p => p.v)), v1 = Math.max(...P.map(p => p.v)); const sp = Math.max(v1 - v0, 10); v0 = Math.max(0, v0 - sp * 0.25); v1 = v1 + sp * 0.25;
    const stp = [2.5, 5, 10, 20, 25, 50, 100].find(s => (v1 - v0) / s <= 5) || 100; v0 = Math.floor(v0 / stp) * stp; v1 = Math.ceil(v1 / stp) * stp;
    const ml = 40, mr = 12, mt = 12, mb = 28, iw = W - ml - mr, ih = H - mt - mb;
    const X = t => ml + (t - t0) / (t1 - t0) * iw, Y = v => mt + ih - (v - v0) / (v1 - v0) * ih;
    let g = "";
    for (let v = v0; v <= v1 + 1e-9; v += stp) g += `<line x1="${ml}" x2="${W - mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${ml - 6}" y="${Y(v) + 4}" text-anchor="end">${f1(v)}</text>`;
    // marcas de meses en un eje de tiempo real
    const meses = []; const d = new Date(t0); d.setDate(1); d.setHours(12); d.setMonth(d.getMonth() + 1);
    while (d.getTime() <= t1) { meses.push(d.getTime()); d.setMonth(d.getMonth() + 1); }
    const cada = Math.max(1, Math.ceil(meses.length / Math.max(2, Math.floor(iw / 64))));
    meses.forEach((t, i) => { if (i % cada) return; const dd = new Date(t); g += `<line x1="${X(t)}" x2="${X(t)}" y1="${mt}" y2="${mt + ih}" stroke="var(--line)" stroke-dasharray="2 4"/><text x="${X(t)}" y="${H - 8}" text-anchor="middle">${MES[dd.getMonth()]}${dd.getMonth() === 0 || i === 0 ? " " + String(dd.getFullYear()).slice(2) : ""}</text>`; });
    ["izq", "der"].forEach(ld => { const Q = P.filter(p => p.m._lado === ld).sort((x, y) => x.t - y.t); if (!Q.length) return; const u = Q[Q.length - 1]; const R_ = X(u.t) + 44 > W; g += `<text x="${R_ ? X(u.t) - 10 : X(u.t) + 10}" y="${Y(u.v) + 4}" text-anchor="${R_ ? "end" : "start"}">${ld === "izq" ? "Izq." : "Der."}</text>`; });
    ["bi", "izq", "der"].forEach(ld => { const Q = P.filter(p => p.m._lado === ld); if (Q.length < 2) return;
      const n = Q.length, mx = Q.reduce((s, p) => s + p.t, 0) / n, my = Q.reduce((s, p) => s + p.v, 0) / n; let sxy = 0, sxx = 0; Q.forEach(p => { sxy += (p.t - mx) * (p.v - my); sxx += (p.t - mx) ** 2; });
      if (sxx > 0) { const b = sxy / sxx, a0 = my - b * mx; const ta = Math.min(...Q.map(p => p.t)), tb = Math.max(...Q.map(p => p.t)); g += `<line x1="${X(ta)}" y1="${Y(a0 + b * ta)}" x2="${X(tb)}" y2="${Y(a0 + b * tb)}" stroke="var(--muted)" stroke-width="2" stroke-dasharray="6 5"/>`; }
      const pp = Q.slice().sort((x, y) => x.t - y.t); g += `<polyline points="${pp.map(p => `${X(p.t)},${Y(p.v)}`).join(" ")}" fill="none" stroke="var(--line)" stroke-width="1.5"/>`; });

    g += P.map(p => { const col = MET[p.m._met].c; const cf = p.m._conf; return `<g class="mk-pt" data-mkpt="${esc(p.m.id)}" role="button" tabindex="0" aria-label="Ver el registro del ${esc(fmt(p.m.fecha))}: ${esc(f1(p.v))} kg"><circle cx="${X(p.t)}" cy="${Y(p.v)}" r="20" fill="transparent"/><circle cx="${X(p.t)}" cy="${Y(p.v)}" r="${cf === "alta" ? 6.5 : 6}" fill="${cf === "baja" ? "var(--surface,#fff)" : col}" fill-opacity="${cf === "media" ? 0.75 : 1}" stroke="${col}" stroke-width="2.5"><title>${esc(fmt(p.m.fecha))} · ${esc(f1(p.v))} kg · ${esc(MET[p.m._met].t)} · confianza ${cf}</title></circle></g>`; }).join("");
    box.innerHTML = `<svg width="${W}" height="${H}" role="group" aria-label="Evolución del 1RM en el tiempo">${g}</svg>`;
  }
  A["mk-det-copy"] = async () => {
    const D = S.mkd; if (!D) return; const c = S.clients[D.cid]; const todas = marcas(D.cid); const a = todas.filter(m => m._k === D.k); if (!a.length) return;
    const last = a[a.length - 1]; const best = a.filter(x => MET[x._met].g !== "transf").reduce((p, x) => !p || x._e > p._e ? x : p, null);
    const L = [`${c ? c.nombre + " · " : ""}${last.ejercicio}`, `Última: ${kgTxt(last._e)} (${MET[last._met].t}, ${fechaL(last.fecha)}, confianza ${last._conf}${last._lado !== "bi" ? ", " + LADO[last._lado] : ""})`];
    if (best && best.id !== last.id) L.push(`Mejor: ${kgTxt(best._e)} (${MET[best._met].t}, ${fechaL(best.fecha)})`);
    const v = variacion(todas, last); if (v) L.push(`Cambio respecto a la anterior: ${v.d > 0 ? "+" : ""}${f1(Math.round(v.d * 10) / 10)} kg (${v.pc > 0 ? "+" : ""}${f1(Math.round(v.pc))} %)`);
    L.push(`Historial: ${a.slice().reverse().slice(0, 8).map(m => `${fmt(m.fecha)} ${f1(Math.round(m._e * 10) / 10)}`).join(" · ")}`);
    if (D.R) { const pv = a.filter(m => MET[m._met].g === "vel" && (m.pts || []).length >= 2).pop(); if (pv) L.push(copiaA(pv.ejercicio, new Date(pv.fecha + "T12:00:00"), D.R, !!pv.clinico)); }
    const t = L.join("\n"); try { await navigator.clipboard.writeText(t); toast("Resumen copiado"); } catch (e) { toast(t); }
  };

  /* ======================================================================
     8 · REGISTRAR, DISEÑAR y la ventana de RM de siempre
     ====================================================================== */
  const kpPuntos = it => { const sets = it.sets || [], med = it.med || []; const s = new Set(); for (let x = 0; x < Math.max(sets.length, med.length); x++) { const kg = numOf(sets[x]), v = numOf((med[x] || {}).v); if (kg !== null && v !== null) s.add(kg); } return s.size; };
  if (typeof itemRegHtml === "function") itemRegHtml = (function (prev) {
    return function (s, b, bi, it, ii) {
      let h = prev(s, b, bi, it, ii); if (!h || !s || !s.clientId) return h;
      let P = ""; try { P = itemProfile(b, it); } catch (e) {}
      if (!(P === "full" || P === "pot")) return h;
      // botón «Calculadora» junto a «★ RM»
      const btn = `<button class="btn sm ghost" data-act="mc-open" data-b="${bi}" data-i="${ii}" title="Calcular el 1RM y cargas por velocidad">Calculadora</button>`;
      const i = h.indexOf('data-act="rm-open"'); if (i >= 0) { const e = h.indexOf("</button>", i); if (e > 0) h = h.slice(0, e + 9) + btn + h.slice(e + 9); }
      // K-Power con 2 o más cargas: atajo para calcular el 1RM
      const n = kpPuntos(it);
      if (n >= 2) { const kp = `<button type="button" class="mk-kp" data-act="mc-open" data-b="${bi}" data-i="${ii}">${ic("trend", 16)}<span>${n} cargas con velocidad · <b>Calcular 1RM</b></span></button>`; const j = h.indexOf('<div class="ritools">'); h = j >= 0 ? h.slice(0, j) + kp + h.slice(j) : h; }
      // la línea «RM:» de siempre, para las marcas nuevas
      try { const rm = rmFor(s.clientId, ejName(it)); if (rm && rm.metodo) { const m = norm(rm); h = h.replace(/<span class="last num">RM: [^<]*<\/span>/, `<span class="last num">1RM ${esc(kgTxt(m._e))} · ${esc(MET[m._met].t)} (${esc(fmt(m.fecha))})</span>`); } } catch (e) {}
      return h;
    };
  })(itemRegHtml);
  if (typeof itemEditorHtml === "function") itemEditorHtml = (function (prev) {
    return function (data, scope, b, bi, it, ii) {
      let h = prev(data, scope, b, bi, it, ii); if (!h || scope !== "session" || !data || !data.clientId) return h;
      let P = ""; try { P = itemProfile(b, it); } catch (e) {} if (!(P === "full" || P === "pot")) return h;
      const k = h.lastIndexOf("</div>"); if (k < 0) return h;
      return h.slice(0, k) + `<div class="mk-dis"><button type="button" class="btn sm" data-act="mc-open" data-b="${bi}" data-i="${ii}">${ic("trend", 15)}Calcular carga</button><button type="button" class="btn sm" data-act="prm-open" data-b="${bi}" data-i="${ii}">% de RM</button></div>` + h.slice(k);
    };
  })(itemEditorHtml);
  if (typeof rmModal === "function") rmModal = (function (prev) {
    return function (o) { prev(o); try { if (o && o.sid && o.b != null) { const p = q("#rm-prev"); if (p) p.insertAdjacentHTML("afterend", `<p class="small" style="margin:4px 0 0"><button type="button" class="linkbtn" data-act="mc-open-rm">Abrir en la calculadora (K-Power, RIR, ratio)</button></p>`); } } catch (e) {} };
  })(rmModal);
  // 🏆 / 📈 del WhatsApp: compara solo con marcas del mismo tipo
  if (typeof itemLogro === "function") itemLogro = (function (prev) {
    return function (s, it) {
      try { const nm = ejName(it); const L = marcas(s.clientId); const de = L.filter(m => m.sid === s.id && m._k === key(nm));
        if (de.length) { const ins = de.map(m => insignia(L, m)); if (ins.includes("rec") || ins.includes("pri")) return "🏆 RM"; if (ins.includes("mej")) return "📈 Mejora"; return ""; } } catch (e) {}
      return prev(s, it);
    };
  })(itemLogro);

  /* WhatsApp para otro entrenador y ficha de sustitución: marcas clave */
  const lineaMarca = (m, L) => { const ins = insignia(L, m); return `• ${m.ejercicio}${m._lado !== "bi" ? ` (${LADO[m._lado].toLowerCase()})` : ""}: 1RM ${kgTxt(m._e)} · ${MET[m._met].t}${ins === "rec" ? " 🏆" : ins === "mej" ? " 📈" : ""}`; };
  if (typeof waResumen === "function") waResumen = (function (prev) {
    return function (s) { let t = prev(s); try { const L = marcas(s.clientId); const de = L.filter(m => m.sid === s.id); if (de.length && typeof t === "string") { const bl = `\n\n📈 *Marcas de hoy*\n${de.map(m => lineaMarca(m, L)).join("\n")}`; const i = t.lastIndexOf("\n\n━━━━"); t = i >= 0 ? t.slice(0, i) + bl + t.slice(i) : t + bl; } } catch (e) {} return t; };
  })(waResumen);
  if (typeof rvTexto === "function") rvTexto = (function (prev) {
    return function (c) { let t = prev(c); try { const L = marcas(c.id); if (!L.length || typeof t !== "string") return t; const G = porEjercicio(L.filter(m => MET[m._met].g !== "transf")).slice(0, 4);
      if (!G.length) return t; const bloque = `📈 *Marcas clave*\n${G.map(a => { const m = a[a.length - 1]; return `${lineaMarca(m, L)} · ${fmt(m.fecha)}`; }).join("\n")}`;
      const i = t.indexOf("\n\n*7."); return i >= 0 ? t.slice(0, i) + "\n\n" + bloque + t.slice(i) : t + "\n\n" + bloque; } catch (e) { return t; } };
  })(rvTexto);

  /* Avisos de re-test (Dashboard y ficha) */
  if (typeof alertsFor === "function") alertsFor = (function (prev) {
    return function (c) { const out = prev(c); try { if (c && c.activo !== false) retests(c.id).filter(r => r.dias <= 0).forEach(r => out.push({ nivel: "media", tipo: "retest", txt: `Re-test de 1RM: ${r.m.ejercicio} (última marca ${fmt(r.m.fecha)})` })); } catch (e) {} return out; };
  })(alertsFor);

  /* Hitos: récords de los últimos 3 meses */
  function logroHito(c) {
    const L = marcas(c.id); const d = desdeDe("3m"); const rec = L.filter(m => m.fecha >= d && insignia(L, m) === "rec"); if (!rec.length) return null;
    const ej = [...new Set(rec.map(m => m.ejercicio))]; const n = rec.length;
    return { k: "rm", t: `${n} récord${n === 1 ? "" : "s"} de fuerza en 3 meses (${ej.slice(0, 3).join(", ")})`, m: `has batido ${n === 1 ? "un récord" : n + " récords"} de fuerza (${ej.slice(0, 2).join(" y ").toLowerCase()})` };
  }

  /* ======================================================================
     9 · MENÚ DE CUENTA e HISTÓRICO DEL EQUIPO
     ====================================================================== */
  function atajoMenu() {
    const pop = q("#mnupop"); if (!pop || pop.querySelector('[data-act="mc-open-menu"]')) return;
    const ref = pop.querySelector('[data-v="historico"]') || pop.querySelector('[data-v="guia"]'); if (!ref) return;
    const b = document.createElement("button"); b.type = "button"; b.className = ref.className; b.dataset.act = "mc-open-menu"; b.setAttribute("role", ref.getAttribute("role") || "menuitem");
    b.innerHTML = `${ic("trend", 18)}Calculadora de RM`; ref.after(b);
  }
  S.mkH = S.mkH || { open: false };
  function histEquipo() {
    if (S.view !== "historico") return; const m = q("#main"); if (!m) return; const fil = m.querySelector(".bkfil"); if (!fil) return;
    const per = (q("#bk-per") || {}).value || "30", ent = (q("#bk-ent") || {}).value || "", qq = nrm((q("#bk-q") || {}).value || "");
    const d = new Date(hoy() + "T12:00:00"); let desde = "", hasta = "";
    if (per === "30") { d.setDate(d.getDate() - 30); desde = d.toISOString().slice(0, 10); } else if (per === "90") { d.setDate(d.getDate() - 90); desde = d.toISOString().slice(0, 10); }
    else if (per === "mes") desde = hoy().slice(0, 8) + "01"; else if (per === "mespas") { const x = new Date(d.getFullYear(), d.getMonth() - 1, 1, 12); desde = x.toISOString().slice(0, 10); hasta = new Date(d.getFullYear(), d.getMonth(), 0, 12).toISOString().slice(0, 10); }
    const todos = !ent || /^_*tod/i.test(ent) || !(q("#bk-ent") && [...q("#bk-ent").options].slice(1).some(o => o.value === ent));
    const L = Object.values(S.metrics || {}).filter(x => x && x.testId === "RM").map(norm).filter(x => {
      const c = S.clients && S.clients[x.clientId]; if (!c || x._e === null) return false;
      if (desde && x.fecha < desde) return false; if (hasta && x.fecha > hasta) return false;
      if (qq && !nrm(c.nombre).includes(qq)) return false;
      if (!todos && !(same(c.entrenador, ent) || (c.compartidoCon || []).some(n => same(n, ent)) || (window.dmCubre && dmCubre(c, ent)) || same(x.por, ent))) return false;
      return true;
    }).sort((a, b) => ordenM(b, a));
    let box = m.querySelector(":scope > .mk-team"); if (!box) { box = document.createElement("section"); box.className = "card mk-team"; fil.after(box); }
    const sig = JSON.stringify([L.length, L[0] && L[0].id, per, ent, qq, S.mkH.open]); if (box.dataset.sig === sig) return; box.dataset.sig = sig;
    const rec = L.filter(x => insignia(marcas(x.clientId), x) === "rec").length;
    box.innerHTML = `<button type="button" class="mk-th" data-act="mk-team-tog" aria-expanded="${S.mkH.open}"><span>${ic("trend", 18)}<b>Marcas de RM</b><small>${L.length} en este periodo${rec ? ` · ${rec} récord${rec === 1 ? "" : "s"}` : ""}</small></span><span class="mk-chev" aria-hidden="true">▾</span></button>
      ${S.mkH.open ? (L.length ? `<div class="mk-scroll"><table class="mc-t mk-tt"><thead><tr><th>Fecha</th><th>Cliente</th><th>Ejercicio</th><th class="r">1RM (kg)</th><th>Método</th><th>Por</th></tr></thead><tbody>${L.slice(0, 200).map(x => { const c = S.clients[x.clientId]; const ins = insignia(marcas(x.clientId), x); return `<tr data-mkmd="1" data-cid="${esc(x.clientId)}" data-k="${esc(x._k)}" data-id="${esc(x.id)}" tabindex="0"><td>${esc(fechaL(x.fecha))}${horaDe(x) ? ` · ${horaDe(x)}` : ""}</td><td>${esc(c.nombre || "")}</td><td>${esc(x.ejercicio)}${x._lado !== "bi" ? ` (${LADO[x._lado]})` : ""}</td><td class="r num"><b>${esc(f1(Math.round(x._e * 10) / 10))}</b>${ins === "rec" ? " 🏆" : ins === "mej" ? " 📈" : ""}</td><td>${esc(MET[x._met].t)}</td><td>${esc(x.por || "—")}</td></tr>`; }).join("")}</tbody></table></div>` : `<p class="mk-vacio">Ninguna marca en este periodo.</p>`) : ""}`;
  }
  A["mk-team-tog"] = () => { S.mkH.open = !S.mkH.open; const b = q(".mk-team"); if (b) b.dataset.sig = ""; histEquipo(); };
  document.addEventListener("change", ev => { if (ev.target && /^bk-(per|ent)$/.test(ev.target.id)) setTimeout(histEquipo, 30); });
  document.addEventListener("input", ev => { if (ev.target && ev.target.id === "bk-q") setTimeout(histEquipo, 60); });

  let pend = false;
  const obs = new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; try { atajoMenu(); histEquipo(); } catch (e) {} }); });
  obs.observe(document.body, { childList: true, subtree: true });

  /* ======================================================================
     10 · ESTILOS (base visual.js: blanco, índigo, ámbar, verde; modo oscuro)
     ====================================================================== */
  const st = document.createElement("style");
  st.textContent = `
  :root{--mk-ok:var(--ok,#1F7A45);--mk-warn:var(--warn,#9A5B00);--mk-bad:var(--vf-bad,var(--bad,#B3261E))}
  #modal .modal.mc-modal{gap:0}
  body:has(#modal .mc-modal) .fabnext{display:none!important}
  @media (min-width:768px){ #modal .modal.mc-modal{width:min(1040px,calc(100vw - 48px))!important;max-width:min(1040px,calc(100vw - 48px))!important} #modal .modal.mc-modal:has(.mq),#modal .modal.mc-modal:has(.mc-crear){width:min(560px,calc(100vw - 48px))!important;max-width:min(560px,calc(100vw - 48px))!important} }
  .mc{min-width:0;color:var(--ink)}
  .mc *{min-width:0;box-sizing:border-box}
  .mc h3{font-size:17px;margin:16px 0 4px;line-height:1.25}
  .mc .mc-h{margin-top:16px}
  .mc-top{display:flex;flex-wrap:wrap;align-items:flex-start;gap:8px 16px;margin:0 0 12px}
  .mc-top > div{flex:1 1 200px}
  .mc-top h2{margin:0;font-size:20px;line-height:1.2}
  .mc-sub{margin:4px 0 0;font-size:13px;color:var(--muted)}
  .mc-clin{display:flex;align-items:center;gap:8px;font-weight:600;font-size:15px;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface-2,var(--surface));cursor:pointer}
  .mc-clin input{width:22px;height:22px;accent-color:var(--accent);margin:0}
  .mc-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:0 0 12px}
  .mc-tabs button{font:inherit;font-size:15px;font-weight:600;min-height:44px;padding:4px 8px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer;line-height:1.2;text-align:center}
  .mc-tabs button b{color:var(--accent)}
  .mc-tabs button[aria-selected="true"]{background:var(--vis-acc-fill,var(--accent));border-color:var(--vis-acc-fill,var(--accent));color:var(--vis-acc-fill-ink,#fff)}
  .mc-tabs button[aria-selected="true"] b{color:inherit}
  .mc-grid{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:24px;align-items:start}
  .mc-in{background:var(--surface-2,var(--surface));border:1px solid var(--line);border-radius:12px;padding:4px 12px 12px}
  .mk-l{display:block;font-size:13px;font-weight:600;color:var(--muted);margin:12px 0 4px}
  .mc input[type=text],.mc input[type=search],.mc input[type=date],.mc input[type=time],.mc select{font:inherit;font-size:17px;width:100%;min-height:44px;padding:8px 8px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink)}
  .mk-row2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
  .mk-row3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
  .mk-row3:has(> div:only-child){grid-template-columns:minmax(0,1fr)}
  .mc-pts{display:grid;grid-template-columns:1.6em minmax(0,1fr) minmax(0,1fr) 44px;gap:8px;align-items:center;margin-top:4px}
  .mc-pts > span{font-weight:600;color:var(--muted);text-align:center;font-size:13px}
  .mc-pth{margin-top:0}
  .mc .mc-x{width:44px;min-height:44px;padding:0;justify-content:center}
  .mk-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center}
  .mk-note{font-size:13px;color:var(--muted);margin:8px 0 0;line-height:1.4}
  .mk-warn{font-size:13px;color:var(--mk-warn);background:var(--warn-soft,transparent);border-radius:8px;padding:4px 8px;margin:8px 0 0}
  .mk-pf{font-size:13px;margin:8px 0 0;padding:8px 8px;border-radius:12px;background:var(--accent-soft,var(--surface-2));color:var(--ink);line-height:1.4}
  .mk-pfw{background:var(--warn-soft,var(--surface-2))}
  .mc-res{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:flex-end;margin-bottom:8px}
  .mc-big{font-family:var(--f-num,inherit);font-size:26px;font-weight:700;line-height:1;letter-spacing:-.02em;color:var(--accent);white-space:nowrap}
  .mc-big small{font-size:15px;font-weight:600;color:var(--ink)}
  .mc-kv{display:grid;grid-template-columns:repeat(auto-fit,minmax(8.5em,1fr));gap:8px 16px;flex:1 1 260px}
  .mc-kv div{font-size:13px;color:var(--muted)}
  .mc-kv b{display:block;font-size:17px;color:var(--ink);font-weight:600}
  .mc-kv b.num{font-family:var(--f-num,inherit);font-variant-numeric:tabular-nums}
  .mk-badge{display:inline-block;font-size:13px;font-weight:600;padding:4px 8px;border-radius:999px;border:1px solid currentColor;margin:4px 0 4px}
  .mk-alta{color:var(--mk-ok)}.mk-media{color:var(--mk-warn)}.mk-baja{color:var(--mk-bad)}
  .mc-fig{position:relative;height:280px;margin-top:4px}
  .mc svg text,.md svg text{font-size:13px;fill:var(--muted);paint-order:stroke;stroke:var(--surface,#fff);stroke-width:4px}
  .mc svg text.mk-strong{fill:var(--ink);font-weight:600}
  .mc-msgs{list-style:none;padding:0;margin:12px 0 0;display:grid;gap:4px}
  .mc-msgs li{font-size:15px;line-height:1.4;padding:8px 12px;border-radius:12px;border-left:4px solid var(--grey,#B3B3B3);background:var(--surface-2,var(--surface))}
  .mc-msgs .w{border-color:var(--mk-warn)}.mc-msgs .e{border-color:var(--mk-bad)}.mc-msgs .k{border-color:var(--mk-ok)}
  .mk-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%}
  .mc-t{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;font-size:15px}
  .mc-t th,.mc-t td{padding:8px 8px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}
  .mc-t th{font-size:13px;color:var(--muted);font-weight:600}
  .mc-t th:first-child,.mc-t td:first-child{text-align:left}
  .mc-t tr.hi td{background:color-mix(in srgb,var(--accent) 10%,transparent);font-weight:600}
  .mc-t tr[data-mkp],.mc-t tr[data-mkmd]{cursor:pointer}
  .mc-t tr[data-mkp]:focus-visible,.mc-t tr[data-mkmd]:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
  .mc-t tr.sel td{box-shadow:inset 0 2px 0 var(--accent),inset 0 -2px 0 var(--accent);font-weight:700}
  .mc-t tr.sel td:first-child{box-shadow:inset 2px 2px 0 var(--accent),inset 0 -2px 0 var(--accent)}
  .mk-meter{height:14px;border-radius:8px;background:var(--line);overflow:hidden;margin:4px 0 4px}
  .mk-meter i{display:block;height:100%;background:var(--accent)}
  .mc [hidden]{display:none!important}
  .mc-tabs button{font-size:15px}
  .mc-st{display:flex;height:52px;border-radius:12px;background:var(--surface);border:1px solid var(--line);overflow:hidden}
  .mc-st button{flex:none;width:48px;border:0;background:none;color:var(--accent);font:inherit;font-size:20px;font-weight:600;cursor:pointer}
  .mc .mc-st input[type=text]{flex:1;min-width:0;height:100%;min-height:0;padding:0;border:0;border-radius:0;background:none;text-align:center;font-size:20px;font-weight:700;font-variant-numeric:tabular-nums}
  .mc-st:focus-within{border-color:var(--accent)} .mc-st button:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
  .mc-rir{display:flex;flex-wrap:wrap;gap:4px} .mc-rir button{flex:1;min-width:40px;min-height:52px;padding:0;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:20px;font-weight:600;cursor:pointer}
  .mc-rir button[aria-pressed="true"]{border-color:var(--accent);background:var(--accent-soft);color:var(--accent)}
  .mc-rcs{margin-top:8px} .mk-chips.mc-rcs button[aria-pressed="true"]{border-color:var(--accent);background:var(--accent-soft);color:var(--accent)}
  .mc-cmp{font-size:15px;line-height:1.4;color:var(--muted)} .mc-cmp b{color:var(--ink)} .mc-cmp:empty{display:none}
  .mc-xp{margin:16px 0 0;padding:4px 0 0;border-top:1px solid var(--line)} .mc-xv{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 12px;font-size:15px;color:var(--muted)} .mc-xv b{font-size:20px;color:var(--ink)} .mc-xv b small{font-size:15px}
  .mc-msgs .n{border-left:0;color:var(--muted)}
  .mc-in > .mc-clin{margin-top:12px;background:var(--surface);font-weight:500}
  .mc-in > .mc-pl{border:0;border-radius:0;padding:0;margin-top:8px} .mc-pl .mc-kv{margin-top:4px}
  .mc-save{margin-top:16px;border:1px solid var(--line);border-radius:12px;padding:0 12px}
  .mc-save summary{min-height:44px;display:flex;align-items:center;font-weight:600;font-size:15px;cursor:pointer}
  .mc .mc-save summary::after{content:"";flex:none;width:8px;height:8px;margin:0 4px 4px auto;border:solid var(--muted);border-width:0 2px 2px 0;transform:rotate(45deg)} .mc .mc-save[open] > summary::after{transform:rotate(225deg);margin-bottom:-4px}
  .mc-save[open]{padding-bottom:12px}
  .mc .mc-acts{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-top:16px;padding-top:12px;border-top:1px solid var(--line)}
  .mc .mc-acts .btn{min-height:44px}
  .mc .mc-acts .btn.primary{order:9}
  .mc-ref{font-size:13px;color:var(--muted);margin:12px 0 0;line-height:1.45}
  .mk-danger{color:var(--mk-bad)!important}
  .mk-srch{position:relative}
  .mk-sug{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:30;background:var(--surface);border:1px solid var(--line);border-radius:12px;box-shadow:none;max-height:300px;overflow:auto;display:grid;grid-template-columns:minmax(0,1fr) auto}
  .mk-sug[hidden]{display:none}
  .mk-opt{grid-column:1;font:inherit;text-align:left;border:0;border-bottom:1px solid var(--line);background:none;color:var(--ink);padding:8px 12px;min-height:44px;cursor:pointer;display:flex;flex-direction:column;justify-content:center}
  .mk-opt:has(+ .mk-opt-ed){grid-column:1}
  .mk-opt:not(:has(+ .mk-opt-ed)){grid-column:1/-1}
  .mk-opt span{font-size:15px}.mk-opt small{font-size:13px;color:var(--muted)}
  .mk-opt:hover,.mk-opt:focus-visible{background:var(--accent-soft,var(--surface-2))}
  .mk-opt-ed{grid-column:2;width:44px;border:0;border-bottom:1px solid var(--line);background:none;color:var(--muted);cursor:pointer;font-size:15px}
  .mk-new{color:var(--accent);font-weight:600}
  .mk-chips{display:flex;flex-wrap:wrap;gap:4px}
  .mk-chips button{font:inherit;font-size:15px;min-height:44px;padding:4px 12px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer}
  .mk-chips button[aria-pressed="true"]{background:var(--vis-acc-fill,var(--accent));border-color:var(--vis-acc-fill,var(--accent));color:var(--vis-acc-fill-ink,#fff)}
  .mk-check{display:flex;align-items:center;gap:8px;min-height:44px;font-size:15px;margin-top:8px}
  .mk-check input{width:22px;height:22px;accent-color:var(--accent);margin:0}
  .mk-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px}
  .mk-seg label{position:relative}
  .mk-seg input{position:absolute;opacity:0;pointer-events:none}
  .mk-seg span{display:flex;align-items:center;justify-content:center;min-height:44px;border:1px solid var(--line);border-radius:12px;font-weight:600;font-size:15px;cursor:pointer;background:var(--surface)}
  .mk-seg input:checked + span{background:var(--vis-acc-fill,var(--accent));border-color:var(--vis-acc-fill,var(--accent));color:var(--vis-acc-fill-ink,#fff)}
  .mk-seg input:focus-visible + span{outline:2px solid var(--accent);outline-offset:2px}
  .mq-prev{display:flex;flex-direction:column;gap:4px;margin-top:12px}
  .mq-prev:empty{display:none}
  /* bloque Marcas */
  .mk.rmsec{margin:0}
  .mk-h{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:8px}
  .mk-h h3{margin:0;font-size:17px}
  .mk-n{font-size:13px;color:var(--muted)}
  .mk-fil{display:grid;grid-template-columns:minmax(0,2fr) repeat(3,minmax(0,1fr));gap:8px;margin:4px 0 8px}
  .mk-fil input,.mk-fil select{font:inherit;font-size:15px;min-height:44px;padding:4px 8px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);width:100%}
  .mk-rango{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .mk-list{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--surface)}
  .mk-row{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:12px;padding:8px 12px;min-height:56px;border-bottom:1px solid var(--line);cursor:pointer;width:100%}
  .mk-row:last-child{border-bottom:0}
  .mk-row:hover{background:var(--surface-2,transparent)}
  .mk-row:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
  .mk-rn{flex:1 1 auto;display:flex;flex-direction:column;gap:4px;min-width:0}
  .mk-rn b{font-size:15px;font-weight:600;color:var(--ink);overflow-wrap:anywhere}
  .mk-rn b small{font-weight:500;color:var(--muted);font-size:13px}
  .mk-rn > small{font-size:13px;color:var(--muted);line-height:1.35}
  .mk-best{color:var(--mk-ok)!important}
  .mk-rv{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:4px;text-align:right}
  .mk-rv b{font-family:var(--f-num,inherit);font-size:20px;font-weight:700;color:var(--ink);white-space:nowrap}
  .mk-rv b small{font-size:13px;font-weight:600;color:var(--muted)}
  .mk-var{font-size:13px;color:var(--muted);white-space:nowrap}
  .mk-var.up{color:var(--mk-ok)}.mk-var.down{color:var(--mk-bad)}
  .mk-rec,.mk-mej{font-size:13px;font-weight:700;color:var(--mk-ok);white-space:nowrap}
  .mk-dot{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--mc);border:2px solid var(--mc);margin-right:4px;vertical-align:-1px;box-sizing:border-box}
  .mk-dot.hueco{--mc:var(--muted);background:transparent}
  .mk-tl{display:inline-block;width:18px;border-top:2px dashed var(--muted);margin-right:4px;vertical-align:3px}
  .mk-vacio{margin:4px 0 0;font-size:15px;color:var(--muted);line-height:1.4}
  .mk-mas{margin-top:8px}
  .mk-racts{margin-top:8px}
  [data-card="marcas"] > .fh{min-width:0}
  [data-card="marcas"] > .fh .fmeta{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .mk-racts .btn{min-height:44px}
  .mk-rt{display:flex;flex-direction:column;gap:4px;margin:0 0 8px}
  .mk-rt p{margin:0;font-size:13px;line-height:1.4;padding:8px 8px;border-radius:12px;background:var(--surface-2,var(--surface));border-left:4px solid var(--grey,#B3B3B3)}
  .mk-rt p svg{vertical-align:-3px;margin-right:4px}
  .mk-rt p.due{border-color:var(--mk-warn);background:var(--warn-soft,var(--surface-2))}
  /* detalle */
  .md-sec{margin-top:16px}
  .md-sec > h3{margin:0 0 8px}
  .md-hist{width:100%;min-height:200px}
  .md-ley{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px;color:var(--muted);margin:4px 0 0}
  .mc-t .r{text-align:right}
  .mk-mvt{font-size:13px;color:var(--mk-warn);font-weight:600}
  @media (max-width:600px){
    .mk-tt,.mk-tt tbody{display:block}
    .mk-tt thead{display:none}
    .mk-tt td:nth-child(4) b::after{content:" kg";font-size:13px;font-weight:600;color:var(--muted)}
    .mk-tt tr{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;padding:8px 16px;border-bottom:1px solid var(--line)}
    .mk-tt td{border:0!important;padding:0!important;white-space:normal!important;text-align:left!important}
    .mk-tt td:nth-child(2){order:1;flex:1 1 55%;font-weight:600;font-size:15px}
    .mk-tt td:nth-child(4){order:2;flex:none;font-size:17px}
    .mk-tt td:nth-child(3){order:3;flex:1 1 100%;font-size:15px}
    .mk-tt td:nth-child(1),.mk-tt td:nth-child(5),.mk-tt td:nth-child(6){order:4;font-size:13px;color:var(--muted)}
    .mk-tt td:nth-child(5)::before,.mk-tt td:nth-child(6)::before{content:"· ";}
  }
  /* registros uno a uno */
  .mk-nr{color:var(--accent)!important;font-weight:600}
  .mk-go1{flex:none;color:var(--muted);font-size:20px;line-height:1}
  .mk .mk-todos{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:44px;margin-top:8px}
  .mk-pt{cursor:pointer;outline:none}
  .mk-pt:focus-visible circle:last-of-type,.mk-pt:hover circle:last-of-type{stroke:var(--ink)}
  .rg-g + .rg-g{margin-top:16px}
  .rg-g,.rg{scroll-margin-top:12px}
  .mc h4{margin:12px 0 4px;font-size:15px;line-height:1.3}
  .mc .rg-dia{margin:0 0 4px;font-size:15px;font-weight:600}
  .rg{border-bottom:1px solid var(--line)}
  .rg:last-child{border-bottom:0}
  .rg > summary{display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 12px;cursor:pointer;list-style:none}
  .rg > summary::-webkit-details-marker{display:none}
  .rg > summary:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
  .rg[open] > summary{background:var(--accent-soft,var(--surface-2))}
  .rg > summary .mk-go1{transition:transform .15s}
  .rg[open] > summary .mk-go1{transform:rotate(90deg)}
  .rg-h{flex:none;width:3em;font-size:15px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink)}
  .rg-c{flex:1 1 auto;display:flex;flex-direction:column;gap:4px}
  .rg-c b{font-size:15px;font-weight:600;overflow-wrap:anywhere}
  .rg-c small{font-size:13px;color:var(--muted);line-height:1.35;overflow-wrap:anywhere}
  .rg-v{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:4px}
  .rg-v b{font-size:20px;font-weight:700;white-space:nowrap}
  .rg-v b small{font-size:13px;font-weight:600;color:var(--muted)}
  .rg-b{padding:12px 12px 12px;border-top:1px solid var(--line)}
  .rg-d{display:grid;grid-template-columns:repeat(auto-fill,minmax(9em,1fr));gap:8px 16px;margin:0}
  .rg-d dt{font-size:13px;color:var(--muted)}
  .rg-d dd{margin:0;font-size:15px;font-weight:600;overflow-wrap:anywhere}
  .rg-n{margin:12px 0 0;font-size:15px;line-height:1.4;overflow-wrap:anywhere}
  .rg-n b{display:block;font-size:13px;font-weight:400;color:var(--muted)}
  .rg-a{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
  .rg-a .btn{min-height:44px}
  @media (max-width:360px){ .mc .mc-t th{white-space:normal} }
  @media (max-width:480px){ .mk-row .mk-m1{white-space:normal} .rg > summary{padding:8px 12px;gap:8px} .rg-b{padding:12px} .rg-a .btn{flex:1 1 auto;justify-content:center} }
  /* Registrar y Diseñar */
  .mk-kp{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;margin:8px 0 0;padding:8px 12px;border-radius:12px;border:1px solid color-mix(in srgb,var(--accent) 40%,var(--line));background:var(--accent-soft,transparent);color:var(--ink);font:inherit;font-size:15px;text-align:left;cursor:pointer}
  .mk-kp b{color:var(--accent)}
  .mk-dis{margin-top:8px;display:flex;flex-wrap:wrap;gap:8px}
  .mk-dis .btn{min-height:44px;display:inline-flex;align-items:center;gap:4px}
  /* Histórico del equipo */
  .mk-team{margin-top:12px;padding:0!important}
  .mk-th{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:8px;width:100%;min-height:56px;padding:8px 16px;cursor:pointer}
  .mk-th > span:first-child{display:flex;align-items:center;gap:8px;flex:1;flex-wrap:wrap}
  .mk-th small{font-size:13px;color:var(--muted)}
  .mk-th[aria-expanded="true"] .mk-chev{transform:rotate(180deg)}
  .mk-team .mk-scroll{border-top:1px solid var(--line)}
  .mk-team .mc-t th:nth-child(2),.mk-team .mc-t td:nth-child(2),.mk-team .mc-t th:nth-child(3),.mk-team .mc-t td:nth-child(3),.mk-team .mc-t th:nth-child(5),.mk-team .mc-t td:nth-child(5),.mk-team .mc-t th:nth-child(6),.mk-team .mc-t td:nth-child(6){text-align:left}
  .mk-team .mk-vacio{padding:0 16px 12px}
  @media (max-width:860px){ .mc-grid{grid-template-columns:minmax(0,1fr);gap:12px} }
  @media (max-width:600px){ .mc-res{flex-direction:column;align-items:flex-start} .mc-kv{width:100%;grid-template-columns:repeat(2,minmax(0,1fr));flex:none} .mc-t{font-size:13px} .mc-t th,.mc-t td{padding:4px 4px} .mc-fig{height:240px} .mk-fil{grid-template-columns:minmax(0,1fr) minmax(0,1fr)} .mk-fil #mf-q{grid-column:1/-1} }
  @media (max-width:480px){ .mc-tabs{grid-template-columns:repeat(2,minmax(0,1fr))} .mc-clin{width:100%} .mc-big{font-size:26px} .mc .mc-acts .btn{flex:1 1 auto} .mk-row{padding:8px 12px;gap:8px} }
  /* --- tarjeta Marcas más clara y calculadora más a mano --- */
  .mk-go{display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:8px;margin:0 0 12px}
  .mk-calc{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:12px;min-height:60px;padding:8px 12px;border-radius:12px;border:1px solid color-mix(in srgb,var(--accent) 40%,var(--line));background:color-mix(in srgb,var(--accent) 8%,var(--surface));color:var(--ink);font:inherit;text-align:left;cursor:pointer;transition:border-color .15s,background .15s}
  .mk-calc:hover{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 13%,var(--surface))}
  .mk-ci{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--accent);color:#fff}
  .mk-ct{display:flex;flex-direction:column;gap:1px;min-width:0}
  .mk-ct b{font-size:17px;font-weight:700;color:var(--accent)}
  .mk-ct small{font-size:13px;color:var(--muted);line-height:1.3}
  .mk-ci > b{font-size:20px;font-weight:700;line-height:1}
  /* «+ Marca»: el único botón de la app con relieve y degradado (lo pidió David, dic. 2026). Negro y azul en claro; blanco y azul en oscuro.
     El texto va siempre sobre la zona negra o blanca de la malla: el azul fuerte queda en las esquinas. */
  .mk-neu{--n-ink:#fff;--n-bd:#1D1D1B;--n-a:rgba(29,29,27,.28);--n-b:#fff;--n-c:rgba(255,255,255,.28);--n-d:rgba(0,0,0,.45);
    --n-bg:radial-gradient(95% 150% at 0% 0%,#4341EC 0,transparent 62%),radial-gradient(80% 140% at 100% 100%,#4341EC 0,transparent 58%),radial-gradient(60% 110% at 78% 0%,#2A2996 0,transparent 70%),#1D1D1B;
    grid-column:1/-1;display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 24px;border:1px solid var(--n-bd);border-radius:12px;background:var(--n-bg);color:var(--n-ink);font:inherit;font-size:17px;font-weight:700;cursor:pointer;
    box-shadow:5px 5px 12px var(--n-a),-5px -5px 12px var(--n-b),inset 1px 1px 1px var(--n-c);transition:box-shadow .15s}
  .mk-neu:hover{box-shadow:7px 7px 16px var(--n-a),-6px -6px 14px var(--n-b),inset 1px 1px 1px var(--n-c)}
  .mk-neu:active{box-shadow:inset 4px 4px 8px var(--n-d),inset -2px -2px 6px var(--n-c)}
  .mc-acts .mk-neu{min-height:48px}
  ${[":root[data-theme=\"dark\"] .mk-neu{", "@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]) .mk-neu{"].map((p, i) => `${p}--n-ink:#1D1D1B;--n-bd:#fff;--n-a:rgba(0,0,0,.6);--n-b:rgba(255,255,255,.07);--n-c:#fff;--n-d:rgba(29,29,27,.35);--n-bg:radial-gradient(70% 130% at 0% 0%,#8E8CF5 0,transparent 62%),radial-gradient(60% 120% at 100% 100%,#8E8CF5 0,transparent 60%),radial-gradient(60% 110% at 78% 0%,#D9D8FC 0,transparent 70%),#fff}${i ? "}" : ""}`).join("\n")}
  @media (prefers-reduced-motion:reduce){.mk-neu{transition:none}}
  /* cara del bloque Marcas y calculadora de % de RM */
  .mk-cfs{margin:0 0 12px}
  .mk-cf{display:flex;align-items:center;gap:12px;width:100%;min-height:44px;padding:4px 0;border:0;border-bottom:1px solid var(--line);background:none;color:var(--ink);font:inherit;font-size:15px;text-align:left;cursor:pointer}
  .mk-cf:last-child{border-bottom:0}
  .mk-cf span{flex:1;min-width:0;overflow-wrap:anywhere}
  .mk-cf small{font-size:13px;color:var(--muted)}
  .mk-cf b{flex:none;font-weight:700;font-variant-numeric:tabular-nums}
  .mk-cf:hover span{color:var(--accent)}
  .mk-cara .mk-go{margin:0}
  .mk-cara .mk-ct small{display:none}
  .prm-f{margin:8px 0 0;font-size:13px;color:var(--muted);line-height:1.4}
  .prm-f:empty{display:none}
  .prm-f b{color:var(--ink);font-size:15px}
  .prm-av{margin:8px 0 0;padding:8px 12px;border-radius:12px;background:var(--warn-soft);font-size:13px;line-height:1.4}
  .prm-seg{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
  .prm-seg button{min-height:52px;padding:4px 12px;border:1px solid color-mix(in srgb,var(--ink) 45%,var(--line));border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:600;text-align:left;cursor:pointer}
  .prm-seg small{display:block;font-size:13px;font-weight:500;color:var(--muted)}
  .prm-seg button[aria-pressed="true"]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 9%,var(--surface));color:var(--accent)}
  .prm-sl{display:flex;align-items:center;gap:8px}
  .prm-sl .btn{flex:none;width:44px;min-height:44px;padding:0;justify-content:center;font-size:20px}
  .prm-sl input{flex:1;height:44px;margin:0;accent-color:var(--accent);cursor:pointer}
  .prm-big{display:flex;align-items:center;gap:16px;margin:8px 0 4px;padding:12px 16px;border-radius:12px;background:var(--accent-soft)}
  .prm-big > b{flex:none;font-size:26px;line-height:1.1;font-variant-numeric:tabular-nums;color:var(--accent)}
  .prm-big > b small{font-size:15px}
  .prm-big > span{font-size:13px;line-height:1.45;color:var(--ink)}
  .prm-no{margin:12px 0 4px;font-size:15px;color:var(--muted)}
  .prm-t{border:1px solid var(--line);border-radius:12px;overflow:hidden;margin-top:12px}
  .prm-t > *{display:grid;grid-template-columns:56px minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:center;width:100%;padding:0 12px}
  .prm-th{min-height:36px;font-size:13px;color:var(--muted)}
  .prm-t button{min-height:44px;border:0;border-top:1px solid var(--line);background:none;color:var(--ink);font:inherit;font-size:15px;text-align:left;cursor:pointer;font-variant-numeric:tabular-nums}
  .prm-t button b small{font-size:13px;font-weight:500;color:var(--muted)}
  .prm-t button span:last-child{color:var(--muted)}
  .prm-t button[aria-pressed="true"]{background:var(--accent-soft);color:var(--accent)}
  .prm-t button[aria-pressed="true"] :is(small,span:last-child){color:inherit}
  .prm-t button:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
  .mk-rep{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:0 0 12px}
  .mk-rep > span{flex-basis:100%;font-size:13px;font-weight:600;color:var(--muted)}
  .mk-rb{display:inline-flex;align-items:center;gap:4px;min-height:44px;max-width:100%;padding:4px 12px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:600;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .mk-rb:hover{border-color:var(--accent);color:var(--accent)}
  .mk-rb small{font-size:13px;font-weight:600;color:var(--muted)}
  .mk-sp{display:block;color:var(--accent);margin:4px 0 0}
  .mk-cb{color:var(--warn);font-weight:600}
  .mk-rv{gap:0}
  .mk-rn > small{display:flex;flex-wrap:wrap;align-items:center;column-gap:4px}
  [data-card="marcas"] > .fh .mk-fhc{display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:0 12px;margin-right:4px;border-radius:999px;border:0;background:color-mix(in srgb,var(--accent) 12%,var(--surface));color:var(--accent);font:inherit;font-size:15px;font-weight:700;cursor:pointer;flex:none}
  [data-card="marcas"] > .fh .mk-fhc svg{width:18px;height:18px}
  [data-card="marcas"] > .fh .mk-fhc:hover{background:color-mix(in srgb,var(--accent) 20%,var(--surface))}
  .mc-stk{display:none}
  @media (max-width:767px){
    .mc-stk{display:flex;align-items:center;gap:12px;position:sticky;bottom:-16px;z-index:6;margin:12px -4px -16px;padding:8px 4px calc(16px + env(safe-area-inset-bottom));background:var(--surface);border-top:1px solid var(--line);box-shadow:none}
    .mc-stk-l{font-size:13px;color:var(--muted);line-height:1.2;max-width:6.5em}
    .mc-stk b{font-family:var(--f-num,inherit);font-size:26px;font-weight:700;color:var(--accent);white-space:nowrap}
    .mc-stk b small{font-size:.5em;color:var(--ink)}
    .mc-stk .btn{margin-left:auto;min-height:48px;padding:0 16px}
    .mc-stk{transition:opacity .15s,transform .15s}
    .mc-stk.off{opacity:0;transform:translateY(8px);pointer-events:none}
  }
  [data-card="marcas"] > .fh h2{flex:none;white-space:nowrap}
  .mk-rep{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-left:-4px;padding:0 4px 4px}
  .mk-rep::-webkit-scrollbar{display:none}
  .mk-rep{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 28px),transparent);padding-right:24px}
  .mk-rep > span{flex:none;flex-basis:auto;margin-right:4px}
  .mk-rb{flex:none;max-width:230px;display:inline-block;line-height:30px;padding:4px 12px}
  .mk-rb small{margin-left:4px}
  .mk-m1{white-space:nowrap}
  @media (max-width:560px){ [data-card="marcas"] > .fh:has(.mk-fhc) .fmeta{display:none} }
  @media (max-width:420px){ .mk-ct small{display:none} }
  `;
  document.head.appendChild(st);

  /* ======================================================================
     9 · EJERCICIOS DE TEST: «Nombre (test)» en Diseñar → en Registrar, «Apuntar marca» que va a sus Marcas
     (con el nombre sin «(test)», para que se sume a su historial). La marca guarda `sid` y `deTest`.
     ====================================================================== */
  const RX_T = /\s*\(\s*test\s*\)\s*/i;
  const esTest = it => RX_T.test(String((it && (it.alt || it.ejercicio)) || ""));
  const baseTest = it => String(it.alt || it.ejercicio || "").replace(RX_T, " ").replace(/\s+/g, " ").trim();
  const marcaTest = (s, it) => { const k = key(baseTest(it)); return Object.values(S.metrics || {}).filter(m => m && (m.testId === "RM" || m.testId === "MARCA") && m.sid === s.id && key(m.ejercicio) === k)
    .sort((a, b) => String(b.registrado || "").localeCompare(String(a.registrado || "")))[0] || null; };
  (function () { const st = document.createElement("style"); st.id = "mk-test-css"; st.textContent = `
    .mk-test{grid-column:1/-1;display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;margin:8px 0 4px;padding:8px 12px;border-radius:12px;border:1px dashed color-mix(in srgb,var(--accent) 55%,var(--line));background:color-mix(in srgb,var(--accent) 7%,var(--surface));color:var(--ink);font:inherit;text-align:left;cursor:pointer;min-height:56px}
    .mk-test.ok{border-style:solid;border-color:color-mix(in srgb,var(--ok,#0F6E56) 45%,var(--line));background:color-mix(in srgb,var(--ok,#0F6E56) 8%,var(--surface))}
    .mk-test .i{flex:none;font-size:20px;line-height:1}
    .mk-test .t{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;line-height:1.3}
    .mk-test .t b{font-size:15px}
    .mk-test .t small{font-size:13px;color:var(--muted)}
    .mk-test .go{flex:none;font-size:15px;font-weight:700;color:var(--accent)}
    .mk-test.ok .go{color:color-mix(in srgb,var(--ok,#0F6E56) 85%,var(--ink))}
    .mk-test .go{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:0 12px;border-radius:12px;border:1px solid currentColor;background:var(--surface)}
    @media (max-width:600px){ .mk-test{flex-wrap:wrap} .mk-test .t{flex:1 1 calc(100% - 40px)} .mk-test .go{flex-basis:100%;min-height:44px} }
    .mk-tdis{grid-column:1/-1;flex-basis:100%;margin:4px 0 0;padding:8px 8px;border-radius:12px;font-size:13px;line-height:1.35;background:color-mix(in srgb,var(--accent) 7%,transparent);color:var(--ink)}
    body.vis-reg .rbitems:not(.vr-items) .reg-item .mk-test{display:none}
    .mk-tdis.met{margin:4px 0 8px;width:100%;box-sizing:border-box}
    .lay-met .mk-tdis.met{color:#fff;background:rgba(255,255,255,.1)}
    .mk-tipos{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:4px!important}
    .mk-tipos span{font-size:13px!important;padding:0 4px;text-align:center}
    .mk-mmss{display:flex;align-items:center;gap:4px}.mk-mmss input{min-width:0;flex:1}.mk-mmss small{color:var(--muted);font-size:13px}
    .mk-ot{margin-top:12px}.mk-oth{margin:0 0 4px;font-size:13px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}
    #mq .mk-seg label>span{flex:1 1 auto;width:100%;box-sizing:border-box;border-color:color-mix(in srgb,var(--ink) 20%,var(--line))}
    @media (max-width:360px){ .mk-otr{grid-template-columns:1fr!important} }
    @media (max-width:340px){ .mk-tipos{grid-template-columns:repeat(3,minmax(0,1fr))!important} }`; document.head.appendChild(st); })();
  function cajaTest(s, it, bi, ii) {
    const m = marcaTest(s, it); const nm = baseTest(it);
    if (m) { let v, t; if (m.testId === "MARCA") { const o = normO(m); v = valTxt(o._v, o._t); t = UNI[o._t].t; } else { const n = norm(m); v = kgTxt(n._e); t = MET[n._met].t; }
      return `<button type="button" class="mk-test ok" data-act="mk-edit" data-id="${esc(m.id)}" aria-label="Cambiar la marca de ${esc(nm)}"><span class="i" aria-hidden="true">✓</span><span class="t"><b>Marca guardada: ${esc(v)}</b><small>${esc(t)} · ya está en sus Marcas como «${esc(nm)}»</small></span><span class="go">Cambiar</span></button>`; }
    return `<button type="button" class="mk-test" data-act="mk-test" data-b="${bi}" data-i="${ii}"><span class="i" aria-hidden="true">🏆</span><span class="t"><b>Test: apunta su marca</b><small>Kilos, tiempo, distancia, salto o reps. Va a sus Marcas como «${esc(nm)}»</small></span><span class="go">Apuntar marca</span></button>`;
  }
  if (typeof itemRegHtml === "function") itemRegHtml = (function (prev) {
    return function (s, b, bi, it, ii) {
      const h = prev(s, b, bi, it, ii); if (!h || !s || !s.clientId || !esTest(it) || (b && b.grupo === "metabolico")) return h;
      const box = cajaTest(s, it, bi, ii); const j = h.indexOf('<div class="ritools">');
      if (j >= 0) return h.slice(0, j) + box + h.slice(j);
      const k = h.lastIndexOf("</div>"); return k > 0 ? h.slice(0, k) + box + h.slice(k) : h + box;
    };
  })(itemRegHtml);
  if (typeof itemEditorHtml === "function") itemEditorHtml = (function (prev) {
    return function (data, scope, b, bi, it, ii) {
      const h = prev(data, scope, b, bi, it, ii); if (!h || (scope !== "session" && scope !== "template") || !esTest(it)) return h;
      const k = h.lastIndexOf("</div>"); if (k < 0) return h;
      const txt = b && b.grupo === "metabolico" ? `En el bloque metabólico no se apuntan marcas. Si quieres medirlo, ponlo en otro bloque.`
        : scope === "template" ? `En cada sesión con esta plantilla se podrá apuntar la marca en Registrar (kilos, tiempo, distancia, salto o reps). Irá a las Marcas del cliente como «${esc(baseTest(it))}».` : `En Registrar podrás apuntar su marca (kilos, tiempo, distancia, salto o reps). Irá a sus Marcas como «${esc(baseTest(it))}».`;
      const p = b && b.grupo === "metabolico" ? `<p class="mk-tdis met">ℹ️ ${txt}</p>` : `<p class="mk-tdis">🏆 <b>Ejercicio de test.</b> ${txt}</p>`;
      return b && b.grupo === "metabolico" ? h + p : h.slice(0, k) + p + h.slice(k); // la línea metabólica es una fila: el aviso va debajo
    };
  })(itemEditorHtml);
  A["mk-test"] = el => {
    const s = S.draft && S.draft.data; if (!s) return; const it = ((s.bloques[+el.dataset.b] || {}).items || [])[+el.dataset.i]; if (!it) return;
    // la serie con más carga: de ahí salen kg, reps y RIR
    const sets = it.sets || []; let k = -1, kg = null;
    sets.forEach((v, x) => { const n = numOf(v); if (n !== null && (kg === null || n > kg)) { kg = n; k = x; } });
    // sin kilos por serie: ¿qué se mide? Manda lo apuntado a mano («Resultado»); si no, lo pautado
    if (kg === null) {
      const real = String(it.real || "").trim(); const paut = `${it.series || ""} × ${it.reps || ""} ${it.carga || ""}`;
      const tipoDe = t => /\d\s*cm\b/i.test(t) ? "cm" : /\d\s*(m|metros?)\b/i.test(t) ? "m" : /\d\s*(["″'′]|s\b|seg|min)|\d\s*:\s*\d/i.test(t) ? "tiempo" : /\d\s*kg/i.test(t) ? "fuerza" : /\d\s*reps?\b/i.test(t) ? "reps" : "";
      const nom = baseTest(it); const alt = (it.med || []).map(x => numOf(x && x.h)).filter(x => x !== null); // K-Deltas: la mejor altura
      const tipo = alt.length ? "cm" : tipoDe(real) || tipoDe(paut) || (numOf(it.carga) !== null ? "fuerza" : /salt|jump|cmj|\bsj\b|abalakov|brinco/i.test(nom) ? "cm" : /plancha|plank|isom|colgad|hang|wall ?sit|sentadilla isom/i.test(nom) ? "tiempo" : "reps");
      if (tipo !== "fuerza") {
        const n1 = x => { const r = String(x || "").match(/\d+(?:[.,]\d+)?/); return r ? r[0] : ""; }; const pre = { tipo, val: "", min: "", seg: "" };
        if (alt.length) pre.val = String(Math.max(...alt)).replace(".", ",");
        else if (real && tipoDe(real) !== "fuerza") { if (tipo === "tiempo") { const mm = real.match(/(\d+)\s*[:'′]\s*(\d+(?:[.,]\d+)?)/), mi = real.match(/(\d+(?:[.,]\d+)?)\s*min/i);
            if (mm) { pre.min = mm[1]; pre.seg = mm[2]; } else if (mi) pre.min = mi[1]; else pre.seg = n1(real); } else pre.val = n1(real); }
        const u = otras(s.clientId).filter(o => o._k === key(baseTest(it)) && o._t === tipo).pop(); pre.mejor = u ? u._mej : "mas";
        const fecha0 = s.fecha && s.fecha <= hoy() ? s.fecha : hoy();
        abrirMq({ cid: s.clientId, ej: baseTest(it), pre: { ...pre, fecha: fecha0, sid: s.id, nota: "Test en sesión" } }); return;
      }
    }
    if (kg === null) { const c = numOf(it.carga); if (c !== null) kg = c; } // sin series (movilidad, metabólico…): la carga pautada
    const reps = intOf(it.reps) || 1;
    const esc0 = k >= 0 ? String((it.rir || [])[k] ?? "").trim() : ""; let rir = numOf(esc0);
    if (rir !== null && typeof escalaOf === "function" && escalaOf(it) === "RPE") rir = rir >= 5 && rir <= 10 ? 10 - rir : null; // RPE 10 = RIR 0; un RPE raro no se usa
    const met = reps <= 1 && !rir ? "real" : "rir";
    const fecha = s.fecha && s.fecha <= hoy() ? s.fecha : hoy();
    abrirMq({ cid: s.clientId, ej: baseTest(it), pre: { met, kg: kg === null ? "" : String(kg).replace(".", ","), reps, rir: rir === null ? 0 : rir, fecha, sid: s.id, nota: k >= 0 ? `Test en sesión · S${k + 1}` : "Test en sesión" } });
  };

  window.DMmarcas = { cara, abrirPrm, esTest, baseTest, marcaTest, abrir, abrirMq, marcas, insignia, calcA, calcB, calcC, calcD, logroHito, EX, TR };
})();
