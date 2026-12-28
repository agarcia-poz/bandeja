# Bandeja

App de la escuela de pádel: pagos y bonos con emails automáticos, pulsómetros Bluetooth en directo (con pantalla completa por zonas), marcador de partidos con winners y errores no forzados, comparativas con el grupo y la escuela, informes redactados con Gemini y un portal para cada alumno. Todo con servicios gratuitos.

- **App:** https://agarcia-poz.github.io/bandeja/
- **Modo demostración** (datos de ejemplo, no toca la base de datos): https://agarcia-poz.github.io/bandeja/#demo

## Piezas

| Pieza | Dónde | Qué hace |
|---|---|---|
| `index.html` | GitHub Pages | Toda la interfaz (escuela y portal del alumno) |
| `supabase/migrations/` | Supabase (proyecto `bandeja`, París) | Tablas, seguridad por filas y comparativa anónima |
| `supabase/functions/activar-acceso` | Supabase Edge Functions | El alumno activa su cuenta con código + email |
| `supabase/functions/enviar-emails` | Supabase Edge Functions | Envía la cola de emails a través de Gmail |
| `supabase/functions/automatico` | Supabase Edge Functions + pg_cron | Cobra la clase al terminar y envía el aviso de pago una hora antes |
| `supabase/functions/interpretar` | Supabase Edge Functions | Informes del alumno y lectura táctica del partido con IA gratuita (Groq y, si falla, Gemini), sin datos personales |
| `apps-script/Code.gs` | Google Apps Script en escuelapadelag@gmail.com | Envía los emails desde la Gmail de la escuela |
| `icon.svg`, `icon-*.png`, `og.png`, `manifest.webmanifest` | GitHub Pages | Icono de la app, miniatura al compartir el enlace e instalación en la pantalla de inicio |
| `.github/workflows/mantener-activo.yml` | GitHub Actions | Consulta mínima cada 3 días para que Supabase no pause el proyecto |

## Configuración privada

La URL del script de Gmail, su secreto y las claves de IA (`GROQ_API_KEY`, `GEMINI_API_KEY`; opcionalmente `GROQ_MODEL`, `GEMINI_MODEL` e `IA_ORDEN`) están en la tabla `config_privada` de Supabase, que solo leen las funciones del servidor. Nunca en este repositorio.

## Portal del alumno

- **Inicio:** bono, asistencia, carga de la semana, partidos ganados y conclusiones automáticas (bono, asistencia, intensidad, carga, punto fuerte y aspecto a mejorar frente al grupo).
- **Mi corazón:** gráfico con los datos a elegir (FC media, FC máxima, carga, calorías, minutos, media del grupo), carga semanal de las últimas 8 semanas y relación carga semanal / media del mes (Gabbett, 2016).
- **Avisos:** emails recibidos y todo lo registrado (pagos, clases, pulso y partidos).

## Panel lateral

En pantallas anchas (ordenador, iPad en horizontal), el botón junto al nombre de la app minimiza el panel lateral y deja solo los iconos. Se recuerda en cada dispositivo.

## Pulsómetros

Web Bluetooth con el servicio estándar *Heart Rate*. Funciona en Chrome o Edge (Android, Windows, macOS, ChromeOS). No funciona en Safari de iPhone/iPad, tampoco añadiendo la app a la pantalla de inicio; allí se puede usar el navegador Bluefy.

- Si un sensor aparece pero no conecta, casi siempre está conectado a otra app o dispositivo (Polar Flow, Polar Beat, reloj, ajustes de Bluetooth del iPhone). La app reintenta tres veces, explica la causa probable y permite «Buscar todos los dispositivos».
- **Vigilante de la conexión:** si un pulsómetro deja de enviar datos durante 10 segundos (aunque el navegador diga que sigue conectado), la app corta la conexión y vuelve a conectar sola, y lo reintenta cada 15 segundos. Si a los 30 segundos sigue sin señal, avisa arriba en la pantalla y con sonido, con un botón para reconectarlo a mano. Un pulso congelado ya no se apunta en los puntos del marcador.
- **Medición activa:** la grabación se guarda sola en el dispositivo cada 5 segundos y en la nube cada minuto. Si el navegador se cierra o se recarga, aparece como «Medición activa» y se puede **continuar** (en la misma sesión, también desde otro dispositivo), **terminar y guardar** o **descartar**. El rato sin datos queda como un hueco. Al continuar normalmente hay que volver a conectar los pulsómetros, porque el navegador no siempre los recuerda.
- Al guardar la sesión, cada alumno recibe por email un resumen visual (fases, curva de pulso, comparativas e interpretación con referencias: ACSM 2018, OMS 2020, Díaz García et al. 2017, Carbonell Martínez et al. 2017, Edwards 1993).

