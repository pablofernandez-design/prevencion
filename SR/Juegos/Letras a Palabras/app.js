/* Prototipo Letras a Palabras — flujo completo: inicio → 8 palabras → resultado.
   Diseños: Figma Portal del Cliente, secciones 4119:1067 (inicio), 4242:8705 (juego), 4272:8933 (resultado). */

const DEVICE = document.body.dataset.device || 'mobile';
const CENTRAL = 'A';
const CORRECT_DELAY = 2000; // "¡Correcto!" se mantiene ~2 s antes de pasar

// Las 7 letras son las mismas en toda la partida (orden inicial como en Figma: E S [A] T / N R I)
const LETTERS = ['E', 'S', 'A', 'T', 'N', 'R', 'I'];
// Definiciones (la pista apunta a una palabra, pero vale cualquier palabra válida de esa longitud)
const DEF = {
  ASA: 'Parte de una taza o de un cesto por donde se agarra.',
  TIA: 'Hermana del padre o de la madre.',
  RATA: 'Animal roedor de cola larga.',
  NATA: 'Capa espesa que se forma encima de la leche.',
  RISA: 'Lo que hacemos cuando algo nos hace gracia.',
  TARTA: 'Pastel grande, normalmente redondo, que se toma de postre o en celebraciones.',
  ARENA: 'Granitos de piedra que cubren la playa.',
  TAREA: 'Trabajo que hay que hacer.',
  SIRENA: 'Ser de los cuentos, mitad mujer y mitad pez.',
  ANTENA: 'Aparato del tejado que recoge la señal de la televisión.',
  TIERRA: 'Planeta en el que vivimos.',
  TERNERA: 'Cría de la vaca.',
  SERENATA: 'Música que se canta o se toca de noche en la calle para alguien.',
  ARRASTRE: 'Acción de llevar algo tirando de ello por el suelo.',
  RESTANTE: 'Lo que queda de algo.',
  ARTESANIA: 'Trabajo hecho a mano por un artesano.',
  ESTANTERIA: 'Mueble con estantes para colocar libros u objetos.',
  ENTRENARAS: 'Lo que harás tú para preparar un partido (verbo entrenar, en futuro).',
};
// Longitudes por nivel: Fácil 3,3,4,4,5,5,6,6 · Medio 4,4,5,5,6,6,8,8 · Difícil 5,6,7,8,8,9,10,10
const LEVELS = {
  'Fácil':   { pistas: 8, words: ['ASA', 'TIA', 'RATA', 'NATA', 'TARTA', 'ARENA', 'SIRENA', 'ANTENA'] },
  'Medio':   { pistas: 4, words: ['RATA', 'RISA', 'TARTA', 'TAREA', 'SIRENA', 'TIERRA', 'SERENATA', 'ARRASTRE'] },
  'Difícil': { pistas: 2, words: ['ARENA', 'ANTENA', 'TERNERA', 'SERENATA', 'RESTANTE', 'ARTESANIA', 'ESTANTERIA', 'ENTRENARAS'] },
};
// Palabras válidas: diccionario libre de español (assets/palabras.js) + lista de muestra de respaldo
const VALID = new Set(Object.keys(DEF).concat(window.PALABRAS_VALIDAS || [], [
  'ATA', 'ARA', 'ESA', 'ERA', 'RIA', 'ASTA', 'ARTE', 'ANTE', 'ATAR', 'ARAR', 'AREA', 'RANA', 'SANA', 'SETA', 'TASA', 'TARA', 'TIRA',
  'ANTES', 'RATAS', 'TIRAR', 'SANAR', 'ENTRA', 'RENTA', 'TESTA', 'SARTEN', 'ARENAS', 'TAREAS', 'ENTRAR', 'RENTAR', 'ATENTA', 'TETERA',
  'ESTERA', 'SERENA', 'ARISTA', 'ANTENAS', 'TIERRAS', 'ARTISTA', 'ESTRENA', 'ENTRANTE', 'ARTISTAS', 'SARTENES', 'TERNERAS',
  'ASISTENTE', 'RESTANTES', 'ARTESANAS', 'ENTRANTES',
]));
const isValid = w => w.includes(CENTRAL) && VALID.has(w);
let WORDS = wordsFor('Fácil');
function wordsFor(level) { return LEVELS[level].words.map(w => ({ w, def: DEF[w] })); }

