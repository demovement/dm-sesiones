# DE MOVEMENT book

App web del equipo para diseñar, registrar y revisar sesiones 1:1 y DUO (READ y AFS, metodología AMMMA).
Nace del artefacto de Claude «DE MOVEMENT SesioneS».

- **Web estática** (`index.html`), publicada con GitHub Pages.
- **Supabase** para login, roles y base de datos compartida en tiempo real.

## Roles
| Rol | Qué puede hacer |
|---|---|
| Admin | Todo + vista **Centro** (en Hoy) + panel **Personas y copias**: aprobar cuentas, cambiar roles, exportar/importar copia |
| Entrenador/a | Ver y editar clientes, sesiones, plantillas y valoraciones |
| Pendiente | Ha creado cuenta; espera aprobación. No ve datos |
| Sin acceso | Cuenta dada de baja |

Todas las cuentas nuevas quedan **pendientes**. En una instalación nueva, la primera se hace admin a mano en Supabase (Table Editor → `profiles` → `rol` = `admin`).

## Puesta en marcha
1. Crea un proyecto en Supabase (región UE).
2. SQL Editor → pega `supabase-schema.sql` → Run.
3. Authentication → URL Configuration → *Site URL* = la dirección de GitHub Pages.
4. Rellena `config.js` con *Project URL* y *anon public key*.
5. GitHub → Settings → Pages → rama `main`, carpeta raíz.
6. Entra, crea tu cuenta, hazla admin en Supabase y en **Personas y copias → Importar copia** sube la copia de datos.

## Diferencias con el artefacto
- Las funciones de IA (Claude) y la conexión con Google Drive y Notion solo existían dentro de claude.ai; aquí están desactivadas.
  Para copias de seguridad usa **Personas y copias → Exportar copia**.

> Los datos de clientes son datos de salud. No los subas nunca al repositorio (el `.gitignore` bloquea los `.json`).

## Equipo y clientes por entrenador (`book.js`)
- Cada cliente tiene un entrenador titular (campo *Entrenador* de la ficha). Cada entrenador ve por defecto **sus** clientes en Clientes (Lista y Fases) y Hoy.
- Con el selector **«Clientes de»** se puede abrir el dashboard de un compañero o de todo el equipo.
- **Histórico**: sesiones hechas agrupadas por entrenador titular; si la dio un sustituto, aparece «Dada por…».
- **Sustituciones**: cada entrenador tiene sus fechas de vacaciones y sus clientes a cubrir. El sustituto ve esos clientes en Clientes y en Hoy, y en «Sustituyo a…».
- Móvil (`movil.js`): zonas táctiles de 40-44 px, ventanas como hojas desde abajo (se cierran deslizando), barra de fases en Clientes › Fases y ajustes para pantallas de 320 px.
- Clientes y ficha (`ficha.js`): el logo vuelve a Hoy, botón «Nuevo» (cliente o sustitución), avisos por prioridad (se enseñan en Hoy), cabecera de identidad del cliente y bloques en pestañas (Resumen, Sesiones, Evolución, Ficha). Al entrar en una ficha todos los bloques salen plegados; el botón «Bloques» añade o quita bloques de cada cliente (se guarda en `bloquesOcultos` del cliente).
- Guía visual (`guia.js`): recorrido de un día, temas en tarjetas y pasos cortos con muestras de pantalla.
- Interfaz (`ui.js`): barra de pestañas con iconos (abajo en el móvil), menú de cuenta por grupos (Trabajo, Equipo, Ayuda, Este dispositivo); iconos de línea en lugar de emojis; Guía actualizada.
- El nombre de cada persona en **Personas y copias** debe coincidir con el usado en las fichas (p. ej. «David»).

## Comunidad (`comunidad.js`)
- Pestaña **Comunidad**: el equipo abre consultas de tipo *Caso de cliente*, *Pregunta* o *Idea o recurso* y las demás personas responden.
- Cada respuesta se puede marcar como **Útil**; quien abrió la consulta elige la **respuesta clave** y la da por **resuelta**.
- Desde la ficha, **Consultar al equipo** abre un caso ya enlazado a ese cliente (el número indica cuántas consultas tiene).
- Los datos van en la tabla `docs`: colección `foro` (consultas) y `foromsg` (una fila por respuesta). No hace falta tocar la base de datos.
- El punto rojo de la pestaña cuenta lo que no has leído en este dispositivo.

## Pulido visual (`pulido.js`)
- Se carga el último y solo corrige espacios: nada debe salirse de su tarjeta ni pisarse.
- Dashboard: la etiqueta READ/AFS/CANJEO va en la fila de etiquetas y el nombre usa todo el ancho.
- Diseñar (iPad y móvil): el número del ejercicio y los botones van en su franja, sin tapar Categoría y Patrón.
- Hoy, «Favoritos que caducan» y móviles de 320 px: los textos saltan de línea en vez de salirse.

## Mejoras (`mejoras.js`)
- **Conversación** (Registrar → lápiz → «Conversación»): lo que te cuenta el cliente y no quieres olvidar. Sale como recuadro «Para no olvidar» en su ficha y en sus sesiones, y como aviso en Hoy, hasta que pulsas «Hecho».
- **＋ Añadir tendencia**: crea frases de tendencia articular propias, compartidas por todo el equipo (✕ para quitarlas).
- **Rotación tibial** en Patrones › Articulación.

## Arrastrar ejercicios (`arrastre.js`)
- En Diseñar y Registrar, al coger un ejercicio por su asa (⠿) el bloque se pliega en una lista compacta: una línea por ejercicio.
- El ejercicio sigue al dedo o al ratón, los demás se apartan y la página se desplaza sola cerca de los bordes.
- Superseries: si lo sacas del grupo se suelta; si lo sueltas dentro de un grupo, se une.
- «Deshacer» tras cada cambio. En el ordenador: con el asa seleccionada, ↑ / ↓ lo mueven; Esc cancela.

## Incidencias (`incidencias.js`)
- Botón **«⚠ Incidencia»** en Registrar (debajo de la cabecera) y en la ficha del cliente: cliente y fecha ya puestos, una línea opcional de qué ha pasado.
- Queda **pendiente de pasar a Notion**: línea en «Cuando tengas un momento» de Hoy, aviso en la ficha y número en la pestaña Hoy.
- **Copiar y abrir Notion** copia el texto con los campos de la base del mes (Cliente, Fecha de apertura, Servicio, Apertura incidencia, Encargado, Estado) y la abre; **Hecho · ya en Notion** cierra el aviso.
- Los viernes recuerda actualizar las incidencias abiertas. Los admins ven las del equipo.
- **Enlace de cada mes (admins):** `config.notionMeses` = {"AAAA-MM": url}. Aviso `.inc-mes` en Hoy desde el último viernes del mes hasta que se guarda el del mes siguiente (y si empieza un mes sin enlace). La hoja `inc-enlace` da los pasos, permite probarlo y no acepta la página del año ni la tabla de otro mes. También en el menú de cuenta y en la lupa. Sin enlace se abre la página INCIDENCIAS del año. Pruebas: `datos-privados/_enl.js` (`__enl()`, `__enlEnt()`).

## Comunidad › App: mejoras y errores
- Segundo espacio dentro de Comunidad para **ideas de mejora** y **errores** de DE MOVEMENT book.
- Al crear uno se indica la pantalla y se añade solo el dispositivo (p. ej. «iPhone · Safari · 390 px»).
- **A mí también**: votos para priorizar. Los admins cambian el estado (Nueva, En estudio, En marcha, Hecha, Descartada).
- Atajo desde cualquier pantalla: menú de cuenta → **Mejora o error de la app** (rellena la pantalla en la que estás).
- **Enlace con el cierre de la sesión:** en «Finalizar sesión», casilla **«Esto es una incidencia»** junto a las notas (la app la sugiere si el texto suena a incidencia: operación, baja, viaje, cambio de horario…). Y en el aviso **«Última sesión»** de las siguientes sesiones, botón para abrirla con la nota ya escrita.

## Anular sesión (`anular.js`)
- En Registrar, botón **«Anular sesión»** arriba (solo en sesiones sin hacer). Pide el motivo y si se **pasa a otro día** o se **elimina**. El motivo queda guardado; si encaja, ofrece abrir una incidencia. Con «Deshacer».
- Al pasarla a otro día, si ese día ya tiene otra sesión del cliente, lo avisa (también en el atajo «+1 semana · ya tiene sesión»), ofrece «Primer día libre» (de lunes a viernes) y el botón pasa a «Mover igualmente».

## Antigüedad y logros (`hitos.js`)
- En la ficha: **«X meses · Y entrenos»** desde la fecha de alta.
- Cada **3 meses**, aviso 🎉 en Hoy, la ficha y sus sesiones con lo conseguido y un **mensaje listo** para el cliente (copiar o WhatsApp). «Hecho» lo quita.

## Deportes y calendario de eventos (`agenda.js`)
- **Deportes:** en «Ficha» › Contexto y en el asistente de ficha se pueden marcar **varios deportes** (y añadir otros con «＋ Otro»). En el asistente también «No practica». Se guardan en `deportes` (y el primero en `deporte`, para lo que ya lo usaba).
- **Calendario:** bloque «Calendario» en la pestaña Resumen, con el mes, puntos de color por tipo (carrera, cita médica, viaje, otro) y la lista de próximos. Toca un día → «＋ Evento» (título, fecha, hora opcional y nota). Se guardan en `eventos` del cliente.
- **Avisos:** la semana antes del evento sale en Hoy, y en Diseñar y Registrar aparece un recuadro si hay un evento cerca de esa sesión (en Registrar, dentro de «Ten en cuenta»).
- Sustituye al antiguo campo de texto «Calendario o próxima competición» del asistente.

## Planificar el mes (`periodo.js`)
- **«Planificar mes»** (en la tarjeta «Próxima» y en «Plan mes a mes» de la ficha): se marcan los días habituales (L–V), **una plantilla para todo el mes** (progresa sobre ella) **o una por día**, y las fechas. Propone tantas sesiones como su servicio (p. ej. «1:1 · 8 sesiones» → 8), contando las que ya tiene ese mes, y evita los días con un viaje en el Calendario. Crea todas las sesiones de una vez (con «Deshacer»).
- Tres pasos numerados (días · plantilla · fechas). La plantilla se elige con dos tarjetas («La misma todo el mes» / «Una distinta cada día») y el punto de partida con otras dos: **«Seguir donde lo dejó»** (copia la última con esa plantilla, con sus cargas) o **«Plantilla limpia»**. Abajo, «Se crearán: …» con las fechas y si las cargas pasarán solas.
- **Progresión:** al registrar una sesión, las cargas logradas pasan a la siguiente sesión planificada con la misma plantilla. Si no hay ninguna, se crea la copia para el mismo día de la semana siguiente (como antes).
- Aviso en Hoy a partir del día 22 si un cliente que planifica por meses no tiene el mes siguiente.
- Datos del cliente: `diasEntreno`, `plantillaDia` = {L: plantilla, …}, `baseDia`; en la sesión, `planMes`.

