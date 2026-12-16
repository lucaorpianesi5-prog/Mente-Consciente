# PENDIENTES — Mente Consciente

Este archivo vive en la raíz del repo (junto al `index.html`) y es la única fuente de verdad sobre bugs, features y decisiones **abiertas**. Lo ya hecho está en `HISTORIAL.md`. Se actualiza a mano o pidiéndole a cualquier chat que proponga la edición — pero el archivo en sí se guarda con Git, no en la memoria de ningún chat puntual.

---

## Estado al 15/12 (fin de la sesión de auditoría del 14–15/12)
- Publicado: **App 1.28 · Proxy 1.6** (Luca ya publicó el proxy 1.6).
- En esa sesión (detalle en HISTORIAL, 14/12 y 15/12): auditoría completa y sus arreglos (fechas de pago, alumno nuevo, Calendar, macros de Nutrición, eliminar alumno completo), **Correr vencimiento** (1.25), bonos fuera (1.26, los viejos solo lectura), **la app se actualiza sola** (1.27), **Nutrición sin página** (manzana en Alumnos y cobro en Cobros → Por mes, 1.28), limpieza de código sin uso y de nombres de alumnos en el repo.
- Para que Luca confirme en el celu: que diga App 1.28; probar Correr vencimiento y registrar un cobro de Nutrición en Cobros → Por mes. Opcional: borrar la pestaña **Nutricion** de la planilla (vacía; **no** NutricionCobros).
- **Regla (12/12): antes de modificar la app, proponer y esperar el OK de Luca.**
- Online: 3 alumnos (columna W; portal con "Terminé el día" y RIR). Nutrición: 1 alumno (también entrena con Luca).
- Próximo paso acordado: preguntarle al alumno online que pidió leer mejor la Fuerza si la **etapa 1** (03/12) le alcanza. Si no, etapa 2 = **modo gimnasio** simple (solo portal; la maqueta del 03/12 quedó en el scratchpad de esa sesión y se perdió, este es el diseño acordado): al tocar "▶ Modo gimnasio" abre directo el día que se está mirando (sin pantalla previa); un ejercicio por pantalla con el nombre grande y cuadros enormes de reps y kg (el RIR **no** es meta: se marca al final con el mismo selector 0–4+ de la etapa 1); 3 botones grandes Serie 1·2·3 (sale de "R x 3S") que se tildan solo en el celu y arrancan el descanso de 1:30 solo; "‹" / "Siguiente ejercicio ›" y puntitos arriba para saltar a cualquier ejercicio (cada alumno elige con qué sigue, según los elementos libres: no avanzar solo al de abajo); Activación al entrar y Movilidad al final; al terminar, "Terminé el Día N". Se analizó y descartó por ahora: cuestionario sueño/estrés/energía, versión liviana y armado de circuitos por el alumno. En pausa por decisión de Luca: cuestionario sueño/estrés/energía, versión liviana (mitad de peso) y armado de circuitos por el alumno; si vuelven, desde la planilla de Luca. Descansos personalizados (hoy 1:30 fijo): a pensar. Ver si el alumno usa el botón de descanso del portal.
- Opcional para Luca: cargar sus datos en Mi perfil (solo los ve él).

## Estado al 16/12 (fin de la sesión de escritorio del 15–16/12)
- Publicado: **App 1.31 · Proxy 1.6**. En esta sesión: Alumnos en la compu (1.29), ventana del alumno nueva + Cobros → Precios (1.30), Alumnos en el celu y el "+" que quedaba en Resumen (1.31). Detalle en HISTORIAL.
- **Luca trabaja en dos sesiones**: una para lo de **escritorio** (compu, 1366 px) y otra para lo del **celu** (390 px). Ojo con pisarse: las dos tocan `index.html`; antes de publicar, `git fetch` y partir de lo último de `main`, y subir `VERSION_APP` por encima de la última publicada.

## Resumen más liviano (1.32) y botones con relieve (1.33), 16/12
- Que Luca lo pruebe en el celu (que diga App 1.32): marcar una asistencia (baja a "Ya vinieron"), tocar la línea y Deshacer, Datos faltantes plegado, proyecto plegado. Probado solo con datos de prueba.
- Relieve leve en los botones de toda la app (1.33): que Luca lo mire en el celu (que diga App 1.33), también en el portal de un alumno.
- Sugerencia que quedó para más adelante: marcar la asistencia y el día del plan en un solo paso.

