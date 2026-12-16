# Maqueta: cambio de turno de una sola semana (16/12)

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
