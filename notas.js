/* ============================================================
   DE MOVEMENT book · notas.js — notas rápidas del cliente
   Cliente.notasRapidas = [{id, txt, donde:"ficha"|"ses", hasta:"AAAA-MM-DD"|"", fecha, autor, editada}]
   - «En su ficha»: fila «Notas» en la tarjeta del cliente. Fija (siempre) o hasta una fecha
     (después deja de verse, pero no se borra).
   - «Al diseñar»: recuadro «Para las sesiones de…» al abrir Diseñar en sus sesiones aún sin hacer,
     hasta que se marca «Solucionado». También se ve en la tarjeta del cliente.
   - Aviso `.nt-pop` cada vez que se abre al cliente (ficha o sesión sin hacer) con todas sus notas vigentes y las «para varios»:
     sale hasta «Solucionado» (`nt-ok` → `resuelta` {fecha, por}, con Deshacer) o hasta su fecha.
   Tocar una nota → editar, cambiar de tipo o borrar (con Deshacer).
   Se carga tras nueva.js y antes de arrastre.js. Quitarlo de index.html lo revierte (los datos quedan).
   ============================================================ */
(function () {
  if (typeof S === "undefined" || typeof A === "undefined") return;

  const coarse = () => matchMedia("(pointer:coarse)").matches;
  const nom1 = c => { const s = String((c && c.nombre) || "").split(" ")[0] || "el cliente"; return s.charAt(0) + s.slice(1).toLowerCase(); };
  const hoy = () => today();
  const vigente = x => !x.resuelta && (x.donde === "ses" || !x.hasta || x.hasta >= hoy());
  const notas = (c, donde) => (Array.isArray(c && c.notasRapidas) ? c.notasRapidas : []).filter(x => vigente(x) && (!donde || x.donde === donde));
  const DUR = [["siempre", "Hasta solucionarlo"], ["7", "1 semana"], ["14", "2 semanas"], ["30", "1 mes"], ["fecha", "Hasta…"]];
  const IC_NT = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
  const IC_PIN = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.8V4h6v6.8l3 3.2H6z"/></svg>`;
  const IC_CAL = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></svg>`;
  const IC_SES = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 6.5h11M6.5 17.5h11M4 9v6M20 9v6M2 11v2M22 11v2"/></svg>`;

  const etiqueta = x => x.donde === "ses" ? `<span class="nt-t s">${IC_SES}Al diseñar</span>`
    : x.hasta ? `<span class="nt-t h">${IC_CAL}hasta ${esc(fmt(x.hasta))}</span>` : `<span class="nt-t f">${IC_PIN}Fija</span>`;
  const quien = x => [x.fecha ? fmt(x.fecha) : "", x.autor || ""].filter(Boolean).join(" · ");

  /* ---------- estilos ---------- */
  const st = document.createElement("style"); st.id = "nt-css";
  st.textContent = `
  .cx-r.cx-nt{align-items:flex-start}
  .cx-nt > .cx-l{min-height:32px}
  .nt-l{flex:1 1 220px;max-width:680px;min-width:0;display:grid;gap:4px;align-items:start}
  .nt-i{display:flex;flex-direction:column;align-items:flex-start;gap:4px;width:100%;text-align:left;font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-left:4px solid var(--accent);border-radius:12px;padding:8px 8px;cursor:pointer;min-height:44px}
  .nt-i.h{border-left-color:var(--warn,#B45309)}
  .nt-i.s{border-left-color:var(--ok,#0F6E56)}
  .nt-i:hover{border-color:color-mix(in srgb,var(--accent) 45%,var(--line))}
  .nt-i p{margin:0;font-size:15px;font-weight:600;line-height:1.35;overflow-wrap:anywhere;white-space:pre-wrap}
  .nt-m{display:flex;flex-wrap:wrap;gap:4px;align-items:center;font-size:13px;color:var(--muted)}
  .nt-t{display:inline-flex;align-items:center;gap:4px;font-size:13px;font-weight:700}
  .nt-t.f{color:var(--accent)}
  .nt-t.h{color:color-mix(in srgb,var(--warn,#B45309) 85%,var(--ink))}
  .nt-t.s{color:color-mix(in srgb,var(--ok,#0F6E56) 85%,var(--ink))}
  .nt-adds{display:flex;flex-wrap:wrap;gap:4px 8px}
  /* recuadro en Diseñar */
  .nt-ses{background:color-mix(in srgb,var(--ok,#0F6E56) 8%,var(--surface));border:1px solid color-mix(in srgb,var(--ok,#0F6E56) 35%,var(--line));border-left:5px solid var(--ok,#0F6E56);border-radius:12px;padding:12px 12px;margin:0 0 12px}
  .nt-sh{display:flex;align-items:center;gap:8px;font-size:15px;color:var(--ink)}
  .nt-sh small{color:var(--muted);font-weight:600}
  .nt-sh .spacer{flex:1}
  .nt-ses ul{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:8px}
  .nt-ses li{display:flex;gap:8px;align-items:center;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:8px 8px 8px 12px}
  .nt-sb{flex:1;min-width:0;text-align:left;font:inherit;color:inherit;background:transparent;border:0;padding:4px 0;cursor:pointer;min-height:44px}
  .nt-ses li p{margin:0;font-size:15px;font-weight:650;line-height:1.35;overflow-wrap:anywhere;white-space:pre-wrap}
  .nt-ses li small{display:block;margin-top:4px;color:var(--muted);font-size:13px}
  .nt-ses li .btn{flex:none}
  .nt-ay{margin:12px 0 0;font-size:13px;line-height:1.4;color:var(--muted)}
  /* aviso al abrir al cliente */
  .nt-pop .avi-l > :is(.avi-d,.nt-c){display:flex;align-items:center;gap:8px;border:0;border-radius:0;background:none;padding:8px 0} .nt-pop .avi-l > * + *{border-top:1px solid var(--line)!important} .nt-pop .avi-d > div{flex:1;min-width:0} .nt-pop .nt-c p{font-weight:400}
  /* hoja */
  .nt-hoja h2{margin:0 0 12px}
  #nt-txt{width:100%;font:inherit;font-size:17px;line-height:1.4;padding:8px 12px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);resize:vertical;box-sizing:border-box;min-height:88px}
  .nt-sub{font-size:13px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.03em;margin:12px 0 8px}
  .nt-dn{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .nt-op{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:8px 12px;cursor:pointer;min-height:64px}
  .nt-op b{font-size:15px}
  .nt-op small{font-size:13px;color:var(--muted);line-height:1.3}
  .nt-op[aria-pressed="true"]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 8%,var(--surface));box-shadow:0 0 0 1px var(--accent) inset}
  .nt-du{display:flex;flex-wrap:wrap;gap:4px;align-items:center}
  .nt-du .chip{min-height:36px}
  #modal .nt-du .chip[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:#fff}
  #nt-fecha{min-height:40px;font:inherit;font-size:17px;padding:4px 8px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink)}
  .nt-pie{display:flex;gap:8px;align-items:center;margin-top:16px}
  .nt-pie .spacer{flex:1}
  #modal .nt-pie .btn.nt-del{color:var(--bad,#B42318)}
  @media (max-width:400px){.nt-dn{grid-template-columns:1fr}.nt-op{min-height:56px}}
  @media (max-width:1024px),(pointer:coarse){.nt-du .chip{min-height:44px}#nt-fecha{min-height:44px}.nt-ses li .btn{min-height:44px}}
  `;
  document.head.appendChild(st);

  /* ---------- guardar en el cliente ---------- */
  function cliente(cid) {
    const enFicha = S.draft && S.draft.scope === "client" && S.draft.data && S.draft.data.id === cid;
    const c = enFicha ? S.draft.data : dmClone(S.clients[cid]);
    const guardar = async () => { if (!c) return; if (enFicha) { S.clients[cid] = c; queueSave(); } else await saveClientObj(c); };
    return { c, guardar };
  }
  const cidActual = () => {
    if (S.view === "cliente" && S.draft && S.draft.scope === "client" && S.draft.data) return S.draft.data.id;
    if (S.view === "sesion" && S.draft && S.draft.scope === "session" && S.draft.data) return S.draft.data.clientId;
    return null;
  };

  A["nt-todas"] = el => { S.ntTodas = S.ntTodas === el.dataset.c ? null : el.dataset.c; filaFicha(); const b = document.querySelector('[data-act="nt-todas"]'); if (b) b.focus({ preventScroll: true }); };
  /* ---------- fila «Notas» en la tarjeta del cliente ---------- */
  function filaFicha() {
    if (S.view !== "cliente") return; const m = document.getElementById("main"); if (!m) return;
    const c = S.draft && S.draft.scope === "client" && S.draft.data; if (!c) return;
    const box = m.querySelector(":scope > .head .cx"); if (!box) return;
    const L = notas(c).sort((a, b) => (a.donde === "ses") - (b.donde === "ses") || (!!a.hasta) - (!!b.hasta) || String(b.fecha || "").localeCompare(String(a.fecha || "")));
    const corta = L.length > 4 && S.ntTodas !== c.id; // en la ficha se ven 3; el resto, con «Ver N más» (no se guarda)
    const html = `<span class="cx-l">${IC_NT}Notas</span><div class="nt-l">${(corta ? L.slice(0, 3) : L).map(x => `<button type="button" class="nt-i ${x.donde === "ses" ? "s" : x.hasta ? "h" : "f"}" data-act="nt-ed" data-id="${esc(x.id)}" aria-label="Editar nota: ${esc(x.txt)}"><p>${esc(x.txt)}</p><span class="nt-m">${etiqueta(x)}<span>${esc(quien(x))}</span></span></button>`).join("")}${window.DMcom ? DMcom.fichaHtml(c) : ""}<span class="nt-adds">${L.length > 4 ? `<button type="button" class="cx-lnk" data-act="nt-todas" data-c="${esc(c.id)}" aria-expanded="${!corta}">${corta ? `Ver ${L.length - 3} más` : "Ver menos"}</button>` : ""}<button type="button" class="cx-lnk nt-add" data-act="nt-new">+ Nota</button>${window.DMcom ? `<button type="button" class="cx-lnk nt-add" data-act="cm-new" data-cid="${esc(c.id)}">+ Para varios clientes</button>` : ""}</span></div>`;
    let fila = box.querySelector(":scope > .cx-nt");
    if (!fila) { fila = document.createElement("div"); fila.className = "cx-r cx-nt"; box.appendChild(fila); }
    if (fila.innerHTML !== html) fila.innerHTML = html;
  }

  /* ---------- recuadro en Diseñar ---------- */
  function cajaSesion() {
    const m = document.getElementById("main"); if (!m) return;
    m.querySelectorAll(".nt-ses").forEach(x => x.remove());
    if (S.view !== "sesion" || S.mode !== "disenar" || !S.draft || S.draft.scope !== "session" || S.draft.data.estado === "hecha") return;
    const c = S.clients[S.draft.data.clientId]; const L = notas(c, "ses"); const X = window.DMcom ? DMcom.sesItems(c) : { n: 0, html: "" }; if (!L.length && !X.n) return;
    const sec = document.createElement("section"); sec.className = "nt-ses"; sec.setAttribute("role", "note"); sec.setAttribute("aria-label", "Notas para sus sesiones");
    sec.innerHTML = `<div class="nt-sh">${IC_NT}<b>Para las sesiones de ${esc(nom1(c))}</b><small>· ${L.length + X.n}</small><span class="spacer"></span><button type="button" class="cx-lnk" data-act="nt-new" data-d="ses">+ Nota</button></div>
      <ul>${L.map(x => `<li><button type="button" class="nt-sb" data-act="nt-ed" data-id="${esc(x.id)}" aria-label="Cambiar nota: ${esc(x.txt)}"><p>${esc(x.txt)}</p><small>${esc(quien(x))} · tocar para cambiar</small></button><button type="button" class="btn sm" data-act="nt-ok" data-id="${esc(x.id)}" aria-label="Solucionado: ${esc(x.txt)}">Solucionado</button></li>`).join("")}${X.html}</ul>`;
    const caja = document.getElementById("vd-not"); if (caja) { const av = caja.querySelector("#vd-av"); if (av) av.before(sec); else caja.append(sec); return; } // Diseñar: dentro de «Notas a tener en cuenta»
    const ancla = m.querySelector(":scope > .stack");
    if (ancla) ancla.before(sec); else { const h = m.querySelector(":scope > .head"); if (h) h.after(sec); else m.prepend(sec); }
  }

  /* ---------- hoja para escribir / cambiar ---------- */
  function hoja() {
    const n = S.nt; if (!n) return; const c = (S.draft && S.draft.scope === "client" && S.draft.data && S.draft.data.id === n.cid) ? S.draft.data : S.clients[n.cid]; if (!c) return;
    const nombre = nom1(c);
    const html = `<div class="nt-hoja"><h2>${n.id ? "Cambiar nota" : "Nota rápida"} · ${esc(nombre)}</h2>
      <textarea id="nt-txt" rows="3" maxlength="300" aria-label="Texto de la nota" placeholder="Ej.: prefiere que no le corrijan delante de otros · esta semana duerme poco por el bebé">${esc(n.txt || "")}</textarea>
      <div class="nt-sub">¿Dónde la quieres ver?</div>
      <div class="nt-dn" role="group" aria-label="Dónde se ve la nota">
        <button type="button" class="nt-op" data-act="nt-donde" data-v="ficha" aria-pressed="${n.donde === "ficha"}"><b>En su ficha</b><small>En su tarjeta, hasta que se solucione o hasta una fecha</small></button>
        <button type="button" class="nt-op" data-act="nt-donde" data-v="ses" aria-pressed="${n.donde === "ses"}"><b>Al diseñar</b><small>También en sus sesiones, hasta que se solucione</small></button>
      </div>
      ${n.donde === "ficha" ? `<div class="nt-sub">¿Cuánto tiempo?</div><div class="nt-du" role="group" aria-label="Cuánto tiempo">${DUR.map(([v, l]) => `<button type="button" class="chip" data-act="nt-dur" data-v="${v}" aria-pressed="${n.dur === v}">${l}</button>`).join("")}${n.dur === "fecha" ? `<input type="date" id="nt-fecha" aria-label="Hasta qué día" min="${hoy()}" value="${esc(n.fecha || addDays(hoy(), 7))}">` : ""}</div>` : ""}
      <p class="nt-ay">Saltará un aviso cada vez que se abra al cliente, hasta que alguien pulse «Solucionado»${n.donde === "ficha" && n.dur !== "siempre" ? " o pase la fecha" : ""}.</p>
      <div class="nt-pie">${n.id ? `<button type="button" class="btn nt-del" data-act="nt-borrar" data-id="${esc(n.id)}">Borrar</button>` : `<button type="button" class="btn" data-act="modal-close">Cancelar</button>`}<span class="spacer"></span><button type="button" class="btn primary" data-act="nt-save">Guardar</button></div></div>`;
    const abierta = document.querySelector("#modal .nt-hoja");
    if (abierta) { const box = abierta.parentElement; box.innerHTML = html; }
    else modal(html);
    const t = document.getElementById("nt-txt");
    if (t && !coarse() && !n.yaFoco) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); n.yaFoco = true; }
  }
  const guardaTxt = () => { const t = document.getElementById("nt-txt"); if (t && S.nt) S.nt.txt = t.value; const f = document.getElementById("nt-fecha"); if (f && S.nt) S.nt.fecha = f.value; };

  A["nt-new"] = el => {
    const cid = cidActual(); if (!cid) return;
    S.nt = { cid, id: null, txt: "", donde: (el && el.dataset.d) || (S.view === "sesion" ? "ses" : "ficha"), dur: "siempre", fecha: "" };
    hoja();
  };
  A["nt-ed"] = el => {
    const cid = cidActual(); if (!cid) return; const { c } = cliente(cid);
    const x = ((c && c.notasRapidas) || []).find(o => o.id === el.dataset.id); if (!x) return;
    S.nt = { cid, id: x.id, txt: x.txt, donde: x.donde, dur: x.hasta ? "fecha" : "siempre", fecha: x.hasta || "" };
    hoja();
  };
  A["nt-donde"] = el => { guardaTxt(); S.nt.donde = el.dataset.v; hoja(); };
  A["nt-dur"] = el => { guardaTxt(); S.nt.dur = el.dataset.v; if (el.dataset.v === "fecha" && !S.nt.fecha) S.nt.fecha = addDays(hoy(), 7); hoja(); if (el.dataset.v === "fecha") { const f = document.getElementById("nt-fecha"); if (f && !coarse()) f.focus(); } };
  A["nt-save"] = async () => {
    guardaTxt(); const n = S.nt; if (!n) return;
    const txt = String(n.txt || "").trim(); if (!txt) { falla("#nt-txt", "Escribe la nota"); return; }
    let hasta = "";
    if (n.donde === "ficha" && n.dur !== "siempre") {
      hasta = n.dur === "fecha" ? (n.fecha || "") : addDays(hoy(), +n.dur);
      if (!hasta || hasta < hoy()) { falla("#nt-fecha", "Elige un día de hoy en adelante"); return; }
    }
    const { c, guardar } = cliente(n.cid); if (!c) return;
    const L = (c.notasRapidas ||= []);
    let x = n.id && L.find(o => o.id === n.id);
    if (x) Object.assign(x, { txt, donde: n.donde, hasta, editada: new Date().toISOString() });
    else { x = { id: "nt_" + rid(), txt, donde: n.donde, hasta, fecha: hoy(), autor: window.dmYo ? dmYo() : "" }; L.push(x); }
    await guardar(); S.nt = null; closeModal(); render();
    toast(n.donde === "ses" ? `Guardada. Te saldrá al diseñar las sesiones de ${nom1(c)}` : hasta ? `Guardada en su ficha hasta el ${fmt(hasta)}` : "Guardada en su ficha");
  };
  A["nt-borrar"] = async el => {
    const cid = (S.nt && S.nt.cid) || cidActual(); if (!cid) return; const { c, guardar } = cliente(cid); if (!c) return;
    const L = c.notasRapidas || []; const i = L.findIndex(o => o.id === el.dataset.id); if (i < 0) return;
    const [x] = L.splice(i, 1); await guardar();
    if (document.querySelector("#modal .nt-hoja")) { S.nt = null; closeModal(); }
    render();
    toastUndo("Nota borrada", async () => { const r = cliente(cid); if (!r.c) return; (r.c.notasRapidas ||= []).splice(Math.min(i, r.c.notasRapidas.length), 0, x); await r.guardar(); render(); });
  };
  document.addEventListener("keydown", ev => {
    if (ev.key === "Enter" && (ev.metaKey || ev.ctrlKey) && ev.target && ev.target.id === "nt-txt") { ev.preventDefault(); A["nt-save"](); }
  });

  /* ---------- solucionado (se guarda quién y cuándo; deja de verse) ---------- */
  A["nt-ok"] = async el => {
    const cid = el.dataset.cid || (document.querySelector("#modal .nt-pop") && ctxCid) || cidActual(); if (!cid) return; const { c, guardar } = cliente(cid); if (!c) return;
    const x = (c.notasRapidas || []).find(o => o.id === el.dataset.id); if (!x) return;
    x.resuelta = { fecha: hoy(), por: window.dmYo ? dmYo() : "" }; await guardar(); render(); repintaPop();
    toastUndo("Nota solucionada", async () => { const r = cliente(cid); const y = r.c && (r.c.notasRapidas || []).find(o => o.id === x.id); if (!y) return; delete y.resuelta; await r.guardar(); render(); });
  };
  /* ---------- aviso al abrir al cliente ----------
     Salta cada vez que se entra en él (ficha o sesión sin hacer), hasta «Solucionado» o su fecha. Pasar de su ficha a su sesión,
     de Diseñar a Registrar o de un compañero DUO al otro no lo repite: para eso `ctx` guarda los clientes con los que se está. */
  let ctx = new Set(), ctxCid = "", tPop = 0;
  const itemsPop = c => ({ L: notas(c), com: window.DMcom ? DMcom.fichaHtml(c) : "" });
  function popHtml(c) {
    const { L, com } = itemsPop(c); if (!L.length && !com) return "";
    const n = L.length + (com.match(/class="nt-c"/g) || []).length;
    return `<div class="avi-v nt-pop${aviNuevo("nota:" + c.id + ":" + L.map(x => x.id).join("+") + n)}">${aviT("note", `${n > 1 ? `${n} notas` : "Nota"} de ${esc(nom1(c))}`)}
      <div class="avi-l">${L.map(x => `<div class="avi-d"><div><p>${esc(x.txt)}</p><span class="nt-m">${etiqueta(x)}<span>${esc(quien(x))}</span></span></div><button type="button" class="avi-e" data-act="nt-ok" data-id="${esc(x.id)}">Solucionado</button></div>`).join("")}${com}</div>
      <div class="avi-b"><button type="button" class="btn primary" data-act="modal-close">Visto, recuérdamelo</button></div></div>`;
  }
  const deCid = cid => S.draft && S.draft.scope === "client" && S.draft.data.id === cid ? S.draft.data : S.clients && S.clients[cid];
  let ultPop = "";
  function repintaPop() { const p = document.querySelector("#modal .nt-pop"); if (!p) return; const c = deCid(ctxCid); const h = c ? popHtml(c) : ""; if (h === ultPop) return; ultPop = h; if (h) p.outerHTML = h; else closeModal(); }
  const aMedias = () => registrando() && (S.draft.data.bloques || []).some(b => (b.items || []).some(i => i.hecho));
  function saltaPop() {
    const cid = cidActual(); if (!cid || cid !== ctxCid) return; const c = deCid(cid); if (!c) return; if (aMedias()) { ctx.delete(cid); return; }
    const mo = document.getElementById("modal"); if (!mo) return; if (mo.innerHTML.trim()) { tPop = setTimeout(saltaPop, 700); return; }
    const h = popHtml(c); if (h) { ultPop = h; modal(h); }
  }
  function vigilaCliente() {
    const cid = cidActual(); if (!cid) { if (!["cliente", "sesion", "valoracion"].includes(S.view)) { ctx.clear(); ctxCid = ""; clearTimeout(tPop); } return; }
    const leida = S.vhNota === cid; S.vhNota = ""; if (leida) { ctx.clear(); ctx.add(cid); ctxCid = cid; clearTimeout(tPop); return; } // la acaba de leer en la tarjeta «Siguiente» de Hoy
    if (S.view === "sesion" && S.draft.data.estado === "hecha" && !ctx.has(cid)) return; // una sesión ya hecha es para consultar
    if (ctx.has(cid)) { ctxCid = cid; return; }
    if (aMedias()) return; // sesión ya empezada: espera a que termine
    const du = S.view === "sesion" && S.draft.data.duo; const p = du && S.sessions[du.sid]; if (!(p && ctx.has(p.clientId))) ctx.clear();
    ctx.add(cid); ctxCid = cid; clearTimeout(tPop); tPop = setTimeout(saltaPop, 250);
  }

  /* ---------- enganche ---------- */
  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { filaFicha(); cajaSesion(); vigilaCliente(); repintaPop(); } catch (e) { console.error(e); } return r; }; })(render);
  // textos de todo lo que sigue sin «Solucionado» o «Hecho» (lo usan el filtro de Clientes y el buscador)
  const pendientes = c => [...notas(c).map(x => x.txt), ...(window.DMcom ? DMcom.deCliente(c).map(x => x.txt) : [])];
  window.DMnotas = { notas, pendientes };
})();
