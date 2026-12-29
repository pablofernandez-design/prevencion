// Datos inventados para el prototipo. No hay datos de ninguna persona real.

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const LETRAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const HOY = 20; // domingo, 20 de diciembre de 2026
const INICIO = 7; // primer día con diario

const AREAS = {
  fisica: 'Actividad física',
  nutricion: 'Nutrición',
  mente: 'Mente activa',
  sueno: 'Sueño',
};

// tipo: externa (se marca a mano) · portal (se marca sola al completarla) · diario
const ACT = {
  camina: { area: 'fisica', tipo: 'externa', texto: 'Camina 30 minutos a ritmo ligero.' },
  fruta: { area: 'nutricion', tipo: 'externa', texto: 'Añade una pieza de fruta de temporada a tu desayuno.' },
  ultra: { area: 'nutricion', tipo: 'externa', texto: 'Identifica un ultraprocesado habitual y cámbialo hoy por una opción sencilla.' },
  sudoku: { area: 'mente', tipo: 'portal', texto: 'Realiza un sudoku desde el Portal del Cliente.', boton: 'Ir a Juegos' },
  diario: { area: 'sueno', tipo: 'diario', texto: 'Cuéntanos cómo has dormido esta noche en tu diario del sueño.', otroDia: 'Rellena tu diario del sueño al levantarte.' },
};
// Semana tipo, de lunes a domingo. Se repite durante todo el mes.
const SEMANA = [
  ['fruta', 'diario', 'sudoku'],
  ['camina', 'diario', 'ultra'],
  ['fruta', 'diario', 'sudoku'],
  ['camina', 'diario', 'sudoku'],
  ['ultra', 'diario', 'sudoku'],
  ['camina', 'diario', 'fruta'],
  ['camina', 'diario', 'sudoku'],
];

const OPC_DORMIR = [
  { t: 'Menos de 15 minutos', c: 'Menos de 15 min', m: 7.5 },
  { t: 'Entre 15 y 30 minutos', c: '15–30 min', m: 22.5 },
  { t: 'Entre 30 minutos y 1 hora', c: '30 min–1 h', m: 45 },
  { t: 'Más de 1 hora', c: 'Más de 1 h', m: 75 },
];
const OPC_VECES = ['Ninguno', '1 vez', '2 veces', '3 veces', 'Más de 3 veces'].map(t => ({ t, c: t }));
const OPC_DESPIERTO = [
  { t: 'Nada o casi nada', c: 'Casi nada', m: 0 },
  { t: 'Menos de 15 min', c: 'Menos de 15 min', m: 7.5 },
  { t: 'Entre 15 y 30 min', c: '15–30 min', m: 22.5 },
  { t: 'Entre 30 min y 1 hora', c: '30 min–1 h', m: 45 },
  { t: 'Más de 1 hora', c: 'Más de 1 h', m: 75 },
];
const OPC_VALOR = [
  { t: 'Muy buena', c: '5 · Muy buena', cara: 'face5' },
  { t: 'Buena', c: '4 · Buena', cara: 'face4' },
  { t: 'Regular', c: '3 · Regular', cara: 'face3' },
  { t: 'Mala', c: '2 · Mala', cara: 'face2' },
  { t: 'Muy mala', c: '1 · Muy mala', cara: 'face1' },
];

const PREGUNTAS = [
  { id: 'acostarse', tipo: 'hora', p: '¿A qué hora te acostaste?', fila: 'Hora de acostarte', rango: [20 * 60, 28 * 60] },
  { id: 'dormirse', tipo: 'lista', p: '¿Cuánto tardaste en dormirte?', fila: 'Tardaste en dormirte', op: OPC_DORMIR },
  { id: 'veces', tipo: 'lista', p: '¿Cuántas veces te despertaste por la noche?', fila: 'Veces que te despertaste', op: OPC_VECES },
  { id: 'despierto', tipo: 'lista', ayuda: true, p: 'De esas veces, ¿cuánto tiempo estuviste despierto/a en total?', fila: 'Tiempo despierto/a', op: OPC_DESPIERTO },
  { id: 'levantarse', tipo: 'hora', p: '¿A qué hora te levantaste de la cama?', fila: 'Hora de levantarte', rango: [4 * 60, 12 * 60] },
  { id: 'valor', tipo: 'caras', p: '¿Cómo valoras tu sueño de anoche?', fila: 'Valoración del sueño', op: OPC_VALOR },
];

// Horas en minutos desde medianoche. Lo que se «oye» en el diario por voz:
const RESPUESTAS_VOZ = { acostarse: 23 * 60, dormirse: 1, veces: 2, despierto: 3, levantarse: 7 * 60 + 30, valor: 1 };
// Lo que aparece ya puesto al rellenarlo a mano: solo las horas.
const RESPUESTAS_MANUAL = { acostarse: 23 * 60, dormirse: null, veces: null, despierto: null, levantarse: 7 * 60 + 30, valor: null };

const noche = (bh, bm, lh, lm, dormirse, despierto) =>
  ({ acostarse: bh * 60 + bm, levantarse: lh * 60 + lm, dormirse, despierto });
const NOCHES = {
  7: noche(22, 50, 7, 30, 1, 3),
  8: noche(23, 0, 7, 20, 1, 3),
  9: noche(23, 10, 7, 25, 2, 3),
  11: noche(22, 45, 7, 35, 1, 3),
  13: noche(22, 55, 7, 25, 1, 3),
  14: noche(23, 0, 7, 30, 1, 3),
  15: noche(22, 50, 7, 20, 2, 3),
  16: noche(23, 5, 7, 35, 1, 3),
  17: noche(23, 20, 7, 0, 2, 3),
  18: noche(23, 5, 7, 25, 1, 3),
  19: noche(23, 0, 7, 25, 2, 3),
};

const FASES = [
  ['Conoce tu sueño', 'Rellenas tu diario cada mañana. Así sabremos cómo duermes.'],
  ['Higiene del sueño', 'Eliges 2 hábitos de una lista de 6 y los pones en práctica.'],
  ['Rutina de desconexión', 'Preparas una rutina tranquila para antes de dormir.'],
  ['Control de estímulos', 'Usas la cama solo para dormir.'],
  ['Preocupaciones', 'Aprendes a dejar las preocupaciones fuera de la cama.'],
  ['Palancas del día', 'Cambias cosas del día que te ayudan a dormir mejor.'],
  ['Consolidación', 'Mantienes lo que mejor te ha funcionado.'],
  ['Cierre', 'Repasas cuánto has avanzado y cómo seguir.'],
];

const NOVEDADES = [
  ['paseo', '#0E9AA7', 'Detección precoz', 'La importancia de la detección temprana en el adulto mayor'],
  ['movil', '#3F51B5', 'Neuroinfo', 'La tecnología como facilitadora de las actividades de la vida diaria'],
  ['gazpacho', '#9EC938', 'Nutrición', 'Gazpacho de sandía'],
];
