/* Prototipo local. Todo el estado vive en memoria: al recargar la página, vuelve al principio. */

const SEG_ANIMACION = 3500; // lo que dura cada animación del diario por voz

const estado = {
  hechas: new Set(),      // actividades de hoy ya hechas
  diarioHecho: false,
  mes: 1,
  dia: 6,                 // índice en DIAS (domingo)
  verMes: false,
  semana: 14,             // lunes de la semana visible
  noche: null,            // día elegido en resultados
};
let diario = null;        // { paso: 'voz'|'pregunta'|'revisar'|'fin', ... }
let temporizador = null;
let devolverFoco = null;

const $ = s => document.querySelector(s);
const ico = n => `<span class="ico">${ICONS[n]}</span>`;
const mod = (n, m) => ((n % m) + m) % m;
const hora = m => { m = mod(Math.round(m), 1440); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
const dur = m => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
const a5 = m => Math.round(m / 5) * 5;
const diaSemana = d => mod(d - 7, 7); // el 7 de diciembre de 2026 es lunes

/* ---------- Cálculos del sueño ---------- */
function calcular(r) {
  const cama = mod(r.levantarse - r.acostarse, 1440);
  const tardar = OPC_DORMIR[r.dormirse].m, despierto = OPC_DESPIERTO[r.despierto].m;
  const exacto = Math.max(0, cama - tardar - despierto);
  const dormido = a5(exacto);
  return { cama, tardar, despierto, exacto, dormido, eficiencia: cama ? Math.round(dormido / cama * 100) : 0 };
}
function frase(ef) {
  if (ef >= 85) return 'Dormiste casi toda la noche';
  if (ef >= 65) return 'Dormiste buena parte de la noche';
  return 'Dormiste una parte de la noche';
}
function media() {
  const ns = Object.values(NOCHES), n = ns.length;
  const prom = f => ns.reduce((s, x) => s + f(x), 0) / n;
  // Las horas de acostarse se promedian alrededor de medianoche.
  return {
    dormido: a5(prom(x => calcular(x).exacto)),
    cama: a5(prom(x => calcular(x).cama)),
    acostarse: a5(prom(x => x.acostarse < 720 ? x.acostarse + 1440 : x.acostarse)),
    levantarse: a5(prom(x => x.levantarse)),
  };
}

/* ---------- Cabecera ---------- */
$('#header').innerHTML = `
  <div class="header-in">
    <a class="logo" href="#inicio" aria-label="Qida, ir al inicio">${ICONS.logo}</a>
    <nav class="nav" aria-label="Principal">
      <button data-act="fuera">${ico('user')}Espacio personal<span class="ico s16">${ICONS.chevron}</span></button>
      <button data-act="fuera">${ico('grid')}Contenidos</button>
      <button data-act="fuera">${ico('games')}Juegos</button>
    </nav>
    <div class="header-dcha">
      <button class="ib" data-act="fuera" aria-label="Mensajes">${ico('chat')}</button>
      <button class="ib" data-act="fuera" aria-label="Llamar">${ico('phone')}</button>
      <button class="ib solo-movil" data-act="fuera" aria-label="Menú">${ico('menu')}</button>
      <button class="perfil" data-act="fuera"><b>NA</b>Nombre Apellidos</button>
    </div>
  </div>`;

/* ---------- Piezas ---------- */
function cardActividad(id, esHoy) {
  const a = ACT[id];
  const hecha = esHoy && (a.tipo === 'diario' ? estado.diarioHecho : estado.hechas.has(id));
  const texto = a.tipo === 'diario' && !esHoy ? a.otroDia : a.texto;
  let pie = '';
  if (hecha) pie = `<p class="hecho"><span class="check">${ICONS.check}</span>${a.tipo === 'diario' ? 'Diario completado' : '¡Actividad hecha!'}</p>`;
  else if (a.tipo === 'portal') pie = `<button class="btn sm verde" data-act="juegos" data-id="${id}" data-hoy="${esHoy ? 1 : ''}">${a.boton}</button>`;
  else if (esHoy && a.tipo === 'externa') pie = `<button class="btn sm linea" data-act="hecha" data-id="${id}">Marcar como hecha</button>`;
  else if (esHoy) pie = `<button class="btn sm morado" data-act="diario">Completar mi diario</button>`;
  return `<article class="act ${a.area} ${hecha ? 'es-hecha' : ''}">
    <h3 class="area"><i></i>${AREAS[a.area]}</h3><p>${texto}</p>${pie}</article>`;
}
function banda(etiqueta, titulo, boton, act) {
  return `<section class="banda"><span class="banda-ico">${ICONS.sleep}</span>
    <p class="banda-et">${etiqueta}</p><h2>${titulo}</h2>
    <button class="btn claro" data-act="${act}">${boton}</button></section>`;
}
const volver = (titulo, a) => `<div class="volver"><a href="#${a}" aria-label="Volver">${ico('back')}</a><h1>${titulo}</h1></div>`;

/* ---------- Inicio ---------- */
function inicio() {
  const acceso = (i, t, act, c = '') => `<button class="acceso ${c}" data-act="${act}"><span>${ICONS[i]}</span>${t}</button>`;
  return `<div class="pag inicio">
    <div class="saludo"><h1>¡Hola de nuevo!</h1><p>Nos alegra verte. Aquí tienes todo tu seguimiento de prevención en un mismo lugar.</p></div>
    <section class="legal card"><img src="img/legal.jpg" alt="">
      <div><p class="ceja">Servicio de información legal</p><h2>¿Están tus decisiones importantes protegidas para el futuro?</h2>
      <p class="gris">Descúbrelo en solo 2 minutos y conoce las opciones que tienes a tu alcance.</p></div>
      <button class="btn verde" data-act="fuera">Comprobar ahora</button></section>
    <section><h2 class="t-sec">Tu plan de hoy</h2><div class="card hoy">
      <div class="acts">${SEMANA[6].map(i => cardActividad(i, true)).join('')}</div>
      <a class="enlace" href="#mi-plan">Ver todo mi plan ${ico('arrow')}</a></div></section>
    <section><h2 class="t-sec">Accesos rápidos</h2><div class="accesos">
      ${acceso('grid', 'Contenidos', 'fuera')}${acceso('games', 'Juegos', 'fuera')}${acceso('calendar', 'Mi plan', 'miplan')}${acceso('user', 'Espacio personal', 'fuera', 'oscuro')}</div></section>
    <section><h2 class="t-sec">Novedades</h2><div class="novedades" tabindex="0" role="region" aria-label="Novedades">
      ${NOVEDADES.map(([img, c, cat, t]) => `<article class="nov"><img src="img/${img}.jpg" alt=""><div>
        <p class="ceja"><i style="background:${c}"></i>${cat}</p><h3>${t}</h3>
        <p class="nov-pie"><span>26/08/2026</span><button class="enlace" data-act="fuera">Saber más ${ico('arrow')}</button></p></div></article>`).join('')}</div></section>
    <section><h2 class="t-sec">Tu Orientador/a Personal</h2><div class="op card">
      <span class="op-foto" aria-hidden="true">AP</span><div class="op-n"><h3>Alba Prieto</h3><p>L-V de 9:00 a 18:00</p></div>
      <dl><div><dt>Título académico</dt><dd>Trabajadora social</dd></div><div><dt>Número de colegiado</dt><dd>12616</dd></div></dl>
      <div class="op-b"><button class="btn verde" data-act="fuera">${ico('chat')}Mensaje</button><button class="btn linea" data-act="fuera">${ico('phone')}Llamar</button></div></div></section>
  </div>`;
}

/* ---------- Mi plan ---------- */
function miPlan() {
  const esHoy = estado.mes === 1 && estado.dia === 6;
  return `<div class="pag">${volver('Mi plan', 'inicio')}
    <section><h2 class="t-sub">Tu plan por mes</h2><div class="card plan">
      <div class="plan-cab"><p class="fecha">${ico('calendar')}Hoy es domingo, 20 de diciembre</p>
        <div class="meses" role="group" aria-label="Mes">${[1, 2, 3, 4].map(m =>
          `<button data-act="mes" data-v="${m}" aria-pressed="${estado.mes === m}" class="${m === 1 ? 'actual' : ''}">Mes ${m}</button>`).join('')}</div></div>
      <div class="dias" role="group" aria-label="Día de la semana">${DIAS.map((d, i) =>
        `<button data-act="dia" data-v="${i}" aria-pressed="${estado.dia === i}" aria-label="${d}${i === 6 ? ', hoy' : ''}" class="${i === 6 ? 'actual' : ''}"><span class="corto">${LETRAS[i]}</span><span class="largo">${d}</span></button>`).join('')}</div>
      <h3 class="t-sub">Actividades del ${DIAS[estado.dia].toLowerCase()}</h3>
      <div class="acts">${SEMANA[estado.dia].map(i => cardActividad(i, esHoy)).join('')}</div>
      <button class="enlace centro" data-act="fuera">${ico('download')}Descargar plan completo</button></div></section>
    <section><h2 class="t-sub">Tus planes</h2>${banda('Sueño', 'Accede a tu plan de sueño', 'Ver plan de sueño', 'sueno')}</section></div>`;
}

/* ---------- Sueño ---------- */
function celda(d) {
  if (d < 1 || d > 31) return '<span></span>';
  const llena = !!NOCHES[d], activa = d >= INICIO && d <= HOY;
  if (!activa) return `<span class="num ${d < INICIO ? '' : 'futuro'}">${d}</span>`;
  const sel = d === estado.noche;
  return `<button class="num ${llena ? 'llena' : 'vacia'} ${sel ? 'sel' : ''} ${d === HOY ? 'es-hoy' : ''}" data-act="noche" data-v="${d}" aria-pressed="${sel}"
    aria-label="${DIAS[diaSemana(d)]} ${d} de diciembre${d === HOY ? ', hoy' : ''}, ${llena ? 'rellenado' : 'no rellenado'}"><span>${d}</span></button>`;
}
function donut(c) {
  const R = 101, L = 2 * Math.PI * R, tot = c.exacto + c.tardar + c.despierto || 1;
  let ac = 0;
  const arco = (v, col) => { const l = v / tot * L, s = `<circle cx="116" cy="116" r="${R}" stroke="${col}" stroke-dasharray="${l} ${L - l}" stroke-dashoffset="${-ac}"/>`; ac += l; return s; };
  return `<div class="donut"><svg viewBox="0 0 232 232" fill="none" stroke-width="30" aria-hidden="true"><g transform="rotate(-90 116 116)">
    ${arco(c.exacto, 'var(--sueno)')}${arco(c.tardar, 'var(--sueno-medio)')}${arco(c.despierto, 'var(--sueno-luz)')}</g></svg>
    <p><b>${dur(c.dormido)}</b>durmiendo</p></div>`;
}
function detalleNoche(d) {
  const chip = `<p class="chip">${ico('calendar')}${DIAS[diaSemana(d)]} ${d} de diciembre</p>`;
  const r = NOCHES[d];
  if (!r) {
    if (d === HOY) return `${chip}<div class="sin"><h3>Aún no has rellenado el diario</h3><p>Cuéntanos cómo has dormido esta noche.</p><button class="btn morado" data-act="diario">Completar mi diario</button></div>`;
    return `${chip}<div class="sin"><h3>No rellenaste el diario</h3><p>No hay datos de esta noche.</p></div>`;
  }
  const c = calcular(r), t = frase(c.eficiencia);
  return `${chip}<div class="noche"><h3 class="nt">${t}</h3>${donut(c)}<dl class="datos">
    <div><dt><i style="background:var(--sueno)"></i>Durmiendo</dt><dd>${dur(c.dormido)}</dd></div>
    <div><dt><i style="background:var(--sueno-medio)"></i>Tardaste en dormirte</dt><dd>${OPC_DORMIR[r.dormirse].c}</dd></div>
    <div><dt><i style="background:var(--sueno-luz)"></i>Despierto/a en la noche</dt><dd>${OPC_DESPIERTO[r.despierto].c}</dd></div>
    <div class="total"><dt>En total, en la cama</dt><dd>${dur(c.cama)}</dd></div></dl></div>`;
}
function sueno() {
  if (!estado.noche) estado.noche = HOY;
  const m = media(), s = estado.semana;
  const dias = estado.verMes ? Array.from({ length: 35 }, (_, i) => i) : Array.from({ length: 7 }, (_, i) => s + i);
  return `<div class="pag">${volver('Sueño', 'mi-plan')}<div class="col2">
    <section class="s-prog"><h2 class="t-sub">Tu progreso</h2><div class="card prog"><p class="gris peq">Fase 1</p><h3>${FASES[0][0]}</h3>
      <div class="fases-barra" role="img" aria-label="Fase 1 de 8">${FASES.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>
      <p class="prog-t">Rellena tu diario cada mañana. Así sabremos cómo duermes antes de proponerte cambios.</p>
      <a class="btn linea-m" href="#fases">Ver todas las fases</a></div></section>
    <section class="s-diario"><h2 class="t-sub">Tu diario del sueño</h2><div class="card cal">
      <div class="cal-cab"><button class="ib" data-act="sem" data-v="-7" aria-label="Anterior" ${estado.verMes || s <= 7 ? 'disabled' : ''}>${ico('back')}</button>
        <h3 aria-live="polite">${estado.verMes ? 'Diciembre 2026' : `${s} al ${s + 6} de diciembre`}</h3>
        <button class="ib gira" data-act="sem" data-v="7" aria-label="Siguiente" ${estado.verMes || s >= 14 ? 'disabled' : ''}>${ico('back')}</button></div>
      <div class="rejilla">${LETRAS.map(l => `<b aria-hidden="true">${l}</b>`).join('')}${dias.map(celda).join('')}</div>
      <div class="leyenda"><span><i class="l1"></i>Rellenado</span><span><i class="l2"></i>No rellenado</span><span><i class="l3"></i>Hoy</span></div>
      <button class="enlace morado centro peq" data-act="vermes" aria-expanded="${estado.verMes}">${estado.verMes ? 'Ver solo la semana' : 'Ver todo el mes'}<span class="ico ${estado.verMes ? 'arriba' : ''}">${ICONS.chevron}</span></button>
      <hr>${detalleNoche(estado.noche)}</div></section>
    <section class="s-media"><h2 class="t-sub">Tu media</h2><p class="gris">Desde el 7 de diciembre hasta hoy</p><div class="card media">
      <p class="grande"><b>${dur(m.dormido)}</b> durmiendo</p>
      <div class="barra-m"><i style="flex:${m.dormido}"></i><i style="flex:${m.cama - m.dormido}"></i></div>
      <dl><div><dt>${ico('sleep')}Te acuestas a las</dt><dd>${hora(m.acostarse)}</dd></div><div><dt>${ico('alarm')}Te levantas a las</dt><dd>${hora(m.levantarse)}</dd></div>
      <div class="total"><dt>En total, en la cama</dt><dd>${dur(m.cama)}</dd></div></dl></div></section></div></div>`;
}
function fases() {
  return `<div class="pag">${volver('Progreso del sueño', 'sueno')}<ol class="fases">${FASES.map(([t, d], i) =>
    `<li class="${i === 0 ? 'ahora' : ''}" ${i === 0 ? 'aria-current="step"' : ''}><b class="n">${i + 1}</b><div><p class="gris peq">${i === 0 ? '<span class="desde-t">Ahora · </span>' : ''}Semanas ${i * 2 + 1} y ${i * 2 + 2}</p><h2>${t}</h2></div><p class="fd">${d}</p></li>`).join('')}</ol></div>`;
}

/* ---------- Rutas ---------- */
const RUTAS = { inicio, 'mi-plan': miPlan, sueno, fases };
const ruta = () => RUTAS[location.hash.slice(1)] ? location.hash.slice(1) : 'inicio';
function pintar(conservarFoco) {
  const f = conservarFoco && document.activeElement?.dataset?.act ? { ...document.activeElement.dataset } : null;
  $('#app').innerHTML = RUTAS[ruta()]();
  if (f) document.querySelector(`#app [data-act="${f.act}"]${f.v ? `[data-v="${f.v}"]` : ''}${f.id ? `[data-id="${f.id}"]` : ''}`)?.focus({ preventScroll: true });
}
window.addEventListener('hashchange', () => { if (diario) cerrarDiario(); pintar(); scrollTo(0, 0); $('#app').focus({ preventScroll: true }); });

let tAviso;
function avisar(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('ver'), 3500); }

