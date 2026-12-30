/* DE MOVEMENT book · Registrar y cierre (fase 4 de UX)
   1 · Kilos puestos: en «Ahora», cada serie enseña los kilos previstos o, si no hay, los de la última vez. Son una propuesta
       (texto del campo, no un dato): solo se guardan al marcar el ejercicio, y Deshacer los quita. Al escribir una serie, index.html ya la copia a las siguientes.
   2 · Cierre corto: esfuerzo y dolor obligatorios; lo demás, en «Añadir más». Los campos son los de siempre, solo cambian de sitio.
   3 · Después de cerrar: la próxima sesión y el siguiente cliente de hoy, en una pantalla.
   Se carga antes de centro.js. Quitarlo de index.html devuelve el cierre y las series de antes; no cambia ningún dato guardado. */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined" || !A["fin-ses"]) return;
  const ses = () => S.view === "sesion" && S.draft && S.draft.scope === "session" ? S.draft.data : null;
  const lleno = v => String(v ?? "").trim() !== "";
  const kg = v => { const x = parseFloat(String(v ?? "").replace(",", ".")); return isNaN(x) || x <= 0 ? null : x; };
  const tx = x => String(Math.round(x * 100) / 100).replace(".", ",");
  const nom = it => String(it.alt || it.ejercicio || "").trim();
  const pila = c => esc(String((c && c.nombre) || "").trim().split(/\s+/)[0] || "");

  /* ================= 1 · kilos puestos ================= */
  const P = {}; // lo que se ha puesto al marcar: "sesión|bloque.ejercicio" → series (para poder quitarlo)
  /* última vez con kilos apuntados de verdad en ese ejercicio */
  function ultima(s, it) {
    const k = ejKey(nom(it)); if (!k || !s.clientId) return null; let r = null;
    sessionsOf(s.clientId).filter(x => x.id !== s.id && x.estado === "hecha" && (x.fecha || "") <= (s.fecha || today())).sort(byFechaDesc).some(x => (x.bloques || []).some(b => b.activo !== false && !b.noRealizado && (b.items || []).some(y => {
      if (y.noHecho || ejKey(nom(y)) !== k) return false; const L = (y.sets || []).map(kg).filter(v => v !== null); if (!L.length) return false; r = { L, fecha: x.fecha }; return true; })));
    return r;
  }
  function base(s, it) {
    if (!nom(it) || /\(\s*test\s*\)/i.test(nom(it)) || (typeof isBW === "function" && isBW(it))) return null; // un test o el peso corporal no se rellenan
    const u = ultima(s, it); const m = !it.alt && String(it.carga || "").trim().match(/^(\d+(?:[.,]\d+)?)\s*(?:kg|kgs|k)?$/i); const p = m ? kg(m[1]) : null;
    if (u && (p === null || p === Math.max(...u.L))) return { L: u.L, de: "ult", fecha: u.fecha };
    return p !== null ? { L: [p], de: "prev" } : null;
  }
  /* propuesta de cada serie, solo mientras no haya nada escrito. Al escribir una, index.html ya la copia a las siguientes;
     si luego se deja una vacía es porque no se hizo, y así se queda */
  function propuesta(s, it, ns) {
    const b = base(s, it), hay = (it.sets || []).some(lleno);
    return { b, L: Array.from({ length: ns }, (_, k) => b && !hay ? tx(b.L[Math.min(k, b.L.length - 1)]) : null) };
  }
  const series = it => Math.max(seriesBase(it), (it.sets || []).length, (it.med || []).length, n(it.nSets) || 0);
  const conKg = (b, it) => { const p = itemProfile(b, it); return p === "full" || p === "pot"; };

  function pintaSeries() {
    const s = ses(), now = document.getElementById("vr-now"); if (!s || !now || s.estado === "hecha") return;
    now.querySelectorAll(".reg-item[data-b][data-i]:not(.nh)").forEach(row => {
      const b = (s.bloques || [])[+row.dataset.b], it = b && (b.items || [])[+row.dataset.i], box = row.querySelector(".sets2"); if (!it || !box || it.hecho || !conKg(b, it)) return;
      const F = [...box.querySelectorAll(".setrow")]; if (!F.length || !F[0].querySelector('[data-f*=".sets."]')) return;
      const solo = F.every(r => r.querySelectorAll("input").length === 2); // con K-Deltas o K-Power hay más columnas: ahí solo se propone
      if (solo) {
        const nv = document.createElement("div"); nv.className = "cr-ser";
        F.forEach((r, k) => {
          const [a, e] = r.querySelectorAll("input"), rm = r.querySelector(".rmb"), d = document.createElement("div"); d.className = "cr-s";
          const paso = (v, t, l) => `<button type="button" class="cr-pm" data-act="cr-paso" data-v="${v}" aria-label="${l} kilos en la serie ${k + 1}">${t}</button>`;
          d.innerHTML = `<b class="cr-n">S${k + 1}</b>${paso(-1, "−", "Menos")}${paso(1, "+", "Más")}`; d.children[1].after(a); d.append(e); if (rm) d.append(rm); nv.append(d);
        });
        box.replaceWith(nv);
      }
      row.dataset.cr = "1"; (row.querySelector(".cr-ser") || box).insertAdjacentHTML("afterend", `<p class="cr-de"></p>`);
    });
    pinta();
  }
  /* repasa lo que se propone sin repintar la pantalla (al escribir) */
  function pinta(escribe) {
    const s = ses(), now = document.getElementById("vr-now"); if (!s || !now) return; const res = [];
    now.querySelectorAll('.reg-item[data-cr]').forEach(row => {
      const it = s.bloques[+row.dataset.b].items[+row.dataset.i]; const I = [...row.querySelectorAll('input[data-f*=".sets."]')]; const { L, b } = propuesta(s, it, I.length);
      I.forEach((x, k) => { const v = L[k]; x.placeholder = v || "kg"; x.classList.toggle("cr-p", !!v); x.setAttribute("aria-label", `Serie ${k + 1}: kilos${v ? `, propuesto ${v}` : ""}`);
        /* serie con kilos apuntados: verde y ✓ (la animación, solo al escribir) */
        const f = x.closest(".cr-s"); if (!f) return; const si = !!lleno(x.value); f.classList.toggle("recien", si && !!escribe && (f.classList.contains("recien") || !f.classList.contains("cr-ok"))); f.classList.toggle("cr-ok", si); });
      const de = row.querySelector(".cr-de"), esc1 = I.some(x => lleno(x.value));
      if (de) de.textContent = esc1 ? "Si no ha hecho alguna serie, déjala vacía." : b ? `${b.de === "ult" ? `Kilos de la última vez (${fmt(b.fecha)})` : "Kilos previstos"}. Corrige si cambia.` : "Escribe la primera serie y se copia al resto.";
      res.push(I.map((x, k) => lleno(x.value) ? x.value.trim() : L[k] || ""));
    });
    const h = now.querySelector(".ss-hecho"); if (!h || !res.length) return;
    const T = res.filter(r => r.some(Boolean)); const t = [...h.childNodes].reverse().find(x => x.nodeType === 3 && x.nodeValue.trim()); if (!t) return;
    const fin = h.dataset.duo ? " · los dos" : ""; const uno = now.querySelectorAll(".reg-item:not(.nh)").length === 1;
    if (!uno) { t.nodeValue = (T.length ? "Superserie hecha con estos kilos" : "Superserie hecha") + fin; return; }
    const u = T.length ? [...new Set(T[0])] : []; t.nodeValue = (u.length ? `Hecho con ${u.length === 1 ? u[0] : T[0].map(x => x || "–").join(" / ")} kg` : "Ejercicio hecho") + fin;
  }
  A["cr-paso"] = el => {
    const i = el.closest(".cr-s").querySelector('input[data-f*=".sets."]'); if (!i) return; const v = kg(lleno(i.value) ? i.value : i.placeholder) || 0;
    const nv = Math.max(0, v + 2.5 * +el.dataset.v); i.value = tx(nv); i.dispatchEvent(new Event("input", { bubbles: true }));
  };
  document.addEventListener("input", ev => { if (ev.target.matches && ev.target.matches('#vr-now input[data-f*=".sets."]')) pinta(true); });

  /* al marcar como hecho se guardan los kilos propuestos (también en toda la superserie); al desmarcar o deshacer, se quitan */
  function pon(s, bi, ii) {
    const b = s.bloques[bi], it = b && b.items[ii]; if (!it || it.noHecho || !conKg(b, it)) return false; const { L } = propuesta(s, it, series(it)); if (!L.some(Boolean)) return false;
    const antes = (it.sets || []).slice(); const nv = L.map((v, k) => v || (antes[k] ?? "")); it.sets = nv; P[`${s.id}|${bi}.${ii}`] = { antes, nv: JSON.stringify(nv), nom: nom(it) }; return true;
  }
  function quita(s, bi, ii) {
    const k = `${s.id}|${bi}.${ii}`, p = P[k], it = ((s.bloques[bi] || {}).items || [])[ii]; delete P[k]; if (!p || !it || p.nom !== nom(it) || JSON.stringify(it.sets) !== p.nv) return; // si lo han cambiado después, se respeta
    if (p.antes.length) it.sets = p.antes; else delete it.sets;
  }
  const hermanos = (b, ii) => { const G = ssGroups(b.items || []); if (!G[ii]) return [ii]; let a = ii; while (a > 0 && G[a - 1] && G[a].pos !== "first") a--; const r = []; for (let k = a; k < b.items.length && G[k]; k++) { r.push(k); if (G[k].pos === "last") break; } return r; };
  applyField = (function (prev) { return function (el) {
    const s = ses(); const m = s && S.mode === "registrar" && s.estado !== "hecha" && el && el.type === "checkbox" && el.dataset.mark !== undefined && String(el.dataset.f || "").match(/^bloques\.(\d+)\.items\.(\d+)\.hecho$/);
    if (!m) return prev(el); const bi = +m[1], b = s.bloques[bi]; if (!b || b.grupo === "metabolico") return prev(el); const L = hermanos(b, +m[2]);
    if (!el.checked) { L.forEach(i => quita(s, bi, i)); return prev(el); }
    const D = S.draft, puestos = L.filter(i => !b.items[i].hecho && pon(s, bi, i)); if (!puestos.length) return prev(el);
    const u = [...new Set(b.items[puestos[0]].sets)], t0 = toastUndo;
    toastUndo = (msg, fn, ms) => t0(puestos.length === 1 && u.length === 1 && !/^Superserie/.test(msg) ? `Hecho con ${u[0]} kg` : msg, () => { if (S.draft === D) puestos.forEach(i => quita(s, bi, i)); fn(); }, ms);
    try { return prev(el); } finally { toastUndo = t0; }
  }; })(applyField);

  /* ================= 2 · cierre corto ================= */
  const M = () => document.querySelector("#modal .modal.cr-m");
  const faltan = () => { const s = ses(), F = S.fin; if (!s || !F) return []; const Z = (s.registro || {}).zonas || []; const r = []; if (F.rpe === null || F.rpe === undefined) r.push("esf");
    if (Z.length ? Z.some(z => (F.evaZ || {})[z] === null || (F.evaZ || {})[z] === undefined) : F.eva === null || F.eva === undefined) r.push("dol"); return r; };
  const dolor = () => { const s = ses(), F = S.fin; if (!s || !F) return 0; const Z = (s.registro || {}).zonas || []; return Z.length ? Math.max(0, ...Z.map(z => (F.evaZ || {})[z] || 0)) : F.eva || 0; };
  const h3 = (m, t) => [...m.querySelectorAll("h3.finh")].find(x => x.textContent.trim().startsWith(t));
  /* junta un título y lo que le sigue, hasta el siguiente título o apartado */
  function caja(m, h, id) { const d = document.createElement("section"); d.className = "cr-c"; d.id = id; h.before(d); let x = h; const fin = y => !y || y !== h && y.matches("h3.finh,#fq,label.f,.inc-fin,details,.fin-wa,.row"); do { const sg = x.nextElementSibling; d.append(x); x = sg; } while (!fin(x)); return d; }
  function monta() {
    const m = document.querySelector("#modal .modal"), s = ses(); if (!m || !s || !S.fin || !m.querySelector('[data-act="fin-go"]')) return; const done = s.estado === "hecha", c = S.clients[s.clientId] || {};
    m.classList.add("cr-m"); const ob = done ? "" : "obligatorio · "; const hr = h3(m, "RPE"), he = h3(m, "Estado"), hv = h3(m, "EVA"), hz = h3(m, "¿Alguna zona"); if (!hr || !he || !hv || !hz) return;
    const esf = caja(m, hr, "cr-esf"), est = caja(m, he, "cr-est"), dol = caja(m, hv, "cr-dol"), zon = caja(m, hz, "cr-zon");
    hr.innerHTML = `Esfuerzo <small>${ob}1 suave, 10 máximo</small>`; hv.innerHTML = `Dolor al final <small>${ob}0 es sin dolor</small>`;
    esf.insertAdjacentHTML("beforeend", `<p class="errm cr-err" role="alert" hidden>${icAviso(15)}Elige del 1 al 10 cuánto le ha costado.</p>`); dol.insertAdjacentHTML("beforeend", `<p class="errm cr-err" role="alert" hidden>${icAviso(15)}<span>Elige del 0 al 10. Si no le duele nada, marca 0.</span></p>`);
    S.fin.cli = n((s.registro || {}).rpeCliente); batCaja();
    /* lo que ha quedado sin marcar, en una línea */
    const L = m.querySelector(".finlist"); const p = L && L.previousElementSibling; let ref = m.querySelector(".duo-fh") || m.querySelector("h2");
    if (!m.querySelector(".cr-quien")) { ref.insertAdjacentHTML("afterend", `<p class="cr-quien">${esc(c.nombre || "")}</p>`); ref = ref.nextElementSibling; }
    if (L) { const d = document.createElement("details"); d.className = "cr-falta"; d.innerHTML = `<summary></summary>`; const ch = [...m.querySelectorAll(".finchk")]; d.append(L, ...ch); if (p && p.tagName === "P") p.remove(); ref.after(d);
      const tot = finPend(s).reduce((a, x) => a + x.p.total - x.p.done, 0); const tit = () => { const on = ch.filter(x => x.querySelector("input").checked).length; d.querySelector("summary").textContent = `${tot === 1 ? "1 ejercicio sin marcar" : `${tot} ejercicios sin marcar`} · ${on && on === ch.length ? (tot === 1 ? "quedará como no realizado" : "quedarán como no realizados") : "revísalo"}`; }; tit(); d.addEventListener("change", tit); }
    else [...m.querySelectorAll(":scope > p.small.muted")].filter(x => x.textContent.trim() === "Todo marcado.").forEach(x => x.remove());
    /* lo primero, el esfuerzo: la batería se ve nada más abrir el cierre */
    { const q = m.querySelector(".cr-quien") || ref; q.after(esf); }
    /* añadir más */
    const mas = document.createElement("details"); mas.className = "cr-mas"; mas.innerHTML = `<summary>Añadir más<small>${done ? "estado, zonas y notas" : "estado, zonas, incidencia, notas y WhatsApp"}</small></summary>`;
    const viejo = m.querySelector("details.finmore"), nota = m.querySelector("#fin-nota") && m.querySelector("#fin-nota").closest("label"), fila = m.querySelector('[data-act="fin-go"]').closest(".row"); fila.before(mas); mas.append(est);
    if (nota) { const t = [...nota.childNodes].find(x => x.nodeType === 3 && x.nodeValue.trim()); if (t) t.nodeValue = "Para la próxima sesión (opcional)"; }
    const inc = m.querySelector(".inc-fin"); if (inc) mas.append(inc); if (viejo) { [...viejo.children].filter(x => x.tagName !== "SUMMARY").forEach(x => mas.append(x)); viejo.remove(); } const wa = m.querySelector(".fin-wa"); if (wa) mas.append(wa);
    if (done && S.fin.sem || [...mas.querySelectorAll("textarea,input[type=text]")].some(x => lleno(x.value))) mas.open = true;
    const v = fila.querySelector('[data-act="modal-close"]'); if (v && !done) { v.textContent = "Volver"; v.setAttribute("aria-label", "Volver a la sesión sin finalizar"); }
    /* preguntas: abiertas si es READ o si alguna fue «No» la última vez */
    S.crQ = (S.fin.q || []).some(q => q.fija || (q.prev || [])[0] === "no" || q.r === "no"); preguntas(); zonas(); incidencia();
  }
  /* las zonas suben arriba si duele o si ya hay alguna marcada; si no, esperan en «Añadir más» */
  function zonas() {
    const m = M(), z = document.getElementById("cr-zon"); if (!m || !z) return; const d = dolor(), act = S.fz && S.fz.size, mas = m.querySelector(".cr-mas"), dol = document.getElementById("cr-dol"); const arriba = d > 0 || act;
    if (arriba && z.previousElementSibling !== dol) dol.after(z); if (!arriba && z.parentElement !== mas) document.getElementById("cr-est").after(z);
    z.classList.toggle("av", !!arriba); z.querySelector("h3").textContent = d > 0 ? "¿Dónde le duele?" : act ? "Zonas marcadas" : "¿Alguna zona afectada?";
    const t = z.querySelector("p"); if (t) t.textContent = d > 0 ? "Se avisará en las próximas sesiones hasta que la quites." : act ? "Toca la que ya esté bien para quitarla." : "Se avisará en las próximas sesiones hasta que la quites.";
    const corta = arriba && act && !S.crZ; z.classList.toggle("corta", !!corta); let b = z.querySelector(".cr-oz"); if (!b) { z.insertAdjacentHTML("beforeend", `<button type="button" class="cr-lk cr-oz" data-act="cr-oz">Añadir otra zona</button>`); b = z.querySelector(".cr-oz"); } b.hidden = !corta;
    if (corta) z.querySelectorAll(".zbub .zb").forEach(x => { if (x.getAttribute("aria-pressed") === "true" || x.querySelector("small")) x.classList.add("cr-si"); });
  }
  A["cr-oz"] = () => { S.crZ = true; zonas(); };
  function preguntas() {
    const f = document.querySelector("#modal .cr-m #fq"); if (!f) return; f.classList.toggle("cr-cer", !S.crQ); const h = f.querySelector(".finh"), N = f.querySelectorAll(".fqr").length; if (h) h.textContent = `Preguntas finales · ${N}`;
    if (!f.querySelector(".cr-vq")) f.insertAdjacentHTML("beforeend", `<button type="button" class="cr-lk cr-vq" data-act="cr-vq" aria-expanded="${!!S.crQ}">${S.crQ ? "Ocultar las preguntas" : "Ver las preguntas"}</button>`);
  }
  A["cr-vq"] = () => { S.crQ = !S.crQ; const b = document.querySelector(".cr-vq"); if (b) b.remove(); preguntas(); };
  if (typeof fqPaint === "function") fqPaint = (function (prev) { return function (...a) { const r = prev.apply(this, a); preguntas(); return r; }; })(fqPaint);
  /* si la nota suena a incidencia, la casilla sale de «Añadir más» */
  function incidencia() { const m = M(), b = m && m.querySelector("#inc-fin.sug"), l = m && m.querySelector("#fin-nota"); if (b && l && b.closest(".cr-mas")) l.closest("label").after(b); }
  document.addEventListener("input", ev => { if (ev.target && /^fin-(nota|fb|tn)$/.test(ev.target.id || "")) setTimeout(incidencia, 0); });
  function errores(ver) { const F = faltan(); [["esf", "cr-esf"], ["dol", "cr-dol"]].forEach(([k, id]) => { const x = document.getElementById(id); if (!x) return; const mal = F.includes(k), e = x.querySelector(".cr-err"); if (!mal || ver) { x.classList.toggle("mal", mal); if (e) e.hidden = !mal; } }); return F; }
  A["fin-ses"] = (function (prev) { return function (...a) { S.crZ = false; const r = prev.apply(this, a); try { monta(); } catch (e) { console.error("cierre.js", e); } return r; }; })(A["fin-ses"]);
  A["fin-set"] = (function (prev) { return function (...a) { const r = prev.apply(this, a); if (M()) { errores(false); zonas(); batCaja(); } return r; }; })(A["fin-set"]);
  A["fz-tog"] = (function (prev) { return function (el, ev) { const r = prev(el, ev); if (M()) { el.classList.add("cr-si"); if (!S.fz.size) S.crZ = true; } return r; }; })(A["fz-tog"]);
  A["fin-go"] = (function (prev) { return function (...a) {
    const s = ses(), m = M(); if (s && m && s.estado !== "hecha") { const F = errores(true); if (F.length) { const x = document.getElementById(F[0] === "esf" ? "cr-esf" : "cr-dol"); x.scrollIntoView({ block: "center" }); const b = x.querySelector("button"); if (b) b.focus({ preventScroll: true }); return; } }
    if (s && m && S.fin) { const r = (s.registro ||= {}); if (n(S.fin.cli) !== null) r.rpeCliente = S.fin.cli; else delete r.rpeCliente; }
    return prev.apply(this, a); }; })(A["fin-go"]);

  /* ================= 2b · la batería: el esfuerzo lo dice el cliente =================
     Pantalla completa para pasarle el móvil. Nunca enseña números, ni lo que puso otra vez, ni datos de nadie más; un solo color, para que ninguna
     respuesta parezca buena o mala. Al acabar pide devolver el móvil y el entrenador ve el número ya puesto. Guarda `registro.rpe` como siempre y
     `registro.rpeCliente` = lo que marcó el cliente (se conserva aunque el entrenador cambie después el número). */
  const FR = ["Casi no la he notado", "Muy suave", "Suave, la repetiría ahora mismo", "Cómoda, pero he trabajado", "Me ha costado un poco", "Me ha costado", "Dura, pero me quedaba algo", "Muy dura, me quedaba poco", "Casi no podía más", "No podía más"];
  let BA = null; // { gasto: 0–1, tocada, nombre }
  const rpeDe = g => Math.min(10, Math.max(1, Math.ceil(Math.round(g * 1000) / 100)));
  function batCaja() {
    const x = document.getElementById("cr-esf"), s = ses(), F = S.fin; if (!x || !s || !F) return; const c = S.clients[s.clientId] || {}, hay = n(F.cli) !== null; let b = x.querySelector(".ba-caja");
    if (!b) { b = document.createElement("div"); b.className = "ba-caja"; x.querySelector("h3").after(b); }
    b.innerHTML = hay ? `<p role="status"><b>${pila(c)} ha marcado ${F.cli}</b>${F.rpe !== null && F.rpe !== undefined && F.rpe !== F.cli ? ` · lo has cambiado a ${F.rpe}` : ""}<small>«${FR[F.cli - 1]}»</small></p><button type="button" class="cr-lk" data-act="ba-abre">Repetir</button>` : `<button type="button" class="ba-go" data-act="ba-abre"><i class="ba-mini" aria-hidden="true"></i><span><b>Que responda ${pila(c) || "el cliente"}</b><small>Pásale el móvil: vacía la batería y listo</small></span></button><p class="ba-o">o márcalo tú</p>`;
    /* mientras falte el esfuerzo, lo principal es la batería; con él puesto, finalizar */
    const falta = s.estado !== "hecha" && !hay && n(F.rpe) === null, go = document.querySelector('#modal .cr-m [data-act="fin-go"]'); b.classList.toggle("ba-pri", falta); if (go) go.classList.toggle("primary", !falta);
  }
  function batPinta(d) {
    const p = d.querySelector(".ba-pila"), r = rpeDe(BA.gasto); p.style.setProperty("--ba", 1 - BA.gasto); const f = BA.tocada ? FR[r - 1] : "Desliza hacia abajo la energía que has gastado";
    const t = d.querySelector(".ba-fr"); if (t.textContent !== f) t.textContent = f; d.classList.toggle("ba-ya", BA.tocada); p.setAttribute("aria-valuenow", BA.tocada ? r : 0); p.setAttribute("aria-valuetext", BA.tocada ? f : "Sin responder"); d.querySelector('[data-ba="ok"]').disabled = !BA.tocada;
    d.querySelector('[data-ba="menos"]').disabled = BA.tocada && r <= 1; d.querySelector('[data-ba="mas"]').disabled = BA.tocada && r >= 10;
  }
  function batPaso(d, v) { const r = BA.tocada ? rpeDe(BA.gasto) : v > 0 ? 0 : 2; BA.gasto = Math.min(10, Math.max(1, r + v)) / 10; BA.tocada = true; batPinta(d); }
  A["ba-abre"] = () => {
    const s = ses(); if (!s || !S.fin || document.getElementById("ba")) return; const c = S.clients[s.clientId] || {}; BA = { gasto: 0, tocada: false, F: S.fin, nombre: String(c.nombre || "").trim().split(/\s+/)[0] || "" };
    const d = document.createElement("dialog"); d.id = "ba"; d.className = "noswipe"; d.setAttribute("aria-labelledby", "ba-t");
    d.innerHTML = `<div class="ba-in"><header><span>${esc(BA.nombre)}</span><button type="button" data-ba="x">Salir</button></header><h2 id="ba-t">¿Cuánta energía te ha pedido la sesión de hoy?</h2>
      <div class="ba-pila" role="slider" tabindex="0" aria-orientation="vertical" aria-label="Energía gastada" aria-valuemin="0" aria-valuemax="10"><i></i></div>
      <p class="ba-fr" aria-live="polite"></p><div class="ba-pm"><button type="button" data-ba="menos">Menos dura</button><button type="button" data-ba="mas">Más dura</button></div>
      <button type="button" class="ba-ok" data-ba="ok">Ya está</button></div>`;
    document.body.append(d); d.addEventListener("close", () => { d.remove(); BA = null; const b = document.querySelector('#cr-esf [data-act="ba-abre"]'); if (b) b.focus({ preventScroll: true }); });
    const p = d.querySelector(".ba-pila"); let dedo = null;
    const mueve = ev => { const r = p.getBoundingClientRect(), m = 8; BA.gasto = Math.min(1, Math.max(0, (ev.clientY - r.top - m) / (r.height - 2 * m))); BA.tocada = true; batPinta(d); };
    p.addEventListener("pointerdown", ev => { if (dedo !== null || ev.button > 0) return; ev.preventDefault(); dedo = ev.pointerId; try { p.setPointerCapture(dedo); } catch (e) {} p.classList.add("ba-dedo"); p.focus({ preventScroll: true }); mueve(ev); });
    p.addEventListener("pointermove", ev => { if (ev.pointerId === dedo) mueve(ev); });
    ["pointerup", "pointercancel"].forEach(k => p.addEventListener(k, ev => { if (ev.pointerId === dedo) { dedo = null; p.classList.remove("ba-dedo"); } }));
    p.addEventListener("keydown", ev => { const v = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key]; if (v) { ev.preventDefault(); batPaso(d, v); } });
    d.addEventListener("click", ev => {
      const b = ev.target.closest("[data-ba]"); if (!b) return; const k = b.dataset.ba; if (k === "x") return d.close(); if (k === "mas" || k === "menos") return batPaso(d, k === "mas" ? 1 : -1);
      if (k === "ok" && BA.tocada) { BA.r = rpeDe(BA.gasto); d.querySelector(".ba-in").innerHTML = `<div class="ba-fin"><h2 id="ba-t" tabindex="-1">Gracias${BA.nombre ? `, ${esc(BA.nombre)}` : ""}</h2><p>Devuélvele el móvil a tu entrenador.</p></div><button type="button" class="ba-ok" data-ba="fin">Soy el entrenador, seguir</button><button type="button" class="ba-lk" data-ba="otra">Cambiar mi respuesta</button>`; d.querySelector("h2").focus(); return; }
      if (k === "otra") { const g = BA.gasto; d.close(); setTimeout(() => { A["ba-abre"](); const e = document.getElementById("ba"); if (e) { BA.gasto = g; BA.tocada = true; batPinta(e); } }, 0); return; }
      if (k === "fin") { const r = BA.r, F = BA.F; d.close(); if (S.fin !== F || !M()) return; F.cli = r; F.rpe = r; document.querySelectorAll('#cr-esf .finsc [data-k="rpe"]').forEach(x => x.setAttribute("aria-pressed", String(+x.dataset.v === r))); errores(false); batCaja(); }
    });
    d.showModal(); batPinta(d); p.focus({ preventScroll: true });
  };

  /* ================= 3 · después de cerrar ================= */
  let FIN = null; // { id, estado: "espera"|"ok", txt, t } mientras se ve la pantalla de después
  const viva = () => FIN && document.getElementById("cr-fin");
  finNow = (function (prev) { return function (...a) { const s = ses(); FIN = s ? { id: s.id, estado: "espera", txt: "", t: Date.now() } : null; return prev.apply(this, a); }; })(finNow);
  const proxima = s => sessionsOf(s.clientId).filter(x => x.id !== s.id && x.estado === "plan" && !x.cancelada && (x.fecha || "") > (s.fecha || "") && x.fecha >= today()).sort((a, b) => a.fecha.localeCompare(b.fecha))[0];
  function proxHtml(s) {
    const c = S.clients[s.clientId] || {}, x = proxima(s);
    if (FIN.estado === "espera") return `<p class="cr-ok" role="status">Preparando la próxima sesión…</p>`;
    if (document.querySelector("#cr-fin #diasq [data-act='dq-ok']")) return ""; // antes hay que decir qué días entrena
    if (x) { const conKilos = x.copiaDe && x.copiaDe.sid === s.id || /^Cargas de hoy pasadas/.test(FIN.txt);
      return `<p class="cr-ok" role="status">✓ La próxima ya está preparada</p><h3>${esc(fmtLong(x.fecha))}</h3><p class="cr-sub">${esc(sesTitle(x))}${conKilos ? " · con los kilos de hoy" : ""}</p><div class="cr-dos"><button type="button" class="btn" data-act="cr-rev" data-id="${esc(x.id)}">Revisar</button><button type="button" class="btn" data-act="cf-open" data-sid="${esc(x.id)}">Cambiar fecha</button></div>`; }
    return `<p class="cr-no" role="status"><b>⚠ ${pila(c)} no tiene próxima sesión</b></p><p class="cr-sub">${esc(FIN.txt || "No hay nada en su calendario.")}</p>${A["pm-open"] && c.activo !== false ? `<button type="button" class="btn" data-act="pm-open" data-c="${esc(c.id || "")}">Planificar</button>` : ""}`;
  }
  function pintaProx() { const s = viva() && S.sessions[FIN.id], b = document.getElementById("cr-prox"); if (!s || !b) return; b.innerHTML = proxHtml(s); }
  function despues(s) {
    const c = S.clients[s.clientId] || {}, r = s.registro || {}, L = nextSes(s), x = L[0], cx = x && S.clients[x.clientId]; const Z = (r.zonas || []).length ? zonaEvaTxt(r) : ""; const dat = [n(r.rpe) !== null ? `esfuerzo ${r.rpe}` : "", Z ? `dolor ${Z}` : n(r.evaFin) !== null ? `dolor ${r.evaFin}` : ""].filter(Boolean);
    modal(`<h2>✓ Sesión registrada</h2><p class="cr-quien">${esc([c.nombre || "", ...dat].join(" · "))}</p><div id="cr-fin"><section class="cr-t" id="cr-prox"></section>
      <section class="cr-t">${x ? `<p class="cr-sub">Tu siguiente sesión de hoy</p><h3>${esc(cx.nombre || "")}</h3><p class="cr-sub">${esc(sesTitle(x))}</p><button type="button" class="btn primary" data-act="next-go" data-id="${esc(x.id)}">Registrar a ${pila(cx)}</button>${L.length > 1 ? `<button type="button" class="cr-lk" data-act="next-pick">Elegir entre las ${L.length} que quedan</button>` : ""}` : `<p class="cr-ok">✓ No te quedan sesiones por registrar hoy</p>`}</section>
      <button type="button" class="cr-lk" data-act="wa-open">Preparar WhatsApp para otro entrenador</button></div>
      <div class="row"><button type="button" class="btn" data-act="modal-close">Ver la sesión</button><span class="spacer"></span><button type="button" class="btn${x ? "" : " primary"}" data-act="next-hoy">Volver a Hoy</button></div>`);
    const m = document.querySelector("#modal .modal"); if (m) m.classList.add("cr-m"); pintaProx();
  }
  A["cr-rev"] = el => { closeModal(); flush(); go("sesion", { id: el.dataset.id, mode: "disenar" }); window.scrollTo(0, 0); };
  waModal = (function (prev) { return function (edit) {
    const s = ses(), du = s && typeof duoOf === "function" && duoOf(s), p = du && S.sessions[du.sid];
    /* con WhatsApp pedido o con el DUO a medias, sigue lo de siempre */
    if (!edit && s && s.estado === "hecha" && FIN && FIN.id === s.id && Date.now() - FIN.t < 2500 && !FIN.vista && !FIN.wa && !(p && p.estado !== "hecha" && p.estado !== "cancelada")) { FIN.vista = true; despues(s); return; }
    return prev.apply(this, arguments); }; })(waModal);
  A["fin-go"] = (function (prev) { return function (...a) { const w = document.getElementById("fin-wa"), wa = !!(w && w.checked); const f0 = finNow; finNow = function (...b) { finNow = f0; const r = f0.apply(this, b); if (FIN) FIN.wa = wa; return r; }; const r = prev.apply(this, a); Promise.resolve(r).finally(() => { if (finNow !== f0) finNow = f0; }); return r; }; })(A["fin-go"]);
  /* los avisos sueltos del cierre se leen en la propia pantalla */
  toast = (function (prev) { return function (msg) {
    if (FIN && Date.now() - FIN.t < 8000 && /^(Siguiente sesión creada|Cargas de hoy pasadas|La siguiente con esta plantilla|Ya tiene sesión el|La sesión está registrada, pero no se ha podido crear)/.test(msg)) { FIN.txt = msg; if (viva()) return; }
    if (FIN && !FIN.wa && msg === "Sesión registrada" && Date.now() - FIN.t < 2000) return;
    return prev.apply(this, arguments); }; })(toast);
  cicloNext = (function (prev) { return async function (s) { try { return await prev(s); } finally { if (FIN && s && FIN.id === s.id) { FIN.estado = "ok"; diasQ(); pintaProx(); } } }; })(cicloNext);
  /* «¿Qué días suele entrenar?» sale dentro de la tarjeta de la próxima sesión */
  function diasQ() { const q = document.getElementById("diasq"), f = document.getElementById("cr-fin"); if (q && f && !f.contains(q)) f.prepend(q); }
  ["dq-ok", "dq-no"].forEach(k => { A[k] = (function (prev) { return async function (...a) { const r = await prev.apply(this, a); pintaProx(); return r; }; })(A[k]); });

  const st = document.createElement("style"); st.id = "cierre-css";
  st.textContent = `
  .cr-ser{display:grid;gap:8px;margin:8px 0 0 -38px}
  .cr-s{display:grid;grid-template-columns:22px 44px minmax(52px,1fr) 44px 46px 44px;gap:4px;align-items:center}
  .cr-s .cr-n{font-family:var(--f-num);font-size:15px;font-weight:600;color:var(--muted)}
  .cr-s.cr-ok .cr-n{color:var(--ok);line-height:1.2}.cr-s.cr-ok .cr-n::after{content:"✓";display:block}
  .cr-s.cr-ok input[data-f*=".sets."]{background:var(--ok-soft);border-color:var(--ok)}
  .cr-s .cr-pm{height:48px;min-width:0;padding:0;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:20px;line-height:1;cursor:pointer}
  .cr-s input{width:100%;min-width:0;height:48px;padding:0 4px;border:1px solid var(--grey);border-radius:12px;background:var(--surface);color:var(--ink);text-align:center;font-family:var(--f-num);font-size:17px}
  .cr-s input[data-f*=".sets."]{padding:0;font-size:26px!important;font-weight:700}
  .vr-now input.cr-p{border:1px dashed var(--muted)}
  .vr-now input.cr-p::placeholder{color:color-mix(in srgb,var(--ink) 75%,var(--surface));opacity:1;font-weight:700}
  .vr-items:not(:has(.reg-item + .reg-item)) :is(.cr-ser,.cr-de){margin-left:0}
  .cr-s .rmb{min-width:0;width:100%;height:48px;padding:0;font-size:13px}
  .cr-de{margin:8px 0 0 -38px;font-size:15px;color:var(--muted);line-height:1.35}.cr-de:empty{display:none}
  @media (min-width:700px){.cr-ser,.cr-de{margin-left:0;max-width:560px}}
  @media (min-width:351px) and (max-width:374px){.cr-s input[data-f*=".sets."]{font-size:20px!important}}
  @media (max-width:350px){.cr-s{grid-template-columns:24px minmax(52px,1fr) 56px 48px}.cr-s .cr-pm{display:none}}
  .cr-m .cr-quien{margin:0 0 4px;font-size:15px;color:var(--muted)}
  .cr-m .cr-c{margin:12px 0 0}.cr-m .cr-c > h3{margin:0 0 8px}.cr-m h3 small{font-size:13px;font-weight:500;color:var(--muted)}
  .cr-m .cr-c.mal{border:1px solid var(--bad);border-radius:12px;padding:8px}
  .cr-m .cr-c.av{border:1px solid var(--warn);border-radius:12px;padding:12px}.cr-m .cr-c > p{margin:0 0 8px!important}
  .cr-m .corta .zbub .zb:not(.cr-si){display:none}
  .cr-lk{border:0;background:none;padding:0;min-height:44px;font:inherit;font-size:15px;font-weight:650;color:var(--accent);cursor:pointer;text-align:left}
  .cr-m details.cr-falta,.cr-m details.cr-mas{border:1px solid var(--line);border-radius:12px;padding:0 12px;margin:12px 0 0;flex-shrink:0}
  .cr-m details[open]{padding-bottom:12px}.cr-m summary{position:relative;display:block;padding:12px 32px 12px 0;line-height:1.35;font-size:15px;font-weight:650;cursor:pointer;list-style:none}
  .cr-m summary::-webkit-details-marker{display:none}.cr-m summary::after{content:"+";position:absolute;right:2px;top:50%;transform:translateY(-50%);line-height:1;font-size:20px;color:var(--accent)}.cr-m details[open] > summary::after{content:"−"}
  .cr-m .cr-mas summary{color:var(--accent)}.cr-m summary small{display:block;font-size:13px;font-weight:500;color:var(--muted)}
  .cr-m .cr-falta summary{color:var(--warn)}
  .cr-m #fq{margin-top:12px}.cr-m #fq.cr-cer .fqr{display:none}
  .cr-m .cr-c button,.cr-m #fq button{min-height:44px}
  .cr-m .btn{justify-content:center;text-align:center}
  .cr-t{border:1px solid var(--line);border-radius:12px;padding:12px;margin:12px 0 0;display:grid;gap:8px}.cr-t p,.cr-t h3{margin:0}.cr-t h3{font-size:20px;line-height:1.25}.cr-t h3::first-letter{text-transform:uppercase}
  .cr-t:empty{display:none}
  .cr-t .cr-sub{font-size:15px;color:var(--muted)}.cr-t .cr-ok{font-size:15px;font-weight:650;color:var(--ok)}.cr-t .cr-no{font-size:15px;color:var(--warn)}.cr-t .btn{min-height:46px}
  .ba-caja{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 8px}
  .cr-m .ba-go{display:flex;align-items:center;gap:16px;width:100%;min-height:88px;padding:12px 16px;border:1px solid var(--accent);border-radius:12px;background:var(--surface);color:var(--accent);font:inherit;text-align:left;cursor:pointer}
  .ba-go b{display:block;font-size:20px;line-height:1.25}.ba-go small{display:block;margin-top:4px;font-size:15px;line-height:1.35}
  .cr-m .ba-pri .ba-go{background:#4341EC;border-color:#4341EC;color:#fff}
  .ba-mini{position:relative;flex:none;width:32px;height:56px;margin-top:4px;border:3px solid currentColor;border-radius:8px}.ba-mini::before{content:"";position:absolute;left:50%;top:-8px;width:12px;height:5px;margin-left:-6px;border-radius:3px 3px 0 0;background:currentColor}.ba-mini::after{content:"";position:absolute;left:3px;right:3px;bottom:3px;height:55%;border-radius:3px;background:currentColor}
  .ba-caja p{flex:1;margin:0;font-size:15px;line-height:1.35}.ba-caja p small{display:block;font-size:13px;color:var(--muted)}.ba-caja .ba-o{font-size:13px;color:var(--muted)}
  #ba{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#4341EC;color:#fff;overflow:auto;overscroll-behavior:contain}
  #ba .ba-in{box-sizing:border-box;min-height:100%;max-width:480px;margin:0 auto;padding:calc(16px + env(safe-area-inset-top)) 24px calc(24px + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center}
  #ba header{align-self:stretch;display:flex;align-items:center;justify-content:space-between;font-size:15px;font-weight:650}
  #ba h2{margin:0;font-size:26px;font-weight:700;line-height:1.25;color:#fff;text-wrap:balance;outline:0}
  #ba button{min-height:48px;border:1px solid #fff;border-radius:12px;background:none;color:#fff;font:inherit;font-size:15px;font-weight:650;cursor:pointer}
  #ba :is([data-ba="x"],.ba-lk){border:0;padding:0 8px;margin-right:-8px}#ba .ba-lk{margin:0}
  #ba .ba-ok{width:100%;min-height:56px;background:#fff;color:#4341EC;font-size:17px}
  #ba button:disabled{opacity:1;border-color:rgba(255,255,255,.5);color:rgba(255,255,255,.8);background:none;cursor:default}
  #ba .ba-pila{position:relative;flex:1 1 140px;min-height:140px;max-height:420px;width:min(200px,56vw);margin-top:12px;border:4px solid #fff;border-radius:24px;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}
  #ba .ba-pila::before{content:"";position:absolute;left:50%;top:-16px;width:64px;height:12px;margin-left:-32px;border-radius:8px 8px 0 0;background:#fff}
  #ba .ba-pila i{position:absolute;left:8px;right:8px;bottom:8px;height:calc((100% - 16px) * var(--ba,1));border-radius:12px;background:#fff;transition:height .16s ease-out}
  #ba .ba-dedo{cursor:grabbing}#ba .ba-dedo i{transition:none}
  #ba .ba-fr{display:flex;align-items:center;justify-content:center;min-height:56px;margin:0;font-size:20px;font-weight:650;line-height:1.35}
  #ba .ba-pm{align-self:stretch;display:grid;grid-template-columns:1fr 1fr;gap:8px}
  #ba .ba-fin{flex:1;display:flex;flex-direction:column;justify-content:center;gap:8px}#ba .ba-fin p{margin:0;font-size:20px;line-height:1.35}
  #ba h2:focus-visible{outline:0}#ba :not(h2):focus-visible{outline:3px solid #fff;outline-offset:4px}
  @media (max-height:620px){#ba .ba-in{gap:8px;padding-top:calc(8px + env(safe-area-inset-top));padding-bottom:calc(16px + env(safe-area-inset-bottom))}#ba h2{font-size:20px}}
  @media (max-height:480px) and (orientation:landscape){#ba .ba-in:has(.ba-pila){max-width:760px;display:grid;grid-template:auto auto 1fr auto auto / minmax(0,2fr) minmax(0,3fr);column-gap:32px;align-items:center}#ba .ba-in:has(.ba-pila) header{grid-column:1 / -1}#ba .ba-in:has(.ba-pila) > :not(header,.ba-pila){grid-column:2}
    #ba .ba-pila{grid-column:1;grid-row:2 / 6;align-self:stretch;justify-self:center;width:160px;min-height:0}}
  @media (prefers-reduced-motion:reduce){#ba .ba-pila i{transition:none}}
  .cr-dos{display:grid;grid-template-columns:1fr 1fr;gap:8px}#cr-fin > .cr-lk{width:100%;text-align:center;margin-top:8px}
  `;
  document.head.appendChild(st);
  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { pintaSeries(); } catch (e) { console.error("cierre.js", e); } return r; }; })(render);
  window.DMcierre = { propuesta, base, faltan, series };
})();
