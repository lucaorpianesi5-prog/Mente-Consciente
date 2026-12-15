# Mente Consciente — contexto para Claude

App de gestión para **Luca**, entrenador personal (único desarrollador y quien decide producto). La usa él (alumnos, agenda, cobros, finanzas, planes de fuerza) y sus alumnos (portal propio). Publicada en GitHub Pages desde `main`.

**Leé al empezar:** este archivo y `PENDIENTES.md` (lo abierto: bugs, features, decisiones). **No leas `HISTORIAL.md` entero** (85 KB de changelog): buscá ahí con grep solo cuando necesites el porqué de algo ya hecho.

## Cómo trabajar con Luca
- **Antes de modificar la app, proponé el cambio y esperá que Luca lo confirme** (pedido de Luca, 12/12). Preguntas o análisis sí; tocar `index.html`/proxy, solo con su OK.
- Escribile en **español rioplatense**, claro y sin jerga técnica; decile qué cambia para él y qué tiene que hacer.
- Usa mucho el **celu** y a veces no tiene compu: las instrucciones (Apps Script, Sheets, instalar) tienen que servir en el teléfono, o avisale que conviene la compu.
- Cuando dice **"mostrame cómo quedaría"**: maqueta (HTML suelto → captura con Playwright) **antes** de tocar `index.html`. Aplicá cuando lo confirma.
- Ante una ambigüedad que cambia datos o el formato de sus planillas, preguntá antes (p. ej. "RER" resultó ser RPE).
- **Versión**: en cada cambio que se publica, subí `VERSION_APP` (index.html, "1.1 · dd/mm/aaaa"); si tocás el proxy, también `VERSION_PROXY` (portal-proxy.gs). Se ven al pie de Mi perfil, en la barra lateral y en el portal: así Luca confirma que el celu ya tiene lo último. Después del push a `main`, chequeá que el deploy de Pages haya terminado bien (`gh api repos/lucaorpianesi5-prog/mente-consciente/actions/runs?per_page=1`); si falló por un error de GitHub, relanzalo con `rerun-failed-jobs`.
- Al terminar un cambio: commit, push a la rama de la sesión **y a `main`** (así se publica; Luca lo pidió así en esta etapa), y anotá en `HISTORIAL.md` (y en `PENDIENTES.md` lo que quede abierto).
- No inventes funciones que los datos no soportan (p. ej. "actualizado hace X" en el Mapeo: no hay historial).
- Protocolo de roles (Diseño, Programación, Auditoría…): `protocolo-trabajo-mente-consciente.md`. Si Auditoría no está disponible, Luca puede pedirte que hagas ese rol: informe con hallazgos por severidad, archivo/función, y corregí.