/* ---------- Diario ---------- */
function abrirDiario() {
  devolverFoco = document.activeElement?.dataset?.act || null;
  document.body.classList.add('con-diario');
  $('#app').inert = true;
  empezarVoz();
}
function cerrarDiario() {
  clearTimeout(temporizador);
  diario = null;
  $('#diario').innerHTML = '';
  document.body.classList.remove('con-diario');
  $('#app').inert = false;
  pintar();
  (devolverFoco && $(`#app [data-act="${devolverFoco}"]`) || $('#app')).focus({ preventScroll: true });
}
function empezarVoz() {
  clearTimeout(temporizador);
  diario = { paso: 'voz', turno: 'escucha', r: { ...RESPUESTAS_VOZ }, cambiadas: new Set() };
  pintarDiario();
  temporizador = setTimeout(() => {
    diario.turno = 'habla'; pintarDiario();
    temporizador = setTimeout(() => { diario.paso = 'revisar'; pintarDiario(); }, SEG_ANIMACION);
  }, SEG_ANIMACION);
}
function empezarManual() {
  clearTimeout(temporizador);
  diario = { paso: 'pregunta', i: 0, r: { ...RESPUESTAS_MANUAL }, cambiadas: new Set(), ayuda: false };
  pintarDiario();
}
const valorCorto = q => q.tipo === 'hora' ? hora(diario.r[q.id]) : q.op[diario.r[q.id]].c;