## Alumnos y emails

- Al dar de alta se puede marcar o desmarcar «Enviar ahora el email de bienvenida». Así se puede dar de alta a todo el mundo sin enviar nada.
- En *Alumnos* cada fila tiene una casilla y la cabecera una para marcar todos. El botón «Seleccionar los que aún no lo han recibido» marca a quienes no tienen la bienvenida enviada; después, «Enviar email de bienvenida» manda a cada uno su código. Cada alumno muestra si la bienvenida está sin enviar, en cola, enviada o si ya activó su acceso.
- Gmail permite unos 100 emails al día desde una cuenta gratuita: la app no deja enviar más de 90 de una vez.
- Al registrar un pago, el alumno recibe un email de agradecimiento con el pago y el estado de su bono (clases que le quedan, si está al día o las que aún tiene pendientes).
- **Diseño común:** todos los emails (bienvenida, pago, aviso de pago, resumen de sesión e informe de partido) llevan el diseño de la app: cabecera azul con el icono, línea amarilla, sus mismas letras (Gmail las cambia por otras parecidas) y las bolas del bono. En el móvil, las cifras se ven de dos en dos.

## Calendario de clases

En *Clases → Clase y asistencia*, las clases del grupo aparecen en una **rueda** con todas las del trimestre (se desliza con el dedo o con las flechas ‹ ›, y se centra en la clase elegida). «Trimestre anterior» y «Trimestre siguiente» saltan de trimestre e «Ir a la clase de hoy» vuelve a la actual. Así se puede abrir cualquier clase pasada y corregir su asistencia.

Las clases se generan a partir del día y la hora de cada grupo. En *Clases* (o desde el diseño de la sesión, con «Cambiar fecha») se puede:
- **Mover una clase** a otra fecha. Su diseño, sus contenidos y la lista, si ya se pasó, se mueven con ella.
- **Anular una clase.** No se celebra y no se cobra.
- **Añadir una clase extra**, por ejemplo para recuperar una anulada.

Cada cambio aparece en la lista «Cambios en el calendario» y se puede deshacer.

**Por qué sesión va cada grupo:** arriba hay una tarjeta por grupo con el número de la última sesión dada (o la de hoy, si hay clase), una barra con las clases del trimestre y cuándo es la próxima («Sesión 15 · 2.º trimestre: 4 de 10»). El número aparece también en la rueda, en el *Panel* y en las próximas clases del alumno.

**Numeración automática:** el número de cada sesión sale de su lugar en el calendario del grupo, seguido durante todo el curso. No se escribe a mano: si se mueve, se anula o se añade una clase, las demás se renumeran solas. Las clases anuladas no cuentan. El curso 2026/27 empieza a contar el 5 de octubre de 2026 (tres clases antes de usar la app), así que la del 26 de octubre es la sesión 4.

**Trimestres:** el primero va de septiembre a diciembre; el segundo, de enero a Semana Santa (la app calcula la fecha cada año); el tercero, desde Semana Santa hasta junio.

**Curso 2026/27:** primer trimestre, sesiones 1 a 11 (hasta el 21 de diciembre). Sin clase el 28 de diciembre y el 4 de enero. Segundo trimestre, sesiones 12 a 21: lunes del 11 de enero al 15 de marzo, con la del 1 de marzo (festivo) pasada al jueves 4. Sin clase en Semana Santa (22 de marzo). El tercer trimestre empieza el lunes 29 de marzo.

## Diseño de sesiones

En *Clases*, la pestaña «Sesiones por trimestre» reúne las sesiones agrupadas por curso y trimestre, con filtro por grupo: las que ya están diseñadas y las que quedan por diseñar del trimestre actual y del siguiente. Tocando una se abre. Si un diseño se queda en un día sin clase (por ejemplo, porque se anuló), aparece marcado como «Sin clase» y sin número.

En *Clases*, cada sesión tiene un botón «Diseñar la sesión», con los mismos campos que la hoja de sesión de la escuela:

