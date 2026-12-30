/* DE MOVEMENT book · capa Supabase
   Sustituye al runtime de claude.ai (window.claude.use("db")) por Supabase:
   - Login con email y contraseña, roles admin / entrenador / pendiente / baja.
   - Misma API que usaba el artefacto: db.collection(x).onSnapshot, db.doc("a/b").set/delete/onSnapshot.
   - Panel "Equipo" para admins: aprobar cuentas, cambiar roles (con confirmación), exportar copia e importar copia (con vista previa). */
(function () {
  "use strict";
  const CFG = window.DM_CONFIG || {};
  const ROLES = { admin: "Admin", entrenador: "Entrenador/a", pendiente: "Pendiente de aprobar", baja: "Sin acceso" };
  const MEMBER = r => r === "admin" || r === "entrenador";

  /* ---------- estilos de la capa ---------- */
  const css = `
  .dmx-ov{position:fixed;inset:0;z-index:100;background:var(--bg);display:grid;place-items:center;padding:16px;overflow:auto}
  .dmx-box{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:24px;width:min(400px,100%);display:flex;flex-direction:column;gap:12px;box-shadow:none}
  .dmx-box h1{font-size:20px}.dmx-box p{margin:0}
  .dmx-ok{color:var(--ok);font-size:13px}
  .dmx-me{display:flex;align-items:center;gap:4px}
  .dmx-tab{display:flex;gap:4px;background:var(--surface-2);padding:4px;border-radius:12px}
  .dmx-tab button{flex:1;border:0;background:transparent;padding:8px;border-radius:8px;font-weight:600;color:var(--muted)}
  .dmx-tab button[aria-pressed=true]{background:var(--surface);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line)}
  .dmx-team{width:min(640px,100%);max-height:86vh;overflow:auto}
  .dmx-row{display:grid;grid-template-columns:minmax(0,1fr) 170px;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
  .dmx-row small{display:block;color:var(--muted);overflow-wrap:anywhere}
  .dmx-row.pide{border-bottom:0}.dmx-row.pide .dmx-ap{display:none}
  .dmx-ap{display:flex;gap:8px}.dmx-ap .btn{flex:1;justify-content:center}
  .dmx-yo{margin:0;font-size:15px;color:var(--muted)}
  .dmx-team h3{margin:16px 0 4px;font-size:17px}
  .dmx-p{margin:0 0 8px;font-size:15px;color:var(--muted);line-height:1.45;overflow-wrap:anywhere}.dmx-p b{color:var(--ink)}
  .dmx-sec{border-top:1px solid var(--line);margin-top:16px}
  .dmx-msg{margin:8px 0;font-size:15px;font-weight:600;color:var(--ink);line-height:1.4}.dmx-msg:empty{display:none}
  .dmx-msg.bien{color:var(--dmx-ok)}.dmx-msg.mal{color:var(--dmx-ko)}
  .dmx-team{--dmx-ok:#17653F;--dmx-ko:#A82828}
  :root[data-theme="dark"] .dmx-team{--dmx-ok:#6FD3A4;--dmx-ko:#FF9B9B}
  @media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .dmx-team{--dmx-ok:#6FD3A4;--dmx-ko:#FF9B9B}}
  .dmx-q,.dmx-av{border:1px solid var(--line);border-radius:12px;padding:12px;margin:4px 0 12px;font-size:15px;line-height:1.45}
  .dmx-q b,.dmx-av b{font-size:17px;line-height:1.3}.dmx-q p,.dmx-av p{margin:4px 0 0}.dmx-q .row{margin-top:12px}
  .dmx-av{border-color:var(--dmx-ko)}.dmx-av b{color:var(--dmx-ko)}
  html .dmx-team .btn.dmx-mal{background:#B42323;border-color:#B42323;color:#fff}
  html .modal.dmx-team .iconbtn[data-x]{min-width:44px;min-height:44px}
  .dmx-no summary::before{content:"›";margin-right:8px;font-size:17px}.dmx-no[open] summary::before{transform:rotate(90deg)}
  .dmx-no summary{min-height:44px;display:flex;align-items:center;font-size:15px;font-weight:600;cursor:pointer}
  .dmx-t{width:100%;border-collapse:collapse;font-size:15px;margin:4px 0 8px}
  .dmx-t th,.dmx-t td{padding:8px 4px;border-bottom:1px solid var(--line);text-align:right;font-variant-numeric:tabular-nums}
  .dmx-t th:first-child{text-align:left;font-weight:400}.dmx-t thead th{font-size:13px;color:var(--muted);font-weight:600;vertical-align:bottom}.dmx-t .s th,.dmx-t .s td{font-weight:700;border-bottom:0}
  .dmx-fs{border:0;margin:0;padding:0}.dmx-fs legend{font-size:15px;font-weight:700;padding:0;margin-bottom:4px}
  .dmx-op{display:flex;gap:8px;align-items:flex-start;min-height:44px;padding:8px 0;cursor:pointer}
  html .modal.dmx-team .dmx-op input{width:20px;height:20px;min-height:20px;flex:none;margin:4px 0 0;accent-color:var(--accent)}
  .dmx-op b{display:block;font-size:15px}.dmx-op small{display:block;font-size:15px;color:var(--muted);line-height:1.4}
  .dmx-pie{margin-top:12px;flex-wrap:wrap}
  @media (max-width:520px){.dmx-row{grid-template-columns:1fr}.dmx-pie .btn{flex:1 1 auto;justify-content:center}}
  .dmx-row input.dmx-nm{font-weight:700;min-height:34px;padding:4px 8px}
  .dmx-teambtn{position:relative;display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 12px 0 12px;border-radius:999px;border:0;background:var(--accent-soft);color:var(--accent);font:inherit;font-weight:700;font-size:15px;cursor:pointer;transition:background .15s,transform .1s}
  .dmx-teambtn:hover{background:color-mix(in srgb,var(--accent) 18%,transparent)}
  .dmx-badge{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 4px;border-radius:8px;background:var(--bad);color:#fff;font-size:13px;font-weight:800;display:grid;place-items:center;box-shadow:0 0 0 2px var(--bg)}
  .dmx-badge[hidden]{display:none}
  @media (max-width:760px){.dmx-teambtn{width:38px;padding:0;justify-content:center}.dmx-tl{display:none}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clone = o => (o == null ? o : JSON.parse(JSON.stringify(o)));
  const el = html => { const d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstElementChild; };
  const onReady = fn => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn) : fn();

  /* ---------- sin configurar ---------- */
  if (!CFG.supabaseUrl || !CFG.supabaseAnonKey || /PON_AQUI/.test(CFG.supabaseUrl + CFG.supabaseAnonKey) || !window.supabase) {
    window.claude = { use: () => Promise.reject({ code: "not_configured" }) };
    onReady(() => document.body.appendChild(el(`<div class="dmx-ov"><div class="dmx-box"><h1>Falta configurar Supabase</h1>
      <p class="muted">Rellena <b>config.js</b> con la URL y la clave pública (anon) de tu proyecto de Supabase.</p></div></div>`)));
    return;
  }

  const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  let me = null;
  let resolveDb; const dbReady = new Promise(r => (resolveDb = r));

  /* ---------- base de datos con la API del artefacto ---------- */
  const cache = {};          // colección -> Map(id -> data)
  const loaded = {};         // colección -> Promise
  const collSubs = {};       // colección -> Set(fn)
  const docSubs = {};        // "col/id" -> Set(fn)
  const split = path => { const p = String(path).split("/"); return { coll: p.slice(0, -1).join("/"), id: p[p.length - 1] }; };
  const docSnap = (coll, id) => { const d = cache[coll] && cache[coll].get(id); return { id, exists: d !== undefined, data: () => d }; };
  const collSnap = (coll, fromCache) => {
    const m = cache[coll] || new Map();
    const docs = [...m].map(([id, d]) => ({ id, exists: true, data: () => d }));
    return { docs, size: docs.length, empty: !docs.length, metadata: { fromCache: !!fromCache }, forEach: f => docs.forEach(f) };
  };
  function emit(coll, id) {
    (collSubs[coll] || []).forEach(f => { try { f(collSnap(coll, false)); } catch (e) { console.error(e); } });
    (docSubs[coll + "/" + id] || []).forEach(f => { try { f(docSnap(coll, id)); } catch (e) { console.error(e); } });
  }
  async function fetchColl(coll) {
    const m = new Map(); const step = 1000; // con orden fijo: sin él, al pasar de 1.000 podrían repetirse unos y faltar otros
    for (let from = 0; ; from += step) {
      const { data, error } = await sb.from("docs").select("id,data").eq("collection", coll).order("id").range(from, from + step - 1);
      if (error) throw { code: error.code || "db_error", message: error.message };
      data.forEach(r => m.set(r.id, r.data));
      if (data.length < step) break;
    }
    cache[coll] = m;
  }
  const ensure = coll => (loaded[coll] = loaded[coll] || fetchColl(coll).catch(e => { delete loaded[coll]; throw e; }));

  function startRealtime() {
    sb.channel("dm-docs").on("postgres_changes", { event: "*", schema: "public", table: "docs" }, p => {
      const row = p.eventType === "DELETE" ? p.old : p.new; if (!row || !row.collection) return;
      const m = cache[row.collection]; if (!m) return;
      if (p.eventType === "DELETE") { if (!m.has(row.id)) return; m.delete(row.id); }
      else { if (JSON.stringify(m.get(row.id)) === JSON.stringify(row.data)) return; m.set(row.id, row.data); }
      emit(row.collection, row.id);
    }).subscribe();
    // al volver a la pestaña, refresca por si se perdió algún cambio
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") return;
      Object.keys(cache).forEach(coll => fetchColl(coll).then(() => (collSubs[coll] || []).forEach(f => f(collSnap(coll, false)))).catch(() => {}));
    });
  }

  const db = {
    collection(coll) {
      return {
        onSnapshot(cb, onErr) {
          (collSubs[coll] = collSubs[coll] || new Set()).add(cb);
          ensure(coll).then(() => cb(collSnap(coll, false))).catch(e => onErr && onErr(e));
          return () => collSubs[coll].delete(cb);
        },
        async get() { await ensure(coll); return collSnap(coll, false); },
        doc(id) { return db.doc(coll + "/" + id); }
      };
    },
    doc(path) {
      const { coll, id } = split(path);
      return {
        id,
        onSnapshot(cb, onErr) {
          const k = coll + "/" + id; (docSubs[k] = docSubs[k] || new Set()).add(cb);
          ensure(coll).then(() => cb(docSnap(coll, id))).catch(e => onErr && onErr(e));
          return () => docSubs[k].delete(cb);
        },
        async get() { await ensure(coll); return docSnap(coll, id); },
        async set(data) {
          const d = clone(data);
          if (coll === "sessions" && d && me && !(window.DMpap && DMpap.tal.has("sessions/" + id))) {
            // quién creó y quién registró cada sesión (para el histórico por entrenador y las sustituciones)
            const prev = cache.sessions && cache.sessions.get(id);
            if (!d.creadaPor) d.creadaPor = (prev && prev.creadaPor) || me.nombre;
            if (d.estado === "hecha" && !d.registradaPor) d.registradaPor = (prev && prev.registradaPor) || me.nombre;
          }
          const { error } = await sb.from("docs").upsert({ collection: coll, id, data: d, updated_by: me && me.id, updated_at: new Date().toISOString() });
          if (error) throw { code: error.code || "db_error", message: error.message };
          (cache[coll] = cache[coll] || new Map()).set(id, d); emit(coll, id);
        },
        async delete() {
          const { error } = await sb.from("docs").delete().eq("collection", coll).eq("id", id);
          if (error) throw { code: error.code || "db_error", message: error.message };
          if (cache[coll]) cache[coll].delete(id); emit(coll, id);
        }
      };
    }
  };

  window.claude = {
    use(name) {
      if (name === "db") return dbReady;
      if (name === "user") return dbReady.then(() => ({ id: me.id, name: me.nombre, email: me.email, rol: me.rol }));
      return Promise.reject({ code: "not_available" }); // sample (IA) y mcp (Drive/Notion) no existen fuera de claude.ai
    }
  };
  let team = [];
  window.DM = { sb, get me() { return me; }, get team() { return team; }, get porAprobar() { return porAprobar; }, openTeam: () => openTeam(), logout: () => logout() };
  window.dmYo = () => (me && me.nombre) || "";
  async function loadTeam() {
    const { data } = await sb.from("profiles").select("id,nombre,rol").in("rol", ["admin", "entrenador"]).order("nombre");
    team = (data || []).filter(p => p.nombre);
    window.dispatchEvent(new Event("dm-team"));
  }

  /* ---------- login ---------- */
  let ov = null;
  function overlay(html) { onReady(() => { if (ov) ov.remove(); ov = el(`<div class="dmx-ov">${html}</div>`); document.body.appendChild(ov); }); }
  function closeOverlay() { if (ov) { ov.remove(); ov = null; } }

  function showLogin(mode = "entrar", msg = "") {
    overlay(`<form class="dmx-box" id="dmx-f">
      <div class="brand"><b>DE MOVEMENT</b><span>book</span></div>
      <div class="dmx-tab"><button type="button" data-m="entrar" aria-pressed="${mode === "entrar"}">Entrar</button><button type="button" data-m="alta" aria-pressed="${mode === "alta"}">Crear cuenta</button></div>
      ${mode === "alta" ? `<label class="f">Nombre<input name="nombre" autocomplete="name" required></label>` : ""}
      <label class="f">Email<input name="email" type="email" autocomplete="email" required></label>
      <label class="f">Contraseña<input name="pass" type="password" minlength="8" autocomplete="${mode === "alta" ? "new-password" : "current-password"}" required></label>
      <button class="btn primary" type="submit">${mode === "alta" ? "Crear cuenta" : "Entrar"}</button>
      ${mode === "entrar" ? `<button class="btn ghost sm" type="button" id="dmx-forgot">He olvidado la contraseña</button>` : `<p class="small muted">Un admin del equipo tendrá que aprobar tu cuenta antes de que veas los datos.</p>`}
      <div id="dmx-msg" role="alert"></div></form>`);
    onReady(() => {
      const f = ov.querySelector("#dmx-f"), out = ov.querySelector("#dmx-msg");
      const mal = t => { out.className = "errm"; out.innerHTML = t ? `${icAviso(15)}<span>${esc(t)}</span>` : ""; }; mal(msg);
      ov.querySelectorAll("[data-m]").forEach(b => (b.onclick = () => showLogin(b.dataset.m)));
      const fg = ov.querySelector("#dmx-forgot");
      if (fg) fg.onclick = async () => {
        const email = f.email.value.trim(); if (!email) { falla(f.email, "Escribe tu email"); return; }
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
        if (error) { mal(error.message); return; } out.className = "dmx-ok"; out.textContent = "Te he enviado un email para cambiar la contraseña.";
      };
      f.onsubmit = async e => {
        e.preventDefault(); mal(""); const lib = ocupa(f.querySelector("[type=submit]"), mode === "alta" ? "Creando cuenta…" : "Entrando…");
        const email = f.email.value.trim(), password = f.pass.value;
        if (mode === "alta") {
          const { data, error } = await sb.auth.signUp({ email, password, options: { data: { nombre: f.nombre.value.trim() }, emailRedirectTo: location.origin + location.pathname } });
          if (error) { lib(); mal(error.message); return; }
          if (!data.session) { lib(); out.className = "dmx-ok"; out.textContent = "Cuenta creada. Revisa tu email para confirmarla y luego entra."; return; }
        } else {
          const { error } = await sb.auth.signInWithPassword({ email, password });
          if (error) { lib(); mal(error.message === "Invalid login credentials" ? "Email o contraseña incorrectos." : error.message); return; }
        }
        const { data: { user } } = await sb.auth.getUser(); if (user) enter(user); else lib();
      };
    });
  }

  function showPending(p) {
    overlay(`<div class="dmx-box"><h1>${p && p.rol === "baja" ? "Sin acceso" : "Pendiente de aprobar"}</h1>
      <p class="muted">Hola${p && p.nombre ? " " + esc(p.nombre) : ""}. ${p && p.rol === "baja" ? "Tu cuenta no tiene acceso ahora mismo." : "Un admin del equipo tiene que aprobar tu cuenta. Cuando lo haga, pulsa «Comprobar»."}</p>
      <div class="row"><button class="btn primary" id="dmx-re">Comprobar</button><button class="btn" id="dmx-out">Salir</button></div></div>`);
    onReady(() => {
      ov.querySelector("#dmx-re").onclick = () => location.reload();
      ov.querySelector("#dmx-out").onclick = () => sb.auth.signOut().then(() => location.reload());
    });
  }

  let entering = false;
  async function enter(user) {
    if (me || entering) return; entering = true;
    const { data: p, error } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();
    entering = false;
    if (error) { showLogin("entrar", "No se ha podido leer tu perfil: " + error.message); return; }
    if (!p || !MEMBER(p.rol)) { showPending(p); return; }
    me = p; closeOverlay(); startRealtime(); addUserMenu(); loadTeam(); resolveDb(db);
  }

  /* ---------- menú de usuario y panel Equipo ---------- */
  // El menú de usuario (nombre, salir) lo dibuja book.js dentro del desplegable; aquí solo el botón Equipo para admins.
  const USERS_I = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
  let porAprobar; // cuentas pendientes, para «Centro»: undefined = sin mirar aún, null = no se ha podido
  async function refreshPendientes() {
    if (!me || me.rol !== "admin") return;
    let r; try { r = await sb.from("profiles").select("id,nombre,email,created_at").eq("rol", "pendiente").order("created_at"); } catch (e) { r = { error: e }; }
    porAprobar = r.error || !r.data ? null : r.data; window.dispatchEvent(new Event("dm-pendientes"));
    if (!porAprobar) return; const count = porAprobar.length;
    const b = document.querySelector("#dmx-team .dmx-badge"); if (!b) return;
    b.textContent = count || ""; b.hidden = !count;
    document.querySelector("#dmx-team").setAttribute("aria-label", count ? `Personas y copias · ${count} pendiente${count > 1 ? "s" : ""} de aprobar` : "Personas y copias");
  }
  function addUserMenu() {
    onReady(() => {
      const bar = document.querySelector(".top-in"); if (!bar || bar.querySelector(".dmx-me")) return;
      if (me.rol !== "admin") return;
      const m = el(`<div class="dmx-me"><button class="dmx-teambtn" id="dmx-team" aria-label="Personas y copias" title="Personas y copias">${USERS_I}<span class="dmx-tl">Personas</span><span class="dmx-badge" hidden></span></button></div>`);
      const mnu = bar.querySelector(".mnu"); mnu ? bar.insertBefore(m, mnu) : bar.appendChild(m);
      m.querySelector("#dmx-team").onclick = openTeam;
      refreshPendientes(); setInterval(refreshPendientes, 60000);
    });
  }
  const logout = () => { if (confirm("¿Cerrar sesión?")) sb.auth.signOut().then(() => location.reload()); };

  /* ---------- panel Equipo (solo admins) ----------
     Los permisos los hace cumplir la base de datos (supabase-schema.sql, 5 y 7): aquí solo se explican y se confirman.
     Ojo: si la base de datos rechaza un cambio de rol no da error, devuelve 0 filas; por eso se pide siempre `.select()`. */
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const mismo = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
  const suyos = nombre => [...((cache.clients && cache.clients.values()) || [])].filter(c => c && c.activo !== false && nombre && mismo(c.entrenador, nombre)).length;
  const PASA = {
    admin: "Verá y editará los datos de todos los clientes, también los de salud. Además podrá aprobar cuentas, cambiar roles, borrar clientes e importar copias.",
    entrenador: "Verá y editará los datos de todos los clientes, también los de salud.",
    pendiente: "Dejará de ver los datos hasta que un admin vuelva a aprobar su cuenta.",
    baja: "Dejará de ver los datos. Su cuenta y lo que ha registrado no se borran, y puedes devolverle el acceso cuando quieras."
  };
  const TIPOS = [["Clientes", "clients"], ["Sesiones", "sessions"], ["Plantillas", "templates"], ["Ejercicios", "ejercicios"], ["Marcas y mediciones", "metrics"], ["Valoraciones", "valoraciones"], ["Ajustes del equipo", "config"], ["Incidencias", "incidencias"], ["Comunidad", "foro", "foromsg"], ["Chat de clientes", "chatcli", "chatleido"], ["Comunicados", "comunicados", "comleido", "programados"], ["Clientes sin venir", "inactivos"], ["Mensualidades", "pagos", "pagados"], ["Vacaciones", "vacaciones"]];
  const tipoDe = c => (TIPOS.find(t => t.indexOf(c) > 0) || [/^sg/.test(c) ? "Smart Groups" : "Otros"])[0];
  const porTipo = L => { const g = new Map(); L.forEach(d => { const t = tipoDe(d.collection); g.set(t, (g.get(t) || 0) + 1); }); return [...TIPOS.map(t => t[0]), "Smart Groups", "Otros"].filter(t => g.has(t)).map(t => [t, g.get(t)]); };
  const clave = d => d.collection + "/" + d.id;
  // texto igual aunque las claves vengan en otro orden
  const firma = v => Array.isArray(v) ? "[" + v.map(firma).join() + "]" : v && typeof v === "object" ? "{" + Object.keys(v).sort().map(k => JSON.stringify(k) + ":" + firma(v[k])).join() + "}" : JSON.stringify(v);
  const cuandoTx = iso => { const d = new Date(/^\d{4}-\d\d-\d\d$/.test(iso) ? iso + "T12:00:00" : iso); return iso && !isNaN(d) ? d.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }) + (/T/.test(iso) ? " a las " + d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }) : "") : ""; };

  /* lee TODOS los datos y comprueba que no falta ninguno (el servidor da como mucho 1.000 por petición) */
  async function leeTodo(avisa) {
    const total = async () => { const { count, error } = await sb.from("docs").select("id", { count: "exact", head: true }); if (error) throw error; return count || 0; };
    for (let intento = 0; intento < 2; intento++) {
      const m = new Map(), n = await total();
      for (let from = 0; from < n;) {
        const { data, error } = await sb.from("docs").select("collection,id,data,updated_at").order("collection").order("id").range(from, from + 999);
        if (error) throw error; if (!data.length) break;
        data.forEach(d => m.set(clave(d), d)); from += data.length; if (avisa) avisa(Math.min(m.size, n), n);
      }
      if (m.size >= await total()) return [...m.values()].filter(d => clave(d) !== "config/copia" && d.collection !== "papelera"); // si alguien ha guardado algo a la vez, se repite. config/copia = cuándo se hizo la última: ni se exporta ni se compara; la papelera (papelera.js) tampoco
    }
    throw new Error("No han llegado todos los datos");
  }
  function descargaCopia(docs) {
    const ahora = new Date(), dos = n => String(n).padStart(2, "0");
    const blob = new Blob([JSON.stringify({ formato: "dm-sesiones-copia", version: 1, creada: ahora.toISOString(), total: docs.length, docs: docs.map(d => ({ collection: d.collection, id: d.id, data: d.data })) })], { type: "application/json" });
    const a = document.createElement("a"), url = URL.createObjectURL(blob); a.href = url;
    a.download = `dm-sesiones-copia-${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}-${dos(ahora.getHours())}${dos(ahora.getMinutes())}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); window.dispatchEvent(new Event("dm-copia")); return a.download;
  }

  async function openTeam() {
    if (!me || me.rol !== "admin" || document.querySelector(".dmx-team")) return;
    const antes = document.activeElement;
    const bg = el(`<div class="modal-bg"><div class="modal dmx-team" role="dialog" aria-modal="true" aria-labelledby="dmx-h"><div class="row"><h2 id="dmx-h" tabindex="-1">Personas y copias</h2><span class="spacer"></span><button class="iconbtn" data-x aria-label="Cerrar">✕</button></div>
      <div id="dmx-eq"><p class="dmx-msg" id="dmx-msg-eq" role="status"></p><div id="dmx-list"><p class="dmx-p">Cargando el equipo…</p></div>
      <section class="dmx-sec"><h3>Exportar copia</h3>
        <p class="dmx-p">Descarga un archivo con todos los datos de la app. No cambia nada. No incluye las cuentas ni las contraseñas.</p>
        <p class="dmx-p"><b>Lleva datos de salud:</b> guárdalo en un sitio privado y no lo envíes por WhatsApp ni por correo.</p>
        <button type="button" class="btn" id="dmx-exp">Exportar copia</button><p class="dmx-msg" id="dmx-expmsg" role="status"></p></section>
      <section class="dmx-sec"><h3>Importar copia</h3>
        <p class="dmx-p">Recupera datos de un archivo exportado antes. Puede sustituir lo que hay ahora en la app para todo el equipo.</p>
        <p class="dmx-p">Al elegir el archivo verás qué cambiaría. No se guarda nada hasta que lo confirmes.</p>
        <label class="btn" id="dmx-impl" tabindex="0" role="button">Elegir archivo…<input type="file" accept=".json,application/json" id="dmx-imp" hidden></label><p class="dmx-msg" id="dmx-impmsg" role="status"></p></section></div>
      <div id="dmx-iv" hidden></div></div></div>`);
    document.body.appendChild(bg);
    const $ = s => bg.querySelector(s); let ocupado = false;
    const close = () => { if (ocupado) return; bg.remove(); document.removeEventListener("keydown", tecla); if (antes && antes.isConnected) antes.focus(); };
    const tecla = e => { if (e.key === "Escape") { const c = $("[data-no]"); c ? c.click() : close(); } };
    document.addEventListener("keydown", tecla); $("#dmx-h").focus({ preventScroll: true });
    bg.addEventListener("click", e => { if (e.target === bg || e.target.closest("[data-x]")) close(); });
    const di = (q, t, mal) => { const m = $(q); if (!m) return; m.textContent = t; m.className = "dmx-msg" + (t ? mal ? " mal" : " bien" : ""); };

    /* ---- personas ---- */
    let P = [];
    const fila = (p, uno) => `<div class="dmx-row" data-p="${esc(p.id)}"><div><input class="dmx-nm" value="${esc(p.nombre || "")}" aria-label="Nombre de entrenador de ${esc(p.email)}" placeholder="Nombre"><small>${esc(p.email)}</small></div>
      ${p.rol === "pendiente" ? `<div class="dmx-ap"><button type="button" class="btn${uno === true ? " primary" : ""}" data-rol="entrenador">Aprobar</button><button type="button" class="btn" data-rol="baja">Rechazar</button></div>`
        : p.id === me.id ? `<p class="dmx-yo">${ROLES[p.rol]} · eres tú</p>`
        : `<select aria-label="Rol de ${esc(p.nombre || p.email)}">${Object.entries(ROLES).map(([k, v]) => `<option value="${k}"${p.rol === k ? " selected" : ""}>${v}</option>`).join("")}</select>`}</div>`;
    function pinta() {
      const g = r => P.filter(p => r.includes(p.rol)), pe = g(["pendiente"]), ok = g(["admin", "entrenador"]), no = g(["baja"]);
      $("#dmx-list").innerHTML = `${pe.length ? `<h3>Por aprobar (${pe.length})</h3>${pe.map(p => fila(p, pe.length === 1)).join("")}` : ""}<h3>Con acceso (${ok.length})</h3><p class="dmx-p">El nombre debe ser igual que el del entrenador en las fichas de sus clientes.</p>${ok.map(fila).join("")}
        ${no.length ? `<details class="dmx-no"><summary>Sin acceso (${no.length})</summary>${no.map(fila).join("")}</details>` : ""}`;
    }
    async function load() {
      const { data, error } = await sb.from("profiles").select("*").order("created_at");
      if (error || !data) { $("#dmx-list").innerHTML = `<p class="dmx-msg mal">No se ha podido cargar el equipo. Revisa la conexión.</p><button type="button" class="btn" id="dmx-otra">Reintentar</button>`; $("#dmx-otra").onclick = load; return; }
      P = data; pinta();
    }
    // pregunta debajo de la persona; nada se guarda hasta pulsar el botón
    function pregunta(row, { t, p, si, mal, hacer, volver }) {
      const o = $("[data-no]"); if (o) o.click(); row = $(`[data-p="${row.dataset.p}"]`); if (!row) return;
      const c = el(`<div class="dmx-q" role="group" aria-label="${esc(t)}"><b>${esc(t)}</b>${p.filter(Boolean).map(x => `<p>${esc(x)}</p>`).join("")}<div class="row"><button type="button" class="btn" data-no>Cancelar</button><span class="spacer"></span><button type="button" class="btn ${mal ? "dmx-mal" : "primary"}" data-si>${esc(si)}</button></div></div>`);
      row.classList.add("pide"); row.after(c); c.scrollIntoView({ block: "nearest" }); c.querySelector("[data-no]").focus({ preventScroll: true });
      const fin = () => { c.remove(); row.classList.remove("pide"); };
      c.querySelector("[data-no]").onclick = () => { fin(); volver(); };
      c.querySelector("[data-si]").onclick = async e => { const b = e.currentTarget; ocupa(b); c.querySelector("[data-no]").disabled = true; ocupado = true; let err = ""; try { err = await hacer(); } catch (_) { err = "No hay conexión."; } ocupado = false; fin(); await load(); if (err) di("#dmx-msg-eq", "No se ha cambiado. " + err, true); $("#dmx-msg-eq").scrollIntoView({ block: "nearest" }); };
    }
    const guarda = async (id, x) => { const { data, error } = await sb.from("profiles").update(x).eq("id", id).select("id"); return error ? (/al menos un admin/.test(error.message) ? "Tiene que quedar al menos un admin." : error.message) : !data || !data.length ? "Tu cuenta ya no tiene permiso de administrador." : ""; };
    function pideRol(row, rol) {
      const p = P.find(x => x.id === row.dataset.p); if (!p || p.rol === rol) return; const n = p.nombre || p.email, k = suyos(p.nombre), quita = !MEMBER(rol), nuevo = p.rol === "pendiente"; di("#dmx-msg-eq", "");
      pregunta(row, {
        t: nuevo && rol === "entrenador" ? `¿Aprobar a ${n}?` : nuevo && rol === "baja" ? `¿Rechazar a ${n}?` : rol === "baja" ? `¿Quitar el acceso a ${n}?` : rol === "pendiente" ? `¿Dejar a ${n} pendiente de aprobar?` : `¿Cambiar a ${n} de ${ROLES[p.rol]} a ${ROLES[rol]}?`,
        p: [nuevo && rol === "entrenador" ? `Comprueba que su correo es ${p.email}.` : "", nuevo && rol === "baja" ? "No verá ningún dato. Podrás darle acceso más adelante desde «Sin acceso»." : PASA[rol], p.rol === "admin" && rol === "entrenador" ? "Dejará de poder aprobar cuentas, cambiar roles, borrar clientes e importar copias." : "", quita && k ? `Tiene ${pl(k, "cliente activo", "clientes activos")} a su nombre: tendrás que pasarlos a otro entrenador en sus fichas.` : ""],
        si: nuevo && rol === "entrenador" ? "Aprobar" : nuevo && rol === "baja" ? "Rechazar" : rol === "baja" ? "Quitar acceso" : "Cambiar rol", mal: quita,
        volver: () => { const s = row.querySelector("select"); if (s) { s.value = p.rol; s.focus({ preventScroll: true }); } },
        hacer: async () => { const e = await guarda(p.id, { rol }); if (!e) { di("#dmx-msg-eq", rol === "baja" ? `✓ ${n} ya no tiene acceso.` : rol === "pendiente" ? `✓ ${n} queda pendiente de aprobar.` : `✓ ${n} ahora es ${ROLES[rol]}.`); loadTeam(); refreshPendientes(); } return e; }
      });
      const s = row.isConnected && row.querySelector("select"); if (s) s.value = rol; // si había otra pregunta abierta, al cerrarla volvió al rol de antes
    }
    $("#dmx-list").addEventListener("click", e => { const b = e.target.closest("[data-rol]"); if (b) pideRol(b.closest(".dmx-row"), b.dataset.rol); });
    $("#dmx-list").addEventListener("change", e => {
      const t = e.target, row = t.closest(".dmx-row"); if (!row) return; if (t.tagName === "SELECT") return pideRol(row, t.value);
      const p = P.find(x => x.id === row.dataset.p), nombre = t.value.trim(), k = suyos(p.nombre); if (!nombre || nombre === p.nombre) { t.value = p.nombre || ""; return; } di("#dmx-msg-eq", "");
      const hacer = async () => { const e = await guarda(p.id, { nombre }); if (!e) { if (p.id === me.id) me.nombre = nombre; di("#dmx-msg-eq", `✓ Nombre guardado: ${nombre}.`); loadTeam(); } return e; };
      if (!k || mismo(nombre, p.nombre)) { hacer().catch(() => "No hay conexión.").then(async e => { await load(); if (e) di("#dmx-msg-eq", "No se ha cambiado. " + e, true); }); return; }
      pregunta(row, { t: `¿Cambiar «${p.nombre}» por «${nombre}»?`, p: [`${pl(k, "cliente activo tiene", "clientes activos tienen")} «${p.nombre}» como entrenador y no se ${k === 1 ? "cambia" : "cambian"} solos: dejará de verlos como suyos hasta que lo cambies en sus fichas.`], si: "Cambiar nombre", mal: true, volver: () => { t.value = p.nombre || ""; }, hacer });
    });
    load();

    /* ---- exportar ---- */
    $("#dmx-exp").onclick = async e => {
      const b = e.currentTarget; b.disabled = true; b.setAttribute("aria-busy", "true"); di("#dmx-expmsg", "Preparando la copia…");
      try { const D = await leeTodo((a, n) => di("#dmx-expmsg", `Preparando la copia: ${a} de ${n}…`)), g = Object.fromEntries(porTipo(D)); descargaCopia(D); di("#dmx-expmsg", `✓ Copia completa: ${pl(D.length, "registro", "registros")} (${pl(g.Clientes || 0, "cliente", "clientes")} y ${pl(g.Sesiones || 0, "sesión", "sesiones")}). Está en tus descargas.`); }
      catch (_) { di("#dmx-expmsg", "No se ha podido hacer la copia y no se ha descargado nada. Revisa la conexión y vuelve a intentarlo.", true); }
      b.disabled = false;
    };

    /* ---- importar ---- */
    $("#dmx-impl").onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("#dmx-imp").click(); } };
    $("#dmx-imp").onchange = async e => {
      const f = e.target.files[0]; e.target.value = ""; if (!f) return; di("#dmx-impmsg", "Leyendo el archivo…"); let j;
      try { j = JSON.parse(await f.text()); } catch (_) { di("#dmx-impmsg", "Este archivo no se puede leer. Elige uno descargado con «Exportar copia». No se ha cambiado nada.", true); return; }
      const m = new Map(); if (j && j.formato === "dm-sesiones-copia" && Array.isArray(j.docs)) j.docs.forEach(d => { if (d && typeof d.collection === "string" && d.collection && d.id && d.data && typeof d.data === "object") m.set(clave(d), { collection: d.collection, id: String(d.id), data: d.data }); });
      if (!m.size) { di("#dmx-impmsg", "Este archivo no es una copia de DE MOVEMENT book. No se ha cambiado nada.", true); return; }
      const mal = j.docs.length - m.size + Math.max(0, (j.total || 0) - j.docs.length);
      try { const hoy = await leeTodo(); di("#dmx-impmsg", ""); previa({ f: f.name, creada: j.creada || "", L: [...m.values()], mal, modo: "faltan", copia: false }, hoy); }
      catch (_) { di("#dmx-impmsg", "No se ha podido comparar con los datos de la app. Revisa la conexión. No se ha cambiado nada.", true); }
    };
    function compara(X, hoy) {
      const H = new Map(hoy.map(d => [clave(d), d])), dia = /^\d{4}-\d\d-\d\d$/.test(X.creada) ? X.creada + "T00:00:00" : X.creada, t = dia ? +new Date(dia) : NaN;
      X.nuevos = []; X.distintos = []; X.iguales = 0; X.L.forEach(d => { const h = H.get(clave(d)); if (!h) X.nuevos.push(d); else if (firma(h.data) === firma(d.data)) X.iguales++; else X.distintos.push(d); });
      X.despues = isNaN(t) ? null : X.distintos.filter(d => +new Date(H.get(clave(d)).updated_at) > t).length;
      X.huella = new Set(X.distintos.map(d => clave(d) + (H.get(clave(d)).updated_at || ""))); // lo que se va a sustituir, tal como está ahora
      const E = new Set(X.L.map(clave)); X.solo = hoy.filter(d => !E.has(clave(d))).length;
    }
    const volver = () => { $("#dmx-iv").hidden = true; $("#dmx-iv").innerHTML = ""; $("#dmx-eq").hidden = false; $("#dmx-h").textContent = "Personas y copias"; $("#dmx-impl").scrollIntoView({ block: "center" }); $("#dmx-impl").focus({ preventScroll: true }); };
    function previa(X, hoy, aviso) {
      if (hoy) compara(X, hoy); const v = $("#dmx-iv"), N = X.nuevos.length, D = X.distintos.length, sus = X.modo === "todo" && D > 0; $("#dmx-eq").hidden = true; v.hidden = false; $("#dmx-h").textContent = "Importar copia";
      const gn = Object.fromEntries(porTipo(X.nuevos)), gd = Object.fromEntries(porTipo(X.distintos)), T = porTipo([...X.nuevos, ...X.distintos]).map(x => x[0]);
      const op = (k, t, s) => `<label class="dmx-op"><input type="radio" name="dmx-modo" value="${k}"${X.modo === k ? " checked" : ""}><span><b>${t}</b><small>${s}</small></span></label>`;
      v.innerHTML = `${aviso ? `<p class="dmx-msg mal" role="alert">${esc(aviso)}</p>` : ""}<p class="dmx-p"><b>${esc(X.f)}</b><br>${cuandoTx(X.creada) ? `Copia del ${esc(cuandoTx(X.creada))}` : "Sin fecha"} · ${pl(X.L.length, "registro", "registros")}</p>
        ${X.mal ? `<p class="dmx-msg mal">⚠ ${X.mal === 1 ? "Falta 1 registro o está dañado" : `Faltan ${X.mal} registros o están dañados`} en el archivo. No se ${X.mal === 1 ? "importará" : "importarán"}.</p>` : ""}
        ${!N && !D ? `<p class="dmx-msg bien">✓ Todo lo que hay en esta copia ya está igual en la app. No hay nada que importar.</p><div class="row"><button type="button" class="btn" data-no>Volver a Personas y copias</button></div>` : `
        <table class="dmx-t"><thead><tr><th scope="col">En la copia</th><th scope="col">No están en la app</th><th scope="col">Son distintos</th></tr></thead><tbody>${T.map(t => `<tr><th scope="row">${t}</th><td>${gn[t] || "–"}</td><td>${gd[t] || "–"}</td></tr>`).join("")}<tr class="s"><th scope="row">Total</th><td>${N}</td><td>${D}</td></tr></tbody></table>
        <p class="dmx-p">${X.iguales ? `${pl(X.iguales, "registro ya está igual", "registros ya están iguales")}. ` : ""}${X.solo ? `Lo que está en la app y no en la copia (${pl(X.solo, "registro", "registros")}) no se borra.` : ""}</p>
        ${D ? `<fieldset class="dmx-fs"><legend>¿Qué quieres hacer?</legend>${N ? op("faltan", `Añadir solo lo que falta (${N})`, "No toca nada de lo que hay ahora. Puede volver a aparecer algo que se borró a propósito.") : ""}${op("todo", N ? `Añadir lo que falta y sustituir lo distinto (${N + D})` : `Sustituir lo distinto (${D})`, `${pl(D, "registro volverá", "registros volverán")} a como ${D === 1 ? "estaba" : "estaban"} en la copia.`)}</fieldset>` : `<p class="dmx-p">Se ${N === 1 ? "añadirá 1 registro" : `añadirán ${N} registros`}. No se sustituye nada. Puede volver a aparecer algo que se borró a propósito.</p>`}
        ${sus ? `<div class="dmx-av"><b>⚠ Se perderá lo que hay ahora en ${pl(D, "registro", "registros")}</b><p>${X.despues === null ? "El archivo no dice cuándo se hizo: no podemos saber si hay trabajo más reciente." : X.despues ? `${pl(X.despues, "se ha guardado", "se han guardado")} en la app después de hacer la copia: ese trabajo se perdería para todo el equipo.` : "Ninguno se ha guardado en la app después de hacer la copia."} No hay botón de deshacer.</p><p>${X.copia ? "✓ Copia de ahora descargada. Comprueba que está en tus descargas antes de seguir." : "Antes, descarga una copia de cómo está todo ahora. Es la única forma de volver atrás."}</p></div>` : ""}
        <div class="row dmx-pie"><button type="button" class="btn" data-no>Cancelar</button><span class="spacer"></span>${sus && !X.copia ? `<button type="button" class="btn primary" id="dmx-seg">Descargar copia de ahora</button>` : `<button type="button" class="btn ${sus ? "dmx-mal" : "primary"}" id="dmx-ya"${X.modo === "faltan" && !N ? " disabled" : ""}>${sus ? (N ? `Añadir ${N} y sustituir ${D}` : `Sustituir ${pl(D, "registro", "registros")}`) : `Añadir ${pl(N, "registro", "registros")}`}</button>`}</div>`}
        <p class="dmx-msg" id="dmx-ivmsg" role="status"></p>`;
      v.querySelector("[data-no]").onclick = volver;
      v.querySelectorAll("[name=dmx-modo]").forEach(r => (r.onchange = () => { X.modo = r.value; previa(X); const y = v.querySelector("[name=dmx-modo]:checked"); if (y) y.focus({ preventScroll: true }); }));
      const sg = v.querySelector("#dmx-seg"), ya = v.querySelector("#dmx-ya"), traba = b => { ocupado = b; v.querySelectorAll("button,input").forEach(x => (x.disabled = b)); };
      if (sg) sg.onclick = async () => { traba(true); di("#dmx-ivmsg", "Preparando la copia…"); try { const h = await leeTodo(); descargaCopia(h); X.copia = true; ocupado = false; previa(X, h); } catch (_) { traba(false); di("#dmx-ivmsg", "No se ha podido descargar la copia. No se ha cambiado nada.", true); } };
      if (ya) ya.onclick = async () => {
        traba(true); di("#dmx-ivmsg", "Comprobando…"); let hechos = 0; const antesH = X.huella;
        try {
          const h = await leeTodo(); compara(X, h);
          if (sus && [...X.huella].some(k => !antesH.has(k))) { ocupado = false; X.copia = false; previa(X, null, "Alguien ha guardado cambios mientras lo revisabas. Míralo otra vez y descarga una copia nueva."); return; }
          const L = sus ? [...X.nuevos, ...X.distintos] : X.nuevos;
          for (let i = 0; i < L.length; i += 200) {
            const { error } = await sb.from("docs").upsert(L.slice(i, i + 200).map(d => ({ ...d, updated_by: me.id, updated_at: new Date().toISOString() })), sus ? {} : { onConflict: "collection,id", ignoreDuplicates: true });
            if (error) throw error; hechos = Math.min(i + 200, L.length); di("#dmx-ivmsg", `Importando ${hechos} de ${L.length}… No cierres la app.`);
          }
          ocupado = false; v.innerHTML = `<p class="dmx-msg bien" role="status">✓ Copia importada: ${[X.nuevos.length ? pl(X.nuevos.length, "registro añadido", "registros añadidos") : "", sus && X.distintos.length ? pl(X.distintos.length, "sustituido", "sustituidos") : ""].filter(Boolean).join(" y ") || "no había nada nuevo"}.</p><div class="row"><span class="spacer"></span><button type="button" class="btn primary" id="dmx-rel">Recargar la app</button></div>`;
          v.querySelector("#dmx-rel").onclick = () => location.reload(); v.querySelector("#dmx-rel").focus();
        } catch (_) { traba(false); di("#dmx-ivmsg", hechos ? `Se ha parado a medias: ${hechos} registros guardados. Pulsa otra vez para seguir con el resto.` : "No se ha podido importar. No se ha cambiado nada: revisa la conexión y vuelve a intentarlo.", true); }
      };
      if (hoy) { bg.querySelector(".modal").scrollTop = 0; $("#dmx-h").focus({ preventScroll: true }); }
    }
  }

  /* ---------- arranque ---------- */
  sb.auth.onAuthStateChange((ev, s) => {
    if (ev === "PASSWORD_RECOVERY") {
      const np = prompt("Escribe tu nueva contraseña (mínimo 8 caracteres):");
      if (np) sb.auth.updateUser({ password: np }).then(({ error }) => alert(error ? error.message : "Contraseña cambiada."));
    }
    if (ev === "SIGNED_IN" && s && !me) enter(s.user);
  });
  sb.auth.getSession().then(({ data: { session } }) => (session ? enter(session.user) : showLogin()));
})();