## Cobros → Cuotas (1.34, 16/12) — hecho para compu y celu
- El diseño de Cobros de la compu que esperaba el OK quedó hecho en la 1.34 (la sesión del celu lo hizo para los dos tamaños): **no rehacerlo**.
- Que Luca lo pruebe con sus datos (que diga App 1.34): registrar un pago, deshacerlo, Nutrición, Correr vencimiento desde el ⋯.
- Mejoras (1) ✓ Pagó del Resumen → formulario de Cuotas y (3) último pago en el ⋯: hechas en la 1.35. (4) varias cuotas juntas: descartada por Luca (las registra de a una).
- **Idea a futuro** (Luca: "por ahora no me sirve"): botón de WhatsApp en Deben con mensaje de recordatorio de la cuota.
- **Historial (1.35)**: Luca dijo que "tiene potencial, habría que ver si realmente lo uso". En unas semanas preguntarle si lo usa; si no, simplificarlo o sacarlo. Probado solo con datos de prueba.
- El CSS viejo de las tarjetas de Vencimientos (`.venc-card`, `.venc-resumen`, `.venc-correr`…) quedó sin uso salvo lo que use el portal/ficha: revisar y limpiar.

## Alumnos (1.29) y ventana del alumno + Precios (1.30, 15/12)
- Que Luca cargue sus precios en Cobros → Precios y pruebe la ventana del alumno (que diga App 1.30). Probado solo con datos de prueba, no con la planilla real.
- Alumnos en el celu (1.31): que Luca lo pruebe con sus datos (que diga App 1.31).

## Abierto tras la 1.19 (14/12)
- Que Luca pruebe en el celu: Plan del día (suyo y de un alumno), la ficha nueva y el Seguimiento. Mirar que los títulos fijos del Mapeo se vean bien en iPhone.
- **Plan del día, etapa 2**: para los alumnos online desde el portal; y planes con nombre (guardar varios, p. ej. "Tren superior").
- Armonizar **Mi perfil** con la ficha nueva (cabecera y bloque Hoy).

## Bugs activos

- [ ] IDs de Google (`CLIENT_ID`/`SHEET_ID`/`CALENDAR_ID`) hardcodeados sin forma de rotar sin redeploy — auditoría del 09/07 (SEGURIDAD/MEDIO, riesgo aceptado por ahora) — no requiere backend propio hoy; se resuelve solo si/cuando se migre a uno (ver nota en "Login de alumno por email", Features planificadas)
- [ ] Estado global disperso sin encapsulamiento (variables `let` a nivel de script) — auditoría del 09/07 (MANTENIBILIDAD, refactor grande) — decisión de Luca: no tocar. Arreglarlo de verdad implica modificar casi todas las funciones del archivo sin ningún test automático que confirme que no se rompió nada; el beneficio es solo prolijidad interna, sin bug real asociado. Reconsiderar solo si se suma otro programador al proyecto o se migra a backend.
- [ ] Patrón de `onclick` inline pervasivo en vez de `addEventListener` — auditoría del 09/07 (MANTENIBILIDAD, refactor grande) — decisión de Luca: no tocar. Mismo riesgo que el estado global (cientos de puntos a cambiar sin tests), sin bug real detrás. Reconsiderar solo si en algún momento hace falta una política CSP estricta.
- [ ] Re-render completo vía `innerHTML` en cada actualización de estado (`renderCobros`, `renderFinanzas`, …) — auditoría del 09/07 (RENDIMIENTO/BAJO, refactor grande) — decisión de Luca: no tocar. La propia auditoría ya marcaba esto como imperceptible hoy, solo preocupación de escala futura.

- [ ] **Caché de 5 min del proxy** — auditoría del 24/11 (BAJO) — tras cambiar el token o pasar a inactivo, la respuesta vieja puede servirse hasta 5 min.
- [ ] **Dispositivo del entrenador** — auditoría del 24/11 (BAJO, riesgo aceptado) — `mc_cache` (todos los datos) y el permiso de Google (todas las planillas y el calendario, 1 h) quedan en el dispositivo hasta "Cerrar sesión". Mitigación: bloqueo de pantalla.