- **Cabecera:** número de sesión (se calcula solo y no se edita), nivel, contenidos y objetivos de carga (minutos por encima del 90 % de la FC máxima y RPE objetivo).
- **Fases:** calentamiento, técnica, táctica y partido, y opcionalmente físico o vuelta a la calma. Cada fase tiene tareas con minutos, **secuencia de golpes** y nº de pelotas y, si hacen falta, descripción, físico, competición, variante, objetivo y puntuación. Las fases y las tareas se pueden reordenar, duplicar y borrar.
- **Secuencia de golpes:** cada golpe es una fila en la que se elige el golpe, su dirección (paralelo, cruzado, al centro, profundo, corto, a la pared) y el lado del campo (cuadro de derecha o de revés); se puede subir o quitar. La descripción es opcional («+ Descripción») y las que ya estaban escritas se conservan hasta que se borren a mano.
- **Golpeos:** en cada clase hay un carro de 75 pelotas (se puede cambiar en «Pelotas del carro»). En cada tarea se toca la secuencia de golpes (D, R, B, VD…) y, si quieres, el objetivo de cada golpe (paralelo, cruzado, al centro, profundo, corto, a la pared). Cada pelota es un golpe: el carro se reparte en secuencias completas (75 pelotas con secuencias de 3 golpes = 25 secuencias; con 4 alumnos, unas 6 secuencias y 19 golpeos cada uno), con un margen del ±5 % por el lanzamiento. Si la tarea tiene **variante**, se le pone su propia secuencia y cuenta como otra pasada del carro. En la **competición** (por ejemplo, el calentamiento competitivo) se indica la secuencia y los golpeos por alumno, que se suman tal cual. Si una tarea usa otro nº de pelotas, se escribe en «Pelotas» (vacío = el carro). **Ejercicio 1 vs 1 con respuesta:** en cada tarea se elige «Carro: cada pelota, un golpe» o «1 vs 1 con respuesta». En el 1 vs 1 cada pelota es una secuencia completa: quien defiende hace la secuencia de trabajo (por ejemplo, revés paralelo) y el compañero responde a esa misma bola con la secuencia de respuesta (por ejemplo, salida de pared de revés). Así 75 pelotas son 75 secuencias y los golpeos se multiplican. Se mantiene el margen del ±5 %: el error del lanzamiento del entrenador baja, pero se compensa con el del jugador que da continuidad a la secuencia. Los jugadores cambian de posición: con 4 asistentes, 2 en defensa y 2 en ataque; con 3, 2 en la tarea principal y 1 en el rol complementario, rotando. Como todos pasan por los dos roles, a cada alumno le corresponde la misma parte de los golpeos. Los asistentes salen de la lista confirmada (o de los fijos del grupo cuando se cobra sola la clase). Cada alumno ve sus golpeos acumulados en *Mi corazón* y en su inicio; Andrés, en la ficha del alumno. También van en el email de la sesión y en «Exportar golpeos (CSV)».
- **Tiempo:** una barra muestra los minutos planificados frente a la duración de la clase.
- **Varias pistas:** «Versión para otra pista» crea una copia de la sesión para cambiarla, como las dos mitades de la hoja.
- **Aplicar a otras clases:** desde el diseño se eligen otras clases (de cualquier grupo; hay un botón para marcar la de esta semana de cada grupo). Al guardar reciben el mismo diseño, cada una con su nº de sesión y el nivel de su grupo, y se vuelven a actualizar cada vez que se guarda el original. Una copia se puede hacer independiente.
- **Reutilizar:** se puede copiar la sesión anterior, copiar cualquier otra sesión o reutilizar tareas ya usadas en esa fase.
- **Imprimir:** sale en A4 apaisado con el formato de la hoja de sesión (dos mitades; si hay una sola pista, se repite).
- **Pulsómetros:** si ese día hubo sesión de pulsómetros, se muestra el tiempo real por encima del 90 % junto al objetivo.
- **Portal del alumno:** los contenidos aparecen en sus próximas clases. Si se marca «La sesión completa», el alumno también puede abrir la sesión con sus tareas.

## Cobro automático y avisos de pago

Una tarea programada en Supabase (pg_cron, cada 10 minutos) llama a la función `automatico`:
- **Al terminar cada clase**, si no se ha pasado lista, se cobra la clase a los fijos del grupo (solo a quienes ya estaban dados de alta ese día). Si después pasas lista, cuenta lo que marques.
- **Una hora antes de cada clase**, se envía el aviso de pago a los fijos del grupo a los que les queden las clases indicadas en *Emails* (o menos), con los precios de su tarifa.
- **Si debe clases**, el aviso dice cuántas y le da a elegir: pagar justo esas clases (número × precio de la clase suelta) o pagar también por adelantado, con un bono de 4 o de 10 (o el número de clases sueltas que quiera). El bono se consume según se van dando las clases, empezando por las pendientes, igual que lo cuenta la app; el email le dice cuántas quedarían pagadas por adelantado.
- **Si no debe ninguna** pero se le acaba el bono, le ofrece los dos bonos o una clase suelta.
- El cobro automático cuenta desde el 27 de octubre de 2026 (`ajustes.auto_desde`). Las clases anteriores sin lista no se cobran.
- Pasar lista ya no envía avisos. El botón «Enviar aviso» del panel sigue disponible para enviarlo a mano, con el mismo texto y diseño que el automático.