## Plan mes a mes (`plan.js`)
- Bloque de la pestaña Resumen que sustituye a «Plan de …».
- **Meta a largo plazo** arriba y aparte: se pone al principio y solo cambia al conseguirla («✓ Conseguida» la pasa a «Conseguidas» con la fecha).
- **Tira de meses** (desde el alta, hasta 5 atrás, más el siguiente): cada mes con su punto (verde = tiene objetivo primario, ámbar = le falta) y sus sesiones hechas sobre las del servicio.
- **Cada mes**: objetivo primario y secundarios propios («Copiar los de …» trae los del mes anterior) y una **línea de sesiones** (hechas, la siguiente, planificadas, sin registrar y huecos hasta el servicio) que se abren con un toque. Botón «Planificar mes» y progresión de cargas.
- Aviso en Hoy si el mes en curso no tiene objetivo primario (solo en clientes que ya usan objetivos).
- **Tocar una sesión** del mes: Diseñar / Registrar, **cambiarla por otra plantilla** (avisa de que se pierde la creada y ofrece pasarla a otro día) o **moverla de día** (si ese día tiene sesión, se intercambian).
- **Resumen del entreno** (`#pmv-rv`): al pasar el ratón por un día (o con el teclado) sale su sesión con las mismas filas de Diseñar (`DMvisDis.resumen(s)`: sin bloques ni ejercicios apagados). En táctil sale en la hoja al tocarlo, también en las hechas. Funciona igual en el bloque Calendario.
- **Arrastrar**: mantener pulsada una sesión y soltarla sobre otra; las dos intercambian el día. Las hechas no se mueven. Todo con «Deshacer».
- **Objetivo principal del mes** en una tarjeta verde grande (✎ para editarlo); secundarios como etiquetas con ✓.
- **«Cómo siguen sus sesiones»** al final: «🔁 Progresar con sus cargas» (al registrar, las cargas pasan a la siguiente con la misma plantilla) o «✋ Las cargas las pongo yo».
- **«🆕 Empezar un entrenamiento nuevo»**: hoja con la plantilla, la fecha y «Qué va a pasar»; crea la sesión de la plantilla limpia, quita la copia automática si la hay y la abre en Diseñar.

## Resumen en Bento Grid (`resumen.js`)
- La pestaña Resumen es una sola cuadrícula. **Próxima sesión** va siempre la primera; el resto son bloques: A tener en cuenta, Plan mes a mes, Sesiones del mes, Marcas, Calendario, Tendencias articulares, Resumen semanal, Criterios, Resumen del caso y Sustitución.
- `colocar()` mide los bloques y los reparte sin huecos. Desde 1024 px, 6 columnas: Próxima sesión ocupa 4 y el primer bloque 2; el plan, las sesiones del mes y cualquiera de más de 560 px de alto ocupan 4 y a su lado se apilan los siguientes hasta su altura; el resto, en filas de 3, 2 o 1. De 720 a 1023 px, 2 columnas. En el móvil, una.
- **Plan y sesiones, separados:** `plan.js` pinta dos tarjetas, `.pmv-plan` (meta, meses y objetivos) y `.pmv-mes` (sesiones, «Planificar mes» y cómo siguen); el mes elegido vale para las dos. El plan lleva la malla negra y azul en claro y en oscuro: solo cambia los tokens (`--ink`, `--surface`…) dentro de su tarjeta. La malla es la variable `--dm-malla` (plan.js); la comparte «Su objetivo», en la pestaña Ficha. Desde 1024 px los bloques de las cuatro pestañas de la ficha tienen sombra suave (visual-ficha.js, `--vf-re1/2/3`); en tablet y móvil van planos. Excepciones pedidas por David (dic. 2026): no las lleves a otras pantallas.
- **Cara de los bloques plegados** (`caraDe`, `.rz-cara`): próximas sesiones y citas, días entrenados de los últimos 7, criterios que faltan, últimas marcas con sus botones (`DMmarcas.cara`).
- **Ordenar:** al arrastrar el asa ⠿ la cuadrícula no se mueve; se marca el bloque cuyo sitio se va a ocupar. Con el teclado, las flechas lo mueven un puesto. El orden es de cada entrenador: `config.resumenOrden[nombre].b` (lista). Los campos `c0`/`c1` de las dos columnas de antes se conservan y, si no hay `b`, se usan uno detrás de otro. «Volver al orden de serie» borra los dos.
- **Tendencias articulares** en un bloque propio (morado, con número de activas y leyenda de los puntos). Los bloques plegados enseñan lo importante en su cabecera: próximo evento, sesiones de la semana, criterios cumplidos con barra, versión del resumen del caso. El calendario es más compacto y pone «Próximos» arriba.

## Evolución (`evolucion.js`)
- **Cuadrícula:** «Marcas» va lo primero. Desde 1024 px ocupa tres de cuatro columnas y a su derecha van «Tests» y «Valoraciones» (3:1); debajo, las cuatro cifras y, en pequeño, dolor y esfuerzo, bienestar, zonas y tendencias. En tablet, marcas a todo el ancho y el resto a medias; en el móvil, una columna. Cada marca es una tarjeta con su número a 26 px (la excepción de esta pantalla).
- Cuatro cifras clave con su tendencia (últimas 4 sesiones frente a las 4 anteriores): entrenos, dolor (EVA), esfuerzo (RPE) y bienestar al llegar.
- Gráficas (140 px de alto): dolor y esfuerzo por sesión (EVA al empezar, al terminar y RPE; la leyenda las oculta) y bienestar al llegar en barras de colores. Escala, fechas y valor de cada punto. Rango 8 / 16 / todas.
- Zonas con dolor (sesiones y EVA primera → última), tendencias articulares, Fuerza (RM), Tests y Valoraciones en tarjetas. El bloque ya no se pliega.

## Alta de clientes (`alta.js`)
- **Nuevo cliente** por pasos: nombre, qué necesita (READ / AFS / PT canjeo explicados), fase y nacimiento opcional; «Qué pasa después»; «Crear y completar ficha» abre el asistente.
- **Cliente de sustitución** por pasos: a quién cubres y de quién es, cuándo (atajos de semana), nº de sesiones, perfil y fase, informe del titular.
- **Página Sustituciones:** «Me voy de vacaciones» (pasos 1-2-3 que se marcan solos + lo de siempre) o «Cubro a un compañero» (tus sustituciones actuales, las anteriores plegadas y el botón para crear una).
- «Bloques» sigue quitando bloques por cliente.

## Avisos en Hoy y botón flotante (`dashboard.js`)
- Los avisos de clientes, cumpleaños y logros, incidencias y el recordatorio del viernes salen en Hoy, en «Cuando tengas un momento» (una línea cada uno; «Ver» lo abre debajo). Antes estaban en la tarjeta «Hoy» del Dashboard.
- Botón flotante «Registrar» en Clientes (Lista y Fases), que se encoge al bajar.

## Registrar en sala (`sala.js`)
- **«Ten en cuenta»** (antes «Antes de empezar»): un solo aviso con zonas afectadas, Recuerda, calendario, «Para no olvidar», la nota de la última sesión, el objetivo y el 🎉 de logros. Enseña las dos cosas más importantes; «Ver todo» abre los recuadros de siempre con sus botones. «¿Cómo llega hoy?» va en la última línea.
- «Incidencia» y «Anular sesión» siguen a la vista, en una fila más baja. La barra DUO no se pliega.
- En móvil y tablet todo lo que se toca en Registrar mide al menos 44 px, y los botones que borran (quitar nota, borrar valor, quitar zona) quedan separados.

## Un solo estilo (`estilo.js`)
- **Letra:** cinco tamaños en toda la app (13 · 15 · 17 · 20 · 26 px) y nada por debajo de 13 px.
- **Colores de aviso:** rojo = actuar ya, ámbar = atención, verde = algo bueno; lo neutro en gris o azul. «Recuerda» y las zonas afectadas pasan a ámbar; «Cómo llega hoy» queda neutro.
- **Mismos nombres:** «Nuevo» también en Clientes; «Anular sesión» también en Diseñar (si no está hecha); «Hecho · ya en Notion» en incidencias.
- **Cabecera del móvil:** el tema claro/oscuro está en el menú de cuenta y «Guardado» solo aparece mientras guarda.
- **Clientes:** nombre en negro con su etiqueta READ/AFS. **Ficha:** «AFS ▾», «Bloques» y las ✕ con 44 px.
- Si algo se viera raro, quitar `estilo.js` de `index.html` lo deja como estaba.

## Medidas de diseño (toda la app)
Una medida nueva sale siempre de esta lista, y se escribe en el archivo de su pantalla, no en una hoja aparte que corrija a las demás.
- **Color de acción:** `#4341EC`. En modo oscuro, el texto y los bordes de acción van en `#A1A0F5` y los botones rellenos siguen en `#4341EC`. Se definen en `visual.js` (`--accent`, `--vis-acc-fill`).
- **Radios:** 8 px en elementos pequeños, 12 px en botones, campos y tarjetas, píldora (999 px) en etiquetas; 3 px solo en barras finas. Los círculos, 50 %.
- **Separaciones:** 4, 8, 12, 16, 24 y 32 px. Por encima de 32 px solo quedan los huecos que dejan sitio a las barras fijas.
- **Letra:** Roboto en 13, 15, 17, 20 y 26 px. Excepciones: el reloj de los bloques por tiempo, la pantalla de la sala, los dibujos y la felicitación de cumpleaños.
- **Bordes de 1 px y sin sombras, degradados ni desenfoques.** Se conservan los que tienen función: contornos de foco y selección, lo que se está arrastrando, los interruptores y deslizadores, las escalas de dolor de verde a rojo, el rayado de «no realizado» y de la leyenda, y el cumpleaños.
- `arrastre.js` ya usa estas medidas (dic. 2026). Conserva la sombra de lo que se está arrastrando.

