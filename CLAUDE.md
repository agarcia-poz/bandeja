# Bandeja · contexto para Claude Code

App web de la **Escuela de Pádel AG** (Úbeda) de Andrés García Pozas. Sustituye a su antigua app de AppSheet y a las hojas «Gestión de pagos» y «Gestión escuela». Habla siempre en **español de España**. Andrés no es programador: explica los cambios en lenguaje llano y dile qué ha cambiado para él, no el código.

## Restricciones
- **Coste cero.** Nada de servicios de pago (por eso la IA usa Groq y Gemini en su plan gratuito, y no la API de Anthropic).
- **Claves y secretos nunca en el repositorio.** Van en la tabla `config_privada` de Supabase, que solo leen las funciones del servidor.
- Antes de un cambio destructivo en la base de datos (borrar tablas o columnas, mover extensiones), pide confirmación.

## Piezas
| Pieza | Dónde |
|---|---|
| `index.html` | Toda la app en un solo archivo (Tailwind por CDN, Chart.js 4.4.1, supabase-js 2.45.4). Se publica en GitHub Pages: https://agarcia-poz.github.io/bandeja/ |
| `supabase/migrations/` | Esquema, seguridad por filas y funciones SQL. Proyecto Supabase **bandeja**, ref `kbqlnomchinlshaxccpo` (París, organización «Escuela de pádel AG») |
| `supabase/functions/` | Funciones del servidor: `activar-acceso`, `enviar-emails`, `interpretar` (IA: Groq `openai/gpt-oss-120b` y, si falla, Gemini), `automatico` (pg_cron cada 10 min: cobra la clase al terminar y envía el aviso de pago 1 h antes). Todas con `verify_jwt` desactivado: comprueban ellas el permiso (administrador o cabecera `x-cron-secret` = `CRON_TAREAS`). |
| `apps-script/Code.gs` | Relé de Gmail en la cuenta escuelapadelag@gmail.com (secreto `SECRETO` en sus propiedades = `APPS_SCRIPT_SECRETO` de `config_privada`) |
| `.github/workflows/mantener-activo.yml` | Consulta cada 3 días para que Supabase no pause el proyecto |

Administrador: escuelapadelag@gmail.com (tabla `admins`). Clave pública de Supabase y URL: están en `index.html` (`window.BANDEJA`).