## Bonos, fijos y relevos

- **Editar pagos:** en *Pagos → Cobros* y en la ficha del alumno, el lápiz ✎ de cada pago abre el formulario para cambiar alumno, concepto, cantidad, **clases que suma**, importe, método o fecha, o para eliminarlo (pide confirmación con un segundo toque). Al registrar un pago también se pueden cambiar a mano las clases que suma.
- **Editar ajustes:** en la ficha del alumno, bajo «Ajustar clases pendientes», aparecen sus ajustes con un lápiz ✎ para cambiar las clases, el motivo o la fecha, o eliminarlos.
- Las clases que traía de antes (clases iniciales) se cambian en «Editar ficha».

- **Fijo del grupo:** se le cobra cada clase automáticamente al terminar, aunque falte, salvo que le cubra un relevo (eso se marca pasando lista).
- **Relevo:** pertenece a un grupo, pero solo se le cobra la clase cuando viene. Cualquier alumno puede añadirse a la lista de otro grupo.
- **Ajustes:** desde la ficha del alumno se suman o restan clases con un motivo (por ejemplo, una clase que no hay que cobrarle).
- Saldo = clases pagadas + ajustes − clases cobradas.

## Gastos y balance

En *Pagos* hay cuatro pestañas: cobros, gastos (por categoría), balance y *Precios*, donde se cambian el nombre de cada tarifa y el precio del bono de 4 clases, el de 10 y la clase suelta. Los precios nuevos se aplican a los pagos que se registren después; los pagos ya hechos no cambian.

**El balance de cada mes cuenta clases, no cobros:** valor de las clases dadas ese mes − gastos del mes.

- Cada clase vale lo que costó en el bono que la paga (los pagos se gastan por orden, del más antiguo al más nuevo). Si alguien paga en diciembre clases que dará en enero, ese dinero cuenta en enero.
- Una clase dada y sin pagar también cuenta en su mes, al precio del último pago del alumno (o de su tarifa), y aparece aparte como «Pendiente de cobro».
- «De lo cobrado a lo ganado» explica la diferencia entre el dinero que entró y lo que valen las clases del mes. «A día de hoy» dice cuánto hay cobrado de clases sin dar y cuánto falta por cobrar.
- Los pagos que no son clases (material, por ejemplo) cuentan en el mes en que se cobran.
- Las clases que un alumno debía de antes de usar la app se suman en el mes en que se le dio de alta. Un ajuste que regala una clase le quita el valor a esa clase.

## Bajas de alumnos y grupos

- **Dar de baja** (desde la ficha o seleccionando varios en *Alumnos*): el alumno desaparece de las listas y no puede entrar en la app, pero sus pagos siguen en el balance.
- **Eliminar con todos sus datos:** borra también pagos, asistencia, pulsaciones y estadísticas. No se puede deshacer.
- **Eliminar grupo** (en *Alumnos* → filtro del grupo → *Editar grupo*): sus alumnos pasan a «Sin grupo» y las clases ya pasadas se conservan, así que los bonos no cambian.

## Marcador: partidos y juegos tácticos (hoja ANÁLISIS ESTADÍSTICO)

