/* DE MOVEMENT book · Guía visual
   Sustituye la guía de texto por: un recorrido de un día de trabajo, temas en tarjetas
   y, en cada tema, pasos cortos con una muestra de lo que verás en pantalla. */
(function () {
  "use strict";
  const ic = (n, s) => window.DMicon ? DMicon(n, s || 20) : "";
  const LS = "dmbook.guia.vistos";
  const vistos = () => { try { return JSON.parse(localStorage.getItem(LS) || "{}"); } catch (e) { return {}; } };
  const marcar = id => { const v = vistos(); v[id] = 1; try { localStorage.setItem(LS, JSON.stringify(v)); } catch (e) {} };

  /* ---------- piezas visuales (maquetas de la interfaz, no clicables) ---------- */
  const btn = (t, p) => `<span class="gx-btn${p ? " p" : ""}">${t}</span>`;
  const pill = (t, c) => `<span class="gx-pill" style="--c:${c}">${t}</span>`;
  const dot = (cls, t) => `<span class="gx-dotl"><span class="dot ${cls}"></span>${t}</span>`;
  const row = (...x) => `<div class="gx-row">${x.join("")}</div>`;
  const alerta = (c, t, s) => `<span class="gx-al" style="--c:${c}"><b>${t}</b><small>${s}</small></span>`;
  const tabbar = act => `<span class="gx-tabbar">${[["today", "Hoy"], ["users", "Clientes"], ["relevo", "Sustituciones"], ["chat", "Comunidad"]].map(([i, l]) => `<span class="${l === act ? "on" : ""}">${ic(i, 18)}<small>${l}</small></span>`).join("")}</span>`;
  const avatar = () => `<span class="gx-av">${((window.DM && DM.me && DM.me.nombre) || "D")[0].toUpperCase()}</span>`;
  const circ = (t, c) => `<span class="gx-circ" style="--c:${c || "var(--pain)"}">${t}</span>`;
  const sw = on => `<span class="gx-sw${on ? " on" : ""}"><i></i></span>`;
  const fold = (t, sub, c) => `<span class="gx-fold" style="--c:${c}"><span><b>${t}</b><small>${sub}</small></span>${ic("chevron", 16)}</span>`;
  const segs = (on, ...x) => `<span class="gx-seg">${x.map(l => `<span${l === on ? ' class="on"' : ""}>${l}</span>`).join("")}</span>`;
  const menu = items => `<span class="gx-menu">${items.map(([i, l, red]) => `<span class="${red ? "red" : ""}">${ic(i, 16)}${l}</span>`).join("")}</span>`;
  const eva = () => `<span class="gx-eva"><span></span><small>0</small><small>10</small></span>`;
  const select = t => `<span class="gx-sel">${t}${ic("chevron", 14)}</span>`;
  const check = t => `<span class="gx-chk">${ic("check", 16)}${t}</span>`;
  const chip = (t, c) => `<span class="gx-chip"${c ? ` style="--cc:${c}"` : ""}>${t}</span>`;

  /* ---------- contenido ---------- */
  const T = [
    { id: "mover", g: "Empezar", ic: "sparkle", c: "var(--accent)", t: "Moverte por la app", s: "Dónde está cada cosa", go: "hoy", cta: "Ir a Hoy", p: [
      { t: "Tienes cuatro secciones: Hoy (la app se abre aquí), Clientes, Sustituciones y Comunidad.", v: tabbar("Hoy") },
      { t: "Toca el logo para volver a Hoy desde cualquier pantalla.", v: row(`<span class="gx-logo">DE MOVEMENT <b>book</b></span>`, `<span class="gx-arrow">→</span>`, pill("Hoy", "var(--accent)")) },
      { t: "La lupa busca en toda la app: clientes, ejercicios, plantillas, notas, consultas y ayuda. En «Solo clientes» busca únicamente personas.", v: segs("Toda la app", "Toda la app", "Solo clientes") },
      { t: "En el ordenador, todo está en el menú de la izquierda; «Plegar menú» lo deja en iconos. En móvil y tableta, el círculo con tu inicial abre el menú, por grupos: Trabajo (Ejercicios, Plantillas, Histórico, Calculadora de RM), Equipo, Ayuda y Este dispositivo.", v: row(avatar(), menu([["clipboard", "Plantillas"], ["history", "Histórico"], ["help", "Guía"], ["logout", "Cerrar sesión", 1]])) },
      { t: "En el móvil, las secciones pasan a la barra de abajo y «Sustituciones» se llama «Relevos».", v: `<span class="gx-phone">${tabbar("Hoy")}</span>` },
      { t: "Instálala: Safari → Compartir → «Añadir a pantalla de inicio».", v: row(`<span class="gx-appicon"></span>`, chip("DM book")) }
    ] },
    { id: "dash", g: "Empezar", ic: "grid", c: "var(--ph-F3)", t: "Clientes: lista y fases", s: "Encontrar a un cliente y ver por dónde va", go: "panel", cta: "Ir a Clientes", p: [
      { t: "Arriba eliges cómo verlos: «Lista» o «Fases». La app recuerda la última en cada dispositivo. En el ordenador, la lista es una tabla: toca el título de una columna para ordenar por fase, última sesión, próxima o entrenador.", v: segs("Fases", "Lista", "Fases") },
      { t: "En «Fases», cada columna es una fase AMMMA.", v: row(pill("Valoración", "var(--ph-F1)"), pill("Aprender", "var(--ph-F2)"), pill("Fijar", "var(--ph-F3)"), pill("Retar", "var(--ph-F4)"), pill("Híbrido", "var(--ph-HIB)"), pill("Smart Ticket", "var(--ph-SMART)")) },
      { t: "Los avisos de tus clientes están en Hoy. El urgente sale solo, en rojo, debajo de «Siguiente»; los demás, en «Cuando tengas un momento».", v: row(alerta("var(--bad)", "Dolor repetido", "2 de 3 sesiones"), alerta("var(--warn)", "18 días", "sin sesión"), alerta("var(--ok)", "Listo ↑", "cumple criterios")) },
      { t: "Filtra los avisos por nivel.", v: segs("Todos", "Todos", "Urgente", "Atención", "Listo para subir") },
      { t: "¿Ya lo has visto? Quítalo con la ✕ (en el móvil, deslízalo). «N quitados · Ver» lo recupera.", v: row(alerta("var(--warn)", "18 días", "sin sesión"), `<span class="gx-x">✕</span>`) },
      { t: "Filtra por READ o AFS y busca por nombre, zona, condición o etiqueta. Debajo tienes «Notas pendientes» y las etiquetas: puedes marcar varias a la vez. En «Filtros», Canjeos y Antiguos.", v: row(`<span class="gx-seg"><span class="on">Todos</span><span>READ</span><span>AFS</span><span>Filtros</span></span>`) },
      { t: "Cambia a los clientes de un compañero.", v: row(`<span class="gx-lab">Clientes de</span>`, select("Mis clientes")) },
      { t: "Cada tarjeta dice lo justo: punto de estado, nombre, READ/AFS y un dato (el aviso más importante o la última sesión). Las condiciones y lo demás, en la ficha.", v: `<span class="gx-list"><span><b>● CARMEN</b><small>READ · Última 26 nov</small></span></span>` },
      { t: "El icono de personas junto al nombre indica un cliente compartido; pasa el ratón para ver con quién.", v: row(chip("👥 Compartido")) }
    ] },
    { id: "cliente", g: "Empezar", ic: "user", c: "var(--ph-F2)", t: "Crear un cliente", s: "En menos de un minuto", go: "panel", cta: "Ir a Clientes", p: [
      { t: "Pulsa «Nuevo» y elige «Cliente».", v: row(btn("+ Nuevo", 1), `<span class="gx-arrow">→</span>`, chip("Cliente"), chip("Sustitución")) },
      { t: "Tres pasos: su nombre, qué necesita (READ si viene por lesión o dolor, AFS si es entrenamiento sin patología, o PT canjeo) y en qué fase empieza (casi siempre Fase 1).", v: row(chip("NOMBRE"), pill("🩹 READ", "var(--pain)"), pill("💪 AFS", "var(--accent)"), pill("Fase 1", "var(--ph-F1)")) },
      { t: "«Crear y completar ficha» abre el asistente con preguntas cortas. Puedes dejarlo a medias y seguir luego.", v: row(btn("Solo crear"), btn("Crear y completar ficha", 1)) },
      { t: "Queda a tu nombre. Puedes pasárselo a otro entrenador.", v: row(`<span class="gx-lab">Entrenador</span>`, select("David")) },
      { t: "¿Lo lleváis entre dos? En Ficha › Contexto marca «Compartido con»: lo veréis los dos en Clientes y, al diseñar, verás lo último que hizo tu compañero.", v: row(`<span class="gx-lab">Compartido con</span>`, chip("Marina")) }
    ] },
    { id: "ficha", g: "Empezar", ic: "note", c: "var(--ph-HIB)", t: "La ficha", s: "Todo sobre el cliente", go: "cliente", cta: "Abrir un cliente", p: [
      { t: "Arriba ves quién es: sus iniciales, perfil, fase, entrenador y si está compartido con un compañero.", v: row(circ("AM"), pill("READ", "var(--pain)"), pill("Fase 3 · Fijar", "var(--ph-F3)"), chip("David")) },
      { t: "Junto al nombre, sus cifras: meses con nosotros, entrenos y el objetivo principal del mes (en verde). «Diseñar» es el botón principal. Debajo del nombre, en dos filas: «Condición» (su salud) y «Etiquetas» (para agrupar y encontrar); el «?» explica la diferencia.", v: row(chip("4 meses"), chip("32 entrenos"), pill("🎯 Correr 5 km sin dolor", "var(--ok)")) },
      { t: "«+ Nota» (en la tarjeta, bajo Etiquetas) apunta algo rápido sobre el cliente. Elige dónde verla: «En su ficha», fija o hasta una fecha (1 semana, 2, 1 mes o el día que digas; luego deja de verse), o «Al diseñar»: te sale arriba en Diseñar en cada una de sus sesiones hasta que la borres. Toca una nota para cambiarla o borrarla.", v: row(pill("📌 Fija", "var(--accent)"), pill("hasta 25 dic", "var(--warn)"), pill("Al diseñar", "var(--ok)")) },
      { t: "«+ Para varios clientes» pone la misma nota en muchos a la vez (todos tus clientes o los que elijas), p. ej. «Preguntar qué semanas se va de vacaciones». En cada cliente se quita al pulsar «Hecho». En el menú de cuenta › «Notas y comunicados» ves cuántos faltan.", v: row(pill("📣 Para varios", "#7A3BB8"), chip("Hecho")) },
      { t: "También puedes escribir al equipo: lo ve todo el equipo, administración incluida (no hay mensajes privados). Les salta al abrir la app en una sola ventana, con el número si hay varios, y nunca mientras registran una sesión. «Leer luego» no los da por leídos: siguen en Hoy hasta «Marcar como leído». Si lo envía un administrador sale como «Comunicado DE MOVEMENT» y puede elegir a todo el equipo o a algunos entrenadores, y «Una sola vez» (hasta «Marcar como leído») o «Hasta una fecha» (ese día desaparece solo). Los administradores además pueden poner notas en los clientes de todo el equipo o de los entrenadores que elijan.", v: row(chip("2 mensajes del equipo", "var(--accent)"), btn("Marcar como leídos", 1)) },
      { t: "La información va por pestañas: la activa sale subrayada en índigo.", v: segs("Resumen", "Resumen", "Sesiones", "Evolución", "Ficha") },
      { t: "Avisos de la ficha con tres colores: verde = algo bueno (logros 🎉), ámbar = atención («Para no olvidar»), amarillo = incidencia pendiente. En el ordenador van a la derecha de condición, etiquetas y notas. Los logros ocupan una fila: «Ver logros» enseña la lista y el mensaje.", v: row(pill("🎉 Cumple 3 meses", "var(--ok)"), pill("Para no olvidar", "var(--warn)"), pill("Incidencia", "var(--bad)")) },
      { t: "En «Resumen», los bloques salen plegados al entrar: toca su título para abrirlos. En «Sesiones», «Evolución» y «Ficha» todo está siempre a la vista.", v: `<span class="gx-folds">${fold("Diario", "Notas y observaciones por fecha", "var(--accent)")}${fold("Criterios", "Qué le falta para subir de fase", "var(--ok)")}</span>` },
      { t: "Con «Bloques» quitas o añades bloques en cada cliente. No se borra nada.", v: row(btn(`${ic("sliders", 15)} Bloques`), `<span class="gx-lab">Diario</span>`, sw(1), `<span class="gx-lab">Niveles</span>`, sw(0)) },
      { t: "En «Resumen», la próxima sesión va siempre arriba. El resto son bloques de distinto tamaño que encajan sin huecos (en el móvil, uno debajo de otro); plegados, enseñan lo más importante. Arrastra el asa ⠿ de un bloque hasta el que quede marcado y ocupará su sitio. Tu orden vale para todos tus clientes y no cambia el de los demás.", v: `<span class="gx-blocks"><span>Próxima sesión</span><span>⠿ Plan mes a mes</span><span>⠿ A tener en cuenta</span></span>` },
      { t: "«Tendencias articulares» tiene su propio bloque: lo que se repite en sala, con puntos de las últimas sesiones (verde = controlada, rojo = aparece).", v: row(pill("Rodilla en valgo al bajar", "#4341EC"), `<span class="gx-lab">●●●</span>`) },
      { t: "Los bloques plegados ya dicen lo importante sin abrirlos: próximo evento, sesiones de la semana, criterios cumplidos…", v: row(chip("Calendario · 10K en 7 días"), chip("Criterios · 3 de 4")) },
      { t: "«Evolución»: primero sus marcas, cada una en su tarjeta (tócala para ver el registro), y al lado los tests y las valoraciones. Debajo, entrenos, dolor (EVA), esfuerzo (RPE) y bienestar con su tendencia (verde = va a mejor) y las gráficas en pequeño: toca la leyenda para ocultar una línea.", v: row(chip("Dolor 2,5 ↓"), chip("RPE 6"), chip("Bienestar 12 ↑")) },
      { t: "«Ficha»: su objetivo arriba y, al lado, lo que falta por rellenar (toca un dato y te lleva a él). La fase, el perfil y los niveles se cambian con un toque; tocar otra vez un nivel lo quita. Las condiciones se añaden y se quitan de una en una. Todo se guarda solo.", v: row(chip("Ficha 82 %", "var(--accent)"), pill("Falta: Pliometría", "var(--warn)")) },
      { t: "«A tener en cuenta» (en ámbar) junta lo pendiente para la próxima sesión: zonas afectadas, favoritos que caducan y avisos. Si está en verde, no hay nada pendiente.", v: row(pill("A tener en cuenta · 2", "var(--warn)"), pill("Nada pendiente", "var(--ok)")) },
      { t: "«Plan mes a mes»: arriba su meta a largo plazo (se marca «✓ Conseguida» al lograrla). Debajo, cada mes con su objetivo principal en grande (✎ para cambiarlo), los secundarios y sus sesiones: hechas, la siguiente y las que faltan.", v: row(chip("🏁 Completar 10K", "var(--accent)"), pill("🎯 Correr 5 km sin dolor", "var(--ok)"), chip("Dic 3/8", "var(--accent)")) },
      { t: "Al final del plan, «Cómo siguen sus sesiones»: «Progresar con sus cargas» (al registrar, sus kg pasan solos a la siguiente con la misma plantilla) o «Las cargas las pongo yo».", v: row(pill("🔁 Progresar con sus cargas", "var(--accent)"), chip("✋ Las cargas las pongo yo")) },
      { t: "¿Cambiáis de plantilla o de bloque? «Empezar un entrenamiento nuevo»: eliges la plantilla y la fecha, te dice qué va a pasar y abre la sesión para diseñarla.", v: row(btn("🆕 Empezar un entrenamiento nuevo", 1)) },
      { t: "Cada 3 meses te avisa con sus logros y un mensaje para enviarle.", v: row(pill("🎉 Para celebrar", "var(--ok)")) },
      { t: "«Sesiones» es una lista: fecha, plantilla, estado con su punto de color y EVA/RPE. «Ficha» va en una sola columna con campos grandes, fáciles de rellenar.", v: row(chip("26 nov · Hecha", "var(--ok)"), chip("EVA 0→0 · RPE 5")) },
      { t: "En «Ficha» › Contexto marca todos los deportes que practica. Si falta alguno, «+ Otro».", v: row(chip("Running", "var(--accent)"), chip("Pádel", "var(--accent)"), chip("Ciclismo"), chip("+ Otro")) },
      { t: "En «Resumen», el bloque «Sesiones del mes» va aparte del plan. Pasa el ratón por un día y verás el entreno de esa sesión, igual que en Diseñar. En el móvil, toca el día. También funciona en los días con sesión del bloque «Calendario».", v: row(chip("mar 29"), chip("jue 31")) },
      { t: "En «Resumen», el bloque «Calendario»: toca un día y «+ Evento» para apuntar una carrera, una cita médica o un viaje. Te avisa la semana antes y en sus sesiones.", v: row(chip("🏃 Carrera"), chip("🩺 Cita médica"), chip("✈️ Viaje"), chip("📌 Otro")) },
      { t: "Se guarda solo. Mira el punto de arriba.", v: row(`<span class="gx-save"><i></i>Guardado</span>`) }
    ] },
    { id: "sesion", g: "En sala", ic: "clipboard", c: "var(--ph-F4)", t: "Crear una sesión", s: "Con el botón Diseñar", go: "cliente", cta: "Abrir un cliente", p: [
      { t: "En la ficha, pulsa «Diseñar». Elige el día (Hoy, Mañana… un punto indica que ese día ya tiene sesión) y pulsa «Diseñar»: por defecto sigue donde lo dejó, copiando el diseño de su última sesión sin lo registrado.", v: row(chip("Hoy"), chip("Mañana"), btn("Seguir donde lo dejó"), btn("Diseñar", 1)) },
      { t: "¿Ese día ya tiene sesión? Te pregunta antes de crear la nueva: sustituir la que había, pasarla a otro día, poner la nueva otro día o dejar las dos. Una ya hecha o empezada no se toca. Puedes deshacerlo.", v: row(btn("Sustituir la que había"), btn("Pasar la que había a otro día"), btn("Poner la nueva otro día")) },
      { t: "¿Otra base? «Otra forma de empezar»: una sesión modelo, otra sesión suya, una plantilla limpia (★ = sugeridas para su perfil y fase) o copiar de otro cliente: búscalo por su nombre y elige una de sus últimas sesiones (sin sus kg).", v: row(chip("Sesión modelo"), chip("Plantilla limpia"), chip("Buscar cliente…")) },
      { t: "Sesión modelo: cualquier sesión que funcione bien se puede marcar para una condición, lesión o estado de ánimo. En Diseñar, «⋯» › «Guardar como modelo o plantilla» (en Registrar, también en «⋯»). Luego sale en «Diseñar», filtrada por las condiciones del cliente.", v: row(btn("⋯"), chip("Lumbalgia"), chip("Cansado/a")) },
      { t: "¿Quieres dejar el mes hecho? «Planificar mes»: marca sus días, elige la plantilla de cada día y se crean todas las sesiones del mes en sus fechas (tantas como su servicio).", v: row(btn("Planificar mes", 1), chip("Lun · A1"), chip("Jue · A2")) },
      { t: "«Planificar mes» va en tres pasos: qué días entrena, con qué plantilla («La misma todo el mes» o «Una distinta cada día», y si sigue donde lo dejó o empieza con la plantilla limpia) y qué fechas. Abajo te dice qué sesiones se crearán.", v: segs("La misma todo el mes", "La misma todo el mes", "Una distinta cada día") },
      { t: "En «Plan mes a mes», toca una sesión para cambiarla de plantilla o de día. Mantén pulsada y arrástrala sobre otra para intercambiar los días.", v: row(chip("lun 7 · A1"), `<span class=\"gx-arrow\">⇄</span>`, chip("jue 10 · A2")) },
      { t: "Al registrar una sesión, sus cargas pasan solas a la siguiente con la misma plantilla.", v: row(chip("lun 7 · 40 kg"), `<span class=\"gx-arrow\">→</span>`, chip("lun 14 · 40 kg")) },
      { t: "En Diseñar, arriba tienes la cabecera (cliente, fecha, duración y fase) y un solo aviso ámbar «Ojo» con sus zonas, la última sesión, pendientes y eventos. Tócalo para abrirlo o plegarlo.", v: btn("Ojo · 1 zona · última sesión") },
      { t: "Cada ejercicio es una línea: nombre, indicación y su pauta (series × reps, carga en índigo, RPE). Tócala para editarla ahí mismo y pulsa «Hecho» al terminar.", v: `<span class="gx-ex"><b>Sentadilla goblet</b><span>3 × 8</span><span>16 kg</span><span>RPE 7</span></span>` },
      { t: "Con el ejercicio abierto, su nombre va arriba en grande. Debajo, Series, Reps y Kilos con − y +. Hay una fila de opciones siempre a la vista: empieza con las repes que más usa el equipo y cambia al tocar Kilos, RPE o Descanso. En «Últimas veces» tocas una para repetir esos kilos. Con teclado, Intro pasa a la casilla siguiente. Es igual en el metabólico y en las plantillas.", v: row(chip("Series 3"), chip("Reps 8"), chip("28 dic · 20 kg")) },
      { t: "«+ Tabata», al final de cada bloque: escribe uno o varios ejercicios y elige rondas, trabajo y descanso. También puedes convertir un ejercicio con «Pasar a Tabata». En Registrar, «Empezar Tabata» abre el cronómetro a pantalla completa, con pitidos y el ejercicio que toca.", v: row(btn("+ Tabata"), chip("8 × 20″/10″")) },
      { t: "Las superseries llevan una línea índigo a la izquierda; únelas o sepáralas con el botón de cadena entre dos ejercicios. Para añadir, «+ Añadir ejercicio» al final del bloque.", v: row(chip("C1 · Zercher lunge"), chip("C2 · Remo"), btn("+ Añadir ejercicio")) },
      { t: "Abajo, siempre a mano: «Listo para sala» (pasa a Registrar), «Vista previa» (la sesión entera de un vistazo) y «⋯», con todo lo demás: cambiar fecha, convertir en DUO, incidencia, duplicar, copiar a otro cliente, guardar como modelo o plantilla, WhatsApp, copiar texto y anular.", v: row(btn("⋯"), btn("Vista previa"), btn("Listo para sala", 1)) },
      { t: "Para volver a su ficha, toca su nombre en la franja de arriba.", v: row(pill("DISEÑAR · Andrea", "var(--accent)"), `<span class="gx-lab">Volver a la ficha</span>`) }
    ] },
    { id: "registrar", g: "En sala", ic: "check", c: "var(--ok)", t: "Registrar en sala", s: "Con el móvil o el iPad", go: "hoy", cta: "Ir a Hoy", p: [
      { t: "Siempre sabes dónde estás: una franja fija arriba y el borde de la pantalla en verde = REGISTRAR; en índigo = DISEÑAR. En el móvil la sesión se abre en Registrar (en el ordenador, en Diseñar) y pasas de uno a otro deslizando a izquierda o derecha, o con el botón de la franja.", v: row(pill("REGISTRAR · Andrea · 1 de 5", "#0F6E56"), btn("‹ Diseñar")) },
      { t: "Arriba, «Ten en cuenta» junta en un solo aviso sus zonas afectadas, el calendario, lo que no quieres olvidar, la nota de la última sesión y el objetivo. Enseña lo más importante; «Ver todo» abre lo demás.", v: alerta("var(--warn)", "Rodilla D:", "ojo en flexión profunda") },
      { t: "En ese mismo aviso, «¿Cómo llega hoy?» → «Apuntar»: EVA, cansancio y sueño.", v: eva() },
      { t: "En «Ahora», los kilos ya salen puestos: los previstos o, si no hay, los de la última vez. Si ha hecho otros, cámbialos con − y + o escríbelos: al cambiar una serie se copian a las siguientes. Si no ha hecho una serie, déjala vacía.", v: row(chip("S1 · 20"), chip("S2 · 20"), chip("S3 · 20")) },
      { t: "Debajo, la franja de descanso: «Iniciar», la cuenta atrás, qué viene luego y «Saltar».", v: row(pill("0:44 · luego: Remo", "var(--accent)"), btn("Saltar")) },
      { t: "El botón dice lo que va a guardar: «Hecho con 20 kg». Hasta que lo pulsas no se guarda ningún kilo, y «Deshacer» los quita. «Ahora» pasa solo al siguiente; el resto está en «Resto de la sesión».", v: row(btn("✓ Hecho con 20 kg", 1), btn("Deshacer")) },
      { t: "Abajo, siempre a mano: «Nota», «⋯» (cambiar fecha, incidencia, improvisar, + Test, escala de esfuerzo y anular) y «Finalizar sesión».", v: row(btn("Nota"), btn("⋯"), btn("Finalizar sesión", 1)) },
      { t: "«Finalizar sesión» pide dos cosas: esfuerzo y dolor al final. El esfuerzo puede decirlo el cliente: «Que responda…» abre una batería a pantalla completa, sin números; cuando te devuelve el móvil, el número ya está puesto y puedes cambiarlo. Si le duele, pregunta dónde. La nota para la próxima es opcional; el estado, la incidencia, las otras notas y el WhatsApp están en «Añadir más».", v: row(chip("Esfuerzo 7"), chip("Dolor 0"), btn("Añadir más")) },
      { t: "¿Otro entrenador tiene que seguir o repetir la sesión? En «Añadir más», marca «Preparar WhatsApp para otro entrenador»: sale con la pauta y lo que se hizo. También puedes pedirlo después de cerrar.", v: check("Preparar WhatsApp para otro entrenador") },
      { t: "Al cerrar ves la próxima sesión de ese cliente (o que no tiene, para planificarla) y tu siguiente cliente de hoy.", v: row(btn("Revisar"), btn("Cambiar fecha"), btn("Registrar a Elena", 1)) },
      { t: "¿Cambia de día? «⋯» → «Cambiar fecha» (igual en Diseñar que en Registrar): eliges el día en el calendario, los días que ya tienen sesión salen marcados y el motivo es opcional. Si no se va a hacer, «Anular sesión» la elimina y guarda el motivo en su ficha.", v: row(btn("Cambiar fecha"), chip("mar 15 dic"), btn("Mover al 15 dic", 1)) },
      { t: "¿Ves una tendencia articular? Botón «Nota · Tendencia» (abajo a la derecha) → «Tendencia articular». También en su ficha, pestaña Resumen.", v: row(segs("Tendencia articular", "Nota de la sesión", "Tendencia articular", "Conversación")) },
      { t: "¿Te ha contado algo importante? «Nota · Tendencia» → «Conversación». Te lo recordará en su ficha y en sus sesiones hasta que pulses «Hecho».", v: row(segs("Conversación", "Nota de la sesión", "Tendencia articular", "Conversación")) },
      { t: "¿No encuentras la tendencia? «+ Añadir tendencia» la crea para todo el equipo.", v: row(chip("Valgo de rodilla"), chip("+ Añadir tendencia")) },
      { t: "¿Dudas con el cliente? Pregúntalo en Comunidad desde su ficha.", v: btn(`${ic("chat", 15)} Consultar al equipo`) }
    ] },
    { id: "duo", g: "En sala", ic: "users", c: "#B9561A", t: "Trabajar en DUO", s: "Dos clientes en la misma sesión", go: "hoy", cta: "Ir a Hoy", p: [
      { t: "Un DUO son dos sesiones enlazadas, una en la ficha de cada cliente: así las cargas, el cierre y la «última vez» de cada uno quedan en su ficha. La primera es A (lleva lo común) y la segunda, B.", v: row(`<span class="gx-chip" style="--cc:#4341EC">A · Julio</span>`, `<span class="gx-arrow">⇄</span>`, `<span class="gx-chip" style="--cc:#B9561A">B · Amaya</span>`) },
      { t: "Para crearlo, crea la sesión del primer cliente como siempre (desde plantilla). En Diseñar, pulsa «⋯» › «Convertir en DUO» y elige con quién: se crea la de la otra persona con la misma fecha y estructura.", v: row(btn("⋯"), btn("Convertir en DUO"), `<span class="gx-arrow">→</span>`, select("¿Con quién?")) },
      { t: "Diseña la sesión una sola vez, en la de A: ejercicios, series y reps se copian solos a B («Lo común se copia a…»).", v: row(check("Lo común se copia a Amaya")) },
      { t: "Bajo cada ejercicio verás a los dos. Toca A o B para poner su carga, una variante (otro ejercicio solo para esa persona) o una nota suya. Si algo no es igual, sale «Distinto para cada uno».", v: row(`<span class="gx-chip" style="--cc:#4341EC">A · Julio · 25 kg</span>`, `<span class="gx-chip" style="--cc:#B9561A">B · Amaya · 12 kg · ↺ mancuerna</span>`, pill("Distinto para cada uno", "#B9561A")) },
      { t: "Al tocar A o B ves su «Última vez» en ese ejercicio. Lo que guardes ahí es solo de esa persona: la otra no cambia.", v: `<span class="gx-ex"><b>Amaya · Viking jerk</b><span>Última vez</span><span>12 kg</span></span>` },
      { t: "¿Uno no hace un bloque? En el bloque, «En este bloque» → toca su nombre para quitárselo.", v: row(`<span class="gx-lab">En este bloque:</span>`, chip("A · Julio ✓"), chip("B · Amaya —")) },
      { t: "En Registrar, arriba tienes los dos con su avance. Un toque cambia de cliente y te quedas en el mismo bloque. Cada uno con sus series, cargas y «La última vez».", v: row(`<span class="gx-chip" style="--cc:#4341EC"><b>A · Julio</b> 6/17</span>`, `<span class="gx-chip" style="--cc:#B9561A"><b>B · Amaya</b> 5/17</span>`) },
      { t: "«Marcar los ejercicios también a…» marca el hecho en los dos. Las cargas de cada uno se apuntan en su sesión.", v: check("Marcar los ejercicios también a Amaya") },
      { t: "Si a uno le toca una variante o una nota suya, sale en su ejercicio con su color.", v: alerta("#B9561A", "Para Amaya:", "variante Jerk con mancuerna") },
      { t: "Cierre por cliente: «Finalizar sesión» cierra la de quien estás viendo (su RPE, EVA, zonas y notas). Al terminar, la app te ofrece «Cerrar la de…» para hacer el del otro.", v: row(btn("Finalizar sesión", 1), `<span class="gx-arrow">→</span>`, btn("Cerrar la de Amaya", 1)) },
      { t: "¿Uno no ha venido? «… no ha venido»: su sesión queda cancelada y la otra sigue como 1:1. ¿Ya no entrenan juntos? «Separar», en Diseñar.", v: row(btn("Amaya no ha venido"), btn("Separar")) },
      { t: "En Hoy salen los dos («DUO con…»), aunque uno sea cliente de otro entrenador. El WhatsApp para entrenador puede llevar las dos sesiones: «👥 Con…».", v: `<span class="gx-list"><span><b>JULIO</b><small>HIGH · A2 · DUO con Amaya</small></span><span><b>AMAYA</b><small>HIGH · A2 · DUO con Julio</small></span></span>` }
    ] },
    { id: "hoy", g: "En sala", ic: "today", c: "var(--ph-F2)", t: "Hoy", s: "Tu pantalla en sala", go: "hoy", cta: "Ir a Hoy", p: [
      { t: "Arriba, «Siguiente»: a quién entrenas, qué tener en cuenta (zonas afectadas, notas y lo que apuntaste para hoy) y cómo fue la última vez. Un toque en «Registrar a…» y empiezas.", v: row(chip("Siguiente · Alejo", "var(--accent)"), btn("Registrar a Alejo", 1)) },
      { t: "La app no guarda la hora: «Siguiente» es la primera del orden del día. Para cambiarlo, toca «Ordenar» y arrastra ⋮⋮.", v: row(chip("Después"), btn("Ordenar")) },
      { t: "«Cuando tengas un momento» junta lo que puede esperar, cada cosa en su tarjeta con su número: sesiones pasadas sin registrar, avisos de clientes, cumpleaños y logros, incidencias por pasar a Notion y clientes sin sustituto. «Ver» abre cada una ahí mismo.", v: alerta("var(--pain)", "Cuando tengas un momento", "2 sesiones pasadas sin registrar") },
      { t: "El círculo de la izquierda dice cómo va: ✓ verde hecha, vacío pendiente, ámbar sin registrar. El número (1º, 2º…) es tu orden del día.", v: row(pill("✓ Hecha", "var(--ok)"), pill("○ Pendiente", "var(--muted)"), pill("! Sin registrar", "var(--warn)")) },
      { t: "Cada fila dice lo que hace al tocarla: «Registrar» en el móvil y el iPad, «Diseñar» en el ordenador. Si hoy no hay ninguna, «Ir a mis clientes» te lleva a planificarlas desde la ficha.", v: btn("Ir a mis clientes") },
      { t: "«Semana y mes» se abre y se cierra con un toque, y se queda como lo dejes en ese dispositivo.", v: btn("Semana y mes") },
      { t: "En «Esta semana», arrastra a un cliente dentro de su día para ordenarlo, o a otro día para cambiarle la fecha. En el móvil, mantén pulsado y arrastra. Si te equivocas, «Deshacer».", v: row(chip("Alejo · lun"), `<span class="gx-arrow">→</span>`, chip("Alejo · mié")) },
      { t: "En Clientes, en el móvil, el botón azul abre la siguiente.", v: `<span class="gx-fab"><small>Registrar</small><b>Alejo</b> →</span>` }
    ] },
    { id: "etiquetas", g: "Seguimiento", ic: "user", c: "#7A3BB8", t: "Etiquetas", s: "Agrupa y encuentra clientes", go: "clientes", cta: "Ir a Clientes", p: [
      { t: "En la ficha, dentro de la tarjeta del cliente, hay dos filas: «Condición» y «Etiquetas». Toca «+ Etiqueta» (o «Cambiar», si ya tiene alguna) para marcar las que tenga o escribir una nueva y pulsar «Crear».", v: row(chip("Condición"), pill("LCA", "#B45309"), chip("Etiquetas"), pill("Running", "#0F6E56"), btn("+ Etiqueta")) },
      { t: "¿Condición o etiqueta? La condición es su salud (lesión, patología, dolor: LCA, PK, lumbalgia) y la app la usa para avisos y sesiones modelo. La etiqueta sirve para agrupar y encontrar clientes (Running, Caídas, Mañanas…). El «?» de la tarjeta lo recuerda.", v: row(pill("Condición = salud", "#B45309"), pill("Etiqueta = agrupar", "#7A3BB8")) },
      { t: "Las etiquetas son del equipo: todos ven y usan las mismas. Los clientes con Parkinson llevan la etiqueta PK.", v: row(pill("PK", "#7A3BB8")) },
      { t: "Para encontrar clientes: Clientes → toca «Notas pendientes» o una o varias etiquetas. Salen los que cumplen todo lo marcado. También puedes escribir la etiqueta en el buscador.", v: row(chip("Etiquetas"), pill("PK 3", "#7A3BB8"), pill("Caídas 1", "#B42318")) },
      { t: "«Gestionar» (en Clientes o desde la ficha) sirve para crear, renombrar, cambiar el color o borrar una etiqueta. Borrarla no borra a los clientes.", v: row(btn("Gestionar etiquetas")) }
    ] },
    { id: "historico", g: "Seguimiento", ic: "history", c: "var(--accent)", t: "Histórico", s: "Todo lo registrado", go: "historico", cta: "Ver el histórico", p: [
      { t: "Está en el menú, en «Trabajo».", v: menu([["history", "Histórico"]]) },
      { t: "Elige periodo, entrenador o cliente.", v: row(select("Últimos 30 días"), select("Todos los entrenadores")) },
      { t: "Agrupado por entrenador. Si la dio otro, lo verás.", v: `<span class="gx-list"><span><b>ANDREA</b><small>READ base</small></span><span class="gx-by">Dada por Marina</span></span>` }
    ] },
    { id: "val", g: "Seguimiento", ic: "trend", c: "var(--ph-SMART)", t: "Valoración y tests", s: "Medir y comparar", go: "cliente", cta: "Abrir un cliente", p: [
      { t: "En la ficha → «Evolución»: valoración inicial o retest.", v: row(chip("ISA"), chip("Goniometría"), chip("K-Grip"), chip("K-Power")) },
      { t: "Derecha contra izquierda: el color te dice el LSI.", v: row(`<span class="lsi ok">≥ 90 %</span>`, `<span class="lsi warn">80-89 %</span>`, `<span class="lsi bad">&lt; 80 %</span>`) },
      { t: "Los criterios te dicen cuándo subir de fase.", v: row(check("Criterio cumplido"), pill("Listo para Fase 4", "var(--ok)")) },
      { t: "Más detalle en la pestaña «Valoración inicial» de arriba.", v: `<span class="gx-seg"><span>Uso de la app</span><span class="on">Valoración inicial</span></span>` }
    ] },
    { id: "marcas", g: "Seguimiento", ic: "trend", c: "var(--accent)", t: "Calculadora de RM y marcas", s: "1RM, cargas y su historial", go: "cliente", cta: "Abrir un cliente", p: [
      { t: "En la ficha, el bloque «Marcas» empieza con el botón grande «Calcular 1RM» (también «1RM» en su cabecera aunque esté plegado). Debajo, «Medir otra vez» abre la calculadora con ese ejercicio ya puesto. También está en Registrar (cada ejercicio), en Diseñar («Calcular carga») y en el menú de tu cuenta.", v: row(btn("Calcular 1RM"), btn("Medir otra vez")) },
      { t: "Pulsa una marca («Ver los 5 registros») para ver su gráfica y todos sus registros, ordenados por día y hora. Toca un registro, o su punto en la gráfica, y salen todos sus datos: cargas, velocidades, RIR, nota, quién la anotó… Con «Todos los registros» ves los de todos los ejercicios.", v: row(btn("Ver los 5 registros"), btn("Todos los registros")) },
      { t: "Cada marca muestra una mini gráfica con su evolución. En el móvil, mientras rellenas los datos, el 1RM se ve abajo en una barra fija con «Guardar».", v: row(btn("Guardar")) },
      { t: "Lo más rápido es «Kilos y repes»: kilos, repeticiones hechas y cuántas más podía hacer. Luego mueve el deslizador y verás los kilos para cada intensidad. Las otras pestañas son Velocidad (K-Power), Desde otro ejercicio (a partir de una marca) e Izquierda y derecha (diferencia entre lados).", v: row(segs("Kilos y repes", "Kilos y repes", "Velocidad", "Desde otro ejercicio", "Izquierda y derecha")) },
      { t: "Desde Registrar («Calcular 1RM», en el ejercicio) se abre con los datos de la sesión ya puestos (cargas y velocidades de cada serie). El resultado sale al momento: revisa los datos.", v: `<span class="gx-ex"><b>Back squat · K-Power</b><span>40 · 60 · 80 · 95 kg</span><span>1RM 115 kg · R² 0,999</span></span>` },
      { t: "«% de RM», en el bloque «Marcas»: elige una marca y un porcentaje y te da los kilos ya redondeados, con una tabla del 50 al 100 %. También al revés: escribe unos kilos y te dice qué % son. En Diseñar, al editar un ejercicio, «% de RM» pone los kilos en su carga.", v: row(btn("% de RM"), chip("75 % = 87,5 kg")) },
      { t: "¿Paciente clínico? Márcalo a mano cada vez: siempre sale sin marcar.", v: check("Paciente clínico") },
      { t: "Con el resultado: «Usar en la sesión» pone la carga de la tabla en la serie, y «Guardar como marca» la apunta en su historial (fecha, método, lado y nota).", v: row(btn("Usar en la sesión"), btn("Guardar como marca", 1)) },
      { t: "La fecha es hoy o la de la sesión; nunca futura. Puedes pedir un recordatorio para volver a medir en 4, 6 u 8 semanas.", v: row(chip("4 sem"), chip("6 sem"), chip("8 sem")) },
      { t: "¿Ya sabes el RM? «+ Marca», en el bloque «Marcas», la apunta sin calcular (RM real o por RIR).", v: btn("+ Marca") },
      { t: "🏆 = récord del ejercicio; 📈 = mejora sobre la anterior comparable. Toca un ejercicio para ver su gráfica, la tabla de cargas, el historial y la asimetría. «Copiar resumen» lo deja listo para pegar.", v: row(pill("🏆 Récord", "var(--ok)"), pill("📈 Mejora", "var(--accent)"), btn("Copiar resumen")) },
      { t: "¿El ejercicio no está? «+ Crear» lo añade para todo el equipo con su patrón y, si la conoces, su velocidad mínima (MVT). Si luego se corrige la MVT, las marcas antiguas guardan la que usaron.", v: row(chip("+ Crear"), select("Patrón: sentadilla")) },
      { t: "Las marcas salen en el WhatsApp para entrenador, en la ficha de sustitución y, las de todo el equipo, en Histórico.", v: row(btn("📲 WhatsApp para entrenador"), btn("Histórico")) }
    ] },
    { id: "ejercicios", g: "Seguimiento", ic: "dumbbell", c: "var(--ph-F1)", t: "Ejercicios", s: "La biblioteca del equipo", go: "ejercicios", cta: "Ver ejercicios", p: [
      { t: "En el ordenador tienen su pestaña arriba; en el móvil están en el menú, en «Trabajo». Salen solos los de vuestras sesiones, plantillas y Smart Groups.", v: menu([["figura", "Ejercicios"]]) },
      { t: "Toca una figura para elegir la posición inicial. Debajo, filtra por tipo, patrón, región, músculo o material.", v: row(chip("Kneel"), chip("Fuerza")) },
      { t: "La app los clasifica por su nombre y su uso. Si algo no encaja, ábrelo y toca «Editar»: ahí también puedes explicar cómo se hace y pegar un vídeo.", v: btn("Editar", 1) },
      { t: "En «Por lesión», elige una lesión o patología y toca «Añadir ejercicios». Primero salen los que ya habéis usado con clientes que la tienen; vosotros decidís cuáles se quedan.", v: segs("Por lesión", "Por posición", "Por lesión") },
      { t: "En «Repetidos», la app propone los que parecen el mismo ejercicio. Toca «Unificar» y elige con qué nombre os quedáis: cambia en sesiones, plantillas y marcas, y el histórico queda junto. Si no lo son, «Son distintos».", v: segs("Repetidos", "Por posición", "Por lesión", "Repetidos") },
      { t: "¿Sabes que dos son el mismo y no salen ahí? «Unificar otros ejercicios», o «Unificar» en la ficha de uno de ellos. Borrar ejercicios solo puede hacerlo un admin.", v: btn("Unificar") },
      { t: "Si falta un material, un tipo u otra categoría, toca «Añadir otro» al editar un ejercicio.", v: chip("Añadir otro") },
      { t: "Escribe la posición entre paréntesis al principio del nombre y se colocará sola.", v: chip("(kneel) PRESS landmine") }
    ] },
    { id: "plantillas", g: "Seguimiento", ic: "clipboard", c: "var(--ph-F1)", t: "Plantillas", s: "Las bases de cada sesión", go: "plantillas", cta: "Ver plantillas", p: [
      { t: "Están en el menú, en «Trabajo».", v: menu([["clipboard", "Plantillas"]]) },
      { t: "Edítalas o duplícalas para crear variantes.", v: row(chip("READ base"), `<span class="gx-arrow">→</span>`, chip("READ lumbar")) },
      { t: "Son del equipo. Cambiarlas no toca sesiones ya creadas.", v: row(ic("users", 22)) }
    ] },
    { id: "sust", g: "Equipo", ic: "relevo", c: "var(--ph-F4)", t: "Sustituciones", s: "Cubrir a un compañero o dejar a tus clientes", go: "relevos", cta: "Ir a Sustituciones", p: [
      { t: "Es una pestaña propia (en el móvil, «Relevos») con cuatro apartados: a quién cubres, quién está libre, tus vacaciones y quién cubre a cada cliente. El número avisa de lo nuevo y de los clientes libres.", v: row(chip("Cubro yo", "var(--accent)"), chip("Libres"), chip("Mis vacaciones"), chip("Equipo")) },
      { t: "Si te ponen a cubrir a alguien, sale una tarjeta en Hoy, debajo de tus sesiones, con el cliente, el día, la hora (o «Hora por confirmar») y a quién sustituyes. Pulsa «Lo tengo» y pasa a «Cuando tengas un momento» mientras dure. Los clientes libres salen ahí mismo.", v: row(chip("Cubres a Laura el jueves", "var(--accent)"), btn("Lo tengo", 1)) },
      { t: "En cada tarjeta, lo resaltado es cuándo puede venir el cliente. En «Cubro yo», «Te falta algo» reúne a los que no tienen hora o sesión, y el botón azul es siempre lo siguiente que toca. Lo demás está en «Cambiar algo o ver más».", v: row(chip("Puede venir: jue y lun", "var(--accent)"), btn("Poner la hora", 1)) },
      { t: "Si te vas: «Mis vacaciones». Pon tus fechas, añade a tus clientes y rellena su ficha.", v: row(`<span class="gx-lab">Del</span>`, chip("20 dic"), `<span class="gx-lab">al</span>`, chip("6 ene")) },
      { t: "En su ficha, pon primero cuántas sesiones hay que cubrir y luego marca todos los días que puede venir. Son dos cosas distintas: puede venir de lunes a viernes y necesitar solo 2 sesiones.", v: row(chip("2 sesiones", "var(--accent)"), chip("Puede venir: lun a vie")) },
      { t: "Elige sustituto o marca «Lo elige el equipo» para dejarlo libre.", v: row(chip("🙋 Lo elige el equipo", "var(--accent)"), chip("Marina")) },
      { t: "En «Libres» están los que no tienen sustituto, juntos por entrenador; los tuyos, al final. Mira cuántas sesiones necesita y qué días puede venir, y quédate con todas o con «Solo algunas». Al titular le sale un aviso.", v: row(btn("🙋 Me quedo las 2 sesiones", 1), btn("Solo algunas")) },
      { t: "¿El cliente no viene, o al final no puedes tú? Los dos botones están en su tarjeta. «Ya no puedo» lo devuelve a «Libres» y avisa al equipo.", v: row(btn("No viene"), btn("Ya no puedo")) },
      { t: "En «Equipo» ves de un vistazo quién cubre a cada cliente y qué queda por cubrir. Debajo, plegadas, las vacaciones de todos.", v: row(chip("✓ Todo cubierto", "var(--ok)"), chip("2 de 4 por cubrir")) },
      { t: "Si el cliente no está en la app: «+ Cliente de sustitución». Puedes cubrirlo tú, otro o el equipo.", v: btn("+ Cliente de sustitución") },
      { t: "Al terminar, rellena el «Registro de vuelta». Cuando el titular vuelve, lo lee y quita al cliente de sustituciones.", v: btn("Registro de vuelta", 1) }
    ] },
    { id: "incid", g: "Equipo", ic: "alert", c: "var(--bad)", t: "Incidencias", s: "Que no se quede sin pasar a Notion", go: "hoy", cta: "Ir a Hoy", p: [
      { t: "¿El cliente te cuenta algo que afecta a su continuidad? En Registrar o en su ficha, pulsa «⚠ Incidencia».", v: btn(`${ic("alert", 15)} Incidencia`) },
      { t: "Escribe una línea de qué ha pasado (o déjalo para Notion) y guarda.", v: row(chip("ANDREA"), chip("2 dic"), chip("David")) },
      { t: "Te sale en Hoy, en «Cuando tengas un momento», y con un número en la pestaña hasta que la pases a Notion. «Copiar y abrir Notion» te deja el texto listo para pegar.", v: row(btn("Copiar y abrir Notion", 1), btn("Hecho · ya en Notion ✓")) },
      { t: "Al finalizar la sesión, marca «Esto es una incidencia» en «Añadir más». Si la nota suena a incidencia (operación, baja, viaje…), la app te lo sugiere.", v: row(check("Esto es una incidencia"), chip("Notas para las próximas sesiones")) },
      { t: "Si se te pasó, en la siguiente sesión el aviso «Última sesión» te deja abrirla con la nota ya escrita.", v: row(chip("📌 Se va de viaje 3 semanas"), btn("Abrir incidencia")) },
      { t: "Si un cliente tuyo lleva más de 10 días sin sesiones (los admins pueden cambiar ese número en Ajustes), la app te pregunta el motivo al abrirla. Ahí mismo puedes abrir la incidencia: copia el texto y te lleva a Notion. Si dices cuándo vuelve, no te lo pregunta hasta entonces.", v: row(alerta("var(--warn)", "Laura", "14 días sin venir"), btn("Decir el motivo", 1)) },
      { t: "Administradores: el último viernes de cada mes, Hoy te pide el enlace de la tabla de Notion del mes siguiente. «Poner el enlace» te lleva paso a paso; se usa desde el día 1. También está en tu menú de cuenta, «Enlace de incidencias».", v: row(alerta("var(--accent)", "Prepara las incidencias de febrero", "Pega el enlace de la tabla"), btn("Poner el enlace", 1)) },
      { t: "Los viernes te recuerda actualizar tus incidencias abiertas.", v: row(pill("Viernes", "var(--warn)"), chip("Actualizaciones")) }
    ] },
    { id: "comunidad", g: "Equipo", ic: "chat", c: "var(--pain)", t: "Comunidad", s: "Pregunta y aprende del equipo", go: "comunidad", cta: "Ir a Comunidad", p: [
      { t: "Pulsa «Nueva consulta» y elige el tipo.", v: row(pill("Caso de cliente", "var(--pain)"), pill("Pregunta", "var(--accent)"), pill("Idea o recurso", "var(--ph-F3)")) },
      { t: "Desde la ficha, «Consultar al equipo» abre un caso ya enlazado a ese cliente.", v: btn("Consultar al equipo") },
      { t: "Responde, marca lo que te sirve como «Útil» y quien preguntó elige la respuesta clave.", v: row(chip("Útil · 3"), chip("✓ Respuesta clave")) },
      { t: "El punto rojo de la pestaña te avisa de lo que no has leído.", v: `<span class="gx-phone">${tabbar("Comunidad")}</span>` },
      { t: "¿Algo de la app que mejorarías o que falla? Espacio «App: mejoras y errores», o desde el menú → «Mejora o error de la app».", v: row(pill("Idea de mejora", "var(--ph-SMART)"), pill("Error de la app", "var(--bad)")) },
      { t: "Pulsa «A mí también» en lo que te pase o te interese: así se decide qué hacer primero.", v: row(chip("A mí también · 3"), chip("En marcha")) }
    ] },
    { id: "calendario", g: "Equipo", ic: "calendar", c: "var(--accent)", t: "Calendario del equipo", s: "Solo admins", admin: true, go: "calendario", cta: "Ir a Calendario", p: [
      { t: "Está en el menú, en «Trabajo», y en «Esta semana» de Hoy. Enseña de lunes a viernes a quién lleva cada entrenador. Con las flechas cambias de semana.", v: row(chip("Calendario"), btn("Abrir")) },
      { t: "Toca un nombre para ver solo a esa persona, y un cliente para abrir su sesión.", v: row(chip("Todo el equipo"), chip("Ana")) },
      { t: "Si alguien cubre a un cliente, la sesión sale en su fila. Si falta sustituto, sale en «Sin cubrir». Las vacaciones se ven en su día.", v: row(chip("Sin cubrir"), chip("Vacaciones")) }
    ] },
    { id: "crear", g: "Equipo", ic: "clipboard", c: "var(--accent)", t: "Crear con el botón «+»", s: "Desde cualquier pantalla", p: [
      { t: "Está arriba, junto a la lupa. Eliges qué quieres crear y se abre lo mismo de siempre.", v: row(btn("+ Nuevo"), chip("Sesión"), chip("Nota")) },
      { t: "En sesión, nota, marca e incidencia te pregunta para qué cliente. Si ya estás en uno, sale el primero.", v: row(chip("Sesión: ¿para quién?")) }
    ] },
    { id: "papelera", g: "Equipo", ic: "trash", c: "var(--accent)", t: "Papelera", s: "Recuperar lo borrado", go: "papelera", cta: "Ir a Papelera", p: [
      { t: "Clientes, sesiones, plantillas, marcas, valoraciones, incidencias y sesiones de grupo se guardan 30 días después de borrarlos. Está en el menú de tu cuenta.", v: row(chip("quedan 30 días"), btn("Recuperar")) },
      { t: "Un cliente vuelve con lo que se borró con él. Si una sesión es de un cliente borrado, recupera antes al cliente.", v: row(chip("Cliente, con 40 sesiones")) },
      { t: "Ves lo que has borrado tú; los admins ven lo de todos y pueden borrarlo para siempre.", v: btn("Borrar para siempre") }
    ] },
    { id: "centro", g: "Equipo", ic: "today", c: "var(--bad)", t: "Centro", s: "Solo admins", admin: true, go: "hoy", cta: "Ir a Hoy", p: [
      { t: "En «Hoy», arriba, cambias entre «Mi día» y «Centro» con un toque. La app abre siempre en «Mi día»; el número dice cuántas cosas necesitan que actúes hoy.", v: row(btn("Mi día", 1), btn("Centro · 3")) },
      { t: "«Actúa hoy»: clientes sin sustituto que empiezan en 2 días o menos, incidencias sin pasar a Notion y cuentas por aprobar. El botón te lleva a resolverlo.", v: row(chip("Hugo no tiene sustituto"), btn("Asignar", 1)) },
      { t: "«Se está quedando atrás»: sesiones sin registrar, clientes sin próxima sesión y fichas incompletas. Toca «Ver» para abrir cada lista.", v: row(chip("Sesiones sin registrar: 9"), btn("Ver")) },
      { t: "«Tendencias»: compara las 4 últimas semanas completas con las 4 anteriores. Dice si algo sube o baja, no si es bueno o malo.", v: row(chip("Entrenos: 17 menos que antes")) },
      { t: "«Elegir bloques»: quita de Centro lo que no quieras ver. Solo cambia para ti, y «Actúa hoy» sale siempre.", v: row(chip("2 ocultos"), btn("Elegir bloques")) },
      { t: "Si registras la sesión de otra persona, constará que la has dado tú. Mejor que la registre quien la dio.", v: alerta("var(--warn)", "Sesiones sin registrar", "de Ana · hace 6 días") },
      { t: "«El equipo»: clientes de cada entrenador, a quién cubre y sus vacaciones. «Ver clientes» los enseña sin cambiar tu «Mi día».", v: row(chip("Ana"), btn("Ver clientes")) },
      { t: "«Clientes sin venir»: todos los que llevan más de 10 días sin sesiones (se cambia en Ajustes), por motivos. «Sin motivo todavía» son los que su entrenador aún no ha contestado; también puedes ponerlo tú.", v: row(chip("Sin motivo todavía: 2"), btn("Ver")) },
      { t: "«Mensajes programados»: avisos al equipo que salen solos, un día concreto, cada semana, un día del mes o unos días antes de fin de mes. Antes de guardar ves los próximos días en que saltará, y después, quién lo ha leído. Puedes pausarlos.", v: row(chip("Una semana antes de fin de mes"), btn("Programar", 1)) }
    ] },
    { id: "ajustes", g: "Equipo", ic: "sliders", c: "var(--bad)", t: "Ajustes", s: "Solo admins", admin: true, go: "ajustes", cta: "Ir a Ajustes", p: [
      { t: "Está en el menú, en «Equipo». Lo que cambies vale para todo el equipo.", v: row(chip("Ajustes"), btn("Abrir")) },
      { t: "«Avisos y plazos»: a los cuántos días avisa de un cliente sin venir, cada cuánto recuerda la copia y los días de vacaciones de serie. Cambia el número y se guarda solo; puedes deshacerlo.", v: row(chip("Cliente sin venir: 12 días"), btn("Volver a 10")) },
      { t: "Debajo ves cómo está cada cosa y la abres: cuentas por aprobar, última copia, etiquetas, enlace de incidencias, mensajes programados y horario de grupos.", v: row(chip("Última copia: hace 3 días"), btn("Hacer copia")) }
    ] },
    { id: "equipo", g: "Equipo", ic: "users", c: "var(--bad)", t: "Personas y copias", s: "Solo admins", admin: true, p: [
      { t: "El número rojo dice cuántos esperan aprobación.", v: `<span class="gx-team">${ic("users", 16)}Personas<i>1</i></span>` },
      { t: "Sale arriba, en «Por aprobar». Comprueba que el correo es de quien crees y pulsa «Aprobar»: verá los datos de todos los clientes.", v: row(btn("Aprobar", 1), btn("Rechazar")) },
      { t: "Cambiar un rol pide confirmación y te dice qué podrá ver o dejará de ver esa persona.", v: row(select("Admin"), `<span class="gx-arrow">→</span>`, btn("Cambiar rol", 1)) },
      { t: "Su nombre debe ser el mismo que en las fichas.", v: row(chip("David"), `<span class="gx-arrow">=</span>`, `<span class="gx-lab">Entrenador: David</span>`) },
      { t: "«Exportar copia» descarga todos los datos y no cambia nada. Guárdala en un sitio privado: lleva datos de salud.", v: btn("Exportar copia") },
      { t: "Cada 15 días (se cambia en Ajustes), Hoy te recuerda hacer la copia de seguridad, con los pasos. Las instrucciones siguen a la vista hasta que tú las cierras. Cuando un admin la descarga, el aviso deja de salir a los demás y la cuenta empieza de nuevo.", v: row(chip("Toca hacer la copia de seguridad"), btn("Hacer la copia", 1)) },
      { t: "«Importar copia» puede sustituir datos de todo el equipo. Primero te enseña qué falta y qué es distinto; lo normal es «Añadir solo lo que falta».", v: row(chip("No están en la app: 3"), chip("Son distintos: 1")) },
      { t: "Si eliges sustituir, antes tienes que descargar una copia de cómo está todo ahora: es la única forma de volver atrás.", v: btn("Descargar copia de ahora", 1) }
    ] }
  ];
  const DIA = [["today", "Abre Hoy", "hoy"], ["check", "Registra en sala", "registrar"], ["grid", "Revisa los avisos", "dash"], ["history", "Mira el histórico", "historico"], ["chat", "Consulta al equipo", "comunidad"]];
  window.DMguia = { temas: () => temas() }; // lo usa buscar.js
  const temas = () => T.filter(x => !x.admin || (window.DM && DM.me && DM.me.rol === "admin"));

  /* ---------- estilos ---------- */
  const st = document.createElement("style");
  st.textContent = `
  .gx{max-width:980px}
  .gx-hero{margin:16px 0 4px;padding:16px;border-radius:12px;background:var(--accent-soft);border:1px solid var(--line)}
  .gx-hero h2{font-size:20px;margin:0 0 12px}
  .gx-day{display:grid;grid-template-columns:repeat(${DIA.length},minmax(0,1fr));gap:8px;counter-reset:d}
  .gx-dstep{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;border:0;background:transparent;font:inherit;color:var(--ink);cursor:pointer;padding:4px 4px;border-radius:12px}
  .gx-dstep:hover{background:var(--surface-2)}
  .gx-dstep .c{width:56px;height:56px;border-radius:12px;display:grid;place-items:center;background:var(--accent);color:#fff;box-shadow:none}
  .gx-dstep .c .bki{width:26px;height:26px}
  .gx-dstep b{font-size:15px}
  .gx-dstep small{font-size:13px;font-weight:800;color:var(--accent);letter-spacing:.06em}
  .gx-dstep:not(:last-child)::after{content:"";position:absolute;top:34px;left:calc(50% + 38px);right:calc(-50% + 38px);height:2px;background:color-mix(in srgb,var(--accent) 35%,transparent)}
  .gx-sec{margin-top:24px}
  .gx-sec h3{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:0 0 8px}
  .gx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px}
  .gx-card{position:relative;display:flex;gap:12px;align-items:center;text-align:left;border:1px solid var(--line);background:var(--surface);border-radius:12px;padding:12px;font:inherit;color:var(--ink);cursor:pointer;transition:transform .12s,box-shadow .12s,border-color .12s}
  .gx-card:hover{border-color:color-mix(in srgb,var(--c) 50%,var(--line));box-shadow:none;transform:translateY(-1px)}
  .gx-card:active{transform:scale(.98)}
  .gx-tile{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;flex:none;background:var(--c);color:#fff}
  .gx-tile .bki{width:22px;height:22px}
  .gx-card b{display:block;font-size:15px}
  .gx-card small{display:block;color:var(--muted);font-size:13px}
  .gx-card .ok{position:absolute;top:10px;right:10px;color:var(--ok)}
  .gx-prog{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted);margin-top:12px}
  .gx-prog .pbar{flex:1;max-width:240px}
  /* tema */
  .gx-back{display:inline-flex;align-items:center;gap:4px;border:0;background:transparent;color:var(--accent);font:inherit;font-weight:700;padding:4px 0;cursor:pointer}
  .gx-back .bki{transform:rotate(90deg)}
  .gx-head{display:flex;align-items:center;gap:12px;margin:8px 0 16px}
  .gx-head .gx-tile{width:60px;height:60px;border-radius:12px}.gx-head .gx-tile .bki{width:30px;height:30px}
  .gx-head h1{margin:0}.gx-head p{margin:4px 0 0;color:var(--muted)}
  .gx-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px;max-width:720px}
  .gx-step{display:grid;grid-template-columns:36px 1fr;gap:12px;align-items:start;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:12px 16px}
  .gx-n{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--c);color:#fff;font-weight:800;font-family:var(--f-display)}
  .gx-step p{margin:4px 0 8px;font-size:15px;font-weight:600;line-height:1.35}
  .gx-foot{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;max-width:720px}
  /* maquetas */
  .gx-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .gx-btn{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--line);background:var(--surface);border-radius:12px;padding:8px 12px;font-weight:700;font-size:15px}
  .gx-btn.p{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}
  .gx-pill{display:inline-flex;border-radius:999px;padding:4px 8px;font-size:13px;font-weight:700;background:color-mix(in srgb,var(--c) 15%,transparent);color:var(--c);border:1px solid color-mix(in srgb,var(--c) 35%,transparent)}
  .gx-chip{display:inline-flex;align-items:center;border-radius:8px;padding:4px 8px;font-size:13px;font-weight:600;background:var(--surface-2);color:var(--cc,var(--ink))}
  .gx-dotl{display:inline-flex;align-items:center;gap:4px;font-size:13px;font-weight:600;background:var(--surface-2);border-radius:999px;padding:4px 8px}
  .gx-al{display:flex;flex-direction:column;min-width:130px;border:1px solid var(--line);border-left:4px solid var(--c);background:var(--surface);border-radius:12px;padding:4px 8px}
  .gx-al b{font-size:13px}.gx-al small{font-size:13px;color:var(--muted)}
  .gx-tabbar{display:inline-flex;gap:4px;background:var(--surface-2);border-radius:12px;padding:4px}
  .gx-tabbar span{display:flex;flex-direction:column;align-items:center;gap:4px;padding:4px 12px;border-radius:12px;color:var(--muted)}
  .gx-tabbar span.on{background:var(--surface);color:var(--accent);box-shadow:inset 0 0 0 1px var(--line)}
  .gx-tabbar small{font-size:13px;font-weight:700}
  .gx-phone{display:inline-flex;align-items:flex-end;width:190px;height:110px;border:2px solid var(--line);border-radius:12px;padding:4px;background:var(--bg)}
  .gx-phone .gx-tabbar{width:100%;justify-content:space-around;border-radius:12px}
  .gx-phone .gx-tabbar span{padding:4px 4px}
  .gx-av{width:34px;height:34px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;font-weight:800;font-family:var(--f-display)}
  .gx-menu{display:inline-flex;flex-direction:column;gap:4px;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:4px;box-shadow:none;min-width:170px}
  .gx-menu span{display:flex;align-items:center;gap:8px;padding:4px 8px;border-radius:8px;font-size:13px;font-weight:600}
  .gx-menu span .bki{color:var(--muted)}.gx-menu span.red,.gx-menu span.red .bki{color:var(--bad)}
  .gx-appicon{width:48px;height:48px;border-radius:12px;background:url(icon-192.png) center/cover,var(--accent);box-shadow:none}
  .gx-seg{display:inline-flex;background:var(--surface-2);border-radius:8px;padding:4px;gap:4px}
  .gx-seg span{padding:4px 8px;border-radius:8px;font-size:13px;font-weight:600;color:var(--muted)}
  .gx-seg span.on{background:var(--surface);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line)}
  /* maquetas con 4 opciones: que nunca se salgan en un móvil estrecho */
  .gx-seg{flex-wrap:wrap;max-width:100%}
  .gx-tabbar{max-width:100%}
  .gx-tabbar span{min-width:0;flex:0 1 auto}
  .gx-tabbar small{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .gx-phone{width:220px;max-width:100%}
  .gx-phone .gx-tabbar small{font-size:13px}
  /* en el móvil y dentro del teléfono de muestra, solo la pestaña activa lleva texto (como en la app en pantallas medianas) */
  .gx-phone .gx-tabbar span:not(.on){flex:0 0 auto;padding:4px 8px}.gx-phone .gx-tabbar span:not(.on) small{display:none}.gx-phone .gx-tabbar span.on{flex:1 1 auto}
  @media (max-width:640px){.gx-tabbar{display:flex;width:100%}.gx-tabbar span:not(.on){flex:0 0 auto;padding:4px 8px}.gx-tabbar span:not(.on) small{display:none}.gx-tabbar span.on{flex:1 1 auto}}
  .gx-lab{font-size:13px;font-weight:600;color:var(--muted)}
  .gx-sel{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--line);background:var(--surface);border-radius:999px;padding:4px 12px;font-weight:700;font-size:13px}
  .gx-circ{display:inline-grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--c);color:#fff;font-family:var(--f-display);font-weight:800;font-size:15px;box-shadow:0 0 0 3px var(--surface),0 0 0 5px color-mix(in srgb,var(--ph-F3) 55%,transparent)}
  .gx-sw{display:inline-block;width:38px;height:23px;border-radius:12px;background:var(--line);position:relative}
  .gx-sw i{position:absolute;top:2px;left:2px;width:19px;height:19px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25)}
  .gx-sw.on{background:var(--ok)}.gx-sw.on i{left:17px}
  .gx-folds{display:flex;flex-direction:column;gap:4px;max-width:300px;width:100%}
  .gx-fold{display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-left:4px solid var(--c);background:var(--surface);border-radius:12px;padding:8px 12px;color:var(--muted)}
  .gx-fold > span{flex:1;min-width:0;display:flex;flex-direction:column}
  .gx-fold b{color:var(--ink);font-size:15px}.gx-fold small{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .gx-logo{font-family:var(--f-display);font-weight:800;font-size:15px;letter-spacing:-.01em;color:var(--ink)}.gx-logo b{color:var(--accent)}
  .gx-x{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;border:1px solid var(--line);background:var(--surface);color:var(--muted);font-weight:700}
  .gx-blocks{display:flex;flex-direction:column;gap:4px;max-width:240px}
  .gx-blocks span{border:1px solid var(--line);background:var(--surface);border-radius:12px;padding:8px 8px;font-weight:700;font-size:13px;color:var(--ink)}
  .gx-blocks span:nth-child(2){transform:translateX(10px) rotate(-1.5deg);box-shadow:none;border-color:var(--accent)}
  .gx-save{display:inline-flex;align-items:center;gap:4px;font-size:13px;color:var(--muted)}.gx-save i{width:8px;height:8px;border-radius:50%;background:var(--ok)}
  .gx-chk{display:inline-flex;align-items:center;gap:8px;font-weight:600;font-size:15px}.gx-chk .bki{color:var(--ok)}
  .gx-ex{display:inline-flex;flex-wrap:wrap;gap:8px;align-items:center;background:var(--surface-2);border-radius:12px;padding:8px 12px;font-size:13px}
  .gx-ex span{background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:4px 8px;font-weight:600}
  .gx-eva{position:relative;display:block;max-width:300px;padding-bottom:16px}
  .gx-eva > span{display:block;height:10px;border-radius:999px;background:linear-gradient(90deg,#1F9D6B,#EAB308 50%,#DC2626);position:relative}
  .gx-eva > span::after{content:"";position:absolute;left:28%;top:-8px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.25)}
  .gx-eva small{position:absolute;bottom:0;font-size:13px;color:var(--muted)}.gx-eva small:last-child{right:0}
  .gx-num{width:32px;height:32px;border-radius:50%;border:2px solid var(--accent);color:var(--accent);display:grid;place-items:center;font-weight:800}
  .gx-num.on{background:var(--accent);color:#fff}
  .gx-list{display:flex;flex-direction:column;gap:4px;max-width:300px}
  .gx-list > span{display:flex;justify-content:space-between;align-items:center;gap:8px;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:8px 8px}
  .gx-list b{font-size:13px}.gx-list small{font-size:13px;color:var(--muted)}
  .gx-by{align-self:flex-start;border:0!important;background:var(--accent-soft)!important;color:var(--accent);font-size:13px;font-weight:700;padding:4px 8px!important}
  .gx-fab{display:inline-flex;align-items:center;gap:8px;background:#4341EC;color:#fff;border-radius:999px;padding:8px 12px;box-shadow:none;font-size:15px}
  .gx-fab small{font-size:13px;opacity:.85;font-weight:700}
  .gx-arrow{font-weight:800;color:var(--muted)}
  .gx-team{position:relative;display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 12px;border-radius:999px;background:var(--accent-soft);color:var(--accent);font-weight:700}
  .gx-team i{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;border-radius:8px;background:var(--bad);color:#fff;font-size:13px;font-style:normal;font-weight:800;display:grid;place-items:center}
  @media (max-width:640px){
    .gx-day{grid-template-columns:1fr 1fr;row-gap:16px}
    .gx-dstep:nth-child(2n)::after{display:none}
    .gx-dstep:last-child:nth-child(odd){grid-column:1/-1}
    .gx-step{grid-template-columns:30px 1fr;padding:12px}
    .gx-n{width:28px;height:28px}
    .gx-head .gx-tile{width:50px;height:50px}
  }`;
  document.head.appendChild(st);

  /* ---------- vistas ---------- */
  const cab = () => {
    const tabs = `<div class="seg" role="group" aria-label="Guía"><button data-act="guia-tab" data-v="app" aria-pressed="${S.guiaTab !== "val"}">Uso de la app</button><button data-act="guia-tab" data-v="val" aria-pressed="${S.guiaTab === "val"}">Valoración inicial</button></div>`;
    return `<div class="row"><h1>Guía</h1><span class="spacer"></span>${tabs}</div>`;
  };
  function portada() {
    const L = temas(), v = vistos(), n = L.filter(x => v[x.id]).length;
    const grupos = [...new Set(L.map(x => x.g))];
    return `<div class="gx">
      <section class="gx-hero"><h2>Tu día con DE MOVEMENT book</h2>
        <div class="gx-day">${DIA.map(([i, l, id], k) => `<button class="gx-dstep" data-act="gx-open" data-id="${id}"><span class="c">${ic(i, 26)}</span><small>PASO ${k + 1}</small><b>${l}</b></button>`).join("")}</div>
      </section>
      <div class="gx-prog"><span class="pbar"><span style="width:${Math.round(n / L.length * 100)}%"></span></span>${n} de ${L.length} temas vistos</div>
      ${grupos.map(g => `<div class="gx-sec"><h3>${esc(g)}</h3><div class="gx-grid">${L.filter(x => x.g === g).map(x => `
        <button class="gx-card" style="--c:${x.c}" data-act="gx-open" data-id="${x.id}"><span class="gx-tile">${ic(x.ic, 22)}</span><span><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span>${v[x.id] ? `<span class="ok" aria-label="Visto">${ic("check", 18)}</span>` : ""}</button>`).join("")}</div></div>`).join("")}
    </div>`;
  }
  function tema(x) {
    const L = temas(), i = L.indexOf(x), sig = L[i + 1];
    return `<div class="gx" style="--c:${x.c}">
      <button class="gx-back" data-act="gx-back">${ic("chevron", 16)}Todos los temas</button>
      <div class="gx-head"><span class="gx-tile">${ic(x.ic, 30)}</span><div><h1>${esc(x.t)}</h1><p>${esc(x.s)}</p></div></div>
      <ol class="gx-steps">${x.p.map((p, k) => `<li class="gx-step"><span class="gx-n">${k + 1}</span><div><p>${esc(p.t)}</p>${p.v || ""}</div></li>`).join("")}</ol>
      <div class="gx-foot">${x.go ? `<button class="btn primary" data-act="guia-go" data-v="${x.go}">${esc(x.cta)} →</button>` : ""}
        ${sig ? `<button class="btn" data-act="gx-open" data-id="${sig.id}">Siguiente: ${esc(sig.t)} →</button>` : `<button class="btn" data-act="gx-back">Volver a los temas</button>`}</div>
    </div>`;
  }
  viewGuia = function () {
    if (S.guiaTab === "val") return `${cab()}${viewGuiaVal()}`;
    const x = S.gxId && temas().find(t => t.id === S.gxId);
    return `${cab()}${x ? tema(x) : portada()}`;
  };
  A["gx-open"] = el => { S.gxId = el.dataset.id; S.guiaTab = "app"; marcar(S.gxId); if (S.view !== "guia") go("guia"); else { render(); window.scrollTo(0, 0); } };
  const navBase = A["nav"]; A["nav"] = el => { if (el.dataset.v === "guia") S.gxId = null; return navBase(el); };
  A["gx-back"] = () => { S.gxId = null; render(); window.scrollTo(0, 0); };
})();