## Jerarquía: una sola cosa manda en cada pantalla
El texto de 26 px se reserva para lo principal. Los títulos de apartado y los nombres van a 15 px en negrita, y el detalle a 15 o 13.
- **Hoy** (`visual-dash.js`): el nombre del siguiente cliente. La fecha y «Quedan 4» van en gris; «Cuando tengas un momento» y «Semana y mes», sin caja. Si no hay zonas afectadas ni notas, no se dice nada.
- **Registrar** (`visual.js`, `cierre.js`): el nombre del ejercicio y sus kilos. Sin número en círculo cuando el ejercicio va solo (en superserie sí sale); «Apagar» comparte fila con «+ Serie» y las notas (`norealizado.js`); «Siguiente» va sin fondo de color (`siguientes.js`).
- **Ficha** (`visual-ficha.js`): el nombre del cliente y, a 20 px, la próxima sesión, con el borde y el botón principal; entonces «Diseñar» de la cabecera es secundario. En el móvil la cabecera va sin caja y en menos filas: entrenador, meses y entrenos en una línea (`.vf-lin`).
- **Centro** (`centro.js`): «Actúa hoy», con su lista enmarcada.

## Espacio: más aire entre grupos que dentro
Entre bloques, 16 px en la Ficha, 24 en Diseñar y 32 en Centro; dentro de cada bloque, 8. Una tarjeta no lleva otra dentro: los apartados se separan con aire o con una línea fina.
- **Ficha** (`visual-ficha.js`): en Evolución las tarjetas van sueltas, sin la que las envolvía ni su título repetido, y «Zonas con dolor» es una lista (`evolucion.js`). En «Plan mes a mes», la meta, el objetivo y las sesiones del mes van sin caja. Una columna sin bloques a la vista no ocupa sitio.
- **Diseñar** (`index.html`, `visual-disenar.js`): la fecha y «Objetivo de hoy» comparten tarjeta, separados por una línea.
- **Centro** (`centro.js`): apartados más separados y filas de una línea más bajas.

## Estados: iguales en toda la app
Se definen una sola vez en `index.html` (bloque «Estados»). Ningún otro archivo escribe su propio foco, pulsado o desactivado, salvo para meter el contorno hacia dentro en filas pegadas a un borde.
- **Foco:** contorno de 2 px del color de acción. En los buscadores con caja, lo lleva la caja.
- **Pulsado:** baja el tono; nada se encoge.
- **Desactivado:** al 45 % y con cursor de «no permitido».
- **Ocupado:** `ocupa(boton, "Guardando…")` lo desactiva, dice qué está haciendo y devuelve la función que lo deja como estaba.
- **Error en un campo:** `falla("#campo", "Escribe su nombre")` pone el borde rojo, el motivo debajo con icono y el cursor dentro. Se quita al escribir.
- **Mensajes breves:** `toast()` añade solo un icono rojo a lo que ha fallado («No se ha podido…») y uno ámbar a lo que falta («Elige…», «Escribe…», «Pon…»). Un mensaje nuevo debe empezar así para llevarlo.
- **Color:** rojo, actuar ya; ámbar, atención; verde, hecho. Nunca solo: tendencia controlada = punto lleno, aparece = punto hueco; mes con objetivo = lleno con ✓, sin objetivo = hueco.
- Conserva lo suyo la pantalla de la sala; `arrastre.js`, solo su contorno de foco en las asas.

## Sesiones y Ficha por tarjetas (`ficha.js`, `visual-ficha.js`)
- Fuera de Resumen los bloques están **siempre desplegados** (`SIEMPRE`) y en posición fija: no se pliegan ni se arrastran; «Bloques» los sigue quitando.
- **Sesiones:** calendario (4 de 6 columnas) y Estímulos (2); debajo, Sesiones y Diario a medias. En tablet y en pantalla táctil el calendario va a todo el ancho. La lista enseña 8 (hasta 3 próximas y las últimas) y «Ver todas» (`ses-all`).
- **Ficha:** `fichaBento` mueve los campos originales (mismo `data-f`, mismo guardado) a tarjetas `.fi-c`: objetivo, estado (anillo y lo que falta), programa, persona, salud, limitaciones, deportes, niveles, banderas, quién lo entrena y notas. Los desplegables cortos son botones (`fi-set`); fase y perfil tienen Deshacer. Quitar la llamada a `fichaBento` devuelve los dos bloques de antes, sin tocar datos.
- Pruebas: `datos-privados/_tabs.js` (`__tabs()`, tras `_res.js`).

## Carga y pantallas vacías (Hoy, Clientes, Ficha, Comunidad)
Se definen una sola vez en `index.html` (bloque «Carga»).
- **Carga:** `esqueleto("Cargando clientes…", 5)` pinta una silueta quieta, sin brillo ni movimiento. Solo se ve si la espera pasa de 0,3 s, contados desde que se abre la app. A los 10 s cambia a «Los datos tardan en llegar» con «Volver a cargar». Centro usa la misma.
- **`cargando()`** dice si aún faltan clientes o sesiones. Mientras sea así, ninguna de estas pantallas puede decir que «no hay» algo.
- **Vacío:** `vacio("frase", "accion", "Botón", "valor")`: una frase y, como mucho, un botón que ya exista. Sin dibujos ni emojis. Si el botón ya está a la vista en la misma pantalla («Nuevo», «Nueva consulta»), no se repite.
- En Clientes la frase distingue entre búsqueda sin resultados, filtro («Ver todos»), etiquetas («Quitar filtro») y cartera sin nadie.
- Dentro de una tarjeta de la ficha basta la frase, sin otra caja. Evolución sin sesiones enseña una sola frase en lugar de cuatro gráficas en blanco.

## Avisos: tarjeta, ventana o mensaje breve
Un solo formato, definido en `index.html` (bloque «Avisos», clases `.avi`): icono de línea y título que dice qué pasa, datos, un botón y, como mucho, un enlace (`.avi-e`).
- **Tarjeta en Hoy** (siempre debajo de las sesiones): sustitución nueva (`cubrir.js`; si falta la hora dice «Hora por confirmar»), mensajes del equipo (`comunicados.js`) y mensajes de clientes compartidos (`compartidos.js`).
- **Ventana** (`.avi-v`; desde abajo en el móvil, centrada en iPad y ordenador): solo los mensajes del equipo, todos juntos con su número, y las notas del cliente al abrirlo (`notas.js`). No conviertas en ventana lo que es tarjeta.
- **Destacado** (`.avi-k`): solo la sustitución asignada y los mensajes del equipo, en tarjeta y en ventana. Fondo índigo suave, borde índigo de 1 px, icono en un cuadro relleno y título a 20 px. No se lo pongas a otros avisos: si todos destacan, no destaca ninguno.
- **Mensaje breve:** `toastUndo()` con ✓ y «Deshacer», 5 segundos. `toast("✓ …")` pone el icono de hecho.
- **Mientras se registra** (`registrando()`) no salta ningún mensaje del equipo: sale al terminar o salir. Las notas del cliente salen al abrir una sesión sin empezar; si ya hay ejercicios hechos, esperan.
- **Cerrar no es aceptar:** «Leer luego», tocar fuera o deslizar la ventana la cierran, y el aviso sigue en Hoy.
- **Animación:** la ventana sube 16 px en 200 ms y su contenido entra en tres grupos (acaba en 320 ms); la tarjeta aparece en 200 ms; cierre en 150 ms (`aviFuera()`). Solo la primera vez que se ve cada aviso en ese dispositivo (`aviNuevo(clave)`, guardado en `dm-avi`). Con «reducir movimiento», nada.
- La felicitación de cumpleaños conserva su propio estilo.

## Al marcar una serie o un ejercicio
Se define en `index.html` (bloque «Al marcar»): cambio de color y ✓ en 160 ms. La clase `recien` va solo en lo que se acaba de marcar, para que no se repita al repintar.
- **Serie:** al apuntar sus kilos, «S1» pasa a verde con ✓ (`.cr-ok`, en `cierre.js`). Los kilos propuestos no llevan ✓ hasta que se escriben. Al apuntar la primera se copian a las demás y todas quedan con ✓; la que no se haga se deja vacía.
- **Ejercicio:** la tarjeta y su botón pasan a verde y a los 0,2 s entra el siguiente (antes 0,76 s). Ya no se desliza ni se tacha. Un segundo toque en «Hecho» antes de 0,4 s no cuenta; el resto de botones responde siempre.
- **Finalizar sesión:** el número elegido en las escalas lleva ✓ en la esquina.
- **«Reducir movimiento»:** mismo color y ✓, sin animación ni espera.

## Nueva línea visual y Registrar (`visual.js`)
- **Base común (toda la app):** fondo blanco o gris muy claro, texto casi negro, índigo como único color de acción, ámbar solo para avisos y verde solo para lo hecho. Letra Roboto en todo (la de la marca para web), con las cifras del mismo ancho para que las columnas queden alineadas; se carga y se define en un solo sitio, al principio de `index.html`. Los títulos en Nebulica quedan pendientes de confirmar su licencia web. Botón principal relleno en índigo y secundarios con borde fino (44 px al tocar). Sin degradados ni sombras fuertes. Modo oscuro con los mismos criterios.
- **Registrar, de arriba abajo:** cabecera (cliente, plantilla, fecha y «X de Y ejercicios» con barra fina) → «Ahora» (el ejercicio en curso en grande, series en tarjetas con los kg: verde = hecha, borde discontinuo = la siguiente; «La última vez») → franja de descanso (usa el temporizador de siempre: «Iniciar», cuenta atrás, «luego: …», «Saltar») → lista corta del resto (✓ hechos, círculo pendientes; tocar uno lo pasa a «Ahora») → barra fija «Nota» / «Finalizar sesión».
- «Improvisar sesión» pasa a la fila de «RPE ⇄» y «+ Test». Los hechos se ven en la lista con ✓.
- Solo cambia el aspecto y la colocación: los datos y la base de datos se guardan igual.
- Para volver atrás, quitar `visual.js` de `index.html`.
- **Repaso final (Fase 6), también en `visual.js`:**
  - Colores con más contraste en claro (gris de texto, verde, ámbar, rojo y los colores de fase cuando van sobre blanco) y en oscuro (texto oscuro sobre rellenos claros). Lo hace una pasada al cargar (`DMvis.tinta`, hoja `#vis-f6-tinta`) más reglas fijas (hoja `#vis-f6`).
  - Toques de 44 px en móvil y tablet para todo lo que se pulsa (botones, casillas, asas de arrastre, selectores). Las zonas de toque invisibles (asas pequeñas, ✕) se agrandan sin cambiar el dibujo.
  - Un solo botón principal por pantalla: los de las tarjetas (y «Mostrar» de «Cómo llega hoy») pasan a secundarios. Avisos del DUO en ámbar.
  - Escala del cierre (RPE, EVA): en el móvil, dos filas de botones grandes (0–5 / 6–10, mínimo 44 × 48 px).
  - Unificado aquí lo que antes estaba repetido en `sala.js`, `estilo.js`, `visual-disenar.js` y `visual-dash.js` (44 px de botones, interruptores, enlaces, iconos y zonas de toque de la ficha). Se comprobó midiendo todas las pantallas antes y después: mismo tamaño.
  - Para volver atrás solo el repaso, quitar el bloque «Fase 6» de `visual.js` (las reglas unificadas habría que devolverlas a esos archivos).

