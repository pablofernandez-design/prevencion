/* Prototipo local. Todo el estado vive en memoria: al recargar la página, vuelve al principio. */

const KM_INICIAL = 5;
const FILTRO_VACIO = { cats: [], km: KM_INICIAL, fecha: 'todas', desde: '2026-12-21', hasta: '2026-12-27' };

const estado = {
  hechas: new Set(),
  conSueno: false,
  mes: 1,                 // mes en el que está el programa
  verMes: 1, dia: 6,      // lo que se mira en Mi plan (día: índice en DIAS)
  cp: '45223',            // '' = todavía no sabemos la zona
  sinNada: false,         // fuerza «sin actividades» en la zona actual
  f: { ...FILTRO_VACIO }, // filtros aplicados
  q: '',
};
let borrador = null;      // filtros sin aplicar, mientras la ventana está abierta
let vuelta = null;        // desde dónde se abrió el detalle: { ruta, y, id }

const $ = s => document.querySelector(s);
const ico = n => `<span class="ico">${ICONS[n]}</span>`;
const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const llano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const volver = (titulo, a) => `<div class="volver"><a href="#${a}" aria-label="Volver">${ico('back')}</a><h1>${titulo}</h1></div>`;
const zona = () => ZONAS[estado.cp];

/* ---------- Fechas ---------- */
const masDias = (f, n) => { const d = new Date(f + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const diaSemana = f => (new Date(f + 'T12:00:00Z').getUTCDay() + 6) % 7;
// Hoy es domingo: «esta semana» son los próximos 7 días y «este fin de semana», el sábado y domingo que vienen
const INTERVALOS = { semana: [HOY, masDias(HOY, 6)], finde: [masDias(HOY, 6), masDias(HOY, 7)] };
const intervalo = f => f.fecha === 'todas' ? null : f.fecha === 'elegir' ? [f.desde || HOY, f.hasta || '9999-12-31'] : INTERVALOS[f.fecha];
function cae(a, [ini, fin]) {
  if (a.fecha) return a.fecha >= ini && a.fecha <= fin;
  let d = ini > a.desde ? ini : a.desde;
  const tope = fin < a.hasta ? fin : a.hasta;
  for (let i = 0; i < 7 && d <= tope; i++, d = masDias(d, 1)) if (a.dias.includes(diaSemana(d))) return true;
  return false;
}

/* ---------- Búsqueda ---------- */
function distancia(a) {
  if (String(a.cp) === estado.cp) return a.km;
  return KM[[a.cp, estado.cp].sort().join('-')] ?? Infinity;
}
const enZona = a => String(a.cp) === estado.cp;
const nFiltros = f => f.cats.length + (f.fecha !== 'todas') + (f.km !== KM_INICIAL);
function cumple(a) {
  const { f, q } = estado, i = intervalo(f);
  return (!f.cats.length || f.cats.includes(a.cat)) && (!i || cae(a, i))
    && (!q.trim() || llano([a.nombre, CATEGORIAS[a.cat], a.lugar, ZONAS[a.cp].n].join(' ')).includes(llano(q.trim())));
}
// Todas las de la zona, sin filtros: es lo que decide si hay algo que enseñar en la home
const deLaZona = () => estado.sinNada || !estado.cp ? [] : ACTIVIDADES.filter(enZona);
function buscar() {
  const filtrando = nFiltros(estado.f) > 0 || !!estado.q.trim();
  const lista = deLaZona().filter(a => a.km <= estado.f.km && cumple(a));
  const fuera = estado.sinNada ? [] : ACTIVIDADES.filter(a => !enZona(a) && distancia(a) <= KM_CERCA);
  const cerca = filtrando || !lista.length ? fuera.filter(a => distancia(a) <= estado.f.km && cumple(a)) : [];
  return { lista, cerca, filtrando, intereses: !lista.length && !cerca.length ? fuera.filter(a => a.interes) : [] };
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
function cardPlan(id, esHoy) {
  const a = ACT[id], hecha = esHoy && estado.hechas.has(id);
  let pie = '';
  if (hecha) pie = `<p class="hecho"><span class="check">${ICONS.check}</span>¡Actividad hecha!</p>`;
  else if (a.tipo === 'portal') pie = `<button class="btn sm verde" data-act="juegos" data-id="${id}" data-hoy="${esHoy ? 1 : ''}">Ir a Juegos</button>`;
  else if (esHoy && a.tipo === 'externa') pie = `<button class="btn sm linea" data-act="hecha" data-id="${id}">${ico('check')}Marcar como hecha</button>`;
  else if (esHoy) pie = `<button class="btn sm verde" data-act="diario">${ico('sleep')}Completar mi diario</button>`;
  return `<article class="act ${a.area} ${hecha ? 'es-hecha' : ''}"><h3 class="area"><i></i>${AREAS[a.area]}</h3><p>${esHoy ? a.texto : a.otroDia || a.texto}</p>${pie}</article>`;
}
const planDelDia = (i, esHoy) => SEMANA[i].map(x => cardPlan(x.split('|')[x.includes('|') && !estado.conSueno ? 1 : 0], esHoy)).join('');

const dato = (i, t, ...lineas) => `<div class="dato"><span class="redondo">${ico(i)}</span><p><b>${t}</b>${lineas.map(l => `<span>${l}</span>`).join('')}</p></div>`;
const kmTexto = a => `A ${String(distancia(a)).replace('.', ',')} km`;
// Fuera de su zona se dice el municipio; en su zona, el sitio
function cardActividad(a) {
  return `<article class="card ficha"><h3>${a.nombre}</h3><p class="gris peq">${CATEGORIAS[a.cat]}</p>
    ${dato('calendar', a.cuando, a.hora)}${dato('pin', enZona(a) ? a.lugar : `${ZONAS[a.cp].n} (${a.cp})`, kmTexto(a))}
    <a class="enlace" href="#actividad/${a.id}" data-ficha="${a.id}" aria-label="Ver actividad: ${a.nombre}">Ver actividad ${ico('arrow')}</a></article>`;
}
const mensaje = (i, t, p) => `<div class="mensaje"><span class="redondo">${ico(i)}</span><div><h3>${t}</h3><p>${p}</p></div></div>`;
const cerca = () => `<p class="cerca">${ico('pin')}Cerca de ${estado.cp}, ${zona().n}</p>`;
const formZona = () => `<form class="form-zona" novalidate><label for="cp-zona">Código postal</label>
  <div class="campo-b"><input id="cp-zona" class="campo" inputmode="numeric" autocomplete="postal-code" maxlength="5" aria-describedby="cp-zona-e"><button class="btn verde">Ver actividades</button></div>
  <p class="error" id="cp-zona-e" role="alert"></p></form>`;

/* Bloque «Actividades en tu zona»: con actividades, sin actividades o sin ubicación */
function bloqueZona(cl) {
  const t = `<h2 class="${cl}">Actividades en tu zona</h2>`;
  if (!estado.cp) return `<section class="zona" id="zona">${t}<div class="card vacio sin-zona">${mensaje('pin', '¿Dónde quieres buscar?', 'Escribe tu código postal y verás actividades cerca de ti.')}${formZona()}</div></section>`;
  const as = deLaZona().sort((a, b) => a.home - b.home).slice(0, 3);
  if (!as.length) return `<section class="zona" id="zona"><div class="zona-t">${t}${cerca()}</div><div class="card vacio">${mensaje('calendar', 'Ahora no hay actividades en tu zona', 'Prueba con otro código postal o con más distancia.')}
    <button class="btn verde" data-act="filtros" data-foco="cp">Buscar en otra zona</button></div></section>`;
  return `<section class="zona" id="zona"><div class="zona-t">${t}${cerca()}</div><div class="fichas">${as.map(cardActividad).join('')}</div>
    <a class="btn verde zona-b" href="#actividades">Buscar actividades</a></section>`;
}

/* ---------- Inicio ---------- */
function inicio() {
  const acceso = (i, t, act, c = '') => `<button class="acceso ${c}" data-act="${act}"><span>${ICONS[i]}</span>${t}</button>`;
  return `<div class="pag inicio">
    <div class="saludo"><h1>¡Hola de nuevo!</h1><p>Nos alegra verte. Aquí tienes todo tu seguimiento de prevención en un mismo lugar.</p></div>
    <section class="legal card"><img src="img/legal.jpg" alt="">
      <div><p class="ceja">Servicio de información legal</p><h2>¿Están tus decisiones importantes protegidas para el futuro?</h2>
      <p class="gris">Descúbrelo en solo 2 minutos y conoce las opciones que tienes a tu alcance.</p></div>
      <button class="btn verde" data-act="fuera">Comprobar ahora</button></section>
    <section><h2 class="t-sec">Tu plan de hoy</h2><div class="card hoy"><div class="acts">${planDelDia(6, true)}</div>
      <a class="enlace" href="#mi-plan">Ir a Mi plan ${ico('arrow')}</a></div></section>
    ${bloqueZona('t-sec')}
    <section><h2 class="t-sec">Acciones rápidas</h2><div class="accesos">
      ${acceso('grid', 'Contenidos', 'fuera')}${acceso('games', 'Juegos', 'fuera')}${acceso('calendar', 'Mi plan', 'miplan')}${acceso('user', 'Espacio personal', 'fuera', 'oscuro')}</div></section>
    <section><h2 class="t-sec">Novedades</h2><div class="novedades" tabindex="0" role="region" aria-label="Novedades">
      ${NOVEDADES.map(([img, c, cat, t]) => `<article class="nov"><img src="img/${img}.jpg" alt=""><div>
        <p class="ceja"><i style="background:${c}"></i>${cat}</p><h3>${t}</h3>
        <p class="nov-pie"><span>26/08/2026</span><button class="enlace" data-act="fuera">Saber más ${ico('arrow')}</button></p></div></article>`).join('')}</div></section>
    <section><h2 class="t-sec">Tu Orientador/a Personal</h2><div class="ops-f"><div class="op card">
      <span class="op-foto" aria-hidden="true">AP</span><div class="op-n"><h3>Alba Prieto</h3><p>L-V de 9:00 a 18:00</p></div>
      <dl><div><dt>Título académico</dt><dd>Trabajadora social</dd></div><div><dt>Número de colegiado</dt><dd>12616</dd></div></dl>
      <div class="op-b"><button class="btn verde" data-act="fuera">${ico('chat')}Mensaje</button><button class="btn linea" data-act="fuera">${ico('phone')}Llamar</button></div></div>${acceso('help', 'Preguntas frecuentes', 'fuera', 'faq')}</div></section>
    <section class="card opina"><div><h2>¿Te está resultando útil el Portal?</h2><p>Tu opinión nos ayuda a mejorarlo.</p></div><div><button class="btn linea" data-act="opina">Sí</button><button class="btn linea" data-act="opina">No</button></div></section>
  </div>`;
}

/* ---------- Mi plan ---------- */
function miPlan() {
  const esHoy = estado.verMes === estado.mes && estado.dia === 6;
  const programa = (c, i, t, attr) => `<${attr} class="programa"><span class="prog-ico ${c}">${ICONS[i]}</span><b>${t}</b>${ico('derecha')}</${attr.split(' ')[0]}>`;
  return `<div class="pag">${volver('Mi plan', 'inicio')}
    <section><h2 class="t-sub">Mi plan por mes</h2><div class="card plan">
      <div class="plan-cab"><p class="fecha">${ico('calendar')}Hoy es domingo, 20 de diciembre</p>
        <div class="meses" role="group" aria-label="Mes">${[1, 2, 3, 4].map(m =>
          `<button data-act="mes" data-v="${m}" aria-pressed="${estado.verMes === m}" class="${m === estado.mes ? 'actual' : ''}">Mes ${m}</button>`).join('')}</div></div>
      <div class="dias" role="group" aria-label="Día de la semana">${DIAS.map((d, i) =>
        `<button data-act="dia" data-v="${i}" aria-pressed="${estado.dia === i}" aria-label="${d}${i === 6 ? ', hoy' : ''}" class="${i === 6 ? 'actual' : ''}"><span class="corto">${LETRAS[i]}</span><span class="largo">${d}</span></button>`).join('')}</div>
      <h3 class="t-sub">Actividades del ${DIAS[estado.dia].toLowerCase()}</h3>
      <div class="acts">${planDelDia(estado.dia, esHoy)}</div>
      <button class="enlace centro" data-act="fuera">${ico('download')}Descargar plan completo</button></div></section>
    <section><h2 class="t-sub">Mis programas</h2><div class="programas ${estado.conSueno ? '' : 'uno'}">
      ${estado.conSueno ? programa('sueno-s', 'sleep', 'Sueño', 'button data-act="sueno"') : ''}${programa('social-s', 'social', 'Participación social', 'a href="#social"')}</div></section></div>`;
}

/* ---------- Participación social ---------- */
function social() {
  const [t, d] = MESES[estado.mes - 1];
  return `<div class="pag p-social">${volver('Participación social', 'mi-plan')}
    <section><h2 class="t-sub">Mi progreso</h2><div class="card prog"><div><p class="gris peq">Mes ${estado.mes} de 4</p><h3>${t}</h3></div>
      <div class="barra-p" role="img" aria-label="Mes ${estado.mes} de 4">${MESES.map((_, i) => `<i class="${i < estado.mes ? 'on' : ''}"></i>`).join('')}</div>
      <p>${d}</p><a class="btn linea" href="#progreso">Ver todos los meses</a></div></section>
    ${bloqueZona('t-sub')}</div>`;
}
function progreso() {
  return `<div class="pag">${volver('Progreso social', 'social')}<ol class="meses-l">${MESES.map(([t, d], i) => {
    const n = i + 1, c = n < estado.mes ? 'hecho-m' : n === estado.mes ? 'ahora' : '';
    return `<li class="${c}" ${c === 'ahora' ? 'aria-current="step"' : ''}><b class="n">${n}</b><div><p class="gris peq">${c ? `<span class="desde-t">${c === 'ahora' ? 'Ahora' : 'Completado'} · </span>` : ''}Mes ${n}</p><h2>${t}</h2></div><p class="fd">${d}</p></li>`;
  }).join('')}</ol></div>`;
}

/* ---------- Buscador ---------- */
function resultados() {
  const r = buscar(), n = r.lista.length;
  const grupo = (t, p, as) => `<section class="grupo-f"><h2 class="t-sub">${t}</h2>${p ? `<p class="gris peq">${p}</p>` : ''}<div class="fichas todas">${as.map(cardActividad).join('')}</div></section>`;
  let h = '';
  if (n) h += grupo(`${n} ${n === 1 ? 'actividad' : 'actividades'} cerca de ${zona().n}`, '', r.lista);
  else if (r.filtrando) h += `<div class="card vacio nada"><div><h2 class="t-nada">No hay actividades en ${zona().n} con ${nFiltros(estado.f) ? 'estos filtros' : 'esta búsqueda'}</h2>
      <p>${nFiltros(estado.f) ? 'Quita algún filtro o busca en otras fechas.' : 'Prueba con otra palabra.'}</p></div><button class="btn verde" data-act="borrar-todo">${ico('trash')}${nFiltros(estado.f) ? 'Borrar filtros' : 'Borrar búsqueda'}</button></div>`;
  else h += `<div class="card vacio">${mensaje('calendar', 'Ahora no hay actividades en tu zona', 'Prueba con otro código postal o con más distancia.')}<button class="btn verde" data-act="filtros" data-foco="cp">Buscar en otra zona</button></div>`;
  if (r.cerca.length) h += grupo('También cerca de ti', `Fuera de tu código postal${r.filtrando ? `, con ${nFiltros(estado.f) ? 'los mismos filtros' : 'la misma búsqueda'}` : ''}.`, r.cerca);
  if (r.intereses.length) h += grupo('Cerca de ti, según tus intereses', 'Fuera de tu código postal.', r.intereses);
  if (n || r.cerca.length || r.intereses.length) h += '<p class="gris peq">Información de fuentes oficiales. Confirma horario y plazas con el organizador.</p>';
  return h;
}
const contar = () => { const r = buscar(); return `${r.lista.length} en ${zona().n}${r.cerca.length ? ` y ${r.cerca.length} cerca` : ''}`; };
function actividades() {
  const cab = volver('Actividades en tu zona', vuelta?.lista || 'social');
  if (!estado.cp) return `<div class="pag">${cab}<div class="card vacio sin-zona">${mensaje('pin', '¿Dónde quieres buscar?', 'Escribe tu código postal y verás actividades cerca de ti.')}${formZona()}</div></div>`;
  const n = nFiltros(estado.f);
  return `<div class="pag lista">${cab}<div class="buscar"><label class="caja">${ico('search')}<input id="q" type="search" placeholder="Buscar" aria-label="Buscar actividades" value="${esc(estado.q)}"></label>
      <button class="btn ${n ? 'verde' : 'linea'}" data-act="filtros" aria-haspopup="dialog">${ico('filter')}Filtros${n ? ` (${n})` : ''}</button></div>
    <p class="oculto" role="status" id="cuenta"></p><div id="res" class="res">${resultados()}</div></div>`;
}

/* ---------- Detalle ---------- */
function detalle(id) {
  const a = ACTIVIDADES.find(x => x.id === id);
  const bloque = (c, t, d) => `<section class="${c}"><h2 class="t-sub">${t}</h2><div class="card datos">${d}</div></section>`;
  return `<div class="pag">${volver(a.nombre, vuelta?.ruta || 'actividades')}<div class="det">
    ${bloque('d-que', 'Detalles de la actividad', `<div class="que"><p class="tag">${CATEGORIAS[a.cat]}</p><p>${a.que}</p></div>
      ${dato('calendar', a.cuando, a.horario)}${dato('pin', a.lugar, a.dir, ...(estado.cp && distancia(a) !== Infinity ? [kmTexto(a)] : []))}${dato('card', ...a.precio)}`)}
    <div class="d-acc"><button class="btn verde" data-act="web">${ico('launch')}Ver en la web oficial</button>
      <button class="btn linea" data-act="compartir" data-v="WhatsApp">${ico('whatsapp')}Compartir por WhatsApp</button><button class="btn linea" data-act="compartir" data-v="correo">${ico('email')}Compartir por correo</button></div>
    ${bloque('d-como', 'Cómo apuntarte', a.apuntarse.map(x => dato(...x)).join(''))}
    ${bloque('d-mas', 'Más información', dato('users', 'Accesibilidad', ...a.acceso) + dato('shield', 'Organiza', a.organiza))}</div>
    <p class="gris peq">Información comprobada el 18 de diciembre de 2026. Confirma horario y plazas con el organizador.</p></div>`;
}

/* ---------- Filtros ---------- */
const errorCp = cp => !/^\d{5}$/.test(cp) ? 'Escribe los 5 números del código postal.' : !ZONAS[cp] ? 'No encontramos este código postal. Revísalo.' : '';
const municipio = cp => ZONAS[cp] ? `<p>Buscar actividades en:</p><p class="municipio">${ico('pin')}<b>${ZONAS[cp].n}, ${ZONAS[cp].p}</b></p>` : '';
function pintarFiltros() {
  const b = borrador, todas = b.cats.length === CATEGORIAS.length;
  const op = (tipo, name, v, t, on) => `<label class="opc"><input type="${tipo}" name="${name}" value="${v}" ${on ? 'checked' : ''}><i>${tipo === 'checkbox' ? ICONS.tick : ''}</i><span>${t}</span></label>`;
  $('#filtros').innerHTML = `<form novalidate><div class="f-cab"><h2 id="ft" tabindex="-1">Filtros</h2><button type="button" class="ib" data-act="cerrar" aria-label="Cerrar">${ico('close')}</button></div>
    <div class="f-cont"><div class="f-g"><label class="f-t" for="cp">Código postal</label><input id="cp" class="campo" inputmode="numeric" autocomplete="postal-code" maxlength="5" value="${esc(b.cp)}" aria-describedby="cp-e"><p class="error" id="cp-e" role="alert"></p><div id="mun" class="mun" aria-live="polite">${municipio(b.cp)}</div></div>
      <fieldset class="f-g"><legend class="f-t">Distancia</legend><p class="gris peq">Desplazamiento máximo hasta la actividad</p><div class="kms">${[2, 5, 10].map(k => `<label><input type="radio" name="km" value="${k}" ${b.km === k ? 'checked' : ''}><span>${k} km</span></label>`).join('')}</div></fieldset>
      <div class="f-g" role="group" aria-labelledby="f-cat"><div class="f-fila"><p class="f-t" id="f-cat">Categorías</p><button type="button" class="enlace" data-act="todas">${todas ? 'Quitar todo' : 'Seleccionar todo'}</button></div><div>${CATEGORIAS.map((c, i) => op('checkbox', 'cat', i, c, b.cats.includes(i))).join('')}</div></div>
      <div class="f-g" role="radiogroup" aria-labelledby="f-fec"><div class="f-fila"><p class="f-t" id="f-fec">Fechas</p></div><div>${[['todas', 'Cualquier fecha'], ['semana', 'Esta semana'], ['finde', 'Este fin de semana'], ['elegir', 'Elegir fechas']].map(([v, t]) => op('radio', 'fecha', v, t, b.fecha === v)).join('')}</div>
        <div class="f-dias" ${b.fecha === 'elegir' ? '' : 'hidden'}><label>Desde<input type="date" class="campo" name="desde" min="${HOY}" value="${b.desde}"></label><label>Hasta<input type="date" class="campo" name="hasta" min="${b.desde || HOY}" value="${b.hasta}"></label></div></div></div>
    <div class="f-pie"><button type="button" class="btn linea" data-act="borrar">${ico('trash')}Borrar filtros</button><button class="btn verde">Aplicar filtros</button></div></form>`;
}
function abrirFiltros(foco) {
  borrador = { ...estado.f, cats: [...estado.f.cats], cp: estado.cp };
  pintarFiltros();
  $('#filtros').showModal();
  if (foco === 'cp') { $('#cp').focus(); $('#cp').select(); } else $('#ft').focus();
}
function aplicarFiltros() {
  const e = errorCp(borrador.cp);
  if (e) { errorEn('cp', e); return; }
  const { cp, ...f } = borrador;
  if (cp !== estado.cp) estado.sinNada = false;
  estado.cp = cp; estado.f = f;
  $('#filtros').close();
  if (ruta() !== 'actividades') { recordarLista(); location.hash = 'actividades'; } else { pintar(); $('[data-act="filtros"]')?.focus({ preventScroll: true }); $('#cuenta').textContent = contar(); }
}
function errorEn(id, t) {
  const i = $('#' + id), e = $(`#${id}-e`);
  e.textContent = t; i.toggleAttribute('aria-invalid', !!t);
  if (t) i.focus();
}

/* ---------- Rutas ---------- */
const RUTAS = { inicio, 'mi-plan': miPlan, social, progreso, actividades };
function ruta() {
  const h = location.hash.slice(1), id = h.startsWith('actividad/') && h.slice(10);
  if (id && ACTIVIDADES.some(a => a.id === id)) return h;
  return RUTAS[h] ? h : 'inicio';
}
function pintar(conservarFoco) {
  const f = conservarFoco && document.activeElement?.dataset?.act ? { ...document.activeElement.dataset } : null;
  const r = ruta();
  $('#app').innerHTML = r.startsWith('actividad/') ? detalle(r.slice(10)) : RUTAS[r]();
  if (f) document.querySelector(`#app [data-act="${f.act}"]${f.v ? `[data-v="${f.v}"]` : ''}`)?.focus({ preventScroll: true });
  dispatchEvent(new Event('pintado'));
}
// La lista vuelve a la pantalla desde la que se abrió
function recordarLista() { if (['inicio', 'social'].includes(ruta())) vuelta = { lista: ruta() }; }
window.addEventListener('hashchange', () => {
  if ($('#filtros').open) $('#filtros').close();
  const r = ruta();
  pintar();
  if (vuelta?.ruta === r) { // al volver del detalle, se sigue donde se estaba
    const { y, id } = vuelta; vuelta = { lista: vuelta.lista };
    scrollTo(0, y); ($(`[data-ficha="${id}"]`) || $('#app')).focus({ preventScroll: true });
  } else { scrollTo(0, 0); $('#app').focus({ preventScroll: true }); }
});

let tAviso;
function avisar(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('ver'), 3500); }

/* ---------- Acciones ---------- */
const alPrincipio = () => $('#app').focus({ preventScroll: true });
const ACCIONES = {
  fuera: () => avisar('Esta parte no está en el prototipo.'),
  sueno: () => avisar('El programa de sueño tiene su propio prototipo.'),
  diario: () => avisar('El diario del sueño está en el prototipo de sueño.'),
  opina: () => avisar('Gracias por tu opinión.'),
  miplan: () => { location.hash = 'mi-plan'; },
  hecha: d => { estado.hechas.add(d.id); pintar(); alPrincipio(); },
  juegos: d => {
    if (!d.hoy) return avisar('Aquí se abriría Juegos.');
    estado.hechas.add(d.id); pintar(); alPrincipio();
    avisar('Aquí se abriría Juegos. Al terminar el sudoku, la actividad se marca sola.');
  },
  mes: d => { estado.verMes = +d.v; pintar(true); },
  dia: d => { estado.dia = +d.v; pintar(true); },
  web: () => avisar('Aquí se abriría la web oficial de la actividad.'),
  compartir: d => avisar(`Aquí se compartiría por ${d.v}.`),
  filtros: d => abrirFiltros(d.foco),
  cerrar: () => $('#filtros').close(),
  todas: () => { borrador.cats = borrador.cats.length === CATEGORIAS.length ? [] : CATEGORIAS.map((_, i) => i); repintarFiltros('[data-act="todas"]'); },
  borrar: () => { borrador = { ...FILTRO_VACIO, cats: [], cp: borrador.cp }; repintarFiltros('[data-act="borrar"]'); },
  'borrar-todo': () => { estado.f = { ...FILTRO_VACIO, cats: [] }; estado.q = ''; pintar(); $('#cuenta').textContent = contar(); $('[data-act="filtros"]').focus({ preventScroll: true }); },
};
function repintarFiltros(foco) {
  const y = $('.f-cont').scrollTop; pintarFiltros(); $('.f-cont').scrollTop = y;
  $('#filtros ' + foco)?.focus({ preventScroll: true });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (b) return ACCIONES[b.dataset.act](b.dataset);
  const ficha = e.target.closest('[data-ficha]');
  if (ficha) vuelta = { ruta: ruta(), y: scrollY, id: ficha.dataset.ficha, lista: vuelta?.lista };
  if (e.target.closest('a[href="#actividades"]') && !ruta().startsWith('actividad/')) recordarLista();
  if (e.target === $('#filtros')) $('#filtros').close(); // clic fuera de la ventana
});
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.closest('#filtros')) return aplicarFiltros();
  const cp = $('#cp-zona').value.trim(), err = errorCp(cp);
  if (err) return errorEn('cp-zona', err);
  estado.cp = cp; estado.sinNada = false; pintar();
  const t = $('#zona h2') || $('#res h2') || $('#app'); t.tabIndex = -1; t.focus({ preventScroll: true });
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { estado.q = t.value; $('#res').innerHTML = resultados(); $('#cuenta').textContent = contar(); }
  if (t.id === 'cp' || t.id === 'cp-zona') {
    t.value = t.value.replace(/\D/g, '');
    $(`#${t.id}-e`).textContent = ''; t.removeAttribute('aria-invalid');
    if (t.id === 'cp') { borrador.cp = t.value; $('#mun').innerHTML = municipio(t.value); if (t.value.length === 5 && !ZONAS[t.value]) errorEn('cp', errorCp(t.value)); }
  }
});
document.addEventListener('change', e => {
  const t = e.target; if (!borrador || !t.closest('#filtros')) return;
  if (t.name === 'cat') {
    borrador.cats = [...document.querySelectorAll('[name="cat"]:checked')].map(x => +x.value);
    $('[data-act="todas"]').textContent = borrador.cats.length === CATEGORIAS.length ? 'Quitar todo' : 'Seleccionar todo';
  }
  if (t.name === 'km') borrador.km = +t.value;
  if (t.name === 'fecha') { borrador.fecha = t.value; const d = $('.f-dias'); d.hidden = t.value !== 'elegir'; if (!d.hidden) d.scrollIntoView({ block: 'nearest' }); }
  if (t.name === 'desde' || t.name === 'hasta') {
    borrador[t.name] = t.value;
    const h = $('[name="hasta"]'); h.min = borrador.desde || HOY;
    if (borrador.hasta && borrador.desde > borrador.hasta) h.value = borrador.hasta = borrador.desde;
  }
});

/* ---------- Lo usa la barra del prototipo (marco.js) ---------- */
function irA(pantalla) {
  if ($('#filtros').open) $('#filtros').close();
  vuelta = null;
  if (ruta() !== pantalla) location.hash = pantalla; else scrollTo(0, 0);
}
function situacion() {
  const r = ruta();
  return {
    pantalla: r === 'inicio' || r === 'mi-plan' ? r : 'social',
    caso: !estado.cp ? 'sin-zona' : deLaZona().length ? 'con' : 'vacia',
    programas: estado.conSueno ? 'sueno' : 'social', mes: String(estado.mes),
  };
}
function configurar(k, v) {
  if ($('#filtros').open) $('#filtros').close();
  if (k === 'caso') { estado.cp = v === 'sin-zona' ? '' : '45223'; estado.sinNada = v === 'vacia'; estado.f = { ...FILTRO_VACIO, cats: [] }; estado.q = ''; }
  if (k === 'programas') estado.conSueno = v === 'sueno';
  if (k === 'mes') estado.mes = estado.verMes = +v;
  pintar();
}

pintar();