- **Juego táctico:** por defecto, 2 rondas a 15 puntos (se puede cambiar, y elegir si hay que ganar por 2). No hay sorteo: se elige qué pareja saca la primera ronda. En cada ronda saca siempre la misma pareja; en la siguiente, la otra (2, 4 o 6 rondas). Gana la pareja con mejor balance de puntos (ganados − perdidos) al terminar todas las rondas; si el balance es igual, empate. Sus estadísticas se guardan aparte de las de los partidos.
- **Punto doble:** antes de anotar el punto se pulsa «×2». En partido cuenta como dos puntos; si la pareja que lo gana iba 30-40, pasa a ventaja/40, y si pierde esa ventaja se vuelve a 40-40 con punto de oro. En juego táctico suma 2 al marcador.
- **Juego táctico 2 vs 1:** para clases con 3 alumnos. En cada ronda uno juega solo contra los otros dos y en 3 rondas todos juegan solos una vez (también 6). Se puede elegir que saquen los dos (alternando como en un tie-break) o el que está solo. Gana el mejor balance individual.
- **Saque en el juego táctico:** «Ataca una pareja» (saca siempre la misma pareja en la ronda y, entre compañeros, el saque va en modo tie-break: 1 punto el primero y 2 el otro, sin cambiar de pareja), «Saque tie-break» (1 punto el primero y después 2 cada jugador, alternando parejas) o «Saque clásico» (cada jugador saca un bloque de 4 puntos, como un juego). Así se registran los puntos al saque de cada persona.
- **Partidos y juegos tácticos por separado:** las estadísticas, medias por grupo y comparativas de los partidos son independientes de las de los juegos tácticos, porque sus winners y errores no son equivalentes (los juegos tácticos, sobre todo los 2 vs 1, provocan errores más localizados). Un interruptor «Partidos · Juegos tácticos · Conjunto» (en *Marcador*, en la ficha del alumno, en *Estadísticas* y en *Mis partidos*) elige qué ver. «Conjunto» enseña los dos en la misma pantalla, pero nunca mezclados: cada tabla de comparación (alumno frente a su grupo y la escuela, medias por grupo, parejas, «Corazón y táctica», mapa de calor) sale dos veces, una con los partidos y otra con los juegos tácticos, cada una con sus propias medias. Los 2 vs 1 no cuentan en «Parejas que mejor funcionan» porque no hay parejas fijas. La columna «FC en errores» de *Estadísticas* es solo de partidos.
- **Frecuencia cardíaca en winners y errores:** con los pulsómetros conectados (y cada uno asignado a su jugador) mientras se marca, en cada winner o error no forzado se anota la FC del jugador (media de los últimos 5 s). Si el pulso se grabó en otro dispositivo, se cruza por la hora al guardar su sesión. El informe del partido muestra, por jugador, la FC media en winners y en errores y cuántos hay en cada zona de FC, **cuánto tiempo pasó en cada zona** (de su grabación del pulsómetro, entre el primer y el último punto) y los **winners y errores por minuto** en cada zona («Win/min» y «Err/min»). Así se ve si muchos errores en una zona se deben solo a que pasó allí más tiempo; la app lo dice con una frase («el pico se explica sobre todo por el tiempo…» o «en esa zona se falla más de lo normal»). Para el tiempo hace falta que el pulsómetro se haya grabado con hora (con la app, como siempre); la ficha del alumno y *Mis partidos* suman todos sus partidos («Corazón y táctica») con la relación FC–error (correlación). «Exportar puntos (CSV)» saca cada punto con su FC para estudiarlo en Excel.
- **Informe por email:** al pulsar «Terminar partido» o «Terminar juego», cada jugador que sea alumno con email recibe sus datos, los de todos los jugadores, su comparativa, el mapa de calor, las claves del partido y, si hay FC, su corazón y juego con el tiempo y los errores por minuto en cada zona. Se puede reenviar con «Enviar informe por email» en el informe.
- El alumnado también puede registrar partidos desde su portal (por ejemplo, un familiar con su móvil). Aparecen en el marcador con «Registrado por».