## Diseñar con la nueva línea visual (`visual-disenar.js`)
- **Arriba, dos mitades:** a la izquierda, objetivo de hoy, objetivo del mes y «Notas a tener en cuenta»; a la derecha, las reglas de la plantilla. En el móvil va todo seguido y las reglas salen plegadas. Si la plantilla no tiene reglas, las notas pasan a la derecha. Si las reglas son pocas (caben junto al objetivo), van a su lado y las notas ocupan todo el ancho; se mide solo (`mide()`).
- **Editar y ver a la vez:** en «Bloque a bloque», en ordenador y tablet apaisada, a la derecha queda «Así queda»: la sesión entera, con el bloque que se edita marcado y al día mientras se escribe. Tocar un bloque lleva a él. No sale en «Ver todo» ni en «Resumen» (ya se ve entera) ni cuando no cabe (pantalla de menos de 1024 px o menos de 880 px libres).
- **Ejercicio abierto en Diseñar:** `ficha()` (visual-disenar.js) coloca las casillas de siempre (mismos `data-f`) por orden de uso: nombre a 20 px con lupa, borde y fondo índigo (`.vd-fh > .vd-ej`), Series, Reps y Kilos con − y +, RPE y Descanso (`.vd-cs`, `.vd-ca`), opciones de un toque siempre a la vista (`.vd-op`: empieza en Reps y cambia con la casilla; hasta 6, por uso del equipo, `usados()`; se completan con `BASE`), «Últimas veces» (tocar una pone esos kilos, `vd-pon`), y al final categoría, patrón y acciones. − y + (`vd-mm`) solo actúan si hay un único número: con «8-10» o «BW» se desactivan. Intro pasa a la casilla siguiente. Igual en todos los anchos y en «Ver todo»; también en el metabólico (método en `wodH()`, `.vd-wod`, `vd-met`; en Registrar sigue la pizarra) y en las plantillas (`pla()`, `edita()`: solo los bloques, sin cabecera ni pie de sesión). Una casilla nueva va en `ficha()`. Pruebas: `datos-privados/_serrep.js` (`__serrep("h1")`).
- **Repintar sin comerse el toque (`trasToque(fn)`, index.html):** al salir de una casilla la app se repintaba entre apretar y soltar el botón, y el toque se perdía. Todo repintado que no salga de un toque (datos nuevos, salir de un campo) pasa por `scheduleRender` o `trasToque`, que esperan a que se suelte. Un `.click()` de prueba no lo detecta: usa ratón de verdad (`datos-privados/_raton.py` con `_raton-tabata.json`).
- **Tabata en cualquier bloque (`tabata.js`, tras cambiar.js, prefijo `tb-`):** es un ejercicio más, con `tab` = {w, d, ej: [nombres]}; `ejercicio` (nombres unidos con « + »), `series` (rondas) y `reps` («20″/10″») se escriben solos, así que va en plantillas, DUO, resumen, copia y WhatsApp sin tocar nada. Los ejercicios se alternan por rondas. «+ Tabata» en cada bloque menos el metabólico (allí es un método) y «Pasar a Tabata» en un ejercicio (con Deshacer). En Registrar, `tb-go` abre el cronómetro `#tbt` (10 s de preparación, pitidos, pantalla encendida, pausa; va por la hora real, no por contador). La biblioteca y las listas de nombres leen `tab.ej`, nunca el nombre unido. Quitarlo de index.html deja las Tabatas como ejercicios de 8 × 20″/10″. Pruebas: `datos-privados/_tab.js` (`__tab("h1","")`) y `_tab2.js` (`__tab2()`).
- **«Notas a tener en cuenta»:** la nota para la próxima sesión en grande, los apuntes que se tomaron en sala (de cada ejercicio, bloque o nota rápida) y «Ver más apuntes» con los de las dos sesiones anteriores. Debajo, las notas «Al diseñar» y «Ojo» (zonas, tendencias, calendario, pendientes).
- **Las reglas de la plantilla solo salen en Diseñar**, no en Registrar. Se siguen guardando en cada sesión.
- **«Vista previa»:** la sesión entera con el mismo formato que el resumen al pasar el ratón por una sesión del mes (`DMplan.previa`). «Copiar texto» sigue igual.
- **Primero los ejercicios (30 dic. 2026):** en el móvil la franja de arriba hace de cabecera (tocar el nombre abre la ficha) y «Objetivo de hoy» es una línea que se abre al tocarla. El cambio a Registrar sale una sola vez, en la franja.
- **Opciones del bloque en «⋯»:** a la vista, encendido, nombre, minutos y ejercicios. En «⋯»: tipo, medir EVA o fatiga, nota al terminar, criterio, descanso, orden y borrar. Con el bloque cerrado, una línea gris dice lo que está puesto; tocarla también lo abre.
- **Registrar, un solo botón destacado:** «Finalizar sesión» va con borde y se rellena cuando ya está todo hecho.
- Se carga justo después de `visual.js` y usa su misma base (colores, letra, botones).
- **De arriba abajo:** la franja con el cliente → las dos mitades → bloques con punto de color por tipo, minutos y descanso en gris → **una línea por ejercicio** (etiqueta A1/B2, nombre, indicación y la pauta en etiquetas: series×reps, carga en índigo, RPE/RIR, descanso y «últ.» = última carga registrada) → «+ Añadir ejercicio» como enlace → barra fija «Listo para sala» con Plantilla, WhatsApp para entrenador y Anular en pequeño.
- Tocar una línea abre su edición de siempre en el mismo sitio, con «Hecho» para cerrarla. Los ejercicios nuevos o vacíos salen ya abiertos.
- Superseries: línea índigo fina a la izquierda (el botón de cadena entre ejercicios sigue uniendo y separando).
- Se mantiene «Bloque a bloque» / «Ver todo», el arrastre, los selectores, el bloque metabólico (sin cambios), DUO, plantillas, duplicar y copiar texto (recuadro del final).
- Solo cambia el aspecto y la colocación: los datos y la base de datos se guardan igual.
- Para volver atrás, quitar `visual-disenar.js` de `index.html`.

## Ficha del cliente con la nueva línea visual (`visual-ficha.js`)

- **Cabecera en dos mitades (28 dic. 2026):** el nombre va en una franja sin caja y, debajo, desde 1024 px, dos mitades (`.vf-med`): a la izquierda condición, etiquetas y notas (`.cx`); a la derecha (`.vf-der`) incidencias, «Para no olvidar» (a 20 px) y los logros en una fila que se abre con «Ver logros». Sin avisos, la tarjeta ocupa todo el ancho. Con más de 4 notas o recordatorios se ven 3 y «Ver N más». Objetivo: llegar antes a las pestañas.
- Se carga justo después de `visual-disenar.js` y usa la misma base de `visual.js`.
- **Cabecera:** iniciales en círculo, nombre, etiquetas (READ/AFS, fase, entrenador, condiciones y «Compartido con…») y una fila de cifras en grande: meses con nosotros, entrenos (o «en la app» si no tiene todas sus sesiones) y el objetivo principal del mes en verde. «Desde plantilla» es el botón principal; en el móvil los botones van debajo.
- **Pestañas** sin cajas, la activa subrayada en índigo.
- **Resumen:** la misma cuadrícula ordenable por entrenador, con menos bordes y sombras; «A tener en cuenta» en ámbar suave sin cajas dentro; objetivo del mes con icono verde, sin caja; «Tendencias articulares» como tarjeta normal.
- **Sesiones** como lista; **Evolución** con RPE e índigo como color principal y gris para lo secundario (los avisos de bienestar bajo siguen en rojo/ámbar), números alineados a la derecha; **Ficha** por tarjetas (ver abajo).
- **Avisos:** logros en verde, «Para no olvidar» en ámbar e incidencias en rojo, sin bordes ni cajas repetidas.
- Solo cambia el aspecto y la colocación: los datos y la base de datos se guardan igual.
- Para volver atrás, quitar `visual-ficha.js` de `index.html`.

## Fases y Hoy con la nueva línea visual (`visual-dash.js`)
- Se carga justo después de `visual-ficha.js` y usa la misma base de `visual.js`.
- **Fases:** desde la fase 5 de UX es una vista de Clientes; los avisos pasaron a Hoy.
- **Filtros** (Todos, READ, AFS, Canjeos) y saltos a cada fase como etiquetas finas; columnas de fase con punto de color, título y número de clientes.
- **Tarjetas de cliente:** punto de estado, nombre, READ/AFS y un solo dato (por orden: aviso «revisar», sustitución, canjeo, cumpleaños o última sesión). Las condiciones y el anillo de «ficha completa» no se ven aquí (siguen en la ficha). Los compartidos llevan un icono de personas con el nombre al pasar el ratón.
- **Hoy:** ver «Hoy: la siguiente sesión primero», más abajo. Sin sesiones: mensaje tranquilo y botón «Ir a mis clientes».
- Botón flotante «Registrar» (en Clientes, Lista y Fases; en Hoy no sale) con el nuevo estilo; se sigue encogiendo al bajar.
- Solo cambia el aspecto y la colocación: los datos y la base de datos se guardan igual.
- Para volver atrás, quitar `visual-dash.js` de `index.html`.

## El resto de pantallas con la nueva línea visual (`visual-resto.js`)
- Se carga justo después de `visual-dash.js` y usa la misma base de `visual.js`.
- **Comunidad:** hilos en una lista con líneas finas (tipo, título, autor, respuestas, «Resuelto» en verde); el hilo abierto como conversación tranquila; en «App: mejoras y errores» los estados son etiquetas finas con punto de color.
- **Guía:** sin degradados, iconos suaves y tarjetas y pasos con borde fino (también «Trabajar en DUO»).
- **Clientes:** lista limpia con nombre en negro, READ/AFS y un dato (fase y última sesión); las condiciones siguen en la ficha.
- **Histórico, Sustituciones, Plantillas (lista y editor) y Equipo:** listas y tarjetas con borde fino, sin sombras; cifras en la tipografía de números. El editor de plantillas mantiene su forma por columnas.
- **Común:** pestañas, menú de cuenta, buscador (Ctrl+K), avisos emergentes, ventanas y hojas desde abajo (mismo título, misma fila de botones abajo, asa en el móvil), pantalla de entrada con el logo y «Cargando…».
- **Textos de botones unificados** (solo lo que se lee): Listo/OK → Hecho; Eliminar → Borrar; + Cliente / + Plantilla / + Sustitución → Nuevo cliente / Nueva plantilla / Nueva sustitución; «＋» → «+».
- Solo cambia el aspecto y la colocación: los datos y la base de datos se guardan igual.
- Para volver atrás, quitar `visual-resto.js` de `index.html`.

