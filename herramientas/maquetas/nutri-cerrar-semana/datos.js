// Datos inventados: una semana de un alumno que no existe
const M = (t, k, p, c, g, f, a) => ({ t, k, p, c, g, f, a: !!a });
const nada = M('No comí', 0, 0, 0, 0, 0);
const DIAS = [
  ['22/12/2026', [M('Yogur con granola y banana', 380, 18, 58, 9, 6), M('Pollo con arroz y ensalada', 620, 48, 70, 15, 5), M('Tostadas con queso y café con leche', 340, 16, 40, 12, 3), M('Omelette de verduras y pan integral', 520, 32, 34, 27, 6)]],
  ['23/12/2026', [M('Avena con leche y frutillas', 390, 17, 60, 9, 8), M('Ensalada de atún, papa y huevo', 560, 40, 52, 20, 6), M('Licuado de banana y tostada con mermelada', 360, 12, 64, 6, 4), M('Bife con puré de calabaza', 610, 46, 42, 28, 6)]],
  ['24/12/2026', [M('Café con leche y dos tostadas con palta', 410, 14, 44, 20, 7), M('Fideos con salsa de tomate y queso', 640, 24, 98, 16, 7), nada, M('Cena de Nochebuena: pollo, ensalada rusa y brindis', 1150, 58, 92, 54, 6, 1)]],
  ['25/12/2026', [nada, M('Almuerzo de Navidad: matambre, ensalada y budín', 980, 45, 86, 49, 5, 1), M('Café con leche y pan dulce', 390, 11, 58, 13, 2), M('Sopa de verduras con queso', 310, 16, 30, 13, 6)]],
  ['26/12/2026', [M('Yogur con granola y banana', 380, 18, 58, 9, 6), M('Milanesa al horno con ensalada', 590, 42, 45, 26, 5), M('Sándwich de queso y tomate', 350, 16, 42, 13, 3), M('Pizza casera, 3 porciones', 780, 34, 92, 30, 5)]],
  ['27/12/2026', [M('Tostadas con huevo revuelto', 400, 23, 34, 19, 4), M('Asado con ensalada mixta', 860, 62, 24, 58, 5), M('Mate y una fruta', 95, 1, 24, 0, 4), M('Tarta de verdura', 480, 19, 42, 26, 6)]],
  ['28/12/2026', [M('Avena con leche y frutillas', 390, 17, 60, 9, 8), M('Lentejas con verduras', 570, 28, 82, 13, 17), M('Yogur con frutos secos', 330, 17, 25, 18, 4), M('Merluza al horno con papas', 510, 41, 50, 15, 6)]],
];
const ETAPAS = ['Desayuno', 'Almuerzo', 'Merienda', 'Cena'];
const TIT = ['Fecha', 'Etapa del día', 'Comida', 'Kcal (g)', 'Proteína (g)', 'Carbohidratos (g)', 'Grasas (g)', 'Fibra (g)', 'Alcohol'];
// cambiar(d, e, comida) → comida (para dejar cosas sin cargar o sin revisar)
const track = (cambiar = (d, e, m) => m, dias = DIAS) => [TIT].concat(dias.flatMap(([f, ms], d) => ms.map((m, e) => {
  const x = cambiar(d, e, m) || { t: '' };
  return [e ? '' : f, ETAPAS[e], x.t, ...['k', 'p', 'c', 'g', 'f'].map(k => x[k] == null ? '' : String(x[k])), x.a ? 'TRUE' : 'FALSE'];
})));
const OBJ = { k: 2200, p: 140, c: 240, g: 70, f: 30 };
const NOTAS = ['Repartí la proteína en 3 a 5 comidas (30 a 45 g en cada una), con una porción en el desayuno.', 'La mayor parte de los carbohidratos, alrededor del entrenamiento.', 'Priorizá alimentos poco procesados y variá las fuentes de proteína.', 'Lo revisamos en 2 a 4 semanas.'];
const datos = [['Peso actual (kg)', '78', 'Kcal óptimas', 'Proteínas óptimas', 'Carbohidratos óptimos', 'Grasas óptimas', 'Fibras óptimas'], ['', '', '2200', '140', '240', '70', '30'], ['Notas', NOTAS.join('\n')]];
module.exports = { DIAS, ETAPAS, OBJ, NOTAS, track, datos };