- **Pista de marcaje:** los jugadores aparecen colocados en la pista tal como los ve quien marca, con sus botones de Winner y Error. Con «Mi posición» se elige desde dónde se mira (cualquiera de los dos laterales, con la pista en horizontal, o detrás de un fondo, con la pista en vertical); se recuerda para los siguientes partidos. Las parejas cambian de campo solas al empezar cada set y, si hace falta en otro momento, con «Cambiar lados».
- **Zona del golpe:** al marcar un winner o un error se ve la pista completa desde esa misma posición, con el lado de juego del jugador resaltado con su color y sus iniciales. Si se toca el lado del compañero, la app avisa, pero deja marcarlo. En 2 vs 1 se resalta todo su campo, porque el lado no es fijo.
- **Duración de los puntos:** es el tiempo entre un registro y el siguiente (incluye recoger la bola y sacar). Se ve en el marcador, en el informe (media, mediana, el más largo, quién gana los puntos cortos, medios y largos, y la duración en los winners y errores de cada jugador), en el email y en la exportación CSV. Las pausas de más de 90 segundos no cuentan. También sale en los partidos ya registrados.
- Cada punto se registra como winner o error no forzado de un jugador con su golpe (S, D, R, PD, PR, CP, VD, VR, B, RMP, RML), o como punto sin winner ni error.
- El marcador lleva sets, juegos, tie-break a 6-6, punto de oro o ventajas, saque y bolas de break.
- Sorteo con moneda, primer sacador y sacador de la otra pareja; el orden queda fijo en el set y se puede cambiar al empezar cada set. Las parejas cambian de lado en pantalla en cada set.
- En cada punto de oro la app pregunta qué jugador de la pareja que resta ha elegido restar. Si no se indicó, se puede completar o corregir después tocando el punto en «Últimos puntos». El informe del partido tiene una tabla «Puntos de oro al resto» (restados, ganados, perdidos y % por jugador) y el alumno ve sus totales en «Momentos clave».
- Estadística de saque y resto por pareja y por jugador.
- % ENF = errores del jugador / puntos perdidos por su pareja. % WIN = winners del jugador / puntos ganados por su pareja.
- Índice win = media de % puntos de oro ganados y % roturas conseguidas.
- En *Mis partidos* el alumno ve sus estadísticas agrupadas en Resultado, Ataque, Errores no forzados, Saque, Resto y Momentos clave, cada una comparada con su grupo y con la escuela; su perfil de golpes, su evolución partido a partido y una tabla con cada pareja con la que ha jugado.

## Mis partidos (solo administrador)

Los partidos que juega Andrés, con quién, contra quién, dónde, de qué lado y con qué resultado. No se mezclan con el *Marcador* ni con las estadísticas del alumnado, y ningún alumno los ve.

- **Registrar partido:** el resultado se marca tocando los juegos de cada set (el tercero puede ser un súper tie-break). Se puede dejar sin terminar. Opcional: sensaciones de 1 a 5 (juego, físico, cabeza), golpes que dieron o costaron puntos y notas.
- Los nombres se escriben una vez: después los sugiere y reconoce aunque se escriban sin tildes.
- **Resumen:** porcentaje de victorias, racha, evolución y «Qué dicen tus partidos», que solo compara cuando hay partidos suficientes (a partir de 4).
- **Historial**, **Con quién y dónde** (compañeros, rivales, clubes, lado, tipo y día) y **Mi juego** (primer set, tercer set, tie-breaks, remontadas, golpes y sensaciones).

## Pools (solo administrador)

En *Pools → Organizar un pool* se elige a la gente (alumnado e invitados), el formato, las pistas y cómo se puntúa. La app propone el número de rondas y calcula la duración aproximada.

| Formato | Cómo funciona |
|---|---|
| Americano | Cambias de pareja en cada ronda y los puntos son individuales. Con 8, 12, 16, 20 o 24 personas (y con 5, 13, 17 o 21, descansando una), si se usan todas las pistas y todas las rondas, nadie repite pareja y se juega dos veces contra cada persona |
| Americano mixto | Igual, pero cada pareja es siempre una mujer y un hombre |
| Mexicano | Desde la segunda ronda, los partidos salen de la clasificación: 1.º y 4.º contra 2.º y 3.º (o 1.º y 3.º contra 2.º y 4.º) |
| Parejas fijas | Liguilla de una o dos vueltas, con semifinales y final opcionales |
| Pozo (rey de la pista) | Quien gana sube de pista y quien pierde baja; con parejas fijas o cambiando en cada ronda |
| Pozo en dos partes | Dos pozos seguidos por parejas y por tiempo (45 min cada uno, se puede cambiar). En la primera parte las parejas mezclan niveles; en la segunda son de nivel parecido |

**Crear, editar y dar comienzo.** «Crear el pool» lo guarda en *Preparados* sin empezarlo, aunque falte gente. Al entrar se puede cambiar todo (personas, niveles, formato, pistas, parejas, nombre y fecha) y se guarda solo. «Dar comienzo al pool» hace los partidos. Mientras no haya resultados, «Volver a la preparación» permite cambiarlo todo otra vez; después, «Editar nombres y niveles».
- Se puede escribir el nivel detrás del nombre («Lola 4, Manu 2») o pegar una lista de WhatsApp con una persona por línea.
- **Nadie recibe avisos** al crear, editar ni empezar un pool: solo lo ve el administrador.
- **Inscripciones**: el botón de arriba del pool abre la lista de participantes para marcar quién ha pagado. Se puede usar antes de empezar, durante el pool y al terminar. Es solo una lista de control: **no entra en *Pagos* ni en el balance mensual**.