### Auditoría del 14/12 (todo arreglado entre la app 1.21 y la 1.28 y el proxy 1.6; queda solo esto)
- [ ] **Repo público** (BAJA) — 15/12: archivos actuales sin nombres de alumnos ni datos de salud, imagen sin uso borrada. Sigue en el historial de Git (y en 1 fork). Decisión de Luca (15/12): dejarlo público por ahora (privado requiere GitHub Pro para seguir publicando con Pages; además habría que excluir los .md de lo publicado).

- [ ] **Una Fuerza con otro formato no se ve en la app** — 25/11 — su planilla ("Road To:", pestaña con el nombre del alumno) no tiene el formato Mes N / Semana N (A1 dice "Verticales"), así que el visor solo ofrece "Abrir en Sheets". Decisión de Luca: dejarlo así por ahora.
- [ ] **Un alumno sin link de Fuerza** — 25/11 — dato a cargar por Luca cuando tenga planilla.

---

## Features planificadas

- [ ] **Resistencia** (cronómetro con récord personal y últimos 3 registros) — mockup: `mockup_resistencia_real.html` (**no está en el repo**: pedírselo a Luca si se retoma) — estado: mockup construido, todavía no integrado al `index.html`
- [ ] **Bienestar** (Movimiento, Alimentación, Descanso, Estrés) — mockup: `mockup_bienestar.html` (**no está en el repo**) — estado: mockup construido, todavía no integrado al `index.html`
- [ ] **Nutrición: "Terminé el mes" → resumen en PDF** (pedido de Luca, 16/12). Hoy Luca arma a mano en Drive un PDF con las pestañas Track y Datos y se lo manda al alumno de Nutrición por WhatsApp. Idea: un botón al terminar el mes que **solo se habilita cuando el mes terminó y está todo cargado** (todas las comidas con sus macros revisados por Luca). Arma un resumen para imprimir o guardar como PDF: el mes, cada semana y las comidas de cada día, con los objetivos de Datos. Pensado para que **el alumno lo baje él mismo desde el portal** y Luca se ahorre ese paso (¿también desde la app de Luca?). A definir con maqueta: qué cuenta como "todo cargado" (días sin comidas, alcohol), el formato del resumen y si sale con "Imprimir → Guardar como PDF" del celu o como archivo. Relacionado con el botón "Empezar semana nueva" de Decisiones pendientes (bajar el PDF antes de borrar).

---

## Decisiones pendientes

- **Nutrición: probar con el alumno de Nutrición** (proxy 1.5 publicado): cargar comidas, camarita (✓ confirmada por Luca 08/12 con la v1.15), ⭐ favoritas, Mi semana. Después decidir si suma un botón "Empezar semana nueva" (bajar el PDF antes; correr fechas y borrar comidas/macros con confirmación). Nota: las comidas ⭐ completas que Luca no abre quedan editables por el alumno hasta que se borra la semana.

- **"Terminé el día" en el portal: probar con los online** (desde 26/11) y después decidir si se suma a los presenciales.
- **Descansos personalizados** (hoy 1:30 fijo en la Fuerza): Luca quiere ir pensando una forma; nada definido.
- **Portal online, después del RIR** (el RIR por ejercicio ya está, 03/12): falta el **RPE de la sesión** y un **comentario** para Luca al terminar el día (definir dónde se guardan: Seguimiento o una columna nueva de Asistencias).

- **Marcar "Terminé el día" siempre** — Luca empieza a hacerlo: con eso el Resumen del fin de semana sabe qué semana hizo cada alumno y qué falta cargar (sin marcas solo puede decir "cargada hasta la Semana N").


- **Reinicio de los tildes de Fuerza entre ciclos** — hoy el ciclo se reconoce por el "Mes N" de la planilla + qué planilla es: si Luca renueva el plan duplicando la planilla y cambiando "Mes N", o usando una planilla nueva, los tildes arrancan de cero solos. Caso que NO cubre: reutilizar la MISMA planilla sin cambiar el "Mes N" (los tildes del ciclo anterior seguirían visibles). Si eso pasa en la práctica, sumar un botón "Empezar ciclo nuevo" en la Fuerza o reconocer el ciclo por la fecha.

