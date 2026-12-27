/* programados.js — mensajes al equipo que salen solos: un día concreto o de forma recurrente (solo los crean los admins).
   Va justo después de comunicados.js, que es quien los enseña: `DMprog.deHoy()` le da, por cada mensaje, el último envío que ha tocado como si
   fuera un comunicado más (misma ventana al abrir, misma tarjeta en Hoy, «Marcar como leído» en `comleido`).
   Nadie «envía» nada: cada dispositivo calcula con la regla si hoy toca. La app no manda notificaciones: el mensaje salta al abrirla ese día o después.
   Colección `programados` = {id, txt, autor, creado, desde (no cuentan días anteriores), pausa, entrenadores:[] (vacío = todos), yo (también a quien lo escribe),
     tipo: "dia" {fecha} | "semana" {dias:[1..7], cada} | "mes" {dia 1–31, cada} | "fin" {antes: días antes del último día del mes, cada},
     habil (si cae en sábado o domingo, el viernes anterior; solo mes y fin), dura: 7 | 0 (días que se ve sin leer; 0 = hasta leerlo o hasta el siguiente envío)}.
   Cada envío es `id__AAAA-MM-DD`: así cada mes se vuelve a leer. Entradas: Notas y comunicados, Centro y la lupa.
   Quitarlo de index.html lo revierte (los datos se quedan). Pruebas: datos-privados/_prog.js (`__prog()`). */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined" || !window.DMcom) return;
  const P = {}; let listo = false;
  const adm = () => typeof dmAdmin === "function" && dmAdmin(), yo = () => (window.dmYo ? dmYo() : "") || "";
  const nrm = x => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim(), same = (a, b) => nrm(a) === nrm(b);
  const DS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"], pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const y = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " y " + L[L.length - 1];

  const dTx = f => fmtLong(f).replace(",", ""); // «vie 22 ene»

  /* ---------- la regla ---------- */
  const ds = f => (new Date(f + "T12:00:00").getDay() + 6) % 7 + 1, lunes = f => addDays(f, 1 - ds(f));
  const nMes = f => +f.slice(0, 4) * 12 + +f.slice(5, 7) - 1, ult = n => new Date(Math.floor(n / 12), n % 12 + 1, 0, 12).getDate();
  const dd = x => String(x).padStart(2, "0"), dia = (n, d) => `${Math.floor(n / 12)}-${dd(n % 12 + 1)}-${dd(d)}`;
  const delMes = (p, n) => { const u = ult(n); let f = p.tipo === "fin" ? dia(n, Math.max(1, u - (+p.antes || 0))) : dia(n, Math.min(+p.dia || 1, u)); if (p.habil !== false && ds(f) > 5) f = addDays(f, 5 - ds(f)); return f; };
  // días en que toca entre a y b, los dos incluidos; nunca antes de `desde`
  function serie(p, a, b) {
    const d0 = p.desde || a, o = [], c = Math.max(1, +p.cada || 1); if (a < d0) a = d0; if (b < a) return o;
    if (p.tipo === "dia") return p.fecha >= a && p.fecha <= b ? [p.fecha] : o;
    if (p.tipo === "semana") {
      const D = (p.dias || []).map(Number).sort((x, z) => x - z); if (!D.length) return o;
      let l0 = lunes(d0); if (D[D.length - 1] < ds(d0)) l0 = addDays(l0, 7); // la primera semana que cuenta es la que todavía tiene algún día por delante
      let l = addDays(l0, Math.max(0, Math.floor(daysBetween(l0, a) / 7 / c)) * 7 * c);
      for (; l <= b; l = addDays(l, 7 * c)) D.forEach(x => { const f = addDays(l, x - 1); if (f >= a && f <= b) o.push(f); });
      return o;
    }
    let n0 = nMes(d0); if (delMes(p, n0) < d0) n0++;
    for (let n = n0 + Math.max(0, Math.floor((nMes(a) - n0) / c)) * c; ; n += c) { const f = delMes(p, n); if (f > b) return o; if (f >= a) o.push(f); }
  }
  const anterior = p => serie(p, addDays(today(), -760), today()).pop() || "";
  const proximos = (p, k = 1) => serie(p, addDays(today(), 1), addDays(today(), 31 * 12 * 2)).slice(0, k);
  function reglaTx(p) {
    const c = +p.cada || 1;
    if (p.tipo === "dia") return `Una vez, el ${dTx(p.fecha)}`;
    if (p.tipo === "semana") return `${c === 1 ? "Cada semana" : `Cada ${c} semanas`}, ${y((p.dias || []).map(Number).sort((a, b) => a - b).map(d => DS[d - 1]))}`;
    const m = c === 1 ? "Cada mes" : c === 12 ? "Cada año" : `Cada ${c} meses`;
    return p.tipo === "mes" ? `${m}, el día ${p.dia}` : `${m}, ${+p.antes ? `${pl(+p.antes, "día", "días")} antes de que acabe` : "el último día"}`;
  }
  // el último envío, con la misma forma que un comunicado
  function envio(p, f) {
    const s = p.dura === 0 ? "" : addDays(f, (+p.dura || 7) - 1);
    return { id: p.id + "__" + f, prog: p.id, txt: p.txt, autor: p.autor, adm: true, para: "equipo", entrenadores: p.entrenadores || [], yo: !!p.yo, fecha: f, creado: f + "T06:00:00", hasta: s, dura: "una" };
  }
  const deHoy = () => Object.values(P).filter(p => !p.pausa).map(p => { const f = anterior(p); return f && envio(p, f); }).filter(Boolean);

  /* ---------- datos ---------- */
  const oye = setInterval(() => { if (!S.db) return; clearInterval(oye); S.db.collection("programados").onSnapshot(s => { for (const k in P) delete P[k]; s.forEach(d => { P[d.id] = { ...d.data(), id: d.id }; }); listo = true; repinta(); }, () => {}); }, 300);
  let t = 0; const repinta = () => { clearTimeout(t); t = setTimeout(() => { if (document.querySelector("#modal .cm-hoja")) return; if (document.querySelector("#modal .pg-lista")) lista(); if (S.db) render(); }, 60); };
  const guarda = async p => { try { await write("programados/" + p.id, p); P[p.id] = p; return true; } catch (e) { return false; } };
  const quita = async id => { try { await remove("programados/" + id); delete P[id]; return true; } catch (e) { return false; } };

  const st = document.createElement("style"); st.id = "pg-css";
  st.textContent = `
  .pg-hoja select,.pg-hoja input[type=date]{min-height:44px;font:inherit;font-size:15px;padding:8px 12px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);max-width:100%}
  .pg-l{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:8px;font-size:15px}
  .pg-l button{min-height:44px;min-width:44px;padding:8px 12px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;cursor:pointer}
  .pg-l button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:650}
  .pg-prox{margin:12px 0 0;padding:12px;border-radius:12px;background:var(--surface-2);font-size:15px;line-height:1.45}
  .pg-prox b{font-weight:650}
  .pg-k{display:flex;align-items:center;gap:12px;min-height:44px;font-size:15px;cursor:pointer}
  .pg-k input{width:22px;height:22px;flex:none;accent-color:var(--accent)}
  .pg-lista h2{margin:0 0 4px}
  .pg-lista > p{margin:0 0 16px;font-size:15px;line-height:1.45;color:var(--muted)}
  .pg-lista ul{list-style:none;margin:16px 0 0;padding:0;border-top:1px solid var(--line)}
  .pg-lista li{padding:12px 0;border-bottom:1px solid var(--line)}
  .pg-lista li p{margin:0;font-size:15px;font-weight:650;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere}
  .pg-lista li small{display:block;margin-top:4px;font-size:13px;line-height:1.45;color:var(--muted)}
  .pg-lista li small b{color:var(--ink)}
  .pg-ac{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
  .pg-ac .btn{min-height:44px}`;
  document.head.appendChild(st);

  /* ---------- lista ---------- */
  const TIMP = { txt: "Queda una semana para acabar el mes: revisa en TIMP los créditos de cada cliente. La próxima semana es semana de abono de la mensualidad.", tipo: "fin", antes: 7 };
  const orden = p => p.pausa ? "z" : proximos(p)[0] || "y";
  function fila(p) {
    const n = proximos(p)[0], f = anterior(p), x = f && envio(p, f), D = x ? DMcom.destinatarios(x) : [], F = D.filter(q => !DMcom.leido(x, q));
    return `<li><p>${esc(p.txt)}</p><small>${esc([reglaTx(p), (p.entrenadores || []).length ? `a ${y(p.entrenadores)}` : "a todo el equipo", `lo creó ${p.autor || "un admin"}`].join(" · "))}</small>
      <small>${p.pausa ? "<b>En pausa:</b> no sale" : n ? `Próximo: <b>${esc(dTx(n))}</b>` : f ? "Ya ha salido" : "No le queda ningún día"}</small>
      ${x ? `<small>El último, ${esc(fmt(f))}: leído por ${D.length - F.length} de ${D.length}${F.length && F.length < D.length ? `. Faltan ${esc(y(F))}` : ""}</small>` : ""}
      <div class="pg-ac"><button type="button" class="btn sm" data-act="pg-ed" data-id="${esc(p.id)}">Cambiar</button>${n || p.pausa ? `<button type="button" class="btn sm" data-act="pg-pausa" data-id="${esc(p.id)}">${p.pausa ? "Reanudar" : "Pausar"}</button>` : ""}<button type="button" class="btn sm" data-act="pg-x" data-id="${esc(p.id)}">Borrar</button></div></li>`;
  }
  function lista() {
    const L = Object.values(P).sort((a, b) => orden(a).localeCompare(orden(b)));
    const html = `<div class="pg-lista"><h2>Mensajes programados</h2><p>Al equipo le saltan solos al abrir la app, el día que elijas.</p>
      <button type="button" class="btn primary cm-nuevo" data-act="pg-ed">Programar un mensaje</button>
      ${!listo ? `<p role="status" style="margin:16px 0">Cargando…</p>` : L.length ? `<ul>${L.map(fila).join("")}</ul>` : `<p style="margin:16px 0 8px">Todavía no hay ninguno. Puedes empezar por el de los créditos de TIMP, una semana antes de fin de mes.</p><button type="button" class="btn" data-act="pg-ed" data-t="timp">Usar ese ejemplo</button>`}
      <div class="cm-pie"><span class="spacer"></span><button type="button" class="btn" data-act="modal-close">Cerrar</button></div></div>`;
    const ab = document.querySelector("#modal .pg-lista"); if (ab) ab.outerHTML = html; else modal(html);
  }
  A["pg-lista"] = () => { if (!adm()) return; const p = document.getElementById("mnupop"); if (p) p.hidden = true; lista(); };
  // cambiar la regla o reanudar cuenta desde hoy: nunca salen de golpe envíos atrasados
  A["pg-pausa"] = async el => { const p = P[el.dataset.id]; if (!p || !adm()) return; const a = { ...p }; if (await guarda({ ...p, pausa: !p.pausa, desde: p.pausa ? (p.desde > today() ? p.desde : today()) : p.desde })) { lista(); render(); toastUndo(a.pausa ? "Vuelve a salir" : "En pausa", async () => { await guarda(a); if (document.querySelector("#modal .pg-lista")) lista(); render(); }); } };
  A["pg-x"] = async el => { const p = P[el.dataset.id]; if (!p || !adm()) return; if (await quita(p.id)) { lista(); render(); toastUndo("Mensaje borrado", async () => { await guarda(p); if (document.querySelector("#modal .pg-lista")) lista(); render(); }); } };

  /* ---------- hoja ---------- */
  const TIPOS = [["dia", "Un día concreto", "Una sola vez"], ["semana", "Cada semana", "Los días que elijas"], ["mes", "Un día del mes", "Por ejemplo, el 1"], ["fin", "Antes de fin de mes", "Por ejemplo, una semana"]];
  const sel = (id, v, L, et) => `<select id="${id}" aria-label="${et}">${L.map(([k, tx]) => `<option value="${k}"${+v === +k ? " selected" : ""}>${tx}</option>`).join("")}</select>`;
  const mal = n => !String(n.txt).trim() ? "txt" : n.tipo === "dia" && !(n.fecha >= today()) ? "fecha" : n.tipo === "semana" && !n.dias.length ? "dias" : n.algunos && !n.entrenadores.length ? "ents" : "";
  const limpia = n => ({ id: n.id, txt: String(n.txt).trim(), autor: n.autor, creado: n.creado, desde: n.desde, pausa: !!n.pausa, entrenadores: n.algunos ? n.entrenadores.slice() : [], yo: !!n.yo, tipo: n.tipo, cada: n.tipo === "dia" ? 1 : +n.cada || 1, dura: +n.dura,
    ...(n.tipo === "dia" ? { fecha: n.fecha } : n.tipo === "semana" ? { dias: n.dias.slice() } : { habil: n.habil, ...(n.tipo === "mes" ? { dia: +n.dia } : { antes: +n.antes }) }) });
  // si la regla cambia, se cuenta desde hoy
  const regla = p => JSON.stringify([p.tipo, p.cada, p.fecha, p.dias, p.dia, p.antes, p.habil]);
  const final = n => { const p = limpia(n), v = P[n.id]; if (v && regla(limpia({ ...base(), ...v })) !== regla(p)) p.desde = today(); return p; };
  const base = () => ({ txt: "", tipo: "fin", fecha: addDays(today(), 1), dias: [1], dia: 1, antes: 7, cada: 1, habil: true, entrenadores: [], algunos: false, yo: false, dura: 7, desde: today(), pausa: false, autor: yo(), creado: new Date().toISOString() });
  function proxHtml(n) {
    if (n.tipo === "semana" && !n.dias.length || n.tipo === "dia" && !n.fecha) return "Elige qué día.";
    if (n.tipo === "dia" && n.fecha < today()) return "Ese día ya ha pasado.";
    const p = final(n), v = P[n.id], hoy = serie(p, today(), today()).length, L = [...(hoy ? ["hoy"] : []), ...proximos(p, 3).map(dTx)].slice(0, 3);
    return `Les saltará <b>${esc(y(L))}</b>${p.tipo === "dia" ? "" : " y así sucesivamente"}.${v && v.pausa ? " Ahora está en pausa." : ""}`;
  }
  function hoja() {
    const n = S.pg; if (!n) return; const E = DMcom.equipo().filter(e => !same(e, n.autor));
    const sem = n.tipo === "semana", cada = n.tipo === "dia" ? "" : `<div class="pg-l"><label for="pg-cada">Se repite</label>${sel("pg-cada", n.cada, sem ? [[1, "cada semana"], [2, "cada 2 semanas"], [3, "cada 3 semanas"], [4, "cada 4 semanas"]] : [[1, "cada mes"], [2, "cada 2 meses"], [3, "cada 3 meses"], [6, "cada 6 meses"], [12, "cada año"]], "Cada cuánto se repite")}</div>`;
    const det = n.tipo === "dia" ? `<div class="pg-l"><label for="pg-fecha">El día</label><input type="date" id="pg-fecha" min="${today()}" value="${esc(n.fecha)}"></div>`
      : sem ? `<div class="pg-l" role="group" aria-label="Qué días">${DS.map((d, i) => `<button type="button" data-act="pg-d" data-v="${i + 1}" aria-pressed="${n.dias.includes(i + 1)}" aria-label="${d}">${d.slice(0, 3)}</button>`).join("")}</div>`
      : n.tipo === "mes" ? `<div class="pg-l"><label for="pg-dia">El día</label>${sel("pg-dia", n.dia, Array.from({ length: 31 }, (_, i) => [i + 1, i + 1]), "Día del mes")}${n.dia > 28 ? "<span>(o el último, si el mes es más corto)</span>" : ""}</div>`
      : `<div class="pg-l"><label for="pg-antes">Sale</label>${sel("pg-antes", n.antes, [[0, "el último día del mes"], ...[1, 2, 3, 5, 7, 10, 14].map(x => [x, x === 7 ? "una semana antes" : x === 14 ? "dos semanas antes" : `${pl(x, "día", "días")} antes`])], "Cuántos días antes de fin de mes")}</div>`;
    const html = `<div class="cm-hoja pg-hoja"><h2>${P[n.id] ? "Cambiar mensaje" : "Programar un mensaje"}</h2>
      <textarea id="cm-txt" rows="4" maxlength="400" aria-label="Texto del mensaje" placeholder="Ej.: revisa en TIMP los créditos de tus clientes">${esc(n.txt)}</textarea>
      <div class="cm-sub">¿Cuándo?</div><div class="cm-ops" role="group" aria-label="Cuándo">${TIPOS.map(([v, a, b]) => `<button type="button" class="cm-op" data-act="pg-t" data-v="${v}" aria-pressed="${n.tipo === v}"><b>${a}</b><small>${b}</small></button>`).join("")}</div>
      ${det}${cada}${n.tipo === "mes" || n.tipo === "fin" ? `<label class="pg-k"><input type="checkbox" id="pg-habil"${n.habil ? " checked" : ""}>Si cae en fin de semana, el viernes antes</label>` : ""}
      <p class="pg-prox" role="status">${proxHtml(n)}</p>
      <div class="cm-sub">¿A quién?</div><div class="cm-ops" role="group" aria-label="A quién"><button type="button" class="cm-op" data-act="pg-q" data-v="" aria-pressed="${!n.algunos}"><b>Todo el equipo</b><small>También quien entre más adelante</small></button><button type="button" class="cm-op" data-act="pg-q" data-v="1" aria-pressed="${n.algunos}"><b>Algunas personas</b><small>Las que elijas</small></button></div>
      ${n.algunos ? `<div class="pg-l" role="group" aria-label="Personas">${E.map(e => `<button type="button" data-act="pg-e" data-v="${esc(e)}" aria-pressed="${n.entrenadores.some(z => same(z, e))}">${esc(e)}</button>`).join("")}</div>` : ""}
      <label class="pg-k"><input type="checkbox" id="pg-yo"${n.yo ? " checked" : ""}>${same(n.autor, yo()) ? "Que me salte también a mí" : `Que le salte también a ${esc(n.autor)}`}</label>
      <div class="cm-sub">Si no lo leen</div><div class="cm-ops" role="group" aria-label="Cuánto se ve"><button type="button" class="cm-op" data-act="pg-du" data-v="7" aria-pressed="${+n.dura !== 0}"><b>Desaparece a la semana</b><small>Para avisos con fecha</small></button><button type="button" class="cm-op" data-act="pg-du" data-v="0" aria-pressed="${+n.dura === 0}"><b>Sigue hasta que lo lean</b><small>${n.tipo === "dia" ? "Sin límite" : "O hasta el siguiente"}</small></button></div>
      <p class="cm-aviso">Salta al abrir la app y queda en Hoy. No es una notificación del móvil: quien no abra la app no lo ve.</p>
      <div class="cm-pie"><button type="button" class="btn" data-act="pg-volver">Cancelar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="pg-ok">${P[n.id] ? "Guardar cambios" : "Programar"}</button></div></div>`;
    const ab = document.querySelector("#modal .pg-hoja"), caja = ab && ab.closest(".modal"), top = caja ? caja.scrollTop : 0, a = document.activeElement, f = ab && ab.contains(a) ? (a.id ? "#" + a.id : a.dataset.act ? `[data-act="${a.dataset.act}"][data-v="${a.dataset.v || ""}"]` : "") : "";
    if (ab) { ab.outerHTML = html; caja.scrollTop = top; const e = f && document.querySelector("#modal " + f); if (e) e.focus({ preventScroll: true }); } else { modal(html); if (!matchMedia("(pointer:coarse)").matches) document.getElementById("cm-txt").focus(); else if (document.activeElement) document.activeElement.blur(); }
  }
  const lee = () => { const n = S.pg, v = (id, k, f = x => x.value) => { const e = document.getElementById(id); if (e) n[k] = f(e); }; if (!n) return; v("cm-txt", "txt"); v("pg-fecha", "fecha"); v("pg-dia", "dia", e => +e.value); v("pg-antes", "antes", e => +e.value); v("pg-cada", "cada", e => +e.value); v("pg-habil", "habil", e => e.checked); v("pg-yo", "yo", e => e.checked); };
  document.addEventListener("change", e => { if (S.pg && e.target.closest && e.target.closest(".pg-hoja") && e.target.id !== "cm-txt") { lee(); hoja(); } });
  const pon = f => el => { if (!S.pg) return; lee(); f(S.pg, el.dataset.v); hoja(); };
  A["pg-ed"] = el => {
    if (!adm()) return; const p = P[el.dataset.id];
    S.pg = p ? { ...base(), ...dmClone(p), algunos: !!(p.entrenadores || []).length } : { ...base(), id: "pg_" + rid(), ...(el.dataset.t === "timp" ? TIMP : {}) }; closeModal(); const m = document.getElementById("modal"); m.innerHTML = ""; hoja();
  };
  A["pg-t"] = pon((n, v) => { n.tipo = v; n.cada = 1; });
  A["pg-d"] = pon((n, v) => { const i = n.dias.indexOf(+v); if (i < 0) n.dias.push(+v); else n.dias.splice(i, 1); });
  A["pg-q"] = pon((n, v) => { n.algunos = !!v; });
  A["pg-e"] = pon((n, v) => { const i = n.entrenadores.findIndex(z => same(z, v)); if (i < 0) n.entrenadores.push(v); else n.entrenadores.splice(i, 1); });
  A["pg-du"] = pon((n, v) => { n.dura = +v; });
  A["pg-volver"] = () => { S.pg = null; document.getElementById("modal").innerHTML = ""; lista(); };
  A["pg-ok"] = async el => {
    lee(); const n = S.pg; if (!n || !adm()) return; const m = mal(n);
    if (m === "txt") return falla("#cm-txt", "Escribe el mensaje"); if (m === "fecha") return falla("#pg-fecha", "Elige un día de hoy en adelante"); if (m === "dias") return toast("Elige al menos un día"); if (m === "ents") return toast("Elige al menos una persona");
    const p = final(n), libre = ocupa(el, "Guardando…"); if (!(await guarda(p))) return libre();
    S.pg = null; document.getElementById("modal").innerHTML = ""; lista(); render(); const f = serie(p, today(), today())[0] || proximos(p)[0]; toast(p.pausa ? "Guardado. Sigue en pausa" : `Programado. ${f === today() ? "Sale hoy" : `Sale el ${dTx(f)}`}`);
  };
  // resumen para Centro y para «Notas y comunicados»
  const resumen = () => { const L = Object.values(P).filter(p => !p.pausa).map(p => proximos(p)[0]).filter(Boolean).sort(); return !listo ? "" : L.length ? `${pl(L.length, "activo", "activos")} · el próximo, ${dTx(L[0])}` : "Avisos al equipo que salen solos"; };
  window.DMprog = { P, serie, proximos, anterior, deHoy, reglaTx, resumen };
})();