**Pozo en dos partes, paso a paso:**
1. Al prepararlo, pon a cada persona su **nivel de 1 a 5**: con él la app mezcla las parejas de la primera parte y agrupa las de la segunda. Las de **las dos partes** se ven y se cambian a mano tocando dos nombres.
2. «Empezar» pone en marcha el reloj de la parte. No se para al rotar y sigue contando aunque se recargue la página.
3. Cuando una pareja llega a 5 juegos (o a los que se elijan), «¡5 juegos! Parar y rotar»: suena un pitido, se toca la pareja que va ganando en cada pista (sin apuntar juegos) y la app dice quién va a cada una. Quien va ganando sube hacia la pista 1 y quien va perdiendo baja. Si una pista va empatada, se juega un punto de oro.
4. «Parejas de la segunda parte» permite retocarlas mientras se juega la primera. Al empezarla, el reloj vuelve a los 45 minutos.
5. Gana cada parte la pareja que acaba ganando en la pista 1. Cada parte tiene su clasificación y su podio.

- **Puntuación:** puntos a repartir (16, 20, 24 o 32), primero en llegar, set corto o por tiempo, con cronómetro y pitido.
- **Parejas:** por sorteo, igualadas por nivel, mixtas o cambiándolas a mano.
- **Descansos** por turnos. Quien descansa puede sumar su propia media para no salir perjudicado.
- Si se corrige un resultado y la ronda siguiente aún no se ha jugado, se vuelve a calcular sola.
- La ronda y la clasificación se envían por WhatsApp. Si alguien se va, *Cambiar nombres o sustituir a alguien* conserva los puntos de su sitio.
- Si se corta la conexión, los resultados se quedan en el dispositivo y se suben solos cuando vuelve.

## Estadísticas

Pestaña *Estadísticas* con todos los datos de la temporada, para la **escuela**, un **grupo** o un **alumno**:
- **Escuela y grupo:** cifras clave (asistencia media, sesiones y horas de pulsómetro, FC media y carga, RPE, golpeos, partidos y juegos tácticos, % winners y errores), gráfico semana a semana de golpeos y carga, tabla de alumnos que se ordena tocando cada columna, comparación entre grupos (en la escuela), golpeos por tipo de golpe, FC por actividad, corazón y táctica y mapa de calor de todo el conjunto.
- **Alumno:** sus cifras, su evolución de FC, comparativas con su grupo y la escuela (pulsómetro y partidos/juegos tácticos/conjunto), FC por actividad, golpeos, corazón y táctica, mapa de calor y perfil de golpes. Tocar un alumno en la tabla abre sus estadísticas.

## Pulsómetros: grupo y aviso de grabación

- Al preparar la sesión se elige el **grupo** (sale el que tiene clase a esta hora). Sus alumnos aparecen ordenados de **menos a más grabaciones** esta temporada; tocando uno se le asigna el siguiente sensor libre. En la lista de cada sensor también se ve el nº de grabaciones entre paréntesis.
- **Aviso:** si una clase empezó hace más de 5 minutos (según la hora del grupo) y no se está grabando, sale un aviso rojo arriba (también en pantalla completa) que dice si hay pulsómetros conectados sin grabar, con botón para empezar a grabar o ir a *Pulsómetros*. «Hoy no se graba» lo quita para esa clase. Funciona con la app abierta en ese dispositivo.

## Frecuencia cardíaca por actividad

La grabación empieza siempre por el calentamiento (la primera tarea de calentamiento del diseño de hoy o, si no hay diseño, «Calentamiento»). Mientras se graba en *Pulsómetros* (también en pantalla completa) se elige la actividad en curso: las tareas del diseño de la sesión de hoy o un tipo genérico (calentamiento, técnica, táctica, partido, físico, vuelta a la calma, pausa). «Siguiente actividad» pasa a la siguiente tarea del diseño. Si se olvidó cambiarla, se corrige después con la gráfica.

**Marcar las partes de la sesión sobre la gráfica.** Las gráficas de todas las grabaciones están en *Pulsómetros* → «Gráficas», en la clase (*Clases* → «Gráfica de FC») y en la ficha de cada alumno (*Sesiones registradas* → «Ver gráfica»). Al abrir una, cada parte tiene su principio y su final: se arrastran los dos tiradores sobre la gráfica, se escriben los minutos o se ajusta de 10 en 10 segundos con − y +. «Añadir parte» ocupa el primer hueco libre (o divide en dos la parte elegida) y propone la siguiente tarea del diseño. Lo que queda en gris no cuenta en ninguna parte. Se guarda para todos los alumnos de esa grabación.