- **Agenda: cambio de turno de una sola semana desde el portal** — **diseño cerrado el 16/12: maqueta final aprobada por Luca; falta implementarlo (con su OK)** (no se tocó `index.html` ni el proxy). Maqueta y capturas: `herramientas/maquetas/agenda-cambio-turno/` (ver su README; `node maqueta.js` y `node especial.js` regeneran las capturas). Decisiones de Luca:
  - **Franjas de trabajo** (turnos de 1 h justa, **máximo 3 alumnos** por franja): lunes 15–20 · martes 8–10 y 18–20 · miércoles 15–20 · jueves 18–20 · viernes 8–10 y 15–20. Se guardarían en Perfil (editable en Mi perfil), precargadas con esto.
  - **Primero solo el cambio de una sola semana** (es lo que más le piden); el cambio permanente y las recuperaciones, aparte y más adelante.
  - **Solo la semana actual** (la del portal, domingo a sábado); nada de pedir para la semana siguiente.
  - **24 h**: el pedido se hace como mínimo 24 h antes del **horario nuevo** (ej.: entrena martes 17 y quiere el lunes 17 → pedirlo hasta el domingo 17); sin límite hacia atrás. El turno que deja no tiene otro límite.
  - **Un pedido pendiente por alumno**; el alumno lo puede cancelar mientras espera.
  - **El pedido no ocupa lugar**: se ocupa recién cuando Luca acepta (si se llenó mientras tanto, avisar antes de aceptar).
  - **Rechazo sin motivo**: el alumno ve "Tu entrenador no pudo confirmarlo, escribile por WhatsApp".
  - **Horarios especiales** (los que caen fuera de las franjas; se detectan solos): el alumno puede moverlos a una franja con lugar; ese horario no se ofrece a nadie; no se puede pedir pasar a otro horario especial desde el portal (eso sigue por WhatsApp/Agenda). Para contar lugares, un turno que toca parte de una franja (ej. 17:30) cuenta en las dos.
  - Flujo de la maqueta: portal → botón "Cambiar un turno de esta semana" en la tarjeta del próximo entrenamiento → hoja con su turno a mover, franjas con lugares (completo / 1 lugar en naranja / tu turno), mensaje opcional → "Pedir el cambio" → tarjeta "esperando confirmación" (Cancelar pedido) → al aceptar, la semana muestra el día viejo tachado y el nuevo punteado. Luca: Resumen → Para atender ("pide cambiar un turno", cambio, lugares que quedan, mensaje; **Aceptar cambio** / **No puede ser**); Agenda: el día viejo apagado "→ vie", el nuevo con borde punteado "esta semana"; Calendar mueve solo esa clase; el horario fijo (columna C) no se toca.
  - Para implementarlo: pestaña nueva (p. ej. "Cambios": alumno, fecha vieja/hora, fecha nueva/hora, estado pendiente/aceptado/rechazado/cancelado, mensaje, fechas) que crea el proxy; proxy con acción nueva acotada al token (validar franja, lugar, 24 h, semana actual, un pendiente) y que devuelva solo la **cantidad** de lugares por franja (nunca nombres) → pasar por Auditoría y que Luca vuelva a publicar el proxy (conviene la compu); en la app, "excepciones de una fecha" en Agenda, Calendar (solo ese evento), Resumen/Hoy y asistencias. Antes de publicar: revisar los horarios reales de la planilla y pasarle a Luca la lista de quiénes quedan como "especiales" (texto libre raro → corregir).
  - **Ajustes del 16/12 (sesión de escritorio, maqueta final aprobada: `maq_agenda4.js` + `capturas/final-*`)** — reemplazan lo de arriba donde choquen:
    - Horarios **redondeados a 1 h** ("18 a 19"; el grupo arranca a esa hora aunque a veces se estire) y los lugares se cuentan por **hora de inicio**. **Cupo 4** por turno (no 3). Idea a futuro: cupos distintos para franjas puntuales.
    - El turno movido dura 1 h. **No** se puede mover a un día en el que el alumno ya entrena (sí a otra hora del mismo día de ese turno).
    - Un pedido sin respuesta **vence solo** al llegar la hora pedida ("venció sin respuesta"); en Para atender se ve el plazo ("Respondé antes del viernes a las 16").
    - Luca también puede mover un turno "solo esta semana" desde su Agenda ("Mover: siempre / solo esta semana") y hay **Deshacer el cambio**.
    - Feriados y días cerrados: más adelante.
    - Alumnos **online**: ven su semana con los días terminados, sin lugares ni pedidos.
    - Franjas editables en **Mi perfil → Gestión → Horarios de trabajo**.
    - **Portal con barra de 4 pestañas**: Inicio · Agenda · Registro (con "Pronto", no se abre todavía) · Perfil. En Agenda, la semana es una **tira de 7 días** (✓ entrenado, hora del turno, naranja si está pedido, tachado/punteado si se movió) + el detalle del día tocado (su turno con "Cambiar", otros horarios con lugares). En Inicio, atajo "Cambiar un turno de esta semana".
    - Mejoras: al aceptar/rechazar, botón **Avisarle por WhatsApp** con el mensaje armado; el cambio queda anotado solo en el **Seguimiento** del alumno (etiqueta "Cambio de turno", con su mensaje).
    - Pestaña Perfil del portal y Registro semanal (molestias, cómo se siente, estrés): a definir aparte.
  - Avisado a Luca: no hay notificación al celu (lo ve al abrir la app, se actualiza cada 5 min); a fin de semana hay pocas opciones por la regla de 24 h.