## Entrenamientos DUO (`duo.js`)
- Un DUO son dos sesiones enlazadas (A y B), una en la ficha de cada cliente. A lleva lo común (ejercicios, series, reps) y B lo copia solo.
- **Crear:** en Diseñar, «👥 Convertir en DUO» y elegir con quién. Arreglado: a veces la sesión de A se quedaba sin enlazar.
- **Diseñar:** bajo cada ejercicio, una fila con los dos clientes (A índigo, B teja `#B9561A`, más oscuro que el naranja de antes para que se lea bien). Al tocar uno se abre su hoja: «Última vez», carga, variante y nota solo para esa persona (campos `carga`, `varYo`, `cueYo`; no se copian al otro). Si algo cambia entre los dos sale «Distinto para cada uno».
- **Registrar:** selector fijo con los dos y su avance («5/17 hechos» o «✓ Cerrada»); un toque cambia de cliente sin perder el bloque. La variante y la nota de cada uno salen en su ejercicio.
- **Cierre:** cada uno el suyo (RPE, EVA, zonas, notas). Al cerrar uno, la app ofrece «Cerrar la de…» o «Revisar antes sus cargas» y avisa si tiene ejercicios con carga prevista marcados sin apuntar kg. Ya no se toca la sesión del compañero si está cerrada o no vino.
- **Cargas:** al cerrar una sesión DUO, sus cargas pasan a la siguiente sesión de ese cliente con la misma plantilla (antes no pasaban).
- **Hoy:** salen los dos con «DUO con…», aunque el compañero sea cliente de otro entrenador. **WhatsApp:** botón «👥 Con…» para mandar las dos sesiones juntas.
- Las sesiones DUO que ya existían se abren igual; no hace falta convertir nada.
- Para volver atrás, quitar `duo.js` de `index.html` (y el cambio de una línea en `periodo.js`).

## Clientes compartidos (`compartir.js`)
- Ficha › Contexto: **Entrenador titular** y **Compartido con** (uno o varios compañeros; campo `compartidoCon`).
- El cliente sale en Clientes y Hoy de todos ellos, con la etiqueta «👥 Compartido con…».
- En **Diseñar**, recuadro «Compartido con X · lo último»: la última sesión hecha por el otro entrenador (ejercicios, cargas, notas y «Para la próxima») y acceso a las anteriores. Se puede plegar.

## Textos de WhatsApp (`whatsapp.js`)
- **Al finalizar una sesión ya no se abre solo el WhatsApp.** En «Finalizar sesión» hay una casilla (desmarcada) «Preparar WhatsApp para otro entrenador». Si no se marca y quedan sesiones hoy, sale «Sesión registrada ✓» con la siguiente. En una sesión hecha, «📲 WhatsApp para entrenador» lo abre cuando se quiera.
- **Ese WhatsApp es para otro entrenador, no para el cliente:** cómo fue (RPE, estado, EVA final), ojo con (zonas), «Para la próxima», y cada bloque con cada ejercicio: pauta, lo **hecho** de verdad (kg por serie), alternativas usadas, notas y lo que no se hizo; al final, notas del entrenador y cómo lo vivió el cliente. Los textos editados antes (pensados para el cliente) ya no se usan.
- Sesión para otro entrenador: datos clave arriba, separadores entre bloques y la pauta de cada ejercicio en la línea de debajo.
- Ficha de sustitución: cada apartado en su párrafo (misma numeración que Notion).
- Mensaje de hito: en líneas cortas con los logros en lista.

## Borrar clientes
- Solo los **admins** ven «Borrar cliente». Los entrenadores dan de baja desmarcando «Cliente activo» (pasa a «Clientes antiguos»).


## Sesión: dónde estás, deslizar, cambiar fecha y Registrar sencillo (`sesion.js`)
- **Inicio:** la app se abre en **Hoy** (primera pestaña); el antiguo Dashboard es **Clientes › Fases**. El logo lleva a Hoy.
- **Modo al abrir:** desde cualquier lista, Diseñar en el ordenador y Registrar en móvil o iPad (pantalla táctil). Los botones que ya dicen «Registrar» o «Diseñar» se respetan; una sesión sin ejercicios se abre siempre en Diseñar.
- **Franja fija y marco:** arriba, siempre visible, el modo (DISEÑAR índigo · REGISTRAR verde azulado), el cliente, la fecha o el avance y un botón para cambiar de modo; el borde de toda la pantalla toma el color del modo.
- **Deslizar (móvil/tablet):** a la izquierda → Registrar; a la derecha → Diseñar. No salta si deslizas dentro de un campo, una fila con scroll horizontal, un asa de arrastre o desde el borde de la pantalla.
- **Cambiar fecha:** hoja propia con calendario de 3 semanas (L–V), días con sesión marcados, «Otro día» para cualquier fecha y motivo opcional (se guarda en `movida`). En un DUO se mueve también la del compañero. Con «Deshacer». Está en el pie de Diseñar («Fecha») y en «⋯» de Registrar. «Anular sesión» queda para eliminar (con enlace a Cambiar fecha).
- **Registrar:** «Cómo llega hoy» en una línea (se abre por sesión), botón grande «Ejercicio hecho», el resto de la sesión plegado, y Incidencia, Cambiar fecha, Improvisar, + Test, escala y Anular en el botón «⋯» del pie.
- `DMses.mueve(id, fecha)`: cambia de día una sesión y su pareja DUO. La usan «Cambiar fecha» y el arrastre de «Esta semana» (`calendario.js`, `coloca`): ratón, mantener pulsado con el dedo o Alt + flechas; el orden es el campo `orden` de siempre; no deja pasar a días anteriores. Pruebas: `datos-privados/_uni.js` (`__sem()`, `__sem("touch")`).
- Para volver atrás: quitar `sesion.js` de `index.html` (el pie de Diseñar y la hoja de Anular vuelven solos a como estaban).

## Etiquetas de clientes (`etiquetas.js`)
- Etiquetas del equipo en la configuración (`etiquetas` = id, nombre, color); cada cliente guarda las suyas en `etiquetas`.
- Ficha: fila de etiquetas bajo la cabecera con «+ Etiqueta» (marcar, buscar o crear). Gestor: crear, renombrar, color y borrar.
- Clientes: filtro por etiquetas (salen los que tienen todas las marcadas) y etiquetas en cada fila; el buscador de texto también las encuentra.
- Parkinson → PK: la primera vez que un admin abre la app con todo cargado, «Parkinson (multidominio)» pasa a «PK» en plantillas, sesiones y condiciones, y esos clientes reciben la etiqueta PK (`migPK` en la configuración). Las notas y los textos clínicos no se tocan.
- Para volver atrás: quitar `etiquetas.js` de `index.html` (los datos se quedan).

## Calculadora de RM y marcas (`marcas.js`)
- Se carga justo antes de `arrastre.js`. Es la calculadora «K-Power · 1RM y cargas por velocidad» con sus mismas fórmulas, umbrales, avisos y referencias: cuatro pestañas (entre paréntesis, el `modo` del código): **Kilos y repes** (b, la que se abre), **Velocidad** (a, perfil K-Power), **Desde otro ejercicio** (c) e **Izquierda y derecha** (d). Se abre vacía, sin datos de ejemplo; − y + (`mc-mm`), RIR por botones (`mc-rir`), últimos ejercicios de la persona (`recientes`), comparación con su última marca (`#mc-cmp`) y deslizador «Kilos para entrenar» (`expl`, `carga()`, `st.pSel`), que es lo que pone «Poner N kg» (`mc-usar`). MVT, redondeo, tabla y explicación van plegados (`pleg()`); los avisos, siempre a la vista. Pruebas: `datos-privados/_calc.js` (`__calc("")`, tras `_mk.js`). Casilla «Paciente clínico» siempre sin marcar al abrir.
- Se abre desde Registrar (cada ejercicio, con las cargas y velocidades de la sesión ya puestas), Diseñar («Calcular carga»), la ficha (bloque «Marcas» en Evolución y en Resumen) y el menú de la cuenta.
- El bloque «Marcas» (Resumen y Evolución) empieza con el botón grande «Calcular 1RM» y «+ Marca»; la fila «Medir otra vez» abre la calculadora con un ejercicio reciente ya puesto (modo RIR si se midió con RIR). En Resumen hay además un botón «1RM» en la cabecera, visible aunque el bloque esté plegado. Cada marca lleva una mini gráfica (últimas 8 del mismo método y lado). En el móvil, la calculadora pone primero los datos y una barra fija abajo con el 1RM y «Guardar» (se oculta cuando el resultado grande está a la vista).
- **Calculadora de % de RM** (`prm-`, `S.prm`, no se guarda): una marca (la última o la mejor) o un 1RM a mano, porcentaje, redondeo y tabla del 50 al 100 %; también de kilos a %. Reps al fallo con Epley, como estimación. En Diseñar pone los kilos en la carga (con Deshacer).
- **«+ Marca»** (`.mk-neu`) es el único botón con relieve y degradado de la app (lo pidió David, dic. 2026): negro y azul en claro, blanco y azul en oscuro. No lo uses en otros.
- «Usar en la sesión» pone la carga en la serie (Registrar) o en la pauta (Diseñar). «Guardar como marca» la apunta. «Entrada rápida» para un RM real o por RIR sin calcular.
- **Registros uno a uno:** al pulsar una marca (`mk-det`) se abre su gráfica y «Registros por fecha» (agrupados por día, con la hora); cada registro se despliega con todos sus datos y su perfil K-Power. Los puntos de la gráfica abren su registro. «Todos los registros» (`mk-todos`) junta los de todos los ejercicios, con filtro. Campo nuevo `hora` (editable); en las marcas anteriores se usa la hora de guardado si se guardaron el mismo día del test, y si no, «Sin hora».
- **Dónde se guarda:** en la colección `metrics` de siempre (`testId: "RM"`), así los RM antiguos siguen igual y no cambia la base de datos. Campos nuevos: `metodo` (kp-perfil, kp-2p, rir, real, transf), `pts`, `mvt`, `mcr`, `inc`, `r2`, `conf`, `lado` (bi/izq/der), `clinico`, `por`, `registrado`, `editado`, `editadoPor`, `recordar` (semanas), `recordarHecho`, `perfil`, `grupo`, `asim`, `base`, `e1rmMax`. En las calculadas, `kg` = 1RM y `reps` = 1.
- **Ejercicios propios:** `config.marcasEjercicios` (nombre, patrón, MVT propia si se conoce, quién lo creó, archivado). Todos editan; archiva quien lo creó o un admin. Las marcas nunca se borran; si se corrige la MVT, las marcas antiguas guardan la que usaron (con aviso).
- **Fechas:** hoy o la de la sesión, nunca futura; aviso si es anterior al alta. Recordatorio para volver a medir a las 4, 6 u 8 semanas (aviso en Hoy).
- 🏆 récord y 📈 mejora frente a marcas comparables; editar y borrar con Deshacer. Detalle por ejercicio con gráfica del perfil, tabla de cargas, historial (izquierda y derecha por separado) y asimetría; «Copiar resumen».
- Las marcas del día salen en el WhatsApp para entrenador y las clave en la ficha de sustitución; las de todo el equipo, en Histórico. El aviso de hitos las incluye como logro.
- Para volver atrás, quitar `marcas.js` de `index.html` (y la línea de `DMmarcas` en `hitos.js`). Las marcas guardadas siguen en `metrics`.