// Tamaño de casilla según device y longitud (Figma: mobile 3–5→64, 6→58, 7→50, 8→43, 9→38, 10→33)
function casillaSize(n) {
  if (DEVICE === 'mobile') return ({ 3: 64, 4: 64, 5: 64, 6: 58, 7: 50, 8: 43, 9: 38, 10: 33 })[n] || 33;
  if (DEVICE === 'tablet') return 64;
  return n <= 9 ? 64 : 58;
}

const ICON = {
  borrar: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8.5 5h11a1.5 1.5 0 0 1 1.5 1.5v11a1.5 1.5 0 0 1-1.5 1.5h-11L3 12l5.5-7Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="m11 9 6 6m0-6-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  idea: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.4.3.6.8.6 1.3V16h6v-.9c0-.5.2-1 .6-1.3A6 6 0 0 0 12 3Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  mezclar: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.6-4.5M4 13a8 8 0 0 0 14.6 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M5 2.5v4h4M19 21.5v-4h-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

const state = {
  difficulty: 'Fácil',
  totalPoints: 8,
  totalGames: 12,
  view: 'home',
  game: null,
};

const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- comunes ---------- */
function header(back) {
  const showBack = back && !(DEVICE === 'mobile' && state.view === 'home');
  return `<header class="app-header">
    ${showBack ? '<button class="back" data-act="home" aria-label="Volver"><img src="assets/arrow-left.svg" alt=""></button>' : ''}
    <h1>Letras a Palabras</h1></header>`;
}
function footer() {
  return `<footer class="app-footer"><div class="l"><img src="assets/logo-qida-green.svg" alt="Qida"><span>© 2026 Qida</span></div>
    <nav><a><span class="long">Términos y condiciones</span><span class="short">Términos</span></a><a>Privacidad</a><a>Ayuda</a></nav></footer>`;
}
const coin = size => `<span class="coin" style="--coin:${size}px"><img src="assets/star-coin.svg" alt=""></span>`;

/* ---------- inicio ---------- */
function renderHome() {
  // Portada de Figma (4473:95461); el fondo verde del hero rellena lo que sobre según el tamaño
  const hero = `<div class="hero"><img class="portada" src="assets/portada.svg" alt="" aria-hidden="true"></div>`;
  const title = `<div class="home-title"><h2>Letras a Palabras</h2>
      <p>Descubre 8 palabras con 7 letras. Un rato para ejercitar el lenguaje y la memoria.</p></div>`;
  const points = `<section class="points-card" aria-label="Tus puntos">
      <div class="top">${coin(52)}<div><b>${state.totalPoints} puntos</b><span>acumulados en ${state.totalGames} partidas</span></div></div>
      <div class="rule">Ganas 1 punto si aciertas 6 de las 8 palabras, y 1 punto extra si las aciertas todas sin usar pistas.</div>
      <button class="link" type="button">Ver todas mis partidas <img src="assets/chevron-white.svg" alt=""></button></section>`;
  const nueva = `<section class="acard"><span class="over">Nueva partida</span>
      <h3 id="dif">Elige la dificultad</h3>
      <div class="seg" role="group" aria-labelledby="dif">${['Fácil', 'Medio', 'Difícil'].map(d => `<button type="button" data-dif="${d}" aria-pressed="${d === state.difficulty}">${d}</button>`).join('')}</div>
      <button class="btn btn-primary btn-lg cta" data-act="start">Comenzar partida</button></section>`;
  const como = `<section class="acard"><span class="over">¿Cómo jugar?</span>
      <p>¿Primera vez? Te explicamos cómo formar palabras, cómo pedir la definición como pista y cómo se ganan los puntos.</p>
      <button class="btn btn-secondary btn-lg cta" data-act="help">Ver instrucciones</button></section>`;

  let body;
  if (DEVICE === 'desktop') body = `<div class="col-l">${hero}${points}</div><div class="col-r">${title}${nueva}${como}</div>`;
  else if (DEVICE === 'tablet') body = `<div class="col-l">${hero}</div><div class="col-r">${title}${points}${como}</div>`;
  else body = `${hero}${title}${points}${como}`;

  // Mobile y tablet: la card «Nueva partida» entera (dificultad + botón) fija abajo, a todo el ancho
  const bar = DEVICE === 'desktop' ? '' : `<div class="cta-bar">${nueva}</div>`;
  return `<div class="screen">${header(true)}<main class="home">${body}</main>${bar}${footer()}</div>`;
}

/* ---------- juego ---------- */
function newGame() {
  WORDS = wordsFor(state.difficulty);
  state.game = {
    level: state.difficulty,
    pistas: LEVELS[state.difficulty].pistas, // pistas de la partida según nivel
    i: 0,
    results: [],        // 'ok' | 'fail' por palabra
    found: [],          // palabra con la que se acertó (puede ser otra válida)
    hints: 0,
    typed: [],
    hint: false,        // definición visible (la pide la persona)
    tries: 0,           // fallos en la palabra actual (sin límite; a partir del 4.º se destaca «Pista»)
    phase: 'play',      // play | correct | failed
    order: [...LETTERS], // se mantiene entre palabras; «Mezclar letras» lo cambia
  };
  startWord();
}
function startWord() {
  const g = state.game;
  g.typed = []; g.hint = false; g.tries = 0; g.phase = 'play'; g.aviso = null;
}
function lettersInOrder() {
  return state.game.order;
}
// Mezcla las 7 letras, también la central, y nunca deja el mismo orden
function shuffle(order) {
  let next;
  do {
    next = [...order];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
  } while (next.join('') === order.join(''));
  return next;
}

function tramosHTML(current, results, finished) {
  return `<div class="tramos">${Array.from({ length: 8 }, (_, k) => {
    let c = '';
    if (finished) c = results[k] === 'ok' ? 'ok' : 'fail';
    else if (results[k] === 'fail') c = 'fail';
    else if (results[k] === 'ok') c = 'done';
    else if (k === current) c = 'cur';
    return `<i class="${c}"></i>`;
  }).join('')}</div>`;
}

function renderGame() {
  const g = state.game;
  const word = WORDS[g.i];
  const n = word.w.length;
  const cw = casillaSize(n);
  const full = g.typed.length === n;

  const cas = Array.from({ length: n }, (_, k) => {
    if (g.phase === 'correct') return `<span class="cas ok">${(g.found[g.i] || word.w)[k]}</span>`;
    if (g.phase === 'failed') return `<span class="cas err">${word.w[k]}</span>`;
    const l = g.typed[k];
    if (l) return `<span class="cas fill">${l}</span>`;
    return `<span class="cas${k === g.typed.length ? ' act' : ''}"></span>`;
  }).join('');

  const playing = g.phase === 'play';
  let aviso = '';
  if (g.phase === 'correct') aviso = `<div class="aviso ok" role="status">¡Correcto!</div>`;
  else if (g.phase === 'failed') aviso = `<div class="aviso err" role="alert">Esta es una posible solución. La palabra cuenta como fallo.</div>`;
  else if (g.aviso) aviso = `<div class="aviso err" role="alert">${esc(g.aviso)}</div>`;

  const pista = g.hint ? `<div class="pista">${ICON.idea}<div class="pista-txt"><span>${esc(word.def)}</span>
      <small>Puedes usar otra palabra si la sabes.</small></div></div>` : '';

  const fichas = lettersInOrder().map(l => `<button class="ficha${l === CENTRAL ? ' c' : ''}" data-letter="${l}" ${playing ? '' : 'disabled'} aria-label="Letra ${l}">${l}</button>`).join('');

  const last = g.i === 7;
  const primary = g.phase === 'failed'
    ? `<button class="btn btn-primary btn-md" data-act="next">${last ? 'Ver resultado' : 'Siguiente palabra'}</button>`
    : `<button class="btn btn-primary btn-md" data-act="check" ${playing && full ? '' : 'disabled'}>Comprobar</button>`;

  const acciones = `<div class="acciones">
      <button class="btn btn-secondary btn-md" data-act="del" ${playing && g.typed.length ? '' : 'disabled'}>${ICON.borrar}Borrar</button>
      ${ayudaBtn(g, playing)}
      <button class="btn btn-secondary btn-md" data-act="shuffle" ${playing ? '' : 'disabled'}>${ICON.mezclar}Mezclar letras</button>
      ${primary}</div>`;

  return `<div class="screen is-game">${header(true)}
    <main class="game">
      <section class="card-dark" aria-label="Palabra ${g.i + 1} de 8">
        <div class="progress"><div class="label">Palabra ${g.i + 1} de 8</div>${tramosHTML(g.i, g.results, false)}</div>
        <div class="cuerpo">
          <p class="etiqueta">Busca una palabra de ${n} letras</p>
          ${pista}
          <div class="casillas" id="casillas" style="--cw:${cw}px" aria-live="polite">${cas}</div>
          ${aviso}
        </div>
      </section>
      <section class="zona" aria-label="Letras">
        <div class="fichas">${fichas}</div>
        ${acciones}
      </section>
    </main>${footer()}</div>`;
}

// «Pista (quedan de total)» → al pedirla pasa a «Solución»; destacada a partir del 4.º fallo
function ayudaBtn(g, playing) {
  if (g.hint) return `<button class="btn btn-secondary btn-md" data-act="solution" ${playing ? '' : 'disabled'}>Solución</button>`;
  const left = g.pistas - g.hints;
  const dest = playing && left > 0 && g.tries > 3 ? ' destacada' : '';
  return `<button class="btn btn-secondary btn-md${dest}" data-act="hint" ${playing && left > 0 ? '' : 'disabled'}
    aria-label="Pista, quedan ${left} de ${g.pistas}">${ICON.idea}Pista (${left} de ${g.pistas})</button>`;
}

function fitCasillas() {
  const el = document.getElementById('casillas');
  if (!el) return;
  const n = el.children.length;
  const target = parseFloat(el.style.getPropertyValue('--cw'));
  const avail = el.parentElement.clientWidth;
  const max = Math.floor((avail - (n - 1) * 4) / n);
  if (max < target) el.style.setProperty('--cw', max + 'px');
}

/* ---------- resultado ---------- */
// 8/8 sin pistas = 2 puntos y la explicación del punto extra; 8/8 con pistas = 1 punto, sin explicación
function resultCopy(k, hints = 0) {
  if (k === 8 && hints === 0) return { t: '¡Perfecto!', s: 'Has acertado las 8 palabras.', pts: 2, confeti: true,
    explica: 'Te damos un punto extra por completar todas las palabras sin usar pistas.' };
  if (k === 8) return { t: '¡Perfecto!', s: 'Has acertado las 8 palabras.', pts: 1, confeti: true };
  if (k === 7) return { t: '¡Conseguido!', s: 'Has acertado 7 de 8 palabras.', pts: 1 };
  if (k === 6) return { t: '¡Conseguido!', s: 'Has acertado 6 de 8 palabras.', pts: 1 };
  if (k === 5) return { t: '¡Casi lo tienes!', s: 'Has acertado 5 de 8 palabras.', pts: 0 };
  if (k >= 1) return { t: '¡Buen intento!', s: `Has acertado ${k} de 8 palabras.`, pts: 0 };
  return { t: '¡A por la próxima!', s: 'Esta vez no ha salido ninguna palabra.', pts: 0 };
}
function renderResult() {
  const g = state.game;
  const k = g.results.filter(r => r === 'ok').length;
  const c = resultCopy(k, g.hints);
  const coinSize = DEVICE === 'mobile' ? 52 : 64;
  const ganados = c.pts ? `<div class="ganados">${coin(coinSize)}<div class="ganados-txt"><b>+${c.pts} ${c.pts === 1 ? 'punto' : 'puntos'}</b>
      ${c.explica ? `<span class="explica">${c.explica}</span>` : ''}</div></div>` : '';
  const pistas = g.hints === 0 ? 'Sin pistas' : `${g.hints} ${g.hints === 1 ? 'pista usada' : 'pistas usadas'}`;
  const filas = WORDS.map((w, i) => { const ww = g.found[i] || w.w; return `<div class="fila"><span class="num">${i + 1}</span>
      <div class="casillas" aria-label="${ww}, ${g.results[i] === 'ok' ? 'acertada' : 'no acertada'}">${ww.split('').map(l => `<span class="cas ${g.results[i] === 'ok' ? 'ok' : 'err'}">${l}</span>`).join('')}</div>
    </div>`; }).join('');
  return `<div class="screen">${header(true)}
    <main class="result">
      <section class="resumen">${k >= 6 ? confetiHTML() : ''}
        <div class="progress"><div class="label">${k} de 8 acertadas</div>${tramosHTML(-1, g.results, true)}</div>
        <div class="resultado">
          <div><h2>${c.t}</h2><p class="sub">${c.s}</p></div>
          ${ganados}
          <div class="chips"><span class="chip">Nivel ${state.difficulty.toLowerCase()}</span><span class="chip">${pistas}</span></div>
        </div>
      </section>
      <section class="tus">
        <div><h3>Tus palabras</h3><p class="desc">Repasa las 8 palabras de esta partida. En rojo, las que se te resistieron.</p></div>
        <div class="lista">${filas}</div>
        <div class="res-acciones">
          <button class="btn btn-primary btn-md" data-act="start">Jugar otra partida</button>
          <button class="btn btn-secondary btn-md" data-act="home">Volver a Juegos</button>
        </div>
      </section>
    </main>${footer()}</div>`;
}

// Confeti de Magic UI (magicui.design/docs/components/confetti), que usa canvas-confetti:
// un lienzo sobre el resumen y un disparo con las opciones por defecto al llegar al resultado.
function confetiHTML() {
  return '<canvas class="confeti" aria-hidden="true"></canvas>';
}
function fireConfetti() {
  const g = state.game;
  const canvas = document.querySelector('.resumen .confeti');
  if (!canvas || !window.confetti || g.confetiFired) return;
  g.confetiFired = true;
  const fire = window.confetti.create(canvas, { resize: true, useWorker: true });
  fire({ disableForReducedMotion: true });
}

/* ---------- instrucciones (Figma 4340:12690): solo informativa, se vuelve con la flecha ---------- */
const STEPS = [
  ['8 palabras por partida', 'Busca 8 palabras. Solo sabes cuántas letras tiene cada una. A mayor dificultad, palabras más largas.'],
  ['Forma la palabra', 'Toca las letras en orden. La letra destacada en verde está en todas las palabras. Puedes repetir letras.'],
  ['Pide una pista', 'Si te atascas, pulsa «Pista» y verás una definición. Tienes 8 pistas en fácil, 4 en medio y 2 en difícil.'],
  ['Prueba las veces que quieras', 'Si la palabra no vale, se borra y puedes volver a probar. «Solución» te enseña la palabra, pero cuenta como fallo.'],
  ['Gana puntos', 'Ganas 1 punto si aciertas 6 de las 8 palabras. Si aciertas las 8 sin pistas, ganas 1 punto adicional.'],
];
function renderHelp() {
  const pasos = STEPS.map(([t, b], i) => `<li class="paso">${i === 4 ? coin(DEVICE === 'desktop' ? 48 : 32) : `<span class="num-badge">${i + 1}</span>`}
      <div><h3>${t}</h3><p>${b}</p></div></li>`).join('');
  const main = DEVICE === 'desktop'
    // Desktop: misma rejilla que el inicio (portada a la izquierda) y los pasos en una sola card
    ? `<main class="help"><div class="col-l"><div class="hero"><img class="portada" src="assets/portada.svg" alt="" aria-hidden="true"></div></div>
      <div class="col-r"><div class="help-title"><h2>Cómo jugar</h2></div><ol class="pasos">${pasos}</ol></div></main>`
    : `<main class="help"><div class="help-title"><h2>Cómo jugar</h2></div><ol class="pasos">${pasos}</ol></main>`;
  return `<div class="screen">${header(true)}${main}${footer()}</div>`;
}

/* ---------- render ---------- */
// Atajo del visor: abre la thank you page con k de 8 acertadas (no suma puntos)
function demoResult(k, hints) {
  newGame();
  const g = state.game;
  g.results = WORDS.map((_, i) => (i < k ? 'ok' : 'fail'));
  g.hints = hints ?? (k === 8 ? 0 : Math.min(8 - k, g.pistas));
  g.i = WORDS.length - 1; g.phase = 'play';
  state.view = 'result';
  render();
}
function render() {
  let html = '';
  if (state.view === 'home') html = renderHome();
  else if (state.view === 'game') html = renderGame();
  else if (state.view === 'help') html = renderHelp();
  else html = renderResult();
  app.innerHTML = html;
  fitCasillas();
  if (state.view === 'result') fireConfetti();
  // La partida se guarda para seguir igual al cambiar de device en el visor
  try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch (_) {}
}

const STORE = 'letras-a-palabras-state';
function restore() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE));
    if (saved) Object.assign(state, saved);
    // partida guardada con la versión anterior (otras letras): se descarta
    if (state.game && (state.game.order?.length !== LETTERS.length || !state.game.level)) { state.game = null; if (state.view !== 'home' && state.view !== 'help') state.view = 'home'; }
    if (state.game) WORDS = wordsFor(state.game.level);
  } catch (_) {}
  // si se cambió de device durante el «¡Correcto!», se retoma el paso a la siguiente palabra
  if (state.view === 'game' && state.game?.phase === 'correct') setTimeout(next, CORRECT_DELAY);
}

