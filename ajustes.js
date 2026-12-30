/* ajustes.js — pantalla «Ajustes» (vista `ajustes`, solo admins). Va tras inactivos.js y justo antes de centro.js. Prefijo `aj-`.
   1 Avisos y plazos: tres números para todo el equipo, en `config/ajustes` = {sinVenir, copiaCada, vacaciones, por, fecha}.
     Los leen inactivos.js, centro.js y equipo.js con DMaj.v(clave); sin este archivo, o sin nada guardado, valen los de serie.
   2 Lo demás no guarda nada: enseña cómo está cada cosa y abre la hoja que ya existía.
   En la base de datos solo un admin puede cambiar `config/ajustes` (supabase-schema.sql, sección 11).
   Quitarlo de index.html lo revierte: vuelven los valores de serie y las entradas de antes. Pruebas: datos-privados/_aj.js (`__aj()`). */
(function () {
  "use strict";
  const $ = s => document.querySelector(s), adm = () => typeof dmAdmin === "function" && dmAdmin(), yo = () => (typeof dmYo === "function" ? dmYo() : "");
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`, cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  // clave: [de serie, mínimo, máximo, salto, título, explicación, lo que dice al guardar]
  const N = {
    sinVenir: [10, 5, 60, 1, "Cliente sin venir", "Días sin sesiones a partir de los que la app pregunta el motivo.", n => `La app avisará cuando pasen más de ${n} días`],
    copiaCada: [15, 5, 90, 1, "Recordar la copia de seguridad", "Cada cuántos días lo recuerda a los admins.", n => `El recordatorio saldrá cada ${n} días`],
    vacaciones: [22, 0, 60, 1, "Vacaciones al año", "Días laborables por persona. Quien ya tenga los suyos puestos en Sustituciones › Equipo no cambia.", n => `${n} días de vacaciones al año`]
  };
  let D = {}, B = {}, reloj = 0; // D = guardado; B = tocado y aún sin guardar
  const bien = (k, x) => Number.isInteger(x) && x >= N[k][1] && x <= N[k][2];
  const v = k => bien(k, B[k]) ? B[k] : bien(k, D[k]) ? D[k] : N[k][0];

  async function guarda(P) { // P = {clave: número}
    if (!adm() || !S.db) return false; const antes = D; D = { ...D, ...P, por: yo(), fecha: today() }; Object.keys(P).forEach(k => { delete B[k]; });
    try { await write("config/ajustes", D); return true; } catch (e) { D = antes; toast("No se ha podido guardar. Revisa la conexión."); return false; } finally { render(); }
  }
  async function suelta() { // guarda lo tocado, con Deshacer
    clearTimeout(reloj); const P = {}, A0 = {}; Object.keys(B).forEach(k => { const g = bien(k, D[k]) ? D[k] : N[k][0]; if (bien(k, B[k]) && B[k] !== g) { P[k] = B[k]; A0[k] = g; } }); B = {}; const K = Object.keys(P); if (!K.length) return;
    if (await guarda(P)) toastUndo(K.length === 1 ? N[K[0]][6](P[K[0]]) : "Ajustes guardados", () => guarda(A0));
  }
  const toca = (k, x) => { B[k] = Math.min(N[k][2], Math.max(N[k][1], x)); clearTimeout(reloj); reloj = setTimeout(suelta, 900); pinta(); };
  A["aj-paso"] = el => toca(el.dataset.k, v(el.dataset.k) + +el.dataset.d);
  A["aj-serie"] = el => { B[el.dataset.k] = N[el.dataset.k][0]; suelta(); };
  document.addEventListener("change", e => { const k = e.target.dataset && e.target.dataset.aj; if (!k) return; const x = parseInt(e.target.value, 10); if (!bien(k, x)) { falla("#aj-" + k, `Pon un número entre ${N[k][1]} y ${N[k][2]}.`); return; } B[k] = x; suelta(); });

  /* ---------- pantalla ---------- */
  function eco(k) { // qué supone hoy ese número
    if (k === "sinVenir" && window.DMina && DMina.listo) { const n = DMina.todos().filter(x => !x.vale).length; return n ? `Con ${v(k)} días, hoy saldrían ${pl(n, "cliente", "clientes")}.` : `Con ${v(k)} días, hoy no saldría nadie.`; }
    if (k === "copiaCada") { const c = window.DMcentro && DMcentro.copia; return c && c.fecha ? `Próximo aviso: ${addDays(c.fecha, v(k)) <= today() ? "hoy" : fmt(addDays(c.fecha, v(k)))}.` : ""; }
    return "";
  }
  const num = k => { const [ser, mi, ma, , t, d] = N[k], x = v(k), e = eco(k); return `<li class="aj-n"><div class="aj-t"><label for="aj-${k}">${t}</label><p id="aj-d-${k}">${d}</p>${e ? `<p class="aj-e">${esc(e)}</p>` : ""}</div>
      <div class="aj-c"><div class="aj-st"><button type="button" class="btn" data-act="aj-paso" data-k="${k}" data-d="-1" aria-label="${t}: un día menos"${x <= mi ? " disabled" : ""}>−</button><input id="aj-${k}" data-aj="${k}" type="number" inputmode="numeric" min="${mi}" max="${ma}" value="${x}" aria-describedby="aj-d-${k}"><button type="button" class="btn" data-act="aj-paso" data-k="${k}" data-d="1" aria-label="${t}: un día más"${x >= ma ? " disabled" : ""}>+</button><span>días</span></div>
      ${x !== ser ? `<button type="button" class="aj-l" data-act="aj-serie" data-k="${k}">Volver a ${ser}</button>` : ""}</div></li>`; };
  const fila = ([t, s, b, a, al, v]) => `<li><div class="aj-t"><b>${t}</b><p${al ? ` class="aj-al"` : ""}>${esc(s)}</p></div><button type="button" class="btn" data-act="${a}"${v ? ` data-v="${v}"` : ""} aria-label="${b}: ${t}">${b}</button></li>`;
  function filas() {
    const P = window.DM && DM.porAprobar, c = window.DMcentro && DMcentro.copia, E = (S.config && S.config.etiquetas) || [], M = (S.config && S.config.notionMeses) || {}, h = today().slice(0, 7), sig = addDays(h + "-28", 5).slice(0, 7);
    const mes = m => new Date(m + "-15T12:00:00").toLocaleDateString("es-ES", { month: "long" }), d = c && c.fecha ? daysBetween(c.fecha, today()) : 0, tarde = !!(c === null || c && d >= v("copiaCada"));
    return { a: [
      ["Personas y copias", P && P.length ? `${pl(P.length, "persona espera", "personas esperan")} aprobación` : "Quién entra en la app y qué puede hacer", "Abrir", "bk-team", P && P.length],
      ["Copia de seguridad", c === undefined ? "Mirando cuándo se hizo la última…" : c && c.fecha ? `Última: ${fmt(c.fecha)}, ${d <= 0 ? "hoy" : d === 1 ? "ayer" : `hace ${d} días`}${c.por ? `. La hizo ${c.por}` : ""}` : "Todavía no hay ninguna apuntada", "Hacer copia", "co-ir", tarde],
      ...(window.DMpap ? [["Papelera", `Lo borrado se guarda ${DMpap.DIAS} días`, "Abrir", "nav", false, "papelera"]] : [])
    ], b: [
      ["Etiquetas de clientes", E.length ? pl(E.length, "etiqueta", "etiquetas") : "Todavía no hay ninguna", "Gestionar", "et-gestor"],
      ["Enlace de incidencias", `${cap(mes(h))}: ${M[h] ? "puesto" : "falta"}. ${cap(mes(sig))}: ${M[sig] ? "puesto" : "sin poner"}`, "Cambiar", "inc-enlace", !M[h]],
      ["Mensajes programados", window.DMprog ? DMprog.resumen() : "", "Abrir", "pg-lista"],
      ["Horario de grupos", "Las horas que salen para pasar lista", "Abrir", "smg-hir"]
    ].filter(x => A[x[3]]) };
  }
  function html() {
    if (!adm()) return `<div class="aj"><h1>Ajustes</h1>${vacio("Esta pantalla es solo para admins.", "nav", "Ir a Hoy", "hoy")}</div>`;
    const F = filas();
    return `<div class="aj"><h1>Ajustes</h1><p class="aj-s">Lo que cambies aquí vale para todo el equipo.</p><div class="aj-g">
      <section class="card aj-pl" aria-labelledby="aj-h1">${cab("today", "Avisos y plazos", "", "aj-h1")}<ul>${Object.keys(N).map(num).join("")}</ul></section>
      <div class="aj-d"><section class="card" aria-labelledby="aj-h2">${cab("users", "Personas y datos", "", "aj-h2")}<ul>${F.a.map(fila).join("")}</ul></section>
      <section class="card" aria-labelledby="aj-h3">${cab("sliders", "Organización", "", "aj-h3")}<ul>${F.b.map(fila).join("")}</ul></section></div></div></div>`;
  }
  function pinta() {
    const m = $("#main"); if (!m || S.view !== "ajustes") return; const h = html(), ya = m.querySelector(":scope > .aj"); if (ya && ya._h === h) return;
    const f = m.contains(document.activeElement) ? document.activeElement : null; if (ya && f && f.dataset.aj && f.value !== String(v(f.dataset.aj))) return; // está escribiendo
    const sel = f && (f.id ? "#" + f.id : `[data-act="${f.dataset.act}"]${f.dataset.k ? `[data-k="${f.dataset.k}"]` : ""}${f.dataset.d ? `[data-d="${f.dataset.d}"]` : ""}`); m.innerHTML = h; m.firstElementChild._h = h;
    if (sel) { let b = $("#main " + sel); if ((!b || b.disabled) && f.dataset.k) b = $("#aj-" + f.dataset.k); if (b) b.focus({ preventScroll: true }); }
  }
  function menu() {
    const pop = $("#mnupop"); if (!pop || !adm() || pop.querySelector('[data-v="ajustes"]')) return; const r = pop.querySelector('[data-act="bk-team"]'); if (!r) return;
    const b = document.createElement("button"); b.type = "button"; b.dataset.act = "nav"; b.dataset.v = "ajustes"; b.innerHTML = `${window.DMicon ? DMicon("sliders", 18) : ""}Ajustes`; r.after(b);
  }
  const oye = setInterval(() => { if (!S.db) return; clearInterval(oye); S.db.doc("config/ajustes").onSnapshot(d => { D = d.exists ? dmClone(d.data()) : {}; render(); }, e => errLog("ajustes", e)); }, 300);
  window.addEventListener("dm-pendientes", pinta);
  render = (prev => function (...a) { if (S.view !== "ajustes" && Object.keys(B).length) suelta(); menu(); const r = prev.apply(this, a); try { if (S.view === "ajustes" && S.db && !S.err && !S.noDb) pinta(); } catch (e) { console.error(e); errLog("ajustes", e); } return r; })(render);
  window.DMaj = { v, N };

  const st = document.createElement("style"); st.textContent = `
  .aj h1{margin:0}.aj-s{margin:4px 0 16px;font-size:15px;color:var(--muted)}
  .aj-g,.aj-d{display:grid;gap:16px;align-items:start}
  @media (min-width:1024px){.aj-g{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .aj ul{list-style:none;margin:0;padding:0}
  .aj li{display:flex;align-items:center;gap:8px 16px;padding:12px 0;border-top:1px solid var(--line)}.aj li:first-child{border-top:0}.aj li:last-child{padding-bottom:0}
  .aj-t{flex:1;min-width:0}.aj-t b,.aj-t label{display:block;font-size:15px;font-weight:650;color:var(--ink)}
  .aj-t p{margin:4px 0 0;font-size:13px;line-height:1.45;color:var(--muted);overflow-wrap:anywhere}.aj-t .aj-e{color:var(--ink)}.aj-t .aj-al{color:var(--warn);font-weight:650}
  .aj li > .btn{flex:none}
  .aj .aj-n{align-items:flex-start;padding:16px 0}
  .aj-c{flex:none;display:grid;justify-items:end}
  .aj-st{display:flex;align-items:center;gap:4px;font-size:15px;color:var(--muted)}.aj-st .btn{width:44px;min-height:44px;padding:0;font-size:17px}.aj-st span{margin-left:4px}
  .aj-st input{width:64px;min-height:44px;margin:0;padding:4px;text-align:center;font-size:20px;font-weight:700;color:var(--ink)!important;-moz-appearance:textfield}.aj-st input::-webkit-inner-spin-button{display:none}
  .aj-l{min-height:44px;padding:0;border:0;background:none;color:var(--accent);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  @media (max-width:600px){.aj .aj-n{flex-direction:column}.aj-c{display:flex;align-items:center;gap:16px;flex-wrap:wrap}}`;
  document.head.appendChild(st);
})();
