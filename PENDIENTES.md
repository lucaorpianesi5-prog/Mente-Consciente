# PENDIENTES — Mente Consciente

Este archivo vive en la raíz del repo (junto al `index.html`) y es la única fuente de verdad sobre bugs, features y decisiones **abiertas**. Lo ya hecho está en `HISTORIAL.md`. Se actualiza a mano o pidiéndole a cualquier chat que proponga la edición — pero el archivo en sí se guarda con Git, no en la memoria de ningún chat puntual.

---

## Estado al 13/12 (fin de la sesión larga del 27/11–12/12)
- Publicado: **App 1.17 · Proxy 1.5**. En esa sesión: Nutrición (seguimiento semanal, favoritas, foto a WhatsApp), Fuerza etapa 1 (lectura rápida + RIR del alumno online), versión del proxy en la app de Luca, ✓ en el Resumen (planes revisados / entrevistas vistas, pestaña Revisados oculta). Detalle en HISTORIAL (27/11 a 12/12).
- **Regla nueva (12/12): antes de modificar la app, proponer y esperar el OK de Luca.**
- Online: Ampi, Cinde, Noe (portal con "Terminé el día" y RIR). Nutrición: Ivan (también entrena con Luca).
- Próximo paso acordado: preguntarle al alumno online que pidió leer mejor la Fuerza si la **etapa 1** (03/12) le alcanza. Si no, etapa 2 = **modo gimnasio** simple (solo portal; la maqueta del 03/12 quedó en el scratchpad de esa sesión y se perdió, este es el diseño acordado): al tocar "▶ Modo gimnasio" abre directo el día que se está mirando (sin pantalla previa); un ejercicio por pantalla con el nombre grande y cuadros enormes de reps y kg (el RIR **no** es meta: se marca al final con el mismo selector 0–4+ de la etapa 1); 3 botones grandes Serie 1·2·3 (sale de "R x 3S") que se tildan solo en el celu y arrancan el descanso de 1:30 solo; "‹" / "Siguiente ejercicio ›" y puntitos arriba para saltar a cualquier ejercicio (cada alumno elige con qué sigue, según los elementos libres: no avanzar solo al de abajo); Activación al entrar y Movilidad al final; al terminar, "Terminé el Día N". Se analizó y descartó por ahora: cuestionario sueño/estrés/energía, versión liviana y armado de circuitos por el alumno. En pausa por decisión de Luca: cuestionario sueño/estrés/energía, versión liviana (mitad de peso) y armado de circuitos por el alumno; si vuelven, desde la planilla de Luca. Descansos personalizados (hoy 1:30 fijo): a pensar. Ver si el alumno usa el botón de descanso del portal.
- Opcional para Luca: cargar sus datos en Mi perfil (solo los ve él).

## Bugs activos

- [ ] IDs de Google (`CLIENT_ID`/`SHEET_ID`/`CALENDAR_ID`) hardcodeados sin forma de rotar sin redeploy — auditoría del 09/07 (SEGURIDAD/MEDIO, riesgo aceptado por ahora) — no requiere backend propio hoy; se resuelve solo si/cuando se migre a uno (ver nota en "Login de alumno por email", Features planificadas)
- [ ] Estado global disperso sin encapsulamiento (variables `let` a nivel de script) — auditoría del 09/07 (MANTENIBILIDAD, refactor grande) — decisión de Luca: no tocar. Arreglarlo de verdad implica modificar casi todas las funciones del archivo sin ningún test automático que confirme que no se rompió nada; el beneficio es solo prolijidad interna, sin bug real asociado. Reconsiderar solo si se suma otro programador al proyecto o se migra a backend.
- [ ] Patrón de `onclick` inline pervasivo en vez de `addEventListener` — auditoría del 09/07 (MANTENIBILIDAD, refactor grande) — decisión de Luca: no tocar. Mismo riesgo que el estado global (cientos de puntos a cambiar sin tests), sin bug real detrás. Reconsiderar solo si en algún momento hace falta una política CSP estricta.
- [ ] Re-render completo vía `innerHTML` en cada actualización de estado (`renderCobros`, `renderNutri`, `renderFinanzas`) — auditoría del 09/07 (RENDIMIENTO/BAJO, refactor grande) — decisión de Luca: no tocar. La propia auditoría ya marcaba esto como imperceptible hoy, solo preocupación de escala futura.