## Arquitectura
- **Un solo archivo**: `index.html` (~8.800 líneas: CSS, HTML y JS juntos). Sin build, sin dependencias, sin backend propio. `sw.js` + `manifest.webmanifest` = app instalable (PWA).
- **Datos**: un Google Sheet (`SHEET_ID`) leído/escrito con la API de Sheets usando el **OAuth del entrenador** (solo `ALLOWED_EMAILS`). Google Calendar para los turnos.
- **Portal del alumno**: misma `index.html` en modo portal. Los datos vienen de un **Apps Script** (`apps-script/portal-proxy.gs`, `PORTAL_API_URL`) que corre con la cuenta de Luca y filtra por el token del alumno. Ese archivo **no se despliega solo**: Luca lo pega en Planilla → Extensiones → Apps Script y publica con *Implementar → Administrar implementaciones → lápiz → Nueva versión* (**nunca** "Nueva implementación": cambia la URL). Si lo modificás, mandale el archivo completo.
- El portal detecta lo que soporta el proxy publicado: `perfilEditable` (entrevista inicial), `planPortal` (Fuerza/Mapeo en la app), `entrevista2` (entrevista ampliada, columna X), `terminarDia` ("Terminé el día" para online), `nutri` (seguimiento de Nutrición en la app), `favoritas` (comidas favoritas del alumno), `rirPortal` (RIR que marca el alumno online) y `version`. Si no vienen, cae al comportamiento anterior.
- **Versiones publicadas (15/12):** App **1.26** · Proxy **1.6** (Luca ya lo publicó: auditoría del 14/12, pestaña de Fuerza sin #gid y fecha de RirPortal). El portal, Mi perfil y la barra lateral muestran las dos (la app del entrenador consulta la del proxy al sincronizar, `_proxyVersionConsultar`).
- Las planillas de **Fuerza** y **Mapeo** de cada alumno son archivos aparte de Luca (links en Alumnos Q y U).

## Mapa de `index.html` (buscá los marcadores con grep)
CSS: temas `NOCTURNO`/`CALMA` (variables `--…`; la ficha, el portal y el visor usan `--pd-…`), luego bloques por pantalla (`FICHA REDISEÑADA`, `ALUMNOS`, `MI PERFIL`, `FINANZAS (rediseño)`, `PORTAL PÚBLICO`, `Bloques del portal`, `Entrevista`, `Fuerza v2`, `Mapeo v2`, `MOBILE`).
JS (marcadores `// ──` y `// ══`): `CONFIG` (incluye `VERSION_APP`) · `PORTAL PÚBLICO` · `Instalar como app` · `BLOQUES COMPARTIDOS` (portal + Mi perfil) · `ENTREVISTA INICIAL` · `SESIÓN PERSISTENTE + CACHÉ` · `SHEETS API` · `CARGAR DATOS` · `GUARDAR ALUMNO` · `NAVEGACIÓN` · `DASHBOARD` (`renderDashboard` → `RESUMEN COMPU`: `renderResumenCompu`, compu y celu; entre semana Hoy (+ "Online · hoy") / Para atender / Cómo viene el proyecto; sábado y domingo Planes para actualizar) · `ALUMNOS` (ficha: `verAlumno` → `_fcCabecera`, `_fichaHoy`, pestañas `_fvVerTab`, hoja Datos `abrirDatosFicha`; Seguimiento `_SG_CHIPS`/`renderHistorial`) · `OBJETIVOS`/`MOLESTIAS` · `FINANZAS` · `NUTRICIÓN` · `GOOGLE CALENDAR` · `AGENDA` · `COBROS`/`VENCIMIENTOS` · `MI PERFIL` · `PLAN DEL ALUMNO` (visor Fuerza/Mapeo; `PLAN DEL DÍA`: `planDia`, `abrirArmarDia`, `planVista.modo` elegir/dia) · `FUERZA (v2)` · `MAPEO (v2)` · `Eventos de la vista` · `NUTRICIÓN (seguimiento semanal)` (`nutriParse`, `abrirNutri`, `#nutri-vista`, portal y Luca).

Navegación: `showPage(id)`; barra inferior Resumen · Agenda · **Yo** (brote, centro) · Finanzas (Cobros + Inversión) · Alumnos (Alumnos + Nutrición). `_navDe()` decide qué ítem se resalta. En la compu, barra lateral de íconos (72 px). El botón "+" solo aparece en Alumnos/Nutrición.

## Modelo de datos (pestañas del Sheet)
| Pestaña | Columnas |
|---|---|
| **Alumnos** A:X | A id · B nombre · C horario (`Día:hora\|…`) · D días (`Lunes\|…`) · E frecuencia · F monto · G objetivos (una línea JSON por ítem `{texto,categoria,estado,fecha[,origen]}`) · H molestias (`{texto,zona,estado,fecha[,origen]}`) · I estado (activo/pausado/inactivo) · J teléfono · K fechaNac `dd/mm/aaaa` · L estatura · M pesoInicial · N pesoActual · O historialFis · P tieneNutri · Q **Fuerza** (link) · R nutriDrive · S **portalToken** · T diaPago (`día` o, si Luca corrió el vencimiento, `día|vencimiento dd/mm/aaaa|corrido el dd/mm/aaaa`: el vencimiento fijado vale mientras el último pago sea de ese día o antes; leer con `_diaPagoInfo`/`_diaPagoDia`) · U **Mapeo** (link, con `#gid`) · V email · W modalidad (`online` o vacío = presencial; online = sin días ni horario, fuera de Agenda/Calendar) · X **entrevista** (JSON que escribe el alumno desde el portal; Luca solo la lee y editar el alumno la conserva) |
| Cobros A:G | mes `yyyy-mm` · alumnoId · estado · fecha · bono · fechaBono · monto (bono/fechaBono: ya no se cargan desde la 1.26; los viejos se ven solo lectura y siguen sumando en Finanzas) |
| Seguimiento A:F | alumnoId · fecha · texto · id · chips (`\|`) · origen |
| Nutricion / NutricionCobros | clientes · pagos por mes |
| Gastos A:D | id · mes `yyyy-mm` · descripción · monto |
| Ahorros A2:B2 | saldo inicial (config de Inversión) |
| Asistencias A:E | alumnoId · fecha `dd/mm/aaaa` · tipo (`asistencia`/`recuperacion`/`dia`) · D día del plan terminado (`Mes 2 · Día 1 · Semana 3`) · E origen (`portal` = fila creada por el alumno online desde el portal, `portal-dia` = le sumó el día a una asistencia de Luca; vacío = Luca). La app lee A:D. |
| Perfil | clave/valor de Mi perfil (se crea sola) |
| PlanDia A:D | **una fila por persona**: id · fecha `dd/mm/aaaa` · ejercicios JSON `[{n nombre, h pestaña, f fila, ok}]` · actualizado. Plan del día armado desde el Mapeo (se crea sola); "Terminé el día" escribe D=`Plan del día` en Asistencias |
| Listos A:D | **una fila por alumno**: id · ciclo (`mes n\|id planilla`) · marcas JSON `{"día-semana":[índices]}` · fecha. Cambia el ciclo → se reemplaza (se crea sola) |
| Frases | frases del portal |
| Revisados A:D | **oculta**; lo que Luca tildó (✓) en el Resumen: alumnoId · tipo (`plan`/`entrevista`) · clave (plan: `lunes\|mes\|sN` o `mes\|ultima`; entrevista: su fecha) · fecha (se crea sola) |
| RirPortal A:F | RIR que marcó el alumno online desde el portal: alumnoId · fecha · id planilla Fuerza · fila · columna (0-based) · RIR (la crea el proxy; la app la lee para "marcado por…") |
| Biblioteca / Progresion_* / Config | ya no se leen (desde 24/11); Luca las puede borrar |

Ids especiales en el visor: `MI_ID='__yo'` (mi propio plan), `PORTAL_ID='__portal'` (plan del alumno, solo lectura).

**Planilla de Fuerza** (formato estricto, ver `planParseFuerza`): A1 "Mes N"; fila 1 desde E "Semana 1/2/…" cada 3 columnas; por día una fila "Día N | Ejercicios | R x 3S | RIR | KG…"; ejercicios con B bloque, C letra, D nombre. Los valores de una semana pueden venir **cargados de antemano** (planificación): "listo" = solo lo que se marca, nunca lo cargado. Luca carga cada semana el fin de semana anterior: la **semana activa** es la última con algún "R x 3S" cargado (`planSemanaActiva`) y no se puede ir a las siguientes. Filas **fijas** (no se tildan): las de los bloques Activación y Movilidad, por nombre (Core sí se tilda).
**Planilla de Nutri** (Alumnos R, "Template - Nutri"): pestaña Track con títulos Fecha · Etapa del día · Comida · Kcal · Proteína · Carbohidratos · Grasas · Fibra · Alcohol (se reconocen **por el título**, `_nutriCols`, igual en el proxy), 4 filas por día con la fecha en la primera; pestaña Datos con los objetivos ("Kcal óptimas"… con el valor debajo) y "Notas…". El alumno escribe solo Comida/Alcohol (proxy, mientras no haya kcal o la comida empiece con ⭐); Luca, los macros (de PULSO) desde la app. Pestaña **Favoritas** (la crea el proxy): Comida · Etapas (`Desayuno|Merienda`) · Kcal · Proteína · Carbohidratos · Grasas · Fibra · Fecha; salen solo de comidas revisadas por Luca. "⭐ A + B" en Comida = cargada por el alumno con favoritas (macros sumados por el proxy, completa); "⭐ A (N kcal) + algo" = sin macros, pendiente para Luca. Mientras tenga la ⭐ el alumno la puede corregir; cuando Luca guarda macros desde la app, la ⭐ se va (revisada).
**Planilla de Mapeo**: títulos (Ejercicio, Reps, KG; opcionales Enfoque, Patrón, Elemento — este último no se arrastra a las filas siguientes) en cualquiera de las primeras 10 filas; varias pestañas; las que no tienen esos títulos se ven como tabla de solo lectura.

## Reglas de código (no negociables)
- Todo dato que se pinta pasa por `escaparHTML()`. Íconos con `ic('nombre')` (sprite `<symbol id="i-…">`).
- Fechas: strings `dd/mm/aaaa`; "hoy" con `_hoyISOLocal()`/`toLocaleDateString('es-AR')`, **nunca** `toISOString()` (UTC). IDs con `crypto.randomUUID()`.
- No escribir si los datos no están frescos o la sesión venció: `_escrituraPermitida()` (lo chequean `sheetsUpdate/Append`). Si una escritura falla, `_escribirSheets` → `_trasFalloEscritura()` marca los datos como no frescos y relee la planilla (las funciones cambian la memoria antes de escribir: así lo que se ve vuelve a ser lo guardado).
- Lecturas en `RANGO` sin fila final (`'Asistencias!A2:D'`), así no hay tope. Los `_WRITE` de `sheetsReplaceRange` sí la llevan: no achicar la grilla de esas pestañas.
- Escribir **por fila**, no reescribir rangos enteros. `guardarFilaAlumno()` hace fusión de 3 vías contra `_alumnoBase` (el alumno también escribe su fila desde el portal).
- Pestañas nuevas del Sheet: crearlas solas con `_crearPestana()` y tolerar que no existan al leer (no marcar fallo de sincronización).
- Proxy: `doGet` solo lee y filtra por token; la única escritura es `accion:'perfil'` (campos K/L/M/N + ítems `origen:"entrevista"` de G/H + columna X con la entrevista ampliada, validada contra `ENT_VALIDAS`, que tiene que coincidir con `ENT_OP` de index.html). Además, solo para alumnos online (W), `terminarDia`/`deshacerDia` (`terminarDia_`): valida Mes/día/semana contra SU planilla de Fuerza (semana cargada), escribe solo filas de ese alumno en Asistencias con E=`portal`, y deshacer solo lo suyo del mismo día; y `rir` (`guardarRir_`): solo la celda RIR de un ejercicio de la semana activa en SU Fuerza; cambiar solo lo que marcó él ese día (pestaña RirPortal). Nutrición: `comida`, `favorita`, `quitarFavorita` (ver Planilla de Nutri). Nunca devolver datos de otro alumno ni pestañas ajenas.
- Cambios de esquema retrocompatibles (líneas viejas en texto plano, columnas que faltan, proxy viejo).
- Lo que Luca decidió no tocar (estado global, `onclick` inline, re-render por `innerHTML`): ver `PENDIENTES.md`.

## Cómo probar (entorno de Claude en la nube)
- **Con datos reales** (lo que más sirvió): bajar la planilla con el conector de Google Drive (`download_file_content`, exportando a xlsx) al **scratchpad**, convertirla con openpyxl al formato `{ 'Alumnos!A2:V': filas, … }` y pasarla a `simularSheets`. Lo mismo con las Fuerzas/Mapeos (`planillas: { id: [{id, title, filas}] }`). **Nunca** commitear esos datos (el repo es público). `script.google.com` está bloqueado desde acá: el proxy se prueba con una imitación de Apps Script (stubs de SpreadsheetApp, etc.) evaluando `portal-proxy.gs` en Node.
- El simulador del arnés responde como Sheets: filas puntuales (`A7:X7`), columnas que no empiezan en A (`D2:D`), `ranges=` de una o varias pestañas, celdas con fórmula (`{t, f}`) y guarda las filas de un `append`.
- **Arnés**: `node herramientas/arnes.js` → chequea sintaxis de `index.html` y del proxy y recorre las pantallas del entrenador buscando errores de JS. En otros scripts: `require('./herramientas/arnes.js')` → `simularSheets`, `abrirEntrenador`, `abrirPortal` (ver comentarios del archivo).
- Abrí la app por `file://` (levantar un servidor local está bloqueado en este entorno). No hay login real: se inyectan datos y se simulan Sheets y el proxy con `page.route`.
- Scripts largos (Python/JS) escribilos con la herramienta de archivos en el scratchpad y ejecutalos; los heredocs complejos en bash los frena el chequeo de seguridad.
- Capturas para Luca: viewport 390×844 (celu), `deviceScaleFactor: 2`; probá los dos temas cuando toques colores.
- Verificá también en 1366 px (compu) si tocás layout.
- Los scripts de prueba de cada sesión viven en el scratchpad y **se pierden**: reconstruirlos con este patrón. Planilla real → xlsx (Drive) → JSON con openpyxl → `simularSheets`/`abrirPortal` (para Nutri, `planes.nutri = {track:{hoja,filas}, datos, favoritas, hoy}`; el arnés ya responde `plan=nutri`). Proxy → `vm.runInContext(portal-proxy.gs)` con stubs mínimos: `SpreadsheetApp.openById` (libros con `getSheets/getSheetByName/insertSheet`), hojas con `getRange(r,c,nr,nc).getDisplayValues/setValue(s)/setNumberFormat`, `getLastRow/Column`, `deleteRow`, `appendRow`; `CacheService`, `LockService`, `Utilities.formatDate` (fijar "hoy"), `Session`, `ContentService`. Fecha simulada en Playwright: `addInitScript` que reemplaza `Date`.
- Para compartir la foto (Nutrición): en Android + WhatsApp, Compartir con foto **y** texto pierde la foto → se manda solo la foto con el texto escrito encima (canvas). `navigator.share` necesita un toque del usuario en ese momento (no llamarlo en el `onchange` de la cámara).
