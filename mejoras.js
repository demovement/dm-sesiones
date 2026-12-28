/* DE MOVEMENT book · mejoras
   1. Anotación rápida → «Conversación»: algo que te cuenta el cliente y que no quieres olvidar
      (p. ej. «me ha pedido que le recomiende un fisio para su posoperatorio»). Se guarda en el cliente
      (campo `conversaciones`) y sale como recuadro destacado en su ficha y en sus sesiones, y como aviso
      en Hoy, hasta que pulsas «Hecho».
   2. Tendencia articular: burbuja «＋ Añadir tendencia» para crear frases propias (se guardan para todo el
      equipo en la configuración, `tendFrasesExtra`).
   3. Patrones › Articulación: «Rotación tibial». */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  const nom1 = c => String((c && c.nombre) || "").split(" ")[0] || "el cliente";
  const capi = s => s ? s.charAt(0) + s.slice(1).toLowerCase() : s;

  /* ---------- 3 · Rotación tibial ---------- */
  try { if (!ARTIC.includes("Rotación tibial")) ARTIC.splice(ARTIC.indexOf("Rodilla") + 1, 0, "Rotación tibial"); } catch (e) {}

  /* ---------- estilos ---------- */
  const st = document.createElement("style");
  st.textContent = `
  .cv-box{background:color-mix(in srgb,var(--warn) 13%,var(--surface));border:1px solid color-mix(in srgb,var(--warn) 45%,var(--line));border-left:5px solid var(--warn);border-radius:12px;padding:12px 12px;margin:12px 0;font-size:15px}
  .cv-h{display:flex;align-items:center;gap:8px;color:var(--ink);font-size:15px}
  .cv-h .bki{color:var(--warn);flex:none}
  .cv-h small{color:var(--muted);font-weight:600}
  .cv-box ul{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:8px}
  .cv-box li{display:flex;gap:8px;align-items:center;background:var(--surface);border-radius:12px;padding:8px 12px;border:1px solid var(--line)}
  .cv-box li > div{flex:1;min-width:0}
  .cv-box li p{margin:0;font-size:15px;font-weight:650;line-height:1.35;overflow-wrap:anywhere;color:var(--ink)}
  .cv-box li small{display:block;margin-top:4px;color:var(--muted);font-size:13px}
  .cv-box li .btn{flex:none;min-height:36px}
  .qbseg.cv3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
  .qbseg.cv3 button{min-width:0;white-space:normal;line-height:1.15;padding-left:4px;padding-right:4px}
  @media (max-width:400px){.qbseg.cv3 button{font-size:13px;padding-left:4px;padding-right:4px}}
  .qbnl.cvl li{align-items:center}
  .cx-chip{display:inline-flex;align-items:center;gap:0}
  .cx-chip .chip{border-top-right-radius:0;border-bottom-right-radius:0}
  .cx-x{border:1px solid var(--line);border-left:0;background:var(--surface-2);color:var(--muted);border-radius:0 999px 999px 0;padding:0 8px;font:inherit;font-size:13px;cursor:pointer;align-self:stretch;min-height:32px}
  .cx-x:hover{color:var(--bad)}
  .chip.cx-add{border-style:dashed;color:var(--accent);font-weight:700}
  .cx-new{display:inline-flex;gap:4px;align-items:center;flex:1 1 220px;min-width:0}
  .cx-new input{flex:1;min-width:0;min-height:36px}`;
  document.head.appendChild(st);

  /* ---------- 1 · Conversaciones ---------- */
  const activas = c => ((c && c.conversaciones) || []).filter(x => !x.hecho);
  const meta = x => [x.fecha ? fmt(x.fecha) : "", x.autor ? `anotado por ${x.autor}` : ""].filter(Boolean).join(" · ");
  function cajaHtml(c, ficha) { // en la ficha se ven 3 y el resto con «Ver N más» (S.cvTodas = id del cliente, no se guarda)
    const L = activas(c); if (!L.length) return ""; const corta = ficha && L.length > 4 && S.cvTodas !== c.id, V = corta ? L.slice(0, 3) : L;
    return `<section class="info cv-box" role="note" aria-label="Conversaciones pendientes"><div class="cv-h">${ic("chat", 18)}<b>Para no olvidar${ficha ? "" : ` con ${esc(capi(nom1(c)))}`}</b><small>${ficha ? "" : "· "}${L.length} pendiente${L.length > 1 ? "s" : ""}</small></div>
      <ul>${V.map(x => `<li><div><p>${esc(x.txt)}</p><small>${esc(meta(x))}</small></div><button type="button" class="btn sm" data-act="cv-hecho" data-c="${esc(c.id)}" data-id="${esc(x.id)}">${ic("check", 15)} Hecho</button></li>`).join("")}</ul>${ficha && L.length > 4 ? `<button type="button" class="cx-lnk cv-mas" data-act="cv-mas" data-c="${esc(c.id)}" aria-expanded="${!corta}">${corta ? `Ver ${L.length - 3} más` : "Ver menos"}</button>` : ""}</section>`;
  }
  function pintarCaja() {
    const m = $("#main"); if (!m) return; m.querySelectorAll(":scope > .cv-box").forEach(x => x.remove());
    let c = null;
    if (S.view === "cliente" && S.draft && S.draft.scope === "client") c = S.draft.data;
    else if (S.view === "sesion" && S.draft && S.draft.scope === "session") c = S.clients[S.draft.data.clientId];
    if (!c) return; const h = cajaHtml(c, S.view === "cliente"); if (!h) return;
    const head = m.querySelector(":scope > .head"); if (head) head.insertAdjacentHTML("afterend", h); else m.insertAdjacentHTML("afterbegin", h);
  }
  // Dashboard: aviso «Atención» (en la propia ficha ya está el recuadro, así que ahí no se repite)
  alertsFor = (function (prev) {
    return function (c) {
      const out = prev(c);
      try { if (!(S.view === "cliente" && S.draft && S.draft.data && S.draft.data.id === c.id)) activas(c).forEach(x => out.push({ nivel: "media", tipo: "conv", txt: `Pendiente de una conversación: «${corto(x.txt, 80)}»` })); } catch (e) {}
      return out;
    };
  })(alertsFor);

  // Anotación rápida: tercer tipo
  const TIPOS = [["nota", "Nota de la sesión"], ["tend", "Tendencia articular"], ["conv", "Conversación"]];
  const segHtml = t => `<div class="seg qbseg cv3" role="group" aria-label="Tipo">${TIPOS.map(([v, l]) => `<button type="button" data-act="qb-tipo" data-v="${v}" aria-pressed="${t === v}">${l}</button>`).join("")}</div>`;
  qbHtml = (function (prev) {
    return function () {
      const Q = S.qb || {};
      if (Q.tipo !== "conv") { return prev().replace(/<div class="seg qbseg"[\s\S]*?<\/div>/, segHtml(Q.tipo)); }
      const s = S.draft.data; const c = S.clients[s.clientId] || {}; const L = activas(c); const n = capi(nom1(c));
      return `<h2>Anotación rápida</h2>${segHtml("conv")}
        <p class="small muted qbhelp">Algo que te ha contado ${esc(n)} y que tienes que tener en cuenta o hacer. Te saldrá como aviso en su ficha, en Hoy y al abrir sus próximas sesiones hasta que lo marques como hecho.</p>
        <textarea id="qb-txt" rows="3" maxlength="300" placeholder="Ej.: me ha pedido que le recomiende un fisio para su posoperatorio">${esc(Q.txt || "")}</textarea>
        ${L.length ? `<div class="qbsub">Pendientes con ${esc(n)}</div><ul class="qbnl cvl">${L.map(x => `<li><span>${esc(x.txt)} <small class="muted">${esc(meta(x))}</small></span><button type="button" class="btn sm" data-act="cv-hecho" data-c="${esc(c.id)}" data-id="${esc(x.id)}">Hecho</button></li>`).join("")}</ul>` : ""}
        <div class="row"><button type="button" class="btn" data-act="modal-close">Cerrar</button><span class="spacer"></span><button type="button" class="btn primary" data-act="qb-save">Guardar</button></div>`;
    };
  })(qbHtml);
  A["qb-save"] = (function (prev) {
    return async function (...a) {
      const Q = S.qb; if (!Q || Q.tipo !== "conv") return prev(...a);
      const t = $("#qb-txt"); const txt = ((t && t.value) || Q.txt || "").trim(); if (!txt) { falla(t, "Escribe lo que te ha contado"); return; }
      const s = S.draft.data; const c = dmClone(S.clients[s.clientId]); if (!c) return;
      (c.conversaciones ||= []).push({ id: "cv_" + rid(), txt, fecha: s.fecha || today(), creado: new Date().toISOString(), sid: s.id, autor: window.dmYo ? dmYo() : "" });
      await saveClientObj(c); Q.txt = ""; closeModal(); render();
      toast(`Guardado. Te lo recordará en la ficha de ${capi(nom1(c))} y en sus próximas sesiones`);
    };
  })(A["qb-save"]);
  A["cv-mas"] = el => { S.cvTodas = S.cvTodas === el.dataset.c ? null : el.dataset.c; render(); const b = document.querySelector(".cv-mas"); if (b) b.focus({ preventScroll: true }); };
  A["cv-hecho"] = async el => {
    const cid = el.dataset.c, id = el.dataset.id;
    const enFicha = S.draft && S.draft.scope === "client" && S.draft.data && S.draft.data.id === cid;
    const c = enFicha ? S.draft.data : dmClone(S.clients[cid]); if (!c) return;
    const x = (c.conversaciones || []).find(o => o.id === id); if (!x) return;
    x.hecho = today(); x.hechoPor = window.dmYo ? dmYo() : "";
    const guardar = async () => { if (enFicha) queueSave(); else await saveClientObj(c); };
    await guardar(); if (document.querySelector("#modal .cvl")) qbShow(); render();
    toastUndo("Marcado como hecho", async () => { delete x.hecho; delete x.hechoPor; await guardar(); render(); });
  };

  /* ---------- 2 · Tendencias propias ---------- */
  const extras = () => { const v = (S.config && S.config.tendFrasesExtra) || []; return Array.isArray(v) ? v : []; };
  const existe = v => [...TEND_FRASES, ...extras()].some(x => nz(x) === nz(v));
  function chipsTend() {
    const box = [...document.querySelectorAll("#modal .qbchips")].find(b => b.querySelector('[data-act="qb-frase"][data-v="' + TEND_FRASES[0] + '"]'));
    if (!box || box.dataset.cx) return; box.dataset.cx = "1";
    box.insertAdjacentHTML("beforeend", extras().map(v => `<span class="cx-chip"><button type="button" class="chip" data-act="qb-frase" data-v="${esc(v)}">${esc(v)}</button><button type="button" class="cx-x" data-act="tf-extra-del" data-v="${esc(v)}" aria-label="Quitar «${esc(v)}» de las frases" title="Quitar de las frases">✕</button></span>`).join("")
      + `<button type="button" class="chip cx-add" data-act="tf-extra-new">＋ Añadir tendencia</button>`);
  }
  modal = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { chipsTend(); } catch (e) {} return r; }; })(modal);
  A["tf-extra-new"] = el => {
    el.outerHTML = `<span class="cx-new"><input id="tf-extra-txt" type="text" maxlength="60" placeholder="Nueva tendencia (p. ej. Rotación tibial interna)" aria-label="Nueva tendencia"><button type="button" class="btn sm primary" data-act="tf-extra-ok">Añadir</button></span>`;
    const i = $("#tf-extra-txt"); if (i) i.focus();
  };
  A["tf-extra-ok"] = async () => {
    const i = $("#tf-extra-txt"); const v = ((i && i.value) || "").trim().replace(/\s+/g, " "); if (!v) { if (i) i.focus(); return; }
    const t = $("#qb-txt"); if (t) { const cur = t.value.trim(); t.value = cur ? cur + ", " + v.charAt(0).toLowerCase() + v.slice(1) : v.charAt(0).toUpperCase() + v.slice(1); t.dispatchEvent(new Event("input", { bubbles: true })); if (S.qb) S.qb.txt = t.value; }
    if (!existe(v)) { const ok = await saveConfig({ tendFrasesExtra: [...extras(), v] }); toast(ok ? `«${v}» añadida a las frases del equipo` : "No se ha podido guardar la frase"); }
    const box = i && i.closest(".qbchips"); if (box) { delete box.dataset.cx; box.querySelectorAll(".cx-chip,.cx-add,.cx-new").forEach(x => x.remove()); chipsTend(); }
  };
  A["tf-extra-del"] = async el => {
    const v = el.dataset.v; const antes = extras(); if (!antes.includes(v)) return;
    await saveConfig({ tendFrasesExtra: antes.filter(x => x !== v) }); const box = el.closest(".qbchips");
    if (box) { delete box.dataset.cx; box.querySelectorAll(".cx-chip,.cx-add,.cx-new").forEach(x => x.remove()); chipsTend(); }
    toastUndo(`«${v}» quitada de las frases`, async () => { await saveConfig({ tendFrasesExtra: antes }); });
  };
  document.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target && ev.target.id === "tf-extra-txt") { ev.preventDefault(); A["tf-extra-ok"](); } });

  /* ---------- enganche ---------- */
  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { pintarCaja(); } catch (e) { console.error(e); } return r; }; })(render);
})();
