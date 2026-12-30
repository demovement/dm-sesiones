/* DE MOVEMENT book · Tabata en cualquier bloque (tabata.js, prefijo tb-)
   Una Tabata es un ejercicio más de la sesión, con `tab` = {w: segundos de trabajo, d: segundos de descanso, ej: [nombres]}.
   Lo demás se escribe en los campos de siempre (`ejercicio` = nombres unidos, `series` = rondas, `reps` = «20″/10″»), así que
   se arrastra, se copia, se apaga, va en plantillas, DUO, resumen y WhatsApp como cualquier otro. Los ejercicios se alternan por rondas.
   Diseñar y plantillas: «+ Tabata» en cada bloque (`tb-new`) y «Pasar a Tabata» en un ejercicio (`tb-pasa`); la ficha la coloca visual-disenar.js.
   Registrar: «Empezar Tabata» en «Ahora» abre el cronómetro a pantalla completa (`#tbt`; estado `T`, no se guarda).
   Quitarlo de index.html lo revierte: las Tabatas ya hechas se quedan como un ejercicio de 8 × 20″/10″. */
(function () {
  "use strict";
  if (typeof S === "undefined" || typeof A === "undefined") return;
  const ent = (v, d) => { const n = parseInt(String(v ?? "").replace(/\D/g, ""), 10); return Number.isFinite(n) ? n : d; };
  const plan = it => ({ w: Math.max(5, it.tab.w || 20), d: Math.max(0, it.tab.d ?? 10), r: Math.min(40, Math.max(1, ent(it.series, 8))), ej: (it.tab.ej || []).map(x => String(x || "").trim()).filter(Boolean) });
  const total = it => { const p = plan(it); return p.r * (p.w + p.d) - p.d; }; // tras la última ronda no hay descanso
  const dura = it => mmss(total(it)) + " min";
  const pega = it => { it.ejercicio = plan(it).ej.join(" + "); it.reps = `${it.tab.w}″/${it.tab.d}″`; };
  const vacia = ej => ({ cat: "Tabata", patron: "", ejercicio: "", series: "8", reps: "20″/10″", carga: "", rpe: "", descanso: "", cue: "", tab: { w: 20, d: 10, ej } });

  itemProfile = (function (prev) { return function (b, it) { return it && it.tab && b.grupo !== "metabolico" ? "prep" : prev(b, it); }; })(itemProfile); // no pide kilos

  /* ---------- Diseñar y plantillas ---------- */
  const PRE = [[20, 10, 8], [30, 15, 8], [40, 20, 6], [30, 30, 6]];
  const reparto = it => { const p = plan(it), n = p.ej.length; if (n < 2) return ""; return p.r % n ? `Se alternan por rondas. Con ${p.r} rondas no salen las mismas para cada uno.` : `Se alternan por rondas: ${p.r / n} para cada uno.`; };
  const pie = it => `<b>${dura(it)}</b>${reparto(it) ? ` · ${reparto(it)}` : ""}`;
  function ficha(row, it, h) {
    const ed = document.createElement("div"); ed.innerHTML = `<button type="button" class="vd-ok" data-act="tb-fin">Hecho</button>`;
    const tit = document.createElement("b"); tit.className = "tb-t"; tit.textContent = "Tabata";
    const L = it.tab.ej.length ? it.tab.ej : [""];
    const lista = h.D("tb-l", ...L.map((x, i) => { const e = document.createElement("input"); e.className = "tb-ej"; e.dataset.i = i; e.setAttribute("list", "dl-ej"); e.value = x; e.placeholder = i ? "Otro ejercicio" : "Ejercicio"; e.setAttribute("aria-label", `Ejercicio ${i + 1} de la Tabata`); const c = h.D("tb-li", h.nombreCaja(e)); if (L.length > 1) c.insertAdjacentHTML("beforeend", `<button type="button" class="iconbtn" data-act="tb-quita" data-i="${i}" aria-label="Quitar ${esc(x || "este ejercicio")}">×</button>`); return c; }));
    if (L.length < 8) lista.insertAdjacentHTML("beforeend", `<button type="button" class="tb-mas" data-act="tb-mas">+ Otro ejercicio</button>`);
    const paso = (l, k, v) => { const d = document.createElement("div"); d.innerHTML = `<div class="stp" role="group" aria-label="${l}"><button type="button" class="stpb" data-act="tb-mm" data-k="${k}" data-d="-1" aria-label="Menos: ${l}">−</button><input class="num tb-n" data-k="${k}" value="${v}" inputmode="numeric" aria-label="${l}"><button type="button" class="stpb" data-act="tb-mm" data-k="${k}" data-d="1" aria-label="Más: ${l}">+</button></div>`; return h.caja(l, d.firstChild); };
    const p = plan(it), op = h.D("vd-op"); op.setAttribute("role", "group"); op.setAttribute("aria-label", "Ritmos habituales");
    op.innerHTML = `<b>Ritmo</b>` + PRE.map(([w, d, r]) => `<button type="button" data-act="tb-pre" data-v="${w}/${d}/${r}" aria-pressed="${p.w === w && p.d === d && p.r === r}">${r} × ${w}″/${d}″</button>`).join("");
    const nota = row.querySelector(":scope > .dnote"), inf = document.createElement("p"); inf.className = "tb-inf"; inf.innerHTML = pie(it);
    [...row.children].forEach(x => { if (x !== h.n && x !== h.acts && x !== nota) x.remove(); });
    row.classList.add("tb-row");
    row.append(h.D("vd-fh", h.n, tit, ed.firstChild), lista, h.D("vd-cs", paso("Rondas", "r", p.r), paso("Trabajo (s)", "w", p.w), paso("Descanso (s)", "d", p.d)), op, inf);
    if (nota) row.append(nota); row.append(h.D("vd-fp", h.acts));
  }
  const de = el => { const row = el.closest(".item"), bi = +row.dataset.b, ii = +row.dataset.i; return { row, bi, ii, it: S.draft.data.bloques[bi].items[ii] }; };
  function lee(x) { x.it.tab.ej = [...x.row.querySelectorAll(".tb-ej")].map(e => e.value.trim()); }
  function guarda(x, pinta) { pega(x.it); queueSave(); if (pinta) { render(); return; } const i = x.row.querySelector(".tb-inf"); if (i) i.innerHTML = pie(x.it); const p = plan(x.it); x.row.querySelectorAll('[data-act="tb-pre"]').forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === `${p.w}/${p.d}/${p.r}`))); }
  const pon = (it, k, v) => { if (k === "r") it.series = String(Math.min(40, Math.max(1, v))); else it.tab[k] = Math.min(300, Math.max(k === "w" ? 5 : 0, v)); };
  document.addEventListener("input", ev => { const t = ev.target; if (!t.matches || !t.matches("#blocks .tb-ej,#blocks .tb-n")) return; const x = de(t); if (t.matches(".tb-ej")) lee(x); else { const v = ent(t.value, null); if (v === null) return; pon(x.it, t.dataset.k, v); } guarda(x); });
  document.addEventListener("change", ev => { const t = ev.target; if (!t.matches) return; if (t.matches("#blocks .tb-ej")) nuevos.add(t.value.trim()); else if (t.matches("#blocks .tb-n")) { const p = plan(de(t).it); t.value = p[t.dataset.k]; } });
  document.addEventListener("keydown", ev => { const t = ev.target; if (ev.key !== "Enter" || ev.isComposing || !t.matches || !t.matches("#blocks .tb-ej")) return; const r = t.closest(".item"), i = +t.dataset.i; setTimeout(() => { const z = r.querySelector(`.tb-ej[data-i="${i + 1}"]`) || r.querySelector(".tb-n"); if (z) { z.focus(); z.select(); } }, 30); });
  const foco = (x, s) => setTimeout(() => { const e = document.querySelector(`#blocks .item[data-b="${x.bi}"][data-i="${x.ii}"] ${s}`); if (e) e.focus(); }, 60);
  /* los nombres nuevos se guardan en la lista del equipo al pulsar «Hecho»: si se parecen a otro, la app pregunta, y a mitad de escribir se comía el toque */
  const nuevos = new Set();
  A["tb-fin"] = el => { const x = de(el); lee(x); x.it.tab.ej = x.it.tab.ej.filter(Boolean); guarda(x); const b = document.createElement("button"); b.dataset.k = ""; A["vd-ed"](b);
    x.it.tab.ej.forEach((n, i) => { if (!nuevos.has(n) || $("#modal").innerHTML) return; nuevos.delete(n); rememberEj(n, { value: n, dataset: { f: `bloques.${x.bi}.items.${x.ii}.tab.ej.${i}` } }); }); alDia(); };
  const alDia = () => { const s = S.draft && S.draft.data; let c = false; ((s && s.bloques) || []).forEach(b => (b.items || []).forEach(it => { if (it.tab && it.ejercicio !== plan(it).ej.join(" + ")) { pega(it); c = true; } })); if (c) { queueSave(); render(); } };
  A["ejdup-keep"] = (prev => async function (...a) { const r = await prev.apply(this, a); alDia(); return r; })(A["ejdup-keep"]);
  A["tb-mm"] = el => { const x = de(el), k = el.dataset.k, p = plan(x.it); pon(x.it, k, p[k] + +el.dataset.d * (k === "r" ? 1 : 5)); x.row.querySelector(`.tb-n[data-k="${k}"]`).value = plan(x.it)[k]; guarda(x); };
  A["tb-pre"] = el => { const x = de(el), [w, d, r] = el.dataset.v.split("/").map(Number); lee(x); x.it.tab.w = w; x.it.tab.d = d; x.it.series = String(r); guarda(x, true); };
  A["tb-mas"] = el => { const x = de(el); lee(x); x.it.tab.ej.push(""); guarda(x, true); foco(x, `.tb-ej[data-i="${x.it.tab.ej.length - 1}"]`); };
  A["tb-quita"] = el => { const x = de(el); lee(x); x.it.tab.ej.splice(+el.dataset.i, 1); guarda(x, true); };
  A["tb-new"] = el => { const bi = +el.dataset.b, s = S.draft.data, b = s.bloques[bi]; (b.items = b.items || []).push(vacia([""])); const x = { bi, ii: b.items.length - 1 }; S.vdEd[s.id] = `${bi}.${x.ii}`; queueSave(); render(); foco(x, ".tb-ej"); };
  A["tb-pasa"] = el => {
    const x = de(el), arr = S.draft.data.bloques[x.bi].items, antes = clone(x.it), id = S.draft.data.id;
    x.it.tab = { w: 20, d: 10, ej: [x.it.ejercicio] }; x.it.series = "8"; x.it.cat = "Tabata"; ["carga", "rpe", "descanso", "kpower", "kdeltas"].forEach(k => { if (x.it[k]) x.it[k] = ""; }); pega(x.it); queueSave(); render();
    toastUndo("Ahora es una Tabata", () => { const d = S.draft && S.draft.data; if (!d || d.id !== id || arr[x.ii] !== x.it) return; arr[x.ii] = antes; queueSave(); render(); }, 6000);
  };
  const boton = () => { const b = document.createElement("button"); b.type = "button"; b.className = "btn sm"; b.dataset.act = "tb-pasa"; b.textContent = "Pasar a Tabata"; return b; };

  /* ---------- Registrar ---------- */
  itemRegHtml = (function (prev) {
    return function (s, b, bi, it, ii) {
      const h = prev(s, b, bi, it, ii); if (!h || !it.tab || it.alt || !s || s.estado === "hecha") return h;
      return h.replace('<div class="rtitle">', `<button type="button" class="btn tb-go" data-act="tb-go" data-b="${bi}" data-i="${ii}">Empezar Tabata · ${mmss(total(it))}</button><div class="rtitle">`);
    };
  })(itemRegHtml);

  let T = null, luz = null;
  const PREP = 10;
  const pita = (f, d) => { try { beep(f, d); } catch (e) {} };
  const seg = () => T.corre ? T.antes + (Date.now() - T.t0) / 1000 : T.antes;
  function fase() { // en qué momento va
    const { w, d, r, ej } = T.p, e = seg(); if (e < PREP) return { f: "prep", k: 0, q: PREP - e, de: PREP };
    const x = e - PREP, k = Math.floor(x / (w + d)), y = x - k * (w + d); if (x >= r * (w + d) - d) return { f: "fin", k: r - 1, q: 0, de: 1 };
    return y < w ? { f: "work", k, q: w - y, de: w } : { f: "rest", k, q: w + d - y, de: d };
  }
  const quien = k => T.p.ej.length ? T.p.ej[k % T.p.ej.length] : "Tabata";
  function pinta() {
    const c = document.getElementById("tbt"); if (!c || !T) return; const z = fase(), clave = z.f + z.k, s = Math.ceil(z.q - 1e-6);
    if (T.clave !== clave) { // cambio de fase
      if (T.clave !== undefined) { pita(z.f === "rest" ? 520 : 1040, z.f === "fin" ? 0.7 : 0.3); try { navigator.vibrate && navigator.vibrate(z.f === "rest" ? 200 : [150, 80, 150]); } catch (e) {} }
      T.clave = clave; c.dataset.f = z.f; if (z.f === "fin") para();
      const sig = z.k + 1 < T.p.r ? quien(z.k + 1) : "";
      c.querySelector(".tb-f").textContent = { prep: "Prepárate", work: "Trabajo", rest: "Descanso", fin: "Terminada" }[z.f];
      c.querySelector(".tb-e").textContent = z.f === "rest" ? sig : z.f === "fin" ? `${T.p.r} rondas hechas` : quien(z.k);
      c.querySelector(".tb-s").textContent = z.f === "prep" ? `${T.p.r} rondas de ${T.p.w}″ con ${T.p.d}″ de descanso` : z.f === "fin" ? "" : z.f === "rest" ? "Es el siguiente" : sig ? T.p.ej.length > 1 ? `Luego: ${sig}` : "" : "Última ronda";
      c.querySelector(".tb-r").textContent = z.f === "fin" ? "" : `Ronda ${z.k + 1} de ${T.p.r}`;
      c.querySelectorAll(".tb-b i").forEach((i, n) => i.className = z.f === "fin" || n < z.k || (n === z.k && z.f === "rest") ? "ya" : n === z.k && z.f === "work" ? "va" : "");
      botones();
    }
    const n = c.querySelector(".tb-num"), tx = z.f === "fin" ? "0" : String(s); if (n.textContent !== tx) { n.textContent = tx; if (T.corre && s <= 3 && s > 0 && z.f !== "fin") pita(780, 0.1); }
  }
  function botones() { const b = document.querySelector("#tbt .tb-bt"), f = T.clave && T.clave.startsWith("fin"); if (b) b.innerHTML = f ? `<button type="button" data-act="tb-otra">Repetir</button><button type="button" class="p" data-act="tb-hecho">Marcar como hecho</button>` : `<button type="button" data-act="tb-otra">Reiniciar</button><button type="button" class="p" data-act="tb-pausa">${T.corre ? "Pausar" : "Seguir"}</button>`; }
  function para() { if (T.corre) { T.antes = seg(); T.corre = false; } clearInterval(T.iv); T.iv = null; if (luz) { try { luz.release(); } catch (e) {} luz = null; } }
  async function corre() { T.t0 = Date.now(); T.corre = true; clearInterval(T.iv); T.iv = setInterval(pinta, 100); botones(); const yo = T; try { if (navigator.wakeLock && !luz) { const l = await navigator.wakeLock.request("screen"); if (T === yo && T.corre) luz = l; else l.release(); } } catch (e) {} }
  function cierra() { if (!T) return; para(); const v = T.vuelve; T = null; const c = document.getElementById("tbt"); if (c) c.remove(); document.body.classList.remove("tb-on"); const b = document.querySelector(v); if (b) b.focus({ preventScroll: true }); }
  A["tb-go"] = el => {
    const bi = +el.dataset.b, ii = +el.dataset.i, it = S.draft.data.bloques[bi].items[ii]; if (!it || !it.tab) return; if (T) cierra();
    T = { sid: S.draft.data.id, bi, ii, uid: it.uid, nom: it.ejercicio, p: plan(it), antes: 0, corre: false, vuelve: `.tb-go[data-b="${bi}"][data-i="${ii}"]` };
    const c = document.createElement("div"); c.id = "tbt"; c.setAttribute("role", "dialog"); c.setAttribute("aria-modal", "true"); c.setAttribute("aria-label", "Cronómetro de la Tabata");
    c.innerHTML = `<div class="tb-h"><span class="tb-r"></span><button type="button" data-act="tb-cierra">Cerrar</button></div><div class="tb-c"><p class="tb-f" role="status"></p><div class="tb-num num" role="timer"></div><p class="tb-e"></p><p class="tb-s"></p></div><div class="tb-b" aria-hidden="true">${"<i></i>".repeat(T.p.r)}</div><div class="tb-bt"></div>`;
    document.body.append(c); document.body.classList.add("tb-on"); pita(780, 0.1); corre(); pinta(); const b = c.querySelector(".tb-bt .p"); if (b) b.focus();
  };
  A["tb-pausa"] = () => { if (!T) return; if (T.corre) { para(); botones(); } else corre(); const b = document.querySelector("#tbt .tb-bt .p"); if (b) b.focus(); };
  A["tb-otra"] = () => { if (!T) return; para(); T.antes = 0; T.clave = undefined; corre(); pinta(); };
  A["tb-cierra"] = cierra;
  A["tb-hecho"] = () => { if (!T) return; const { sid, bi, ii, nom } = T; cierra(); const d = S.draft && S.draft.data, it = d && d.id === sid && ((d.bloques[bi] || {}).items || [])[ii]; if (!it || it.ejercicio !== nom || it.hecho) return; const e = document.querySelector(`input[data-mark][data-f="bloques.${bi}.items.${ii}.hecho"]`); if (e) e.click(); };
  document.addEventListener("keydown", ev => {
    if (!T) return; if (ev.key === "Escape") { ev.preventDefault(); ev.stopImmediatePropagation(); cierra(); return; }
    if (ev.key === "Tab") { const L = [...document.querySelectorAll("#tbt button")], i = L.indexOf(document.activeElement); ev.preventDefault(); L[(i + (ev.shiftKey ? L.length - 1 : 1)) % L.length].focus(); }
  }, true);

  const st = document.createElement("style"); st.id = "tb-css";
  st.textContent = `
  #main .tb-t{flex:1;font-size:20px;font-weight:700}
  .tb-l{display:flex;flex-direction:column;gap:8px} .tb-li{display:flex;gap:4px;align-items:center}
  #main .tb-li .vd-ej{flex:1 1 0} #main .tb-li .vd-ej > input{font-size:17px;font-weight:600;color:var(--ink)}
  #main .tb-li > .iconbtn{flex:none;width:44px;height:44px;font-size:20px}
  .tb-mas{align-self:flex-start;min-height:44px;padding:0;border:0;background:none;color:var(--accent);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  #main .vd-fp > [data-act="tb-pasa"]{min-height:44px} body.vis-dis .items > .vd-add{align-items:center}
  .tb-inf{font-size:15px;line-height:1.4;color:var(--muted)} .tb-inf b{color:var(--ink)}
  body.vis-reg #vr-now .tb-go{order:1;border-color:var(--accent);background:var(--accent-soft);color:var(--accent);flex:1 1 100%;width:100%;min-height:48px;margin:8px 0;justify-content:center;font-size:17px} body.vis-reg .rbitems:not(.vr-items) .tb-go{display:none}
  #vr-now .tb-go ~ :is(.rreal,.nh-b){order:2}
  body.tb-on{overflow:hidden}
  #tbt{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;padding:calc(16px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom));background:#1D1D1B;color:#fff}
  #tbt[data-f="work"]{background:#4341EC} #tbt[data-f="fin"]{background:#12633A}
  #tbt p{margin:0} #tbt .tb-h{display:flex;align-items:center;justify-content:space-between;min-height:48px;font-size:20px;font-weight:600}
  #tbt .tb-c{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center}
  #tbt .tb-f{font-size:26px;font-weight:700} #tbt .tb-num{font-size:clamp(96px,min(48vw,42vh),320px);font-weight:700;line-height:1;font-variant-numeric:tabular-nums}
  #tbt .tb-e{font-size:26px;font-weight:700;line-height:1.25;overflow-wrap:anywhere} #tbt .tb-s{font-size:17px;min-height:1.4em}
  #tbt .tb-b{display:flex;gap:4px;margin:16px 0} #tbt .tb-b i{flex:1;height:8px;border-radius:3px;background:rgba(255,255,255,.3)} #tbt .tb-b i.ya{background:#fff} #tbt .tb-b i.va{background:rgba(255,255,255,.7)}
  #tbt button{min-height:48px;padding:0 16px;border:1px solid #fff;border-radius:12px;background:transparent;color:#fff;font:inherit;font-size:17px;font-weight:600;cursor:pointer}
  #tbt .tb-bt{display:flex;gap:8px;justify-content:center} #tbt .tb-bt button{flex:1;max-width:340px;min-height:56px} #tbt .tb-bt .p{background:#fff;color:#1D1D1B}
  #tbt button:focus-visible{outline:3px solid #fff;outline-offset:3px}
  @media (max-height:480px){#tbt .tb-c{gap:0} #tbt .tb-b{margin:8px 0} #tbt .tb-num{font-size:38vh}}
  @media print{#tbt{display:none}}`;
  document.head.append(st);
  window.DMtabata = { ficha, boton, dura, plan, total };
})();
