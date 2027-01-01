# Maqueta: Mapeo y plan del día para el alumno (01/01/2027) — SIN APLICAR

`maqueta.html` es navegable (datos inventados). `node capturas.js [carpeta]` la recorre, saca las capturas y, si se le pasa una carpeta, deja ahí `index.html` con la letra adentro.

**Idea de Luca:** el alumno elige tarjetas por patrón (hasta 4) y cierra con una de core; filtro por elemento; registro de progresiones; y una ventana principal con planes ya armados.

**Cómo quedó (4ª versión, 01/01):**
- **Brote** en el centro de la barra del portal: arriba el árbol y la racha; pestañas **Hoy** y **Mi biblioteca** (el Mapeo).
- **Hoy**: el plan lo arma Luca (Día 1, Día 2…: 4 ejercicios + core) → Empezar. Debajo, **Mis planes ★** (los guarda el alumno), Armar uno propio e **Ideas para hoy** (recetas por patrón con su Mapeo, filtro por elemento).
- **Favoritos**: estrella en cada ejercicio; van primero al elegir y se pueden filtrar. Al terminar un día se puede guardar como plan propio.
- **Descarga**: favorito con peso, 4 semanas seguidas → en la 5ª se propone 20-30 % menos, mismas reps, redondeado a un peso que exista (KB de una lista; lo demás de a 2,5). Se puede rechazar. No cuenta como marca: el Mapeo conserva el máximo.
- **Un ejercicio por vez**: fondo con el tono del patrón, marca grande con + y −, "Igual que la última"; Saltar, Terminar acá, Lista, Corregir.
- **El lado de Luca** (en la maqueta, desde Perfil): plan de la semana que viene con el alumno enfrente. Arranca igual que esta semana, ve favoritos y descargas, cambia lo que quiera y lo manda.

**Lo que mostraron tres Mapeos reales:** patrones Empuje, Tracción, Rodilla, Cadera, Compuesto (TI/TS/FB, juntos acá) y Core. Ninguno tenía columna Elemento: se deduce del nombre ("c/ KB", "landmine", "TRX", "banda", "barra") y, si la columna existe, manda ella. Las pestañas sin esos títulos no entran.

**Falta para aplicarla:** pestaña nueva de registro (alumno, fecha, ejercicio, reps, kg): hoy el Mapeo guarda solo la última marca, así que el progreso y el "hace X días" arrancan vacíos. Proxy nuevo para que el alumno guarde plan y marcas.

**Decisiones abiertas:** lista real de pesos (KB y discos); qué se hace con lo que hoy tiene la Fuerza y esto no (RIR, series distintas de 3, Activación y Movilidad fijas); qué alumnos prueban primero.

**Color y profundidad (pedido de Luca):** cada patrón tiene su color y manda en el título, el ícono y la marca (kg/reps); el nombre del ejercicio va en el color de texto más fuerte y lo secundario en gris. El verde queda solo para acciones, lo elegido y lo que subió (por eso Core pasó a turquesa). Tarjetas con relieve leve: luz arriba, sombra abajo, tinte del patrón en la esquina; se hunden al tocarlas.
