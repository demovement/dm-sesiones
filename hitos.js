/* DE MOVEMENT book · Antigüedad y logros del cliente
   - Contador en la cabecera de la ficha: «4 meses · 32 entrenos» (desde la fecha de alta: campo `inicio`).
   - Cada 3 meses de antigüedad (3, 6, 9…) aparece un aviso 🎉 para el entrenador durante 3 semanas:
     en Fases («Para celebrar»), en la ficha y en sus sesiones. Resume lo que ha conseguido
     (entrenos, constancia, fase, EVA, zonas y tendencias superadas) y trae un mensaje listo para el cliente
     (copiar o abrir WhatsApp). «Hecho» lo guarda en la ficha (`hitos` = {meses: fecha}) y deja de salir. */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  const VENTANA = 21; // días que se muestra el aviso tras cumplir el hito
  const nombre1 = c => { const n = String(c.nombre || "").trim().split(/\s+/)[0] || ""; return n.charAt(0) + n.slice(1).toLowerCase(); };
  const toD = iso => new Date(String(iso).slice(0, 10) + "T12:00:00");
  const iso = d => d.toISOString().slice(0, 10);
  function alta(c) {
    if (c.inicio) return c.inicio;
    const h = (c.historialFase || [])[0]; if (h && h.fecha) return h.fecha;
    const s = sessionsOf(c.id).filter(x => x.estado === "hecha").sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)))[0];
    return s ? s.fecha : "";
  }
  function mesesDesde(a, hoy) { if (!a) return 0; const x = toD(a), y = toD(hoy || today()); let m = (y.getFullYear() - x.getFullYear()) * 12 + (y.getMonth() - x.getMonth()); if (y.getDate() < x.getDate()) m--; return Math.max(0, m); }
  function sumarMeses(a, m) { const d = toD(a); const dia = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + m); const ult = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(dia, ult)); return iso(d); }
  const hechas = c => sessionsOf(c.id).filter(x => x.estado === "hecha" && (!alta(c) || String(x.fecha) >= String(alta(c)).slice(0, 10)));
  // ¿la app tiene sus sesiones desde el alta? (los clientes antiguos solo tienen las registradas desde que se usa la app)
  function primera(c) { const L = sessionsOf(c.id).filter(x => x.estado === "hecha").map(x => String(x.fecha)).sort(); return L[0] || ""; }
  function completo(c) { const a = alta(c), p = primera(c); if (!a || !p) return true; return (toD(p) - toD(a)) / 864e5 <= 45; }
  function contador(c) { const a = alta(c); return { a, meses: mesesDesde(a), entrenos: hechas(c).length, completo: completo(c), desde: primera(c) }; }
  // hito activo: múltiplo de 3 meses cumplido hace menos de VENTANA días y no marcado como hecho
  function hito(c) {
    if (!c || c.activo === false || c.tipo === "canjeo") return null; const a = alta(c); if (!a) return null;
    const m = mesesDesde(a); if (m < 3) return null; const h = m - (m % 3); const f = sumarMeses(a, h);
    const dias = Math.round((toD(today()) - toD(f)) / 864e5); if (dias < 0 || dias > VENTANA) return null;
    if ((c.hitos || {})[h]) return null; return { meses: h, fecha: f };
  }
  const media = L => L.length ? L.reduce((x, y) => x + y, 0) / L.length : null;
  const r1 = x => Math.round(x * 10) / 10;
  const tiempo = m => m % 12 === 0 ? `${m / 12} año${m === 12 ? "" : "s"}` : `${m} meses`;
  const coma = x => r1(x).toString().replace(".", ",");
  const lista = L => L.length <= 1 ? L.join("") : L.slice(0, -1).join(", ") + " y " + L[L.length - 1];
  // cada logro: t = texto para el entrenador · m = texto para el cliente (tú)
  function logrosDet(c) {
    const L = hechas(c).sort((a, b) => String(a.fecha).localeCompare(String(b.fecha))); const C = contador(c); const out = [];
    if (C.completo) out.push({ k: "base", t: `${L.length} entrenamiento${L.length === 1 ? "" : "s"} en ${tiempo(C.meses)}`, m: L.length >= 4 ? `has hecho ${L.length} entrenamientos` : "" });
    else out.push({ k: "base", t: `${tiempo(C.meses)} entrenando con nosotros (${L.length} entreno${L.length === 1 ? "" : "s"} registrado${L.length === 1 ? "" : "s"} en la app desde el ${fmt(C.desde)})`, m: "" });
    const semanas = C.completo ? C.meses * 4.345 : Math.max(1, (toD(today()) - toD(C.desde || today())) / (7 * 864e5));
    const sem = L.length >= 4 && semanas ? L.length / semanas : 0; if (sem >= 0.5) out.push({ k: "const", t: `constancia de ${coma(sem)} sesiones por semana`, m: "" });
    const hf = c.historialFase || []; const f0 = hf[0] && FASES.find(f => f.id === hf[0].fase), f1 = FASES.find(f => f.id === c.fase);
    if (f0 && f1 && f0.id !== f1.id) out.push({ k: "fase", t: `ha pasado de ${f0.largo} a ${f1.largo}`, m: `has pasado de la fase «${f0.nombre}» a «${f1.nombre}»` });
    const eva = s => { const r = s.registro || {}; const v = Number(r.evaFin); return isFinite(v) && r.evaFin !== null && r.evaFin !== "" ? v : null; };
    const E = L.map(eva).filter(v => v !== null); if (E.length >= 4) { const a = media(E.slice(0, 3)), b = media(E.slice(-3)); if (a - b >= 1) out.push({ k: "eva", t: `su dolor (EVA) ha bajado de ${coma(a)} a ${coma(b)}`, m: `tu dolor ha bajado de ${coma(a)} a ${coma(b)} sobre 10` }); }
    const zr = (c.zonasAct || []).filter(z => z.hasta).map(z => String(z.zona).toLowerCase()); if (zr.length) out.push({ k: "zona", t: `molestias superadas: ${lista(zr)}`, m: `has dejado atrás las molestias de ${lista(zr)}` });
    const tr = (c.tendencias || []).filter(t => t.hasta); if (tr.length) out.push({ k: "tend", t: `${tr.length} tendencia${tr.length > 1 ? "s" : ""} articular${tr.length > 1 ? "es" : ""} corregida${tr.length > 1 ? "s" : ""}`, m: `has corregido ${tr.length > 1 ? `${tr.length} tendencias de movimiento` : "una tendencia de movimiento que traías"}` });
    const ob = L.reduce((n, s) => n + (s.checks || []).filter(q => q.src === "objetivo" && (q.r === "si" || q.ok)).length, 0); if (ob) out.push({ k: "obj", t: `${ob} objetivo${ob > 1 ? "s" : ""} de sesión cumplido${ob > 1 ? "s" : ""}`, m: `has cumplido ${ob} objetivo${ob > 1 ? "s" : ""} de sesión` });
    try { const rm = window.DMmarcas && DMmarcas.logroHito(c); if (rm) out.push(rm); } catch (e) {}
    return out;
  }
  const logros = c => logrosDet(c).map(x => x.t);
  function mensaje(c, h) {
    const n = nombre1(c); const M = logrosDet(c).map(x => x.m).filter(Boolean).slice(0, 3);
    const cuerpo = M.length ? `\n\nEn este tiempo:\n${M.map(x => `• ${x.charAt(0).toUpperCase() + x.slice(1)}`).join("\n")}` : "";
    return `¡Enhorabuena, ${n}! 🎉\nYa son *${tiempo(h.meses)}* entrenando en DE MOVEMENT.${cuerpo}\n\nGracias por tu constancia y tu confianza.\n¡A por los siguientes meses! 💪`;
  }

  /* ---------- estilos ---------- */
  const st = document.createElement("style");
  st.textContent = `
  .hi-chip{display:inline-flex;align-items:center;gap:4px;font-size:13px;font-weight:700;color:var(--ink);background:var(--surface-2);border-radius:999px;padding:4px 8px}
  .hi-card{margin:12px 0 16px;border:1px solid color-mix(in srgb,var(--ok) 40%,var(--line));border-left:5px solid var(--ok);border-radius:12px;background:color-mix(in srgb,var(--ok) 8%,var(--surface));padding:12px 12px}
  .hi-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .hi-h .em{display:flex;color:var(--ok)}
  .hi-h h2{margin:0;font-size:17px;color:var(--ink)}
  .hi-h p{margin:4px 0 0;font-size:13px;color:var(--muted);flex-basis:100%}
  .hi-l{margin:8px 0 0;padding-left:16px;font-size:15px;line-height:1.5;color:var(--ink)}
  .hi-msg{margin-top:8px;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:8px 12px;font-size:15px;line-height:1.45;color:var(--ink);overflow-wrap:anywhere}
  .hi-ac{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
  .hi-ac .btn{min-height:38px}
  .hi-rows{display:grid;gap:8px;margin-top:8px}
  .hi-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:8px 12px}
  .hi-row b{font-size:15px}
  .hi-row{flex-wrap:nowrap}
  .hi-row small{color:var(--muted);flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .hi-row .btn{flex:none}
  .hi-rows{gap:4px}`;
  document.head.appendChild(st);

  /* ---------- piezas ---------- */
  function tarjetaCliente(c, h) {
    const L = logros(c);
    return `<section class="info hi-card" aria-label="Logro de ${esc(nombre1(c))}"><div class="hi-h"><span class="em" aria-hidden="true">${ic("party", 22)}</span><h2>${esc(nombre1(c))} cumple ${tiempo(h.meses)} entrenando</h2><p>Aprovecha la próxima sesión para recordárselo: motiva mucho ver lo conseguido.</p></div>${cuerpo(c, h, L)}</section>`;
  }
  function cuerpo(c, h, L) {
    return `
      <ul class="hi-l">${L.map(x => `<li>${esc(x.charAt(0).toUpperCase() + x.slice(1))}</li>`).join("")}</ul>
      <div class="hi-msg" id="hi-msg-${esc(c.id)}">${typeof waFmt === "function" ? waFmt(mensaje(c, h)) : esc(mensaje(c, h))}</div>
      <div class="hi-ac"><button type="button" class="btn sm primary" data-act="hi-copiar" data-c="${esc(c.id)}">${ic("clipboard", 15)} Copiar mensaje</button><button type="button" class="btn sm" data-act="hi-wa" data-c="${esc(c.id)}">${ic("send", 15)} WhatsApp</button><button type="button" class="btn sm ghost" data-act="hi-hecho" data-c="${esc(c.id)}" data-m="${h.meses}">${ic("check", 15)} Hecho</button></div>`;
  }
  /* en la ficha: una fila con el resumen; «Ver logros» despliega la lista y el mensaje (S.hiAb = id del cliente, no se guarda) */
  function tarjetaFicha(c, h) {
    const L = logros(c), n = L.length - 1, ab = S.hiAb === c.id;
    return `<section class="info hi-card hi-fic" aria-label="Logros de ${esc(nombre1(c))}"><div class="hi-h"><span class="em" aria-hidden="true">${ic("party", 22)}</span><div class="hi-t"><h2>${esc(nombre1(c))} cumple ${tiempo(h.meses)} entrenando</h2><small>${esc(L[0] || "")}${n > 0 ? ` y ${n} logro${n > 1 ? "s" : ""} más` : ""}</small></div><button type="button" class="btn sm" data-act="hi-tog" data-c="${esc(c.id)}" aria-expanded="${ab}">${ab ? "Ocultar" : "Ver logros"}</button></div>${ab ? cuerpo(c, h, L) : ""}</section>`;
  }
  A["hi-tog"] = el => { S.hiAb = S.hiAb === el.dataset.c ? null : el.dataset.c; render(); const b = document.querySelector('[data-act="hi-tog"]'); if (b) b.focus({ preventScroll: true }); };
  function tarjetaDashboard() {
    const L = Object.values(S.clients).filter(c => c.activo !== false).map(c => ({ c, h: hito(c) })).filter(x => x.h);
    if (!L.length) return "";
    return `<section class="hi-card" aria-label="Para celebrar"><div class="hi-h"><span class="em" aria-hidden="true">${ic("party", 22)}</span><h2>Para celebrar con tus clientes</h2><p>Cumplen meses entrenando: abre su ficha para ver lo que han conseguido y enviarles un mensaje.</p></div>
      <div class="hi-rows">${L.map(({ c, h }) => `<div class="hi-row"><b>${esc(nombre1(c))}</b><small>${tiempo(h.meses)}${contador(c).completo ? ` · ${hechas(c).length} entrenos` : ""}</small><button type="button" class="btn sm" data-act="hi-ver" data-c="${esc(c.id)}">Ver logros</button></div>`).join("")}</div></section>`;
  }
  function pintar() {
    const m = $("#main"); if (!m) return; m.querySelectorAll(":scope > .hi-card").forEach(x => x.remove());
    let c = null; if (S.view === "cliente" && S.draft && S.draft.scope === "client") c = S.draft.data; else if (S.view === "sesion" && S.draft && S.draft.scope === "session") c = S.clients[S.draft.data.clientId];
    if (!c || !c.id) return;
    if (S.view === "cliente") { // contador en la cabecera
      const meta = m.querySelector(".head.fx-id .fx-meta"); const C = contador(c);
      if (meta && C.a && !meta.querySelector(".hi-chip")) meta.insertAdjacentHTML("beforeend", `<span class="hi-chip" title="Alta: ${esc(fmt(C.a))}${C.completo ? "" : ` · entrenos registrados en la app desde el ${esc(fmt(C.desde))}`}">${ic("calendar", 13)}${C.meses ? `${C.meses} mes${C.meses === 1 ? "" : "es"}` : "Este mes"} · ${C.entrenos} ${C.completo ? `entreno${C.entrenos === 1 ? "" : "s"}` : "en la app"}</span>`);
    }
    const h = hito(c); if (!h) return; const head = m.querySelector(":scope > .head"); if (head) head.insertAdjacentHTML("afterend", S.view === "cliente" ? tarjetaFicha(c, h) : tarjetaCliente(c, h));
  }

  /* ---------- acciones ---------- */
  const cli = el => S.clients[el.dataset.c] || (S.draft && S.draft.data && S.draft.data.id === el.dataset.c ? S.draft.data : null);
  A["hi-ver"] = el => { if (S.clients[el.dataset.c]) go("cliente", { id: el.dataset.c }); };
  A["hi-copiar"] = el => { const c = cli(el); const h = c && hito(c); if (!h) return; const t = mensaje(c, h);
    (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Mensaje copiado: pégalo en WhatsApp"), () => toast("No se ha podido copiar; selecciona el texto")); };
  A["hi-wa"] = el => { const c = cli(el); const h = c && hito(c); if (!h) return; window.open("https://wa.me/?text=" + encodeURIComponent(mensaje(c, h)), "_blank", "noopener"); };
  A["hi-hecho"] = async el => {
    const id = el.dataset.c, m = el.dataset.m; const enFicha = S.draft && S.draft.scope === "client" && S.draft.data && S.draft.data.id === id;
    const c = enFicha ? S.draft.data : clone(S.clients[id]); if (!c) return; (c.hitos ||= {})[m] = today();
    if (enFicha) queueSave(); else await saveClientObj(c); render();
    toastUndo("Logro marcado como celebrado", async () => { const c2 = enFicha ? S.draft.data : clone(S.clients[id]); if (c2 && c2.hitos) { delete c2.hitos[m]; if (enFicha) queueSave(); else await saveClientObj(c2); render(); } });
  };

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { pintar(); } catch (e) { console.error(e); } return r; }; })(render);
  window.DMhitos = { tarjeta: () => (window.DMscope ? DMscope(tarjetaDashboard) : tarjetaDashboard)(), contador, hito, logros, mensaje };
})();