## Orden de los archivos al final de `index.html`
`config.js` → `supabase-shim.js` → `book.js` → `ui.js` → `guia.js` → `ficha.js` → `movil.js` → `comunidad.js` → `pulido.js` → `mejoras.js` → `incidencias.js` → `anular.js` → `hitos.js` → `whatsapp.js` → `agenda.js` → `periodo.js` → `plan.js` → `compartir.js` → `dashboard.js` → `sala.js` → `estilo.js` → `visual.js` → `visual-disenar.js` → `visual-ficha.js` → `visual-dash.js` → `visual-resto.js` → `duo.js` → `alta.js` → `resumen.js` → `evolucion.js` → `marcas.js` → `sesion.js` → `etiquetas.js` → `arrastre.js`.
- Cada archivo envuelve funciones de los anteriores, así que el orden importa: primero los datos y la lógica, después el aspecto (`estilo.js` y las fases `visual*.js`), luego lo que se apoya en todo lo anterior (DUO, alta, resumen, evolución, marcas, sesión, etiquetas) y al final `arrastre.js`, que intercepta los arrastres antiguos.
- No cambies el orden ni toques `arrastre.js` sin revisarlo antes.


## Diseñar en un toque y condición/etiquetas en la tarjeta (`nueva.js`, `etiquetas.js`)
- El botón «+ Desde plantilla» pasa a llamarse **Diseñar**. Abre una hoja sencilla: eliges el día (Hoy, Mañana, los siguientes días laborables u Otro día) y pulsas «Diseñar». Por defecto **sigue donde lo dejó** (copia el diseño de su última sesión, sin lo registrado). «Otra forma de empezar» permite otra sesión suya, una plantilla limpia o copiar de otro cliente (sin sus kg).
- **Dos sesiones el mismo día** (`mismoDia`, prefijo `dd-`, `S.dd`): antes de crear la nueva pregunta si sustituir la que había, pasarla a otro día (queda en `movida`), poner la nueva otro día o dejar las dos. Una hecha, empezada o DUO no se sustituye ni se mueve. Primero se crea la nueva y luego se toca la otra; Deshacer devuelve todo. Pasan por ahí Diseñar, Duplicar, Copiar a otro cliente y Empezar un entrenamiento nuevo; una forma nueva de crear sesiones debe usar `mismoDia`.
- En la tarjeta principal del cliente aparecen dos filas: **Condición** (su salud: lesión, patología, dolor; se cambia en la pestaña Ficha) y **Etiquetas** (para agrupar y encontrar clientes). El botón «?» explica cuándo usar cada una.

## Biblioteca de ejercicios (`ejercicios.js`)
Pestaña «Ejercicios» en ordenador (ratón y 1024 px o más); en tableta y móvil, menú de cuenta › Trabajo › «Ejercicios» (vista `ejercicios`, estado `S.ejh`, también desde la lupa).
- Reúne los ejercicios de sesiones, plantillas y catálogo (sin `ejOcultos` ni los nombres de método, como AMRAP). No modifica sesiones ni plantillas.
- Siete apartados (`DIM`): posición inicial, tipo, material, patrón, región, músculo y lesión. Dentro de uno, los filtros suman; entre apartados se cruzan.
- `propuesta(e)` clasifica cada ejercicio por su nombre, su bloque y su patrón. Lo que va entre paréntesis en el nombre manda para la posición (`RPOS`); `ABR` son las abreviaturas del equipo.
- Lo corregido a mano va a la colección `ejercicios` (`f` = solo los apartados tocados, más `nota` y `video`). No necesita tablas ni permisos nuevos y entra en las copias.
- «Por lesión» (`S.ejh.m` = les): lesiones y patologías por zona (`ZONA_COND` + Parkinson + las añadidas) con el criterio de `COND_GUIA`. La lista de cada una la decide el equipo (`f.les`), nunca la app; `usados(n)` solo propone lo ya hecho con clientes que la tienen.
- Opciones añadidas por el equipo: `config.ejOpciones` = {tipo: [nombres], mat: [nombres]…, les: [{n, z}]}.
- De Smart Groups toma los nombres de `DMsgMotor.LIBRARY` y de `sgejercicios` (solo lee); los ven todos los entrenadores.
- Corregir un nombre (`renameEj`) arrastra su ficha. Quitar un ejercicio usa `ej-del`, con Deshacer.
- «Repetidos» (`S.ejh.m` = dup): `grupos()` propone los que parecen el mismo (mismas palabras tras `SIN`, los mismos sin espacios, o una errata en una palabra; `CONTR` evita juntar contrarios). «Son distintos» → `config.ejNoDup`. Unificar lo hace cualquiera del equipo: `cambia(viejos, nuevo)` cambia el nombre en sesiones (también alternativos), plantillas, marcas y ejercicios propios de la calculadora; la ficha vieja queda con `unido` = nombre nuevo, y con eso la lista lee las dos como una. «Separar» en la ficha quita ese enlace (lo ya registrado no vuelve). `renameEj` usa lo mismo.
- Borrar ejercicios: solo admins (`ej-del`). En la base de datos, `supabase-schema.sql`, sección 9.
- Pruebas: `datos-privados/_uni.js` (`__uni()` en los dos roles).
- Quitar `ejercicios.js` de index.html quita la pantalla; las fichas guardadas se conservan.

## Buscador de toda la app (`buscar.js`)
- La lupa (o Ctrl+K) abre «Toda la app» y «Solo clientes» (el buscador de antes). Recuerda el último en el dispositivo (`dm-buscar`).
- Busca en clientes, pantallas y acciones (`SITIOS`), notas pendientes, plantillas, ejercicios (con las sesiones y plantillas donde salen), Comunidad y Guía. Solo lee.
- Lo de administrador (Centro, Personas y copias y su tema de la Guía) no sale a un entrenador. Una pantalla nueva se añade a `SITIOS`.
- Quitar `buscar.js` de index.html deja la lupa como estaba.

## Buscar cliente y sesiones modelo (`nueva.js`)
- En «Diseñar» › «Otra forma de empezar» › «Copiar de otro cliente» hay un buscador: escribes el nombre, eliges al cliente y salen sus últimas sesiones para elegir cuál copiar.
- **Sesión modelo**: cualquier sesión se puede marcar para una condición, lesión o estado de ánimo (botón «Reutilizar» en Diseñar, o «⋯» en Registrar). Las sesiones modelo salen en «Diseñar» › «Otra forma de empezar», primero las que encajan con las condiciones del cliente.

## Notas rápidas del cliente (`notas.js`)
- En la tarjeta del cliente, fila «Notas» con «+ Nota». Dos tipos:
  - **En su ficha**: fija (siempre) o hasta una fecha (1 semana, 2 semanas, 1 mes o el día que elijas). Pasada la fecha deja de verse.
  - **Al diseñar**: sale arriba en Diseñar en sus sesiones sin hacer hasta que la borras.
- Tocar una nota permite cambiar el texto, el tipo o borrarla (con Deshacer). Se guardan en el cliente (`notasRapidas`); no hace falta cambiar la base de datos.

## Notas para varios y comunicados (`comunicados.js`)
- «+ Para varios clientes» (en la fila Notas de la ficha) o menú de cuenta › «Notas y comunicados» › «Nueva…».
- **A clientes**: todos tus clientes o algunos (admins: también todos los clientes del equipo o los de los entrenadores que elijan). Sale en la ficha de cada uno (y en Diseñar si se elige) hasta que se pulsa «Hecho» en ese cliente.
- **A entrenadores**: los entrenadores escriben siempre a todo el equipo (administración incluida; no hay mensajes privados). Los admins pueden elegir todo el equipo o algunos. Les salta al abrir la app en una sola ventana (ver «Avisos») y queda en Hoy hasta «Marcar como leído». Si lo envía un admin sale como «Comunicado DE MOVEMENT» y elige: «Una sola vez» (hasta «Marcar como leído») o «Hasta una fecha» (desaparece ese día; campo `dura`).
- En «Notas y comunicados» se ve cuántos clientes faltan o quién no lo ha leído, y se puede retirar (con Deshacer).
- Datos: colecciones nuevas `comunicados` y `comleido` (tabla `docs` de siempre, no hace falta tocar la base de datos) y `comHechos` en cada cliente.

## Mensajes programados (`programados.js`)
- Solo admins: Hoy › Centro › «Mensajes programados», «Notas y comunicados» o la lupa. Un día concreto, cada semana (días a elegir, cada 1–4 semanas), un día del mes o X días antes de fin de mes (cada 1, 2, 3, 6 o 12 meses).
- «Si cae en fin de semana, el viernes antes» (marcado de serie en los mensuales). La hoja enseña los próximos días antes de guardar.
- Al equipo le llega como un comunicado más: ventana al abrir, tarjeta en Hoy y «Marcar como leído». Cada envío se lee aparte (`comleido`, id del envío = `id__fecha`). Si no se lee, desaparece a la semana o sigue hasta el siguiente envío.
- **No es una notificación del móvil:** cada dispositivo calcula al abrir la app si toca. Quien no la abra no lo ve. Al crear, cambiar los días o reanudar se cuenta desde hoy: nunca salen envíos atrasados.
- Datos: colección `programados` (tabla `docs`). Solo los admins los crean, cambian o borran, también en la base de datos (`supabase-schema.sql`, sección 8); el equipo solo los lee.
- Para volver atrás: quitar su línea de `index.html`.

