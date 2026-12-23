/* DE MOVEMENT book · Textos de WhatsApp más claros y con aire
   - Al finalizar una sesión ya NO se abre solo el WhatsApp: en «Finalizar sesión» hay una casilla «Preparar WhatsApp para otro
     entrenador» (desmarcada). En una sesión hecha, «📲 WhatsApp para entrenador» lo abre cuando se quiera.
   - Ese WhatsApp va dirigido a otro entrenador, no al cliente: cómo fue (RPE, estado, EVA, zonas), lo que hay que tener en cuenta
     y cada ejercicio con su pauta y lo que se hizo de verdad (kg por serie, alternativas, notas) para poder repetirla o seguirla.
   - Sesión para otro entrenador (Diseñar → WhatsApp): datos clave arriba, separador, cada ejercicio en su línea y la pauta debajo.
   - Ficha de sustitución de vacaciones: cada apartado en su párrafo (misma numeración que la plantilla de Notion: 1–5 y 7).
   Si algo no gustara, quitar este archivo de index.html deja los textos como estaban. */
(function () {
  "use strict";
  const EMO = { movilidad: "🧘", activacion: "⚡", potencia: "🚀", fuerza: "🏋️", complementario: "➕", metabolico: "❤️‍🔥", otro: "▪️" };
  const SEP = "━━━━━━━━━━━━";
  const limpio = t => String(t || "").replace(/\s+/g, " ").trim();
  // «PAT RESPI bicho BOLA» → «Pat respi bicho bola» (se lee mejor que todo en mayúsculas o Cada Palabra Así)
  const frase = t => { const x = limpio(t).toLowerCase(); const i = x.search(/[a-záéíóúñü]/); return i < 0 ? x : x.slice(0, i) + x.charAt(i).toUpperCase() + x.slice(i + 1); };
  const nombre1 = c => { const n = limpio(c && c.nombre).split(" ")[0] || ""; return n ? n.charAt(0).toUpperCase() + n.slice(1).toLowerCase() : ""; };
  const fechaLarga = f => { try { const d = new Date(f + "T12:00:00"); return d.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }).replace(",", ""); } catch (e) { return f || ""; } };
  const titBloque = b => b.nombre || BLK_LABEL[b.grupo] || "Bloque";

  /* ---------- 1 · resumen para el cliente ---------- */
  function proxima(s) {
    try { return sessionsOf(s.clientId).filter(x => x.id !== s.id && x.estado !== "hecha" && (x.fecha || "") > (s.fecha || "")).sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)))[0] || null; } catch (e) { return null; }
  }
  waResumen = function (s) {
    const c = S.clients[s.clientId] || {}; const nom = nombre1(c);
    const L = [`Hola${nom ? " " + nom : ""} 👋`, `Así fue tu sesión del *${fechaLarga(s.fecha)}*:`];
    if (s.improvisada) L.push("", "🔄 *Hoy adaptamos la sesión a cómo venías*", s.improvisada.enfoque ? `_${limpio(s.improvisada.enfoque)}_` : "");
    const logros = [], bloques = [], nr = [];
    (s.bloques || []).forEach(b => {
      if (b.activo === false) return; const tit = titBloque(b);
      if (b.noRealizado) { nr.push(tit); return; }
      const out = [];
      if (b.grupo === "metabolico") { const p = blkProg(b); if (p.done) out.push(`• ${frase(metodoTxt(b) || "Trabajo metabólico")}`); }
      else (b.items || []).forEach(it => {
        if (!it.hecho) return; const nm = ejName(it) || it.ejemplos || it.cat; if (!nm) return;
        out.push(`• ${frase(nm)}`);
        const lg = itemLogro(s, it); if (lg) logros.push(`${lg.startsWith("🏆") ? "🏆" : "📈"} ${frase(nm)}: ${lg.startsWith("🏆") ? "¡nuevo récord!" : "has mejorado"}`);
        if (it.nota && it.nota.trim()) out.push(`      _${limpio(it.nota)}_`);
      });
      if (!out.length) return;
      bloques.push([`${EMO[b.grupo] || "▪️"} *${tit}*`, ...out, ...(b.notaBloque && b.notaBloque.trim() ? [`📝 _${limpio(b.notaBloque)}_`] : [])]);
    });
    if (logros.length) L.push("", "*Lo mejor de hoy*", ...logros);
    bloques.forEach(B => L.push("", ...B));
    if (nr.length) L.push("", `⏭️ Lo dejamos para la próxima: ${nr.join(", ")}`);
    const px = proxima(s);
    L.push("", `¡Buen trabajo${nom ? ", " + nom : ""}! 💪`);
    if (px && px.fecha && px.fecha >= today()) L.push(`Nos vemos el ${fechaLarga(px.fecha)}.`);
    return L.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  };

  /* ---------- 2 · sesión para otro entrenador ---------- */
  waSesion = function (s, o) {
    o = o || {}; const c = S.clients[s.clientId] || {}; const nom = c.nombre || ""; const L = [];
    if (o.para) L.push(`Hola ${o.para} 👋`, `Te paso la sesión de *${nom}*${s.fecha ? ` para el *${fechaLarga(s.fecha)}*` : ""}.`, "");
    L.push(`🏋️ *SESIÓN · ${nom.toUpperCase()}*`);
    if (s.fecha || s.duracion) L.push(`📅 ${[s.fecha ? fechaLarga(s.fecha) : "", s.duracion ? `${s.duracion} min` : ""].filter(Boolean).join(" · ")}`);
    const tipo = [sesTitle(s), s.rpeObjetivo ? `RPE objetivo ${s.rpeObjetivo}` : ""].filter(Boolean).join(" · "); if (tipo) L.push(`🏷️ ${tipo}`);
    if (s.objetivo) L.push(`🎯 *Objetivo:* ${limpio(s.objetivo)}`);
    if (o.salud) {
      const Z = zAct(c); const ln = lastNoteFor(s.clientId, s.fecha, s.id);
      if (Z.length || (ln && ln.prox)) L.push("");
      if (Z.length) L.push(`⚠️ *Ojo con:* ${Z.map(z => z.zona + (z.nota ? ` (${z.nota})` : "")).join(", ")}`);
      if (ln && ln.prox) L.push(`📌 *De la última sesión:* ${limpio(ln.prox)}`);
    }
    let k = 0;
    (s.bloques || []).filter(b => b.activo !== false && (b.items || []).some(it => it.ejercicio || it.ejemplos || it.cat)).forEach(b => {
      k++;
      const rest = (typeof blkRest === "function" && b.grupo !== "metabolico") ? blkRest(b) : 0; const met = b.grupo === "metabolico" && typeof metodoTxt === "function" ? metodoTxt(b) : "";
      const extra = [b.min ? `${b.min} min` : "", met, rest ? `descanso ${waSecs(rest)}` : ""].filter(Boolean).join(" · ");
      L.push("", SEP, `${EMO[b.grupo] || "▪️"} *${k}. ${titBloque(b).toUpperCase()}*`); if (extra) L.push(`_${extra}_`); L.push("");
      const NU = b.grupo !== "metabolico" ? ssNums(b.items || []) : null; const G = NU ? ssGroups(b.items || []) : [];
      (b.items || []).forEach((it, i) => {
        const name = it.ejercicio || it.ejemplos || it.cat; if (!name) return;
        if (G[i] && G[i].pos === "first") L.push(`🔗 _Superserie ${NU[i].n} (alternar)_`);
        const rx = [it.series && it.reps ? `${it.series}×${it.reps}` : (it.series || it.reps || ""), it.carga, it.rpe ? `RPE ${it.rpe}` : "", it.descanso && !(rest && restSec(it.descanso) === rest) ? `descanso ${it.descanso}` : ""].filter(Boolean).join(" · ");
        L.push(`${NU ? NU[i].lab + "." : "•"} ${limpio(name)}`);
        if (rx) L.push(`      ${rx}`);
        if (it.cue) L.push(`      📝 _${limpio(it.cue)}_`);
      });
      if (b.notaDiseno) L.push(`📝 _${limpio(b.notaDiseno)}_`);
    });
    L.push("", SEP, "_DE MOVEMENT_");
    return L.join("\n").replace(/\n{3,}/g, "\n\n");
  };

  /* ---------- 3 · ficha de sustitución ---------- */
  if (typeof rvTexto === "function") {
    rvSesResumen = function (s) {
      if (!s) return "";
      return (s.bloques || []).filter(b => b.activo !== false && !b.noRealizado).map(b => {
        const it = (b.items || []).filter(i => i.ejercicio && i.hecho !== false).map(i => {
          const kg = (i.sets || []).map(x => parseFloat(String(x).replace(",", "."))).filter(x => x > 0);
          const rx = [i.series && i.reps ? `${i.series}×${i.reps}` : (i.reps || ""), kg.length ? `${Math.max(...kg)} kg` : (i.carga || "")].filter(Boolean).join(" · ");
          return `   • ${limpio(i.ejercicio)}${rx ? ` (${rx})` : ""}`;
        });
        return it.length ? `_${titBloque(b)}_\n${it.join("\n")}` : "";
      }).filter(Boolean).join("\n");
    };
    rvTexto = function (c) {
      const r = c.relevo; const s = r.ultimaSid && S.sessions[r.ultimaSid]; const al = RV_AL.find(a => a[0] === r.alerta);
      const zon = [...(c.condiciones || []).slice(0, 2)].filter(Boolean).join(", ");
      const det = [c.perfil, faseName(c.fase), zon].filter(Boolean).join(" · ");
      const L = [`👤 *${c.nombre}*`]; if (det) L.push(`_${det}_`);
      if (r.diasSust > 0) L.push(`📆 *Sesiones que hay que cubrir:* ${r.diasSust}`);
      (r.dias || []).filter(d => d && d.f && d.q).sort((a, b) => a.f.localeCompare(b.f)).forEach(d => L.push(`   • ${fechaLarga(d.f)}: ${d.q}`));
      const pu = [window.DMcubrir ? DMcubrir.dispTx(DMcubrir.dispDe(r)) : "", r.disponibilidad].filter(Boolean).join(" · "); if (pu) L.push(`🗓 *Puede venir:* ${pu}`);
      L.push(`${al ? al[1] : "⚪"} *Alerta rápida:* ${r.alertaTxt || (al ? al[2] : "—")}`);
      const sec = (n, t, v) => L.push("", `*${n}. ${t}*`, v || "—");
      sec(1, "Snapshot", r.snapshot);
      sec(2, "Objetivo del bloque actual", r.objetivo);
      sec(3, `Última sesión relevante${s ? ` (${fmt(s.fecha)})` : ""}`, [r.ultimaTxt, s ? rvSesResumen(s) : ""].filter(Boolean).join("\n"));
      sec(4, "Qué NO hacer", r.noHacer);
      sec(5, "Perfil de comunicación", r.comunicacion);
      sec(7, "Registro de vuelta", "Cuando termines, mándame:\n• Sesiones hechas y fechas\n• Qué trabajasteis\n• Cómo respondió (EVA, RPE)\n• Incidencias\n• Qué recomiendas");
      return L.join("\n");
    };
  }

  /* ---------- 4 · al finalizar: WhatsApp para otro entrenador, solo si se pide ---------- */
  const real = it => { try { return typeof realTxt === "function" ? realTxt(it) : []; } catch (e) { return []; } };
  waResumen = function (s) {
    const c = S.clients[s.clientId] || {}; const r = s.registro || {}; const L = [];
    L.push(`✅ *SESIÓN HECHA · ${limpio(c.nombre).toUpperCase()}*`);
    L.push(`📅 ${[fechaLarga(s.fecha), s.duracion ? `${s.duracion} min` : ""].filter(Boolean).join(" · ")}`);
    try { L.push(`🏷️ ${sesTitle(s)}`); } catch (e) {}
    let eva = ""; try { eva = (r.zonas || []).length && typeof zonaEvaTxt === "function" ? zonaEvaTxt(r) : ""; } catch (e) {}
    if (!eva && r.evaFin !== null && r.evaFin !== undefined && r.evaFin !== "") eva = String(r.evaFin);
    const como = [r.rpe !== null && r.rpe !== undefined && r.rpe !== "" ? `RPE ${r.rpe}` : "", r.semaforo ? semLabel(r.semaforo) : "", eva ? `EVA final ${eva}` : ""].filter(Boolean);
    if (como.length) L.push(`📊 *Cómo fue:* ${como.join(" · ")}`);
    if (s.objetivo) L.push(`🎯 *Objetivo:* ${limpio(s.objetivo)}`);
    if (s.improvisada) L.push(`🔄 *Sesión adaptada a cómo venía*${s.improvisada.enfoque ? `: ${limpio(s.improvisada.enfoque)}` : ""}`);
    const ojo = (r.zonasAfectadas || []).length ? r.zonasAfectadas : (typeof zAct === "function" ? zAct(c).map(z => z.zona) : []);
    if (ojo.length || r.notaProxima) L.push("");
    if (ojo.length) L.push(`⚠️ *Ojo con:* ${ojo.join(", ")}`);
    if (r.notaProxima) L.push(`📌 *Para la próxima:* ${limpio(r.notaProxima)}`);
    const nr = []; let k = 0;
    (s.bloques || []).forEach(b => {
      if (b.activo === false) return; const tit = titBloque(b);
      if (b.noRealizado) { nr.push(tit); return; }
      const items = (b.items || []).filter(it => it.ejercicio || it.alt || it.ejemplos || it.cat);
      if (!items.length && b.grupo !== "metabolico") return;
      k++;
      const met = b.grupo === "metabolico" && typeof metodoTxt === "function" ? metodoTxt(b) : "";
      const rest = (typeof blkRest === "function" && b.grupo !== "metabolico") ? blkRest(b) : 0;
      const extra = [b.min ? `${b.min} min` : "", met, rest ? `descanso ${waSecs(rest)}` : ""].filter(Boolean).join(" · ");
      L.push("", SEP, `${EMO[b.grupo] || "▪️"} *${k}. ${tit.toUpperCase()}*`); if (extra) L.push(`_${extra}_`); L.push("");
      const NU = b.grupo !== "metabolico" ? ssNums(b.items || []) : null; const G = NU ? ssGroups(b.items || []) : [];
      (b.items || []).forEach((it, i) => {
        const base = it.ejercicio || it.ejemplos || it.cat; const name = it.alt ? `${limpio(it.alt)} _(en lugar de ${limpio(base)})_` : limpio(base);
        if (!base && !it.alt) return;
        if (G[i] && G[i].pos === "first") L.push(`🔗 _Superserie ${NU[i].n} (alternar)_`);
        const pauta = [it.series && it.reps ? `${it.series}×${it.reps}` : (it.series || it.reps || ""), it.carga, it.rpe ? `RPE ${it.rpe}` : "", it.rir ? `RIR ${it.rir}` : ""].filter(Boolean).join(" · ");
        const hecho = real(it); const hTxt = hecho.length ? hecho.join(" / ") : (it.real ? limpio(it.real) : "");
        L.push(`${NU ? NU[i].lab + "." : "•"} ${name}${(it.noHecho || (!it.hecho && b.grupo !== "metabolico" && !hTxt)) ? "  _(no se hizo)_" : ""}`);
        if (pauta) L.push(`      Pauta: ${pauta}`);
        if (hTxt) L.push(`      Hecho: *${hTxt}*`);
        if (it.cue) L.push(`      📝 _${limpio(it.cue)}_`);
        if (it.nota && it.nota.trim()) L.push(`      💬 _${limpio(it.nota)}_`);
      });
      if (b.notaBloque && b.notaBloque.trim()) L.push(`📝 _${limpio(b.notaBloque)}_`);
    });
    if (nr.length) L.push("", `⏭️ *No se hizo:* ${nr.join(", ")}`);
    if (r.nota || r.feedback) L.push("");
    if (r.nota) L.push(`🗒️ *Notas del entrenador:* ${limpio(r.nota)}`);
    if (r.feedback) L.push(`💬 *Cómo lo vivió:* ${limpio(r.feedback)}`);
    L.push("", SEP, "_DE MOVEMENT_");
    return L.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  };
  // los textos guardados antes eran para el cliente: solo se respetan los editados con el formato nuevo
  waText = function () { const s = S.draft.data; const r = s.registro || {}; return (r.resumenWA && r.waEnt) ? r.resumenWA : waResumen(s); };
  A["wa-save"] = () => { const ta = $("#wa-ta"); if (ta) { const r = (S.draft.data.registro ||= {}); const v = ta.value.trim(); const auto = waResumen(S.draft.data); r.resumenWA = v && v !== auto ? v : ""; r.waEnt = !!r.resumenWA; queueSave(); } waModal(false); };
  let sinWa = 0; // momento en que se finalizó sin pedir WhatsApp
  waModal = (function (prev) { return function (edit) {
    if (sinWa && Date.now() - sinWa < 2500) { sinWa = 0;
      // sin WhatsApp: si quedan sesiones hoy, se ofrece pasar a la siguiente (como antes, pero sin el resumen)
      try { const d = S.draft && S.draft.data; if (!edit && d && typeof nextSes === "function" && nextSes(d).length) modal(`<h2>Sesión registrada ✓</h2>${nextListHtml(d)}<div class="row" style="margin-top:12px"><button class="btn sm" data-act="wa-open">📲 WhatsApp para entrenador</button><span class="spacer"></span><button class="btn ghost" data-act="modal-close">Cerrar</button></div>`); } catch (e) {}
      return; }
    const r = prev(edit);
    const m = $("#modal .modal"); if (m) {
      const h = m.querySelector("h2"); if (h) h.textContent = "WhatsApp para otro entrenador";
      const p = h && h.nextElementSibling; if (p && p.tagName === "P") { const c = S.clients[S.draft.data.clientId] || {}; p.textContent = `${c.nombre || ""} · lo que se hizo, con cargas, para que otro entrenador pueda seguirla o repetirla.`; }
    }
    return r; }; })(waModal);
  A["wa-open"] = () => { sinWa = 0; waModal(false); };
  finNow = (function (prev) { return function (...a) { if (!S._finWa) sinWa = Date.now(); S._finWa = false; return prev.apply(this, a); }; })(finNow);
  A["fin-go"] = (function (prev) { return function (...a) { const ch = $("#fin-wa"); S._finWa = !!(ch && ch.checked); return prev.apply(this, a); }; })(A["fin-go"]);
  A["fin-ses"] = (function (prev) { return function (...a) {
    const r = prev.apply(this, a);
    try {
      const m = $("#modal .modal"); const s = S.draft && S.draft.data;
      if (m && s && s.estado !== "hecha" && !m.querySelector("#fin-wa") && m.querySelector('[data-act="fin-go"]')) {
        const fila = m.querySelector('[data-act="fin-go"]').closest(".row");
        fila.insertAdjacentHTML("beforebegin", `<label class="fin-wa"><input type="checkbox" id="fin-wa"><span><b>Preparar WhatsApp para otro entrenador</b><small>Con lo que se ha hecho y las cargas, por si otro tiene que seguir o repetir la sesión. Si no lo marcas, no se crea.</small></span></label>`);
      }
    } catch (e) { console.error(e); }
    return r; }; })(A["fin-ses"]);
  if (typeof regNavHtml === "function") regNavHtml = (function (prev) { return function (...a) { return String(prev.apply(this, a)).replace('data-act="wa-open">📲 Resumen</button>', 'data-act="wa-open" title="WhatsApp para otro entrenador">📲 WhatsApp</button>'); }; })(regNavHtml);
  registerView = (function (prev) { return function (...a) { return prev.apply(this, a).split("📲 Resumen WhatsApp").join("📲 WhatsApp para entrenador"); }; })(registerView);
  const st = document.createElement("style");
  st.textContent = `.fin-wa{display:flex;gap:10px;align-items:flex-start;margin:12px 0 2px;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;background:var(--surface-2);cursor:pointer;line-height:1.35}
  .fin-wa input{margin-top:3px;width:20px;height:20px;flex:none;accent-color:var(--accent)}
  .fin-wa span{display:grid;gap:2px;min-width:0}.fin-wa b{font-size:15px}.fin-wa small{font-size:13px;color:var(--muted)}
  .fin-wa:has(input:checked){border-color:var(--accent);background:color-mix(in srgb,var(--accent) 8%,var(--surface))}
  #modal .modal > :is(label,.fin-wa,.inc-fin){flex-shrink:0}`;
  document.head.appendChild(st);

  window.DMwa = { frase, fechaLarga };
})();
