/* DE MOVEMENT book · Textos de WhatsApp más claros y con aire
   - Resumen para el cliente (Registrar → «📲 Resumen WhatsApp»): saludo con su nombre, logros arriba (🏆 RM, 📈 mejoras),
     un apartado por bloque con su emoji, ejercicios en minúscula normal (con «•», sin ✅ en cada línea) y cierre con la próxima sesión.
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
      if (r.disponibilidad) L.push(`🗓 ${r.disponibilidad}`);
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

  window.DMwa = { frase, fechaLarga };
})();