- [ ] **Caché de 5 min del proxy** — auditoría del 24/11 (BAJO) — tras cambiar el token o pasar a inactivo, la respuesta vieja puede servirse hasta 5 min.
- [ ] **Dispositivo del entrenador** — auditoría del 24/11 (BAJO, riesgo aceptado) — `mc_cache` (todos los datos) y el permiso de Google (todas las planillas y el calendario, 1 h) quedan en el dispositivo hasta "Cerrar sesión". Mitigación: bloqueo de pantalla.

- [ ] **Fuerza de Agus no se ve en la app** — 25/11 — su planilla ("Road To:", pestaña "Agus") no tiene el formato Mes N / Semana N (A1 dice "Verticales"), así que el visor solo ofrece "Abrir en Sheets". Decisión de Luca: dejarlo así por ahora.
- [ ] **Andrés sin link de Fuerza** — 25/11 — dato a cargar por Luca cuando tenga planilla.

---

## Features planificadas

- [ ] **Resistencia** (cronómetro con récord personal y últimos 3 registros) — mockup: `mockup_resistencia_real.html` (**no está en el repo**: pedírselo a Luca si se retoma) — estado: mockup construido, todavía no integrado al `index.html`
- [ ] **Bienestar** (Movimiento, Alimentación, Descanso, Estrés) — mockup: `mockup_bienestar.html` (**no está en el repo**) — estado: mockup construido, todavía no integrado al `index.html`

---

## Decisiones pendientes

- **Nutrición: probar con Ivan** (proxy 1.5 publicado): cargar comidas, camarita (✓ confirmada por Luca 08/12 con la v1.15), ⭐ favoritas, Mi semana. Después decidir si suma un botón "Empezar semana nueva" (bajar el PDF antes; correr fechas y borrar comidas/macros con confirmación). Nota: las comidas ⭐ completas que Luca no abre quedan editables por el alumno hasta que se borra la semana.

- **Nutrición: objetivos calculados solos al cambiar el peso** (13/12, en debate con Luca). Hoy en la pestaña Datos de cada planilla de Nutri, TMB (1838), TDEE (2940) y los 5 objetivos están **escritos a mano** (las únicas fórmulas son promedios y %); los de Ivan parecen calculados con ~87 kg (Mifflin × 1,6) y la planilla dice 82. Propuesta: fórmulas en "Template - Nutri" (y en la de Ivan), sin tocar la app, que ya lee los objetivos. Reglas que dio Luca: TMB **Mifflin-St Jeor**; factor 1,2 / 1,375 / 1,55 / 1,725 / 1,9; déficit **según la diferencia actual→deseado, sin pasar 1,5 kg/mes y controlado**; proteína **2,2 g/kg** (salvo casos de ganar masa magra); grasas **% de las calorías**; carbohidratos lo que sobra; fibra **35 fija**. Acordado 13/12: "Deportes" pasa a desplegable con las 5 categorías; déficit = −385 kcal/día (1,5 kg/mes) o proporcional si falta menos, con piso (nunca < TMB ni recorte > 20 % del TDEE); las notas toman los números de los objetivos. "Hipertrofia" sube la proteína (no suma superávit). También acordado: proteína por rango de % grasa, grasas 28 % (25 % con recomposición, mínimo 0,7 g/kg) y fila nueva "Recomposición". Fórmulas y pasos en `herramientas/nutri-formulas.md`; Luca las pegó en el Template y en Ivan (13/12) y dan lo esperado. **Revisión del 13/12, pendiente de su OK**: (1) y (2) — deseado vacío y Sexo/Deportes por defecto — corregidos el 13/12 y verificados en el Template y en Ivan; (3) piso de 1200 kcal mujeres / 1500 hombres acordado el 13/12 (si el TDEE es menor, sin déficit) — falta que Luca pegue B23; (4) proteína y mínimo de grasas sobre el peso deseado en el rango alto de grasa, acordado el 13/12 — falta que Luca pegue D2 y F2; (5) Recomposición resta −10 % aunque quiera subir de peso; (6) **ya existía**: el promedio semanal cuenta días a medio cargar como días completos (baja el promedio y el % de cumplimiento); (7) notas con gramos por comida fijos que no escalan; (8) A24 sigue diciendo "para pérdida".
- **"Terminé el día" en el portal: probar con los online** (desde 26/11) y después decidir si se suma a los presenciales.
- **Descansos personalizados** (hoy 1:30 fijo en la Fuerza): Luca quiere ir pensando una forma; nada definido.
- **Portal online, después del RIR** (el RIR por ejercicio ya está, 03/12): falta el **RPE de la sesión** y un **comentario** para Luca al terminar el día (definir dónde se guardan: Seguimiento o una columna nueva de Asistencias).