function vistaVoz() {
  const oye = diario.turno === 'escucha';
  return `<div class="conv"><div class="anim ${oye ? 'oye' : 'habla'}" aria-hidden="true"><i class="o2"></i><i class="o1"></i><span class="circ">${
    oye ? '<u></u><u></u><u></u><u></u><u></u><u></u><u></u>' : ICONS.mic}</span></div>
    <div class="turno" role="status"><h3>${oye ? 'Escucha' : 'Te toca hablar'}</h3><p>${oye ? 'Te hacemos una pregunta sobre tu noche' : 'Responde en voz alta'}</p></div></div>
    <button class="alt" data-act="manual">Prefiero rellenarlo manualmente</button>`;
}
function rueda(q) {
  const v = diario.r[q.id], h = Math.floor(v / 60), m = v % 60;
  const col = (parte, val, tope, paso) => `<div class="rueda" tabindex="0" role="spinbutton" data-rueda="${parte}" aria-label="${parte === 'h' ? 'Hora' : 'Minutos'}" aria-valuemin="0" aria-valuemax="${tope - paso}" aria-valuenow="${val}">${
    [-2, -1, 0, 1, 2].map(k => `<span data-salto="${k}" class="k${Math.abs(k)}">${String(mod(val + k * paso, tope)).padStart(2, '0')}</span>`).join('')}</div>`;
  return `<div class="ruedas">${col('h', h, 24, 1)}<b>:</b>${col('m', m, 60, 5)}</div><p class="ayuda-h">Hemos puesto la hora de ayer.<br>Cámbiala si es necesario.</p>`;
}
function vistaPregunta() {
  const q = PREGUNTAS[diario.i], v = diario.r[q.id], ultima = diario.i === PREGUNTAS.length - 1;
  let cuerpo;
  if (q.tipo === 'hora') cuerpo = rueda(q);
  else cuerpo = `<div class="ops ${q.tipo}" role="radiogroup" aria-labelledby="preg">${q.op.map((o, i) =>
    `<label class="op-l"><input type="radio" name="op" value="${i}" ${v === i ? 'checked' : ''}>${o.cara ? ico(o.cara) : ''}<span>${o.t}</span>${o.cara ? '' : '<i></i>'}</label>`).join('')}</div>`;
  const ayuda = q.ayuda ? `<details class="como" ${diario.ayuda ? 'open' : ''}><summary>${ico('help')}¿Cómo saberlo?<span class="ico chev">${ICONS.chevron}</span></summary>
    <p>Es el tiempo que pasaste despierto/a durante la noche, sumando todas las veces: después de haberte dormido la primera vez y antes de levantarte de la cama. No cuentes lo que tardaste en dormirte al principio, que eso ya lo has anotado antes. No hace falta mirar el reloj; con un cálculo a ojo vale.</p>
    <p class="gris">Ejemplo: si te despertaste 2 veces y cada vez unos 10 minutos, serían unos 20 minutos → «Entre 15 y 30 min».</p></details>` : '';
  return `<div class="progreso"><p>Pregunta ${diario.i + 1} de 6</p><div><i style="width:${(diario.i + 1) / 6 * 100}%"></i></div></div>
    <div class="preg"><h3 id="preg" tabindex="-1">${q.p}</h3>${ayuda}${cuerpo}</div>
    <div class="nav-d">${diario.i ? '<button class="btn linea-m" data-act="ant">Anterior</button>' : ''}
      <button class="btn morado crece" data-act="sig" ${v === null ? 'disabled' : ''}>${ultima ? 'Revisar mi diario' : 'Siguiente'}</button></div>
    <button class="alt" data-act="voz">Prefiero rellenarlo por voz</button>`;
}
function vistaRevisar() {
  const c = calcular(diario.r);
  const fila = q => {
    const ab = diario.abierta === q.id;
    let ed = '';
    if (ab) {
      let ops;
      if (q.tipo === 'hora') { ops = ''; for (let m = q.rango[0]; m <= q.rango[1]; m += 5) { const x = mod(m, 1440); ops += `<option value="${x}" ${x === diario.r[q.id] ? 'selected' : ''}>${hora(x)}</option>`; }
        if (!ops.includes('selected')) ops = `<option value="${diario.r[q.id]}" selected>${hora(diario.r[q.id])}</option>` + ops; }
      else ops = q.op.map((o, i) => `<option value="${i}" ${i === diario.r[q.id] ? 'selected' : ''}>${o.t}</option>`).join('');
      ed = `<div class="edita"><div class="sel"><select data-edita="${q.id}" aria-label="${q.fila}">${ops}</select><span class="ico">${ICONS.chevron}</span></div>
        <button class="mic ${diario.oyendo ? 'oyendo' : ''}" data-act="dictar" data-id="${q.id}" aria-label="Decir la respuesta">${ICONS.mic}</button></div>
        <p class="gris peq" role="status">${diario.oyendo ? 'Te escuchamos…' : 'Elige otra respuesta o toca el micrófono para decirla.'}</p>`;
    }
    return `<div class="fila ${ab ? 'abierta' : ''}"><button data-act="fila" data-id="${q.id}" aria-expanded="${ab}"><span>${q.fila}${diario.cambiadas.has(q.id) && !ab ? '<em>Cambiada</em>' : ''}</span>
      ${ab ? '' : `<b>${valorCorto(q)}</b>`}<span class="ico ${ab ? 'arriba' : ''}">${ICONS.chevron}</span></button>${ed}</div>`;
  };
  return `<p class="intro">Estas son tus respuestas. Toca cualquiera para cambiarla.</p>
    <dl class="resumen"><div><dd>${dur(c.cama)}</dd><dt>En la cama</dt></div><div><dd>${dur(c.dormido)}</dd><dt>Dormido/a</dt></div><div><dd>${c.eficiencia} %</dd><dt>Eficiencia</dt></div></dl>
    <div class="filas">${PREGUNTAS.map(fila).join('')}</div>
    <div class="guardar"><p>Tu diario no se guarda hasta que lo registres.</p><button class="btn morado" data-act="registrar">Registrar mi diario</button></div>`;
}
function vistaFin() {
  return `<div class="fin"><span class="fin-ico">${ICONS.check}</span><div role="status"><h3>¡Enhorabuena!</h3>
    <p>Ya has completado tu diario de hoy. Cuanto más constante seas, más claros serán tus resultados.</p></div>
    <button class="btn morado" data-act="volver-inicio">Volver al inicio</button></div>`;
}
function pintarDiario(foco) {
  const abierto = $('.panel');
  const arriba = abierto?.scrollTop || 0, mismo = abierto?.dataset.clave;
  const clave = diario.paso + (diario.i ?? '');
  const vista = { voz: vistaVoz, pregunta: vistaPregunta, revisar: vistaRevisar, fin: vistaFin }[diario.paso];
  $('#diario').innerHTML = `<div class="velo"><div class="panel p-${diario.paso}" data-clave="${clave}" role="dialog" aria-modal="true" aria-labelledby="dt">
    <div class="p-cab"><h2 id="dt" tabindex="-1">${diario.paso === 'revisar' ? 'Revisa tu diario' : 'Diario del sueño'}</h2><button class="ib" data-act="cerrar" aria-label="Cerrar">${ico('close')}</button></div>${vista()}</div></div>`;
  if (mismo === clave) $('.panel').scrollTop = arriba;
  const el = foco && $(foco);
  if (el) el.focus({ preventScroll: true });
  else if (mismo !== clave) ($('#preg') || $('#dt')).focus({ preventScroll: true });
}
function girar(parte, pasos) {
  const q = PREGUNTAS[diario.i]; let h = Math.floor(diario.r[q.id] / 60), m = diario.r[q.id] % 60;
  if (parte === 'h') h = mod(h + pasos, 24); else m = mod(m + pasos * 5, 60);
  diario.r[q.id] = h * 60 + m;
  pintarDiario(`[data-rueda="${parte}"]`);
}
function cambiar(id, v) {
  if (diario.r[id] !== v) diario.cambiadas.add(id);
  diario.r[id] = v; diario.abierta = null; diario.oyendo = false;
  pintarDiario(`[data-act="fila"][data-id="${id}"]`);
}