## Clientes sin venir (`inactivos.js`)
- Más de 10 días desde la última sesión registrada o valoración. No cuentan antiguos, canjeos, fichas de sustitución, fase SMART ni quien todavía no ha entrenado.
- **Entrenador** (titular, y quien lo cubre esos días): ventana en Hoy una vez al día y línea en «Cuando tengas un momento» hasta que diga el motivo. Con fecha de vuelta no se le pregunta hasta que pase; sin fecha, a los 10 días (30 si «Viene cada más tiempo»). «Vino, falta registrarlo» lleva a registrar la sesión.
- **Incidencia:** casilla en la misma hoja (marcada de serie en enfermedad, no contesta y lo deja). Crea la incidencia de siempre, copia el texto y abre Notion.
- **Admins:** ventana cuando hay clientes nuevos en la lista y apartado «Clientes sin venir» en Centro, por motivos, con las respuestas anteriores.
- El aviso «N días sin sesión registrada» ya no sale en los avisos de Hoy (sigue en Fases y en la ficha).
- Si a la vez hay un mensaje del equipo, sale primero el mensaje.
- Datos: colección `inactivos`, una fila por cliente. Para volver atrás: quitar su línea de `index.html`.

## Sustituciones (`cubrir.js`)
- Pestaña propia (en la barra del móvil se llama «Relevos» para que quepa) con cuatro apartados: **Cubro yo**, **Libres**, **Mis vacaciones** y **Equipo**.
- **Tarjetas:** solo tres tamaños de texto: 26 px (cliente), 20 px (cuándo puede venir) y 15 px (el resto). «Puede venir» va resaltado. A la vista, solo lo necesario para decidir, la alerta y «No hacer»; un botón principal, que es lo siguiente que toca (confirmar, registrar, poner la hora o diseñar). Debajo, «No viene» y «Ya no puedo». Lo demás, en «Cambiar algo o ver más».
- **Cubro yo:** «Te falta algo» (sin hora o sin sesión) y «Todo listo».
- **Libres:** juntos por entrenador y fechas; abiertos los que empiezan en 7 días o menos. Los tuyos, aparte al final; el número de la pestaña no los cuenta.
- **Equipo:** quién cubre a cada cliente, con lo que falta por cubrir arriba. Plegadas, las vacaciones del equipo y, para los admins, el reparto.
- **Mis vacaciones:** de los tres pasos se enseña solo el que toca.
- Sin ventanas al abrir. Si te asignan a alguien, sale una tarjeta en Hoy (debajo de tus sesiones) hasta «Lo tengo»; después, y también los clientes libres, en «Cuando tengas un momento». En Fases ya no sale. «Lo tengo» confirma y el titular lo ve («Lo sabe ✓»).
- El titular puede elegir «Lo elige el equipo» en la ficha o «Que lo elija el equipo» para todos los que le falten. Cuando alguien se queda o suelta un cliente, le sale un aviso.
- «+ Cliente de sustitución» permite elegir quién lo cubre: yo, otro entrenador o el equipo.
- **Sesiones y disponibilidad son dos datos distintos.** «¿Cuántas sesiones hay que cubrir?» es el número que cuenta para el equipo y para el reparto; solo cambia con − y +. «¿Qué días puede venir?» es la disponibilidad del cliente: marcar de lunes a viernes no suma sesiones. Quien cubre solo puede coger tantos días como sesiones falten, y elige entre los días en que puede venir.
- «Repartir entre varios entrenadores» (plegado, opcional) sirve para decidir quién da cada sesión, con el tope de sesiones que hay que cubrir.
- Datos: campos nuevos en `relevo` / `sustitucion` (`pendiente`, `asignado`, `asignadoPor`, `visto`, `avisoTit`, `libreDesde`, `diasSust` = número de sesiones, `disp` = fechas en que puede venir, `dias` = sesiones ya repartidas). No hace falta tocar la base de datos.

## Hoy: la siguiente sesión primero (fase 1 de UX)
- **«Siguiente»:** la primera sesión sin hacer del orden del día, con zonas afectadas, notas de la ficha (con «Solucionado»), lo apuntado para hoy, la última vez (RPE, EVA final y nota) y un solo botón principal, «Registrar a…». En el ordenador, además, «Diseñar». Si no tiene ejercicios, el botón es «Diseñar la sesión».
- La app no guarda la hora de las sesiones: por eso dice «Siguiente» y no «Ahora».
- **«Después»:** el resto del día. Cada fila dice lo que hace («Registrar» o «Diseñar»). **«Ordenar»** enseña la lista entera con las asas; ahí se arrastra.
- **En tarjetas (28 dic. 2026):** «Siguiente» lleva la misma malla que «Plan mes a mes» (`--dm-malla`), con las iniciales, el avance del día (una raya por sesión) y los bloques de la sesión (en el móvil, solo el total, para que el botón quede a mano). «Después» va al lado y lo demás, debajo, en una cuadrícula sin huecos (`anchos()` en `visual-dash.js`, clases `.bt`, compartidas con Centro).
- **Días largos:** «Siguiente» mide siempre lo que ocupa. Si «Después» es más alta, `reparte()` (`visual-dash.js`) sube «Cuando tengas un momento» al hueco de la izquierda, en una fila o de dos en dos, lo que mejor encaje. Desde 900 px.
- **«Cuando tengas un momento»:** una tarjeta con su número por cada cosa; se abre debajo, a todo el ancho: sesiones pasadas sin registrar, clientes sin sustituto, los que cubres, novedades de tus sustituciones e incidencias por pasar a Notion.
- **«Esta semana»** enseña solo de lunes a viernes; una sesión puesta en sábado o domingo no sale ahí ni cuenta en sus números (sí en la ficha y en «Mes»).
- **«Semana y mes»:** plegado en móvil e iPad, abierto en el ordenador; se recuerda en cada dispositivo.
- **Sin ventanas ni botón flotante en Hoy.** Siguen saltando los comunicados del equipo (necesitan «Hecho»), los cumpleaños y la nota del cliente si se entra desde otro sitio que no sea la tarjeta «Siguiente».
- «Clientes de» baja al final para los entrenadores que miran a los suyos; los administradores lo tienen arriba.
- **Toques para empezar a registrar (móvil):** antes 2, o 3 si el cliente tenía nota; ahora 1.
- Arreglado: en la vista «Mes» del equipo, tocar un día vuelve a enseñar sus sesiones.
- No cambia datos ni base de datos. Para volver atrás: deshacer el commit de esta fase (toca `visual-dash.js`, `cubrir.js`, `notas.js`, `comunicados.js`, `compartidos.js`, `calendario.js` y una línea de `index.html`).

## Panel Equipo seguro (fase 2 de UX, `supabase-shim.js`)
- **Personas:** «Por aprobar», «Con acceso» y «Sin acceso». Cambiar un rol, aprobar o rechazar pide confirmación y explica qué verá o dejará de ver la persona, y cuántos clientes activos tiene a su nombre. Cambiar un nombre también avisa si hay clientes con el anterior.
- **Exportar copia:** solo descarga. Lee todos los registros con un orden fijo y comprueba el total; si falta alguno, no descarga nada y lo dice. No incluye cuentas ni contraseñas.
- **Importar copia:** separada y con vista previa por tipo de dato (no están en la app / son distintos). De serie, **«Añadir solo lo que falta»**, que no toca lo que hay. **«Sustituir»** avisa de cuántos registros se guardaron después de la copia y obliga a descargar antes una copia de cómo está todo. Nunca borra lo que no está en el archivo. Si se corta, se puede seguir.
- **Quién lo protege:** los roles y el borrado de clientes, la base de datos (políticas de `supabase-schema.sql`). Que solo los admins vean «Exportar» e «Importar» es cosa de la pantalla: cualquier entrenador aprobado ya puede leer y editar todos los datos.
- También se carga con orden fijo cada colección al abrir la app, para que no falte nada al pasar de 1.000 registros.
- No cambia la base de datos. Para volver atrás: deshacer el commit de esta fase.

## Centro (fase 3 de UX, `centro.js`)
- En Hoy, solo para admins: **«Mi día | Centro»**. La app abre siempre en «Mi día»; el número de «Centro» son las cosas que necesitan actuar hoy. Cuenta a todo el equipo.
- **Actúa hoy:** sustituciones sin cubrir (enteras o en parte) que empiezan en 2 días o menos o ya han empezado, incidencias sin pasar a Notion y cuentas por aprobar.
- **En tarjetas (28 dic. 2026):** «Actúa hoy» ocupa todo el ancho; debajo, un dato por tarjeta (al abrirla, su lista ocupa toda la fila) y el equipo. En el móvil, de dos en dos.
- **Se está quedando atrás:** sustituciones más adelante o sin fechas, sesiones sin registrar, clientes sin próxima sesión, clientes que aún no han empezado y fichas incompletas. Las fases SMART no cuentan como «sin próxima sesión».
- **El equipo:** por orden alfabético y sin ranking: clientes, a cuántos cubre, vacaciones y si le queda alguien sin cubrir. «Ver clientes» no cambia «Mi día».
- **Lo que la app no sabe:** si una incidencia ya está resuelta (solo si se pasó a Notion) y las vacaciones que nadie ha apuntado.
- Si no puede comprobar las cuentas o las incidencias, lo dice; no enseña «Al día».
- **Aviso de copia de seguridad** (tarjeta `.co-av` en «Mi día», solo admins): sale con los pasos si la app no tiene apuntada ninguna copia o la última tiene 15 días o más. La fecha se apunta sola al descargar una copia (registro `config/copia` = {fecha, por}) y vale para todos los admins. Ese registro ni se exporta ni se compara al importar. «Recordármelo mañana» solo cuenta en ese dispositivo. Al pulsar «Hacer la copia», las instrucciones se quedan en la ventana (`.co-g`) y en Hoy, también después de descargarla, hasta que se cierran (`dm-copia-guia`, en ese dispositivo). La app sabe que se ha descargado, no que se haya guardado bien.
- Lo demás solo lee datos. Se carga justo antes de `arrastre.js`. Para volver atrás: quitar su línea de `index.html`.

