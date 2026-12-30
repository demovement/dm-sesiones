/* ============================================================
   DE MOVEMENT book · ejercicios.js — biblioteca de ejercicios (vista `ejercicios`, menú de cuenta › Trabajo)
   Reúne solo lo que ya existe: los ejercicios de sesiones y plantillas y el catálogo (`config.catalogo`, sin `ejOcultos`).
   Cada uno se clasifica solo (`propuesta`: por su nombre, su bloque y su patrón) en siete apartados (`DIM`): posición inicial, tipo,
   material, patrón, región, músculo y lesión (esta nunca es automática: la decide el equipo). Lo que corrige una persona se guarda en la colección `ejercicios`
   = {id, nombre, f: {pos, tipo, mat, pat, reg, mus, les}, nota, video, por, actualizada}: en `f` solo van los apartados corregidos, el resto
   sigue siendo automático. No toca las sesiones ni las plantillas.
   Unificar (cualquiera del equipo): `cambia(viejos, nuevo)` pone el nombre elegido en sesiones, plantillas y marcas, y deja en la ficha del
   nombre viejo `unido` = nombre nuevo (alias: `fin()`), así no vuelve a salir aunque esté en Smart Groups. «Repetidos» los propone (`grupos()`:
   mismas palabras o abreviaturas, `SIN`, o una errata); «Son distintos» va a `config.ejNoDup`. Borrar: solo admins (`ej-del`; base de datos, sección 9).
   Opciones que añade el equipo: `config.ejOpciones` = {tipo: [nombres], …, les: [{n, z}]}. «Por lesión» usa las condiciones y el criterio de
   index.html (`ZONA_COND`, `COND_GUIA`) y propone ejercicios ya hechos por clientes con esa condición. De Smart Groups solo lee los nombres.
   Estado `S.ejh` (no se guarda). Se carga tras buscar.js. Quitarlo de index.html quita la pantalla; los datos guardados se quedan.
   ============================================================ */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined" || typeof ejKey !== "function") return;
  const X = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
  const F = {}, SG = {}; let oyendo = false, L = null, E = null, DUP = null, U = null; // F = fichas guardadas por clave; L = lista ya clasificada; E = lo que se está editando
  const nuevoEstado = () => ({ m: "pos", l: "", q: "", d: "tipo", f: { pos: [], tipo: [], mat: [], pat: [], reg: [], mus: [], les: [] }, ab: {} }); // m = por posición | por lesión; l = lesión abierta
  S.ejh = nuevoEstado();

  /* ---------- apartados ---------- */
  // Posiciones, del suelo a la barra: [id, nombre, otras formas de llamarla, dibujo (suelo en y=52)]
  const POS = [
    ["supino", "Supino", "boca arriba tumbado", '<circle cx="9" cy="46" r="5"/><path d="M17 50h23l8-14 7 16"/>'],
    ["prono", "Prono", "boca abajo tumbado", '<circle cx="10" cy="39" r="5"/><path d="M16 45l13 5h28M18 46l-3 6h9"/>'],
    ["lateral", "De lado", "decubito lateral side lying", '<circle cx="12" cy="28" r="5"/><path d="M17 34l21 14 19 4M19 36l-2 16h9"/>'],
    ["cuadrupedia", "Cuadrupedia", "cuatro apoyos", '<circle cx="9" cy="28" r="5"/><path d="M17 32h25v20h14M19 32v20"/>'],
    ["plancha", "Plancha", "plank", '<circle cx="10" cy="26" r="5"/><path d="M17 31l39 21M20 33v19"/>'],
    ["sit", "Sit", "sentado sedestacion", '<circle cx="29" cy="13" r="5"/><path d="M29 21v17h16v14"/><path class="ap" d="M17 41h18M20 41v11M32 41v11"/>'],
    ["kneel", "Kneel", "de rodillas arrodillado", '<circle cx="28" cy="13" r="5"/><path d="M28 21v31h16M28 25l8 10"/>'],
    ["caballero", "Half kneel", "caballero media rodilla", '<circle cx="32" cy="13" r="5"/><path d="M32 21v31h15M32 36H18v16"/>'],
    ["stand", "Stand", "de pie bipedestacion", '<circle cx="32" cy="7" r="5"/><path d="M32 15v18l-6 19M32 33l6 19M24 31l8-13 8 13"/>'],
    ["asimetrica", "Asimétrica", "asimetric split tandem zancada", '<circle cx="31" cy="8" r="5"/><path d="M31 16v18l-13 4v14M31 34l11 10 11 8"/>'],
    ["una", "Una pierna", "monopodal single leg unipodal", '<circle cx="31" cy="7" r="5"/><path d="M31 15v37M31 33l12 4-2 11M23 30l8-12 8 12"/>'],
    ["colgado", "Colgado", "hang barra suspension", '<circle cx="32" cy="14" r="5"/><path d="M20 4l3 15 9 4 9-4 3-15M32 23v14l-4 11M32 37l4 11"/><path class="ap" d="M14 3h36"/>']
  ];
  const extra = k => ((conf().ejOpciones || {})[k] || []).map(x => typeof x === "string" ? x : x.n);
  const PS = () => [...POS, ...extra("pos").map(n => [n, n, "", '<path class="ap" d="M22 52V26a10 10 0 0 1 20 0v26" stroke-dasharray="4 7"/>'])]; // las añadidas no tienen dibujo propio
  const TIPO = ["Movilidad", "Respiración", "Activación", "Fuerza", "Isometría", "Potencia", "Plyo", "Equilibrio", "Metabólico"];
  const PAT = PATRONES.filter(p => p !== "Plyo" && p !== "Patrón respiratorio"); // esos dos ya son un tipo
  const MAT = [["Barra", /barbell|\bbarra\b|trap ?bar|hexagonal|press banca(?!.*(dmbl|mancuern))/], ["Mancuerna", /dmbl|dumbbell|mancuern|\bdb\b/], ["Kettlebell", /\bkb\b|kettle|goblet(?!.*dmbl)|swing/], ["Disco", /\bdisco\b/], ["Landmine", /landmine/], ["Viking", /viking/],
    ["Polea", /polea|cable|jalon|pallof/], ["Banda", /\bband|goma|\bgb\b/], ["Fvit", /fvit/], ["TRX", /\btrx\b/], ["Balón", /med ?ball|medicinal|wall ?ball|slam ?ball/], ["Fitball", /fit ?ball/], ["Pica", /\bpica\b/], ["Cajón o step", /cajon|\bcaja\b|\bbox\b|step.?up/], ["Banco", /\bbanco\b|press banca|bench press|hip.?thrust/], ["Pared", /pared|\bwall (sit|slide)/],
    ["Foam roller", /foam|roller/], ["Superficie inestable", /bosu|inestable/], ["Deslizadores", /slider|desliz/], ["Máquina", /prensa|leg press|maquina/], ["Ergómetro o bici", /ergo|\bbici|skierg|rowerg|assault/], ["Peso corporal", /peso corporal|\bbw\b|air squat/]];
  const LES = () => { const V = new Map(); Object.entries(ZONA_COND).forEach(([z, L]) => L.forEach(n => { if (!V.has(n)) V.set(n, z); })); V.set("Parkinson", "Neurológicas"); ((conf().ejOpciones || {}).les || []).forEach(x => V.set(x.n, x.z || "Otras")); return V; }; // nombre → zona
  const BASE = { pos: POS.map(p => p[0]), tipo: TIPO, mat: MAT.map(m => m[0]), pat: PAT, reg: ARTIC, mus: MUSC };
  const DIM = [["pos", "Posición"], ["tipo", "Tipo"], ["mat", "Material"], ["pat", "Patrón"], ["reg", "Región"], ["mus", "Músculo"], ["les", "Lesión"]];
  const ops = k => k === "les" ? [...LES().keys()] : [...BASE[k], ...extra(k)];
  const LARGO = { pos: "Posición inicial", tipo: "Tipo", pat: "Patrón de movimiento", reg: "Región", mus: "Musculatura", mat: "Material", les: "Lesiones y patologías" };
  const nom = (k, v) => { if (k !== "pos") return v; const p = POS.find(x => x[0] === v); return p ? p[1] : v; };
  const dib = (id, cls) => { const p = PS().find(x => x[0] === id); return `<svg class="ejh-fig ${cls || ""}" viewBox="0 0 64 54" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p ? p[3] : '<path class="ap" d="M22 52h20" stroke-dasharray="3 7"/>'}</svg>`; };

  /* ---------- clasificación automática ---------- */
  // Se prueba en orden: gana la primera. Lo que va entre paréntesis en el nombre, «(kneel) …», manda sobre el resto.
  const RPOS = [
    ["caballero", /caballero|half.?kneel|medio arrodill|media rodilla/], ["lateral", /side ?lying|decubito lateral|de lado|\bclam|copenhag|side plank|plancha lateral|open book/],
    ["cuadrupedia", /cuadrup|quadrup|bird ?dog|cat ?cow|beast|cuatro apoyos/], ["prono", /\bprono?\b|\bprone\b|boca abajo|superman|crocodile|seal row/],
    ["supino", /supin|boca arriba|tumbad|dead ?bug|floor press|puente|bridge|hip.?thrust|crunch|hollow|press banca|bench press|banco inclinado/],
    ["colgado", /dominad|\bpull ?up|chin ?up|colgad|\bhang(ing)?\b(?! clean)/], ["una", /single.?leg|monopodal|unipodal|una pierna|\bsl\b|\bsldl\b|airplane|pistol/],
    ["asimetrica", /split|bulgar|zancad|lunge|step.?up|asimetr|asimetric|tandem|skater/], ["stand", /wall sit|med ball chest pass de pie/],
    ["sit", /\bsit\b|sentad[oa]s?\b|sedest|seated|prensa|leg press|jalon|slump|ergometro|rowerg|\bbici|assault|90 hip|leg ext/], ["kneel", /kneel|rodillas|nordic/],
    ["plancha", /plank|plancha|push.?up|flexiones|burpee|mountain climb|renegade|rollout|gusano/],
    ["stand", /\bstand|de pie|bipedest|squat|sentadilla|\brdl\b|peso muerto|deadlift|\bdl\b|trap ?bar|swing|press militar|\boh\b|overhead|carry|farmer|pallof|face ?pull|remo|\brow\b|pogo|jump|salto|\bcmj\b|bound|band walk|marcha|caminar|med ?ball|clean|snatch|thruster|wall ?ball|decel|desaceler|skierg|landmine|mid.thigh|high pull|carrera|equilibrio|\bsq\b|\bcurl\b(?!.*femoral)|ext tri|elevacion|push press|anti.?rot|monster walk|desp\.? ?(ltl|frontal)|botes|pases|battle rope|front stack|\bpu(sh|ll) [hv]\b/]
  ];
  const posDe = t => { const par = (t.match(/\(([^)]*)\)/g) || []).join(" "); for (const x of [par, t]) if (x) { const r = RPOS.find(p => p[1].test(x)); if (r) return [r[0]]; } return []; };
  const REG = { "Cuádriceps": ["Rodilla"], "Glúteos": ["Cadera"], "Isquios": ["Cadera", "Rodilla"], "Aductores": ["Cadera"], "Flexores de cadera": ["Cadera"], "Gemelos": ["Tobillo"], "Tibial y pie": ["Tobillo", "Pie"], "Core": ["Columna lumbar"], "Lumbar": ["Columna lumbar"], "Pectoral": ["Hombro"], "Dorsal": ["Hombro"], "Espalda alta": ["Escápula"], "Serrato": ["Escápula"], "Manguito rotador": ["Hombro"], "Deltoides": ["Hombro"], "Bíceps": ["Codo"], "Tríceps": ["Codo"], "Antebrazo": ["Muñeca y mano"], "Cuello": ["Columna cervical"] };
  const GR = { movilidad: "Movilidad", activacion: "Activación", potencia: "Potencia", fuerza: "Fuerza", complementario: "Fuerza", metabolico: "Metabólico" };
  // abreviaturas del equipo que el resto de la app no conoce: [expresión, patrón, músculo]
  const ABR = [[/\bpush h\b|chest pass|add pec|floor press/, "Empuje", "Pectoral"], [/\bpush (oh|v)\b/, "Empuje", "Deltoides"], [/\bpull h\b|remo h\b|seal row/, "Tracción", "Espalda alta"], [/\bpull v\b|pullover/, "Tracción", "Dorsal"]];
  const orden = (k, V) => ops(k).filter(v => V.includes(v));

  // De dónde viene en Smart Groups («Bisagra de cadera|GLOBAL», «Potencia|Empuje_H», «Tabata|MMSS»…) → tipo y patrón
  const deSG = k => { const [a, b] = String(k || "").split("|"), t = { Potencia: "Potencia", Deceleracion: "Plyo", Metabolico: "Metabólico", Tabata: "Metabólico", Activacion: "Activación", Movilidad: "Movilidad" }[a] || "Fuerza", p = normName(t === "Fuerza" ? a : b || "");
    return [t, /triple/.test(p) ? "Triple flexión" : /bisagra/.test(p) ? "Bisagra" : /empuj/.test(p) ? "Empuje" : /tracc/.test(p) ? "Tracción" : ""]; };
  function propuesta(e) {
    const t = normName(e.nombre), n = Object.values(e.gr).reduce((a, b) => a + b, 0), T = new Set();
    Object.entries(e.gr).forEach(([g, c]) => { if (GR[g] && c >= n / 4) T.add(GR[g]); }); // un uso suelto en otro bloque no cuenta
    const sg = e.sg.map(deSG); if (!n) sg.forEach(x => T.add(x[0]));
    if (/pogo|\bhops?\b|\bcmj\b|salto|jump|bound|plyo|pliom|decel|desaceler|landing|absorcion/.test(t) || e.plyo) { T.add("Plyo"); T.delete("Potencia"); }
    if (/respir|breath|diafrag/.test(t)) T.add("Respiración");
    if (/isom|wall sit|plank|plancha|\bhold\b|contra pines|mid.thigh/.test(t)) T.add("Isometría");
    if (/equilibrio|tandem|monopodal/.test(t)) T.add("Equilibrio");
    const partes = [...e.pat].flatMap(splitPat), abr = ABR.find(x => x[0].test(t)), soloMov = T.size && [...T].every(x => x === "Movilidad" || x === "Respiración");
    let pat = [...e.pat].filter(patValid).flatMap(splitPat).map(canonPat).filter(Boolean);
    if (!pat.length && !soloMov) { const p = abr ? abr[1] : patOfTxt(e.nombre); if (p) pat = [p]; else if (partes.length === 1) { const q = patOfTxt(partes[0]); if (q) pat = [q]; } if (!pat.length) pat = sg.map(x => x[1]).filter(Boolean); }
    let mus = partes.map(p => MFLAT.some(m => normName(m) === normName(p)) || MUSC.some(m => normName(m) === normName(p)) ? muscleGroupOf(p) : null).filter(Boolean);
    if (!mus.length && !soloMov) { const m = musOf(e.nombre); if (m) mus = Object.entries(m.m).filter(x => Number(x[1]) >= 1).map(x => x[0]); else if (abr) mus = [abr[2]]; }
    let reg = partes.map(p => ARTIC.find(a => normName(a) === normName(p))).filter(Boolean);
    if (!reg.length) reg = ARTIC.filter(a => new RegExp("\\b" + normName(a) + "\\b").test(t)); if (!reg.length && /torac/.test(t)) reg = ["Columna torácica"]; if (!reg.length) reg = mus.flatMap(m => REG[m] || []);
    return { pos: posDe(t), tipo: orden("tipo", [...T]), pat: orden("pat", pat), reg: orden("reg", reg), mus: orden("mus", mus), mat: MAT.filter(m => m[1].test(t)).map(m => m[0]), les: [] };
  }
  const METS = new Set(METODOS.map(m => ejKey(m[0])));
  function lista() {
    if (L) return L; DUP = null; const M = new Map(), fuera = new Set((conf().ejOcultos || []).map(ejKey));
    const pon = (n, it, b, s, t, g) => { n = fin(String(n || "").trim()); const k = ejKey(n); if (!k || !/[a-zñ]{3}/.test(k) || n.length > 90 || METS.has(k) || fuera.has(k)) return; let e = M.get(k); if (!e) M.set(k, e = { k, nombre: n, gr: {}, pat: new Set(), ses: [], tpl: [], sg: [], plyo: false });
      if (b && b.grupo) e.gr[b.grupo] = (e.gr[b.grupo] || 0) + 1; if (it && it.patron) e.pat.add(it.patron); if (it && isPlyo(it)) e.plyo = true; if (s && !e.ses.includes(s)) e.ses.push(s); if (t && !e.tpl.includes(t)) e.tpl.push(t); if (g) e.sg.push(g); };
    const cada = (o, f) => (o.bloques || []).forEach(b => (b.items || []).forEach(it => it.tab ? (it.tab.ej || []).forEach((n, i) => f({ ...it, ejercicio: n, alt: i ? "" : it.alt }, b)) : f(it, b))); // Tabata: cada ejercicio por su nombre
    Object.values(S.sessions).forEach(s => cada(s, (it, b) => { pon(it.ejercicio, it, b, !it.alt && !it.noHecho && s.estado === "hecha" ? s : null); if (it.alt) pon(it.alt, null, b, s.estado === "hecha" && !it.noHecho ? s : null); }));
    Object.values(S.templates || {}).forEach(t => cada(t, (it, b) => pon(it.ejercicio, it, b, null, t)));
    const BG = window.DMsgMotor ? DMsgMotor.LIBRARY : {}; Object.keys(BG).forEach(k => BG[k].forEach(n => pon(n, null, null, null, null, k))); Object.values(SG).forEach(x => pon(x.name, null, null, null, null, x.key || "Fuerza"));
    (conf().catalogo || []).forEach(n => { pon(n); const e = M.get(ejKey(n)); if (e && !unida(n)) e.nombre = String(n).trim(); });
    Object.values(F).forEach(d => { if (!d.unido) pon(d.nombre); });
    L = [...M.values()].map(e => { const d = F[idDe(e.k)] || null, p = propuesta(e); return { ...e, d, p, f: { ...p, ...(d && d.f || {}) } }; }).sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }));
    L.forEach(e => { e.txt = ejKey([e.nombre, ...DIM.flatMap(([k]) => e.f[k].map(v => k === "pos" ? (PS().find(p => p[0] === v) || []).slice(1, 3).join(" ") : v)), e.d && e.d.nota || ""].join(" ")); });
    return L;
  }
  const idDe = k => k.replace(/ /g, "-").replace(/ñ/g, "n~").slice(0, 100);
  const unida = n => { const d = F[idDe(ejKey(n))]; return d && d.unido || ""; };
  const fin = n => { for (let i = 0, u; i < 9 && (u = unida(n)); i++) n = u; return n; }; // nombre con el que ha quedado

  /* ---------- repetidos ---------- */
  // formas distintas de escribir lo mismo: [expresión sobre el nombre ya sin tildes ni signos, palabra común]
  const SIN = [[/\b(half kneel(ing)?|caballero|media rodilla)\b/g, "caballero"], [/\b(kneeling|de rodillas|arrodillad[oa])\b/g, "kneel"], [/\b(boca arriba|supine)\b/g, "supino"], [/\b(boca abajo|prone)\b/g, "prono"], [/\b(side lying|decubito lateral|de lado)\b/g, "delado"], [/\b(de pie|standing|bipedestacion)\b/g, "stand"], [/\b(sentad[oa]|seated|sedestacion)\b/g, "sit"], [/\b(cuadrupedia|cuadrup|quadruped)\b/g, "cuadrupedia"],
    [/\b(dmbls?|dumbbells?|db|mancuernas?)\b/g, "dmbl"], [/\b(barbell|barra)\b/g, "barra"], [/\b(kettlebells?|kettle|kb|pesa rusa)\b/g, "kb"], [/\b(polea|cable)\b/g, "polea"], [/\b(bandas?|bands?|gomas?|gb)\b/g, "banda"], [/\b(med ball|balon medicinal)\b/g, "medball"], [/\b(trap bar|barra hexagonal|hexagonal)\b/g, "hexagonal"],
    [/\b(single leg|(a )?(una|1) pierna|monopodal|unipodal|sl)\b/g, "sl"], [/\b(single arm|one arm|(a )?(un|1) brazo|sa)\b/g, "sa"], [/\b(bilateral|bilat)\b/g, "bilat"], [/\b(horizontal)\b/g, "h"], [/\b(vertical)\b/g, "v"], [/\b(overhead)\b/g, "oh"],
    [/\b(bench press|press (de )?banca)\b/g, "pressbanca"], [/\b(push ups?|flexion(es)?( de brazos)?)\b/g, "pushup"], [/\b(pull ups?|dominadas?)\b/g, "dominada"], [/\b(bulgarian split squat|(sentadilla|zancada) bulgara|bulgara|bulgarian)\b/g, "bulgara"], [/\b(sentadillas?|squats?|sq)\b/g, "squat"],
    [/\b(peso muerto rumano|romanian deadlift|rdl)\b/g, "rdl"], [/\b(peso muerto|deadlift|dl)\b/g, "dl"], [/\b(side plank|plancha lateral)\b/g, "sideplank"], [/\b(planks?|planchas?)\b/g, "plank"], [/\b(remos?|rows?)\b/g, "remo"], [/\b(zancadas?|lunges?)\b/g, "lunge"], [/\b(puente (de )?gluteos?|glute bridge)\b/g, "glutebridge"], [/\b(saltos?|jumps?)\b/g, "salto"], [/\b(isometric[oa]s?|isometria|isom?)\b/g, "iso"], [/\b(asistid[oa]s?|assisted)\b/g, "asistida"], [/\bups\b/g, "up"]];
  const VACIAS = new Set("con de del en el la los las al y para por un una the with to and".split(" ")), PAL = new Map();
  const palabras = n => { let P = PAL.get(n); if (!P) { let t = ejKey(n); SIN.forEach(([a, b]) => { t = t.replace(a, b); }); P = [...new Set(t.split(" ").filter(w => w && !VACIAS.has(w)).map(w => w.length > 4 ? w.replace(/s$/, "") : w))].sort(); PAL.set(n, P); } return P; };
  const CONTR = [[/^abd/, /^ad/], [/^inv/, /^ev/], [/^int/, /^ext/], [/^supi/, /^prona/], [/^flex/, /^ext/], [/^ante/, /^post/]]; // se escriben parecido y son lo contrario
  const errata = (a, b) => { const m = Math.min(a.length, b.length); if (m < 5 || /\d/.test(a + b) || a === "a" + b || b === "a" + a || CONTR.some(([x, y]) => x.test(a) && y.test(b) || x.test(b) && y.test(a))) return false; const t = m >= 8 ? 2 : 1; return lev(a, b, t) <= t; };
  const parte = L2 => L2.map(e => e.k).sort();
  function grupos() { // [[ejercicios que parecen el mismo]], sin los que el equipo ha dicho que son distintos
    const T = lista(); if (DUP) return DUP; const no = new Set(conf().ejNoDup || []), pa = new Map(T.map(e => [e.k, e.k])), raiz = k => { while (pa.get(k) !== k) k = pa.get(k); return k; };
    const une = (a, b) => { if (!no.has(parte([a, b]).join("|"))) pa.set(raiz(a.k), raiz(b.k)); }, mete = (M, k, v) => { if (!M.has(k)) M.set(k, []); M.get(k).push(v); };
    const I = new Map(), J = new Map(), H = new Map();
    T.forEach(e => { const P = palabras(e.nombre); if (!P.length) return; mete(I, P.join(" "), e); mete(J, e.k.replace(/ /g, ""), e); P.forEach((w, i) => { if (w.length > 4) mete(H, P.length + "|" + P.filter((_, j) => j !== i).join(" "), [e, w]); }); });
    const todos = (M, f) => M.forEach(V => { for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) f(V[i], V[j]); });
    todos(I, une); todos(J, une); todos(H, ([a, x], [b, y]) => { if (a !== b && x !== y && errata(x, y)) une(a, b); });
    const G = new Map(); T.forEach(e => mete(G, raiz(e.k), e));
    return DUP = [...G.values()].filter(V => V.length > 1).map(V => V.sort((a, b) => peso(b) - peso(a))).sort((a, b) => b.reduce((n, e) => n + peso(e), 0) - a.reduce((n, e) => n + peso(e), 0));
  }
  const peso = e => e.ses.length + e.tpl.length;
  const usos = e => [e.ses.length && `hecho ${veces(e)}`, e.tpl.length && `en ${e.tpl.length} ${e.tpl.length === 1 ? "plantilla" : "plantillas"}`, e.sg.length && "en Smart Groups"].filter(Boolean).join(", ").replace(/^./, c => c.toUpperCase()) || "Sin usar";
  function repes() {
    const G = grupos(), n = S.ejh.nd || 12;
    return `<div class="ejh-n"><p role="status">${G.length ? "Se escriben casi igual. Decide si son el mismo ejercicio." : ""}</p><button type="button" class="ejh-l" data-act="ejh-un">Unificar otros ejercicios</button></div>${G.slice(0, n).map((V, i) => `<section class="ejh-u" aria-label="${esc(V[0].nombre)}"><ul>${V.map(e => `<li><b>${esc(e.nombre)}</b><small>${esc(usos(e))}</small></li>`).join("")}</ul><div><button type="button" class="btn" data-act="ejh-un" data-i="${i}">Unificar</button><button type="button" class="ejh-l" data-act="ejh-nou" data-i="${i}">Son distintos</button></div></section>`).join("") || vacio("No hay ejercicios que parezcan repetidos.")}${G.length > n ? `<button type="button" class="ejh-l" data-act="ejh-umas">Ver los ${G.length}</button>` : ""}`;
  }
  // hoja de unificar: U = {sel: claves, keep: clave que se queda, q}
  const cuantos = K => { const s = new Set(K), f = o => (o.bloques || []).some(b => (b.items || []).some(it => (it.tab ? it.tab.ej || [] : [it.ejercicio]).some(x => x && s.has(ejKey(x))) || it.alt && s.has(ejKey(it.alt)))); return [Object.values(S.sessions).filter(f).length, Object.values(S.templates || {}).filter(f).length, Object.values(S.metrics || {}).filter(m => m && m.ejercicio && s.has(ejKey(m.ejercicio))).length]; };
  const frase = N => { const P = [[N[0], "sesión", "sesiones"], [N[1], "plantilla", "plantillas"], [N[2], "marca", "marcas"]].filter(x => x[0]).map(x => `${x[0]} ${x[0] === 1 ? x[1] : x[2]}`); return P.length > 1 ? P.slice(0, -1).join(", ") + " y " + P[P.length - 1] : P[0] || ""; };
  function cuerpoU() {
    const V = U.sel.map(de).filter(Boolean), W = ejKey(U.q).split(" ").filter(Boolean), R = W.length ? lista().filter(e => !U.sel.includes(e.k) && W.every(w => e.txt.includes(w))).slice(0, 8) : [];
    const k = de(U.keep), otros = V.filter(e => e.k !== U.keep), N = otros.length ? frase(cuantos(otros.map(e => e.k))) : "";
    $("#ejh-uv").innerHTML = V.length ? `<fieldset><legend>¿Con qué nombre os quedáis?</legend>${V.map(e => `<div class="ejh-uf"><label class="ejh-ck"><input type="radio" name="ejh-k" value="${esc(e.k)}" ${e.k === U.keep ? "checked" : ""}><span><b>${esc(e.nombre)}</b><small>${esc(usos(e))}</small></span></label><button type="button" class="ejh-x" data-act="ejh-uq" data-v="${esc(e.k)}" aria-label="Quitar ${esc(e.nombre)} de la lista">${X}</button></div>`).join("")}</fieldset>` : "";
    $("#ejh-ur").innerHTML = R.map(e => `<button type="button" class="ejh-i" data-act="ejh-ua" data-v="${esc(e.k)}"><b>${esc(e.nombre)}</b><small>${esc(usos(e))}</small></button>`).join("") || (W.length ? `<p class="ejh-m">Ningún otro ejercicio coincide.</p>` : "");
    $("#ejh-ut").innerHTML = k && otros.length ? `${otros.map(e => `«${esc(e.nombre)}»`).join(", ")} ${otros.length === 1 ? "pasa" : "pasan"} a llamarse <b>${esc(k.nombre)}</b>${N ? ` en ${N}, y su histórico queda junto` : ""}.${otros.some(e => e.sg.length) ? " En la pestaña Grupos no cambia nada." : ""}` : "Elige al menos dos ejercicios.";
    $("#modal [data-act=ejh-uok]").disabled = !(k && otros.length);
  }
  function abreU(sel) {
    U = { sel: sel.slice(), keep: sel[0] || "", q: "" };
    modal(`<div class="ejh-e"><h2>Unificar ejercicios</h2><div id="ejh-uv"></div><label class="f">${sel.length > 1 ? "Añadir otro" : "Busca los que son el mismo"}<input type="search" id="ejh-uqs" placeholder="Buscar ejercicio" autocomplete="off"></label><div id="ejh-ur"></div><p class="ejh-m" id="ejh-ut" role="status"></p>
      <div class="row ejh-pie"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="ejh-uok">Unificar</button></div></div>`);
    cuerpoU(); if (matchMedia("(pointer:coarse)").matches && document.activeElement) document.activeElement.blur();
  }
  /* Cambia `viejos` por `nuevo` en sesiones, plantillas, marcas y catálogo. Devuelve {n: [sesiones, plantillas, marcas], mal, deshacer} */
  async function cambia(viejos, nuevo) {
    nuevo = String(nuevo || "").trim().replace(/\s+/g, " "); const kn = ejKey(nuevo), K = new Set(viejos.map(ejKey)), estaba = !!de(kn); if (!kn || !K.size) return null; const C = [], n = [0, 0, 0]; let mal = 0;
    const doc = (t, i) => (t === "sessions" ? S.sessions : t === "templates" ? S.templates : S.metrics)[i];
    const mira = (t, i, o, c, sitio) => { if (o[c] && K.has(ejKey(o[c])) && o[c] !== nuevo) { C.push({ t, i, c, sitio, v: o[c] }); o[c] = nuevo; return true; } return false; };
    const enBloques = (t, o) => { let si = false; (o.bloques || []).forEach((b, bi) => (b.items || []).forEach((it, ii) => { if (it.tab) (it.tab.ej || []).forEach((_, k) => { if (mira(t, o.id, it.tab.ej, k, [bi, ii, 1])) { it.ejercicio = it.tab.ej.filter(Boolean).join(" + "); si = true; } }); else if (mira(t, o.id, it, "ejercicio", [bi, ii])) si = true; if (mira(t, o.id, it, "alt", [bi, ii])) si = true; })); return si; };
    const P = []; Object.values(S.sessions).forEach(s => { if (enBloques("sessions", s)) { s.actualizada = new Date().toISOString(); n[0]++; P.push(["sessions", s]); } });
    Object.values(S.templates || {}).forEach(t => { if (enBloques("templates", t)) { n[1]++; P.push(["templates", t]); } }); Object.values(S.metrics || {}).forEach(m => { if (m && mira("metrics", m.id, m, "ejercicio")) { n[2]++; P.push(["metrics", m]); } });
    /* se guarda el objeto, no se vuelve a buscar: los avisos en directo pueden traer la versión anterior a medias */ const guarda = async Q => { let f = 0; for (let i = 0; i < Q.length; i += 6) await Promise.all(Q.slice(i, i + 6).map(([t, o]) => write(t + "/" + o.id, o).catch(() => { f++; }))); return f; };
    mal = await guarda(P);
    // fichas: la del nombre viejo se queda como estaba, con `unido`; la nueva hereda lo que no tenía
    const fichas = {}, ids = [...K].filter(k => k !== kn).map(k => [k, idDe(k)]), idn = idDe(kn), ahora = { por: yo(), actualizada: new Date().toISOString() }; [...ids.map(x => x[1]), idn].forEach(i => { fichas[i] = F[i] || null; });
    const V = ids.map(x => F[x[1]]).filter(d => d && !d.unido), des = F[idn] || {}, f = Object.assign({}, ...V.map(d => d.f || {}), des.f || {}), les = [...new Set([...V, des].flatMap(d => d.f && d.f.les || []))]; if (les.length) f.les = les;
    const pon = async (i, d) => { try { if (d) { await write("ejercicios/" + i, d); F[i] = d; } else if (F[i]) { const x = { ...F[i], ...ahora }; delete x.unido; await write("ejercicios/" + i, x); F[i] = x; } } catch (e) { mal++; } };
    if (V.length || des.unido) { const d = { nota: "", video: "", ...des, ...ahora, id: idn, nombre: nuevo, f }; delete d.unido; V.forEach(v => { d.nota = d.nota || v.nota || ""; d.video = d.video || v.video || ""; }); await pon(idn, d); }
    const nombres = new Map(viejos.map(v => [ejKey(v), String(v).trim()])); for (const [k, i] of ids) await pon(i, { f: {}, nota: "", video: "", ...(F[i] || {}), ...ahora, id: i, nombre: F[i] && F[i].nombre || nombres.get(k), unido: nuevo });
    const O = conf(), cat = O.catalogo || [], oc = O.ejOcultos || [], pr = O.marcasEjercicios || [], hay2 = pr.some(p => p && ejKey(p.nombre) === kn);
    if (S.config) await saveConfig({ catalogo: [nuevo, ...cat.filter(x => !K.has(ejKey(x)) && ejKey(x) !== kn)], ejOcultos: oc.filter(x => ejKey(x) !== kn), ...(pr.some(p => p && K.has(ejKey(p.nombre))) ? { marcasEjercicios: pr.map(p => !p || !K.has(ejKey(p.nombre)) ? p : hay2 && ejKey(p.nombre) !== kn ? { ...p, archivado: true } : { ...p, nombre: nuevo }) } : {}) });
    const fuera = cat.filter(x => K.has(ejKey(x))), eraNuevo = !cat.some(x => ejKey(x) === kn), repinta = () => { L = null; render(); fillDatalists(); };
    repinta();
    return { n, mal, deshacer: async () => {
      const Q = new Map(); C.forEach(({ t, i, c, sitio, v }) => { const o = doc(t, i), it0 = o && (sitio ? ((o.bloques || [])[sitio[0]] || { items: [] }).items[sitio[1]] : o), tb = sitio && sitio[2], it = tb ? it0 && it0.tab && it0.tab.ej : it0; if (it && it[c] === nuevo) { it[c] = v; if (tb) it0.ejercicio = it.filter(Boolean).join(" + "); Q.set(t + i, [t, o]); } }); // si alguien lo ha cambiado mientras tanto, no se toca
      await guarda([...Q.values()]); for (const i in fichas) await pon(i, fichas[i] || (i === idn && !estaba && F[i] ? { ...F[i], unido: String(viejos[0]).trim() } : null)); // un nombre recién inventado no se queda en la lista
      if (S.config) { const a = (conf().catalogo || []).filter(x => !fuera.some(y => ejKey(y) === ejKey(x)) && !(eraNuevo && ejKey(x) === kn)); await saveConfig({ catalogo: [...fuera, ...a], ejOcultos: [...(conf().ejOcultos || []), ...oc.filter(x => ejKey(x) === kn)], marcasEjercicios: pr }); } repinta();
    } };
  }

  /* ---------- filtros: dentro de un apartado suman; entre apartados se cruzan ---------- */
  const base = () => S.ejh.l ? lista().filter(e => e.f.les.includes(S.ejh.l)) : lista();
  const vale = (e, salvo) => DIM.every(([k]) => k === salvo || !S.ejh.f[k].length || S.ejh.f[k].some(v => v === "—" ? !e.f[k].length : e.f[k].includes(v)));
  const busca = e => { const W = ejKey(S.ejh.q).split(" ").filter(Boolean); return W.every(w => e.txt.includes(w)); };
  const cuenta = k => { const C = {}; base().filter(e => busca(e) && vale(e, k)).forEach(e => (e.f[k].length ? e.f[k] : ["—"]).forEach(v => { C[v] = (C[v] || 0) + 1; })); return C; };
  const hay = () => DIM.some(([k]) => S.ejh.f[k].length);

  /* ---------- pantalla ---------- */
  const veces = e => e.ses.length ? `${e.ses.length} ${e.ses.length === 1 ? "vez" : "veces"}` : "";
  const suelo = () => { const C = cuenta("pos"), Y = S.ejh.f.pos; return PS().map(p => { const on = Y.includes(p[0]), n = C[p[0]] || 0; return `<button type="button" class="ejh-p" data-act="ejh-f" data-k="pos" data-v="${p[0]}" aria-pressed="${on}" ${!n && !on ? "disabled" : ""} aria-label="${p[1]}, ${n} ${n === 1 ? "ejercicio" : "ejercicios"}">${dib(p[0])}<b>${p[1]}</b><span class="num">${n}</span></button>`; }).join(""); };
  function filtros() {
    const d = S.ejh.d, C = cuenta(d), Y = S.ejh.f[d], V = ops(d).filter(v => C[v] || Y.includes(v));
    return `<div class="ejh-t" role="group" aria-label="Filtrar por">${DIM.slice(1).filter(([k]) => k !== "les" || !S.ejh.l).map(([k, t]) => `<button type="button" data-act="ejh-d" data-v="${k}" aria-pressed="${k === d}">${t}${S.ejh.f[k].length ? `<i class="num">${S.ejh.f[k].length}</i>` : ""}</button>`).join("")}</div>
      <div class="ejh-c" role="group" aria-label="${LARGO[d]}">${V.map(v => `<button type="button" class="ejh-b" data-act="ejh-f" data-k="${d}" data-v="${esc(v)}" aria-pressed="${Y.includes(v)}">${esc(v)} <span class="num">${C[v] || 0}</span></button>`).join("") || `<p class="ejh-m">${d === "les" && !hay() ? "Todavía no habéis puesto ejercicios en ninguna lesión. Hazlo en «Por lesión»." : "Nada que filtrar aquí con lo que has elegido."}</p>`}</div>`;
  }
  const fila = e => `<li><button type="button" class="ejh-r" data-act="ejh-ver" data-v="${esc(e.k)}"><b>${esc(e.nombre)}</b><span>${esc(e.f.tipo.join(", "))}</span><span>${esc((e.f.pat.length ? e.f.pat : e.f.reg).join(", "))}</span><span>${esc(e.f.mus.join(", "))}</span><span>${esc(e.f.mat.join(", "))}</span><small class="num">${veces(e)}</small></button></li>`;
  function resultados() {
    const T = base(), R = T.filter(e => busca(e) && vale(e)), P = S.ejh.f.pos, G = new Map();
    R.forEach(e => { const p = (P.length ? e.f.pos.find(x => P.includes(x)) : e.f.pos[0]) || "—"; if (!G.has(p)) G.set(p, []); G.get(p).push(e); });
    const act = DIM.flatMap(([k]) => S.ejh.f[k].map(v => `<button type="button" class="ejh-x" data-act="ejh-f" data-k="${k}" data-v="${esc(v)}" aria-label="Quitar el filtro ${esc(v === "—" ? "Sin posición" : nom(k, v))}">${esc(v === "—" ? "Sin posición" : nom(k, v))}${X}</button>`)).join("");
    const sin = G.has("—") && G.size > 1 ? G.get("—").length : 0;
    const cab = `<div class="ejh-n"><p role="status">${R.length === T.length ? `${T.length} ejercicios` : `<b>${R.length}</b> de ${T.length} ejercicios`}</p>${act}${sin && !P.length ? `<button type="button" class="ejh-l" data-act="ejh-f" data-k="pos" data-v="—">${sin} sin posición</button>` : ""}${hay() ? `<button type="button" class="ejh-l" data-act="ejh-0">Quitar todo</button>` : ""}</div>`;
    if (!T.length) return vacio("Aquí saldrán los ejercicios de vuestras sesiones y plantillas.", "ejh-new", "Nuevo ejercicio");
    if (!R.length) return cab + vacio(S.ejh.q.trim() ? `Ningún ejercicio coincide con «${esc(S.ejh.q.trim())}»${hay() ? " y estos filtros" : ""}.` : "Ningún ejercicio cumple todos estos filtros.", hay() ? "ejh-0" : "", "Quitar filtros");
    return cab + [...ops("pos"), "—"].filter(p => G.has(p)).map(p => { const Y = G.get(p), todo = S.ejh.ab[p] || G.size === 1 || Y.length <= 8, t = p === "—" ? "Sin posición" : nom("pos", p);
      return `<section class="ejh-g" aria-label="${t}"><header>${dib(p)}<div><h2>${t}</h2><p class="num">${Y.length}</p></div></header><div><ul>${(todo ? Y : Y.slice(0, 6)).map(fila).join("")}</ul>${todo ? "" : `<button type="button" class="ejh-l" data-act="ejh-mas" data-v="${p}">Ver los ${Y.length}</button>`}</div></section>`; }).join("");
  }
  /* ---------- por lesión ---------- */
  const guia = n => COND_GUIA.find(g => g.n === n) || (n === "Parkinson" ? { n, k: ["parkinson", "pk"] } : null);
  const zonas = () => { const Z = new Map(); LES().forEach((z, n) => { if (!Z.has(z)) Z.set(z, []); Z.get(z).push(n); }); return Z; };
  const otras = n => (typeof WZ_ALIAS !== "undefined" && WZ_ALIAS[n]) || ""; // otras formas de llamarla
  function indice() {
    const W = ejKey(S.ejh.q).split(" ").filter(Boolean), C = {}; lista().forEach(e => e.f.les.forEach(n => { C[n] = (C[n] || 0) + 1; }));
    const Z = [...zonas()].map(([z, L]) => [z, L.filter(n => { const t = ejKey(`${n} ${z} ${otras(n)}`); return W.every(w => t.includes(w)); })]).filter(x => x[1].length);
    return `<div class="ejh-n"><p role="status">Elige una para ver sus ejercicios</p><button type="button" class="ejh-l" data-act="ejh-lnew">Añadir lesión o patología</button></div>${Z.map(([z, L]) => `<section class="ejh-g ejh-z" aria-label="${esc(z)}"><header><h2>${esc(z)}</h2></header><div>${L.map(n => `<button type="button" class="ejh-i" data-act="ejh-le" data-v="${esc(n)}"><b>${esc(n)}</b>${C[n] ? `<small class="num">${C[n]} ${C[n] === 1 ? "ejercicio" : "ejercicios"}</small>` : ""}</button>`).join("")}</div></section>`).join("") || vacio(`Ninguna lesión coincide con «${esc(S.ejh.q.trim())}».`)}`;
  }
  function cabLes() {
    const n = S.ejh.l, g = guia(n), li = L2 => L2.map(x => { const p = x.startsWith(P_), t = p ? x.slice(P_.length) : x; return `<li>${esc(t[0].toUpperCase() + t.slice(1))}${p ? ` <span class="ejh-m">(provisional)</span>` : ""}</li>`; }).join(""), propia = extra("les").includes(n);
    return `<button type="button" class="ejh-l" data-act="ejh-le" data-v="">Todas las lesiones</button><div class="ejh-lh"><h2>${esc(n)}</h2><button type="button" class="btn primary" data-act="ejh-la">${base().length ? "Añadir o quitar ejercicios" : "Añadir ejercicios"}</button></div>
      ${g && g.d ? `${g.e.length ? `<div class="ejh-ev">${icAviso(18)}<div><b>Evitar</b><ul>${li(g.e)}</ul></div></div>` : ""}<div class="ejh-cr"><div><h3>Trabajar</h3><ul>${li(g.d)}</ul></div>${g.a.length ? `<div><h3>Alrededor</h3><ul>${li(g.a)}</ul></div>` : ""}<div><h3>Respaldo</h3><p>${esc(g.r)}</p><p class="ejh-m">Criterio de DE MOVEMENT lab, pendiente de revisión. Apoya el principio, no un ejercicio concreto.</p></div></div>` : propia ? `<button type="button" class="ejh-l ejh-q" data-act="ejh-lx">Quitar esta lesión de la lista</button>` : ""}`;
  }
  // veces que cada ejercicio se ha hecho con clientes que tienen esa condición: es lo que ya habéis usado, no una recomendación
  function usados(n) {
    const otra = new Set([...LES().keys()].map(ejKey)), g = guia(n), W = (g ? g.k : [n]).map(k => new RegExp("(^|[^a-z0-9ñ])" + normName(k).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))), si = new Set(Object.values(S.clients).filter(c => (c.condiciones || []).some(x => ejKey(x) === ejKey(n) || !otra.has(ejKey(x)) && W.some(w => w.test(normName(x))))).map(c => c.id));
    return new Map(lista().map(e => [e.k, e.ses.filter(s => si.has(s.clientId)).length]).filter(x => x[1]));
  }
  let H = null; // hoja de añadir: {q, sel, U}
  function filasH() {
    const W = ejKey(H.q).split(" ").filter(Boolean), T = lista().filter(e => W.every(w => e.txt.includes(w))), c = e => `<label class="ejh-ck"><input type="checkbox" data-ejh="${esc(e.k)}" ${H.sel.has(e.k) ? "checked" : ""}><span><b>${esc(e.nombre)}</b>${H.U.get(e.k) ? `<small>${H.U.get(e.k)} ${H.U.get(e.k) === 1 ? "vez" : "veces"} con clientes que la tienen</small>` : ""}</span></label>`;
    if (W.length) return T.length ? T.slice(0, 40).map(c).join("") + (T.length > 40 ? `<p class="ejh-m">Hay ${T.length}. Escribe más para afinar.</p>` : "") : `<p class="ejh-m">Ningún ejercicio coincide con «${esc(H.q.trim())}».</p>`;
    const ya = T.filter(e => H.ya.has(e.k)), pr = T.filter(e => H.U.get(e.k) && !H.ya.has(e.k)).sort((a, b) => H.U.get(b.k) - H.U.get(a.k)).slice(0, 15);
    return `${ya.length ? `<h3>Ya están</h3>${ya.map(c).join("")}` : ""}${pr.length ? `<h3>Los que ya habéis usado</h3>${pr.map(c).join("")}` : ""}${ya.length || pr.length ? "" : `<p class="ejh-m">Escribe arriba para buscar ejercicios. Cuando haya sesiones hechas de clientes con esta condición, aquí saldrán los que usasteis.</p>`}`;
  }
  function abreH() {
    const ya = new Set(base().map(e => e.k)); H = { q: "", ya, sel: new Set(ya), U: usados(S.ejh.l) };
    modal(`<div class="ejh-e"><h2>${esc(S.ejh.l)}</h2><p class="ejh-m">Marca los ejercicios que usáis con esta lesión.</p><input type="search" id="ejh-hq" placeholder="Buscar ejercicio" aria-label="Buscar ejercicio" autocomplete="off"><div id="ejh-hl">${filasH()}</div>
      <div class="row ejh-pie"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="ejh-hok">Guardar</button></div></div>`);
    if (matchMedia("(pointer:coarse)").matches && document.activeElement) document.activeElement.blur();
  }
  function partes() { // repinta sin perder el sitio de las filas que se deslizan ni el foco
    const a = document.activeElement, q = a && a.dataset && a.dataset.act ? `[data-act="${a.dataset.act}"]${a.dataset.k ? `[data-k="${a.dataset.k}"]` : ""}${a.dataset.v ? `[data-v="${CSS.escape(a.dataset.v)}"]` : ""}` : "";
    const Z = [".ejh-t", ".ejh-c"].map(s => { const e = $(s); return [s, e ? e.scrollLeft : 0, e && e.getAttribute("aria-label")]; }), sl = $("#ejh-s").scrollLeft; $("#ejh-s").style.setProperty("--n", PS().length);
    const dup = S.ejh.m === "dup", les = S.ejh.m === "les", ix = les && !S.ejh.l, nada = dup || ix || (S.ejh.l && !base().length);
    document.querySelectorAll(".ejh-sg button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === S.ejh.m))); $(".ejh-h .btn").classList.toggle("primary", !S.ejh.l);
    { const n = grupos().length, b = $("#ejh-nd"); if (b) b.textContent = n ? ` ${n}` : ""; }
    $("#ejh-0").innerHTML = dup ? repes() : ix ? indice() : les ? cabLes() : ""; ["#ejh-0", "#ejh-q", "#ejh-s", "#ejh-f", "#ejh-l"].forEach(i => { $(i).hidden = i === "#ejh-0" ? !les && !dup : i === "#ejh-q" ? nada && !ix : nada; });
    const cq = $("#ejh-q"), ct = ix ? "Buscar lesión o patología" : "Buscar por nombre, posición, músculo…"; if (cq.placeholder !== ct) { cq.placeholder = ct; cq.setAttribute("aria-label", ix ? ct : "Buscar ejercicio"); }
    $(".ejh").classList.toggle("ejh-ix", ix);
    if (nada) { ["#ejh-s", "#ejh-f", "#ejh-l"].forEach(i => { $(i).innerHTML = ""; }); return; }
    $("#ejh-s").innerHTML = suelo(); $("#ejh-f").innerHTML = filtros(); $("#ejh-l").innerHTML = resultados(); $("#ejh-s").scrollLeft = sl;
    Z.forEach(([s, l, n]) => { const e = $(s); if (e && e.getAttribute("aria-label") === n) e.scrollLeft = l; });
    if (q) { const e = document.querySelector("#main " + q) || (a.isConnected ? null : $("#ejh-q")); if (e && e !== a && !(e.id && matchMedia("(pointer:coarse)").matches)) e.focus({ preventScroll: true }); }
  }
  function pintar() {
    const m = $("#main"); if (cargando()) { m.innerHTML = esqueleto("Cargando los ejercicios…", 5, "", "<h1>Ejercicios</h1>"); return; }
    if (!$("#main .ejh")) m.innerHTML = `<div class="ejh"><div class="ejh-h"><h1>Ejercicios</h1><button type="button" class="btn primary" data-act="ejh-new">Nuevo ejercicio</button></div>
      <div class="ejh-sg" role="group" aria-label="Organizar"><button type="button" data-act="ejh-m" data-v="pos">Por posición</button><button type="button" data-act="ejh-m" data-v="les">Por lesión</button><button type="button" data-act="ejh-m" data-v="dup">Repetidos<span id="ejh-nd" class="num"></span></button></div><div id="ejh-0"></div>
      <input type="search" id="ejh-q" value="${esc(S.ejh.q)}" placeholder="Buscar por nombre, posición, músculo…" aria-label="Buscar ejercicio" autocomplete="off" autocorrect="off" spellcheck="false">
      <div class="ejh-s" id="ejh-s" role="group" aria-label="Posición inicial" style="--n:${PS().length}"></div><div id="ejh-f"></div><div id="ejh-l"></div></div>`;
    partes();
  }

  /* ---------- ficha de un ejercicio ---------- */
  const de = k => lista().find(e => e.k === k);
  const enlace = v => { try { const u = new URL(String(v || "").trim()); return /^https?:$/.test(u.protocol) ? u.href : ""; } catch (e) { return ""; } };
  function ver(k) {
    const e = de(k); if (!e) return; const d = e.d || {}, v = enlace(d.video), Se = e.ses.filter(s => S.clients[s.clientId]).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
    const lin = (t, s, act, id) => `<button type="button" class="ejh-i" data-act="${act}" data-id="${esc(id)}"><b>${esc(t)}</b>${s ? `<small>${esc(s)}</small>` : ""}</button>`;
    modal(`<div class="ejh-d"><div class="ejh-dc">${dib(e.f.pos[0])}<div><h2>${esc(e.nombre)}</h2><p class="ejh-m">${e.ses.length ? `Hecho ${veces(e)}${Se[0] ? `, la última el ${esc(fmt(Se[0].fecha))}` : ""}` : "Todavía no se ha hecho en ninguna sesión"}${e.sg.length ? ". También en Smart Groups" : ""}</p></div></div>
      ${d.nota ? `<p class="ejh-nota">${esc(d.nota)}</p>` : ""}${v ? `<p><a class="ejh-l" href="${esc(v)}" target="_blank" rel="noopener noreferrer">Ver el vídeo</a></p>` : ""}
      <dl>${DIM.map(([c]) => `<div><dt>${LARGO[c]}</dt><dd>${e.f[c].length ? e.f[c].map(x => esc(nom(c, x))).join(", ") : `<span class="ejh-m">Sin poner</span>`}</dd></div>`).join("")}</dl>
      ${e.d && e.d.f && Object.keys(e.d.f).length ? "" : `<p class="ejh-m">Clasificado por la app a partir del nombre y de cómo lo habéis usado. Si algo no encaja, corrígelo en «Editar».</p>`}
      ${(A2 => A2.length ? `<h3>También se llamaba</h3>${A2.map(x => `<p class="ejh-en"><span>${esc(x.nombre)}</span><button type="button" class="ejh-l" data-act="ejh-sep" data-v="${esc(x.id)}">Separar</button></p>`).join("")}` : "")(Object.values(F).filter(x => x.unido && ejKey(fin(x.nombre)) === e.k))}
      ${Se.length ? `<h3>Últimas sesiones</h3>${Se.slice(0, 3).map(s => lin((S.clients[s.clientId] || {}).nombre || "Cliente", fmt(s.fecha), "ejh-ses", s.id)).join("")}` : ""}
      ${e.tpl.length ? `<h3>Plantillas</h3>${e.tpl.slice(0, 3).map(t => lin(t.nombre || "Plantilla", "", "ejh-tpl", t.id)).join("")}${e.tpl.length > 3 ? `<p class="ejh-m">Y en ${e.tpl.length - 3} más.</p>` : ""}` : ""}
      <div class="row ejh-pie"><button type="button" class="btn" data-act="modal-close">Cerrar</button><span class="spacer"></span><button type="button" class="btn" data-act="ejh-un" data-v="${esc(e.k)}">Unificar</button><button type="button" class="btn primary" data-act="ejh-ed" data-v="${esc(e.k)}">Editar</button></div></div>`);
  }
  // opciones de un apartado; «Añadir otro» deja crear las que falten y quitar las creadas
  function chipsLes() {
    const Y = E.f.les; return `${Y.length ? `<div class="ejh-op">${Y.map(v => `<button type="button" class="ejh-b ejh-bx" data-act="ejh-lq" data-v="${esc(v)}" aria-label="Quitar ${esc(v)}">${esc(v)}${X}</button>`).join("")}</div>` : ""}<select id="ejh-ls" aria-label="Añadir una lesión o patología"><option value="">Añadir lesión o patología</option>${[...zonas()].map(([z, L]) => `<optgroup label="${esc(z)}">${L.filter(n => !Y.includes(n)).map(n => `<option>${esc(n)}</option>`).join("")}</optgroup>`).join("")}</select>`;
  }
  function chips(k, ab) {
    if (k === "les") return chipsLes();
    const c = v => `<button type="button" class="ejh-b${k === "pos" ? " ejh-bp" : ""}" data-act="ejh-tog" data-k="${k}" data-v="${esc(v)}" aria-pressed="${E.f[k].includes(v)}">${k === "pos" ? dib(v) : ""}${esc(nom(k, v))}</button>`, mias = extra(k);
    return `<div class="ejh-op${k === "pos" ? " ejh-opp" : ""}">${ops(k).map(c).join("")}</div>${ab ? `<div class="ejh-an"><input type="text" id="ejh-a-${k}" maxlength="50" autocomplete="off" aria-label="Nombre nuevo para ${LARGO[k]}" placeholder="Escribe el nombre"><button type="button" class="btn" data-act="ejh-opok" data-k="${k}">Añadir</button></div>${mias.map(v => `<button type="button" class="ejh-x" data-act="ejh-opx" data-k="${k}" data-v="${esc(v)}" aria-label="Quitar ${esc(v)} de la lista">${esc(v)}${X}</button>`).join("")}` : `<button type="button" class="ejh-l" data-act="ejh-op" data-k="${k}">Añadir otro</button>`}`;
  }
  const selZ = id => `<select id="${id}" aria-label="Zona">${[...Object.keys(ZONA_COND), "Neurológicas", "Otras"].map(z => `<option${z === "Otras" ? " selected" : ""}>${z}</option>`).join("")}</select>`;
  async function creaOp(k, v, z, campo) { // devuelve el nombre con el que queda, o "" si no vale
    v = String(v || "").trim().replace(/\s+/g, " "); if (!ejKey(v)) { falla(campo, "Escribe un nombre"); return ""; }
    const ya = ops(k).find(x => ejKey(nom(k, x)) === ejKey(v)); if (ya) { falla(campo, `«${nom(k, ya)}» ya está en la lista`); return ""; }
    const O = conf().ejOpciones || {}; return await saveConfig({ ejOpciones: { ...O, [k]: [...(O[k] || []), k === "les" ? { n: v, z: z || "Otras" } : v] } }) ? v : "";
  }
  async function quitaOp(k, v) { // los ejercicios que la tenían la conservan guardada: con Deshacer vuelve todo
    const O = conf().ejOpciones || {}, antes = O[k] || []; if (!await saveConfig({ ejOpciones: { ...O, [k]: antes.filter(x => (x.n || x) !== v) } })) return false; L = null;
    toastUndo(`«${v}» quitado de la lista`, async () => { const P = conf().ejOpciones || {}; await saveConfig({ ejOpciones: { ...P, [k]: antes } }); L = null; if (enVista()) partes(); const c = document.getElementById("ejh-o-" + k); if (E && c) c.innerHTML = chips(k, true); }); return true;
  }
  function editar(k) {
    const e = k ? de(k) : null, b = { pos: S.ejh.f.pos.filter(v => v !== "—"), tipo: S.ejh.f.tipo.slice(), mat: S.ejh.f.mat.slice(), pat: [], reg: [], mus: [], les: S.ejh.l ? [S.ejh.l] : [] };
    E = { k: k || "", f: e ? dmClone(e.f) : b, p: e ? e.p : null, toca: new Set(e && e.d && e.d.f ? Object.keys(e.d.f) : e ? [] : DIM.map(d => d[0])) };
    const d = e && e.d || {}, ch = k2 => `<div id="ejh-o-${k2}">${chips(k2)}</div>`;
    modal(`<div class="ejh-e"><h2>${e ? "Editar ejercicio" : "Nuevo ejercicio"}</h2>${e ? `<p class="ejh-en"><b>${esc(e.nombre)}</b><button type="button" class="ejh-l" data-act="ej-edit" data-v="${esc(e.nombre)}">Corregir nombre</button></p>` : `<label class="f">Nombre<input type="text" id="ejh-n" maxlength="90" autocomplete="off" placeholder="Por ejemplo, (kneel) PRESS landmine"></label>`}
      ${DIM.map(([k2]) => `<fieldset><legend>${LARGO[k2]}</legend>${ch(k2)}</fieldset>`).join("")}
      <label class="f">Cómo se hace<textarea id="ejh-no" rows="3" maxlength="1200">${esc(d.nota || "")}</textarea></label>
      <label class="f">Enlace a un vídeo<input type="url" id="ejh-vi" inputmode="url" autocomplete="off" placeholder="https://" value="${esc(d.video || "")}"></label>
      ${e ? `<p class="ejh-en">${e.d && e.d.f && Object.keys(e.d.f).length ? `<button type="button" class="ejh-l" data-act="ejh-auto">Volver a la clasificación automática</button>` : ""}${dmAdmin() ? `<button type="button" class="ejh-l ejh-q" data-act="ejh-quita" data-v="${esc(e.nombre)}">Borrar ejercicio</button>` : ""}</p>` : ""}
      <div class="row ejh-pie"><button type="button" class="btn" ${e ? `data-act="ejh-ver" data-v="${esc(e.k)}"` : `data-act="modal-close"`}>Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="ejh-ok">${e ? "Guardar" : "Crear ejercicio"}</button></div></div>`);
    if (e && document.activeElement) document.activeElement.blur(); // que el teclado no tape las opciones
  }

  /* ---------- acciones ---------- */
  const enVista = () => S.view === "ejercicios" && !!$("#main .ejh");
  const yo = () => (window.DM && DM.me && DM.me.nombre) || "";
  Object.assign(A, {
    "ejh-f": el => { const V = S.ejh.f[el.dataset.k], v = el.dataset.v, i = V.indexOf(v); if (i < 0) V.push(v); else V.splice(i, 1); S.ejh.ab = {}; partes(); },
    "ejh-d": el => { S.ejh.d = el.dataset.v; partes(); },
    "ejh-0": () => { S.ejh.f = nuevoEstado().f; S.ejh.ab = {}; partes(); },
    "ejh-mas": el => { S.ejh.ab[el.dataset.v] = true; partes(); },
    "ejh-ver": el => ver(el.dataset.v),
    "ejh-un": el => { const { i, v } = el.dataset; abreU(i ? (grupos()[+i] || []).map(e => e.k) : v ? [v] : []); },
    "ejh-ua": el => { U.sel.push(el.dataset.v); if (!U.keep) U.keep = el.dataset.v; U.q = ""; const q = $("#ejh-uqs"); q.value = ""; cuerpoU(); if (!matchMedia("(pointer:coarse)").matches) q.focus(); },
    "ejh-uq": el => { U.sel = U.sel.filter(k => k !== el.dataset.v); if (U.keep === el.dataset.v) U.keep = U.sel[0] || ""; cuerpoU(); $("#ejh-uqs").focus({ preventScroll: true }); },
    "ejh-uok": async el => {
      if (!U) return; const k = de(U.keep), V = U.sel.filter(x => x !== U.keep).map(de).filter(Boolean); if (!k || !V.length) return; const libre = ocupa(el, "Unificando…"); let R = null; try { R = await cambia(V.map(e => e.nombre), k.nombre); } catch (e) { console.error(e); errLog("unificar", e); }
      if (!R) { libre(); toast("No se ha podido unificar. Prueba otra vez."); return; } U = null; closeModal(); if (R.mal) return toast(`Unificado, pero ${R.mal} ${R.mal === 1 ? "cambio no se ha guardado" : "cambios no se han guardado"}. Revisa la conexión y vuelve a unificarlos`);
      toastUndo(`Unificado en «${k.nombre}»`, R.deshacer, 10000);
    },
    "ejh-nou": async el => { const V = parte(grupos()[+el.dataset.i] || []), antes = conf().ejNoDup || [], P = []; V.forEach((a, i) => V.slice(i + 1).forEach(b => P.push([a, b].join("|")))); if (!P.length || !await saveConfig({ ejNoDup: [...new Set([...antes, ...P])] })) return; const pinta = () => { L = null; if (enVista()) partes(); }; pinta();
      toastUndo("Apuntado: son distintos", async () => { await saveConfig({ ejNoDup: (conf().ejNoDup || []).filter(x => antes.includes(x) || !P.includes(x)) }); pinta(); }); },
    "ejh-umas": () => { S.ejh.nd = 999; partes(); },
    "ejh-sep": async el => { const d = F[el.dataset.v]; if (!d) return; const x = { ...d, por: yo(), actualizada: new Date().toISOString() }, a = d.unido; delete x.unido; try { await write("ejercicios/" + d.id, x); } catch (e) { return; } F[d.id] = x; L = null; const k = parte([{ k: ejKey(d.nombre) }, { k: ejKey(fin(a)) }]).join("|"); // para que no lo vuelva a proponer
      if (S.config) await saveConfig({ catalogo: [d.nombre, ...(conf().catalogo || []).filter(c => ejKey(c) !== ejKey(d.nombre))], ejNoDup: [...new Set([...(conf().ejNoDup || []), k])] }); closeModal(); if (enVista()) partes(); fillDatalists(); toast(`«${d.nombre}» vuelve a la lista. Lo ya registrado sigue en «${a}»`); },
    "ejh-new": () => editar(""),
    "ejh-ed": el => editar(el.dataset.v),
    "ejh-ses": el => { closeModal(); A["open-session"]({ dataset: { id: el.dataset.id }, textContent: "" }); },
    "ejh-tpl": el => { closeModal(); A["open-template"]({ dataset: { id: el.dataset.id } }); },
    "ejh-tog": el => { if (!E) return; const k = el.dataset.k, v = el.dataset.v, V = E.f[k], i = V.indexOf(v); if (i < 0) V.push(v); else V.splice(i, 1); E.toca.add(k); el.setAttribute("aria-pressed", String(i < 0)); },
    "ejh-m": el => { S.ejh = { ...nuevoEstado(), m: el.dataset.v }; $("#ejh-q").value = ""; partes(); },
    "ejh-le": el => { S.ejh = { ...nuevoEstado(), m: "les", l: el.dataset.v }; $("#ejh-q").value = ""; partes(); scrollTo(0, 0); const b = $("#ejh-0 button"); if (b) b.focus({ preventScroll: true }); },
    "ejh-la": () => abreH(),
    "ejh-hok": async el => {
      if (!H) return; const n = S.ejh.l, C = lista().filter(e => H.sel.has(e.k) !== H.ya.has(e.k)), libre = ocupa(el); let mal = 0;
      for (const e of C) { const id = idDe(e.k), a = F[id] || { id, nombre: e.nombre, f: {}, nota: "", video: "" }, v = (a.f && a.f.les || []).filter(x => x !== n), doc = { ...a, f: { ...a.f, les: H.sel.has(e.k) ? [...v, n] : v }, por: yo(), actualizada: new Date().toISOString() }; try { await write("ejercicios/" + id, doc); F[id] = doc; } catch (x) { mal++; } }
      L = null; if (enVista()) partes(); if (mal) { H.ya = new Set(base().map(e => e.k)); libre(); toast(`${mal} sin guardar. Vuelve a pulsar «Guardar»`); return; } H = null; closeModal(); toast(C.length ? "Lista guardada" : "Sin cambios");
    },
    "ejh-lnew": () => { modal(`<div class="ejh-e"><h2>Añadir lesión o patología</h2><label class="f">Nombre<input type="text" id="ejh-ln" maxlength="60" autocomplete="off"></label><label class="f">Zona${selZ("ejh-lz")}</label><div class="row ejh-pie"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="ejh-lok">Añadir</button></div></div>`); },
    "ejh-lok": async el => { const z = $("#ejh-lz").value, v0 = $("#ejh-ln").value, v = await creaOp("les", v0, z, "#ejh-ln"); if (!v) return; closeModal(); A["ejh-le"]({ dataset: { v } }); },
    "ejh-lx": async () => { const n = S.ejh.l; if (await quitaOp("les", n)) A["ejh-le"]({ dataset: { v: "" } }); },
    "ejh-op": el => { const k = el.dataset.k; $("#ejh-o-" + k).innerHTML = chips(k, true); $("#ejh-a-" + k).focus(); },
    "ejh-opok": async el => { const k = el.dataset.k, v = await creaOp(k, $("#ejh-a-" + k).value, "", "#ejh-a-" + k); if (!v || !E) return; E.f[k].push(v); E.toca.add(k); const c = $("#ejh-o-" + k); if (c) c.innerHTML = chips(k); },
    "ejh-opx": async el => { const k = el.dataset.k; if (await quitaOp(k, el.dataset.v) && E) { E.f[k] = E.f[k].filter(x => x !== el.dataset.v); const c = $("#ejh-o-" + k); if (c) c.innerHTML = chips(k, true); } },
    "ejh-lq": el => { E.f.les = E.f.les.filter(x => x !== el.dataset.v); E.toca.add("les"); $("#ejh-o-les").innerHTML = chips("les"); $("#ejh-ls").focus(); },
    "ejh-auto": () => { if (!E || !E.p) return; E.f = { ...dmClone(E.p), les: E.f.les }; E.toca = new Set(E.f.les.length ? ["les"] : []); document.querySelectorAll("#modal [data-act=ejh-tog]").forEach(b => b.setAttribute("aria-pressed", String(E.f[b.dataset.k].includes(b.dataset.v)))); toast("Pulsa «Guardar» para aplicarlo"); },
    "ejh-quita": el => { closeModal(); L = null; return A["ej-del"](el); },
    "ejh-ok": async el => {
      if (!E) return; const nuevo = !E.k, nombre = nuevo ? $("#ejh-n").value.trim().replace(/\s+/g, " ") : de(E.k).nombre, k = ejKey(nombre), video = $("#ejh-vi").value.trim(), nota = $("#ejh-no").value.trim();
      if (nuevo && !/[a-zñ]{3}/.test(k)) { falla("#ejh-n", "Escribe el nombre del ejercicio"); return; }
      if (nuevo && de(k)) { falla("#ejh-n", "Ya existe un ejercicio con ese nombre"); return; }
      if (video && !enlace(video)) { falla("#ejh-vi", "Pega el enlace completo, empezando por https://"); return; }
      const id = idDe(k), f = {}; E.toca.forEach(x => { f[x] = [...orden(x, E.f[x]), ...E.f[x].filter(v => !ops(x).includes(v))]; }); if (nuevo) Object.keys(f).forEach(x => { if (!f[x].length) delete f[x]; }); // lo que se deja vacío al crear lo propone la app
      const doc = { ...(F[id] || {}), id, nombre, f, nota, video, por: yo(), actualizada: new Date().toISOString() }, libre = ocupa(el); delete doc.unido;
      try { await write("ejercicios/" + id, doc); } catch (x) { libre(); return; }
      F[id] = doc; L = null;
      if (nuevo && S.config) await saveConfig({ catalogo: [nombre, ...(conf().catalogo || []).filter(x => ejKey(x) !== k)], ejOcultos: (conf().ejOcultos || []).filter(x => ejKey(x) !== k) }); // así sale también al escribir en Diseñar
      E = null; closeModal(); if (enVista()) partes(); if (nuevo) fillDatalists(); toast(nuevo ? "Ejercicio creado" : "Ejercicio guardado");
    }
  });
  document.addEventListener("input", ev => { if (ev.target.id === "ejh-uqs" && U) { U.q = ev.target.value; cuerpoU(); } else if (ev.target.id === "ejh-q") { S.ejh.q = ev.target.value; S.ejh.ab = {}; partes(); } else if (ev.target.id === "ejh-hq" && H) { H.q = ev.target.value; $("#ejh-hl").innerHTML = filasH(); } });
  document.addEventListener("change", ev => { if (ev.target.name === "ejh-k" && U) { U.keep = ev.target.value; cuerpoU(); const b = $("#ejh-uv input:checked"); if (b) b.focus({ preventScroll: true }); return; } if (ev.target.id === "ejh-ls" && E && ev.target.value) { E.f.les.push(ev.target.value); E.toca.add("les"); $("#ejh-o-les").innerHTML = chips("les"); $("#ejh-ls").focus(); return; } const k = ev.target.dataset && ev.target.dataset.ejh; if (k && H) { if (ev.target.checked) H.sel.add(k); else H.sel.delete(k); } });
  document.addEventListener("keydown", ev => { const i = ev.target.id || ""; if (ev.key !== "Enter" || !/^ejh-(a-|ln$)/.test(i)) return; ev.preventDefault(); const b = document.querySelector(i === "ejh-ln" ? "[data-act=ejh-lok]" : `[data-act=ejh-opok][data-k="${i.slice(6)}"]`); if (b) b.click(); });

  // corregir un nombre es lo mismo que unificar uno solo
  renameEj = async function (from, to) {
    const nom2 = String(to || "").trim().replace(/\s+/g, " "); if (!ejKey(nom2) || nom2 === String(from).trim()) return; const R = await cambia([from], nom2); if (!R) return; const t = frase(R.n);
    if (R.mal) toast(`${R.mal} sin guardar. Revisa la conexión y vuelve a probar`); else toastUndo(`«${from}» pasa a «${nom2}»${t ? ` en ${t}` : ""}`, R.deshacer, 8000);
  };
  // al escribir un nombre que ya se unificó, se pone el bueno
  rememberEj = (prev => function (name, el) {
    const a = fin(String(name || "").trim()), p = el && el.dataset.f; if (!p || !S.draft || !unida(String(name || "").trim())) return prev.apply(this, arguments);
    setPath(S.draft.data, p, a); el.value = a; el.dataset.prevEj = a; queueSave(); toast(`«${String(name).trim()}» está unificado con «${a}»`);
  })(rememberEj);

  /* ---------- enganche ---------- */
  function datos() {
    if (oyendo || !S.db) return; oyendo = true;
    S.db.collection("sgejercicios").onSnapshot(s => { for (const k in SG) delete SG[k]; s.docs.forEach(x => { SG[x.id] = x.data(); }); L = null; if (enVista()) partes(); }, e => errLog("ejercicios-sg", e));
    S.db.collection("ejercicios").onSnapshot(s => { for (const k in F) delete F[k]; s.docs.forEach(x => { F[x.id] = { ...dmClone(x.data()), id: x.id }; }); L = null; if (enVista()) partes(); }, e => { errLog("ejercicios", e); if (S.view === "ejercicios") toast("No se han podido cargar las fichas de los ejercicios"); });
  }
  // pestaña de arriba: solo en ordenador (ratón y 1024 px o más; lo decide `#ejh-css`). En tableta y móvil se entra por el menú
  function pestana() {
    const t = $("#tabs"); if (!t || t.querySelector('[data-v="ejercicios"]')) return;
    const b = document.createElement("button"); b.dataset.act = "nav"; b.dataset.v = "ejercicios"; b.title = "Ejercicios"; b.innerHTML = `${window.DMicon ? DMicon("figura", 18) : ""}<span>Ejercicios</span>`; if (S.view === "ejercicios") b.setAttribute("aria-current", "page");
    const g = t.querySelector('[data-v="grupos"]'); if (g) g.before(b); else t.appendChild(b);
  }
  render = (prev => function (...a) {
    const r = prev.apply(this, a); try { L = null; if (window.DM && DM.me) { datos(); pestana(); } if (S.view === "ejercicios" && !S.noDb && !S.err && S.db) pintar(); } catch (e) { console.error(e); errLog("ejercicios", e); } return r;
  })(render);
  window.DMejer = { grupos, cambia, palabras, usados, porLesion: () => { S.ejh = { ...nuevoEstado(), m: "les" }; go("ejercicios"); }, repetidos: () => { S.ejh = { ...nuevoEstado(), m: "dup" }; go("ejercicios"); }, lista, propuesta, ver, posDe };

  const st = document.createElement("style"); st.id = "ejh-css";
  st.textContent = `
  @media (max-width:1023px),not all and (pointer:fine){html body #tabs.tabs button[data-v="ejercicios"]{display:none}}
  /* con Ejercicios y Grupos son seis pestañas: hasta 1279 px van sin icono para que la cabecera siga en una fila */
  @media (min-width:1024px) and (max-width:1099px) and (pointer:fine){html body #tabs.tabs button{padding:8px}}
  @media (min-width:1100px) and (max-width:1279px) and (pointer:fine){#tabs.tabs:has([data-v="grupos"]) button > .bki{display:none}}
  .ejh{display:grid;gap:16px;min-width:0} .ejh>*{min-width:0} .ejh [hidden]{display:none!important}
  .ejh-h{display:flex;align-items:center;justify-content:space-between;gap:12px} .ejh-h h1{margin:0}
  .ejh #ejh-q,.ejh-e #ejh-vi,.ejh-e #ejh-hq{display:block;width:100%;min-height:44px;margin:0;padding:8px 12px;border:1px solid var(--grey);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:16px;-webkit-appearance:none;appearance:none} .ejh #ejh-q::placeholder,.ejh-e #ejh-vi::placeholder,.ejh-e #ejh-hq::placeholder{color:var(--muted);opacity:1} .ejh-e #ejh-vi{margin-top:4px}
  .ejh-fig{display:block;width:56px;height:47px;flex:none} .ejh-fig circle{fill:currentColor;stroke:none} .ejh-fig .ap{opacity:.45;stroke-width:2.4}
  /* la línea de suelo: doce posiciones apoyadas en la misma raya */
  .ejh-s{display:grid;grid-template-columns:repeat(var(--n,12),minmax(0,1fr));margin-top:8px}
  .ejh-p{position:relative;display:grid;justify-items:center;align-content:end;gap:0;min-width:0;padding:8px 0;border:0;border-radius:8px;background:none;color:var(--ink);font:inherit;cursor:pointer}
  .ejh-p .ejh-fig{width:100%;max-width:72px;height:auto;aspect-ratio:64/54}
  .ejh-p::before{content:"";position:absolute;left:0;right:0;bottom:52px;height:1px;background:var(--ink)}
  .ejh-p b{margin-top:12px;font-size:13px;font-weight:600;line-height:20px;white-space:nowrap} .ejh-p span{font-size:13px;line-height:16px;color:var(--muted)}
  .ejh-p:hover .ejh-fig{color:var(--accent)} .ejh-p:disabled{color:var(--muted);cursor:default} .ejh-p:disabled .ejh-fig{color:var(--grey)}
  .ejh-p[aria-pressed="true"]{color:var(--accent);background:var(--accent-soft)} .ejh-p[aria-pressed="true"]::before{height:4px;bottom:49px;background:var(--accent)} .ejh-p[aria-pressed="true"] span{color:inherit}
  .ejh-sg{display:grid;grid-template-columns:repeat(3,auto);width:min(100%,440px);border:1px solid var(--grey);border-radius:12px;overflow:hidden}
  .ejh-sg button{min-height:44px;border:0;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:600;cursor:pointer} .ejh-sg button[aria-pressed="true"]{background:var(--ink);color:var(--surface)} .ejh-sg button:focus-visible{outline-offset:-2px}
  .ejh-u{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 24px;max-width:880px;padding:16px 0;border-top:1px solid var(--line)} .ejh-u ul{flex:1 1 280px;min-width:0;display:grid;gap:8px;list-style:none;margin:0;padding:0} .ejh-u li b{display:block;font-size:15px;font-weight:600;line-height:1.35;overflow-wrap:anywhere} .ejh-u small{font-size:13px;color:var(--muted)} .ejh-u>div{display:flex;align-items:center;gap:16px}
  .ejh-uf{display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:1px solid var(--line)} .ejh-uf .ejh-ck{flex:1;min-width:0} .ejh-uf .ejh-x{flex:none;min-width:44px;justify-content:center} .ejh-e #ejh-uqs{display:block;width:100%;min-height:44px;margin-top:4px;padding:8px 12px;border:1px solid var(--grey);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:16px;-webkit-appearance:none;appearance:none} .ejh-e #ejh-ut{margin-top:16px} .ejh-e #ejh-ut b{color:var(--ink)}
  .ejh-lh{margin-top:8px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 16px;margin-bottom:16px} .ejh-lh h2{margin:0;font-size:20px}
  .ejh-cr{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px 24px} .ejh-cr h3,.ejh-e h3{margin:0 0 4px;font-size:15px} .ejh-cr ul,.ejh-ev ul{margin:0;padding-left:20px} .ejh-cr li,.ejh-cr p,.ejh-ev li{font-size:15px;line-height:1.5} .ejh-cr p{margin:0 0 4px} .ejh-cr li .ejh-m{font-size:13px}
  .ejh-ev{display:flex;gap:12px;margin-bottom:16px;padding:12px;border-radius:12px;background:var(--warn-soft)} .ejh-ev svg{flex:none;margin-top:2px;color:var(--warn)} .ejh-ev b{font-size:15px}
  .ejh-ck{display:flex;align-items:center;gap:12px;min-height:48px;padding:4px 0;cursor:pointer} .ejh-ck input{flex:none;width:22px;height:22px;margin:0;accent-color:var(--vis-acc-fill)} .ejh-ck b{display:block;font-size:15px;font-weight:600;line-height:1.35;overflow-wrap:anywhere} .ejh-ck small{font-size:13px;color:var(--muted)}
  .ejh-e #ejh-hq{margin:12px 0} .ejh-e #ejh-hl{min-height:40vh} .ejh-e #ejh-hl h3{margin-top:12px}
  .ejh-an{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0} .ejh-an input,.ejh-an select{flex:1 1 160px;min-width:0;min-height:44px} .ejh-an .errm{order:9;flex:1 0 100%;margin:0} .ejh-e label.f select{display:block;width:100%;min-height:44px;margin-top:4px}
  .ejh-ix #ejh-q{order:1} .ejh-ix #ejh-0{order:2} .ejh-bx{display:inline-flex;align-items:center;gap:8px;border-color:var(--accent);background:var(--accent-soft);color:var(--accent);font-weight:600} .ejh-bx+.ejh-bx{margin:0}
  .ejh-e #ejh-ls{display:block;width:100%;min-height:44px} #ejh-o-les .ejh-op{margin-bottom:8px}
  @media (min-width:901px){.ejh-z>div{columns:2;column-gap:32px} .ejh-z .ejh-i{break-inside:avoid}}
  .ejh-t{display:flex;gap:4px;margin-inline:-8px;border-bottom:1px solid var(--line);overflow-x:auto;scrollbar-width:none}
  .ejh-t button{flex:none;min-width:44px;min-height:44px;padding:0 8px;border:0;border-bottom:2px solid transparent;background:none;color:var(--muted);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  .ejh-t button[aria-pressed="true"]{color:var(--ink);border-bottom-color:var(--accent)} .ejh-t button:focus-visible{outline-offset:-2px}
  .ejh-t i{display:inline-block;min-width:20px;margin-left:4px;padding:0 4px;border-radius:999px;background:var(--vis-acc-fill);color:#fff;font-size:13px;font-style:normal;line-height:20px;text-align:center}
  .ejh-c{display:flex;flex-wrap:wrap;gap:8px;padding:12px 0 0}
  .ejh-b{flex:none;min-height:44px;padding:4px 12px;border:1px solid var(--grey);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;cursor:pointer}
  .ejh-b span{color:var(--muted);font-size:13px} .ejh-b[aria-pressed="true"]{border-color:var(--accent);background:var(--accent-soft);color:var(--accent);font-weight:600} .ejh-b[aria-pressed="true"] span{color:inherit}
  .ejh-n{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;min-height:44px} .ejh-n p{margin:0 8px 0 0;font-size:15px;color:var(--muted)} .ejh-n p b{color:var(--ink)}
  .ejh-x{display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:4px 8px;border:0;border-radius:8px;background:none;color:var(--ink);font:inherit;font-size:15px;font-weight:600;cursor:pointer} .ejh-x svg{color:var(--muted)}
  .ejh-l{display:inline-flex;align-items:center;min-height:44px;padding:4px 0;border:0;background:none;color:var(--accent);font:inherit;font-size:15px;font-weight:600;text-decoration:none;cursor:pointer}
  .ejh-m{margin:0;font-size:15px;color:var(--muted)}
  .ejh-g{display:grid;grid-template-columns:136px minmax(0,1fr);gap:24px;padding:16px 0;border-top:1px solid var(--line)}
  .ejh-g header{position:sticky;top:calc(var(--navh,64px) + 16px);align-self:start} .ejh-g header h2{margin:8px 0 0;font-size:17px} .ejh-g header p{margin:0;font-size:15px;color:var(--muted)}
  .ejh-z header h2{margin:12px 0 0!important} .ejh-g ul{list-style:none;margin:0;padding:0}
  .ejh-r{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1fr) minmax(0,1.2fr) minmax(0,1.1fr) minmax(0,1fr) 72px;gap:16px;align-items:center;width:100%;min-height:48px;padding:8px;border:0;border-radius:8px;background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
  .ejh-r:hover{background:var(--surface-2)} .ejh-r b{font-size:15px;font-weight:600;line-height:1.35;overflow-wrap:anywhere} .ejh-r span,.ejh-r small{font-size:13px;line-height:1.4;color:var(--muted)} .ejh-r small{text-align:right;white-space:nowrap}
  .ejh-g .ejh-l{padding-left:8px}
  .ejh-d h2,.ejh-e h2{margin:0} .ejh-dc{display:flex;align-items:end;gap:16px;margin-bottom:16px} .ejh-dc .ejh-fig{color:var(--accent);width:72px;height:61px;border-bottom:1px solid var(--ink)} .ejh-dc h2{overflow-wrap:anywhere}
  .ejh-nota{white-space:pre-wrap;font-size:15px;line-height:1.5;max-width:65ch}
  .ejh-d dl{margin:0 0 12px} .ejh-d dl>div{display:grid;grid-template-columns:minmax(112px,1fr) 2fr;gap:12px;padding:8px 0;border-top:1px solid var(--line)} .ejh-d dt{font-size:15px;color:var(--muted)} .ejh-d dd{margin:0;font-size:15px;font-weight:600} .ejh-d dd .ejh-m{font-weight:400}
  .ejh-d h3{margin:16px 0 4px;font-size:15px}
  .ejh-i{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:44px;padding:4px 8px;margin:0 -8px;width:calc(100% + 16px);border:0;border-radius:8px;background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer} .ejh-i:hover{background:var(--surface-2)} .ejh-i b{font-size:15px;font-weight:500} .ejh-i small{flex:none;font-size:13px;color:var(--muted)}
  .ejh-e fieldset{min-width:0;margin:16px 0 0;padding:0;border:0} .ejh-e legend{padding:0;margin-bottom:8px;font-size:15px;font-weight:600} .ejh-op{display:flex;flex-wrap:wrap;gap:8px}
  .ejh-opp{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr))} .ejh-bp{display:grid;justify-items:center;gap:4px;padding:8px 0;font-size:13px} .ejh-bp .ejh-fig{width:48px;height:41px}
  .ejh-e label.f{display:block;margin-top:16px} .ejh-en{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 16px;margin:8px 0 0;font-size:15px} .ejh-en b{overflow-wrap:anywhere} .ejh-q{color:var(--bad)}
  .ejh-pie{margin-top:16px} .ejh-e .ejh-pie{position:sticky;bottom:0;padding:8px 0;background:var(--surface);box-shadow:0 32px 0 var(--surface);z-index:1} /* tapa el margen de la ventana bajo los botones fijos */
  @media (max-width:900px){
    .ejh-s{grid-template-columns:repeat(var(--n,12),88px);overflow-x:auto;margin-inline:-16px;padding-inline:16px;scrollbar-width:none}
    .ejh-c{flex-wrap:nowrap;overflow-x:auto;margin-inline:-16px;padding-inline:16px;padding-bottom:2px;scrollbar-width:none}
    .ejh-r{grid-template-columns:minmax(0,1fr) auto;gap:0 12px;padding:8px 0} .ejh-r b{grid-column:1/-1} .ejh-r span{display:none} .ejh-r span:nth-child(2),.ejh-r span:nth-child(3){display:inline} .ejh-r{display:flex;flex-wrap:wrap} .ejh-r b{flex:1 0 100%} .ejh-r small{margin-left:auto}
    .ejh-g{grid-template-columns:1fr;gap:4px;padding:12px 0} .ejh-g header{position:static;display:flex;align-items:end;gap:12px} .ejh-g header>div{display:flex;align-items:baseline;gap:8px} .ejh-g header h2{margin:0} .ejh-z{gap:0} .ejh-g .ejh-l{padding-left:0}
  }`;
  document.head.appendChild(st);
})();