- **Constancia: semanas de pausa** — (hecho el árbol en la 1.37) la racha no sabe cuándo estuvo pausado un alumno (no hay fechas de pausa): si vuelve tras una pausa, esas semanas la cortan. Para resolverlo haría falta guardar desde/hasta de cada pausa.
- **Ideas de portal / Mi perfil charladas el 16/12 (sin decidir)**: botón de WhatsApp al entrenador desde el portal (requiere que el proxy mande el teléfono de Luca), mensaje de "días del plan" para online.

- **Resistencia — UX del cronómetro**: ¿el campo de carga manual de tiempo se autocompleta al frenar el cronómetro, o el alumno/entrenador lo tipea siempre a mano? — a resolver en chat de Diseño o Programación.
- **Bienestar — fuente del contenido**: ¿el contenido de los 4 pilares queda hardcodeado en el HTML, o se carga desde una Google Sheet editable? — a resolver en chat de Programación.
- **Seguimiento — visibilidad privado/compartido**: el handoff `handoff-ficha-alumno-optimizada.md` pedía un campo `visibilidad` por entrada (para que el alumno vea ciertas notas en una pestaña "Notas" del portal), diseñado en `mockup_vinculo_seguimiento_notas.html` — ese archivo no llegó a este chat, así que la parte de visibilidad quedó sin implementar (los chips/origen de la entrada sí están). Retomar cuando el mockup esté disponible.
- **Accesos circulares "Recuperación" y "Resistencia" en la ficha**: el mockup los pedía como link a un Excel/Sheet, pero no existe ningún campo de datos para eso hoy, y Resistencia ya tiene planeado un cronómetro *adentro* de la app (no un link externo) — ver `mockup_resistencia_real.html`. Se implementaron solo los 2 accesos que sí tienen datos reales (Fuerza→`carpetaDrive`, Nutri→seguimiento o, sin planilla, Editar alumno). Wirear estos dos cuando cada uno tenga su función real definida.

---

## Cómo usarlo

**Cuándo agregar algo:**
- Cerrás un handoff en el chat de Diseño → se agrega una línea a *Features planificadas*, con el nombre del handoff.
- El chat de Auditoría (Opus 4.8) encuentra un bug → se agrega a *Bugs activos*, con archivo/función/línea exacta que te haya dado la auditoría y la fecha.
- Surge una pregunta que no se puede responder sola en el momento (por ejemplo, "¿cómo debería comportarse esto?") → va a *Decisiones pendientes*, con una nota de en qué chat se va a resolver.

**Cuándo mover algo:**
- Cuando Claude Code termina un deploy real (no solo la prueba local), esa feature o bug se saca de donde estaba y pasa a `HISTORIAL.md` (al final), con la fecha real y, si querés, el mensaje del commit.
- Una decisión pendiente se borra de esa sección en cuanto se resuelve — no hace falta un historial de decisiones ya tomadas, solo las abiertas.

**Regla simple:** si estás por empezar a trabajar en algo y no está en este archivo, primero anotalo acá (aunque sea una línea) y después seguís. Así el archivo siempre refleja la realidad, en vez de reconstruirse de memoria cada vez que abrís un chat nuevo.

**Para vos en el día a día:** no hace falta que lo edites vos mismo si no querés — le podés pedir a cualquiera de los chats "actualizame el PENDIENTES.md con esto" y te propone la edición lista para pegar o para que Claude Code la aplique directo al archivo del repo.
