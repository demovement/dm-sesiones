/* calendario.js — calendario de entrenos hechos (tras compartidos.js, antes de arrastre.js).
   1. Hoy: el bloque de la semana (`.hsec-week`) lleva arriba «Semana / Mes» (`.eh-sw`, `eh-vista`; se recuerda en este dispositivo,
      localStorage `dm-eh-vista`). En «Mes» se cambia por la tarjeta `.eh-eq`: entrenos hechos de todos los clientes que se están mirando
      (respeta «Clientes de» de book.js y, en compartidos, quién dio la sesión). Un mes a la vez; pestañas con 3 meses
      y flechas para saltar al trimestre anterior. Tocar un día saca la lista y desde ahí se abre la sesión.
   2. Ficha › Sesiones: tarjeta `.eh-cli` con lo mismo de ese cliente (los 3 meses juntos en pantalla ancha, uno en el móvil).
      Tocar un día abre directamente la sesión registrada; si ese día hay varias, sale la lista.
   Solo lee: cuenta sesiones con estado «hecha» por su `fecha`. No guarda nada. Sábado y domingo solo salen si hay algún entreno.
   Estado en `S.eh` = {eq, cli}: {tri (0 = los últimos 3 meses, -1 = los 3 anteriores…), mes "AAAA-MM", dia}. Quitarlo de index.html lo revierte. */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined") return;
  const pad = x => String(x).padStart(2, "0");
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const DS = ["L", "M", "X", "J", "V", "S", "D"];
  const pl = (k, uno, varios) => `${k} ${k === 1 ? uno : varios}`;
  const mesMas = (m, k) => { const [y, x] = m.split("-").map(Number); const d = new Date(y, x - 1 + k, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
  const nomMes = m => MESES[+m.slice(5) - 1];
  const diaSem = f => (new Date(f + "T12:00:00").getDay() + 6) % 7; // 0 = lunes
  const nuevo = () => ({ tri: 0, mes: today().slice(0, 7), dia: "" });
  S.eh = S.eh || { eq: nuevo(), cli: nuevo(), cid: "" };
  const meses3 = E => { const u = mesMas(today().slice(0, 7), E.tri * 3); return [mesMas(u, -2), mesMas(u, -1), u]; };

  /* ---------- datos ---------- */
  const hechas = () => Object.values(S.sessions || {}).filter(s => s.estado === "hecha" && s.fecha && S.clients[s.clientId]);
  function delEquipo() { // las de los clientes que se están mirando en Hoy
    const quien = window.dmVer ? dmVer() : ""; const vis = window.DMcomp2 && DMcomp2.visible;
    const f = () => hechas().filter(s => !vis || vis(s, quien));
    return (window.DMscope ? DMscope(f) : f)();
  }
  const agrupa = L => { const o = {}; L.forEach(s => { (o[s.fecha] = o[s.fecha] || []).push(s); }); return o; };
  const nombre = s => (S.clients[s.clientId] || {}).nombre || "Cliente";

  /* ---------- piezas ---------- */
  function mesHtml(k, m, porDia, finde, E, max) {
    const [y, x] = m.split("-").map(Number); const nd = new Date(y, x, 0).getDate(); const t = today(); const cols = finde ? 7 : 5;
    let h = ""; let primero = true;
    for (let d = 1; d <= nd; d++) {
      const f = `${m}-${pad(d)}`; const w = diaSem(f); if (w >= cols) continue;
      const pos = primero ? ` style="grid-column:${w + 1}"` : ""; primero = false;
      const L = porDia[f] || []; const n = L.length;
      if (!n) { h += `<span class="eh-d${f === t ? " hoy" : ""}${f > t ? " fut" : ""}"${pos}><span class="eh-n">${d}</span></span>`; continue; }
      const nombres = k === "eq" ? L.map(nombre).sort((a, b) => a.localeCompare(b, "es")) : [];
      const niv = k === "eq" ? Math.max(1, Math.ceil(n / max * 4)) : 4;
      h += `<button type="button" class="eh-d si n${niv}${f === t ? " hoy" : ""}"${pos} data-act="eh-dia" data-k="${k}" data-f="${f}" aria-pressed="${E.dia === f}" aria-label="${d} de ${nomMes(m)}: ${pl(n, "entreno", "entrenos")}">
        <span class="eh-n">${d}</span>${k === "eq" ? `<b class="eh-c">${n}</b><span class="eh-ns">${nombres.slice(0, n > 4 ? 3 : 4).map(x => `<i>${esc(x)}</i>`).join("")}${n > 4 ? `<em>+${n - 3} más</em>` : ""}</span>` : `<b class="eh-c">${n > 1 ? n : "✓"}</b>`}</button>`;
    }
    return `<div class="eh-g" style="--c:${cols}"><div class="eh-w" aria-hidden="true">${DS.slice(0, cols).map(x => `<span>${x}</span>`).join("")}</div><div class="eh-ds">${h}</div></div>`;
  }
  function listaDia(k, E, porDia) {
    const L = (porDia[E.dia] || []).slice().sort((a, b) => nombre(a).localeCompare(nombre(b), "es")); if (!L.length) return "";
    const largo = new Date(E.dia + "T12:00:00").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
    return `<div class="eh-l"><h3>${esc(largo)} <small>${pl(L.length, "entreno", "entrenos")}</small></h3>${L.map(s => {
      const por = s.registradaPor ? `Con ${s.registradaPor}` : "";
      const sub = [k === "eq" ? sesTitle(s) : "", por].filter(Boolean).join(" · ");
      return `<button type="button" class="eh-r" data-act="open-session" data-id="${esc(s.id)}" data-mode="disenar"><span class="t"><b>${esc(k === "eq" ? nombre(s) : sesTitle(s))}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span><span class="go" aria-hidden="true">›</span></button>`;
    }).join("")}</div>`;
  }
  /* «Semana / Mes» en Hoy */
  const LSV = "dm-eh-vista"; const vista = () => { try { return localStorage.getItem(LSV) === "mes" ? "mes" : "semana"; } catch (e) { return S.eh.vista || "semana"; } };
  const cambio = () => `<div class="eh-sw" role="group" aria-label="Ver el calendario por">${[["semana", "Semana"], ["mes", "Mes"]].map(([v, l]) => `<button type="button" data-act="eh-vista" data-v="${v}" aria-pressed="${vista() === v}">${l}</button>`).join("")}</div>`;
  A["eh-vista"] = el => {
    const v = el.dataset.v; S.eh.vista = v; try { localStorage.setItem(LSV, v); } catch (e) {} const y = scrollY; render(); scrollTo(0, y);
    const b = document.querySelector(`#main .eh-sw [data-v="${v}"]`); if (b) b.focus({ preventScroll: true });
  };
  function tarjeta(k, L) {
    const E = S.eh[k]; const M = meses3(E); if (!M.includes(E.mes)) E.mes = M[2]; if (E.dia && !M.includes(E.dia.slice(0, 7))) E.dia = "";
    const enV = L.filter(s => M.includes(s.fecha.slice(0, 7))); const porDia = agrupa(enV);
    const cuenta = m => enV.filter(s => s.fecha.slice(0, 7) === m); const delMes = cuenta(E.mes);
    const finde = (k === "eq" ? delMes : enV).some(s => diaSem(s.fecha) > 4); const max = Math.max(1, ...Object.values(porDia).map(x => x.length));
    const antes = L.some(s => s.fecha.slice(0, 7) < M[0]); const cl = new Set(delMes.map(s => s.clientId)).size;
    const res = k === "eq" ? `<b class="num">${delMes.length}</b> ${delMes.length === 1 ? "entreno" : "entrenos"} de <b class="num">${cl}</b> ${cl === 1 ? "cliente" : "clientes"} en ${nomMes(E.mes)}`
      : `<b class="num">${enV.length}</b> ${enV.length === 1 ? "entreno" : "entrenos"} en estos 3 meses`;
    const mov = (d, on, lab, tx) => `<button type="button" class="eh-m" data-act="eh-tri" data-k="${k}" data-d="${d}" aria-label="${lab}" title="${lab}" ${on ? "" : "disabled"}>${tx}</button>`;
    const pest = `<div class="eh-p">${mov(-1, antes, "3 meses anteriores", "‹")}<div class="eh-ms" role="group" aria-label="Mes">${M.map(m => `<button type="button" data-act="eh-mes" data-k="${k}" data-m="${m}" aria-pressed="${m === E.mes}" aria-label="${nomMes(m)}: ${pl(cuenta(m).length, "entreno", "entrenos")}"><span class="lg">${nomMes(m)}</span><span class="ct">${nomMes(m).slice(0, 3)}</span><small class="num">${cuenta(m).length}</small></button>`).join("")}</div>${mov(1, E.tri < 0, "3 meses siguientes", "›")}</div>`;
    const cal = k === "eq" ? mesHtml(k, E.mes, porDia, finde, E, max)
      : `<div class="eh-3">${M.map(m => `<div class="eh-uno${m === E.mes ? " sel" : ""}"><h3>${nomMes(m)} <small class="num">${cuenta(m).length}</small></h3>${mesHtml(k, m, porDia, finde, E, max)}</div>`).join("")}</div>`;
    const visto = k === "eq" && E.dia.slice(0, 7) !== E.mes ? "" : listaDia(k, E, porDia);
    return `<section class="card eh ${k === "eq" ? "eh-eq" : "eh-cli"}" data-k="${k}">${k === "eq" ? cambio() : ""}<h2>Entrenos hechos</h2><p class="eh-s">${res}</p>${pest}${cal}${visto || (enV.length ? `<p class="eh-h">Toca un día marcado para ${k === "eq" ? "ver quién entrenó" : "abrir esa sesión"}.</p>` : `<p class="eh-h">No hay entrenos registrados en estos 3 meses.</p>`)}</section>`;
  }
  const html = k => tarjeta(k, k === "eq" ? delEquipo() : hechas().filter(s => s.clientId === S.eh.cid));

  /* ---------- acciones: solo se repinta la tarjeta ---------- */
  function repinta(k, foco) {
    const el = document.querySelector(`#main .eh[data-k="${k}"]`); if (!el) return;
    el.outerHTML = html(k); const b = foco && document.querySelector(`#main .eh[data-k="${k}"] ${foco}`); if (b) b.focus({ preventScroll: true });
  }
  A["eh-mes"] = el => { const { k, m } = el.dataset; S.eh[k].mes = m; S.eh[k].dia = ""; repinta(k, `[data-m="${m}"]`); };
  A["eh-tri"] = el => { const { k, d } = el.dataset; const E = S.eh[k]; E.tri = Math.min(0, E.tri + +d); E.mes = meses3(E)[2]; E.dia = ""; repinta(k, `[data-m="${E.mes}"]`); };
  const abrir = id => { go("sesion", { id, mode: "registrar" }); window.scrollTo(0, 0); };
  A["eh-dia"] = el => { const { k, f } = el.dataset; const E = S.eh[k];
    if (k === "cli") { const L = hechas().filter(s => s.clientId === S.eh.cid && s.fecha === f); if (L.length === 1) return abrir(L[0].id); } // un entreno: se abre; si hay varios, sale la lista
    E.dia = E.dia === f ? "" : f; repinta(k, `[data-f="${f}"]`);
    const l = E.dia && document.querySelector(`#main .eh[data-k="${k}"] .eh-l`); if (l && l.getBoundingClientRect().top > innerHeight - 160) l.scrollIntoView({ block: "center", behavior: "smooth" }); };

  /* ---------- dónde sale ---------- */
  if (typeof viewHoy === "function") viewHoy = (function (prev) {
    return function (...a) {
      const h = prev.apply(this, a);
      try {
        const i = h.indexOf('<section class="card hsec hsec-week'); if (i < 0) return h;
        if (vista() === "mes") { const f = h.indexOf("</section>", i) + 10; return h.slice(0, i) + html("eq") + h.slice(f); }
        const j = h.indexOf(">", i) + 1; return h.slice(0, j) + cambio() + h.slice(j);
      } catch (e) { console.error("calendario.js", e); return h; }
    };
  })(viewHoy);
  function ficha() {
    const m = document.getElementById("main"); if (!m) return; let el = m.querySelector(".eh-cli");
    const c = S.view === "cliente" && S.draft && S.draft.scope === "client" ? S.draft.data : null; if (!c) { if (el) el.remove(); return; }
    if (S.eh.cid !== c.id) { S.eh.cid = c.id; S.eh.cli = nuevo(); if (el) { el.remove(); el = null; } }
    const tabs = m.querySelector(":scope > .fx-tabs");
    if (!el) { const T = document.createElement("template"); T.innerHTML = html("cli"); el = T.content.firstElementChild; const g = m.querySelector(":scope > .fgrid"); if (g) g.prepend(el); else if (tabs) tabs.after(el); else m.appendChild(el); } // dentro de la cuadrícula de la pestaña Sesiones
    el.classList.toggle("fx-off", !!tabs && (S.fxTab || "res") !== "ses");
  }
  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { ficha(); } catch (e) { console.error("calendario.js", e); } return r; }; })(render);
  if (A["fx-tab"]) A["fx-tab"] = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { ficha(); } catch (e) { console.error("calendario.js", e); } return r; }; })(A["fx-tab"]);

  /* ---------- estilos ---------- */
  const st = document.createElement("style"); st.id = "eh-css";
  st.textContent = `
  .eh{margin-top:12px} .eh-cli{margin-bottom:16px;padding:12px 16px} .stack > .eh{margin-top:0}
  .eh-sw{display:inline-flex;gap:4px;padding:4px;margin:0 0 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface-2)}
  .eh-sw button{min-height:44px;min-width:92px;padding:4px 16px;border:0;border-radius:8px;background:transparent;color:var(--muted);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  .eh-sw button[aria-pressed="true"]{background:var(--surface);color:var(--accent);box-shadow:0 0 0 1px var(--line)}
  .eh-ms .ct{display:none} @media (max-width:480px){ .eh-ms .lg{display:none!important} .eh-ms .ct{display:inline-block} }
  .eh.fx-off{display:none!important}
  .eh h2{margin:0}
  .eh-s{margin:4px 0 12px;font-size:15px;color:var(--muted)} .eh-s b{color:var(--ink)}
  .eh-p{display:flex;align-items:center;gap:4px;margin:0 0 8px;max-width:560px}
  .eh-m{flex:none;width:44px;height:44px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:20px;cursor:pointer}
  .eh-ms{flex:1;min-width:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
  .eh-ms button{min-width:0;min-height:44px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:0 4px;padding:4px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  .eh-ms button span::first-letter,.eh-uno h3::first-letter,.eh-l h3::first-letter{text-transform:uppercase}
  .eh-ms button span{display:inline-block}
  .eh-ms button small{font-size:13px;color:var(--muted)}
  .eh-ms button[aria-pressed="true"]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent);color:var(--accent)}
  .eh-w,.eh-ds{display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:4px}
  .eh-w span{text-align:center;font-size:13px;font-weight:700;color:var(--muted);padding:0 0 4px}
  .eh-d{position:relative;box-sizing:border-box;min-width:0;min-height:48px;margin:0;padding:4px;border:1px solid var(--line);border-radius:12px;background:transparent;color:var(--muted);font:inherit;text-align:left;display:flex;flex-wrap:wrap;align-content:flex-start;justify-content:space-between;gap:0 4px}
  .eh-d.fut{border-style:dashed}
  .eh-d.hoy{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
  .eh-n{font-size:13px;font-weight:600;line-height:1.3;font-variant-numeric:tabular-nums}
  .eh-d.si{cursor:pointer;color:var(--ink);border-color:color-mix(in srgb,var(--ok) 45%,var(--line));background:color-mix(in srgb,var(--ok) var(--v),var(--surface))}
  .eh-d.n1{--v:9%}.eh-d.n2{--v:15%}.eh-d.n3{--v:22%}.eh-d.n4{--v:30%}
  .eh-d.si[aria-pressed="true"]{outline:2px solid var(--ink);outline-offset:1px}
  .eh-c{font-size:15px;line-height:1.2;font-weight:700}
  .eh-ns{flex:0 0 100%;min-width:0;display:none;margin-top:4px}
  .eh-ns i,.eh-ns em{display:block;font-style:normal;font-size:13px;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .eh-ns em{font-weight:700}
  .eh-3 .eh-uno{display:none} .eh-3 .eh-uno.sel{display:block} .eh-uno h3{display:none}
  .eh-h{margin:8px 0 0;font-size:13px;color:var(--muted)}
  .eh-l{margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}
  .eh-l h3{margin:0 0 4px;font-size:15px} .eh-l h3 small,.eh-uno h3 small{font-size:13px;font-weight:600;color:var(--muted)}
  .eh-r{width:100%;min-height:52px;display:flex;align-items:center;gap:8px;padding:8px 4px;border:0;border-bottom:1px solid var(--line);background:transparent;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
  .eh-r:last-child{border-bottom:0}
  .eh-r .t{flex:1;min-width:0;display:flex;flex-direction:column} .eh-r b{font-size:15px;overflow-wrap:anywhere} .eh-r small{font-size:13px;color:var(--muted)} .eh-r .go{color:var(--muted);font-size:20px}
  @media (max-width:760px){ .eh-d{flex-direction:column;align-items:center;justify-content:center;align-content:center;flex-wrap:nowrap;gap:0} .eh-ms button{flex-direction:column} }
  @media (min-width:761px){
    .eh-eq .eh-d{min-height:112px;padding:4px 8px;align-content:flex-start} .eh-eq .eh-ns{display:block}
    .eh-cli:not(.fx-off){display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:12px} .eh-cli > *{grid-column:1/-1} .eh-cli > h2,.eh-cli > .eh-s{grid-column:1} .eh-cli > .eh-p{grid-column:2;grid-row:1/3;align-self:center} .eh-cli .eh-ms{display:none}
    .eh-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px} .eh-3 .eh-uno{display:block} .eh-uno h3{display:block;margin:0 0 4px;font-size:15px}
    .eh-cli .eh-d{min-height:44px;flex-direction:column;align-items:center;justify-content:center;flex-wrap:nowrap;gap:0}
  }`;
  document.head.appendChild(st);
  window.DMcal = { delEquipo, html };
})();