## Cómo funciona la app (resumen)
- **Modo demostración**: sin configuración o con `#demo` en la URL, usa datos de ejemplo en `localStorage` (`bandeja-demo-v5`). Es la forma de probar sin tocar datos reales.
- **Alumnado**: fijos (se les cobra cada clase aunque falten, salvo que les cubra un relevo) y relevos (solo si vienen). Saldo = pagado + ajustes − clases cobradas. Desde el 27-10-2026 la clase se cobra sola al terminar (`ajustes.auto_desde`); pasar lista solo corrige.
- **Pagos** con cantidad (p. ej. 2 clases sueltas), precios editables en *Pagos → Precios*, gastos y balance mensual. Email de agradecimiento al registrar un pago.
- **Balance por clases dadas** (devengo, no caja): `cuentaClases(id)` reparte los pagos sobre las clases por orden (FIFO) y da a cada clase su valor y el mes del pago; `datosBalance()` suma por mes (`V` valor de las clases, `otros` pagos sin clases, `I` = `V` + `otros`, `K` cobrado, `G` gastos, `B` = `I` − `G`, `pend`, puente cobrado→ganado); `deudaTotal()`. Los bonos no consumidos no cuentan hasta que se da la clase.
- **Mis partidos** (tabla `mis_partidos`, solo administrador): los partidos que juega Andrés, aparte de `partidos` (marcador). `vMios()`, `frasesMios()` (solo afirma con muestras mínimas), `modalMio()`; `resultado` V/D/N se deduce de `sets` salvo que se fuerce (`manual`).
- **Pools** (tabla `pools`, `datos` jsonb = conf, jugadores, parejas, rondas; solo administrador): formatos en `FORMATO_POOL`; rotaciones perfectas en `GIROS` y, si no hay, búsqueda local `rondaVariada()`; `rondasLiguilla()`, `rondaMexicano()`, `rondaPozo()`, `clasificacion()`, `podioPool()`. Borrador en `ui.np`; `guardarPool()` guarda sin esperar a la red y reintenta (`bandeja-pools-pend` en `localStorage`).
- **Emails**: todos en HTML con `emMarco()` y sus piezas (`emTit`, `emTxt`, `emDatos`, `emSaldo`, `emOpciones`, `emBoton`). El bloque entre `>>> PLANTILLA DE EMAILS` y `<<<` está **duplicado a propósito** en `index.html` y en `supabase/functions/_shared/emails.js`: si cambia uno, se copia al otro y se vuelven a desplegar `automatico` y `enviar-emails`. `emailAviso()` redacta el aviso de pago (automático y manual); `emailPago()`, `emailBienvenida()`, `emailSesion()` y `emailPartido()` solo están en la app.
- **Clases**: calendario por grupo con clases movidas, anuladas y extra (`grupos.calendario`). **Diseño de sesiones** (`sesiones.plan`, jsonb) con el formato de su hoja de sesión: fases, tareas con minutos, físico/competición/variante/objetivo/puntuación, objetivos (min > 90 % FC máx. y RPE), versiones por pista, impresión A4 apaisada y «Aplicar también a» otras clases (copias enlazadas con `origen`).
- **Golpeos**: carro de 75 pelotas por clase (`plan.carro`); cada pelota es un golpe y el carro se reparte en secuencias completas (`floor(pelotas / golpes de la secuencia)`), margen ±5 %. Tarea: `seq` (pasos `'D'` o `{g:'D', o:'pa', l:'re'}` con dirección y lado del campo; en el editor, una fila por golpe), `pelotas` opcional, variante `vseq`/`vpelotas` (otra pasada del carro), competición `cseq` + `cgolpes` (golpeos por alumno, sin margen). Tarea 1 vs 1 (`uno: true`, respuesta `rseq`): 1 pelota = 1 secuencia completa, golpeos = pelotas × (trabajo + respuesta); roles por asistentes en `rolesTxt()`. Por alumno = golpeos del carro ÷ asistentes + competición (`sesiones.golpeos`, `sesiones.asistentes` con disparador sobre `asistencia`).
- **FC por actividad**: al grabar se marca la actividad (`registros_fc.muestras.act = [{t, id, n, tipo}]`, `muestras.grab` = inicio de la grabación); `porActividad()` reparte las muestras; se corrige tras la sesión con `modalActividadesFC()` (partes con principio y final arrastrables; un hueco se guarda como marca con `id: ''` y `tipo: null`). `vGrabaciones()` lista todas las grabaciones en Pulsómetros.
- **RPE**: al finalizar la grabación de pulsómetros, pantalla personal 1-10 para cada alumno (`registros_fc.rpe`); sRPE = RPE × min. Los emails de sesión salen tras la RPE.
- **Mapa de calor**: zona de la media pista de cada winner/error (`eventos[].z`, 0-5: red/media/fondo × revés/derecha). En el informe y en el email, un único mapa de pista entera para todos (`datosMapa()`, `vMapaUnico()`, `emailMapa()` con tablas en línea): lado de cada jugador sombreado (color + borde `JUG_BORDE` + iniciales); lado = posición en la pareja (`j % 2 === 0` derecha) y en 2 vs 1, mayoría de sus golpes en el dúo.
- **Tiempo en cada zona de FC**: `tiempoZonasFC(m, j)` recorta `registros_fc.muestras` entre el primer y el último `eventos[].t`; `tablaZonasFC()` da Win/min y Err/min y `frasesTiempoZonas()` lo interpreta. Se guarda también en `stats_jugador.fc_zonas[].s` (segundos).
- **Partidos y juegos tácticos nunca se mezclan** en comparativas: `MODOS(modo)` convierte «Conjunto» (`'todo'`) en los dos bloques por separado (`cmpModos()`, `vFisioAlumno(ids, modo)`, `vMapaAlumno`, `vParejas(modo)`, `parejasDe(id, modo)`).
- **Pulsómetros** Bluetooth (Web Bluetooth; en iPhone/iPad solo con Bluefy), pantalla completa por zonas, resumen de sesión por email. Las muestras se guardan con la hora (`registros_fc.muestras = {hz, t0, fc, segs}`) para cruzarlas con los puntos; dos sesiones del mismo día se pueden unir (`fusionarFC`). FC máx. = 220 − edad; eTRIMP de Edwards; calorías de Keytel.
- **Medición activa**: mientras se graba, `guardarActiva()` guarda la foto de la medición en `localStorage` (`bandeja-fc-activa`, cada 5 s) y en la tabla `fc_activas` (cada 60 s, solo administrador). `cargarActivas()` junta las dos, `vActivas()` las enseña y `continuarActiva()` / `cerrarGrabacion()` las retoman o las guardan; la copia se borra solo cuando la sesión está guardada.
- **Vigilante de pulsómetros**: `vigilar()` cada 2 s; 10 s sin latidos → `revivir()` (corta y reconecta, cada 15 s), 30 s → `pintarAvisoSenal()` con sonido. `fcVivo()` devuelve null si el pulso está congelado.
- **`muestras.rec` / `muestras.orig`**: parte reconstruida de una sesión (de, a, lecturas) y valores originales antes de reconstruirla; `emailSesion()` lo explica y pone «Corrección» en el asunto.
- **Posición del evaluador**: `partidos.extra.evalu` (`S`/`N` laterales, `W`/`E` fondos) y `bandeja-evaluador` en `localStorage`. `vistaPista()` da la celda de cada zona, el orden de parejas y de jugadores; la zona guardada (`eventos[].z`) no cambia nunca con la vista. El mapa del informe y del email sigue en vertical.
- **Duración de los puntos**: se calcula de `eventos[].t` (`segPuntos()`, `datosDur()`, `vDuracion()`), no se guarda aparte; más de `PAUSA_PUNTO` (90 s) es una pausa.
- **Panel lateral**: `bandeja-panel-min` en `localStorage` (clase `lat-min`).
- **Marcador**: partidos (sets, tie-break, punto de oro o ventajas, orden de saque, quién resta el oro) y juegos tácticos (por defecto 2 rondas a 15 puntos, gana el mejor balance; 2 vs 2 o 2 vs 1 con 3 rotaciones; saque «ataca una pareja», tie-break o clásico, con el saque de cada persona). Estadística de partidos y de juegos tácticos independiente, con vista «Conjunto». Cada winner/error guarda la FC del jugador (`eventos[].f`, bpm por jugador) y se analiza en «Corazón y táctica». Al terminar se envía un email-informe (`emails.tipo = 'partido'`). Punto doble ×2 (con 30/40 en contra pasa a ventaja/40; si la pierde, 40-40 y punto de oro). Estadísticas por jugador y pareja, comparadas con grupo y escuela (`comparativa()` devuelve datos anónimos).
- **Numeración de sesiones**: `nSes('grupo|fecha')` = lugar de la clase en el calendario del grupo desde `inicioCurso()` (1 de septiembre o `ajustes.inicio_temporada`, lo que sea más tarde); null si ese día no hay clase. Es la única fuente: `plan.n` solo es una copia que se guarda y no se lee. `sesTit()` y `sesDeTrim()` dan los textos; `avanceGrupo()` y `tarjetaGrupo()`, por dónde va cada grupo. *Clases → Sesiones por trimestre* (`vSesionesDisenadas()`) junta las diseñadas y las que faltan.
- **Trimestres**: `trimDe()`, `trimRango()` y `clasesTrim(g, d)`. El 2.º acaba el Domingo de Resurrección (`pascua(año)`), no el 31 de marzo.
- **Días sin clase** (vacaciones, festivos): se anulan o se mueven en `grupos.calendario` de cada grupo. `sessionDates()` (app) y `fechasClase()` (`automatico`) deben dar siempre las mismas fechas.
- **Estadísticas** (pestaña del administrador): escuela, grupo o alumno; `resumenAlumno()`, `vEstGrupo()`, `vEstAlumno()`. Los bloques `vFisioAlumno`, `vMapaAlumno` y `vActividadesAlumno` aceptan varios alumnos.
- **Pulsómetros**: selector de grupo con nº de grabaciones por alumno (`nGrab`) y aviso si una clase lleva 5 min sin grabar (`pintarAvisoGrab`, cada 20 s; descartes en `localStorage`).
- **Portal del alumno**: inicio con conclusiones, bono, «Mi corazón» (gráfico configurable, carga semanal y relación agudo:crónico), «Mis partidos» por categorías, «Avisos» (emails y actividad). Entra con código PD-XXXXX + email.
- **Animaciones** con tokens `--ease-*`/`--t-*`; todo respeta `prefers-reduced-motion`.