/* ---------- acciones ---------- */
function type(l) {
  const g = state.game;
  if (g.phase !== 'play') return;
  const n = WORDS[g.i].w.length;
  if (g.typed.length >= n) return;
  g.typed.push(l);
  g.aviso = null;
  render();
}
function check() {
  const g = state.game;
  const word = WORDS[g.i];
  if (g.phase !== 'play' || g.typed.length !== word.w.length) return;
  const typed = g.typed.join('');
  const repetida = g.found.includes(typed);
  if (!repetida && (typed === word.w || isValid(typed))) { // vale cualquier palabra válida, con o sin pista
    g.phase = 'correct';
    g.results[g.i] = 'ok';
    g.found[g.i] = typed;
    render();
    document.getElementById('casillas')?.classList.add('pop');
    setTimeout(next, CORRECT_DELAY);
    return;
  }
  // sin límite de intentos ni contador; el fallo no muestra la pista
  g.tries++;
  const left = g.pistas - g.hints;
  // el mensaje dice por qué no vale: no lleva la A, ya está encontrada o no está en el diccionario
  const causa = !typed.includes(CENTRAL) ? `Tiene que llevar la ${CENTRAL}.`
    : repetida ? 'Esa ya la has encontrado.'
    : 'No tenemos esa palabra en el diccionario.';
  g.aviso = g.tries > 3 && !g.hint && left > 0
    ? `${causa} Si te atascas, pide una pista.`
    : `${causa} Prueba con otra.`;
  g.typed = [];
  render();
  document.getElementById('casillas')?.classList.add('shake');
}
// «Solución»: enseña la palabra y cuenta como fallo
function solution() {
  const g = state.game;
  g.phase = 'failed';
  g.results[g.i] = 'fail';
  g.aviso = null;
  render();
}
function next() {
  const g = state.game;
  if (!g || state.view !== 'game') return;
  if (g.i === 7) {
    const k = g.results.filter(r => r === 'ok').length;
    state.totalPoints += resultCopy(k, g.hints).pts;
    state.totalGames += 1;
    state.view = 'result';
  } else {
    g.i++;
    startWord();
  }
  render();
  window.scrollTo(0, 0);
}

