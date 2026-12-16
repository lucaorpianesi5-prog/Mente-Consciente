# Maqueta: cambio de turno de una sola semana (16/12)

## ✅ Versión final aprobada por Luca (16/12, sesión de escritorio)

Portal con barra de 4 pestañas (Inicio · Agenda · Registro "Pronto", que no se abre · Perfil). La pestaña **Agenda** muestra la semana como **tira de 7 días** + el detalle del día tocado. Decisiones completas en `PENDIENTES.md` (ítem "Agenda: cambio de turno…").

```
node maq_agenda4.js   # FINAL: tira de días, todos los estados del alumno + lo de Luca (plazo, Avisarle por WhatsApp, Seguimiento)
node maq_agenda3.js   # Luca: Para atender (con aviso de lleno), Agenda con el turno movido, Deshacer, "Mover: siempre / solo esta semana", Horarios de trabajo
node maq_semana.js    # comparación tira (A, elegida) vs grilla (B)
node maq_tabs.js      # primera maqueta de la barra de 4 pestañas
```
Generan todo en `capturas/ag4/`, `capturas/ag3/`, etc. (nocturno y calma). En el repo quedan las principales:
- `final-alumno1.png`: semana con el turno de mañana · día sin turno (horarios con lugar) · hoja para pedir el cambio.
- `final-alumno2.png`: esperando respuesta · confirmado · rechazado / vencido sin respuesta.
- `final-alumno3.png`: alumno online · atajo en Inicio · tema calma.
- `final-luca.png`: Para atender con plazo ("Respondé antes del…") · aceptado con **Avisarle por WhatsApp** (mensaje armado) · la nota en Seguimiento.
- `final-l1…l5-*.png`: aviso de lugar lleno, Agenda con el turno movido, Deshacer, mover desde la Agenda, Horarios de trabajo (Mi perfil → Gestión).

Lugares ocupados: cantidades de ejemplo por hora de inicio (sin nombres). Todos los alumnos son inventados.

## Primera versión (sesión del celu)

Maqueta, **no implementado**. No toca `index.html` ni el proxy: abre la app con el arnés y le inyecta HTML/CSS encima. Todos los alumnos son inventados ("Alumno A", "Alumno 2"…), y "hoy" está fijado en el miércoles 16/12/2026 a las 10:30.

Las decisiones de Luca y lo que falta están en `PENDIENTES.md`, en el ítem "Agenda: cambio de turno de una sola semana".

```
cd herramientas/maquetas/agenda-cambio-turno
node maqueta.js     # portal (alumno A: martes 18 y jueves 19) + Resumen y Agenda de Luca
node especial.js    # alumno con un horario especial (jueves 13:00, fuera de las franjas)
```

Capturas en `capturas/`:

**Portal del alumno**
- `p1-tarjeta-*`: botón en la tarjeta del próximo entrenamiento.
- `p2-hoja-*`: elegir el turno nuevo, con la regla de 24 h.
- `p3-pedido-*`: pedido enviado.
- `p4-confirmado-*`: cambio confirmado.
- `pf*-portal-*`: el portal completo en cada estado.

**App de Luca**
- `l1-resumen-*`: el pedido en Para atender.
- `l2-agenda-*`: la Agenda con el cambio aceptado.

**Horario especial**
- `esp-hoja-*`: alumno con un horario fuera de las franjas.

Los números de lugares por franja son datos de ejemplo (`OCUP` en `maqueta.js`).

(En el repo quedan solo las capturas principales; los scripts generan todas, nocturno y calma.)
