/* DE MOVEMENT book · capa Supabase
   Sustituye al runtime de claude.ai (window.claude.use("db")) por Supabase:
   - Login con email y contraseña, roles admin / entrenador / pendiente / baja.
   - Misma API que usaba el artefacto: db.collection(x).onSnapshot, db.doc("a/b").set/delete/onSnapshot.
   - Panel "Equipo" para admins: aprobar compañeros, cambiar roles, importar/exportar copia. */
(function () {
  "use strict";
  const CFG = window.DM_CONFIG || {};
  const ROLES = { admin: "Admin", entrenador: "Entrenador/a", pendiente: "Pendiente de aprobar", baja: "Sin acceso" };
  const MEMBER = r => r === "admin" || r === "entrenador";

  /* ---------- estilos de la capa ---------- */
  const css = `
  .dmx-ov{position:fixed;inset:0;z-index:100;background:var(--bg);display:grid;place-items:center;padding:16px;overflow:auto}
  .dmx-box{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:22px;width:min(400px,100%);display:flex;flex-direction:column;gap:12px;box-shadow:var(--shadow)}
  .dmx-box h1{font-size:22px}.dmx-box p{margin:0}
  .dmx-err{color:var(--bad);font-size:13.5px;min-height:1em}
  .dmx-ok{color:var(--ok);font-size:13.5px}
  .dmx-me{display:flex;align-items:center;gap:6px}
  .dmx-tab{display:flex;gap:4px;background:var(--surface-2);padding:3px;border-radius:10px}
  .dmx-tab button{flex:1;border:0;background:transparent;padding:7px;border-radius:8px;font-weight:600;color:var(--muted)}
  .dmx-tab button[aria-pressed=true]{background:var(--surface);color:var(--ink);box-shadow:var(--shadow)}
  .dmx-team{width:min(640px,100%);max-height:86vh;overflow:auto}
  .dmx-row{display:grid;grid-template-columns:minmax(0,1fr) 170px;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
  .dmx-row small{display:block;color:var(--muted);overflow-wrap:anywhere}
  @media (max-width:520px){.dmx-row{grid-template-columns:1fr}}
  .dmx-row input.dmx-nm{font-weight:700;min-height:34px;padding:4px 8px}
  .dmx-teambtn{position:relative;display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 14px 0 12px;border-radius:999px;border:0;background:var(--accent-soft);color:var(--accent);font:inherit;font-weight:700;font-size:14px;cursor:pointer;transition:background .15s,transform .1s}
  .dmx-teambtn:hover{background:color-mix(in srgb,var(--accent) 18%,transparent)}
  .dmx-teambtn:active{transform:scale(.97)}
  .dmx-badge{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--bad);color:#fff;font-size:11px;font-weight:800;display:grid;place-items:center;box-shadow:0 0 0 2px var(--bg)}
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
    const m = new Map(); const step = 1000;
    for (let from = 0; ; from += step) {
      const { data, error } = await sb.from("docs").select("id,data").eq("collection", coll).range(from, from + step - 1);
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
          if (coll === "sessions" && d && me) {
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
  window.DM = { sb, get me() { return me; }, get team() { return team; }, openTeam: () => openTeam(), logout: () => logout() };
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
      <div class="dmx-err" id="dmx-msg">${esc(msg)}</div></form>`);
    onReady(() => {
      const f = ov.querySelector("#dmx-f"), out = ov.querySelector("#dmx-msg");
      ov.querySelectorAll("[data-m]").forEach(b => (b.onclick = () => showLogin(b.dataset.m)));
      const fg = ov.querySelector("#dmx-forgot");
      if (fg) fg.onclick = async () => {
        const email = f.email.value.trim(); if (!email) { out.textContent = "Escribe tu email arriba primero."; return; }
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
        out.className = error ? "dmx-err" : "dmx-ok"; out.textContent = error ? error.message : "Te he enviado un email para cambiar la contraseña.";
      };
      f.onsubmit = async e => {
        e.preventDefault(); out.className = "dmx-err"; out.textContent = "…";
        const email = f.email.value.trim(), password = f.pass.value;
        if (mode === "alta") {
          const { data, error } = await sb.auth.signUp({ email, password, options: { data: { nombre: f.nombre.value.trim() }, emailRedirectTo: location.origin + location.pathname } });
          if (error) { out.textContent = error.message; return; }
          if (!data.session) { out.className = "dmx-ok"; out.textContent = "Cuenta creada. Revisa tu email para confirmarla y luego entra."; return; }
        } else {
          const { error } = await sb.auth.signInWithPassword({ email, password });
          if (error) { out.textContent = error.message === "Invalid login credentials" ? "Email o contraseña incorrectos." : error.message; return; }
        }
        const { data: { user } } = await sb.auth.getUser(); if (user) enter(user);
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
  async function refreshPendientes() {
    if (!me || me.rol !== "admin") return;
    const { count } = await sb.from("profiles").select("id", { count: "exact", head: true }).eq("rol", "pendiente");
    const b = document.querySelector("#dmx-team .dmx-badge"); if (!b) return;
    b.textContent = count || ""; b.hidden = !count;
    document.querySelector("#dmx-team").setAttribute("aria-label", count ? `Equipo · ${count} pendiente${count > 1 ? "s" : ""} de aprobar` : "Equipo");
  }
  function addUserMenu() {
    onReady(() => {
      const bar = document.querySelector(".top-in"); if (!bar || bar.querySelector(".dmx-me")) return;
      if (me.rol !== "admin") return;
      const m = el(`<div class="dmx-me"><button class="dmx-teambtn" id="dmx-team" aria-label="Equipo" title="Equipo">${USERS_I}<span class="dmx-tl">Equipo</span><span class="dmx-badge" hidden></span></button></div>`);
      const mnu = bar.querySelector(".mnu"); mnu ? bar.insertBefore(m, mnu) : bar.appendChild(m);
      m.querySelector("#dmx-team").onclick = openTeam;
      refreshPendientes(); setInterval(refreshPendientes, 60000);
    });
  }
  const logout = () => { if (confirm("¿Cerrar sesión?")) sb.auth.signOut().then(() => location.reload()); };

  async function openTeam() {
    const bg = el(`<div class="modal-bg"><div class="modal dmx-team"><div class="row"><h2>Equipo</h2><span class="spacer"></span><button class="iconbtn" data-x aria-label="Cerrar">✕</button></div>
      <div id="dmx-list" class="small muted">Cargando…</div>
      <h3 style="margin-top:8px">Copia de seguridad</h3>
      <p class="small muted">Descarga todos los datos en un archivo, o importa una copia (por ejemplo, la del artefacto de Claude).</p>
      <div class="row"><button class="btn sm" id="dmx-exp">Exportar copia</button><label class="btn sm">Importar copia<input type="file" accept=".json,application/json" id="dmx-imp" hidden></label></div>
      <div class="small" id="dmx-impmsg"></div></div></div>`);
    document.body.appendChild(bg);
    const close = () => bg.remove();
    bg.addEventListener("click", e => { if (e.target === bg || e.target.closest("[data-x]")) close(); });

    const list = bg.querySelector("#dmx-list");
    async function load() {
      const { data, error } = await sb.from("profiles").select("*").order("created_at");
      if (error) { list.textContent = error.message; return; }
      list.className = ""; list.innerHTML = `<p class="small muted" style="margin:0 0 4px">El nombre es el que se usa como entrenador en las fichas de clientes (por ejemplo, «David»).</p>` + data.map(p => `<div class="dmx-row"><div><input class="dmx-nm" data-id="${esc(p.id)}" value="${esc(p.nombre || "")}" aria-label="Nombre de entrenador" placeholder="Nombre"><small>${esc(p.email)}</small></div>
        <select data-id="${esc(p.id)}" ${p.id === me.id ? "disabled title='No puedes cambiar tu propio rol'" : ""}>
        ${Object.entries(ROLES).map(([k, v]) => `<option value="${k}" ${p.rol === k ? "selected" : ""}>${v}</option>`).join("")}</select></div>`).join("");
      list.querySelectorAll("select").forEach(s => (s.onchange = async () => {
        const { error } = await sb.from("profiles").update({ rol: s.value }).eq("id", s.dataset.id);
        if (error) { alert("No se ha podido cambiar: " + error.message); load(); } else { loadTeam(); refreshPendientes(); }
      }));
      list.querySelectorAll(".dmx-nm").forEach(i => (i.onchange = async () => {
        const nombre = i.value.trim(); if (!nombre) { load(); return; }
        const { error } = await sb.from("profiles").update({ nombre }).eq("id", i.dataset.id);
        if (error) { alert("No se ha podido cambiar: " + error.message); load(); return; }
        if (i.dataset.id === me.id) me.nombre = nombre;
        loadTeam();
      }));
    }
    load();

    bg.querySelector("#dmx-exp").onclick = async () => {
      const all = []; const step = 1000;
      for (let from = 0; ; from += step) {
        const { data, error } = await sb.from("docs").select("collection,id,data").range(from, from + step - 1);
        if (error) { alert(error.message); return; }
        all.push(...data); if (data.length < step) break;
      }
      const blob = new Blob([JSON.stringify({ formato: "dm-sesiones-copia", version: 1, creada: new Date().toISOString(), docs: all })], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
      a.download = "dm-sesiones-copia-" + new Date().toISOString().slice(0, 10) + ".json"; a.click(); URL.revokeObjectURL(a.href);
    };

    bg.querySelector("#dmx-imp").onchange = async e => {
      const f = e.target.files[0]; if (!f) return; const msg = bg.querySelector("#dmx-impmsg");
      let j; try { j = JSON.parse(await f.text()); } catch (_) { msg.textContent = "El archivo no es un JSON válido."; return; }
      const docs = Array.isArray(j.docs) ? j.docs.filter(d => d && d.collection && d.id && d.data) : null;
      if (!docs) { msg.textContent = "Este archivo no es una copia de DE MOVEMENT book."; return; }
      if (!confirm(`Se importarán ${docs.length} documentos. Los que tengan el mismo id se sustituirán. ¿Seguir?`)) return;
      for (let i = 0; i < docs.length; i += 200) {
        msg.textContent = `Importando ${Math.min(i + 200, docs.length)} / ${docs.length}…`;
        const rows = docs.slice(i, i + 200).map(d => ({ collection: d.collection, id: d.id, data: d.data, updated_by: me.id, updated_at: new Date().toISOString() }));
        const { error } = await sb.from("docs").upsert(rows);
        if (error) { msg.textContent = "Error: " + error.message; return; }
      }
      msg.textContent = "Importado. Recargando…"; setTimeout(() => location.reload(), 800);
    };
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