/* ---------- Acciones ---------- */
const ACCIONES = {
  fuera: () => avisar('Esta parte no está en el prototipo.'),
  miplan: () => { location.hash = 'mi-plan'; },
  sueno: () => { estado.noche = HOY; estado.semana = 14; estado.verMes = false; location.hash = 'sueno'; },
  hecha: d => { estado.hechas.add(d.id); pintar(); $('#app').focus({ preventScroll: true }); },
  juegos: d => {
    if (!d.hoy) return avisar('Aquí se abriría Juegos.');
    estado.hechas.add(d.id); pintar(); $('#app').focus({ preventScroll: true });
    avisar('Aquí se abriría Juegos. Al terminar el sudoku, la actividad se marca sola.');
  },
  mes: d => { estado.mes = +d.v; pintar(true); },
  dia: d => { estado.dia = +d.v; pintar(true); },
  noche: d => { estado.noche = +d.v; pintar(true); },
  sem: d => { estado.semana += +d.v; estado.noche = Math.min(estado.semana + 6, HOY); pintar(true); },
  vermes: () => { estado.verMes = !estado.verMes; if (!estado.verMes) estado.semana = estado.noche - diaSemana(estado.noche); pintar(true); },
  diario: abrirDiario,
  cerrar: cerrarDiario,
  voz: empezarVoz,
  manual: empezarManual,
  ant: () => { diario.i--; pintarDiario(); },
  sig: () => { if (diario.i < 5) diario.i++; else diario.paso = 'revisar'; pintarDiario(); },
  fila: d => { clearTimeout(temporizador); diario.oyendo = false; diario.abierta = diario.abierta === d.id ? null : d.id; pintarDiario(`[data-act="fila"][data-id="${d.id}"]`); },
  dictar: d => {
    if (diario.oyendo) return;
    diario.oyendo = true; pintarDiario('[data-act="dictar"]');
    const q = PREGUNTAS.find(x => x.id === d.id), v = diario.r[d.id];
    const nuevo = q.tipo === 'hora' ? mod(v + 30, 1440) : (v > 0 ? v - 1 : v + 1); // respuesta simulada
    temporizador = setTimeout(() => cambiar(d.id, nuevo), 2500);
  },
  registrar: () => {
    clearTimeout(temporizador);
    NOCHES[HOY] = { ...diario.r }; estado.diarioHecho = true; estado.noche = HOY; estado.semana = 14;
    diario.paso = 'fin'; pintar(); pintarDiario();
  },
  'volver-inicio': () => { cerrarDiario(); location.hash = 'inicio'; scrollTo(0, 0); },
};
document.addEventListener('click', e => {
  const salto = e.target.closest('[data-salto]');
  if (salto && !arrastre?.movido) { if (+salto.dataset.salto) girar(salto.parentNode.dataset.rueda, +salto.dataset.salto); return; }
  const b = e.target.closest('[data-act]');
  if (b && !b.disabled) return ACCIONES[b.dataset.act](b.dataset);
  if (e.target.classList.contains('velo')) cerrarDiario();
  if (e.target.closest('.logo') && diario) cerrarDiario();
});
document.addEventListener('change', e => {
  if (e.target.name === 'op') { diario.r[PREGUNTAS[diario.i].id] = +e.target.value; $('[data-act="sig"]').disabled = false; }
  if (e.target.dataset.edita) cambiar(e.target.dataset.edita, +e.target.value);
});
document.addEventListener('toggle', e => { if (diario && e.target.classList?.contains('como')) diario.ayuda = e.target.open; }, true);
document.addEventListener('keydown', e => {
  if (!diario) return;
  if (e.key === 'Escape') return cerrarDiario();
  const ru = e.target.closest?.('[data-rueda]');
  if (ru && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); return girar(ru.dataset.rueda, e.key === 'ArrowUp' ? 1 : -1); }
  if (e.key === 'Tab') { // el foco no sale del diario
    const f = [...document.querySelectorAll('.panel button:not(:disabled), .panel input, .panel select, .panel summary, .panel [tabindex="0"]')];
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  }
});
// Ruedas de la hora: arrastrar o usar la rueda del ratón
let arrastre = null;
document.addEventListener('pointerdown', e => { const r = e.target.closest('[data-rueda]'); arrastre = r ? { p: r.dataset.rueda, y: e.clientY, movido: false } : null; });
document.addEventListener('pointermove', e => {
  if (!arrastre || !e.buttons) return;
  const n = Math.trunc((arrastre.y - e.clientY) / 36);
  if (n) { arrastre.y -= n * 36; arrastre.movido = true; girar(arrastre.p, n); }
});
let ultimoGiro = 0;
document.addEventListener('wheel', e => {
  const r = e.target.closest?.('[data-rueda]'); if (!r) return;
  e.preventDefault(); if (Date.now() - ultimoGiro < 70 || !e.deltaY) return;
  ultimoGiro = Date.now(); girar(r.dataset.rueda, Math.sign(e.deltaY));
}, { passive: false });

// Lo usa la barra del prototipo (marco.js)
function irA(pantalla) {
  if (diario) cerrarDiario();
  if (ruta() !== pantalla) location.hash = pantalla;
  else scrollTo(0, 0);
}

pintar();
