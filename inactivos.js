/* inactivos.js — clientes sin sesiones en más de 10 días (`LIM()`; se cambia en Ajustes, ajustes.js). Va tras cubrir.js y compartidos.js, justo antes de centro.js.
   Cuenta desde la última sesión registrada o la última valoración. No cuentan: antiguos, canjeos, fichas de sustitución, fase SMART (van a grupos)
   ni quien todavía no ha entrenado (eso ya está en Centro › «Clientes que aún no han empezado»).
   - Al entrenador (el titular, y quien lo cubre esos días): ventana en Hoy, una vez al día, hasta que diga el motivo; y una línea en «Cuando tengas un momento».
   - Hoja del motivo (`S.ina`): motivo, cuándo vuelve, nota y «Abrir incidencia» (DMinc.crear + copia el texto y abre Notion). Si «Viene, no la he registrado», lleva a registrarla.
   - A los admins: la misma ventana cuando hay clientes nuevos en la lista, y el apartado «Clientes sin venir» de Centro, por motivos (`DMina.grupos()`, lo pinta centro.js).
   Colección `inactivos` (una fila por cliente) = {clientId, mot, nota, vuelve, por, fecha, ult, hist:[respuestas anteriores]}. La respuesta vale hasta `vuelve` o, si no hay
   fecha, 10 días (30 si viene cada más tiempo); una sesión nueva la cierra sola. En el dispositivo: localStorage dm-ina. Quitarlo de index.html lo revierte. Pruebas: datos-privados/_ina.js (`__ina()`). */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined" || typeof render !== "function") return;
  const LIM = () => (window.DMaj ? DMaj.v("sinVenir") : 10), R = {}; let listoR = false;
  const adm = () => typeof dmAdmin === "function" && dmAdmin(), yo = () => (window.dmYo ? dmYo() : "") || "";
  const nrm = x => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim(), same = (a, b) => !!nrm(a) && nrm(a) === nrm(b);
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`, cap = c => String(c.nombre || "Sin nombre").toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase()), pila = c => cap(c).split(" ")[0];
  // [clave, texto, ¿suele ser incidencia?]
  const MOT = [["viaje", "Viaje o vacaciones", 0], ["salud", "Enfermedad o lesión", 1], ["personal", "Trabajo o familia", 0], ["horario", "Horario", 0], ["nocontesta", "No contesta", 1], ["deja", "Lo deja o lo duda", 1], ["ritmo", "Viene cada más tiempo", 0], ["reg", "Vino, falta registrarlo", 0], ["otro", "Otro", 0]];
  const plazo = m => m === "ritmo" ? 30 : LIM(); // sin fecha de vuelta, cada cuánto se vuelve a preguntar
  const motTx = r => (MOT.find(m => m[0] === r.mot) || [, "Otro"])[1];

  /* ---------- quién ---------- */
  const listo = () => listoR && !!S.loaded && Object.values(S.loaded).every(Boolean);
  function todos() {
    if (!listo()) return []; const t = today(), I = {};
    const de = k => I[k] || (I[k] = { ult: "", prox: "", plan: [] });
    Object.values(S.sessions).forEach(s => { if (!s || !s.fecha) return; const i = de(s.clientId); if (s.estado === "hecha") { if (s.fecha <= t && s.fecha > i.ult) i.ult = s.fecha; } else if (s.estado === "plan") { if (s.fecha >= t) { if (!i.prox || s.fecha < i.prox) i.prox = s.fecha; } else i.plan.push(s); } });
    Object.values(S.valoraciones || {}).forEach(v => { if (v && v.fecha && v.fecha <= t && v.fecha > de(v.clientId).ult) de(v.clientId).ult = v.fecha; });
    return Object.values(S.clients).filter(c => c && c.activo !== false && c.tipo !== "sustitucion" && c.tipo !== "canjeo" && c.fase !== "SMART" && I[c.id] && I[c.id].ult).map(c => {
      const i = I[c.id], d = daysBetween(i.ult, t), r = R[c.id] && R[c.id].fecha >= i.ult && R[c.id].mot ? R[c.id] : null;
      return { c, d, ult: i.ult, prox: i.prox, plan: i.plan.filter(s => s.fecha > i.ult).sort((a, b) => b.fecha.localeCompare(a.fecha)), r, vale: !!r && (r.vuelve ? t <= r.vuelve : daysBetween(r.fecha, t) <= plazo(r.mot)) };
    }).filter(x => x.d > LIM()).sort((a, b) => b.d - a.d || cap(a.c).localeCompare(cap(b.c), "es"));
  }
  const cubro = c => { if (!c.relevo || !window.dmCubre || !dmCubre(c, yo())) return false; const f = window.DMcubrir ? DMcubrir.fechas(c) : {}; return (!f.d || f.d <= today()) && (!f.h || f.h >= today()); };
  const mio = x => same(x.c.entrenador, yo()) || cubro(x.c), mias = () => todos().filter(x => !x.vale && mio(x));
  const inc = c => window.DMinc ? DMinc.pendientes(true).filter(x => x.clientId === c.id) : [];
  const datos = (x, quien) => [quien ? (x.c.entrenador ? `de ${x.c.entrenador}` : "sin entrenador") : "", `${x.d} días`, `última, ${fmt(x.ult)}`, x.plan.length ? `${pl(x.plan.length, "sesión", "sesiones")} sin registrar` : "", x.prox ? `próxima, ${fmt(x.prox)}` : "sin próxima sesión"].filter(Boolean);

  /* ---------- Centro: por motivos ---------- */
  function grupos() {
    const T = todos(), fila = (x, b) => ({ t: cap(x.c), s: [...datos(x, true), x.r ? [x.vale ? "" : motTx(x.r), x.r.nota].filter(Boolean).join(": ") : "", x.r && x.r.vuelve ? `${x.vale ? "vuelve" : "volvía"} el ${fmt(x.r.vuelve)}` : "", inc(x.c).length ? "incidencia sin pasar a Notion" : ""], b, a: "ina-abre", id: x.c.id });
    const G = [["sin", "Sin motivo todavía", "Su entrenador aún no ha respondido", T.filter(x => !x.r), "Motivo"], ["otra", "Hay que volver a preguntar", "Pasó la fecha de vuelta, o el motivo ya es antiguo", T.filter(x => x.r && !x.vale), "Motivo"], ...MOT.filter(m => m[0] !== "reg").map(m => [m[0], m[1], "", T.filter(x => x.vale && x.r.mot === m[0]), "Ver"])];
    return G.filter(g => g[3].length).map(([k, t, s, v, b]) => ({ k: "ina-" + k, t, s, v: v.map(x => fila(x, b)) }));
  }

  /* ---------- Hoy: línea y ventana ---------- */
  function lineas() { const L = mias(); if (!L.length) return []; const t = `${pl(L.length, "cliente", "clientes")} sin venir en más de ${LIM()} días`; return [{ k: "ina", r: t, t, s: esc(L.slice(0, 3).map(x => `${pila(x.c)}, ${x.d} días`).join(" · ") + (L.length > 3 ? ` y ${L.length - 3} más` : "")), b: `<button type="button" class="btn" data-act="ina-ir" aria-label="Decir el motivo: ${esc(t)}">Responder</button>` }]; }
  const LS = "dm-ina", mem = () => { try { return JSON.parse(localStorage.getItem(LS) || "{}")[nrm(yo())] || {}; } catch (e) { return {}; } };
  const recuerda = x => { try { const m = JSON.parse(localStorage.getItem(LS) || "{}"); m[nrm(yo())] = { ...mem(), ...x }; localStorage.setItem(LS, JSON.stringify(m)); } catch (e) {} };
  const clave = x => x.c.id + ":" + x.ult + (x.r ? ":" + x.r.fecha : "");
  const filas = (L, q) => `<div class="avi-l">${L.slice(0, 4).map(x => `<div class="avi-d"><p><b>${esc(cap(x.c))}</b></p><small>${esc(datos(x, q).join(" · "))}</small></div>`).join("")}</div>${L.length > 4 ? `<p class="avi-d">Y ${L.length - 4} más.</p>` : ""}`;
  function saltar() {
    if (S.view !== "hoy" || document.hidden || !listo() || registrando()) return; const mo = document.getElementById("modal"); if (!mo || mo.innerHTML.trim() || window.DMcom && DMcom.porSaltar().length) return; // primero, los mensajes del equipo
    const M = mem(), mi = M.dia === today() ? [] : mias(), T = adm() ? todos().filter(x => !x.vale && !mio(x)) : [], vistos = M.eq || [], nu = T.filter(x => !vistos.includes(clave(x)));
    if (!mi.length && !nu.length) return;
    recuerda({ ...(mi.length ? { dia: today() } : {}), ...(adm() ? { eq: T.map(clave) } : {}) });
    const n = mi.length, tit = n === 1 ? `${esc(cap(mi[0].c))} lleva ${mi[0].d} días sin venir` : n ? `${n} clientes tuyos llevan más de ${LIM()} días sin venir` : `${pl(nu.length, "cliente", "clientes")} del equipo ${nu.length === 1 ? "lleva" : "llevan"} más de ${LIM()} días sin venir`;
    modal(`<div class="avi-v ina-v${aviNuevo("ina:" + today() + (n ? "m" : "e"))}">${aviT("calendar", tit)}${n === 1 ? `<p class="avi-d">${esc(datos(mi[0]).slice(1).join(" · "))}</p>` : filas(n ? mi : nu, !n)}
      <p class="avi-d">${n ? "¿Qué ha pasado? Elige el motivo y, si hace falta, abre una incidencia." : "Los tienes en Centro › «Clientes sin venir», por motivos."}</p>${n && nu.length ? `<p class="avi-d">Hay ${nu.length} más del equipo en Centro › «Clientes sin venir».</p>` : ""}
      <div class="avi-b">${n ? `<button type="button" class="btn primary" data-act="ina-ir">Decir el motivo</button>` : `<button type="button" class="btn primary" data-act="ina-centro">Ver en Centro</button>`}<button type="button" class="avi-e" data-act="modal-close">Ahora no</button></div></div>`);
  }
  setInterval(saltar, 2500);
  A["ina-centro"] = () => { closeModal(); S.ce = true; if (S.ceAb) S.ceAb.ina = true; if (S.view !== "hoy") go("hoy"); else render(); const h = document.querySelector('.ce [data-k="ina"]'); if (h) scrollTo(0, Math.max(0, h.getBoundingClientRect().top + scrollY - 90)); };

  /* ---------- hoja del motivo ---------- */
  const st = document.createElement("style"); st.id = "ina-css";
  st.textContent = `
  .ina h2{margin:0;font-size:20px;line-height:1.3}
  .ina h3{margin:16px 0 8px;font-size:15px;font-weight:650}
  .ina p{margin:4px 0 0;font-size:15px;line-height:1.45;color:var(--muted)}
  .ina-m{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:8px}
  .ina-m button{min-height:44px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;cursor:pointer;text-align:left}
  .ina-m button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}
  .ina input[type=date],.ina input[type=text]{width:100%;box-sizing:border-box;min-height:44px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px}
  .ina input[type=date]{max-width:240px}
  .ina-i{display:flex;gap:12px;align-items:flex-start;margin-top:16px;padding:12px;border:1px solid var(--inc-yb);border-radius:12px;background:var(--inc-ys);color:var(--ink);font-size:15px;line-height:1.45;cursor:pointer}
  .ina-i input{width:22px;height:22px;margin:0;flex:none;accent-color:var(--inc-y)}
  .ina-i b{display:block;color:var(--inc-y)}
  .ina-h{margin:0;padding:0;list-style:none;font-size:15px;line-height:1.45}
  .ina-h li{padding:4px 0;overflow-wrap:anywhere}
  .ina-p{position:sticky;bottom:0;display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-top:16px;padding-top:8px;background:var(--surface);box-shadow:0 32px 0 var(--surface)}
  .ina-p .btn{min-height:44px}
  .ina-p .primary{flex:1 1 auto}
  .ina > .avi-e{padding:0}`;
  document.head.appendChild(st);
  const rTx = r => [motTx(r) + (r.nota ? ": " + r.nota : ""), r.vuelve ? `vuelve el ${fmt(r.vuelve)}` : "", [r.por, fmt(r.fecha)].filter(Boolean).join(", ")].filter(Boolean).join(" · ");
  const actual = () => S.ina && todos().find(x => x.c.id === S.ina.cola[0]);
  function abre(cola) {
    S.ina = { cola, n: S.ina && S.ina.n || cola.length }; const x = actual(); if (!x) { S.ina = null; closeModal(); return; }
    const v = x.vale ? x.r : {}; Object.assign(S.ina, { mot: v.mot || "", nota: v.nota || "", vuelve: v.vuelve || "", inc: false, tocada: false }); document.getElementById("modal").innerHTML = ""; hoja();
  }
  function hoja() {
    const n = S.ina, x = actual(); if (!n || !x) return; const c = x.c, ya = inc(c).length, reg = n.mot === "reg", H = [...(x.r ? [x.r] : []), ...((R[c.id] || {}).hist || [])].slice(0, 5);
    const html = `<div class="ina"><h2>${mio(x) ? "¿Por qué no viene" : "Motivo de"} ${esc(cap(c))}${mio(x) ? "?" : ""}</h2><p>${esc(datos(x, !mio(x)).join(" · "))}${n.n > 1 ? `<br>Cliente ${n.n - n.cola.length + 1} de ${n.n}` : ""}</p>
      <button type="button" class="avi-e" data-act="ina-ficha" data-id="${esc(c.id)}">Ver su ficha</button>
      <h3 style="margin-top:4px">Motivo</h3><div class="ina-m" role="group" aria-label="Motivo">${MOT.map(([k, t]) => `<button type="button" data-act="ina-mot" data-v="${k}" aria-pressed="${n.mot === k}">${t}</button>`).join("")}</div>
      ${!n.mot ? "" : reg ? `<p style="margin-top:16px">${x.plan.length ? `Te llevo a la sesión del ${esc(fmt(x.plan[0].fecha))} para que la registres.` : "Te llevo a su ficha para que crees la sesión y la registres."} Al registrarla, este aviso desaparece solo.</p>`
        : `${ya ? `<p style="margin-top:16px">Ya tiene una incidencia abierta, pendiente de pasar a Notion.</p>` : `<label class="ina-i"><input type="checkbox" id="ina-inc"${n.inc ? " checked" : ""}><span><b>Abrir una incidencia</b>Copio el texto y abro Notion para que lo pegues. Queda en Hoy hasta que la marques como hecha.</span></label>`}
        ${n.mot === "deja" ? "" : `<h3><label for="ina-vuelve">¿Cuándo vuelve? (si lo sabes)</label></h3><input type="date" id="ina-vuelve" min="${today()}" value="${esc(n.vuelve)}"><p>${n.vuelve ? "No te volveré a preguntar hasta que pase ese día." : `Sin fecha, te lo volveré a preguntar en ${plazo(n.mot)} días si sigue sin venir.`}</p>`}
        <h3><label for="ina-nota">Detalle${n.mot === "otro" ? "" : " (opcional)"}</label></h3><input type="text" id="ina-nota" maxlength="200" autocomplete="off" value="${esc(n.nota)}">`}
      ${H.length ? `<h3>Respuestas anteriores</h3><ul class="ina-h">${H.map(r => `<li>${esc(rTx(r))}</li>`).join("")}</ul>` : ""}
      <div class="ina-p"><button type="button" class="btn" data-act="ina-luego">${n.cola.length > 1 ? "Saltar" : "Ahora no"}</button><button type="button" class="btn primary" data-act="ina-ok">${reg ? "Ir a registrar" : n.inc && !ya ? "Guardar y abrir Notion" : "Guardar motivo"}</button></div></div>`;
    const ab = document.querySelector("#modal .ina"), a = document.activeElement, f = ab && ab.contains(a) ? (a.id ? "#" + a.id : `[data-act="${a.dataset.act}"][data-v="${a.dataset.v || ""}"]`) : "", caja = ab && ab.closest(".modal"), top = caja ? caja.scrollTop : 0;
    if (ab) { ab.outerHTML = html; caja.scrollTop = top; const e = f && document.querySelector("#modal " + f); if (e) e.focus({ preventScroll: true }); } else { modal(html); const b = document.querySelector("#modal .ina-m button"); if (b) b.focus({ preventScroll: true }); }
  }
  const lee = () => { const n = S.ina, a = document.getElementById("ina-nota"), b = document.getElementById("ina-vuelve"), i = document.getElementById("ina-inc"); if (!n) return; if (a) n.nota = a.value.trim(); if (b) n.vuelve = b.value; if (i) n.inc = i.checked; };
  document.addEventListener("change", e => { if (!S.ina || !["ina-vuelve", "ina-inc"].includes(e.target.id)) return; lee(); if (e.target.id === "ina-inc") S.ina.tocada = true; hoja(); });
  A["ina-ir"] = () => { S.ina = null; abre(mias().map(x => x.c.id)); };
  A["ina-abre"] = el => { S.ina = null; abre([el.dataset.id]); };
  // en los motivos que suelen ser incidencia la casilla sale marcada; se puede quitar
  A["ina-mot"] = el => { lee(); const n = S.ina; if (!n) return; n.mot = el.dataset.v; if (!n.tocada) n.inc = !!(MOT.find(m => m[0] === n.mot) || [])[2]; hoja(); };
  A["ina-luego"] = () => { const n = S.ina; if (n && n.cola.length > 1) abre(n.cola.slice(1)); else { S.ina = null; closeModal(); } };
  A["ina-ficha"] = el => { S.ina = null; closeModal(); A["open-client"](el); };
  const guarda = async (id, d) => { if (d) { await write("inactivos/" + id, d); R[id] = d; } else { await remove("inactivos/" + id); delete R[id]; } };
  A["ina-ok"] = async el => {
    lee(); const n = S.ina, x = actual(); if (!n || !x) return; const c = x.c;
    if (!n.mot) return toast("Elige un motivo"); if (n.mot === "otro" && !n.nota) return falla("#ina-nota", "Escribe qué ha pasado");
    if (n.mot === "reg") { S.ina = null; closeModal(); if (x.plan.length) A["open-session"]({ dataset: { id: x.plan[0].id, mode: "registrar" }, textContent: "Registrar" }); else A["open-client"]({ dataset: { id: c.id } }); return; }
    if (n.mot !== "deja" && n.vuelve && n.vuelve < today()) return falla("#ina-vuelve", "Elige un día de hoy en adelante");
    const v = R[c.id] ? dmClone(R[c.id]) : null, { hist = [], ...ant } = v || {}, d = { clientId: c.id, mot: n.mot, nota: n.nota, vuelve: n.mot === "deja" ? "" : n.vuelve, por: yo(), fecha: today(), ult: x.ult, hist: [...(ant.mot ? [ant] : []), ...hist].slice(0, 12) };
    const conInc = n.inc && !inc(c).length && window.DMinc, libre = ocupa(el, "Guardando…");
    // Notion se abre en el mismo toque: si se espera a guardar, el navegador bloquea la pestaña nueva
    const g = guarda(c.id, d), i = conInc ? DMinc.crear(c, `${x.d} días sin venir (última sesión, ${fmt(x.ult)}). ${motTx(d)}${d.nota ? ": " + d.nota : ""}.${d.vuelve ? ` Vuelve el ${fmt(d.vuelve)}.` : ""}`, "inactivo", true) : null;
    try { await g; } catch (e) { return libre(); } if (i && !(await i)) return libre();
    const q = n.cola.slice(1); if (q.length) abre(q); else { S.ina = null; closeModal(); } render();
    if (conInc) toast("Motivo guardado. Pega el texto en una entrada nueva de Notion"); else toastUndo(`Motivo de ${pila(c)} guardado`, async () => { try { await guarda(c.id, v); } catch (e) {} render(); });
  };

  const oye = setInterval(() => { if (!S.db) return; clearInterval(oye); S.db.collection("inactivos").onSnapshot(s => { for (const k in R) delete R[k]; s.forEach(d => { R[d.id] = d.data(); }); listoR = true; if (S.view === "hoy" && !document.querySelector("#modal .ina")) scheduleRender(); }, () => {}); }, 300);
  window.DMina = { get LIM() { return LIM(); }, R, todos, mias, grupos, lineas, saltar, get listo() { return listo(); } };
})();
