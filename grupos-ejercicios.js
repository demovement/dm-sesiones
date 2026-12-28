/* DE MOVEMENT book · Smart Groups · Ejercicios (Grupos › Ejercicios). Se carga tras grupos.js y ejercicios.js; prefijo `smg-b`.
   - Cuadrícula Bento por patrón (`GRU`): cada tarjeta abre sus ejercicios (S.smg.bp = patrón, S.smg.bv = sg | app, no se guarda).
   - «En Grupos» = biblioteca del generador + `sgejercicios`; «De la app» = el resto de la biblioteca general (DMejer.lista()), solo lectura.
   - Los de la app se pueden usar sueltos en una sesión desde Diseñar › Elegir (`X.deApp`), sin tocar las listas del generador;
     con «Añadir» (`smg-ba`) pasan a `sgejercicios` en la parte y el grupo elegidos, y entonces el generador también los propone. */
(function () {
  "use strict";
  const H = window.DMgrupos, G = window.DMsgMotor; if (!H || !G) return;
  const { X, VISTAS, EJ, M, pintar, nrm, yo, claveTx, alMotor, PAPEL, min } = H;
  const fig = d => `<svg class="smg-fg" viewBox="0 0 64 54" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  // [id, nombre, patrones de la app, dibujo]
  const GRU = [
    ["triple", "Triple flexión", ["Triple flexión"], '<circle cx="34" cy="8" r="5"/><path d="M32 16l-9 17 17 3-5 16h7M31 21l16 3"/>'],
    ["bisagra", "Bisagra", ["Bisagra", "Cad ant-post HI"], '<circle cx="47" cy="13" r="5"/><path d="M40 17L20 23l6 14-3 15h7M38 18l2 20"/><path class="ap" d="M31 40h18"/>'],
    ["empuje", "Empuje", ["Empuje"], '<circle cx="22" cy="8" r="5"/><path d="M22 16v18l-6 18M22 34l7 18M22 21h26"/><path class="ap" d="M52 11v20"/>'],
    ["traccion", "Tracción", ["Tracción"], '<circle cx="42" cy="8" r="5"/><path d="M42 16v18l-7 18M42 34l6 18M42 21l9 8-15 1"/><path class="ap" d="M35 30H10"/>'],
    ["core", "Core y rotación", ["Core", "Rotación / antirrotación", "Inclinación / antiinclinación"], '<circle cx="10" cy="26" r="5"/><path d="M17 31l39 21M20 33v19"/>'],
    ["uni", "Unilateral y marcha", ["Asimétrico", "Marcha", "Desplazamiento lateral", "Mixto"], '<circle cx="31" cy="8" r="5"/><path d="M31 16v18l-13 4v14M31 34l11 10 11 8"/>'],
    ["salto", "Saltos y deceleración", ["Plyo"], '<circle cx="32" cy="8" r="5"/><path d="M32 16v14l-9 6 4 9M32 30l9 6-4 9M21 11l11 9 11-9"/><path class="ap" d="M20 52h24"/>'],
    ["mov", "Movilidad y respiración", [], '<circle cx="9" cy="28" r="5"/><path d="M17 32c8-10 17-10 25 0v20h14M19 33v19"/>'],
    ["act", "Activación", [], '<circle cx="9" cy="46" r="5"/><path d="M17 50l19-16 6 18h8"/>'],
    ["met", "Cardio y mixtos", [], '<circle cx="37" cy="7" r="5"/><path d="M35 15l-5 17 12 7-3 13M30 32l-6 9H12M34 20l11 6M33 20l-11 5"/>'],
    ["otros", "Sin patrón", [], '<path class="ap" d="M16 27h2M31 27h2M46 27h2"/>']
  ];
  const ORDEN = ["GLOBAL", "COORDINATIVO", "ASISTIDO/ANALÍTICO", "Potencia", "Deceleracion", "Activacion", "Movilidad", "Tabata", "Metabolico"], NOM = { ...PAPEL, "ASISTIDO/ANALÍTICO": "Capacitativo" };
  const papelDe = k => { const [a, b] = String(k).split("|"); return PAPEL[b] ? b : a; };
  const app = () => { try { return window.DMejer ? DMejer.lista() : []; } catch (e) { return []; } };

  /* ---------- en qué patrón va cada uno ---------- */
  const porPat = P => GRU.filter(g => (P || []).some(p => g[2].includes(p))).map(g => g[0]);
  const tipos = (f, n) => { const T = [...(f.tipo || [])], t = nrm(n); if (/movilidad|estiramiento|stretch/.test(t) && !T.includes("Movilidad")) T.push("Movilidad"); if (/activacion/.test(t) && !T.includes("Activación")) T.push("Activación"); if (!T.length && !(f.pat || []).length && (f.mat || []).includes("Ergómetro o bici")) T.push("Metabólico"); return T; };
  const unicos = L => new Set(L.map(x => ejKey(x.n))).size;
  function deApp(e) { // ejercicio de la biblioteca general
    const T = tipos(e.f, e.nombre), R = new Set(porPat(e.f.pat)); if (T.includes("Plyo")) R.add("salto"); if (T.includes("Movilidad") || T.includes("Respiración")) R.add("mov"); if (R.size) return [...R];
    return [T.includes("Activación") ? "act" : T.includes("Metabólico") ? "met" : "otros"];
  }
  function deClave(k, n, A) { // ejercicio de Grupos: manda la lista del generador en la que está
    const [a, b = ""] = String(k).split("|"), t = nrm(a === "Potencia" || a === "Metabolico" ? b : a);
    if (a === "Movilidad") return ["mov"]; if (a === "Activacion") return ["act"]; if (a === "Deceleracion") return ["salto"];
    if (/^triple/.test(t)) return ["triple"]; if (/^bisagra/.test(t)) return ["bisagra"]; if (/^empuje/.test(t)) return ["empuje"]; if (/^tracc/.test(t)) return ["traccion"];
    const e = A.get(ejKey(n)), R = e ? porPat(e.f.pat) : []; return R.length ? R : ["met"];
  }
  function todo() { // {sg: [{n, k, id, d, g}], ap: [{n, g, e}]}
    const L = app(), A = new Map(L.map(e => [e.k, e])), ya = new Set(), sg = [];
    const pon = (n, k, id, d) => { ya.add(ejKey(n)); sg.push({ n, k, id, d: d || "", g: deClave(k, n, A) }); };
    Object.keys(G.LIBRARY).forEach(k => G.LIBRARY[k].forEach(n => pon(n, k))); Object.values(EJ).forEach(e => pon(e.name, e.key, e.id, e.desc));
    return { sg, ap: L.filter(e => !e.sg.length && !ya.has(e.k)).map(e => ({ n: e.nombre, e, g: deApp(e) })) };
  }
  const az = (a, b) => a.n.localeCompare(b.n, "es", { sensitivity: "base" });

  /* ---------- pantalla ---------- */
  const filaSg = (x, corto) => `<li><div class="smg-r" style="cursor:default"><span><b>${esc(x.n)}</b><span class="smg-m">${esc(corto ? claveTx(x.id ? EJ[x.id] : { key: x.k }).split(" · ").slice(1).join(" · ") : claveTx(x.id ? EJ[x.id] : { key: x.k }).replace(/^Tercer ejercicio/, "Capacitativo"))}${x.d ? `. ${esc(x.d)}` : ""}</span></span>${x.id ? `<button class="btn" data-act="smg-ejx" data-id="${esc(x.id)}" aria-label="Quitar ${esc(x.n)} de Grupos">Quitar</button>` : ""}</div></li>`;
  const filaAp = x => `<li><div class="smg-r" style="cursor:default"><span><b>${esc(x.n)}</b><span class="smg-m">${esc([...x.e.f.tipo.slice(0, 2), ...x.e.f.mat.slice(0, 2)].join(" · ") || "Sin clasificar")}</span></span><button class="btn" data-act="smg-ba" data-n="${esc(x.n)}" aria-label="Añadir ${esc(x.n)} a Grupos">Añadir</button></div></li>`;
  const ul = L => `<ul class="smg-li">${L.join("")}</ul>`, TOPE = 40;
  const mas = (n, t) => n > t ? `<button class="btn smg-w" data-act="smg-bt">Ver los ${n}</button>` : "";
  function bento() {
    const T = todo(), C = GRU.map(([id, nom, , d]) => { const s = T.sg.filter(x => x.g.includes(id)), a = T.ap.filter(x => x.g.includes(id)); return { id, nom, d, s, a }; }).filter(c => c.s.length || c.a.length || c.id !== "otros");
    const r = (C.length - 2) % 3;
    return `<div class="smg-be">${C.map((c, i) => { const gr = i < 2, fin = i >= C.length - r && i > 1, w = gr ? 3 : fin ? 6 / r : 2;
      const P = ORDEN.map(p => [p, c.s.filter(x => papelDe(x.k) === p).length]).filter(x => x[1]);
      return `<button class="smg-bx${i < 4 ? " g" : ""}" style="--w:${w}" data-act="smg-bp" data-v="${c.id}"><span class="t"><b>${c.nom}</b>${fig(c.d)}</span><span class="n"><span><b>${unicos(c.s)}</b> en Grupos</span><span><b>${c.a.length}</b> de la app</span></span>${i < 4 ? `<span class="smg-m">${P.map(([p, n]) => `${NOM[p]} ${n}`).join(" · ")}</span>` : ""}</button>`; }).join("")}</div>`;
  }
  function busca(q) {
    const T = todo(), W = nrm(q).split(" ").filter(Boolean), v = t => { const z = nrm(t); return W.every(w => z.includes(w)); }, tp = S.smg.bt ? 9999 : TOPE;
    const s = T.sg.filter(x => v(`${x.n} ${claveTx(x.id ? EJ[x.id] : { key: x.k })} ${NOM[papelDe(x.k)]} ${x.d}`)).sort(az), a = T.ap.filter(x => v(x.n + " " + x.e.txt)).sort(az), hay = [...T.sg, ...T.ap].some(x => nrm(x.n) === nrm(q));
    return `${s.length ? `<section class="card"><div class="smg-b"><h2>En Grupos</h2><span class="smg-m">${s.length}</span></div>${ul(s.slice(0, tp).map(x => filaSg(x)))}</section>` : ""}${a.length ? `<section class="card"><div class="smg-b"><h2>De la app</h2><span class="smg-m">${a.length}</span></div>${ul(a.slice(0, tp).map(filaAp))}</section>` : ""}${mas(Math.max(s.length, a.length), tp)}
    ${hay ? "" : `<section class="card">${s.length || a.length ? "" : `<p class="smg-m">Ningún ejercicio coincide.</p>`}<button class="btn" data-act="smg-ba" data-n="${esc(q.trim())}">Añadir «${esc(q.trim())}» a Grupos</button></section>`}`;
  }
  function patron(id) {
    const g = GRU.find(x => x[0] === id), T = todo(), s = T.sg.filter(x => x.g.includes(id)).sort(az), a = T.ap.filter(x => x.g.includes(id)).sort(az), v = S.smg.bv || (s.length ? "sg" : "app"), tp = S.smg.bt ? 9999 : TOPE;
    const lista = v === "sg" ? ORDEN.map(p => { const L = s.filter(x => papelDe(x.k) === p); return L.length ? `<section class="card"><div class="smg-b"><h2>${NOM[p]}</h2><span class="smg-m">${L.length}</span></div>${ul(L.map(x => filaSg(x, true)))}</section>` : ""; }).join("") || `<section class="card"><p class="smg-m">Aún no hay ninguno en Grupos. Mira los de la app y añade los que quieras.</p></section>`
      : a.length ? `<section class="card"><p class="smg-m">Para usar uno en una sesión: Diseñar › Elegir. Con «Añadir», el generador también lo propondrá.</p>${ul(a.slice(0, tp).map(filaAp))}</section>${mas(a.length, tp)}` : `<section class="card"><p class="smg-m">No hay más ejercicios de este patrón en la app.</p></section>`;
    return `<div class="smg-h"><div><h1>${g[1]}</h1></div><button class="btn" data-act="smg-bp" data-v="">Todos los patrones</button></div>
    <div class="smg-seg smg-bs" role="group" aria-label="Qué ejercicios">${[["sg", "En Grupos", unicos(s)], ["app", "De la app", a.length]].map(([k, l, n]) => `<button data-act="smg-bv" data-v="${k}" aria-pressed="${v === k}">${l} (${n})</button>`).join("")}</div><div id="smg-bl">${lista}</div>`;
  }
  X.bibLista = () => S.smg.bq.trim() ? busca(S.smg.bq) : bento();
  VISTAS.bib = () => S.smg.bp ? patron(S.smg.bp) : `<div class="smg-h"><div><h1>Ejercicios</h1><p class="smg-m">Por patrón: los de Grupos y los del resto de la app</p></div></div><input type="search" id="smg-bq" value="${esc(S.smg.bq)}" placeholder="Buscar en todos" aria-label="Buscar ejercicio" autocomplete="off"><div id="smg-bl" style="margin-top:16px">${X.bibLista()}</div>`;
  A["smg-bp"] = el => { S.smg.bp = el.dataset.v; S.smg.bv = ""; S.smg.bt = false; pintar(true); };
  A["smg-bv"] = el => { S.smg.bv = el.dataset.v; S.smg.bt = false; pintar(); };
  A["smg-bt"] = () => { S.smg.bt = true; pintar(); };

  /* ---------- añadir a las listas del generador ---------- */
  const claves = p => Object.keys(G.LIBRARY).filter(k => papelDe(k) === p), corta = k => claveTx({ key: k }).split(" · ").slice(1).join(" · ") || "Deceleración";
  function propon(n) { // parte y grupo que más se parecen; siempre se puede cambiar
    const e = app().find(x => x.k === ejKey(n)) || null, f = e ? e.f : window.DMejer ? DMejer.propuesta({ nombre: n, gr: {}, pat: new Set(), sg: [], plyo: false }) : { tipo: [], pat: [], reg: [] }, T = tipos(f, n), g = S.smg.bp && S.smg.bp !== "otros" ? S.smg.bp : deApp({ f, nombre: n })[0], t = nrm(n);
    const p = T.includes("Movilidad") || T.includes("Respiración") || g === "mov" ? "Movilidad" : T.includes("Activación") || g === "act" ? "Activacion" : g === "salto" ? "Deceleracion" : T.includes("Potencia") ? "Potencia" : T.includes("Metabólico") || g === "met" ? "Metabolico" : "ASISTIDO/ANALÍTICO";
    const v = /\b(oh|overhead|militar|vertical|v|jalon|pull ?up|dominada\w*|chin ?up|pullover)\b/.test(t), K = claves(p), r = { triple: /^(potencia\||metabolico\|)?triple/, bisagra: /^(potencia\||metabolico\|)?bisagra/, empuje: v ? /empujes?(_v|$)/ : /empujes?(_h|$)/, traccion: v ? /tracci\w+(_v|$)/ : /tracci\w+(_h|$)/ }[g];
    const zona = p === "Movilidad" ? (T.includes("Respiración") ? "RESPIRACION" : ({ Tobillo: "TOBILLO", Pie: "TOBILLO", Cadera: "CADERA", Hombro: "HOMBRO", "Escápula": "HOMBRO" })[f.reg[0]] || (/^Columna/.test(f.reg[0] || "") ? "COLUMNA" : "")) : "";
    return { p, k: K.find(k => zona ? k === "Movilidad|" + zona : r && r.test(nrm(p === "Potencia" || p === "Metabolico" ? k : k.split("|")[0]))) || (p === "Metabolico" ? "Metabolico|Metabs" : K.length === 1 ? K[0] : "") };
  }
  const cuerpo = () => { const a = S.smgA, K = claves(a.p); return `<label class="smg-l" for="smg-bap">¿Para qué parte de la sesión?</label><select id="smg-bap">${ORDEN.map(p => `<option value="${p}" ${p === a.p ? "selected" : ""}>${NOM[p]}</option>`).join("")}</select>
    ${K.length > 1 ? `<label class="smg-l" for="smg-bak">${a.p === "Movilidad" ? "¿Qué zona?" : a.p === "Activacion" ? "¿Qué activa?" : a.p === "Tabata" ? "¿Qué trabaja?" : "¿Qué patrón?"}</label><select id="smg-bak"><option value="" ${a.k ? "" : "selected"} disabled>Elige</option>${K.map(k => `<option value="${k}" ${k === a.k ? "selected" : ""}>${esc(corta(k))}</option>`).join("")}</select>` : ""}`; };
  A["smg-ba"] = el => { const n = el.dataset.n; S.smgA = { n, ...propon(n) };
    modal(`<div class="smgm"><h2>Añadir a Grupos</h2><p><b>${esc(n)}</b></p><div id="smg-bac">${cuerpo()}</div><p class="muted small">El generador empezará a proponerlo ahí. Lo verá todo el equipo.</p><div class="row"><span class="spacer"></span><button class="btn" data-act="modal-close">Cancelar</button><button class="btn primary" data-act="smg-bok">Añadir</button></div></div>`); };
  document.addEventListener("change", ev => { const e = ev.target, a = S.smgA; if (!a) return;
    if (e.id === "smg-bap") { const g = corta(a.k || ""), K = claves(a.p = e.value); a.k = K.length === 1 ? K[0] : a.k && K.find(k => corta(k) === g) || ""; $("#smg-bac").innerHTML = cuerpo(); $("#smg-bap").focus(); } else if (e.id === "smg-bak") a.k = e.value; });
  A["smg-bok"] = async el => {
    const a = S.smgA; if (!a) return; if (!a.k) return falla("#smg-bak", "Elige dónde va");
    if ((G.LIBRARY[a.k] || []).some(n => nrm(n) === nrm(a.n)) || Object.values(EJ).some(e => e.key === a.k && nrm(e.name) === nrm(a.n))) { closeModal(); toast("Ya estaba ahí"); return; }
    const lib = ocupa(el), id = "sge" + rid(), [s, c] = a.k.split("|"), d = { id, key: a.k, name: a.n, desc: "", addedAt: Date.now(), autor: yo(), ...(s === "Movilidad" || s === "Activacion" ? { codes: [c] } : {}) };
    try { await write("sgejercicios/" + id, d); } catch (e) { lib(); return; }
    EJ[id] = d; S.smgA = null; alMotor(); closeModal(); pintar();
    toastUndo(`Añadido a ${min(NOM[a.p])}`, async () => { try { await remove("sgejercicios/" + id); } catch (e) { return; } delete EJ[id]; alMotor(); pintar(); });
  };

  /* ---------- Diseñar › Elegir: los de la app ---------- */
  X.deApp = (s, q) => { // los del mismo patrón; al buscar, todos los que coinciden
    const W = nrm(q).split(" ").filter(Boolean), g = deClave(s.keys[0], "", new Map()), ya = new Set(s.pool.map(ejKey)), enBloque = { Movilidad: "Movilidad", Activacion: "Activación" }[s.columnKey];
    const L = app().filter(e => !ya.has(e.k) && (W.length ? W.every(w => e.txt.includes(w) || nrm(e.nombre).includes(w)) : enBloque ? tipos(e.f, e.nombre).includes(enBloque) : deApp(e).some(x => g.includes(x)) && !e.f.tipo.some(t => t === "Movilidad" || t === "Activación"))).map(e => ({ n: e.nombre }));
    if (!L.length) return ""; const N = W.length ? 30 : 12;
    return `<h3 class="smg-l">De la app</h3><p class="muted small" style="margin:0">Se usa solo en esta sesión.</p><ul class="smg-li">${L.slice(0, N).map(x => `<li><button class="smg-r" data-act="smg-pon" data-v="${esc(x.n)}"><span>${esc(x.n)}</span>${x.n === s.name ? `<span class="smg-t ac">Puesto</span>` : ""}</button></li>`).join("")}</ul>${L.length > N ? `<p class="muted small">Hay ${L.length - N} más: escribe para encontrarlos.</p>` : ""}`;
  };

  const st = document.createElement("style");
  st.textContent = `.smg-be{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .smg-bx{display:flex;flex-direction:column;justify-content:space-between;gap:12px;min-height:132px;padding:16px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;text-align:left;cursor:pointer;min-width:0}
  .smg-bx.g{grid-column:1/-1}
  .smg-bx .t{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;width:100%}
  .smg-bx .t b{font-size:15px;line-height:1.3;overflow-wrap:anywhere;min-width:0}
  .smg-bx.g .t b{font-size:20px}
  .smg-fg{flex:none;width:44px;height:37px;color:var(--accent)}.smg-fg .ap{opacity:.45}
  .smg-bx.g .smg-fg{width:64px;height:54px}
  .smg-bx .n{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:13px;color:var(--muted)}
  .smg-bx .n b{font-size:17px;color:var(--ink);font-family:var(--f-num,inherit)}
  .smg-bs{margin:0 0 16px;max-width:480px}
  @media (hover:hover){.smg-bx:hover{border-color:var(--accent)}}
  @media (max-width:759px){.smg-be > .smg-bx:not(.g):last-child:nth-child(odd){grid-column:1/-1}}
  @media (max-width:374px){.smg-bx:not(.g) .smg-fg{display:none}}
  @media (min-width:760px) and (max-width:1023px){.smg-bx.g{grid-column:auto}.smg-be > .smg-bx:last-child:nth-child(odd){grid-column:1/-1}}
  @media (min-width:1024px){.smg-be{grid-template-columns:repeat(6,minmax(0,1fr));gap:16px}.smg-bx,.smg-bx.g{grid-column:span var(--w)}.smg-bx.g{min-height:168px}}`;
  document.head.appendChild(st);
  window.DMgejer = { todo, propon, GRU };
})();
