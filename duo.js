/* duo.js — entrenamientos DUO (dos clientes en la misma sesión).
   Un DUO son dos sesiones enlazadas (A y B), una en la ficha de cada cliente: A lleva la estructura común
   y B la sigue (index.html, patch60). Aquí:
   - arreglos: crear el DUO sin perder el enlace, no tocar la sesión del otro si ya está cerrada,
     cerrar también la del compañero, WhatsApp con los dos;
   - Diseñar: bajo cada ejercicio, una fila con lo de cada cliente (carga, variante y nota propias:
     campos `carga`, `varYo`, `cueYo` del ejercicio, que no se copian al otro);
   - Registrar: selector fijo A/B con el avance de cada uno, variante y nota de cada uno en su ejercicio.
   Se carga tras visual-ficha.js y antes de alta.js / arrastre.js. Quitarlo de index.html lo revierte. */
(function () {
  if (typeof duoOf !== "function") return;
  const qs = (s, r) => (r || document).querySelector(s);
  const nmC = cid => duoShort(duoName(cid));
  const cap = t => { t = String(t || "").toLowerCase(); return t.replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()); };
  const quien = cid => cap(nmC(cid));

  /* ---------- estilos ---------- */
  const css = `
  .duop{min-height:44px;padding:6px 14px;font-size:15px}
  .duobar .btn.sm{min-height:44px}
  .duobar label.small.row{min-height:44px}
  .duobar input[type=checkbox]{width:22px;height:22px}
  .duo-sw{position:sticky;top:calc(var(--hdr-h,64px) + 4px);z-index:30;display:grid;grid-template-columns:auto 1fr 1fr;gap:8px;align-items:stretch;margin:0 0 12px;padding:6px;border-radius:16px;background:var(--surface);border:1px solid var(--line);box-shadow:0 6px 18px -12px rgba(0,0,0,.35)}
  .duo-sw .duotag{align-self:center}
  .duo-sw button{font:inherit;display:flex;align-items:center;gap:8px;min-height:48px;padding:6px 10px;border-radius:12px;border:1.5px solid var(--dc);background:var(--surface);color:var(--ink);cursor:pointer;text-align:left;min-width:0}
  .duo-sw button b.l{display:inline-grid;place-items:center;flex:none;width:26px;height:26px;border-radius:50%;background:var(--dc);color:#fff;font-size:13px}
  .duo-sw button .t{display:flex;flex-direction:column;min-width:0;line-height:1.15}
  .duo-sw button .t span{font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .duo-sw button .t small{font-size:13px;opacity:.8}
  .duo-sw button.cur{background:var(--dc);color:#fff}
  .duo-sw button.cur b.l{background:#fff;color:var(--dc)}
  .duo-sw button.off{opacity:.55;border-style:dashed}
  @media (min-width:900px){ .duo-sw{grid-template-columns:auto minmax(0,260px) minmax(0,260px);justify-content:start} }
  @media (max-width:360px){ .duo-sw{grid-template-columns:1fr 1fr} .duo-sw .duotag{display:none} }
  body.duo-reg .regtop .duochips,body.duo-reg .duobar > .duop,body.duo-reg .duobar > .duotag{display:none}
  body.duo-reg .duobar{padding:4px 10px}
  .regtop > .duo-sw{position:static;margin:0 0 8px;box-shadow:none}
  .duo-it{display:grid;grid-template-columns:1fr 1fr;gap:6px;align-items:center;flex-basis:100%;width:100%;grid-column:1/-1;margin:0 0 8px;padding-left:34px;box-sizing:border-box}
  body.vis-dis #blocks .items .item.vd-c > .duo-it{display:grid!important}
  @media (max-width:600px){ .duo-it{padding-left:0} }
  @media (min-width:900px){ .duo-it{grid-template-columns:repeat(2,minmax(0,300px))} }
  .item.vd-c{flex-wrap:wrap}
  .duo-pc{font:inherit;font-size:13px;display:flex;align-items:center;gap:6px;min-height:44px;width:100%;min-width:0;padding:4px 12px 4px 4px;border-radius:99px;border:1.5px solid var(--dc);background:color-mix(in srgb,var(--dc) 8%,var(--surface));color:var(--ink);cursor:pointer;text-align:left}
  .duo-pc b.l{display:inline-grid;place-items:center;flex:none;width:24px;height:24px;border-radius:50%;background:var(--dc);color:#fff;font-size:13px}
  .duo-pc .x{overflow:hidden;text-overflow:ellipsis;min-width:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.25}
  .duo-pc .x i{font-style:normal;opacity:.75}
  .duo-pc.off{opacity:.55;border-style:dashed}
  .duo-tag{grid-column:1/-1;justify-self:start;font-size:13px;padding:2px 8px;border-radius:6px}
  .duo-tag.dif{color:#B4570F;background:color-mix(in srgb,#E0712C 14%,transparent);font-weight:600}
  .duo-yo{grid-column:1/-1;margin:6px 0 0;padding:8px 10px;border-radius:10px;font-size:13px;line-height:1.35;border-left:3px solid var(--dc);background:color-mix(in srgb,var(--dc) 9%,transparent)}
  .duo-yo strong{font-weight:700;display:inline}
  body.vis-reg .rbitems:not(.vr-items) .reg-item .rbody:has(> .duo-yo){flex-wrap:wrap!important}
  body.vis-reg .rbitems:not(.vr-items) .reg-item .rbody > .duo-yo.duo-yo.duo-yo.duo-yo{display:block!important;flex-basis:100%;margin-top:4px;padding:4px 8px}
  .duo-sheet .duo-h{display:flex;align-items:center;gap:10px;margin:0 0 4px}
  .duo-sheet .duo-h b.l{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--dc);color:#fff}
  .duo-sheet .f input,.duo-sheet .f textarea{font-size:16px;min-height:44px}
  .duo-sheet .duo-ult{margin:6px 0 10px;padding:8px 10px;border-radius:10px;background:var(--surface-2,rgba(127,127,127,.08));font-size:15px}
  .duo-fh{display:flex;align-items:center;gap:8px;margin:-4px 0 10px;padding:8px 10px;border-radius:12px;border:1.5px solid var(--dc);background:color-mix(in srgb,var(--dc) 9%,transparent);font-size:15px}
  .duo-fh b.l{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--dc);color:#fff;font-size:13px}
  .duo-pend .btn{width:100%;justify-content:center;min-height:48px;margin-top:8px}
  .duo-pend .warn{margin:8px 0 0;padding:8px 10px;border-radius:10px;background:color-mix(in srgb,#E0712C 12%,transparent);font-size:15px}
  .duo-wa textarea{width:100%;min-height:260px;font-size:15px}
  /* Registrar: tarjeta «Ahora» con dos caras (A y B) */
  body.duo-reg.vis-reg .duobar{display:none}
  body.duo-reg #vr-now.duo-on{border-color:var(--dc)!important;border-width:2px;box-shadow:0 0 0 3px color-mix(in srgb,var(--dc) 14%,transparent)}
  .duo-caras{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 6px}
  .duo-cara{font:inherit;display:flex;align-items:center;gap:8px;min-height:56px;min-width:0;padding:6px 10px;border-radius:12px;border:1.5px solid var(--dc);background:var(--surface);color:var(--ink);text-align:left}
  .duo-cara b.l{display:inline-grid;place-items:center;flex:none;width:28px;height:28px;border-radius:50%;background:var(--dc);color:#fff;font-size:15px}
  .duo-cara .t{display:flex;flex-direction:column;min-width:0;line-height:1.2;flex:1}
  .duo-cara .t span{font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .duo-cara .t small{font-size:13px;opacity:.85;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .duo-cara.cur{background:var(--dc);color:#fff}
  .duo-cara.cur b.l{background:#fff;color:var(--dc)}
  button.duo-cara{cursor:pointer;border-style:dashed;background:color-mix(in srgb,var(--dc) 7%,var(--surface))}
  button.duo-cara:hover{border-style:solid}
  button.duo-cara .gira{flex:none;display:inline-grid;place-items:center;width:28px;height:28px;color:var(--dc)}
  button.duo-cara .gira svg{width:22px;height:22px}
  .duo-cara.off{opacity:.6}
  @media (max-width:480px){ button.duo-cara .gira{display:none} }
  @media (max-width:360px){ .duo-cara{padding:6px 8px;gap:6px} .duo-cara b.l{width:24px;height:24px;font-size:13px} }
  #ss-bar .ss-w b .duo-l{display:inline-grid;place-items:center;width:20px;height:20px;margin-right:6px;border-radius:50%;background:var(--dc);color:#fff;font-size:12px;font-weight:800;vertical-align:1px}
  #vr-now.duo-out{transition:transform .17s ease-in,opacity .17s ease-in;transform:perspective(1000px) rotateY(88deg);opacity:.4}
  #vr-now.duo-in{animation:duoIn .24s ease-out}
  @keyframes duoIn{from{transform:perspective(1000px) rotateY(-88deg);opacity:.4}to{transform:none;opacity:1}}
  @media (prefers-reduced-motion:reduce){ #vr-now.duo-out{transition:none;transform:none} #vr-now.duo-in{animation:none} }`;
  const st = document.createElement("style"); st.id = "duo-css"; st.textContent = css; document.head.appendChild(st);

  /* ---------- utilidades ---------- */
  const actItems = s => (s.bloques || []).filter(b => b.activo !== false && !b.noRealizado && b.grupo !== "metabolico").flatMap(b => b.items || []).filter(it => !it.noHecho && (it.ejercicio || it.cat));
  const avance = s => { const L = actItems(s); return { h: L.filter(it => it.hecho).length, t: L.length }; };
  function itemDe(ses, bi, it, ii) {
    const pb = (ses.bloques || [])[bi]; if (!pb) return null; const L = pb.items || [];
    return (it.uid && L.find(x => x.uid === it.uid)) || (L[ii] && same(L[ii].ejercicio, it.ejercicio) ? L[ii] : null) || L.find(x => same(x.ejercicio, it.ejercicio)) || null;
  }
  function ultimaVez(cid, it, antes) {
    const k = ejKey(it.varYo || it.ejercicio || ""); if (!k) return null;
    const L = Object.values(S.sessions).filter(x => x.clientId === cid && x.estado === "hecha" && (!antes || x.fecha < antes)).sort((a, b) => b.fecha.localeCompare(a.fecha));
    for (const x of L) for (const b of x.bloques || []) for (const y of b.items || []) {
      if (ejKey(y.alt || y.varYo || y.ejercicio || "") !== k) continue;
      let kg = null; try { kg = bestKg(y); } catch (e) {}
      if (kg || y.carga) return { fecha: x.fecha, txt: kg ? `${String(kg).replace(".", ",")} kg` : y.carga };
    }
    return null;
  }
  const fmtF = f => { try { return fmtLong(f); } catch (e) { return f; } };

  /* ---------- 1. Crear el DUO sin perder el enlace ----------
     Al guardar la sesión de B llegaba el aviso de cambios y la app recargaba la de A desde la nube,
     antes de apuntar en ella el enlace: B quedaba creada y A sin enlazar. */
  onData = (function (prev) { return function (name) { if (S._duoBusy && name === "sessions") { scheduleRender(); return; } return prev.apply(this, arguments); }; })(onData);
  A["duo-create"] = (function (prev) { return async function (...x) {
    S._duoBusy = true;
    try { return await prev.apply(this, x); }
    finally { setTimeout(() => { S._duoBusy = false; }, 1500); }
  }; })(A["duo-create"]);

  /* lo propio de cada cliente no pasa al otro */
  duoItemClean = (function (prev) { return function (it) { const y = prev(it); delete y.varYo; delete y.cueYo; return y; }; })(duoItemClean);

  /* no tocar la sesión del compañero si ya está cerrada o no vino */
  duoMirror = (function (prev) { return function (path, old, nv) {
    try { const s = S.draft && S.draft.data; const du = duoOf(s); if (du) { const p = S.sessions[du.sid]; if (p && (p.estado === "hecha" || p.estado === "cancelada")) return; } } catch (e) {}
    return prev(path, old, nv);
  }; })(duoMirror);

  /* cuando se actualiza la sesión del compañero, repintar (filas de Diseñar y avance de Registrar) */
  duoSave = (function (prev) { return function (p) { const r = prev(p); if (S.view === "sesion") scheduleRender(); return r; }; })(duoSave);

  /* chips con el avance */
  duoChips = (function (prev) { return function (s) {
    return duoPeople(s).map(x => { const ses = x.sid === s.id ? s : S.sessions[x.sid]; const a = avance(ses);
      return `<button class="duop ${x.sid === s.id ? "cur" : ""} ${x.cancel ? "off" : ""}" style="--dc:${DUO_COL[x.rol]}" ${x.sid === s.id ? 'aria-current="true"' : `data-act="duo-go" data-id="${esc(x.sid)}"`}><b>${x.rol}</b> ${esc(quien(x.cid))}${x.cancel ? " · no vino" : S.mode === "registrar" ? ` · ${a.h}/${a.t}` : ""}</button>`; }).join("");
  }; })(duoChips);

  /* nombres en formato normal (no en mayúsculas) y textos más claros en la barra DUO */
  function nombres(h, s) {
    try { duoPeople(s).forEach(x => { const up = esc(nmC(x.cid)); if (!up) return; h = h.replace(new RegExp(`(?<![\\p{L}])${up.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "gu"), esc(quien(x.cid))); }); } catch (e) {}
    return h;
  }
  duoBarHtml = (function (prev) { return function (s) {
    let h = prev(s); const du = duoOf(s); if (!du) return h; h = nombres(h, s); const p = S.sessions[du.sid]; const ot = esc(quien(p.clientId));
    if (s.estado === "hecha") h = h.replace(/<button class="btn sm( ghost)?" data-act="duo-absent"[^>]*>[^<]*<\/button>/, "");
    if (S.mode === "disenar") {
      h = h.replace(">Cambios también en B<", `>Lo común se copia a ${ot}<`);
      const ayuda = du.rol === "B" ? `Esta es la sesión de ${esc(quien(s.clientId))}. Ejercicios, series y reps los marca la sesión de ${ot} (A); aquí puedes cambiar lo de ${esc(quien(s.clientId))}.`
        : `Diseña aquí la sesión de los dos. Bajo cada ejercicio, toca <b>A</b> o <b>B</b> para poner la carga, una variante o una nota solo para esa persona.`;
      h = h.replace(/<span class="small muted">Aquí solo cambias[^<]*<\/span>/, "");
      h = h.replace(/<\/div>$/, `<p class="small muted duo-help" style="flex-basis:100%;margin:2px 0 0">${ayuda}</p></div>`);
    } else h = h.replace(">Marcar en ambos<", `>Marcar los ejercicios también a ${ot}<`);
    return h; }; })(duoBarHtml);
  blkConfigHtml = (function (prev) { return function (b, bi) { const h = prev(b, bi); const s = S.draft && S.draft.data; return s && duoOf(s) ? nombres(h, s) : h; }; })(blkConfigHtml);

  /* ---------- 2. Registrar: selector fijo A/B ---------- */
  function selector(s) {
    const P = duoPeople(s);
    return `<div class="duo-sw" role="group" aria-label="Cliente del DUO"><span class="duotag">DUO</span>${P.map(x => {
      const ses = x.sid === s.id ? s : S.sessions[x.sid]; const a = avance(ses);
      const est = x.cancel ? "No ha venido" : ses.estado === "hecha" ? "✓ Cerrada" : `${a.h}/${a.t} hechos`;
      return `<button type="button" class="${x.sid === s.id ? "cur" : ""} ${x.cancel ? "off" : ""}" style="--dc:${DUO_COL[x.rol]}" ${x.sid === s.id ? 'aria-current="true" aria-label="Estás registrando a ' + esc(quien(x.cid)) + '"' : `data-act="duo-go" data-id="${esc(x.sid)}" aria-label="Pasar a ${esc(quien(x.cid))}"`}><b class="l">${x.rol}</b><span class="t"><span>${esc(quien(x.cid))}</span><small>${est}</small></span></button>`;
    }).join("")}</div>`;
  }

  /* ---------- 2b. Registrar: tarjeta con dos caras ----------
     Arriba de «Ahora», A y B. La cara rellena es la de quien estás registrando; tocar la otra da la vuelta a la
     tarjeta y enseña el mismo ejercicio en la sesión del compañero. */
  const GIRA = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/></svg>`;
  function caras(s) {
    return `<div class="duo-caras" role="group" aria-label="Cliente del DUO">${duoPeople(s).map(x => {
      const mine = x.sid === s.id; const ses = mine ? s : S.sessions[x.sid]; const a = avance(ses);
      const est = x.cancel ? "No ha venido" : ses.estado === "hecha" ? "✓ Cerrada" : `${a.h} de ${a.t} hechos`;
      const st = `style="--dc:${DUO_COL[x.rol]}"`; const nm = esc(quien(x.cid));
      if (mine) return `<span class="duo-cara cur" ${st} aria-current="true"><b class="l">${x.rol}</b><span class="t"><span>${nm}</span><small>Registrando</small></span></span>`;
      if (x.cancel) return `<span class="duo-cara off" ${st}><b class="l">${x.rol}</b><span class="t"><span>${nm}</span><small>${est}</small></span></span>`;
      return `<button type="button" class="duo-cara" ${st} data-act="duo-cara" data-id="${esc(x.sid)}" aria-label="Dar la vuelta a la tarjeta: registrar a ${nm}"><b class="l">${x.rol}</b><span class="t"><span>${nm}</span><small>${ses.estado === "hecha" ? est : "Dar la vuelta"}</small></span><span class="gira">${GIRA}</span></button>`;
    }).join("")}</div>`;
  }
  /* franja de arriba: letra de color junto al nombre */
  function barra(s) {
    const du = duoOf(s); if (!du) return; const b = qs("#ss-bar .ss-w b");
    if (b && !qs(".duo-l", b)) b.insertAdjacentHTML("afterbegin", `<i class="duo-l" style="--dc:${DUO_COL[du.rol || "A"]}" aria-hidden="true">${du.rol || "A"}</i>`);
    /* «Ejercicio hecho · los dos» cuando también se marca al compañero */
    const h = qs("#vr-now .ss-hecho"); const p = S.sessions[du.sid];
    if (h && !h.dataset.duo && S.duoMark !== false && p && p.estado !== "hecha" && p.estado !== "cancelada") {
      h.dataset.duo = "1"; const t = [...h.childNodes].reverse().find(n => n.nodeType === 3 && n.nodeValue.trim()); if (t) t.nodeValue = t.nodeValue.trimEnd() + " · los dos"; }
  }
  A["duo-cara"] = el => {
    const s = S.draft && S.draft.data; const id = el.dataset.id; const p = S.sessions[id]; if (!s || !p) return;
    const now = qs("#vr-now"); const row = now && qs(".reg-item[data-b][data-i]", now);
    if (row) { const bi = +row.dataset.b, ii = +row.dataset.i; const it = ((s.bloques[bi] || {}).items || [])[ii];
      const y = it && itemDe(p, bi, it, ii); const k = y ? (p.bloques[bi].items || []).indexOf(y) : -1;
      S.vrPick = S.vrPick || {}; if (k >= 0) S.vrPick[id] = `${bi}.${k}`; else delete S.vrPick[id]; }
    const top = now ? now.getBoundingClientRect().top : null;
    const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const ir = () => {
      flush(); duoFlush(); go("sesion", { id, mode: "registrar" });
      requestAnimationFrame(() => { const n = qs("#vr-now"); if (!n) { window.scrollTo(0, 0); return; }
        if (top != null) window.scrollBy(0, n.getBoundingClientRect().top - top);
        if (!reduce) { n.classList.add("duo-in"); setTimeout(() => n.classList.remove("duo-in"), 300); } });
    };
    if (now && !reduce) { now.classList.add("duo-out"); setTimeout(ir, 170); } else ir();
  };
  /* «⋯ Más opciones»: lo que antes estaba en la barra DUO */
  function enganchaMas() {
    if (!A["ss-mas"] || A["ss-mas"]._duo) return; const prev = A["ss-mas"];
    A["ss-mas"] = function (...a) {
      const r = prev.apply(this, a); const s = S.draft && S.draft.data; const du = s && duoOf(s); const m = qs("#modal .ss-menu");
      if (du && m && s.estado !== "hecha") { const p = S.sessions[du.sid]; const ot = esc(quien(p.clientId)); const mk = S.duoMark !== false;
        m.insertAdjacentHTML("afterbegin", `<button type="button" data-act="duo-m-mark"><span class="i">👥</span><span>Al marcar «hecho», marcarlo también a ${ot}: <b>${mk ? "Sí" : "No"}</b><small>Toca para cambiarlo</small></span></button>
          <button type="button" data-act="duo-m-abs"><span class="i">${p.estado === "cancelada" ? "↩" : "✕"}</span><span>${p.estado === "cancelada" ? `${ot} sí ha venido` : `${ot} no ha venido`}<small>${p.estado === "cancelada" ? "Vuelve a la sesión DUO" : "Su sesión se cancela y esta queda 1:1"}</small></span></button>`); }
      return r; };
    A["ss-mas"]._duo = true;
  }
  A["duo-m-mark"] = () => { S.duoMark = S.duoMark === false; render(); A["ss-mas"](); };
  A["duo-m-abs"] = () => { const s = S.draft.data; const p = S.sessions[duoOf(s).sid]; closeModal();
    A["duo-absent"]({ dataset: { v: p.estado === "cancelada" ? "0" : "1" } }); };

  /* ---------- 3. Diseñar: lo de cada uno bajo cada ejercicio ---------- */
  function filaDuo(s, bi, ii, it) {
    const du = duoOf(s); const P = duoPeople(s); const pd = S.sessions[du.sid];
    let dif = false;
    const chips = P.map(x => {
      const mine = x.sid === s.id; const ses = mine ? s : pd; const y = mine ? it : itemDe(ses, bi, it, ii);
      const blkOff = ((ses.bloques || [])[bi] || {}).activo === false;
      if (!y) return `<span class="duo-pc off" style="--dc:${DUO_COL[x.rol]}"><b class="l">${x.rol}</b><span class="x">${esc(quien(x.cid))} · <i>preparando…</i></span></span>`;
      if (!mine && (!same(y.ejercicio, it.ejercicio) || String(y.series || "") !== String(it.series || "") || String(y.reps || "") !== String(it.reps || ""))) dif = true;
      if (y.varYo || y.cueYo) dif = true;
      const partes = [blkOff ? "no hace este bloque" : (y.carga ? esc(y.carga) : "<i>sin carga</i>")];
      if (!blkOff && !mine && !same(y.ejercicio, it.ejercicio)) partes.push(`<i>${esc(y.ejercicio)}</i>`);
      if (!blkOff && y.varYo) partes.push(`<i>↺ ${esc(y.varYo)}</i>`);
      if (!blkOff && y.cueYo) partes.push("<i>✎ nota</i>");
      return `<button type="button" class="duo-pc ${blkOff ? "off" : ""}" style="--dc:${DUO_COL[x.rol]}" data-act="duo-it" data-b="${bi}" data-i="${ii}" data-id="${esc(x.sid)}" aria-label="Carga, variante y nota de ${esc(quien(x.cid))} en este ejercicio"><b class="l">${x.rol}</b><span class="x">${esc(quien(x.cid))} · ${partes.join(" · ")}</span></button>`;
    }).join("");
    return `<div class="duo-it">${chips}${dif ? `<span class="duo-tag dif">Distinto para cada uno</span>` : ""}</div>`;
  }

  /* ---------- registrar: variante y nota de este cliente ---------- */
  function notaYo(s, it) {
    const du = duoOf(s); if (!du || (!it.varYo && !it.cueYo)) return "";
    return `<div class="duo-yo" style="--dc:${DUO_COL[du.rol || "A"]}"><strong>Para ${esc(quien(s.clientId))}:</strong> ${it.varYo ? `variante <strong>${esc(it.varYo)}</strong>` : ""}${it.varYo && it.cueYo ? " · " : ""}${it.cueYo ? esc(it.cueYo) : ""}</div>`;
  }

  /* en listas (Hoy, Histórico, sesiones de la ficha): «DUO con Amaya» */
  function etiquetas() {
    document.querySelectorAll("#main [data-id]").forEach(el => {
      const x = S.sessions[el.dataset.id]; const du = x && duoOf(x); if (!du || el.dataset.duoLab) return;
      const ot = quien(S.sessions[du.sid].clientId); el.dataset.duoLab = "1";
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t;
      while ((t = w.nextNode())) if (/·\s*DUO(?=\s*($|·))/.test(t.nodeValue)) { t.nodeValue = t.nodeValue.replace(/·(\s*)DUO(?=\s*($|·))/, `·$1DUO con ${ot}`); break; }
    });
  }
  function pintar() {
    try { etiquetas(); } catch (e) {}
    const hd = qs("body > header, header.top, .top"); if (hd && hd.offsetHeight) document.documentElement.style.setProperty("--hdr-h", hd.offsetHeight + "px");
    document.body.classList.remove("duo-reg");
    if (S.view !== "sesion" || !S.draft || S.draft.scope !== "session") return;
    const s = S.draft.data; const du = duoOf(s); if (!du) return;
    const main = qs("#main"); if (!main) return;
    if (S.mode === "registrar") {
      document.body.classList.add("duo-reg");
      const now = qs("#vr-now", main); const old = qs(".duo-sw", main);
      if (now) {
        /* la tarjeta «Ahora» lleva las dos caras: la de quien registras (rellena) y la del compañero (para darle la vuelta) */
        if (old) old.remove();
        now.classList.add("duo-on"); now.style.setProperty("--dc", DUO_COL[du.rol || "A"]);
        const html = caras(s); const c = qs(":scope > .duo-caras", now);
        if (c) { if (c.outerHTML !== html) c.outerHTML = html; } else now.insertAdjacentHTML("afterbegin", html);
      } else {
        const html = selector(s);
        if (old) { if (old.outerHTML !== html) old.outerHTML = html; }
        else { const stk = qs(".stack", main); if (stk) stk.insertAdjacentHTML("afterbegin", html); else main.insertAdjacentHTML("afterbegin", html); }
      }
      Promise.resolve().then(() => { try { barra(s); } catch (e) {} });
      enganchaMas();
      main.querySelectorAll(".reg-item[data-b][data-i]").forEach(row => {
        const it = ((s.bloques[+row.dataset.b] || {}).items || [])[+row.dataset.i]; if (!it) return;
        const h = notaYo(s, it); const cur = qs(":scope > .duo-yo, .rbody > .duo-yo", row);
        if (!h) { if (cur) cur.remove(); return; }
        if (cur) { if (cur.outerHTML !== h) cur.outerHTML = h; return; }
        const body = qs(".rbody", row) || row; body.insertAdjacentHTML("beforeend", h);
      });
      return;
    }
    if (S.mode !== "disenar") return;
    main.querySelectorAll("#blocks .items .item[data-b][data-i], .items .item[data-b][data-i]").forEach(row => {
      const bi = +row.dataset.b, ii = +row.dataset.i; const b = s.bloques[bi]; if (!b || b.grupo === "metabolico") return;
      const it = (b.items || [])[ii]; if (!it || (!it.ejercicio && !it.cat)) { const c = qs(":scope > .duo-it", row); if (c) c.remove(); return; }
      const h = filaDuo(s, bi, ii, it); const cur = qs(":scope > .duo-it", row);
      if (cur) { if (cur.outerHTML !== h) cur.outerHTML = h; } else row.insertAdjacentHTML("beforeend", h);
    });
  }
  render = (function (prev) { return function () { const r = prev.apply(this, arguments); try { pintar(); } catch (e) { try { errLog("duo", e); } catch (_) {} } return r; }; })(render);

  /* hoja: carga, variante y nota de un cliente en un ejercicio */
  A["duo-it"] = el => {
    const s = S.draft.data; const du = duoOf(s); if (!du) return;
    const bi = +el.dataset.b, ii = +el.dataset.i; const it = s.bloques[bi].items[ii]; const sid = el.dataset.id; const mine = sid === s.id;
    let ses = mine ? s : S.sessions[sid]; let y = mine ? it : itemDe(ses, bi, it, ii);
    if (!y && du.rol === "A") { try { duoSyncNow(); } catch (e) {} ses = S.sessions[sid]; y = itemDe(ses, bi, it, ii); }
    if (!y) { toast("Un momento: se está preparando la sesión del compañero"); return; }
    const x = duoPeople(s).find(p => p.sid === sid); const nm = quien(x.cid); const u = ultimaVez(x.cid, y, s.fecha);
    S.duoIt = { sid, bi, ii, uid: y.uid || "", ej: y.ejercicio };
    modal(`<div class="duo-sheet" style="--dc:${DUO_COL[x.rol]}"><div class="duo-h"><b class="l">${x.rol}</b><h2 style="margin:0">${esc(nm)}</h2></div>
      <p class="small muted" style="margin:0 0 6px">${esc(y.ejercicio || y.cat || "Ejercicio")}${y.series || y.reps ? ` · ${esc([y.series, y.reps].filter(Boolean).join(" × "))}` : ""}. Lo que pongas aquí es solo para ${esc(nm)}; la otra persona no cambia.</p>
      <div class="duo-ult">Última vez: ${u ? `<b>${esc(u.txt)}</b> <span class="small muted">(${esc(fmtF(u.fecha))})</span>` : `<span class="muted">sin registro de este ejercicio</span>`}</div>
      <label class="f">Carga para ${esc(nm)}<input id="duo-ca" type="text" value="${esc(y.carga || "")}" placeholder="p. ej. 20 kg, banda verde, peso corporal" autocomplete="off"></label>
      <label class="f">Variante solo para ${esc(nm)}<input id="duo-va" type="text" value="${esc(y.varYo || "")}" placeholder="Vacío = el mismo ejercicio" autocomplete="off"></label>
      <label class="f">Nota solo para ${esc(nm)}<textarea id="duo-no" rows="2" placeholder="p. ej. sin rango final por el hombro">${esc(y.cueYo || "")}</textarea></label>
      <div class="row" style="margin-top:12px"><button class="btn" data-act="modal-close">Cancelar</button><span class="spacer"></span><button class="btn primary" data-act="duo-it-ok">Guardar</button></div></div>`);
  };
  A["duo-it-ok"] = () => {
    const P = S.duoIt; if (!P) return closeModal(); const s = S.draft.data; const mine = P.sid === s.id;
    const ses = mine ? s : clone(S.sessions[P.sid]); const pb = (ses.bloques || [])[P.bi]; if (!pb) return closeModal();
    const y = (P.uid && (pb.items || []).find(z => z.uid === P.uid)) || (pb.items || []).find(z => same(z.ejercicio, P.ej)) || (pb.items || [])[P.ii];
    if (!y) { closeModal(); toast("No se ha encontrado el ejercicio"); return; }
    const set = (k, v) => { v = String(v || "").trim(); if (v) y[k] = v; else delete y[k]; };
    set("carga", qs("#duo-ca").value); set("varYo", qs("#duo-va").value); set("cueYo", qs("#duo-no").value);
    closeModal(); if (mine) queueSave(); else duoSave(ses); render(); toast("Guardado");
  };

  /* ---------- Hoy y botón «Registrar»: la sesión del compañero también sale aunque su ficha sea de otro entrenador ---------- */
  function conCompanero(fn) {
    return function (...a) {
      const full = S.clients; if (!full || typeof DMscope !== "function") return fn.apply(this, a);
      let vis; try { vis = new Set(DMscope(() => Object.keys(S.clients))()); } catch (e) { return fn.apply(this, a); }
      const tmp = {};
      Object.values(S.sessions || {}).forEach(x => { const du = duoOf(x); if (!du || x.estado === "hecha" || x.fecha !== today()) return; const p = S.sessions[du.sid];
        if (vis.has(x.clientId) && p && !vis.has(p.clientId) && full[p.clientId] && !tmp[p.clientId]) tmp[p.clientId] = full[p.clientId]; });
      const ks = Object.keys(tmp); if (!ks.length) return fn.apply(this, a);
      const f = { ...full }; ks.forEach(k => { f[k] = { ...full[k], entrenador: "" }; });
      S.clients = f; try { return fn.apply(this, a); } finally { S.clients = full; }
    };
  }
  if (typeof viewHoy === "function") viewHoy = conCompanero(viewHoy);
  if (typeof nextSes === "function") nextSes = conCompanero(nextSes);

  /* ---------- 4. Cierre: de quién es, y cerrar también el del compañero ---------- */
  A["fin-ses"] = (function (prev) { return function (...x) {
    const r = prev.apply(this, x); const s = S.draft && S.draft.data; const du = s && duoOf(s);
    if (du) { const m = qs("#modal .modal"); if (m && !qs(".duo-fh", m)) { const p = S.sessions[du.sid];
      const h = m.querySelector("h2"); const html = `<div class="duo-fh" style="--dc:${DUO_COL[du.rol || "A"]}"><b class="l">${du.rol || "A"}</b><span>DUO · cierre de <b>${esc(quien(s.clientId))}</b>. ${p && p.estado === "hecha" ? `El de ${esc(quien(p.clientId))} ya está hecho.` : p && p.estado === "cancelada" ? "" : `El de ${esc(quien(p.clientId))} se hace después, por separado.`}</span></div>`;
      if (h) h.insertAdjacentHTML("afterend", html); else m.insertAdjacentHTML("afterbegin", html); } }
    return r; }; })(A["fin-ses"]);

  finNow = (function (prev) { return function (...a) { const s = S.draft && S.draft.data; S._duoFin = s && duoOf(s) ? s.id : null; return prev.apply(this, a); }; })(finNow);
  waModal = (function (prev) { return function (edit) {
    const s = S.draft && S.draft.data; const du = s && duoOf(s);
    if (!edit && du && S._duoFin === s.id && s.estado === "hecha") {
      S._duoFin = null; const p = S.sessions[du.sid];
      if (p && p.estado !== "hecha" && p.estado !== "cancelada") {
        const sinCarga = actItems(p).filter(it => it.hecho && it.carga && !/^(bw|pc|peso corporal)$/i.test(String(it.carga).trim()) && !(it.sets || []).some(v => v !== "" && v != null) && !it.real).length;
        const nm = esc(quien(p.clientId));
        modal(`<div class="duo-pend"><h2>✓ ${esc(quien(s.clientId))}: sesión registrada</h2>
          <p style="margin:0">Falta cerrar la de <b>${nm}</b> (DUO): su RPE, EVA, zonas y notas son suyos.</p>
          ${sinCarga ? `<p class="warn">${sinCarga} ejercicio${sinCarga > 1 ? "s" : ""} de ${nm} ${sinCarga > 1 ? "están marcados" : "está marcado"} como hecho${sinCarga > 1 ? "s" : ""} sin cargas. Revísalos para que su «última vez» quede bien.</p>` : ""}
          <button class="btn primary" data-act="duo-fin-otro" data-id="${esc(p.id)}" data-v="fin">Cerrar la de ${nm}</button>
          <button class="btn" data-act="duo-fin-otro" data-id="${esc(p.id)}" data-v="reg">Revisar antes sus cargas</button>
          <button class="btn ghost" data-act="modal-close">Más tarde</button></div>`);
        return;
      }
    }
    const r = prev(edit);
    try {
      if (!edit && du && s.estado === "hecha") { const p = S.sessions[du.sid]; const m = qs("#modal .modal .wabtns");
        if (m && p && p.estado === "hecha" && !qs('[data-act="duo-wa-both"]', m)) m.insertAdjacentHTML("afterbegin", `<button class="btn sm" data-act="duo-wa-both">👥 Con ${esc(quien(p.clientId))}</button>`); }
    } catch (e) {}
    return r; }; })(waModal);
  A["duo-fin-otro"] = el => {
    const id = el.dataset.id, v = el.dataset.v; closeModal(); flush(); duoFlush();
    go("sesion", { id, mode: "registrar" }); window.scrollTo(0, 0);
    if (v === "fin") setTimeout(() => { if (S.draft && S.draft.data && S.draft.data.id === id) A["fin-ses"](); }, 120);
  };
  A["duo-wa-both"] = () => {
    const s = S.draft.data; const du = duoOf(s); const p = du && S.sessions[du.sid]; if (!p) return;
    let t1 = "", t2 = ""; try { t1 = waText(); } catch (e) {} try { const r = p.registro || {}; t2 = (r.resumenWA && r.waEnt) ? r.resumenWA : waResumen(p); } catch (e) {}
    const t = `👥 DUO · ${quien(s.clientId)} y ${quien(p.clientId)}\n\n${t1}\n\n— — —\n\n${t2}`;
    S.duoWa = t;
    modal(`<div class="duo-wa"><h2>WhatsApp del DUO</h2><p class="small muted" style="margin-top:-6px">Las dos sesiones en un solo mensaje, para otro entrenador.</p><textarea id="duo-wa-ta" readonly>${esc(t)}</textarea>
      <div class="row wabtns"><button class="btn sm" data-act="modal-close">Cerrar</button><span class="spacer"></span><button class="btn sm" data-act="duo-wa-copy">Copiar</button><a class="btn primary wago" href="https://wa.me/?text=${encodeURIComponent(t)}" target="_blank" rel="noopener">WhatsApp</a></div></div>`);
  };
  A["duo-wa-copy"] = async () => { try { await navigator.clipboard.writeText(S.duoWa || ""); toast("Copiado"); } catch (e) { const ta = qs("#duo-wa-ta"); if (ta) { ta.select(); document.execCommand("copy"); toast("Copiado"); } } };

  window.DMduo = { avance, ultimaVez, itemDe };
})();
