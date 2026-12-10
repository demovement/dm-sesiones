/* DE MOVEMENT book · Anular una sesión desde Registrar
   - Botón «✕ Anular sesión» muy visible arriba en Registrar (solo en sesiones sin hacer).
   - Pregunta el motivo (No viene, Cambio de estímulo, Enfermedad o lesión, Viaje o vacaciones, Cambio de horario,
     Creada por error, Otro + nota) y qué hacer: pasarla a otro día del calendario o eliminarla.
   - El motivo queda guardado: en la sesión movida (`movida`) y, si se elimina, en la ficha del cliente (`anulaciones`).
   - Si el motivo puede ser una incidencia (no viene, enfermedad, viaje, horario), ofrece abrir una.
   - Al pasarla a otro día, avisa si ese día ya tiene otra sesión del cliente y ofrece el primer día libre (L–V). */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  const X_I = `<svg class="bki" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m10 14 4 4M14 14l-4 4"/></svg>`;
  const MOTIVOS = [["noviene", "No viene"], ["estimulo", "Cambio de estímulo"], ["salud", "Enfermedad o lesión"], ["viaje", "Viaje o vacaciones"], ["horario", "Cambio de horario"], ["error", "Creada por error"], ["otro", "Otro"]];
  const INC = ["noviene", "salud", "viaje", "horario"];
  const yo = () => (window.dmYo ? dmYo() : "") || "";
  const lab = k => (MOTIVOS.find(m => m[0] === k) || [, k])[1];

  const st = document.createElement("style");
  st.textContent = `
  .anu-btn{display:inline-flex;align-items:center;gap:8px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:8px 16px;min-height:42px;font:inherit;font-weight:750;font-size:14.5px;cursor:pointer;transition:transform .08s,border-color .15s,color .15s}
  .anu-btn:hover{border-color:var(--bad);color:var(--bad)}
  .anu-btn:active{transform:scale(.97)}
  .anu-btn .bki{color:var(--bad)}
  .inc-row .anu-btn{margin-left:auto}
  .inc-row .inc-p{flex-basis:100%;order:3}
  .anu h2{display:flex;align-items:center;gap:8px}
  .anu h2 .bki{color:var(--bad)}
  .anu .sub{font-size:13px;color:var(--muted);margin:-4px 0 12px}
  .anu h3{font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:var(--muted);margin:14px 0 8px}
  .anu-mot{display:flex;flex-wrap:wrap;gap:8px}
  .anu-mot button{border:1.5px solid var(--line);background:var(--surface);border-radius:999px;padding:8px 14px;min-height:42px;font:inherit;font-size:14px;font-weight:700;color:var(--ink);cursor:pointer}
  .anu-mot button[aria-pressed="true"]{border-color:var(--accent);background:var(--accent);color:#fff}
  .anu input[type=text]{width:100%;margin-top:8px}
  .anu-opts[hidden]{display:none}
  .anu-cf{margin:12px 0 0;font-size:14px;color:var(--muted);line-height:1.45}
  .anu-cf .linkbtn{display:inline;min-height:0;font-weight:700}
  .anu-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .anu-op{display:grid;gap:6px;justify-items:start;text-align:left;border:1.5px solid var(--line);background:var(--surface);border-radius:14px;padding:12px 14px;font:inherit;color:var(--ink);cursor:pointer;min-width:0}
  .anu-op b{font-size:15px}
  .anu-op small{color:var(--muted);font-size:12.5px;line-height:1.3}
  .anu-op .ico{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:var(--surface-2);color:var(--muted)}
  .anu-op[aria-pressed="true"]{border-color:var(--k);background:color-mix(in srgb,var(--k) 8%,var(--surface))}
  .anu-op[aria-pressed="true"] .ico{background:var(--k);color:#fff}
  .anu-fecha{margin-top:10px}
  .anu-fecha[hidden]{display:none}
  .anu-fecha .qd{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
  .anu-fecha .qd button{border:1px solid var(--line);background:var(--surface-2);border-radius:999px;padding:5px 11px;min-height:34px;font:inherit;font-size:13px;font-weight:650;color:var(--ink);cursor:pointer}
  .anu-oc{margin-top:10px;padding:10px 12px;border-radius:12px;background:var(--warn-soft,color-mix(in srgb,var(--warn) 12%,var(--surface)));color:var(--ink);font-size:14px;line-height:1.35;display:flex;gap:8px;align-items:flex-start}
  .anu-oc[hidden]{display:none}
  .anu-oc .bki{color:var(--warn);flex:none;margin-top:1px}
  .anu-oc button{margin-top:8px}
  .anu-fecha .qd button small{color:var(--warn);font-weight:700}
  .anu-inc{margin-top:12px;display:flex;gap:10px;align-items:flex-start;font-size:14px;font-weight:650;color:var(--bad)}
  .anu-inc[hidden]{display:none}
  .anu-inc input{width:20px;height:20px;accent-color:var(--bad);flex:none}
  .btn.danger{background:var(--bad);border-color:var(--bad);color:#fff}
  @media (max-width:640px){.inc-row .anu-btn{margin-left:0;flex:0 0 auto}.anu-opts{gap:8px}.anu-op{padding:10px 12px}}`;
  document.head.appendChild(st);

  function boton() {
    if (S.view !== "sesion" || S.mode !== "registrar" || !S.draft || S.draft.scope !== "session") return;
    const s = S.draft.data; if (s.estado === "hecha") return;
    const m = $("#main"); if (!m || m.querySelector(".anu-btn")) return;
    const b = `<button type="button" class="anu-btn" data-act="anu-open" title="No se hace hoy: moverla a otro día o eliminarla">${X_I}<span>Anular sesión</span></button>`;
    const row = m.querySelector(":scope > .inc-row");
    if (row) { const ib = row.querySelector(".inc-btn"); if (ib) ib.insertAdjacentHTML("afterend", b); else row.insertAdjacentHTML("afterbegin", b); }
    else { const head = m.querySelector(":scope > .head"); if (head) head.insertAdjacentHTML("afterend", `<div class="inc-row">${b}</div>`); }
  }

  // otras sesiones del mismo cliente en ese día (sin contar esta ni las canceladas)
  function ocupadas(fecha) {
    const s = S.draft && S.draft.data; if (!s || !fecha || typeof sessionsOf !== "function") return [];
    return sessionsOf(s.clientId).filter(x => x.id !== s.id && x.fecha === fecha && !x.cancelada);
  }
  function libreDesde(fecha) { // el siguiente día de lunes a viernes sin sesión
    let d = fecha; for (let i = 0; i < 60; i++) { d = addDays(d, 1); const w = new Date(d + "T12:00:00").getDay(); if (w > 0 && w < 6 && !ocupadas(d).length) return d; } return "";
  }
  function avisoHtml(fecha) {
    const L = ocupadas(fecha); if (!L.length) return "";
    const nom = L.map(x => x.plantilla || x.tipo || "otra sesión").join(", "); const lib = libreDesde(fecha);
    return `${ic("alert", 18)}<div><b>Ese día ya tiene sesión</b> (${esc(nom)}${L[0].estado === "hecha" ? ", ya hecha" : ""}). Puedes moverla igualmente o elegir otro día.${lib ? `<br><button type="button" class="btn sm" data-act="anu-dia" data-v="${lib}">Primer día libre · ${esc(fmt(lib))}</button>` : ""}</div>`;
  }
  function pintarAviso() {
    const d = $("#anu-dia"); const box = $("#anu-oc"); if (!d || !box) return; const h = avisoHtml(d.value);
    box.innerHTML = h; box.hidden = !h || S.anu.que !== "mover";
    const go = $("#anu-go"); if (go && S.anu.que === "mover") go.textContent = h ? "Mover igualmente" : "Mover sesión";
  }

  function hoja() {
    const s = S.draft.data; const c = S.clients[s.clientId] || {}; const A_ = S.anu;
    const sug = [["Mañana", addDays(today(), 1)], ["+1 semana", addDays(s.fecha || today(), 7)]];
    return `<div class="anu"><h2>${X_I} Anular sesión</h2><p class="sub">${esc(c.nombre || "")} · ${esc(fmtLong(s.fecha || today()))}${s.plantilla ? ` · ${esc(s.plantilla)}` : ""}</p>
      <h3>¿Por qué no se hace?</h3>
      <div class="anu-mot" role="group" aria-label="Motivo">${MOTIVOS.map(([k, l]) => `<button type="button" data-act="anu-mot" data-v="${k}" aria-pressed="${A_.mot === k}">${l}</button>`).join("")}</div>
      <input type="text" id="anu-nota" maxlength="200" placeholder="Detalle (opcional): p. ej. tiene gripe, vuelve el lunes" value="${esc(A_.nota || "")}">
      ${A["cf-open"] ? `<p class="anu-cf">La sesión se elimina y el motivo queda en su ficha. <button type="button" class="linkbtn" data-act="anu-cf">¿Solo cambia de día? Cambiar fecha</button></p>` : ""}
      <h3 ${A["cf-open"] ? "hidden" : ""}>¿Qué hacemos con ella?</h3>
      <div class="anu-opts" ${A["cf-open"] ? "hidden" : ""} role="group" aria-label="Qué hacer">
        <button type="button" class="anu-op" data-act="anu-que" data-v="mover" style="--k:var(--accent)" aria-pressed="${A_.que === "mover"}"><span class="ico">${ic("calendar", 20)}</span><b>Pasar a otro día</b><small>Se mantiene el diseño; cambia la fecha</small></button>
        <button type="button" class="anu-op" data-act="anu-que" data-v="borrar" style="--k:var(--bad)" aria-pressed="${A_.que === "borrar"}"><span class="ico">${ic("trash", 20)}</span><b>Eliminarla</b><small>Desaparece; el motivo queda en su ficha</small></button>
      </div>
      <div class="anu-fecha" id="anu-fecha" ${A_.que === "mover" ? "" : "hidden"}><label class="f">Nueva fecha<input type="date" id="anu-dia" value="${esc(A_.dia || addDays(s.fecha || today(), 7))}"></label>
        <div class="qd">${sug.map(([l, d]) => `<button type="button" data-act="anu-dia" data-v="${d}">${l} · ${esc(fmt(d))}${ocupadas(d).length ? ` <small>· ya tiene sesión</small>` : ""}</button>`).join("")}</div>
        <div class="anu-oc" id="anu-oc" role="status" hidden></div></div>
      <label class="anu-inc" id="anu-inc" ${INC.includes(A_.mot) ? "" : "hidden"}><input type="checkbox" id="anu-inc-c"> ${ic("alert", 16)} Abrir también una incidencia para pasarla a Notion</label>
      <div class="row" style="margin-top:14px"><button type="button" class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" id="anu-go" data-act="anu-go">${A_.que === "borrar" ? "Eliminar sesión" : "Mover sesión"}</button></div></div>`;
  }
  const guardarNota = () => { const n = $("#anu-nota"); if (n && S.anu) S.anu.nota = n.value; const d = $("#anu-dia"); if (d && S.anu) S.anu.dia = d.value; };
  function pintarHoja() { guardarNota(); modal(hoja()); pintarAviso(); }

  A["anu-open"] = () => { if (!S.draft || S.draft.scope !== "session") return; flush(); S.anu = { mot: "", que: A["cf-open"] ? "borrar" : "mover", nota: "", dia: "" }; modal(hoja()); pintarAviso(); };
  A["anu-cf"] = () => { closeModal(); setTimeout(() => A["cf-open"] && A["cf-open"](), 30); };
  A["anu-mot"] = el => { S.anu.mot = S.anu.mot === el.dataset.v ? "" : el.dataset.v; if (S.anu.mot === "error") S.anu.que = "borrar"; pintarHoja(); };
  A["anu-que"] = el => { S.anu.que = el.dataset.v; pintarHoja(); };
  A["anu-dia"] = el => { const d = $("#anu-dia"); if (d) d.value = el.dataset.v; S.anu.dia = el.dataset.v; pintarAviso(); };
  A["anu-go"] = async () => {
    guardarNota(); const Q = S.anu; const d = S.draft; if (!d || d.scope !== "session") return; const s = d.data;
    if (!Q.mot) { toast("Elige el motivo"); return; }
    const c = S.clients[s.clientId]; const nota = (Q.nota || "").trim(); const inc = !!($("#anu-inc-c") || {}).checked;
    const reg = { motivo: Q.mot, motivoTxt: lab(Q.mot), nota, por: yo(), cuando: new Date().toISOString() };
    const txtInc = `${lab(Q.mot)} — sesión del ${fmt(s.fecha)}${nota ? `: ${nota}` : ""}`;
    if (Q.que === "mover") {
      const nueva = Q.dia || ($("#anu-dia") || {}).value; if (!nueva) { toast("Elige la nueva fecha"); return; }
      const antes = s.fecha; s.movida = [...(s.movida || []), { de: antes, a: nueva, ...reg }]; s.fecha = nueva; s.estado = "plan";
      queueSave(); flush(); closeModal(); render();
      toastUndo(`Sesión pasada al ${fmtLong(nueva)}`, () => { if (S.draft !== d) return; s.fecha = antes; s.movida = (s.movida || []).slice(0, -1); queueSave(); render(); });
    } else {
      const copia = clone(s); const cid = s.clientId;
      if (c) { const c2 = clone(c); (c2.anulaciones ||= []).push({ sid: s.id, fecha: s.fecha, plantilla: s.plantilla || s.tipo || "", ...reg }); try { await saveClientObj(c2); } catch (e) {} }
      clearTimeout(S.saveTimer); S.saveTimer = null;
      try { await remove("sessions/" + s.id); delete S.sessions[s.id]; setSave("idle"); } catch (e) { return; }
      S.draft = null; closeModal(); if (S.clients[cid]) go("cliente", { id: cid }); else go("panel");
      toastUndo("Sesión eliminada", async () => { try { await write("sessions/" + copia.id, copia); S.sessions[copia.id] = copia; const cc = S.clients[cid]; if (cc && cc.anulaciones) { const c3 = clone(cc); c3.anulaciones = c3.anulaciones.filter(x => x.sid !== copia.id); await saveClientObj(c3); } render(); } catch (e) {} });
    }
    if (inc && A["inc-nueva"]) setTimeout(() => A["inc-nueva"]({ dataset: { c: s.clientId, t: txtInc, o: "anular" } }), 350);
  };
  document.addEventListener("input", e => { if (e.target && e.target.id === "anu-nota") guardarNota(); });
  document.addEventListener("change", e => { if (e.target && e.target.id === "anu-dia" && S.anu) { S.anu.dia = e.target.value; pintarAviso(); } });

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { boton(); } catch (e) { console.error(e); } return r; }; })(render);
  // si «incidencias.js» repinta su fila al llegar datos nuevos, el botón vuelve a su sitio
  const main = document.getElementById("main"); if (main) new MutationObserver(() => { try { boton(); } catch (e) {} }).observe(main, { childList: true });
})();
