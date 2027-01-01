# Maqueta: Mapeo y plan del día para el alumno (01/01/2027) — SIN APLICAR

`maqueta.html` es navegable (datos inventados). `node capturas.js [carpeta]` la recorre, saca las capturas y, si se le pasa una carpeta, deja ahí `index.html` con la letra adentro.

**Idea de Luca:** el alumno elige tarjetas por patrón (hasta 4) y cierra con una de core; filtro por elemento; registro de progresiones; y una ventana principal con planes ya armados.

**Cómo quedó:** Entrenar hoy (Armar mi plan + Planes listos) · Mi mapeo (tarjetas; al tocar, el progreso). Planes listos = receta fija de patrones, completada con ejercicios del Mapeo del alumno: primero los que hace más que no se hacen, sin repetir; cada uno se puede cambiar por otro del mismo patrón.

**Lo que mostraron tres Mapeos reales:** patrones Empuje, Tracción, Rodilla, Cadera, Compuesto (TI/TS/FB, juntos acá) y Core. Ninguno tenía columna Elemento: se deduce del nombre ("c/ KB", "landmine", "TRX", "banda", "barra") y, si la columna existe, manda ella. Las pestañas sin esos títulos no entran.

**Falta para aplicarla:** pestaña nueva de registro (alumno, fecha, ejercicio, reps, kg): hoy el Mapeo guarda solo la última marca, así que el progreso y el "hace X días" arrancan vacíos. Proxy nuevo para que el alumno guarde plan y marcas.

**Decisiones abiertas:** si la marca del alumno actualiza el Mapeo directo; 4 en total o 4 por patrón (hecha con 4 en total); quiénes lo usan.

**Color y profundidad (pedido de Luca):** cada patrón tiene su color y manda en el título, el ícono y la marca (kg/reps); el nombre del ejercicio va en el color de texto más fuerte y lo secundario en gris. El verde queda solo para acciones, lo elegido y lo que subió (por eso Core pasó a turquesa). Tarjetas con relieve leve: luz arriba, sombra abajo, tinte del patrón en la esquina; se hunden al tocarlas.
