/* Prototipo Letras a Palabras — flujo completo: inicio → 8 palabras → resultado.
   Diseños: Figma Portal del Cliente, secciones 4119:1067 (inicio), 4242:8705 (juego), 4272:8933 (resultado). */

const DEVICE = document.body.dataset.device || 'mobile';
const CENTRAL = 'A';
const CORRECT_DELAY = 2000; // "¡Correcto!" se mantiene ~2 s antes de pasar

// Las 7 letras son las mismas en toda la partida (orden inicial como en Figma: E S [A] T / N R I)
const LETTERS = ['E', 'S', 'A', 'T', 'N', 'R', 'I'];
const WORDS = [
  { w: 'ASA',        def: 'Parte de una taza o de un cesto por donde se agarra.' },
  { w: 'RATA',       def: 'Animal roedor de cola larga.' },
  { w: 'TARTA',      def: 'Pastel grande, normalmente redondo, que se toma de postre o en celebraciones.' },
  { w: 'SIRENA',     def: 'Ser de los cuentos, mitad mujer y mitad pez.' },
  { w: 'TERNERA',    def: 'Cría de la vaca.' },
  { w: 'SERENATA',   def: 'Música que se canta o se toca de noche en la calle para alguien.' },
  { w: 'ARTESANIA',  def: 'Trabajo hecho a mano por un artesano.' },
  { w: 'ESTANTERIA', def: 'Mueble con estantes para colocar libros u objetos.' },
];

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
  const hero = `<div class="hero" aria-hidden="true"><div class="hero-inner">
      <div class="row"><span class="cas">C</span><span class="cas">A</span><span class="cas">R</span><span class="cas act"></span><span class="cas emp"></span></div>
      <div class="board"><div class="r">${['C', 'S', 'A', 'O'].map(l => `<span class="tile${l === 'A' ? ' c' : ''}">${l}</span>`).join('')}</div>
      <div class="r">${['T', 'R', 'L'].map(l => `<span class="tile">${l}</span>`).join('')}</div></div></div></div>`;
  const title = `<div class="home-title"><h2>Letras a Palabras</h2>
      <p>Descubre 8 palabras con 7 letras. Un rato para ejercitar el lenguaje y la memoria.</p></div>`;
  const points = `<section class="points-card" aria-label="Tus puntos">
      <div class="top">${coin(52)}<div><b>${state.totalPoints} puntos</b><span>acumulados en ${state.totalGames} partidas</span></div></div>
      <div class="rule">Ganas 1 punto si aciertas 6 de las 8 palabras, y 1 punto extra si las aciertas todas.</div>
      <button class="link" type="button">Ver todas mis partidas <img src="assets/chevron-white.svg" alt=""></button></section>`;
  const nueva = `<section class="acard"><span class="over">Nueva partida</span>
      <p>8 palabras por descubrir. La letra central va en todas y cada palabra tiene 2 intentos.</p>
      <h3 id="dif">Elige la dificultad</h3>
      <div class="seg" role="group" aria-labelledby="dif">${['Fácil', 'Medio', 'Difícil'].map(d => `<button type="button" data-dif="${d}" aria-pressed="${d === state.difficulty}">${d}</button>`).join('')}</div>
      <span class="nota-dif">Cuanto más difícil, palabras más largas y con letras menos habituales.</span>
      <button class="btn btn-primary btn-lg cta" data-act="start">Comenzar partida</button></section>`;
  const como = `<section class="acard"><span class="over">¿Cómo jugar?</span>
      <p>¿Primera vez? Te explicamos cómo formar palabras, cómo pedir la definición como pista y cómo se ganan los puntos.</p>
      <button class="btn btn-secondary btn-lg cta" data-act="help">Ver instrucciones</button></section>`;

  let body;
  if (DEVICE === 'desktop') body = `<div class="col-l">${hero}${points}</div><div class="col-r">${title}${nueva}${como}</div>`;
  else if (DEVICE === 'tablet') body = `<div class="col-l">${hero}</div><div class="col-r">${title}${points}${nueva}${como}</div>`;
  else body = `${hero}${title}${points}${nueva}${como}`;

  return `<div class="screen">${header(true)}<main class="home">${body}</main>${footer()}</div>`;
}