app.addEventListener('click', e => {
  const t = e.target.closest('[data-act],[data-letter],[data-dif]');
  if (!t || t.disabled) return;
  if (t.dataset.letter) return type(t.dataset.letter);
  if (t.dataset.dif) { state.difficulty = t.dataset.dif; return render(); }
  const g = state.game;
  switch (t.dataset.act) {
    case 'start': newGame(); state.view = 'game'; render(); window.scrollTo(0, 0); break;
    case 'home': state.view = 'home'; render(); window.scrollTo(0, 0); break;
    case 'help': state.view = 'help'; render(); window.scrollTo(0, 0); break;
    case 'del': g.typed.pop(); g.aviso = null; render(); break;
    case 'hint': if (g.hints < g.pistas) { g.hint = true; g.hints++; g.aviso = null; } render(); break;
    case 'solution': solution(); break;
    case 'shuffle': g.order = shuffle(g.order); render(); break;
    case 'check': check(); break;
    case 'next': next(); break;
  }
});

document.addEventListener('keydown', e => {
  if (state.view !== 'game') return;
  const g = state.game;
  if (g.phase === 'failed' && e.key === 'Enter') return next();
  if (g.phase !== 'play') return;
  const k = e.key.toUpperCase();
  if (e.key === 'Backspace') { g.typed.pop(); g.aviso = null; render(); }
  else if (e.key === 'Enter') check();
  else if (/^[A-ZÑ]$/.test(k) && LETTERS.includes(k)) type(k);
});

window.addEventListener('resize', () => { if (state.view === 'game') render(); });

restore();
render();