Con eso salen los minutos, la FC media y máxima, el tiempo en zonas 4-5 y la carga de cada actividad: en la ficha del alumno y en *Mi corazón* («Frecuencia cardíaca por actividad», con su evolución por sesión), en cada tarea del diseño («Real: 18' · FC 76 %») y en el email de la sesión.

En pantalla completa el nombre y el % se ajustan al tamaño de cada recuadro para leerlos de lejos en una tablet pequeña.

## Esfuerzo percibido (RPE) tras la sesión

Al pulsar «Finalizar y guardar» en *Pulsómetros*, se abre una pantalla personal para cada alumno registrado («Pasa el móvil a Lucía»): toca un número del 1 al 10 (escala de Borg CR-10 de Foster) y pasa al siguiente. Se puede saltar a alguien o terminar sin valorar. Con la RPE se calcula la carga de la sesión de Foster (sRPE = RPE × minutos). El resumen por email sale después, con su RPE; el diseño de la sesión muestra la RPE real media frente a la objetivo; *Mi corazón* puede dibujar la RPE y la carga sRPE; y en la ficha del alumno se puede añadir o corregir la RPE de cada sesión.

## Mapa de calor

Al marcar un winner o un error, antes del golpe se puede tocar (opcional) la zona de la media pista desde la que se golpeó: red, media pista o fondo, en el lado de revés o de derecha. El informe del partido y el email muestran **un único mapa para todos los jugadores**: la pista entera, con la pareja 1 (o el dúo) abajo, la pareja 2 (o el solitario) arriba y la red en medio. Cada jugador tiene **sombreado su lado** con su color y un borde propio (continuo, discontinuo, de puntos o doble), y sus golpes llevan sus **iniciales**: ✓ winners y ✗ errores, más intensos cuantos más golpes. El lado sale de la posición en la pareja (el primero de cada pareja juega en la derecha y el segundo en el revés); en los 2 vs 1, del lado desde el que más golpea cuando está en el dúo, y el solitario ocupa toda su media pista. Debajo, cada jugador con su lado y qué parte de sus golpes salen de él. En el email el mapa está hecho con tablas de colores, que es lo que se ve bien en Gmail. La ficha del alumno, *Estadísticas* y *Mis partidos* suman todos sus partidos (y aparte, sus juegos tácticos). La zona también sale en «Exportar puntos (CSV)».

## Unir sesiones de pulsómetro

Si un pulsómetro se queda sin batería y se sigue con el móvil, al finalizar la grabación la app avisa de que el alumno ya tiene una sesión hoy y ofrece **unirlas**: se suman minutos, zonas y calorías, la media se pondera y el máximo es el mayor. También se pueden unir sesiones ya guardadas desde la ficha del alumno marcando dos o más del mismo día (se borran las originales, con confirmación).

## Cálculos de pulsómetro (hoja GESTIÓN ESCUELA)

- FC máxima teórica: 220 − edad.
- Zonas: Z1 50–60 %, Z2 60–70 %, Z3 70–80 %, Z4 80–90 %, Z5 90–100 %.
- Índice de recuperación: %FC máxima − %FC media.
- eTRIMP (Edwards): minutos en Z1 × 1 + … + Z5 × 5.
- Calorías: ecuación de Keytel et al. (2005).

## Animaciones

- Al cambiar de pantalla, los bloques entran escalonados y las cifras principales cuentan hasta su valor.
- Pulsómetros: el % sube o baja de forma continua, una flecha indica si la frecuencia está subiendo o bajando, el corazón late al ritmo real, un medidor de fases marca la posición dentro de la zona y, al cambiar de fase, una onda del color de la nueva zona recorre la tarjeta.
- Marcador: los números giran al cambiar, la fila de la pareja que gana el punto se ilumina y hay celebraciones al ganar un juego, un set o el partido. En el punto de oro el marcador pasa a modo dorado y se resalta la pareja que resta.
- Si el dispositivo tiene activado «reducir movimiento», las animaciones se desactivan.

## Protección de datos

La frecuencia cardíaca es un dato de salud (art. 9 RGPD): la ficha recoge el consentimiento (y el tutor en menores). Cada alumno solo puede leer sus propios datos; las comparativas con el grupo se calculan sobre datos anónimos. Para los informes con Gemini solo se envían porcentajes y medias, sin nombre, edad ni contacto. En el plan gratuito de la API de Gemini, Google puede usar lo que se le envía para mejorar sus productos.
