// Datos inventados para el prototipo. Ni las actividades, ni las direcciones, ni los horarios son reales.

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const LETRAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const HOY = '2026-12-20'; // domingo

const AREAS = { fisica: 'Actividad física', nutricion: 'Nutrición', mente: 'Mente activa', sueno: 'Sueño', social: 'Participación social' };
// tipo: externa (se marca a mano) · portal (se marca sola al completarla) · diario
const ACT = {
  camina: { area: 'fisica', tipo: 'externa', texto: 'Camina 30 minutos a ritmo ligero.' },
  fruta: { area: 'nutricion', tipo: 'externa', texto: 'Añade una pieza de fruta de temporada a tu desayuno.' },
  ultra: { area: 'nutricion', tipo: 'externa', texto: 'Identifica un ultraprocesado habitual y cámbialo hoy por una opción sencilla.' },
  sudoku: { area: 'mente', tipo: 'portal', texto: 'Realiza un sudoku desde el Portal del Cliente.' },
  personas: { area: 'social', tipo: 'externa', texto: 'Anota con cuántas personas has hablado esta semana.' },
  diario: { area: 'sueno', tipo: 'diario', texto: 'Cuéntanos cómo has dormido esta noche en tu diario del sueño.', otroDia: 'Rellena tu diario del sueño al levantarte.' },
};
// Semana tipo, de lunes a domingo. «diario» solo sale si la persona tiene el programa de sueño;
// si no, en su lugar sale la actividad que va detrás de la barra.
const SEMANA = [
  ['diario|camina', 'fruta', 'sudoku'],
  ['diario|fruta', 'camina', 'ultra'],
  ['diario|camina', 'fruta', 'sudoku'],
  ['diario|ultra', 'camina', 'sudoku'],
  ['diario|camina', 'ultra', 'sudoku'],
  ['diario|ultra', 'camina', 'fruta'],
  ['diario|fruta', 'personas', 'sudoku'],
];

const MESES = [
  ['Conoce tu red y tu entorno', 'Descubre con quién cuentas y qué actividades hay cerca de casa.'],
  ['Cuida tus vínculos', 'Dedicas tiempo a las relaciones que ya tienes.'],
  ['Descubre el ocio de tu entorno', 'Pruebas actividades y grupos nuevos.'],
  ['Participa en tu comunidad', 'Pasas de asistir a tener un papel activo.'],
];

// Zonas que reconoce el prototipo. La distancia entre zonas es aproximada e inventada.
const ZONAS = {
  45223: { n: 'Seseña', p: 'Toledo' },
  45224: { n: 'Seseña Nuevo', p: 'Toledo' },
  45221: { n: 'Esquivias', p: 'Toledo' },
  45222: { n: 'Borox', p: 'Toledo' },
  45200: { n: 'Illescas', p: 'Toledo' }, // sin actividades, ni cerca
};
const KM = { '45223-45224': 5.6, '45221-45223': 7, '45222-45223': 8, '45221-45224': 6, '45222-45224': 9, '45221-45222': 9.5 };
const KM_CERCA = 10; // hasta dónde llega «Cerca de ti, según tus intereses»; «También cerca de ti» usa la distancia del filtro

const CATEGORIAS = ['Talleres y cursos', 'Programación cultural', 'Deportes', 'Turismo y naturaleza', 'Participación y voluntariado'];

const LIBRE = [['tick', 'No hace falta apuntarse', 'Puedes ir directamente el día de la actividad']];
/* fecha: un día · desde/hasta/dias: un rango (0 = lunes) · home: orden en la home ·
   interes: se propone cuando no hay nada que cumpla los filtros */