## Registrar y cierre (fase 4 de UX, `cierre.js`)
- **Kilos puestos:** en «Ahora», cada serie propone los kilos previstos o, si no hay, los de la última vez. Es una propuesta: solo se guarda al pulsar «Hecho con… kg» y «Deshacer» la quita. No se proponen en tests, peso corporal ni cuando no hay dato (ahí se escribe la primera serie). En un DUO, los kilos del compañero no se rellenan.
- **Un solo aviso:** ver «Registrar en sala». En el móvil, la franja verde hace de cabecera (cliente, avance, sesión) y tocar el nombre abre la ficha.
- **Cierre corto:** obligatorios, esfuerzo y dolor al final (por zona, si se midió por zonas); se puede editar después sin volver a pedirlos. Si duele, pregunta dónde. Estado, incidencia, otras notas y WhatsApp, en «Añadir más». La casilla de incidencia sale sola si la nota lo parece. Las preguntas finales van plegadas, salvo en READ o si alguna fue «No» la última vez.
- **La batería (dic. 2026):** «Esfuerzo» va lo primero del cierre, con la tarjeta índigo «Que responda [nombre]» (`.ba-go`; mientras falte el esfuerzo es el botón principal y «Finalizar sesión» queda en secundario), que abre `#ba` (un `dialog` a pantalla completa, `ba-abre`). El cliente desliza la energía que ha gastado y lee frases (`FR`, una por número del 1 al 10); nunca ve números ni respuestas anteriores. «Menos dura» / «Más dura» y las flechas del teclado hacen lo mismo. Se guarda `registro.rpe` como siempre y, aparte, `registro.rpeCliente` = lo que marcó el cliente, que se conserva si el entrenador cambia el número. Marcarlo a mano sigue igual. Pruebas: `datos-privados/_bat.js` (`__bat()`, `__batV(paso)`).
- **Después de cerrar:** la próxima sesión del cliente (Revisar / Cambiar fecha), o que no tiene (Planificar), y el siguiente cliente de hoy. Con WhatsApp marcado o un DUO a medias sigue como antes.
- **Toques del cierre (móvil):** antes 6 con unas 3 pantallas de desplazamiento; ahora 4 (Finalizar, esfuerzo, dolor, Finalizar) o 5 con «Todo bien».
- No cambia la base de datos ni los campos guardados. Para volver atrás: deshacer el commit de esta fase (`cierre.js`, `sala.js`, `sesion.js` y una línea de `index.html`).

## Pestañas y «⋯» (fase 5 de UX)
- **Pestañas:** Hoy, Clientes, Sustituciones («Relevos» en móvil y iPad vertical), Comunidad y Grupos (todo el equipo desde el 28 de diciembre de 2026). Todas llevan siempre su nombre.
- **Clientes** tiene dos vistas, «Lista» y «Fases», con el mismo título, buscador y filtros. Cada dispositivo recuerda la última (`dm-cli-vista`; de serie, Fases). Canjeos y Antiguos están en «Filtros»; «Notas pendientes» y las etiquetas, siempre a la vista en `.et-filt` (se suman: salen los que cumplen todo). La búsqueda y READ/AFS pasan de una vista a otra.
- **Avisos en Hoy:** el urgente sale solo, en rojo, debajo de «Siguiente»; lo demás, en «Cuando tengas un momento». Fases ya no enseña avisos.
- **Diseñar:** pie con «⋯», «Vista previa» y «Listo para sala». «⋯» agrupa: Esta sesión (cambiar fecha, DUO, incidencia), Usarla otra vez (duplicar, copiar a otro cliente, modelo o plantilla), Enviar (WhatsApp, copiar texto) y, aparte, Anular.
- **Menú de cuenta** por grupos: Trabajo, Equipo, Ayuda y Este dispositivo. «Equipo» se llama «Personas y copias».
- Sin cambios en la base de datos, los permisos ni el orden de los archivos. Para volver atrás se revierte el commit; no se pierde ningún dato.

| Tarea | Antes | Ahora |
|---|---|---|
| Ver un aviso urgente | 2 toques | 0 |
| Abrir Fases o Lista | 1 | 1 (2 si la última vista era la otra) |
| WhatsApp o cambiar fecha en Diseñar | 1 | 2 |

## Menú lateral y tabla de clientes en ordenador (`ui.js`, `index.html`, 30 de diciembre de 2026)
- **Cuándo:** ratón y 1120 px o más. Entre 1120 y 1279 px va siempre plegado; desde 1280 se pliega con «Plegar menú» (localStorage `dm-lado`). Tableta y móvil, sin cambios.
- **No duplica:** `colocarTabs()` mueve el logo y `#tabs` a `#lado`; `pintaLado()` copia del menú de cuenta las entradas de `LADO` (Trabajo, Equipo, Ayuda) y allí las oculta con `.en-lado`. Una pestaña nueva sale sola; una entrada del menú de cuenta solo si se añade a `LADO`.
- **Ancho:** `--lado-w` (232 o 96 px) en `body.con-lado`. Todo lo fijo pegado a la izquierda o centrado debe usarla (`var(--lado-w,0px)`): ya lo hacen los pies de Diseñar y Registrar, el marco de la sesión y los avisos.
- **Tabla de Clientes › Lista** (≥1100 px): `cliCols()` añade las columnas `.clx` a la misma fila `.clrow`; por debajo se ocultan y queda la línea de siempre. Orden en `S.clOrd` (no se guarda; sin dato, al final). El punto ámbar «sin venir» sale de `DMina.todos()`: los mismos clientes que avisa Hoy, no los que ya tienen motivo apuntado.
- Pruebas: `datos-privados/_lado.js` (`__lado()` en los dos roles a 1280 px o más; `__ladoNo()` por debajo de 1120).

## Calendario, botón «+», papelera y tendencias (30 de diciembre de 2026)
- **Calendario** (`calequipo.js`, prefijo `cq-`, vista `calendario`): solo admins (límite de pantalla). Solo lee. `lleva(s)` dice quién lleva cada sesión (registrada > cubierta > `DMcomp2.quienEntrena`). Tabla desde 900 px; por debajo, un día cada vez. Siempre de lunes a viernes.
- **Botón «+»** (`mas.js`, prefijo `nw-`): una opción nueva se añade a `G` y abre una acción que ya exista. Por debajo de 1120 px oculta «Personas» de la cabecera (está en Ajustes) y pone un punto rojo en la cuenta.
- **Papelera** (`papelera.js`, prefijo `pp-`, colección `papelera`): `remove()` guarda antes una copia; si no puede, no borra. Un tipo nuevo se añade a `T`. Quien borre sin `remove()` llama a `DMpap.guarda(ruta)` antes y a `DMpap.vuelta(ruta)` al deshacer. No hay servidor: lo de más de 30 días lo quita la app de un admin, una vez al día. No entra en las copias. Base de datos: `supabase-schema.sql`, sección 12 (solo un admin borra para siempre). `confirmBox` lleva un cuarto dato, `enPapelera()`, cuando lo borrado se puede recuperar.
- **Centro**: `tendencias()` compara 4 semanas completas con las 4 de antes, sin colores de bueno o malo. `config.centroOcultos[nombre]` = bloques que esa persona no quiere ver; «Actúa hoy» sale siempre.
- **Cabecera de tarjeta**: `cab(icono, título, extra, id)` en `index.html` (`.cab`, `.cab-i`): caja de 36 px y título a 17. En el móvil estrecho, sin caja.
- Pruebas: `datos-privados/_cal.js` (`__cal()`, `__mas()`, `__cen2()`, `__pap()`; `__pap2()` con un entrenador).

## Ajustes (`ajustes.js`, 30 de diciembre de 2026)
- Vista `ajustes`, solo admins: menú › Equipo (en el lateral sustituye a «Personas y copias», que está dentro) y buscador.
- Tres números para todo el equipo en `config/ajustes` = {sinVenir, copiaCada, vacaciones, por, fecha}. Se leen con `DMaj.v(clave)`; de serie, 10, 15 y 22. Fuera de sus límites (`N`) no valen y se usa el de serie.
- Se guarda solo al cabo de un momento, o al salir, con Deshacer. `vacaciones` vale para quien no tenga un `cupo__` propio.
- El resto de filas solo enseñan el estado y abren la hoja que ya existía. Un ajuste nuevo de número se añade a `N`.
- En la base de datos solo lo cambia un admin: `supabase-schema.sql`, sección 11.
- Pruebas: `datos-privados/_aj.js` (`__aj()` admin, `__ajEnt()` entrenador). Quitarlo de `index.html` devuelve los valores de serie y el menú anterior.

## Smart Groups: horario, lista y marcas (28 de diciembre de 2026)
- La pestaña **Grupos** la ve todo el equipo. `config.sgVer` ya no se usa.
- **Horario** (`grupos-horario.js`, solo admins; también en el menú de cuenta › Equipo): días y horas de lunes a viernes, en `sgajustes/horario` = `{h: {"1".."5": ["09:30"]}}`. Con horario puesto, Grupos › Inicio enseña esas horas para pasar lista. El límite a admins es solo en pantalla.
- **Dar la clase** tiene dos pasos (`S.smg.cp`): «Lista» y «Marcas» (`grupos-marcas.js`). Ejercicios de serie: el pesado y el capacitativo (en el generador, la columna `ASISTIDO/ANALÍTICO`: bloque multiarticular = pesado + coordinativo + capacitativo); se puede añadir otro de la sesión (`mas` en la clase) y elegir cómo se mide (`mide`).
- Los datos de cada persona van en `sgreg` (`kg`, `reps`, `e` para el pesado; `mk` = `{hueco: {x, t, kg, reps, e, et, v}}` para los demás). Cada marca completa se copia sola a `metrics` con id `m_<fila>_<hueco>` y `sgr` = id de la fila (`X.sinc`): corregir la fila la corrige y quitar a la persona la quita. Sin ficha de cliente, la marca se queda en el pasaporte.
- El 1RM sale de `DMmarcas.calcB` (la fórmula de siempre). En `marcas.js` hay un tipo nuevo de «otra marca», `kg` (solo kilos, sin 1RM).

## Versión nueva (`version.js`, 28 de diciembre de 2026)
- El navegador puede guardar los archivos antiguos 10 minutos. La app compara la fecha de lo que tiene cargado con la de lo publicado (GitHub Pages pone la misma a todos los archivos en cada publicación).
- Al abrir con una versión vieja se actualiza sola, si nadie ha tocado nada. Si la app ya estaba abierta, sale «Hay una versión nueva» con «Actualizar» y «Más tarde» (1 hora). No interrumpe un registro.
- Al publicar no hay que hacer nada especial. En localhost no actúa.

## Smart Groups: ejercicios por patrón (`grupos-ejercicios.js`, 28 de diciembre de 2026)
- Grupos › Ejercicios es una cuadrícula con una tarjeta por patrón (`GRU`). Cada tarjeta abre dos listas: «En Grupos» (biblioteca del generador + `sgejercicios`) y «De la app» (el resto de la biblioteca general, `DMejer.lista()`, solo lectura).
- «Añadir» guarda el ejercicio en `sgejercicios` en la parte y el patrón elegidos: desde entonces el generador también lo propone. Las reglas del generador no cambian.
- En Diseñar › «Elegir» salen además los de la app: se ponen solo en esa sesión, sin entrar en las listas del generador.