/* ---------- juego ---------- */
function newGame() {
  state.game = {
    i: 0,
    results: [],        // 'ok' | 'fail' por palabra
    hints: 0,
    typed: [],
    hint: false,        // definición visible
    tries: 0,           // fallos en la palabra actual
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
    if (g.phase === 'correct') return `<span class="cas ok">${word.w[k]}</span>`;
    if (g.phase === 'failed') return `<span class="cas err">${word.w[k]}</span>`;
    const l = g.typed[k];
    if (l) return `<span class="cas fill">${l}</span>`;
    return `<span class="cas${k === g.typed.length ? ' act' : ''}"></span>`;
  }).join('');

  const playing = g.phase === 'play';
  let aviso = '';
  if (g.phase === 'correct') aviso = `<div class="aviso ok" role="status">¡Correcto!</div>`;
  else if (g.phase === 'failed') aviso = `<div class="aviso err" role="alert">Esa palabra no es válida. Te damos una posible solución.</div>`;
  else if (g.aviso) aviso = `<div class="aviso err" role="alert">${esc(g.aviso)}</div>`;

  const pista = g.hint ? `<div class="pista">${ICON.idea}<span>${esc(word.def)}</span></div>` : '';

  const fichas = lettersInOrder().map(l => `<button class="ficha${l === CENTRAL ? ' c' : ''}" data-letter="${l}" ${playing ? '' : 'disabled'} aria-label="Letra ${l}">${l}</button>`).join('');

  const last = g.i === 7;
  const primary = g.phase === 'failed'
    ? `<button class="btn btn-primary btn-md" data-act="next">${last ? 'Ver resultado' : 'Siguiente palabra'}</button>`
    : `<button class="btn btn-primary btn-md" data-act="check" ${playing && full ? '' : 'disabled'}>Comprobar</button>`;

  const acciones = `<div class="acciones">
      <button class="btn btn-secondary btn-md" data-act="del" ${playing && g.typed.length ? '' : 'disabled'}>${ICON.borrar}Borrar</button>
      <button class="btn btn-secondary btn-md" data-act="hint" ${playing && !g.hint ? '' : 'disabled'}>${ICON.idea}Pista</button>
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
        <p class="ayuda">La ${CENTRAL} va en todas las palabras</p>
        ${acciones}
      </section>
    </main>${footer()}</div>`;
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
function resultCopy(k) {
  if (k === 8) return { t: '¡Perfecto!', s: 'Has acertado las 8 palabras.', pts: 2 };
  if (k === 7) return { t: '¡Conseguido!', s: 'Has acertado 7 de 8 palabras.', pts: 1 };
  if (k === 6) return { t: '¡Conseguido!', s: 'Has acertado 6 de 8 palabras.', pts: 1 };
  if (k === 5) return { t: '¡Casi lo tienes!', s: 'Has acertado 5 de 8 palabras.', pts: 0 };
  if (k >= 1) return { t: '¡Buen intento!', s: `Has acertado ${k} de 8 palabras.`, pts: 0 };
  return { t: '¡A por la próxima!', s: 'Esta vez no ha salido ninguna palabra.', pts: 0 };
}
function renderResult() {
  const g = state.game;
  const k = g.results.filter(r => r === 'ok').length;
  const c = resultCopy(k);
  const coinSize = DEVICE === 'mobile' ? 52 : 64;
  const ganados = c.pts ? `<div class="ganados">${coin(coinSize)}<b>+${c.pts} ${c.pts === 1 ? 'punto' : 'puntos'}</b></div>` : '';
  const pistas = g.hints === 0 ? 'Sin pistas' : `${g.hints} ${g.hints === 1 ? 'pista usada' : 'pistas usadas'}`;
  const filas = WORDS.map((w, i) => `<div class="fila"><span class="num">${i + 1}</span>
      <div class="casillas" aria-label="${w.w}, ${g.results[i] === 'ok' ? 'acertada' : 'no acertada'}">${w.w.split('').map(l => `<span class="cas ${g.results[i] === 'ok' ? 'ok' : 'err'}">${l}</span>`).join('')}</div>
    </div>`).join('');
  return `<div class="screen">${header(true)}
    <main class="result">
      <section class="resumen">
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

/* ---------- instrucciones (Figma 4340:12690) ---------- */
const STEPS = [
  ['8 palabras por partida', 'Cada palabra tiene entre 3 y 10 letras. Al empezar solo sabes cuántas letras tiene.'],
  ['Forma la palabra', 'Toca las letras en orden para formar la palabra. La letra marcada en verde tiene que estar en todas las palabras. Puedes repetir las letras varias veces en la palabra. Usa «Borrar» para corregir y «Mezclar letras» para verlas en otro orden.'],
  ['Pide una pista', 'Si no se te ocurre, pulsa «Pista» y verás la definición de una de las palabras posibles.'],
  ['Tienes 2 intentos', 'Si fallas el primer intento, te damos la definición. Si fallas el segundo, te enseñamos la palabra y pasas a la siguiente.'],
  ['Gana puntos', 'Ganas 1 punto si aciertas 6 de las 8 palabras, y 1 punto extra si las aciertas todas.'],
];
function renderHelp() {
  const pasos = STEPS.map(([t, b], i) => `<li class="paso">${i === 4 ? coin(32) : `<span class="num-badge">${i + 1}</span>`}
      <div><h3>${t}</h3><p>${b}</p></div></li>`).join('');
  return `<div class="screen">${header(true)}
    <main class="help">
      <div class="help-title"><h2>Cómo jugar</h2></div>
      <ol class="pasos">${pasos}</ol>
      <button class="btn btn-primary btn-lg help-cta" data-act="start">Comenzar partida</button>
    </main>${footer()}</div>`;
}

/* ---------- render ---------- */
// Atajo del visor: abre la thank you page con k de 8 acertadas (no suma puntos)
function demoResult(k) {
  newGame();
  const g = state.game;
  g.results = WORDS.map((_, i) => (i < k ? 'ok' : 'fail'));
  g.hints = k === 8 ? 0 : Math.min(8 - k, 3);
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
  // La partida se guarda para seguir igual al cambiar de device en el visor
  try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch (_) {}
}

const STORE = 'letras-a-palabras-state';
function restore() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE));
    if (saved) Object.assign(state, saved);
    // partida guardada con la versión anterior (otras letras): se descarta
    if (state.game && state.game.order?.length !== LETTERS.length) { state.game = null; if (state.view !== 'home' && state.view !== 'help') state.view = 'home'; }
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
  if (g.typed.join('') === word.w) {
    g.phase = 'correct';
    g.results[g.i] = 'ok';
    render();
    document.getElementById('casillas')?.classList.add('pop');
    setTimeout(next, CORRECT_DELAY);
    return;
  }
  g.tries++;
  if (g.tries === 1) {
    g.aviso = g.hint ? 'Esa palabra no es válida. Te queda un intento.' : 'Esa palabra no es válida. Te damos la definición como pista.';
    if (!g.hint) { g.hint = true; g.hints++; }
    g.typed = [];
    render();
    document.getElementById('casillas')?.classList.add('shake');
  } else {
    g.phase = 'failed';
    g.results[g.i] = 'fail';
    render();
    document.getElementById('casillas')?.classList.add('shake');
  }
}
function next() {
  const g = state.game;
  if (!g || state.view !== 'game') return;
  if (g.i === 7) {
    const k = g.results.filter(r => r === 'ok').length;
    state.totalPoints += resultCopy(k).pts;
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
    case 'hint': g.hint = true; g.hints++; render(); break;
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