- **Marcar "Terminé el día" siempre** — Luca empieza a hacerlo: con eso el Resumen del fin de semana sabe qué semana hizo cada alumno y qué falta cargar (sin marcas solo puede decir "cargada hasta la Semana N").


- **Reinicio de los tildes de Fuerza entre ciclos** — hoy el ciclo se reconoce por el "Mes N" de la planilla + qué planilla es: si Luca renueva el plan duplicando la planilla y cambiando "Mes N", o usando una planilla nueva, los tildes arrancan de cero solos. Caso que NO cubre: reutilizar la MISMA planilla sin cambiar el "Mes N" (los tildes del ciclo anterior seguirían visibles). Si eso pasa en la práctica, sumar un botón "Empezar ciclo nuevo" en la Fuerza o reconocer el ciclo por la fecha.

- **Agenda con solicitudes de horario (portal del alumno)** — maqueta del 24/11: el alumno ve las franjas de 1 h con cupos (máx. 3, solo cantidad, nunca nombres), pide un horario o cambio ("desde ahora" / "solo esta semana"), y Luca confirma o rechaza desde la app (al confirmar se actualizan horario, Agenda y Calendar). En pausa por decisión de Luca. Requiere: escritura acotada en el proxy (hoja nueva "Solicitudes", pasar por Auditoría), configurar las franjas de trabajo, y normalizar horarios escritos como texto libre.

- **Constancia en 5 etapas (árboles)** — maqueta aprobada visualmente el 24/11 (brote → tallo y hojas → árbol joven → árbol grande → ancestral; el botón "Yo" de la barra y la tarjeta de constancia de Mi perfil cambian según la etapa). Queda en pausa por decisión de Luca. Falta definir: (1) umbrales (propuesta 1–6 · 7–20 · 21–49 · 50–99 · 100+), (2) si el árbol sigue a la racha (vuelve a brote si se corta) o crece con el total de entrenamientos y nunca retrocede (recomendado), (3) si el portal del alumno pasa de 3 a estas 5 etapas.

- **Resistencia — UX del cronómetro**: ¿el campo de carga manual de tiempo se autocompleta al frenar el cronómetro, o el alumno/entrenador lo tipea siempre a mano? — a resolver en chat de Diseño o Programación.
- **Bienestar — fuente del contenido**: ¿el contenido de los 4 pilares queda hardcodeado en el HTML, o se carga desde una Google Sheet editable? — a resolver en chat de Programación.
- **Seguimiento — visibilidad privado/compartido**: el handoff `handoff-ficha-alumno-optimizada.md` pedía un campo `visibilidad` por entrada (para que el alumno vea ciertas notas en una pestaña "Notas" del portal), diseñado en `mockup_vinculo_seguimiento_notas.html` — ese archivo no llegó a este chat, así que la parte de visibilidad quedó sin implementar (los chips/origen de la entrada sí están). Retomar cuando el mockup esté disponible.
- **Accesos circulares "Recuperación" y "Resistencia" en la ficha**: el mockup los pedía como link a un Excel/Sheet, pero no existe ningún campo de datos para eso hoy, y Resistencia ya tiene planeado un cronómetro *adentro* de la app (no un link externo) — ver `mockup_resistencia_real.html`. Se implementaron solo los 2 accesos que sí tienen datos reales (Fuerza→`carpetaDrive`, Nutri→página de Nutrición). Wirear estos dos cuando cada uno tenga su función real definida.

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
