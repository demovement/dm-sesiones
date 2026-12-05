/* DE MOVEMENT book · Clientes compartidos
   - Ficha › Contexto: «Entrenador titular» y «Compartido con» (uno o varios compañeros). Campo `compartidoCon` = ["Marina", …].
   - Quien comparte el cliente lo ve en su Dashboard, Clientes y Hoy como si fuera suyo (book.js) con la etiqueta «👥 Compartido con…».
   - Diseñar: recuadro «Lo último de Marina» con su última sesión hecha (ejercicios, cargas, notas y «para la próxima»)
     y acceso a las anteriores, para tener presente lo que ha hecho el otro entrenador. Se puede plegar (no se guarda). */
(function () {
  "use strict";
  const nrm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
  const same = (a, b) => nrm(a) === nrm(b);
  const yo = () => (window.dmYo ? dmYo() : "") || "";
  const ents = () => { const out = []; const add = n => { n = String(n || "").trim(); if (n && !out.some(x => same(x, n))) out.push(n); }; (typeof ENTRENADORES !== "undefined" ? ENTRENADORES : []).forEach(add); ((window.DM && DM.team) || []).filter(p => p.rol === "admin" || p.rol === "entrenador").forEach(p => add(p.nombre)); return out; };
  const comp = c => (c && Array.isArray(c.compartidoCon) ? c.compartidoCon : []).filter(Boolean);
  const autor = s => s.registradaPor || s.creadaPor || "";
  S.cmp = S.cmp || { cerrado: {} };

  const st = document.createElement("style");
  st.textContent = `
  .cmp-f{display:grid;gap:10px;margin:0 0 14px;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--surface-2,var(--surface))}
  .cmp-f .f{margin:0}
  .cmp-lab{font-size:13px;font-weight:700;color:var(--muted);display:block;margin-bottom:6px}
  .cmp-ch{display:flex;flex-wrap:wrap;gap:8px}
  .cmp-ch button{font:inherit;font-size:15px;min-height:44px;padding:6px 14px;border-radius:22px;border:1px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer}
  .cmp-ch button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:#fff}
  .cmp-f small{font-size:13px;color:var(--muted)}
  .cmp-box{margin:0 0 12px;border:1.5px solid color-mix(in srgb,var(--accent) 40%,var(--line));border-left:5px solid var(--accent);border-radius:12px;background:color-mix(in srgb,var(--accent) 6%,var(--surface))}
  .cmp-hd{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:8px 12px;border:0;background:transparent;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
  .cmp-hd .cmp-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
  .cmp-hd b{font-size:15px}
  .cmp-hd small{font-size:13px;color:var(--muted);font-weight:600}
  .cmp-hd .cmp-c{flex:none;color:var(--muted);transition:transform .18s}
  .cmp-hd[aria-expanded="true"] .cmp-c{transform:rotate(180deg)}
  .cmp-bd{padding:0 12px 12px;display:grid;grid-template-columns:minmax(0,1fr);gap:8px;overflow-wrap:anywhere}
  .cmp-bd p{margin:0;font-size:15px;line-height:1.4}
  .cmp-prox{padding:8px 10px;border-radius:10px;background:color-mix(in srgb,var(--warn) 10%,var(--surface))}
  .cmp-bl{font-size:15px;line-height:1.4}
  .cmp-bl b{display:block;font-size:13px;color:var(--muted);text-transform:uppercase;letter-spacing:.02em}
  .cmp-bl ul{margin:2px 0 0;padding-left:18px}
  .cmp-bl li{margin:1px 0}
  .cmp-bl .kg{color:var(--muted)}
  .cmp-ac{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .cmp-ac .btn{min-height:44px}
  @media (prefers-reduced-motion:reduce){.cmp-hd .cmp-c{transition:none}}`;
  document.head.appendChild(st);

  /* ---------- ficha › Contexto ---------- */
  function campos(c) {
    const tit = c.entrenador || ""; const L = ents(); const opts = [...new Set([...L, tit].filter(Boolean))];
    const sel = comp(c);
    const otros = [...new Set([...L, ...sel])].filter(n => n && !same(n, tit));
    return `<div class="cmp-f">
      <label class="f">Entrenador titular<select data-f="entrenador" data-re>${tit ? "" : `<option value="">—</option>`}${opts.map(n => `<option ${same(n, tit) ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>
      <div><span class="cmp-lab" id="cmp-lab">Compartido con</span><div class="cmp-ch" role="group" aria-labelledby="cmp-lab">${otros.map(n => `<button type="button" data-act="cmp-tog" data-v="${esc(n)}" aria-pressed="${sel.some(x => same(x, n))}">${esc(n)}</button>`).join("")}</div>
      <small>${sel.length ? `Lo ven en su Dashboard ${esc(tit || "el titular")} y ${esc(sel.join(", "))}. Al diseñar, cada uno ve lo último que hizo el otro.` : "Si lo lleváis entre dos, marca al compañero: lo tendrá en su Dashboard y verá tus sesiones al diseñar."}</small></div>
    </div>`;
  }
  if (typeof contextoBody === "function") contextoBody = (function (prev) {
    return function (c) { const h = prev(c); return c && c.tipo !== "sustitucion" ? campos(c) + h : h; };
  })(contextoBody);

  A["cmp-tog"] = el => {
    const d = S.draft && S.draft.data; if (!d) return; const v = el.dataset.v;
    const L = comp(d); const i = L.findIndex(x => same(x, v));
    if (i >= 0) L.splice(i, 1); else L.push(v);
    d.compartidoCon = L; queueSave(); render();
    toast(i >= 0 ? `Ya no se comparte con ${v}` : `Compartido con ${v}: lo verá en su Dashboard`);
  };

  /* ---------- Diseñar: lo último del otro entrenador ---------- */
  function lineaEj(it) {
    const nm = (typeof ejName === "function" ? ejName(it) : it.ejercicio) || it.ejemplos || it.cat; if (!nm) return "";
    const kg = typeof bestKg === "function" ? bestKg(it) : null;
    const rx = [it.series && it.reps ? `${it.series}×${it.reps}` : (it.reps || ""), kg ? `${String(kg).replace(".", ",")} kg` : (it.carga || "")].filter(Boolean).join(" · ");
    return `<li>${esc(nm)}${rx ? ` <span class="kg">${esc(rx)}</span>` : ""}${it.nota && it.nota.trim() ? `<br><i>${esc(it.nota.trim())}</i>` : ""}</li>`;
  }
  function cajaHtml(c, s) {
    const otros = [c.entrenador, ...comp(c)].filter(n => n && !same(n, yo()));
    if (!otros.length) return "";
    const ses = sessionsOf(c.id).filter(x => x.id !== s.id && x.estado === "hecha" && autor(x) && !same(autor(x), yo())).sort(byFechaDesc);
    const quien = otros.join(" y ");
    const abierto = !S.cmp.cerrado[s.id];
    const u = ses[0];
    const chev = `<span class="cmp-c" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></span>`;
    const res = u ? `${esc(autor(u))} · ${esc(fmt(u.fecha))} · ${esc(sesTitle(u))}` : `${esc(quien)} aún no ha registrado sesiones`;
    let body = "";
    if (abierto && u) {
      const r = u.registro || {};
      const datos = [r.evaIni != null && r.evaIni !== "" || r.evaFin != null && r.evaFin !== "" ? `EVA ${r.evaIni ?? "?"}→${r.evaFin ?? "?"}` : "", r.rpe != null && r.rpe !== "" ? `RPE ${r.rpe}` : ""].filter(Boolean).join(" · ");
      const bl = (u.bloques || []).filter(b => b.activo !== false).map(b => {
        const tit = b.nombre || BLK_LABEL[b.grupo] || "Bloque";
        if (b.noRealizado) return `<div class="cmp-bl"><b>${esc(tit)}</b><span class="muted">No se hizo</span></div>`;
        const li = b.grupo === "metabolico" ? (typeof metodoTxt === "function" && metodoTxt(b) ? `<li>${esc(metodoTxt(b))}</li>` : "") : (b.items || []).filter(it => it.hecho).map(lineaEj).join("");
        return li ? `<div class="cmp-bl"><b>${esc(tit)}</b><ul>${li}</ul>${b.notaBloque && b.notaBloque.trim() ? `<i>${esc(b.notaBloque.trim())}</i>` : ""}</div>` : "";
      }).join("");
      const prev = ses.slice(1, 4);
      body = `<div class="cmp-bd">
        ${datos ? `<p class="muted">${esc(datos)}</p>` : ""}
        ${r.notaProxima ? `<p class="cmp-prox">📌 <b>Para la próxima:</b> ${esc(r.notaProxima)}</p>` : ""}
        ${r.nota && r.nota !== r.notaProxima ? `<p>📝 ${esc(r.nota)}</p>` : ""}
        ${bl}
        <div class="cmp-ac"><button type="button" class="btn sm" data-act="open-session" data-id="${esc(u.id)}" data-mode="registrar">Abrir esta sesión</button>${prev.length ? `<span class="small muted">Anteriores:</span>${prev.map(x => `<button type="button" class="btn sm ghost" data-act="open-session" data-id="${esc(x.id)}" data-mode="registrar">${esc(fmt(x.fecha))} · ${esc(autor(x))}</button>`).join("")}` : ""}</div>
      </div>`;
    }
    return `<section class="cmp-box" aria-label="Cliente compartido"><button type="button" class="cmp-hd" data-act="cmp-caja" aria-expanded="${abierto && !!u}"><span aria-hidden="true">👥</span><span class="cmp-t"><b>Compartido con ${esc(quien)} · lo último</b><small>${res}</small></span>${u ? chev : ""}</button>${body}</section>`;
  }
  A["cmp-caja"] = () => { const sid = S.sessionId || (S.draft && S.draft.data && S.draft.data.id) || ""; S.cmp.cerrado[sid] = !S.cmp.cerrado[sid]; aplicar(); };

  function aplicar() {
    const m = document.getElementById("main"); if (!m) return;
    const vieja = m.querySelector(":scope > .cmp-box");
    const s = S.draft && S.draft.data;
    const enDis = S.view === "sesion" && S.mode === "disenar" && s && s.clientId;
    const c = enDis && S.clients[s.clientId];
    if (!c || !comp(c).length) { if (vieja) vieja.remove(); return; }
    const html = cajaHtml(c, s);
    if (!html) { if (vieja) vieja.remove(); return; }
    if (vieja && vieja.dataset.h === html) return;
    const t = document.createElement("div"); t.innerHTML = html; const box = t.firstElementChild; box.dataset.h = html;
    if (vieja) vieja.replaceWith(box);
    else { const head = m.querySelector(":scope > .head"); if (head) head.after(box); else m.prepend(box); }
  }

  /* ---------- cabecera de la ficha ---------- */
  function cabecera() {
    if (S.view !== "cliente") return; const m = document.getElementById("main"); if (!m) return;
    const c = S.draft && S.draft.data; const meta = m.querySelector(".fx-meta"); if (!c || !meta) return;
    const old = meta.querySelector(".cmp-meta"); const L = comp(c);
    if (!L.length) { if (old) old.remove(); return; }
    const txt = `👥 Compartido con ${L.join(", ")}`;
    if (old) { if (old.textContent !== txt) old.textContent = txt; return; }
    const sp = document.createElement("span"); sp.className = "cmp-meta"; sp.title = "Cliente compartido"; sp.textContent = txt;
    const first = meta.firstElementChild; if (first) first.after(sp); else meta.appendChild(sp);
  }

  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { aplicar(); cabecera(); } catch (e) { console.error(e); } return r; }; })(render);
  window.DMcompartir = { comp, aplicar };
})();
