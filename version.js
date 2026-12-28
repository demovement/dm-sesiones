/* DE MOVEMENT book · Versión nueva (version.js, se carga antes de arrastre.js)
   GitHub Pages pone la misma fecha (`Last-Modified`) a todos los archivos en cada publicación, y el navegador puede guardar los antiguos 10 minutos.
   - Versión cargada = la fecha más antigua entre la página y sus archivos, tal como los tiene el navegador. Versión publicada = la que da el servidor.
   - Al abrir la app con una versión vieja y sin haber tocado nada, se actualiza sola (una vez por versión: sessionStorage `dm-ver`).
   - Con la app ya abierta, tarjeta `.avi.ver-av` bajo la cabecera, en cualquier pantalla: «Actualizar» o «Más tarde» (1 hora). Espera si se está registrando una sesión.
   - Mira al abrir, al volver a la app y cada 10 minutos. Antes de recargar guarda lo pendiente. En localhost no actúa, salvo `window.DM_VER_PRUEBA`.
   Para publicar no hay que tocar nada aquí. Quitarlo de index.html lo revierte. */
(function () {
  "use strict";
  if (/^(localhost|127\.|\[::1\])/.test(location.hostname) && !window.DM_VER_PRUEBA) return;
  const PAG = location.pathname, K = "dm-ver", T0 = Date.now(), fecha = r => Date.parse(r.headers.get("last-modified") || "") || 0;
  const ficheros = () => [...document.querySelectorAll("script[src]")].map(s => s.src).filter(u => u.startsWith(location.origin + "/"));
  const lee = k => { try { return JSON.parse(sessionStorage.getItem(K) || "{}")[k] || 0; } catch (e) { return 0; } }, pon = (k, v) => { try { sessionStorage.setItem(K, JSON.stringify({ ...JSON.parse(sessionStorage.getItem(K) || "{}"), [k]: v })); } catch (e) {} };
  let cargada = 0, nueva = 0, ultima = 0, tocado = false, yendo = false;
  ["pointerdown", "keydown"].forEach(e => addEventListener(e, () => { tocado = true; }, { capture: true, once: true }));

  async function laCargada() {
    const D = [Date.parse(document.lastModified) || 0];
    await Promise.all(ficheros().map(u => fetch(u, { cache: "force-cache" }).then(r => { if (r.ok) D.push(fecha(r)); }, () => {})));
    const V = D.filter(Boolean); return V.length ? Math.min(...V) : 0;
  }
  async function mira() {
    if (yendo || document.hidden || Date.now() - ultima < 60000) return; ultima = Date.now();
    try {
      if (!cargada) cargada = await laCargada();
      const r = await fetch(PAG + "?v=" + Date.now(), { method: "HEAD", cache: "no-store" }); if (!r.ok) return; const f = fecha(r);
      nueva = cargada && f > cargada + 1500 ? f : 0;
    } catch (e) { return; } // sin conexión: ya se mirará
    if (nueva && !tocado && Date.now() - T0 < 20000 && lee("sola") !== nueva) { pon("sola", nueva); return actualiza(); }
    pinta();
  }
  async function actualiza() {
    if (yendo) return; yendo = true;
    try { if (window.DMgrupos && DMgrupos.suelta) DMgrupos.suelta(); flush(); await Promise.race([Promise.all(Object.values(chains)), new Promise(r => setTimeout(r, 8000))]); } catch (e) {} // primero, lo que esté por guardar
    await Promise.race([Promise.all([PAG, ...ficheros()].map(u => fetch(u, { cache: "reload" }).then(r => r.arrayBuffer(), () => {}))), new Promise(r => setTimeout(r, 15000))]);
    location.reload();
  }
  function pinta() {
    const ya = document.querySelector(".ver-av"), m = document.getElementById("main"); if (!m) return;
    if (!nueva || registrando() || lee("luego") > Date.now()) { if (ya && !yendo) ya.remove(); return; } if (ya) return;
    const s = document.createElement("section"); s.className = "avi ver-av" + aviNuevo("ver-" + nueva); s.setAttribute("role", "status");
    s.innerHTML = `${aviT("refresh", "Hay una versión nueva")}<div class="avi-d">Tarda unos segundos y no se pierde nada de lo guardado.</div><div class="avi-b"><button class="btn primary" data-act="ver-ya">Actualizar</button><button class="avi-e" data-act="ver-luego">Más tarde</button></div>`;
    m.before(s);
  }
  A["ver-ya"] = el => { ocupa(el, "Actualizando…"); return actualiza(); };
  A["ver-luego"] = async () => { pon("luego", Date.now() + 3600000); await aviFuera(document.querySelector(".ver-av")); pinta(); };

  const st = document.createElement("style");
  st.textContent = `.ver-av{box-sizing:border-box;width:min(1240px,calc(100% - 32px));margin:16px auto 0}
  @media (min-width:761px){.ver-av{display:flex;align-items:center;flex-wrap:wrap;gap:4px 16px}.ver-av .avi-d{flex:1 1 240px;margin:0}.ver-av .avi-b{margin:0}}
  body.smg-tv .ver-av{display:none}@media print{.ver-av{display:none}}`;
  document.head.appendChild(st);
  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); if (nueva) try { pinta(); } catch (e) {} return r; }; })(render);
  const luego = () => setTimeout(mira, 1500); if (document.readyState === "complete") luego(); else addEventListener("load", luego);
  document.addEventListener("visibilitychange", mira); addEventListener("focus", mira); addEventListener("online", mira); setInterval(mira, 600000);
  window.DMversion = { mira: () => { ultima = 0; return mira(); }, get estado() { return { cargada, nueva }; } };
})();