## Forma de trabajar
- Edita `index.html` con cambios pequeños y precisos; es un archivo grande.
- Tras cambiar el JavaScript, comprueba la sintaxis extrayendo el bloque `<script>` principal y pasándolo por `node --check`.
- Prueba en modo demostración (`index.html#demo`), también a 390 px de ancho (sin scroll horizontal) y con «reducir movimiento».
- Cambios de base de datos: crea un archivo nuevo en `supabase/migrations/` (fecha y nombre descriptivo) y aplícalo con el MCP de Supabase.
- Commits en español, con autor Andrés García Pozas <andresgarcia@fundacionsafa.es>. Publicar = `git push` a `main` (GitHub Pages se actualiza solo en uno o dos minutos).
- Actualiza `README.md` cuando cambie algo que Andrés deba saber.

## Pendiente o en estudio
- Dominio propio para la web (GitHub Pages lo admite gratis; falta que Andrés elija y compre el dominio). Al cambiarlo hay que actualizar `APP_URL`, `WEB_URL` (emails, en `index.html` y en `_shared/emails.js`) y las etiquetas `og:` de `index.html`, añadir el archivo `CNAME` y la *Site URL* / *Redirect URLs* de Supabase Auth.
- La tabla `tests_fisicos` ya no se usa (no se ha borrado).