const ACTIVIDADES = [
  { id: 'taller-memoria', nombre: 'Taller de memoria', cat: 0, cp: 45223, km: 0.8, home: 3,
    desde: '2026-10-06', hasta: '2027-03-25', dias: [1, 3], cuando: 'Del 6 oct al 25 mar', hora: 'Martes y jueves · 10:30', horario: 'Martes y jueves, de 10:30 a 12:00',
    lugar: 'Centro de mayores', dir: 'C/ Ejemplo 12, Seseña', precio: ['Gratis', 'Para socios del centro'],
    que: 'Ejercicios sencillos en grupo para entrenar la memoria y la atención, con una persona que guía la sesión.',
    apuntarse: [['clock', 'En el propio centro', 'De lunes a viernes, de 9:00 a 14:00'], ['persona', 'Quién puede ir', 'Hay que ser socio del centro: estar empadronado/a y tener 65 años, o 60 si eres pensionista.']],
    acceso: ['Accesible en silla de ruedas', 'Esfuerzo físico bajo', 'En castellano'], organiza: 'Ayuntamiento de Seseña' },
  { id: 'paseo-saludable', nombre: 'Paseo saludable por el parque', cat: 2, cp: 45223, km: 1.2, home: 1,
    fecha: '2026-12-23', cuando: 'Miércoles 23 dic', hora: '9:30', horario: 'De 9:30 a 10:30',
    lugar: 'Parque Juan Carlos I', dir: 'Entrada principal, Seseña', precio: ['Gratis', 'Abierto a todo el mundo'],
    que: 'Un paseo tranquilo en grupo, a ritmo ligero y con paradas para descansar.', apuntarse: LIBRE,
    acceso: ['Recorrido llano', 'Esfuerzo físico bajo', 'En castellano'], organiza: 'Centro de salud de Seseña' },
  { id: 'concierto-navidad', nombre: 'Concierto de Navidad', cat: 1, cp: 45223, km: 1.5, home: 2,
    fecha: '2026-12-26', cuando: 'Sábado 26 dic', hora: '18:00', horario: 'De 18:00 a 19:15',
    lugar: 'Biblioteca municipal', dir: 'C/ Ejemplo 3, Seseña', precio: ['Gratis', 'Hasta completar aforo'],
    que: 'Villancicos y canciones de siempre, a cargo del coro del municipio.', apuntarse: LIBRE,
    acceso: ['Accesible en silla de ruedas', 'Hay asientos para todo el mundo', 'En castellano'], organiza: 'Ayuntamiento de Seseña' },
  { id: 'charla-timos', nombre: 'Charla: cómo evitar timos por teléfono', cat: 0, cp: 45223, km: 0.9, home: 4,
    fecha: '2026-12-24', cuando: 'Jueves 24 dic', hora: '11:00', horario: 'De 11:00 a 12:00',
    lugar: 'Centro cívico', dir: 'Plaza Ejemplo 1, Seseña', precio: ['Gratis', 'Abierto a todo el mundo'],
    que: 'Ejemplos reales de timos por teléfono y qué hacer si recibes una llamada sospechosa.', apuntarse: LIBRE,
    acceso: ['Accesible en silla de ruedas', 'En castellano'], organiza: 'Ayuntamiento de Seseña' },
  { id: 'gimnasia-suave', nombre: 'Gimnasia suave para mayores', cat: 2, cp: 45224, km: 0.6, home: 1,
    fecha: '2026-12-22', cuando: 'Martes 22 dic', hora: '10:00', horario: 'De 10:00 a 11:00',
    lugar: 'Polideportivo', dir: 'C/ Ejemplo 8, Seseña Nuevo', precio: ['Gratis', 'Abierto a todo el mundo'],
    que: 'Ejercicios de movilidad y equilibrio, sentados y de pie, con un monitor.', apuntarse: LIBRE,
    acceso: ['Accesible en silla de ruedas', 'Esfuerzo físico bajo', 'En castellano'], organiza: 'Ayuntamiento de Seseña' },
  { id: 'taller-pintura', nombre: 'Taller de pintura', cat: 0, cp: 45221, km: 0.7, home: 2,
    fecha: '2026-12-30', cuando: 'Miércoles 30 dic', hora: '11:00', horario: 'De 11:00 a 13:00',
    lugar: 'Casa de cultura', dir: 'C/ Ejemplo 5, Esquivias', precio: ['Gratis', 'Material incluido'],
    que: 'Una mañana para pintar con acuarela. No hace falta saber.', apuntarse: LIBRE,
    acceso: ['Accesible en silla de ruedas', 'Esfuerzo físico bajo', 'En castellano'], organiza: 'Ayuntamiento de Esquivias' },
  { id: 'ruta-pueblo', nombre: 'Ruta a pie por el pueblo', cat: 2, cp: 45222, km: 0.5, home: 1,
    fecha: '2026-12-29', cuando: 'Martes 29 dic', hora: '10:30', horario: 'De 10:30 a 12:00',
    lugar: 'Plaza Mayor', dir: 'Plaza Ejemplo 2, Borox', precio: ['Gratis', 'Abierto a todo el mundo'],
    que: 'Un paseo por las calles del pueblo con paradas para contar su historia.', apuntarse: LIBRE,
    acceso: ['Hay alguna cuesta', 'Esfuerzo físico medio', 'En castellano'], organiza: 'Ayuntamiento de Borox' },
  { id: 'cine-tarde', nombre: 'Cine de tarde', cat: 1, cp: 45224, km: 0.4, home: 2, interes: true,
    fecha: '2026-12-28', cuando: 'Lunes 28 dic', hora: '17:30', horario: 'De 17:30 a 19:30',
    lugar: 'Centro cultural', dir: 'C/ Ejemplo 20, Seseña Nuevo', precio: ['Gratis', 'Hasta completar aforo'],
    que: 'Una película clásica en pantalla grande y un rato para comentarla.', apuntarse: LIBRE,
    acceso: ['Accesible en silla de ruedas', 'En castellano'], organiza: 'Ayuntamiento de Seseña' },
  { id: 'club-lectura', nombre: 'Club de lectura', cat: 1, cp: 45221, km: 0.3, home: 1, interes: true,
    fecha: '2026-12-29', cuando: 'Martes 29 dic', hora: '18:00', horario: 'De 18:00 a 19:30',
    lugar: 'Biblioteca municipal', dir: 'C/ Ejemplo 7, Esquivias', precio: ['Gratis', 'La biblioteca presta el libro'],
    que: 'Un grupo que lee un libro al mes y se reúne para comentarlo.', apuntarse: LIBRE,
    acceso: ['Accesible en silla de ruedas', 'En castellano'], organiza: 'Biblioteca municipal de Esquivias' },
  { id: 'merienda', nombre: 'Merienda para conocer gente', cat: 4, cp: 45222, km: 0.6, home: 2, interes: true,
    fecha: '2026-12-30', cuando: 'Miércoles 30 dic', hora: '17:00', horario: 'De 17:00 a 19:00',
    lugar: 'Hogar del jubilado', dir: 'C/ Ejemplo 15, Borox', precio: ['Gratis', 'Abierto a todo el mundo'],
    que: 'Café, juegos de mesa y conversación para conocer a personas del pueblo.', apuntarse: LIBRE,
    acceso: ['Accesible en silla de ruedas', 'Esfuerzo físico bajo', 'En castellano'], organiza: 'Asociación de mayores de Borox' },
];

const NOVEDADES = [
  ['paseo', '#0E9AA7', 'Detección precoz', 'La importancia de la detección temprana en el adulto mayor'],
  ['movil', '#3F51B5', 'Neuroinfo', 'La tecnología como facilitadora de las actividades de la vida diaria'],
  ['gazpacho', '#9EC938', 'Nutrición', 'Gazpacho de sandía'],
];
