/* DE MOVEMENT book · Alta de cliente nuevo y de sustitución más claras
   - «Nuevo cliente»: pasos numerados (nombre · qué necesita · en qué fase empieza · nacimiento opcional), tarjetas que explican
     READ, AFS y PT canjeo, «Qué pasa después» y botón «Crear y completar ficha» (abre el asistente) o «Solo crear».
   - «Cliente de sustitución»: pasos (a quién cubres y de quién es · cuándo, con atajos de semana · cómo es · informe del titular).
   - Página «Sustituciones»: dos caminos, «Me voy de vacaciones» (pasos 1-2-3 que se marcan solos) y «Cubro a un compañero»
     (sus clientes de sustitución y el botón para crear uno).
   Por dentro usa las mismas funciones de antes (create-client / sust-create): solo cambia cómo se pregunta.
   Quitar este archivo de index.html deja las ventanas como estaban. */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  const st = document.createElement("style");
  st.textContent = `
  .al h2{margin:0 0 4px}
  .al .al-sub{margin:0 0 14px;font-size:15px;color:var(--muted);line-height:1.4}
  .al .al-st{margin:0 0 16px}
  .al .al-h{display:flex;align-items:center;gap:10px;margin:0 0 8px;font-size:17px;font-weight:800}
  .al .al-h small{font-weight:600;font-size:13px;color:var(--muted)}
  .al .al-n{flex:none;width:26px;height:26px;border-radius:50%;display:inline-grid;place-items:center;background:var(--accent);color:#fff;font-size:13px;font-weight:800}
  .al input[type=text],.al input[type=date],.al textarea{width:100%;font-size:17px}
  .al .al-big{font-size:20px!important;padding:12px 14px!important}
  .al .al-ops{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}
  .al .al-op{display:flex;gap:10px;align-items:flex-start;text-align:left;padding:12px;border:1.5px solid var(--line);border-radius:14px;background:var(--surface);font:inherit;color:var(--ink);cursor:pointer;min-height:64px}
  .al .al-op .e{font-size:22px;line-height:1}
  .al .al-op b{display:block;font-size:15px}
  .al .al-op small{display:block;font-size:13px;color:var(--muted);line-height:1.35;margin-top:2px}
  .al .al-op[aria-checked="true"]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 8%,var(--surface));box-shadow:0 0 0 1px var(--accent)}
  .al .al-chips{display:flex;flex-wrap:wrap;gap:6px}
  .al .al-chip{border:1.5px solid var(--line);border-radius:999px;background:var(--surface);padding:7px 13px;font:inherit;font-size:15px;font-weight:700;color:var(--ink);cursor:pointer;min-height:40px}
  .al .al-chip[aria-pressed="true"]{border-color:var(--accent);background:var(--accent);color:#fff}
  .al .al-hint{margin:6px 0 0;font-size:13px;color:var(--muted)}
  .al .al-step{display:inline-flex;align-items:center;border:1.5px solid var(--line);border-radius:12px;overflow:hidden}
  .al .al-step button{border:0;background:var(--surface-2);width:44px;height:44px;font-size:20px;font-weight:800;color:var(--ink);cursor:pointer}
  .al .al-step b{min-width:48px;text-align:center;font-size:17px}
  .al .al-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .al .al-2 label{display:grid;gap:4px;font-size:13px;font-weight:700;color:var(--muted)}
  .al .al-next{margin:4px 0 14px;padding:12px 14px;border-radius:14px;background:color-mix(in srgb,var(--ok) 8%,var(--surface));border:1px solid color-mix(in srgb,var(--ok) 30%,var(--line))}
  .al .al-next b{display:block;font-size:15px;margin-bottom:4px}
  .al .al-next p{margin:0;font-size:13px;line-height:1.45;color:color-mix(in srgb,var(--ink) 80%,var(--surface))}
  .al .al-bt{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .al .al-bt .spacer{flex:1}
  .al .al-err{outline:2px solid var(--bad);outline-offset:2px}
  @media (max-width:480px){ .al .al-2{grid-template-columns:1fr} .al .al-bt .btn{flex:1} .al .al-bt .spacer{display:none} }
  /* Página Sustituciones */
  .rvw-ops{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin:0 0 14px}
  .rvw-op{display:flex;gap:12px;align-items:flex-start;text-align:left;padding:14px;border:1.5px solid var(--line);border-radius:16px;background:var(--surface);font:inherit;color:var(--ink);cursor:pointer}
  .rvw-op .e{font-size:26px;line-height:1}
  .rvw-op b{display:block;font-size:17px}
  .rvw-op small{display:block;font-size:13px;color:var(--muted);margin-top:3px;line-height:1.35}
  .rvw-op[aria-pressed="true"]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 7%,var(--surface));box-shadow:0 0 0 1px var(--accent)}
  .rvw-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin:0 0 14px;padding:0;list-style:none}
  .rvw-steps li{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:12px;background:var(--surface-2);font-size:13px;line-height:1.4;color:var(--muted)}
  .rvw-steps li b{display:block;font-size:15px;color:var(--ink)}
  .rvw-steps .n{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--surface);border:1.5px solid var(--line);font-weight:800;color:var(--ink);font-size:13px}
  .rvw-steps li.ok{background:color-mix(in srgb,var(--ok) 9%,var(--surface))}
  .rvw-steps li.ok .n{background:var(--ok);border-color:var(--ok);color:#fff}
  .rvw-steps li.ya{box-shadow:inset 0 0 0 1.5px var(--accent);background:color-mix(in srgb,var(--accent) 6%,var(--surface))}
  .rvw-list{display:grid;gap:8px;margin:0 0 12px}
  .rvw-row{display:flex;gap:10px;align-items:center;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:var(--surface);font:inherit;color:var(--ink);text-align:left;cursor:pointer;width:100%}
  .rvw-row b{font-size:15px}
  .rvw-row small{display:block;font-size:13px;color:var(--muted)}
  .rvw-row .go{margin-left:auto;font-size:13px;font-weight:700;color:var(--accent);white-space:nowrap}
  .rvw-vac{margin:0 0 12px;font-size:15px;color:var(--muted)}`;
  document.head.appendChild(st);

  const tog = (sel, el, attr) => { el.parentElement.querySelectorAll(sel).forEach(b => b.setAttribute(attr, String(b === el))); };

  /* ---------- 1 · Nuevo cliente ---------- */
  const TIPOS = [
    ["READ", "🩹", "READ · Readaptación", "Viene por una lesión, dolor o una patología."],
    ["AFS", "💪", "AFS · Entrenamiento", "Rendimiento, salud o estética, sin patología."],
    ["canjeo", "🎟️", "PT canjeo", "Unas sesiones sueltas de PT (circunstancial)."]
  ];
  const crearBase = A["create-client"];
  A["new-client"] = () => {
    S.al = { tipo: "READ", fase: (FASES[0] || {}).id || "F1", cj: 4 };
    modal(`<div class="al">
      <h2>Nuevo cliente</h2>
      <p class="al-sub">Solo lo básico. Lo demás te lo pregunta el asistente «Completar ficha» con preguntas cortas.</p>
      <div class="al-st"><div class="al-h"><span class="al-n">1</span>¿Cómo se llama?</div>
        <input type="text" id="nc-nombre" class="al-big" placeholder="Nombre y apellido" autocomplete="off"></div>
      <div class="al-st"><div class="al-h"><span class="al-n">2</span>¿Qué necesita?</div>
        <div class="al-ops" role="radiogroup" aria-label="Tipo de cliente">${TIPOS.map(([v, e, t, d]) => `<button type="button" class="al-op" role="radio" data-act="al-tipo" data-v="${v}" aria-checked="${v === "READ"}"><span class="e" aria-hidden="true">${e}</span><span><b>${t}</b><small>${d}</small></span></button>`).join("")}</div>
        <div id="al-cj" hidden style="margin-top:10px"><div class="al-h" style="font-size:15px">¿Cuántas sesiones va a canjear?</div><div class="al-step"><button type="button" data-act="al-cj" data-v="-1" aria-label="Una menos">−</button><b id="al-cjn">4</b><button type="button" data-act="al-cj" data-v="1" aria-label="Una más">＋</button></div></div></div>
      <div class="al-st" id="al-fase"><div class="al-h"><span class="al-n">3</span>¿En qué fase empieza?</div>
        <div class="al-chips" role="group" aria-label="Fase">${FASES.map((f, i) => `<button type="button" class="al-chip" data-act="al-fase" data-v="${esc(f.id)}" aria-pressed="${i === 0}">${esc(f.largo)}</button>`).join("")}</div>
        <p class="al-hint">Casi siempre empieza en Fase 1 · Valoración.</p></div>
      <div class="al-st"><div class="al-h"><span class="al-n" id="al-nn">4</span>Fecha de nacimiento <small>(opcional)</small></div>
        <input type="date" id="nc-nac" style="max-width:220px"></div>
      <div class="al-next"><b>Qué pasa después</b><p>Se crea su ficha a tu nombre (${esc(window.dmYo ? dmYo() : "")}) y se abre el asistente para completarla: motivo, zonas, objetivos… Puedes dejarlo a medias y seguir cuando quieras.</p></div>
      <div hidden><select id="nc-perfil"><option>READ</option><option>AFS</option></select><select id="nc-fase">${FASES.map(f => `<option value="${esc(f.id)}">${esc(f.id)}</option>`).join("")}</select><input type="checkbox" id="nc-canjeo"><input type="number" id="nc-cj" value="4"></div>
      <div class="al-bt"><button class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button class="btn" data-act="al-crear" data-v="0">Solo crear</button><button class="btn primary" data-act="al-crear" data-v="1">Crear y completar ficha</button></div>
    </div>`);
    const i = $("#nc-nombre"); if (i && !matchMedia("(pointer:coarse)").matches) setTimeout(() => i.focus(), 30);
  };
  A["al-tipo"] = el => { S.al.tipo = el.dataset.v; tog(".al-op", el, "aria-checked"); const cj = S.al.tipo === "canjeo"; $("#al-cj").hidden = !cj; $("#al-fase").hidden = cj; $("#al-nn").textContent = cj ? "3" : "4"; };
  A["al-fase"] = el => { S.al.fase = el.dataset.v; tog(".al-chip", el, "aria-pressed"); };
  A["al-cj"] = el => { S.al.cj = Math.max(1, Math.min(20, S.al.cj + (+el.dataset.v))); $("#al-cjn").textContent = S.al.cj; };
  A["al-crear"] = async el => {
    const nom = $("#nc-nombre"); if (!nom || !nom.value.trim()) { if (nom) { nom.classList.add("al-err"); nom.focus(); } toast("Escribe su nombre"); return; }
    const cj = S.al.tipo === "canjeo";
    $("#nc-perfil").value = cj ? "AFS" : S.al.tipo; $("#nc-fase").value = cj ? (FASES[0] || {}).id : S.al.fase;
    $("#nc-canjeo").checked = cj; $("#nc-cj").value = S.al.cj;
    const completar = el.dataset.v === "1" && !cj;
    await crearBase();
    if (completar && typeof wzOpen === "function") setTimeout(() => { try { wzOpen(false); } catch (e) {} }, 150);
  };
  document.addEventListener("input", ev => { if (ev.target && ev.target.id === "nc-nombre") ev.target.classList.remove("al-err"); });
  // Intro en el nombre: crear con lo elegido (antes de que la app use su atajo antiguo)
  window.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target && ev.target.id === "nc-nombre" && S.al && $(".al")) { ev.preventDefault(); ev.stopImmediatePropagation(); A["al-crear"]({ dataset: { v: "1" } }); } }, true);

  /* ---------- 2 · Cliente de sustitución ---------- */
  const crearSust = A["sust-create"];
  const lunes = off => { const m = weekRange(0)[0]; return addDays(m, off * 7); };
  function equipo() { const s = new Set(ENTRENADORES || []); try { Object.values(DM.team || {}).forEach(p => { if (p && p.nombre && (p.rol === "admin" || p.rol === "entrenador")) s.add(p.nombre); }); } catch (e) {} const yo = window.dmYo ? dmYo() : ""; return [...s].filter(x => x && x !== yo); }
  A["sust-new"] = () => {
    const def = today() > addDays(lunes(0), 4) ? lunes(1) : lunes(0);
    S.alS = { tit: "", n: 2, perfil: "AFS", fase: "F3" };
    modal(`<div class="al">
      <h2>Cliente de sustitución</h2>
      <p class="al-sub">Para un cliente de un compañero que cubres unos días. Funciona como cualquier otro: diseñas y registras sus sesiones.</p>
      ${(typeof MCP !== "undefined" && MCP) ? `<div class="nimpbar" style="margin-bottom:12px"><button class="btn primary" data-act="sust-notion">Importar desde Notion (Vacaciones EQUIPO)</button><span class="small muted">o créala a mano:</span></div>` : ""}
      <div class="al-st"><div class="al-h"><span class="al-n">1</span>¿A quién cubres?</div>
        <input type="text" id="su-nombre" class="al-big" placeholder="Nombre del cliente" autocomplete="off">
        <div class="al-h" style="font-size:15px;margin-top:10px">¿De quién es?</div>
        <div class="al-chips" role="group" aria-label="Entrenador titular">${equipo().map(e => `<button type="button" class="al-chip" data-act="als-tit" data-v="${esc(e)}" aria-pressed="false">${esc(e)}</button>`).join("")}<button type="button" class="al-chip" data-act="als-tit" data-v="Otro" aria-pressed="false">Otro</button></div></div>
      <div class="al-st"><div class="al-h"><span class="al-n">2</span>¿Cuándo?</div>
        <div class="al-chips" style="margin-bottom:8px">${[[def, 4, `Semana del ${fmt(def)}`], [addDays(def, 7), 4, `Semana del ${fmt(addDays(def, 7))}`], [def, 11, `Dos semanas desde el ${fmt(def)}`]].map(([d0, d, l]) => `<button type="button" class="al-chip" data-act="als-sem" data-d="${esc(d0)}" data-h="${esc(addDays(d0, d))}">${esc(l)}</button>`).join("")}</div>
        <div class="al-2"><label>Desde<input type="date" id="su-desde" value="${esc(def)}"></label><label>Hasta<input type="date" id="su-hasta" value="${esc(addDays(def, 4))}"></label></div>
        <div class="al-h" style="font-size:15px;margin-top:10px">¿Cuántas sesiones?</div>
        <div class="al-step"><button type="button" data-act="als-n" data-v="-1" aria-label="Una menos">−</button><b id="als-nn">2</b><button type="button" data-act="als-n" data-v="1" aria-label="Una más">＋</button></div></div>
      <div class="al-st"><div class="al-h"><span class="al-n">3</span>¿Cómo es?</div>
        <div class="al-ops" role="radiogroup" aria-label="Perfil">${TIPOS.slice(0, 2).map(([v, e, t, d]) => `<button type="button" class="al-op" role="radio" data-act="als-perfil" data-v="${v}" aria-checked="${v === "AFS"}"><span class="e" aria-hidden="true">${e}</span><span><b>${t}</b><small>${d}</small></span></button>`).join("")}</div>
        <div class="al-chips" role="group" aria-label="Fase" style="margin-top:8px">${FASES.map(f => `<button type="button" class="al-chip" data-act="als-fase" data-v="${esc(f.id)}" aria-pressed="${f.id === "F3"}">${esc(f.largo)}</button>`).join("")}</div></div>
      <div class="al-st"><div class="al-h"><span class="al-n">4</span>Informe del titular <small>(muy recomendable)</small></div>
        <textarea id="su-inf" rows="5" placeholder="Pega aquí lo que te ha pasado: qué está trabajando, cargas, precauciones, cómo hablarle…"></textarea></div>
      <div class="al-next"><b>Qué pasa después</b><p>Se crea su ficha de sustitución a tu nombre y la verás en Hoy y en Clientes esos días. Al terminar, mándale al titular el «Registro de vuelta» desde su ficha.</p></div>
      <div hidden><input id="su-tit"><input id="su-n" value="2"><input id="su-perfil" value="AFS"><input id="su-fase" value="F3"></div>
      <div class="al-bt"><button class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button class="btn primary" data-act="als-crear">Crear sustitución</button></div>
    </div>`);
  };
  A["als-tit"] = el => { S.alS.tit = el.dataset.v; tog(".al-chip", el, "aria-pressed"); };
  A["als-sem"] = el => { $("#su-desde").value = el.dataset.d; $("#su-hasta").value = el.dataset.h; el.parentElement.querySelectorAll(".al-chip").forEach(b => b.setAttribute("aria-pressed", String(b === el))); };
  A["als-n"] = el => { S.alS.n = Math.max(1, Math.min(12, S.alS.n + (+el.dataset.v))); $("#als-nn").textContent = S.alS.n; };
  A["als-perfil"] = el => { S.alS.perfil = el.dataset.v; tog(".al-op", el, "aria-checked"); };
  A["als-fase"] = el => { S.alS.fase = el.dataset.v; tog(".al-chip", el, "aria-pressed"); };
  A["als-crear"] = () => {
    const nom = $("#su-nombre"); if (!nom.value.trim()) { nom.classList.add("al-err"); nom.focus(); toast("Escribe el nombre del cliente"); return; }
    if (!S.alS.tit) { toast("Elige de quién es el cliente"); return; }
    $("#su-tit").value = S.alS.tit; $("#su-n").value = S.alS.n; $("#su-perfil").value = S.alS.perfil; $("#su-fase").value = S.alS.fase;
    return crearSust();
  };
  document.addEventListener("input", ev => { if (ev.target && ev.target.id === "su-nombre") ev.target.classList.remove("al-err"); });

  /* ---------- 3 · Página Sustituciones: dos caminos claros ---------- */
  if (typeof viewRelevos === "function") {
    S.rvw = S.rvw || "vac";
    viewRelevos = function () {
      const yo = window.dmYo ? dmYo() : ""; const nrm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
      const mios = Object.values(S.clients).filter(c => c.tipo === "sustitucion" && c.activo !== false && nrm(c.entrenador) === nrm(yo)).sort((a, b) => String((a.sustitucion || {}).desde || "").localeCompare(String((b.sustitucion || {}).desde || "")));
      const ahora = mios.filter(c => ((c.sustitucion || {}).hasta || (c.sustitucion || {}).desde || "9999") >= today()), antes = mios.filter(c => !ahora.includes(c)).reverse();
      const op = (v, e, t, d) => `<button type="button" class="rvw-op" data-act="rvw" data-v="${v}" aria-pressed="${S.rvw === v}"><span class="e" aria-hidden="true">${e}</span><span><b>${t}</b><small>${d}</small></span></button>`;
      let cuerpo = "";
      if (S.rvw === "vac") {
        let v = {}; try { v = (window.dmVac ? dmVac(yo) : rvVac()) || {}; } catch (e) {}
        let L = []; try { L = rvList().filter(c => nrm((c.relevo || {}).titular || c.entrenador) === nrm(yo)); } catch (e) {}
        const s1 = !!(v.desde && v.hasta), s2 = L.length > 0, s3 = s2 && L.every(c => ((c.relevo || {}).sustituto || (c.relevo || {}).pendiente) && ((c.relevo || {}).snapshot || (c.relevo || {}).objetivo));
        const ya = !s1 ? 1 : !s2 ? 2 : !s3 ? 3 : 0;
        const li = (n, ok, t, d) => ya === n ? `<li class="ya"><span class="n">${n}</span><span><b>${t}</b>${d}<br>Paso ${n} de 3</span></li>` : ""; // solo el paso que toca
        cuerpo = `<ol class="rvw-steps">
          ${li(1, s1, "Pon tus fechas", "Del primer al último día que no estás.")}
          ${li(2, s2, "Elige quién necesita sustituto", "«＋ Añadir cliente» y marca a tus clientes.")}
          ${li(3, s3, "Rellena su ficha y envíala", "Toca cada cliente: sustituto (o «Lo elige el equipo»), qué está trabajando y qué no hacer.")}${ya ? "" : `<li class="ok"><span class="n">✓</span><span><b>Todo preparado</b>Fechas, clientes y fichas.</span></li>`}
        </ol>${relevoHtml()}`;
      } else {
        const fila = c => { const s = c.sustitucion || {}; return `<button type="button" class="rvw-row" data-act="open-client" data-id="${esc(c.id)}"><span><b>${esc(c.nombre)}</b><small>De ${esc(s.titular || "—")} · ${s.desde ? esc(fmt(s.desde)) : ""}${s.hasta && s.hasta !== s.desde ? " → " + esc(fmt(s.hasta)) : ""} · ${s.sesiones || 1} sesión${(s.sesiones || 1) > 1 ? "es" : ""}</small></span><span class="go">Abrir ficha →</span></button>`; };
        cuerpo = `${ahora.length ? `<div class="rvw-list">${ahora.map(fila).join("")}</div>` : `<p class="rvw-vac">Ahora no cubres a nadie.</p>`}
          ${antes.length ? `<details style="margin:0 0 12px"><summary class="small muted" style="cursor:pointer">${antes.length} sustitución${antes.length > 1 ? "es" : ""} anterior${antes.length > 1 ? "es" : ""}</summary><div class="rvw-list" style="margin-top:8px">${antes.map(fila).join("")}</div></details>` : ""}
          <button type="button" class="btn primary" data-act="sust-new">＋ Cliente de sustitución</button>`;
      }
      return `<div class="viewhead rvview"><div><h1>🏖 Sustituciones</h1><p class="muted small">Elige qué quieres hacer.</p></div></div>
        <div class="rvw-ops" role="group" aria-label="Qué quieres hacer">${op("vac", "🏖", "Me voy de vacaciones", "Mis clientes necesitan sustituto: ficha para el sustituto y registro de vuelta.")}${op("cub", "🤝", "Cubro a un compañero", `Clientes de otro entrenador que atiendo unos días${ahora.length ? ` · ahora ${ahora.length}` : ""}.`)}</div>
        ${cuerpo}`;
    };
    A["rvw"] = el => { S.rvw = el.dataset.v; render(); };
    if (!A["open-client"]) A["open-client"] = el => go("cliente", { id: el.dataset.id });
  }
})();