/* ---------- Guía · Valoración inicial (visual) ----------
   Mismo contenido clínico que GUIA_VAL, en frases cortas y con esquemas.
   Los índices coinciden con GUIA_VAL (0 = antes de empezar), así que los enlaces «Ver guía» de la valoración siguen funcionando. */
(function () {
  "use strict";
  const ic = (n, s) => window.DMicon ? DMicon(n, s || 20) : "";
  const X = {
    angle: '<path d="M4 20 12 4l8 16"/><path d="M8.5 13.5a5 5 0 0 0 7 0"/>',
    person: '<circle cx="12" cy="4" r="2"/><path d="M12 6v8M7 9h10M9.5 22l2.5-8 2.5 8"/>',
    wind: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h15a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
    gonio: '<path d="M3 20h18"/><path d="M3 20 17 6"/><path d="M10 20a7 7 0 0 0-2-5"/>',
    gauge: '<path d="m12 14 4-4"/><path d="M3.3 19a10 10 0 1 1 17.4 0"/>',
    jump: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/><path d="M4 22h16"/>',
    hand: '<path d="M18 11V6a2 2 0 0 0-4 0v5"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-6-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>'
  };
  const sv = (n, s = 20) => X[n] ? `<svg class="bki" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${X[n]}</svg>` : ic(n, s);
  const chip = (t, c) => `<span class="gv-chip"${c ? ` style="--k:${c}"` : ""}>${t}</span>`;
  const ev = t => t === "s" ? `<span class="gv-ev s">Seguro</span>` : `<span class="gv-ev p">Probable</span>`;
  const lsi = `<div class="gx-row">${chip("≥ 90 % · verde", "var(--ok)")}${chip("80-89 % · ámbar", "var(--warn)")}${chip("&lt; 80 % · rojo", "var(--bad)")}</div>`;
  const dos = (a, b) => `<div class="gv-two">${a}${b}</div>`;
  const opt = (c, h, t) => `<div class="gv-opt" style="--k:${c}"><b>${h}</b><span>${t}</span></div>`;

  // índice 1..8 = GUIA_VAL[1..8]
  const E = [null,
    { ic: "angle", c: "var(--ph-F2)", t: "ISA", s: "Ángulo infraesternal", para: "Orientar el calentamiento hacia la caja torácica y la respiración.",
      como: ["De pie, relajado, al final de una espiración normal.", "Eje del goniómetro en el xifoides; brazos por los bordes costales inferiores.", "Dos mediciones: anota la media en «Ángulo medido»."],
      lee: dos(opt("var(--ph-F2)", "&lt; 90° · Estrecho", "Prioriza expansión posterior y movilidad escapular."), opt("var(--ph-F4)", "&gt; 90° · Ancho", "Prioriza cierre anterior, control abdominal y oblicuos.")),
      ojo: [["p", "Viene de modelos clínicos (por ejemplo, Postural Restoration Institute) con poca validación. Úsalo para orientar el calentamiento, no para explicar el dolor."]] },
    { ic: "person", c: "var(--ph-F1)", t: "Estática postural", s: "Foto de partida", para: "Describir cómo se organiza en reposo y tener una foto para el retest.",
      como: ["Descalzo, ropa ajustada, misma distancia y altura de cámara (o Posture Index).", "Frontal y lateral: por segmento, shift, tilt o rotación, y hacia qué lado.", "Con Posture Index, anota los shifts y tilts totales."],
      lee: `<div class="gx-row">${chip("Shift")}${chip("Tilt")}${chip("Rotación")}</div><p class="gv-p">Busca patrones que coincidan con los tests dinámicos. Un hallazgo aislado en estática vale poco.</p>`,
      ojo: [["s", "La postura estática se relaciona poco con el dolor. Es un dato descriptivo, no una causa."]] },
    { ic: "wind", c: "var(--ph-SMART)", t: "Patrón respiratorio", s: "Eficiencia y stack", para: "Ver si respira con eficiencia y mantiene el stack (caja torácica sobre pelvis) con esfuerzo.",
      como: ["Observa en supino, sentado y de pie.", "Test Hi-Lo: una mano en el tórax y otra en el abdomen. ¿Qué se mueve primero y más?", "Manos en costillas bajas y en la espalda: expansión lateral y posterior.", "Con una carga ligera: ¿apnea o Valsalva? ¿Pierde el stack?"],
      lee: `<div class="gv-flow">${chip("Tipo predominante + checklist")}<span class="gv-arr">→</span>${chip("CR1 · diafragma, T8", "var(--ph-SMART)")}${chip("Core CC2/CR2", "var(--accent)")}</div>`,
      ojo: [[null, "Valoración observacional con fiabilidad moderada: repite siempre el mismo protocolo y posiciones."]] },
    { ic: "gonio", c: "var(--ph-F3)", t: "Goniometría", s: "Rango de movimiento", para: "Cuantificar el rango y ver si un déficit limita el objetivo.",
      como: ["Posición estándar; eje en el centro articular; brazos sobre referencias óseas.", "2-3 mediciones por lado. Registra siempre igual (la mejor o la media).", "WBLT: rodilla a la pared, talón en el suelo. Distancia del dedo gordo a la pared, en cm.", "«Batería de cadera, rodilla, tobillo y hombro» carga las 11 mediciones. Borra las que no hagas."],
      lee: `<div class="gx-row">${chip("% de la referencia")}${chip("LSI")}</div><div class="gv-flow" style="margin-top:8px">${chip("Global", "var(--ph-F3)")}<span class="gv-arr">→</span>${chip("Activo", "var(--ph-F3)")}<span class="gv-arr">→</span>${chip("Pasivo", "var(--ph-F3)")}</div><p class="gv-p">Prioriza el déficit que más limita el objetivo.</p>`,
      ojo: [["p", "Es más fiable con el mismo evaluador, y las referencias (tipo AAOS) son poblacionales. Compara sobre todo con el propio cliente."]] },
    { ic: "gauge", c: "var(--ph-F4)", t: "Dinamometría", s: "K-Push / K-Pull", para: "Medir la fuerza isométrica por grupo muscular y las asimetrías.",
      como: ["Test «make»: empuja contra el dinamómetro, que no se mueve.", "Fíjalo con cinta, al rack o con el kit: más fiable que sujetarlo con la mano.", "1 intento de familiarización y 3 × 3-5 s, con 30-60 s de descanso. Registra el pico.", "En el retest: misma posición, mismo ángulo y mismo punto de aplicación."],
      lee: `${lsi}<p class="gv-p">Compara con su valor anterior antes que con normas. En hombro, mira el ratio RE/RI.</p>`,
      ojo: [[null, "Si duele, anota la EVA: un valor bajo con dolor no significa lo mismo que sin dolor."]] },
    { ic: "jump", c: "var(--accent)", t: "K-Deltas", s: "Plataformas", para: "Salto, fuerza reactiva, fuerza isométrica máxima, equilibrio y asimetrías.",
      como: ["Siempre después de calentar.", "CMJ: manos en la cadera, 3 saltos con 30-60 s. SJ: desde 90°, quieto 2-3 s antes de saltar.", "DJ: siempre desde la misma altura de cajón. Unipodales solo si domina el bipodal.", "IMTP: barra a media altura del muslo, 2-3 intentos de 3-5 s. ASH y McCall con el protocolo de la app."],
      lee: `<div class="gx-row">${chip("Altura + RSI → capacidad reactiva")}${chip("Asimetría en despegue y aterrizaje")}</div>${dos(opt("var(--ph-F4)", "DSI alto", "Prioriza la fuerza máxima."), opt("var(--ph-F2)", "DSI bajo", "Prioriza el trabajo balístico."))}`,
      ojo: [[null, "Nada de saltos con dolor ni en READ temprano: en READ, la pliometría entra a partir de F3-F4."]] },
    { ic: "hand", c: "var(--ph-HIB)", t: "K-Grip", s: "Prensión y fatiga", para: "Dato de fuerza global y salud, y referencia para estimar la fatiga antes de cada sesión.",
      como: ["Sentado, hombro pegado al cuerpo, codo a 90°, antebrazo neutro.", "3 intentos por mano, alternando, con 30-60 s. Registra el máximo.", "En sesión («K-Grip pre-sesión»): misma posición, 1-2 intentos por mano, a una hora parecida."],
      lee: `<div class="gv-scale"><span style="--k:var(--ok)"><b>0 a −10 %</b>Variación normal</span><span style="--k:var(--warn)"><b>≤ −10 %</b>Fatiga moderada</span><span style="--k:var(--bad)"><b>≤ −15 %</b>Fatiga alta</span></div><p class="gv-p">Compara con la referencia de la valoración.</p>`,
      ojo: [["s", "La prensión se asocia con la salud general en adultos."], ["p", "Como marcador de fatiga diaria la evidencia es limitada: combínalo con cómo llega la persona."]] },
    { ic: "check", c: "var(--ok)", t: "Cerrar la valoración", s: "De datos a plan", para: "Convertir los datos en un plan.",
      como: ["Conclusión: patrón principal, compensaciones, zona de mayor riesgo y prioridades CC/CR.", "Pasa a la ficha los niveles AMMMA (estrés mecánico, coordinativo, CC/CR, pliometría) y la limitación prioritaria.", "Fija el próximo retest en «Contexto» (por ejemplo, a las 4-8 semanas)."],
      lee: `<div class="gv-flow">${chip("Valoración")}<span class="gv-arr">→</span>${chip("Niveles AMMMA en la ficha", "var(--accent)")}<span class="gv-arr">→</span>${chip("Retest 4-8 semanas", "var(--ok)")}</div><p class="gv-p">En el retest verás qué ha cambiado.</p>`,
      ojo: [[null, "Si al cerrar no tienes claro el siguiente paso, falta información: vuelve a la entrevista antes de programar."]] }
  ];
  const ORDEN = ["Entrevista y banderas rojas", "Tests globales", "Analíticos activos", "Analíticos pasivos", "Dinamometría", "Plataformas (tras calentar)", "K-Grip", "Conclusión"];
  const REGLAS = [["refresh", "Mismas condiciones", "Hora, descalzo, calentamiento, evaluador, posiciones y colocación del dispositivo."], ["swap", "Derecha e izquierda", "Siempre las dos: la app calcula el LSI (débil / fuerte × 100)."], ["alert", "Si duele > 3", "No lo fuerces: anota la EVA y sigue."], ["help", "No es un diagnóstico", "Banderas rojas → deriva antes de seguir."]];
  const CASCADA = [["Globales bien", null, "Necesita entrenar", "var(--ok)"], ["Globales mal", "Activos bien", "Transmisión de fuerzas · CC3/CR3", "var(--ph-F4)"], ["Activos mal", "Pasivos bien", "Estabilización central · CC2/CR2", "var(--accent)"], ["Pasivos mal", null, "Falta de movilidad · CC1/CR1", "var(--ph-F2)"]];

  const st = document.createElement("style");
  st.textContent = `
  .gv{max-width:980px;margin-top:12px}
  .gv-hero{padding:16px 16px;border-radius:12px;background:var(--surface);border:1px solid var(--line)}
  .gv-hero h2{margin:0 0 4px;font-size:20px}.gv-hero p{margin:0;color:var(--muted)}
  .gv-order{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-top:12px;counter-reset:o}
  .gv-order span{counter-increment:o;display:inline-flex;align-items:center;gap:4px;background:var(--surface);border:1px solid var(--line);border-radius:999px;padding:4px 12px 4px 4px;font-size:13px;font-weight:600}
  .gv-order span::before{content:counter(o);width:20px;height:20px;border-radius:50%;background:var(--ph-SMART);color:#fff;display:grid;place-items:center;font-size:13px;font-weight:800}
  .gv-order i{color:var(--muted);font-style:normal}
  .gv h3{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:24px 0 8px}
  .gv-rules{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
  .gv-rule{display:flex;gap:8px;align-items:flex-start;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:12px}
  .gv-rule .t{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent);flex:none}
  .gv-rule b{display:block;font-size:15px}.gv-rule small{display:block;font-size:13px;color:var(--muted);line-height:1.35}
  .gv-casc{display:flex;flex-direction:column;gap:8px;max-width:720px}
  .gv-cr{display:grid;grid-template-columns:minmax(0,1fr) 24px minmax(0,1.1fr);gap:8px;align-items:center}
  .gv-cr .q{display:flex;flex-wrap:wrap;gap:4px}
  .gv-cr .r{border-radius:12px;padding:8px 12px;font-weight:700;font-size:13px;background:color-mix(in srgb,var(--k) 14%,var(--surface));color:color-mix(in srgb,var(--k) 75%,var(--ink));border:1px solid color-mix(in srgb,var(--k) 35%,transparent)}
  .gv-cr .a{color:var(--muted);text-align:center;font-weight:800}
  .gv-chip{display:inline-flex;align-items:center;border-radius:8px;padding:4px 8px;font-size:13px;font-weight:600;background:color-mix(in srgb,var(--k,var(--muted)) 12%,var(--surface-2));color:color-mix(in srgb,var(--k,var(--ink)) 80%,var(--ink))}
  .gv-red{display:flex;gap:8px;align-items:center;margin-top:16px;max-width:720px;border-radius:12px;padding:12px 12px;background:var(--bad-soft);border-left:4px solid var(--bad);font-size:15px}
  .gv-red .bki{color:var(--bad);flex:none}
  .gv-ev{display:inline-block;font-size:13px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;border-radius:8px;padding:1px 8px;margin-right:4px}
  .gv-ev.s{background:var(--ok-soft);color:var(--ok)}.gv-ev.p{background:var(--warn-soft);color:var(--warn)}
  .gv-sec{margin-top:16px;max-width:760px}
  .gv-lab{display:inline-flex;align-items:center;gap:4px;font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;margin-bottom:8px;color:var(--k)}
  .gv-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
  .gv-steps li{display:grid;grid-template-columns:30px 1fr;gap:8px;align-items:start;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:12px 12px;font-size:15px;font-weight:500;line-height:1.4}
  .gv-steps li span{width:26px;height:26px;border-radius:50%;background:var(--c);color:#fff;display:grid;place-items:center;font-weight:800;font-size:13px}
  .gv-box{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:12px}
  .gv-p{margin:8px 0 0;font-size:15px}
  .gv-two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
  .gv-opt{border-radius:12px;padding:12px 12px;background:color-mix(in srgb,var(--k) 12%,var(--surface));border:1px solid color-mix(in srgb,var(--k) 35%,transparent)}
  .gv-opt b{display:block;font-size:15px;color:color-mix(in srgb,var(--k) 75%,var(--ink))}.gv-opt span{font-size:13px}
  .gv-flow{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.gv-arr{color:var(--muted);font-weight:800}
  .gv-scale{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;border-radius:12px;overflow:hidden}
  .gv-scale span{padding:8px;background:color-mix(in srgb,var(--k) 15%,var(--surface));border-top:4px solid var(--k);font-size:13px;display:flex;flex-direction:column;gap:4px}
  .gv-scale b{font-size:15px;color:color-mix(in srgb,var(--k) 80%,var(--ink))}
  .gv-ojo{display:flex;flex-direction:column;gap:4px;border-radius:12px;padding:12px 12px;background:var(--warn-soft);border-left:4px solid var(--warn);font-size:15px}
  @media (max-width:640px){.gv-cr{grid-template-columns:1fr;gap:4px}.gv-cr .a{display:none}.gv-two{grid-template-columns:1fr}.gv-scale{grid-template-columns:1fr}}`;
  document.head.appendChild(st);

  function portada() {
    return `<div class="gv">
      <section class="gv-hero"><h2>Antes de empezar</h2><p>Que el retest sea comparable: si cambian las condiciones, cambia el dato.</p>
        <div class="gv-order">${ORDEN.map((o, k) => `<span>${esc(o)}</span>${k < ORDEN.length - 1 ? "<i>›</i>" : ""}`).join("")}</div></section>
      <h3>Cuatro reglas</h3>
      <div class="gv-rules">${REGLAS.map(([i, b, s]) => `<div class="gv-rule"><span class="t">${ic(i, 20)}</span><span><b>${b}</b><small>${s}</small></span></div>`).join("")}</div>
      <h3>Cascada AMMMA · qué entrenar</h3>
      <div class="gv-casc">${CASCADA.map(([a, b, r, k]) => `<div class="gv-cr"><span class="q">${chip(a)}${b ? chip(b) : ""}</span><span class="a">→</span><span class="r" style="--k:${k}">${r}</span></div>`).join("")}</div>
      <h3>Tests</h3>
      <div class="gx-grid">${E.map((e, k) => e ? `<button class="gx-card" style="--c:${e.c}" data-act="guiav-step" data-v="${k}"><span class="gx-tile">${sv(e.ic, 22)}</span><span><b>${esc(e.t)}</b><small>${esc(e.s)}</small></span></button>` : "").join("")}</div>
      <div class="gv-red">${ic("alert", 22)}<span><b>Banderas rojas</b> (irradiación, pérdida de fuerza progresiva, dolor nocturno no mecánico…): deriva antes de seguir.</span></div>
    </div>`;
  }
  function estacion(k) {
    const e = E[k], prev = E[k - 1], next = E[k + 1];
    return `<div class="gv" style="--c:${e.c}">
      <button class="gx-back" data-act="guiav-step" data-v="0">${ic("chevron", 16)}Valoración inicial</button>
      <div class="gx-head" style="--c:${e.c}"><span class="gx-tile">${sv(e.ic, 30)}</span><div><h1>${esc(e.t)}</h1><p>${esc(e.para)}</p></div></div>
      <div class="gv-sec"><div class="gv-lab" style="--k:var(--ph-F2)">${ic("clipboard", 15)}Cómo se hace</div><ol class="gv-steps">${e.como.map((c, i) => `<li><span>${i + 1}</span>${esc(c)}</li>`).join("")}</ol></div>
      <div class="gv-sec"><div class="gv-lab" style="--k:var(--ph-SMART)">${ic("target", 15)}Cómo se interpreta</div><div class="gv-box">${e.lee}</div></div>
      <div class="gv-sec"><div class="gv-lab" style="--k:var(--warn)">${ic("alert", 15)}Ojo</div><div class="gv-ojo">${e.ojo.map(([t, x]) => `<span>${t ? ev(t) : ""}${esc(x)}</span>`).join("")}</div></div>
      <div class="gx-foot">${prev ? `<button class="btn" data-act="guiav-step" data-v="${k - 1}">← ${esc(prev.t)}</button>` : `<button class="btn" data-act="guiav-step" data-v="0">← Antes de empezar</button>`}
        ${next ? `<button class="btn primary" data-act="guiav-step" data-v="${k + 1}">${esc(next.t)} →</button>` : ""}</div>
    </div>`;
  }
  viewGuiaVal = function () { const k = Number(S.guiaV) || 0; return E[k] ? estacion(k) : portada(); };
  const stepBase = A["guiav-step"]; A["guiav-step"] = el => { stepBase(el); window.scrollTo(0, 0); };
  const tabBase = A["guia-tab"]; A["guia-tab"] = el => { if (el.dataset.v === "val" && S.guiaTab !== "val") S.guiaV = 0; tabBase(el); };
})();
