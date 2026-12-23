/* norealizado.js — «No realizado» por ejercicio y choques entre Diseñar y Registrar (tras siguientes.js, antes de arrastre.js).
   Campo del ejercicio `noHecho` = true (y `recuperado` = id de la sesión donde se volvió a poner | "descartado"). No cuenta para el avance, no borra
   kilos ni notas, no se copia nunca a otra sesión y se propone en la siguiente si allí no está ya. En DUO vale solo para el cliente que registras.
   Si se marcan todos los de un bloque, el bloque entero pasa a `noRealizado`. Diseñar enseña lo que Registrar no va a sacar (bloques apagados con
   ejercicios, bloques y ejercicios no realizados) y Registrar lo lista en `#nh-box`.
   Un solo símbolo ⏻ (`PW`) y dos palabras (Encender / Apagar) en todas partes: verde = encendido, gris tachado = apagado. En Diseñar, botón `.nh-pw`
   en cada bloque (sustituye a la casilla, que queda oculta; también en plantillas) y en cada ejercicio; en Registrar, `.nh-b` y `.rbnr`. */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined" || typeof blkProg === "undefined") return;
  const nombre = it => String(it.alt || it.ejercicio || it.ejemplos || it.cat || "").trim();
  const con = b => (b.items || []).filter(nombre);
  const hayEj = b => (b.items || []).some(it => String(it.ejercicio || "").trim());
  const titulo = b => b.nombre || BLK_LABEL[b.grupo] || "Bloque";
  const conDatos = it => !!(it.real || (it.sets || []).some(v => String(v ?? "").trim()) || (it.med || []).some(m => m && Object.values(m).some(v => String(v ?? "").trim())));
  const ses = () => S.view === "sesion" && S.draft && S.draft.scope === "session" && S.draft.data || null;
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;

  /* ---------- símbolo de encendido y apagado ---------- */
  const PW = on => `<svg class="nh-ico ${on ? "on" : "off"}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5v7.5"/><path d="M6.8 7.2a7.5 7.5 0 1 0 10.4 0"/>${on ? "" : `<path d="M4 4l16 16"/>`}</svg>`;
  const boton = (on, act, bi, ii, nom) => `<button type="button" class="nh-pw ${on ? "on" : "off"}" role="switch" aria-checked="${on}" data-act="${act}" data-b="${bi}"${ii === "" ? "" : ` data-i="${ii}"`} aria-label="${esc(nom)}: ${on ? "encendido" : "apagado"}" title="${on ? "Encendido: toca para apagarlo" : "Apagado: toca para encenderlo"}">${PW(on)}</button>`;

  /* ---------- limpiar siempre al copiar ---------- */
  const limpia = b => { delete b.noRealizado; delete b.recuperado; (b.items || []).forEach(it => { delete it.noHecho; delete it.recuperado; }); };
  sessionFromBlocks = (function (prev) { return function (...a) { const s = prev.apply(this, a); (s.bloques || []).forEach(limpia); return s; }; })(sessionFromBlocks);
  limpiaBloque = (function (prev) { return function (b) { const x = prev(b); limpia(x); return x; }; })(limpiaBloque);
  duoItemClean = (function (prev) { return function (it) { const y = prev(it); delete y.noHecho; delete y.recuperado; return y; }; })(duoItemClean);
  /* «Volver a planificada»: lo que se cerró como no realizado (y no se ha pasado ya a otra sesión) vuelve a estar por hacer */
  A["undo-done"] = (function (prev) { return function (...a) { const s = ses(); if (s) (s.bloques || []).forEach(b => { if (b.noRealizado && !b.recuperado) delete b.noRealizado; (b.items || []).forEach(it => { if (it.noHecho && !it.recuperado) delete it.noHecho; }); }); return prev.apply(this, a); }; })(A["undo-done"]);

  /* ---------- avance: no cuentan ---------- */
  blkProg = (function (prev) { return function (b) { return b.noRealizado || b.grupo === "metabolico" || !(b.items || []).some(it => it.noHecho) ? prev(b) : prev({ ...b, items: b.items.filter(it => !it.noHecho) }); }; })(blkProg);

  /* ---------- marcar y deshacer ---------- */
  function marcar(s, bi, ii) {
    const b = s.bloques[bi], it = b && b.items[ii]; if (!it) return; const D = S.draft, bak = dmClone(b);
    it.noHecho = true; delete it.hecho;
    const todo = b.grupo !== "metabolico" && con(b).length && con(b).every(x => x.noHecho);
    if (todo) { b.items.forEach(x => { delete x.noHecho; }); b.noRealizado = true; }
    if (S.vrPick) delete S.vrPick[s.id];
    queueSave(); render();
    toastUndo(todo ? `«${titulo(b)}»: bloque entero apagado` : `Apagado: ${nombre(it)}`, () => { if (S.draft !== D) return; Object.keys(b).forEach(k => delete b[k]); Object.assign(b, bak); if (S.vrPick && !todo) S.vrPick[s.id] = `${bi}.${ii}`; queueSave(); render(); });
  }
  const quitar = it => { delete it.noHecho; delete it.recuperado; };
  A["nh-no"] = el => { const s = ses(); if (s) marcar(s, +el.dataset.b, +el.dataset.i); };
  A["nh-si"] = el => { const s = ses(); const b = s && s.bloques[+el.dataset.b]; const it = b && b.items[+el.dataset.i]; if (!it) return; quitar(it); queueSave(); render(); toast(`Encendido: ${nombre(it)}`); };
  A["nh-met"] = el => { const s = ses(); const it = s && s.bloques[+el.dataset.b].items[+el.dataset.i]; if (!it) return; if (it.noHecho) quitar(it); else it.noHecho = true; queueSave(); render(); };
  A["nh-blk"] = el => { const s = S.draft && S.draft.data; const b = s && (s.bloques || [])[+el.dataset.b]; if (!b) return; const D = S.draft, off = b.activo === false; const bak = { a: b.activo, n: b.noRealizado, r: b.recuperado };
    b.activo = true; delete b.noRealizado; delete b.recuperado; queueSave(); render();
    toastUndo(`«${titulo(b)}» encendido: ya sale en Registrar`, () => { if (S.draft !== D) return; b.activo = bak.a; if (bak.n) b.noRealizado = bak.n; if (bak.r) b.recuperado = bak.r; queueSave(); render(); }); };
  /* interruptor del bloque en Diseñar y en las plantillas */
  A["nh-pwb"] = el => { const D = S.draft, b = D && D.data && (D.data.bloques || [])[+el.dataset.b]; if (!b) return; if (b.activo === false || b.noRealizado) { A["nh-blk"](el); return; }
    b.activo = false; queueSave(); render(); toastUndo(`«${titulo(b)}» apagado: no sale en Registrar`, () => { if (S.draft !== D) return; b.activo = true; queueSave(); render(); }); };
  A["nh-pwi"] = el => { const s = ses(); const it = s && s.bloques[+el.dataset.b].items[+el.dataset.i]; if (it) A[it.noHecho ? "nh-si" : "nh-no"](el); };
  /* en un bloque empezado, «No realizado» del bloque marca solo lo que falta (lo hecho no se pierde) */
  A["blk-nr"] = (function (prev) { return function (el) {
    const s = ses(); const b = s && s.bloques[+el.dataset.b]; if (!b || b.noRealizado || b.grupo === "metabolico") return prev(el);
    if (!con(b).some(it => it.hecho)) { b.items.forEach(quitar); return prev(el); }
    const D = S.draft, f = con(b).filter(it => !it.hecho && !it.noHecho); if (!f.length) { toast("Este bloque ya está completo"); return; }
    f.forEach(it => { it.noHecho = true; }); if (S.vrPick) delete S.vrPick[s.id]; queueSave(); render();
    toastUndo(`${pl(f.length, "ejercicio", "ejercicios")} de «${titulo(b)}» ${f.length === 1 ? "apagado" : "apagados"}`, () => { if (S.draft !== D) return; f.forEach(quitar); queueSave(); render(); });
  }; })(A["blk-nr"]);

  /* ---------- fila en Registrar ---------- */
  itemRegHtml = (function (prev) { return function (s, b, bi, it, ii) {
    let h = prev(s, b, bi, it, ii); if (!h || b.grupo === "metabolico") return h;
    if (!it.noHecho) {
      if (it.hecho || !nombre(it)) return h;
      const k = h.lastIndexOf("</div>", h.lastIndexOf("</div>") - 1); if (k < 0) return h; // dentro de .rbody, al final
      return h.slice(0, k) + `<button type="button" class="nh-b" data-act="nh-no" data-b="${bi}" data-i="${ii}" aria-label="Apagar ${esc(nombre(it))}: hoy no se hace">${PW(true)}<span>Apagar</span></button>` + h.slice(k);
    }
    const cl = ((h.match(/class="reg-item([^"]*)"/) || [])[1] || "").replace(/\b(done|rgone)\b/g, "");
    const lab = (h.match(/<span class="rnb num[^"]*">([^<]*)<\/span>/) || [])[1] || String(ii + 1); const grip = (h.match(/<button type="button" class="rgrip"[\s\S]*?<\/button>/) || [""])[0];
    return `<div class="reg-item nh${cl}" data-b="${bi}" data-i="${ii}"><span class="nh-n" aria-hidden="true" title="${lab}">${PW(false)}</span><div class="nh-t"><s>${esc(nombre(it))}</s><small>Apagado · no realizado${it.recuperado ? it.recuperado === "descartado" ? " · descartado" : " · ya pasado a otra sesión" : ""}</small></div><button type="button" class="btn sm nh-u" data-act="nh-si" data-b="${bi}" data-i="${ii}" aria-label="Encender ${esc(nombre(it))}">${PW(true)}Encender</button>${grip}</div>`;
  }; })(itemRegHtml);
  metRegHtml = (function (prev) { return function (b, bi) {
    const h = prev(b, bi); const L = (b.items || []).map((it, ii) => ({ it, ii })).filter(x => nombre(x.it)); if (L.length < 2) return h;
    return h + `<div class="nh-met"><span>¿Algo que no ha hecho? Tócalo para apagarlo:</span>${L.map(({ it, ii }) => `<button type="button" class="chip" data-act="nh-met" data-b="${bi}" data-i="${ii}" aria-pressed="${!!it.noHecho}">${PW(!it.noHecho)}<span>${esc(nombre(it))}</span></button>`).join("")}</div>`;
  }; })(metRegHtml);

  /* bloque en Registrar: el mismo símbolo y las mismas palabras */
  regBlockHtml = (function (prev) { return function (s, b, bi) {
    let h = prev(s, b, bi); if (!h) return h;
    if (b.noRealizado) return h.replace(/(<button class="btn sm")( data-act="blk-nr" data-b="\d+")>Deshacer<\/button>/, `<button class="btn sm nh-enc"$2>${PW(true)}Encender</button>`).replace(/<span class="rbm">No realizado/, `<span class="rbm">Apagado · no realizado`).replace(`<header class="rbh">`, `<header class="rbh"><span class="nh-n" aria-hidden="true">${PW(false)}</span>`);
    return h.replace(/(<button class="btn sm ghost rbnr"[^>]*>)No realizado<\/button>/, `$1${PW(true)}Apagar</button>`);
  }; })(regBlockHtml);

  /* ---------- cierre: lo que queda sin marcar en bloques empezados ---------- */
  const sueltos = s => finPend(s).filter(x => x.p.done > 0 && x.b.grupo !== "metabolico").flatMap(x => con(x.b).filter(it => !it.hecho && !it.noHecho && !conDatos(it)));
  A["fin-ses"] = (function (prev) { return function (...a) {
    const r = prev.apply(this, a); const s = ses(); if (!s || s.estado === "hecha") return r; const L = sueltos(s); if (!L.length) return r;
    const m = document.querySelector("#modal .modal"); const go = m && (m.querySelector(".finlist")); if (!go) return r; const ya = m.querySelector("#fin-nr");
    const html = `<label class="chk finchk"><input type="checkbox" id="fin-ni" checked> ${L.length === 1 ? "El ejercicio sin marcar" : "Los ejercicios sin marcar"} (${esc(L.map(nombre).join(", "))}) ${L.length === 1 ? "queda" : "quedan"} apagado${L.length === 1 ? "" : "s"} (no realizado${L.length === 1 ? "" : "s"}). Si ${L.length === 1 ? "lo ha hecho" : "los ha hecho"}, quita esta casilla o vuelve y márca${L.length === 1 ? "lo" : "los"}.</label>`;
    (ya ? ya.closest("label") : go).insertAdjacentHTML("afterend", html); return r;
  }; })(A["fin-ses"]);
  A["fin-go"] = (function (prev) { return function (...a) { const s = ses(); const c = document.getElementById("fin-ni"); if (s && c && c.checked && s.estado !== "hecha") sueltos(s).forEach(it => { it.noHecho = true; }); return prev.apply(this, a); }; })(A["fin-go"]);

  /* ---------- siguiente sesión: ejercicios sueltos pendientes ---------- */
  function pendItems(s) {
    const tiene = new Set((s.bloques || []).filter(b => b.activo !== false).flatMap(b => (b.items || []).map(it => normName(it.ejercicio || "")))); const out = [], ya = new Set();
    sessionsOf(s.clientId).filter(x => x.id !== s.id && x.estado === "hecha" && (x.fecha || "") <= (s.fecha || today())).sort(byFechaDesc).slice(0, 2).forEach(x => (x.bloques || []).forEach((b, bi) => {
      if (b.activo === false || b.noRealizado || b.grupo === "metabolico") return;
      (b.items || []).forEach((it, ii) => { const k = normName(it.ejercicio || ""); if (it.noHecho && !it.recuperado && k && !tiene.has(k) && !ya.has(k)) { ya.add(k); out.push({ sid: x.id, fecha: x.fecha, b, bi, it, ii }); } });
    })); return out;
  }
  pendHtml = (function (prev) { return function (s) {
    const h = prev(s); if (s.estado === "hecha") return h; const P = pendItems(s); if (!P.length) return h;
    const filas = P.map(p => { const d = `data-sid="${esc(p.sid)}" data-b="${p.bi}" data-i="${p.ii}"`; return `<div class="pendr g-${esc(p.b.grupo || "otro")}"><span class="pdot"></span><span><b>${esc(p.it.ejercicio)}</b> <span class="small muted">· ${esc(titulo(p.b))} · ${esc(fmt(p.fecha))}</span></span><span class="spacer"></span><button class="btn sm primary" data-act="nh-add" ${d}>＋ Añadir</button><button class="btn sm ghost" data-act="nh-skip" ${d}>Descartar</button></div>`; }).join("");
    if (h.includes("</section>")) { const e = h.lastIndexOf("</section>"); return h.slice(0, e) + filas + h.slice(e); }
    return `<section class="card pendc"><div class="row" style="gap:8px"><b>Pendiente de sesiones anteriores</b><span class="small muted">Ejercicios que no se hicieron y no están en esta sesión.</span></div>${filas}</section>`;
  }; })(pendHtml);
  async function marcaIt(el, val) { const o = S.sessions[el.dataset.sid]; if (!o) return null; const x = dmClone(o); const b = (x.bloques || [])[+el.dataset.b], it = b && (b.items || [])[+el.dataset.i]; if (!it) return null; it.recuperado = val; x.actualizada = new Date().toISOString(); S.sessions[x.id] = x; try { await write("sessions/" + x.id, x); } catch (e) { toast("No se ha podido guardar: revisa la conexión"); } return { b, it }; }
  A["nh-skip"] = async el => { await marcaIt(el, "descartado"); render(); toast("Descartado"); };
  A["nh-add"] = async el => {
    const s = ses(); const o = s && S.sessions[el.dataset.sid]; const ob = o && o.bloques[+el.dataset.b]; if (!ob || !ob.items[+el.dataset.i]) return;
    const nb = limpiaBloque({ ...ob, items: [ob.items[+el.dataset.i]] }); const it = nb.items[0]; delete it.ss; delete it.uid; delete it.eva;
    let t = (s.bloques || []).find(b => b.activo !== false && !b.noRealizado && b.grupo === nb.grupo && bnKey(b) === bnKey(nb)) || (s.bloques || []).find(b => b.activo !== false && !b.noRealizado && b.grupo === nb.grupo);
    if (t) { const L = (t.items ||= []); const v = L.findIndex(x => !nombre(x) && !x.patron); if (v >= 0) L[v] = { ...it, ss: L[v].ss }; else { if (L.length) L[L.length - 1].ss = false; L.push(it); } }
    else { let pos = (s.bloques ||= []).findIndex(b => G_ORDER.indexOf(b.grupo) > G_ORDER.indexOf(nb.grupo)); if (pos < 0) pos = s.bloques.length; s.bloques.splice(pos, 0, nb); t = nb; }
    queueSave(); await marcaIt(el, s.id); render(); toast(`${it.ejercicio}: añadido a «${titulo(t)}»`);
  };

  /* ---------- lo que Registrar no saca, a la vista en los dos sitios ---------- */
  S.nhVer = S.nhVer || {};
  A["nh-ver"] = () => { const s = ses(); if (!s) return; S.nhVer[s.id] = !S.nhVer[s.id]; render(); };
  const lista = b => { const L = con(b).map(nombre); return esc(L.slice(0, 3).join(", ")) + (L.length > 3 ? ` y ${L.length - 3} más` : ""); };
  function interruptores(d) {
    const box = document.getElementById("blocks"); if (!box) return;
    [...box.querySelectorAll(":scope > section.blk")].forEach((sec, bi) => {
      const b = (d.bloques || [])[bi], ck = sec.querySelector(".blk-h > input[type=checkbox]"); if (!b || !ck || sec.querySelector(".blk-h > .nh-pw")) return;
      ck.hidden = true; ck.insertAdjacentHTML("beforebegin", boton(b.activo !== false && !b.noRealizado, "nh-pwb", bi, "", `Bloque ${titulo(b)}`));
    });
    document.querySelectorAll("#bbnav .bbs[data-i]").forEach(c => { const b = (d.bloques || [])[+c.dataset.i]; if (!b || !(b.activo === false || b.noRealizado)) return; c.classList.remove("ok"); c.classList.add("off"); const n = c.querySelector(".bbn"), m = c.querySelector("small"); if (n) n.innerHTML = PW(false); if (m) m.textContent = "apagado"; });
  }
  function enDisenar(s) {
    const box = document.getElementById("blocks"); if (!box) return; const plan = s.estado !== "hecha";
    [...box.querySelectorAll(":scope > section.blk")].forEach((sec, bi) => {
      const b = (s.bloques || [])[bi]; if (!b) return; const off = b.activo === false;
      const nota = off && hayEj(b) ? [`Bloque apagado`, `${plan ? "No sale" : "No salió"} en Registrar: ${lista(b)}`, "Encender"] : !off && b.noRealizado ? [plan ? `Bloque apagado en Registrar` : `Bloque no realizado`, plan ? `Hoy no se hace: ${lista(b)}` : "No dio tiempo a hacerlo", plan ? "Encender" : ""] : null;
      const hd = sec.querySelector(".blk-h");
      if (nota && hd) { sec.classList.add("nh-av"); hd.insertAdjacentHTML("afterend", `<div class="nh-n1"><span><b>${nota[0]}</b><small>${nota[1]}</small></span>${nota[2] ? `<button type="button" class="btn sm" data-act="nh-blk" data-b="${bi}">${PW(true)}${nota[2]}</button>` : ""}</div>`); }
      if (off) return;
      (b.items || []).forEach((it, ii) => { const row = sec.querySelector(`.items .item[data-b="${bi}"][data-i="${ii}"]`) || sec.querySelectorAll(".items > .item")[ii]; const sum = row && row.querySelector(":scope > .vd-sum");
        if (sum && plan) { if (nombre(it) && !b.noRealizado) { sum.insertAdjacentHTML("afterend", boton(!it.noHecho, "nh-pwi", bi, ii, nombre(it))); if (it.noHecho) { row.classList.add("nh-off"); const nm = sum.querySelector(".vd-nm"); if (nm) nm.insertAdjacentHTML("beforeend", `<small class="nh-offt">Apagado · hoy no se hace</small>`); } } return; }
        if (!it.noHecho) return; if (row) row.insertAdjacentHTML("afterend", `<div class="nh-n1 it"><span><b>${plan ? "↑ Apagado" : "↑ No realizado"}</b></span>${plan ? `<button type="button" class="btn sm" data-act="nh-si" data-b="${bi}" data-i="${ii}">${PW(true)}Encender</button>` : ""}</div>`); });
    });
  }
  function resumen(s) {
    const reg = S.mode === "registrar", stack = document.querySelector("#main .stack"); if (!stack || s.estado === "hecha") return; const F = [];
    (s.bloques || []).forEach((b, bi) => {
      if (b.activo === false) { if (hayEj(b)) F.push([titulo(b), `Bloque entero · ${lista(b)}`, "nh-blk", bi, "", "Encender"]); return; }
      if (b.noRealizado) { F.push([titulo(b), `Bloque entero · ${lista(b)}`, "nh-blk", bi, "", "Encender"]); return; }
      (b.items || []).forEach((it, ii) => { if (it.noHecho && nombre(it)) F.push([nombre(it), `Ejercicio de ${esc(titulo(b))}`, "nh-si", bi, ii, "Encender"]); });
    });
    if (!F.length) return; const ab = !!S.nhVer[s.id];
    const html = `<section id="nh-box" class="nh-box"><button type="button" class="nh-h" data-act="nh-ver" aria-expanded="${ab}">${PW(false)}<span>Apagado hoy</span><b class="num">${F.length}</b><span class="sp"></span><small>${ab ? "Ocultar" : "Ver"}</small></button>${ab ? F.map(f => `<div class="nh-f"><span><b>${esc(f[0])}</b><small>${f[1]}</small></span><button type="button" class="btn sm" data-act="${f[2]}" data-b="${f[3]}" data-i="${f[4]}">${PW(true)}${f[5]}</button></div>`).join("") : ""}</section>`;
    if (!reg) { const av = document.getElementById("vd-av"), bl = document.getElementById("blocks"); if (av) av.insertAdjacentHTML("afterend", html); else if (bl) bl.insertAdjacentHTML("beforebegin", html); return; }
    const ref = stack.querySelector(".ss-resto-t") || stack.querySelector(":scope > .rblk"); if (ref) ref.insertAdjacentHTML("beforebegin", html); else stack.insertAdjacentHTML("afterbegin", html);
  }

  /* si en Diseñar cambia el orden o el número de ejercicios, «Ahora» y los bloques plegados (que van por posición) se reinician */
  let ULT = null; const firma = s => s.id + "|" + (s.bloques || []).map(b => (b.nombre || "") + ":" + (b.activo === false ? 0 : 1) + (b.items || []).map(it => it.uid || it.ejercicio || "").join(",")).join("|");
  render = (function (prev) { return function (...a) {
    const s = ses(), reg = s && S.mode === "registrar";
    try { if (reg && ULT && ULT.id === s.id && ULT.dis && ULT.f !== firma(s)) { if (S.vrPick) delete S.vrPick[s.id]; if (S.regFold) delete S.regFold[s.id]; if (S.showDone) S.showDone.clear(); } } catch (e) {}
    const r = prev.apply(this, a);
    try { const d = ses(); if (S.mode !== "registrar" && S.draft && S.draft.data && document.getElementById("blocks")) interruptores(S.draft.data); if (d) { if (S.mode === "registrar") { resumen(d); ULT = { id: d.id, f: firma(d) }; } else { enDisenar(d); resumen(d); if (ULT && ULT.id === d.id) ULT.dis = true; } } } catch (e) { console.error("norealizado.js", e); }
    return r; }; })(render);

  /* «Apagar» comparte fila con «+ Serie» y las notas, para no alargar la tarjeta */
  const junta = () => document.querySelectorAll("#vr-now .reg-item .rbody > .nh-b").forEach(b => { const t = b.parentElement.querySelector(":scope > .ritools:not(.rimore)"); if (t) t.append(b); });
  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { junta(); } catch (e) { console.error("norealizado.js", e); } return r; }; })(render);

  const st = document.createElement("style"); st.id = "nh-css";
  st.textContent = `
  .nh-ico{flex:none;display:block} .nh-ico.on{color:var(--ok)} .nh-ico.off{color:var(--muted)}
  .nh-pw{flex:none;display:grid;place-items:center;width:44px;height:44px;padding:0;border-radius:50%;border:1px solid color-mix(in srgb,var(--ok) 45%,var(--line));background:color-mix(in srgb,var(--ok) 12%,var(--surface));cursor:pointer}
  .nh-pw.off{border:1px dashed color-mix(in srgb,var(--muted) 60%,var(--line));background:var(--surface-2)} .nh-pw:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
  #blocks .blk-h > input[type=checkbox][hidden]{display:none!important}
  body.vis-dis #blocks .items .item.vd-c > .nh-pw{display:grid!important;width:40px;height:40px;position:relative;margin-right:4px} .item.vd-c > .nh-pw::after{content:"";position:absolute;inset:-4px}
  @media (max-width:700px){#blocks .blk-h > .nh-pw ~ .bnwrap{flex:1 1 calc(100% - 64px)}}
  #blocks .blk:has(> .blk-h > .nh-pw.off) > .items{opacity:.55}
  .item.nh-off .vd-sum .vd-nm b{text-decoration:line-through;color:var(--muted)} .item.nh-off .vd-sum .vd-lab,.item.nh-off .vd-sum .vd-rx,.item.nh-off .vd-sum small:not(.nh-offt){opacity:.55} .vd-nm .nh-offt{display:block;color:var(--ink)!important;font-size:13px}
  .bbs .bbn .nh-ico{width:16px;height:16px}
  .btn .nh-ico{width:18px;height:18px} .nh-u,.nh-enc,.rbnr,.nh-n1 .btn,.nh-f .btn{display:inline-flex!important;align-items:center;gap:4px}
  .nh-b{gap:8px;}
  .nh-met .chip{display:inline-flex;align-items:center;gap:4px} .nh-met .chip .nh-ico{width:16px;height:16px}
  .rblk.nr .rbh > .nh-n{display:flex;justify-content:center} .rblk.nr .rbn{text-decoration:line-through;color:var(--muted)}
  .nh-b{display:flex;align-items:center;justify-content:center;width:100%;min-height:44px;margin-top:8px;padding:4px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  body.vis-reg .rbitems:not(.vr-items) .reg-item .nh-b{display:none}
  #vr-now .ritools > .nh-b{width:auto;margin:0 0 0 auto} #vr-now .ritools:has(> .nh-b) > .rplus{margin-left:0!important}
  .reg-item.nh.nh{display:flex!important;align-items:center;gap:8px;min-height:52px;padding:4px 8px!important;background:transparent}
  .nh-n{flex:none;min-width:26px;text-align:center;font-size:13px;color:var(--muted)}
  .nh-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px} .nh-t s{font-size:15px;color:var(--muted);overflow-wrap:anywhere} .nh-t small{font-size:13px;color:var(--ink)}
  .reg-item.nh .nh-u{flex:none;min-height:44px} #vr-now .reg-item.nh .rgrip{display:none}
  .nh-met{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px} .nh-met > span{flex-basis:100%;font-size:13px;color:var(--muted)} .nh-met .chip{min-height:44px} .nh-met .chip[aria-pressed="true"] > span{text-decoration:line-through;color:var(--muted)}
  .nh-n1{display:flex;align-items:center;gap:8px;margin:8px 0;padding:8px 12px;border-radius:12px;border:1px solid color-mix(in srgb,var(--warn) 45%,var(--line));background:color-mix(in srgb,var(--warn) 10%,var(--surface))}
  .nh-n1 > span{flex:1;min-width:0} .nh-n1 b{font-size:15px;color:var(--ink)} .nh-n1 small{display:block;font-size:13px;line-height:1.35;color:var(--ink);overflow-wrap:anywhere} .nh-n1 .btn{flex:none;min-height:44px} .nh-n1.it{padding:4px 4px 4px 12px;margin:0 0 8px}
  .blk.off.nh-av{opacity:1} .blk.off.nh-av .blk-h > *{opacity:.6} .blk .blk-h > .nh-pw.nh-pw{opacity:1}
  .nh-box{margin:0 0 8px;border:1px solid var(--line);border-radius:12px;background:var(--surface);overflow:hidden}
  .nh-h{display:flex;align-items:center;gap:8px;width:100%;min-height:48px;padding:8px 12px;border:0;background:transparent;color:var(--ink);font:inherit;font-size:15px;font-weight:600;text-align:left;cursor:pointer} .nh-h .sp{flex:1} .nh-h small{font-size:13px;color:var(--muted)}
  .nh-h b{min-width:24px;padding:1px 8px;border-radius:12px;text-align:center;font-size:13px;background:color-mix(in srgb,var(--warn) 18%,var(--surface));color:var(--ink)}
  .nh-f{display:flex;align-items:center;gap:8px;padding:8px 12px;border-top:1px solid var(--line)} .nh-f > span{flex:1;min-width:0} .nh-f b{display:block;font-size:15px;overflow-wrap:anywhere} .nh-f small{display:block;font-size:13px;color:var(--muted);overflow-wrap:anywhere} .nh-f .btn{flex:none;min-height:44px}`;
  document.head.appendChild(st);
  window.DMnh = { pendItems, sueltos, PW };
})();
