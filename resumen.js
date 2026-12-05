/* DE MOVEMENT book · Resumen del cliente en bloques que se ordenan
   - La pestaña Resumen de la ficha pasa a ser una cuadrícula de bloques: en tablet y ordenador, dos por fila (cada uno media pantalla);
     en el móvil, uno debajo de otro.
   - Bloques: Próxima sesión · A tener en cuenta (ahora un bloque propio, en ámbar, con lo pendiente contado) · Plan mes a mes ·
     Tendencias articulares · Resumen semanal · Criterios de fase · Calendario · Resumen del caso · Sustitución.
   - Cada bloque se arrastra por su asa ⠿ (ratón o dedo; con el teclado, flechas sobre el asa). El orden es de cada entrenador:
     se guarda en config.resumenOrden[entrenador] y se aplica a todos sus clientes, sin tocar el de los demás.
   - Los bloques que ya se quitan por cliente con «Bloques» siguen funcionando igual. */
(function () {
  "use strict";
  const ic = (n, s) => (window.DMicon ? DMicon(n, s) : "");
  const nrm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
  const yoKey = () => nrm(window.dmYo ? dmYo() : "") || "_";
  const DEF = ["prox", "aten", "plan", "agenda", "tend", "semana", "criterios", "resumen", "sust"];
  const OTRAS = ["sesiones", "estimulos", "diario", "evolucion", "contexto", "niveles", "drive", "canjeo"]; // fichas de otras pestañas
  const NOMBRE = { prox: "Próxima sesión", aten: "A tener en cuenta", plan: "Plan mes a mes", tend: "Tendencias articulares" };
  const GRIP = `<svg width="14" height="18" viewBox="0 0 12 16" fill="currentColor" aria-hidden="true"><circle cx="3" cy="3" r="1.5"/><circle cx="9" cy="3" r="1.5"/><circle cx="3" cy="8" r="1.5"/><circle cx="9" cy="8" r="1.5"/><circle cx="3" cy="13" r="1.5"/><circle cx="9" cy="13" r="1.5"/></svg>`;

  const st = document.createElement("style");
  st.textContent = `
  .rz{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;margin:0 0 14px;align-items:stretch}
  @media (min-width:720px){ .rz{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:4px;row-gap:0;align-items:start} .rz.mas > *{align-self:start} }
  .rz .tendc{padding-right:52px}
  .rz > *{margin:0!important;min-width:0;position:relative}
  .rz > .fcard.pleg{align-self:start}
  .rz > .rz-off{display:none!important}
  .rz .cdrag{display:none!important}
  .rz-grip{flex:none;width:40px;height:40px;display:inline-grid;place-items:center;border:0;border-radius:10px;background:transparent;color:var(--muted);cursor:grab;touch-action:none;opacity:.7}
  .rz-grip:hover,.rz-grip:focus-visible{opacity:1;background:var(--surface-2)}
  .rz-grip:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
  .rz-grip.abs{position:absolute;top:6px;right:6px;z-index:3}
  .rz > .rz-drag{opacity:.92;box-shadow:0 14px 34px rgba(0,0,0,.2);outline:2px dashed var(--accent);outline-offset:2px;z-index:5}
  body.rz-dragging{user-select:none;-webkit-user-select:none;cursor:grabbing}
  body.rz-dragging .rz > :not(.rz-drag){transition:transform .12s}
  .rz-pie{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;font-size:13px;color:var(--muted);padding:0 2px}
  .rz-pie .linkbtn{font-size:13px}
  /* Próxima sesión a media pantalla */
  .rz .card.now{padding-right:52px}
  .rz .card.now .ngrid{grid-template-columns:minmax(0,1fr)!important;gap:12px}
  .rz .card.now .pm-now{display:none!important}
  .rz .card.now .nfase{margin-top:12px}
  .rz .card.now .stepper{overflow-x:auto;scrollbar-width:none}
  .rz .card.now .stepper::-webkit-scrollbar{display:none}
  /* A tener en cuenta */
  .rz-aten{padding:14px 52px 14px 16px;border:1.5px solid color-mix(in srgb,var(--warn) 45%,var(--line));border-left:6px solid var(--warn);background:color-mix(in srgb,var(--warn) 8%,var(--surface));border-radius:16px}
  .rz-aten.ok{border-color:color-mix(in srgb,var(--ok) 40%,var(--line));border-left-color:var(--ok);background:color-mix(in srgb,var(--ok) 6%,var(--surface))}
  .rz-ah{display:flex;align-items:center;gap:10px;margin:0 0 10px}
  .rz-ah .i{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:var(--warn);color:#fff}
  .rz-aten.ok .rz-ah .i{background:var(--ok)}
  .rz-ah h2{margin:0;font-size:20px;flex:1;min-width:0}
  .rz-ah .n{flex:none;min-width:28px;height:28px;padding:0 9px;border-radius:14px;background:var(--warn);color:#fff;font-weight:800;font-size:15px;display:grid;place-items:center}
  .rz-ab{display:grid;gap:10px;font-size:15px;line-height:1.4}
  .rz-ab > *{margin:0!important}
  .rz-ab .nk{display:none}
  .rz-ab .favdue,.rz-ab .zrow,.rz-ab .nal{background:var(--surface);border:1px solid color-mix(in srgb,var(--warn) 30%,var(--line));border-radius:12px;padding:10px 12px}
  .rz-ab .zrow{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
  .rz-ab .zrow::before{content:"Zonas afectadas";flex-basis:100%;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.03em;color:color-mix(in srgb,var(--warn) 70%,var(--ink))}
  .rz-ab ul.nal{list-style:none;padding:10px 12px}
  .rz-ab ul.nal li{position:relative;padding:4px 0 4px 22px;font-size:15px}
  .rz-ab ul.nal li + li{border-top:1px dashed var(--line)}
  .rz-ab ul.nal li::before{content:"";position:absolute;left:4px;top:11px;width:8px;height:8px;border-radius:50%;background:var(--warn)}
  .rz-ab .rz-nada{color:var(--muted);font-size:15px}
  @media (max-width:719px){ .rz .card.now{padding-right:16px} .rz .card.now .nk:first-child{margin-right:44px} .rz-aten{padding-right:14px} .rz-ah{margin-right:40px} }`;
  document.head.appendChild(st);

  /* ---------- orden por entrenador ---------- */
  function orden() { const o = ((S.config || {}).resumenOrden || {})[yoKey()]; return Array.isArray(o) ? o : null; }
  async function guardarOrden(ids) {
    if (!S.config) { toast("Aún no se ha cargado la configuración"); return; }
    const todos = { ...((S.config || {}).resumenOrden || {}) };
    if (ids) todos[yoKey()] = ids; else delete todos[yoKey()];
    S.config = { ...S.config, resumenOrden: todos };
    try { await write("config/app", S.config); } catch (e) {}
  }

  /* ---------- montar la cuadrícula ---------- */
  function visibleCard(c, k) {
    const oc = (c && c.bloquesOcultos) || {};
    if (oc[k] === true) return false;
    if (k === "resumen" && !((c && c.resumenes) || []).length) return false;
    return true;
  }
  function asa(id, nombre, abs) {
    const b = document.createElement("button"); b.type = "button"; b.className = "rz-grip" + (abs ? " abs" : ""); b.dataset.rz = id;
    b.setAttribute("aria-label", `Mover el bloque ${nombre}. Arrástralo o usa las flechas`); b.title = "Arrastra para colocar el bloque (se guarda para todos tus clientes)";
    b.innerHTML = GRIP; return b;
  }
  function atencion(now) {
    const nojo = now && now.querySelector(".nojo");
    const sec = document.createElement("section"); sec.className = "card rz-aten"; sec.dataset.rz = "aten"; sec.setAttribute("aria-label", "A tener en cuenta");
    let n = 0;
    if (nojo) {
      n += nojo.querySelectorAll(".favdue").length + nojo.querySelectorAll(".zrow .ztag, .zrow > span").length + nojo.querySelectorAll("ul.nal li").length;
      if (!n) n = [...nojo.children].filter(x => !x.classList.contains("nk")).length;
    }
    sec.classList.toggle("ok", !n);
    sec.innerHTML = `<div class="rz-ah"><span class="i" aria-hidden="true">${n ? (ic("alert", 18) || "!") : (ic("check", 18) || "✓")}</span><h2>A tener en cuenta</h2>${n ? `<span class="n" aria-label="${n} cosas">${n}</span>` : ""}</div><div class="rz-ab"></div>`;
    const body = sec.querySelector(".rz-ab");
    if (nojo && n) { [...nojo.childNodes].forEach(x => body.appendChild(x)); nojo.remove(); }
    else { if (nojo) nojo.remove(); body.innerHTML = `<p class="rz-nada">Nada pendiente para la próxima sesión.</p>`; }
    return sec;
  }

  function montar() {
    const m = document.getElementById("main"); if (!m) return;
    const c = S.draft && S.draft.scope === "client" ? S.draft.data : null;
    const g = m.querySelector(":scope > .fgrid");
    if (S.view !== "cliente" || !c || c.tipo === "canjeo" || !g) return;
    const enRes = (S.fxTab || "res") === "res";
    let rz = m.querySelector(":scope > .rz");
    if (!rz) {
      rz = document.createElement("div"); rz.className = "rz";
      const tabs = m.querySelector(":scope > .fx-tabs"); if (tabs) tabs.after(rz); else g.before(rz);
    }
    // piezas
    const piezas = {};
    const now = m.querySelector(":scope > .card.now");
    if (now) { now.dataset.rz = "prox"; piezas.aten = atencion(now); piezas.prox = now; }
    const plan = m.querySelector(":scope > .card.pmv"); if (plan) { plan.dataset.rz = "plan"; piezas.plan = plan; }
    const tend = m.querySelector(":scope > .tendc"); if (tend) { tend.dataset.rz = "tend"; piezas.tend = tend; }
    g.querySelectorAll(".fcard[data-card]").forEach(cd => { const k = cd.dataset.card; if (OTRAS.includes(k)) return; cd.dataset.rz = k; piezas[k] = cd; });
    rz.querySelectorAll(":scope > [data-rz]").forEach(x => { if (!piezas[x.dataset.rz]) piezas[x.dataset.rz] = x; });
    // orden: el del entrenador, y lo nuevo detrás según el de serie
    const mio = orden() || [];
    const ids = [...mio.filter(k => piezas[k]), ...DEF.filter(k => piezas[k] && !mio.includes(k)), ...Object.keys(piezas).filter(k => !mio.includes(k) && !DEF.includes(k))];
    ids.forEach(k => {
      const el = piezas[k]; rz.appendChild(el);
      el.classList.remove("fx-off");
      el.classList.toggle("rz-off", el.classList.contains("fcard") ? !visibleCard(c, k) : false);
      if (!el.querySelector(":scope .rz-grip")) {
        const fh = el.classList.contains("fcard") && el.querySelector(":scope > .fh");
        if (fh) { const fold = fh.querySelector(".fold"); const a = asa(k, (FCARDS[k] || {}).t || k, false); fold ? fold.before(a) : fh.appendChild(a); }
        else el.appendChild(asa(k, NOMBRE[k] || k, true));
      }
    });
    // pie con la explicación y volver al orden de serie
    let pie = rz.querySelector(":scope > .rz-pie");
    if (!pie) { pie = document.createElement("div"); pie.className = "rz-pie"; }
    pie.innerHTML = `<span>Arrastra el asa ${GRIP.replace('width="14" height="18"', 'width="10" height="13"')} para colocar los bloques a tu gusto. El orden es tuyo y vale para todos tus clientes.</span>${orden() ? `<button type="button" class="linkbtn" data-act="rz-reset">Volver al orden de serie</button>` : ""}`;
    rz.appendChild(pie);
    rz.classList.toggle("fx-off", !enRes);
    observar(rz);
    // si todo el Resumen está en la cuadrícula, no es «pestaña vacía»
    if (enRes) {
      const vac = m.querySelector(":scope > .fx-vacio"); const visibles = [...rz.children].some(x => x.dataset.rz && !x.classList.contains("rz-off"));
      if (vac && visibles) vac.remove();
      const quedan = [...g.querySelectorAll(".fcard")].some(x => !x.classList.contains("fx-off"));
      g.classList.toggle("fx-off", !quedan);
    }
  }

  /* ---------- sin huecos: cada bloque ocupa las filas que mide (en dos columnas) ---------- */
  const RO = window.ResizeObserver ? new ResizeObserver(() => cuadrar()) : null;
  let rafQ = 0;
  function cuadrar() {
    if (rafQ) return; rafQ = requestAnimationFrame(() => {
      rafQ = 0;
      document.querySelectorAll("#main > .rz").forEach(rz => {
        const dos = matchMedia("(min-width:720px)").matches; rz.classList.toggle("mas", dos);
        [...rz.children].forEach(x => {
          if (!dos) { x.style.gridRowEnd = ""; return; }
          const h = x.getBoundingClientRect().height; x.style.gridRowEnd = h ? `span ${Math.ceil((h + 14) / 4)}` : "";
        });
      });
    });
  }
  function observar(rz) { if (!RO) return; RO.disconnect(); [...rz.children].forEach(x => RO.observe(x)); cuadrar(); }
  addEventListener("resize", cuadrar);

  /* ---------- arrastrar ---------- */
  let D = null;
  const piezasDe = rz => [...rz.children].filter(x => x.dataset.rz && !x.classList.contains("rz-off"));
  function idsActuales(rz) { return [...rz.children].filter(x => x.dataset.rz).map(x => x.dataset.rz); }
  document.addEventListener("pointerdown", ev => {
    const h = ev.target.closest && ev.target.closest(".rz-grip"); if (!h) return;
    const el = h.closest(".rz > [data-rz]"); if (!el) return;
    ev.preventDefault(); try { h.setPointerCapture(ev.pointerId); } catch (e) {}
    D = { el, rz: el.parentElement, antes: idsActuales(el.parentElement), x: ev.clientX, y: ev.clientY, mov: false };
  });
  document.addEventListener("pointermove", ev => {
    if (!D) return;
    if (!D.mov) { if (Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 5) return; D.mov = true; D.el.classList.add("rz-drag"); document.body.classList.add("rz-dragging"); }
    const L = piezasDe(D.rz).filter(x => x !== D.el);
    const t = L.find(x => { const r = x.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; });
    if (t) {
      const kids = [...D.rz.children]; const a = kids.indexOf(D.el), b = kids.indexOf(t);
      if (a < b) t.after(D.el); else t.before(D.el);
    }
    if (ev.clientY < 70) window.scrollBy(0, -16); else if (ev.clientY > innerHeight - 70) window.scrollBy(0, 16);
  }, { passive: true });
  function soltar() {
    if (!D) return; const d = D; D = null;
    d.el.classList.remove("rz-drag"); document.body.classList.remove("rz-dragging");
    if (!d.mov) return;
    const ids = idsActuales(d.rz);
    if (ids.join() === d.antes.join()) return;
    guardarOrden(ids);
    toastUndo("Orden guardado para todos tus clientes", () => { guardarOrden(d.antes); render(); });
  }
  document.addEventListener("pointerup", soltar); document.addEventListener("pointercancel", soltar);
  // teclado: flechas sobre el asa
  document.addEventListener("keydown", ev => {
    const h = ev.target.closest && ev.target.closest(".rz-grip"); if (!h) return;
    const k = ev.key; if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(k)) return;
    ev.preventDefault();
    const el = h.closest(".rz > [data-rz]"); const rz = el.parentElement; const L = piezasDe(rz); const i = L.indexOf(el);
    const j = k === "ArrowUp" || k === "ArrowLeft" ? i - 1 : i + 1; if (j < 0 || j >= L.length) return;
    if (j < i) L[j].before(el); else L[j].after(el);
    h.focus(); guardarOrden(idsActuales(rz));
  });
  A["rz-reset"] = () => { const antes = orden(); guardarOrden(null); render(); toastUndo("Vuelve el orden de serie", () => { guardarOrden(antes); render(); }); };

  /* ---------- enganches ---------- */
  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { montar(); } catch (e) { console.error(e); } return r; }; })(render);
  if (A["fx-tab"]) A["fx-tab"] = (function (prev) { return function (el) { const r = prev(el); try { montar(); } catch (e) { console.error(e); } return r; }; })(A["fx-tab"]);
  window.DMresumen = { montar, orden };
})();
