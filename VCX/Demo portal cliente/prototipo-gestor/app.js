// Prototipo navegable del flujo «Demo clientes» del Business Agent (Portal del Gestor, Figma).
// Prototipo de diseño desechable: HTML/CSS/JS sin dependencias.

const DNI = '62472449X';
const CONTACTO_CAIXABANK = { email: 'maria.suarez@gmail.com', tel: '612 345 678' };
const CANALES = {
  email: { radio: 'Por correo electrónico', nombre: 'Correo electrónico', mensaje: 'un correo' },
  whatsapp: { radio: 'Por WhatsApp', nombre: 'WhatsApp', mensaje: 'un WhatsApp' },
  sms: { radio: 'Por SMS al móvil', nombre: 'SMS', mensaje: 'un SMS' },
};
const IDIOMAS = { es: 'Español', ca: 'Català' };

const fecha = (dias) => {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
};
const CADUCA = fecha(14);
const CADUCA_ACTIVA = fecha(4);

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const app = document.getElementById('app');
const selEscenario = document.getElementById('escenario');
const selPrefill = document.getElementById('prefill');
const selInicio = document.getElementById('inicio');
// Sin lista de clientes, «volver a la lista» lleva a la pantalla de inicio (la intermedia).
const inicio = () => selInicio.value;
const destino = (p) => (p === 'lista' ? inicio() : p);

const formInicial = () => {
  const prefill = selPrefill.value === 'si';
  const activa = selEscenario.value === 'activa';
  return {
    canal: activa ? 'sms' : 'email',
    email: prefill ? CONTACTO_CAIXABANK.email : '',
    tel: prefill ? CONTACTO_CAIXABANK.tel : '',
    idioma: 'es',
    consent: false,
  };
};

let state = { pantalla: inicio(), form: formInicial(), errores: {}, envio: null };

const ir = (pantalla, extra = {}) => {
  state = { ...state, ...extra, pantalla: destino(pantalla) };
  render();
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
};

// ---------- piezas ----------
const ICON_INFO = '<svg class="icono" viewBox="0 0 36 36" fill="none" aria-hidden="true"><circle cx="18" cy="18" r="16" stroke="currentColor" stroke-width="2"/><path d="M18 11.5v10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="18" cy="25.5" r="1.6" fill="currentColor"/></svg>';
const ICON_OK = '<svg class="icono" viewBox="0 0 36 36" fill="none" aria-hidden="true"><circle cx="18" cy="18" r="16" stroke="currentColor" stroke-width="2"/><path d="M12.6 18.6l4.5 4.5 8.5-9.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CHEVRON = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M10 3.5L5.5 8 10 12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const cabecera = (titulo, volver = 'lista') => `
  <div class="cabecera">
    <button class="volver" data-ir="${volver}">${CHEVRON}Volver a la lista de clientes</button>
    <h1 class="title">${titulo}</h1>
  </div>`;
const aviso = (tipo, texto) => `
  <div class="aviso ${tipo}" role="${tipo === 'warning' ? 'alert' : 'status'}">${tipo === 'success' ? ICON_OK : ICON_INFO}<span class="sep"></span><span>${texto}</span></div>`;
const datos = (pares) => `<div class="datos">${pares.map(([e, v], i) => `${i ? '<span class="vsep"></span>' : ''}<div class="dato"><span class="label">${e}</span><span>${esc(v)}</span></div>`).join('')}</div>`;
const div = '<hr class="divider">';
const radio = (name, value, label, checked) => `
  <label class="radio"><input type="radio" name="${name}" value="${value}" ${checked ? 'checked' : ''}><span class="ring"></span>${label}</label>`;
const contactoTexto = (f) => (f.canal === 'email' ? f.email : `+34 ${f.tel}`);

// ---------- pantallas ----------
const pantallas = {
  lista: () => `
    <div class="cabecera"><h1 class="title">Clientes</h1></div>
    <div class="nota">Lista de clientes de VidaCaixa simulada (no forma parte del diseño). El gestor pulsa el botón de siempre y llega a la pantalla intermedia.</div>
    <table class="tabla">
      <thead><tr><th>Cliente</th><th>DNI / NIE</th><th>Producto</th><th></th></tr></thead>
      <tbody><tr><td>María Suárez</td><td>${DNI}</td><td>MyBox VidaCare</td><td style="text-align:right"><button class="btn btn-primary" data-ir="intermedia">Agendar cita</button></td></tr></tbody>
    </table>`,

  intermedia: () => `
    ${cabecera('Elige el siguiente paso con el cliente')}
    ${datos([['DNI / NIE', DNI]])}
    ${div}
    <section class="seccion" aria-labelledby="t-op">
      <h2 class="section-title" id="t-op">Elige una opción</h2>
      <div class="opciones">
        <article class="opcion">
          <div class="ico"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 9.5H20.5M8 3V6.5M16 3V6.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M8.5 14.5L11 17L15.5 12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
          <div class="txt"><h3 class="section-title">Agendar cita con Qida</h3><p class="muted" style="margin:0">El cliente contrata MyBox VidaCare. Se crea la póliza y eliges el día y la hora de la llamada de bienvenida, como hasta ahora.</p></div>
          <button class="btn btn-primary" data-ir="agendacion">Agendar cita</button>
        </article>
        <article class="opcion">
          <div class="ico"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="4" width="19" height="13" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M8 20.5H16M12 17V20.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M10.5 8.2V12.8L14.3 10.5L10.5 8.2Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg></div>
          <div class="txt"><h3 class="section-title">Crear cliente demo</h3><p class="muted" style="margin:0">El cliente quiere probar el portal antes de contratar. No se crea póliza: le das un acceso de prueba de 14 días con los datos que ya tenemos.</p></div>
          <button class="btn btn-primary" data-accion="crear-demo">Crear cliente demo</button>
        </article>
      </div>
    </section>`,

  agendacion: () => `
    ${cabecera('Agendar cita con Qida', 'intermedia')}
    <div class="nota">Aquí sigue la pantalla de agendación actual, sin cambios: se crea la póliza y se elige el día y la hora de la llamada. No está incluida en este prototipo.</div>
    <div class="acciones"><button class="btn btn-secondary" data-ir="intermedia">Volver a elegir</button></div>`,

  formulario: () => formulario(false),
  activa: () => formulario(true),

  confirmacion: () => {
    const e = state.envio;
    const canal = CANALES[e.canal];
    return `
      ${cabecera(e.reenvio ? 'Acceso de prueba reenviado' : 'Acceso de prueba enviado')}
      ${aviso('success', `Hemos ${e.reenvio ? 'reenviado' : 'enviado'} el acceso de prueba a ${esc(e.contacto)}. Es válido hasta el ${e.caduca}.`)}
      ${datos([['DNI / NIE', DNI], ['Enviado a', e.contacto], ['Canal', canal.nombre], ['Válido hasta', e.caduca], ['Idioma', IDIOMAS[e.idioma]]])}
      ${div}
      <section class="seccion"><h2 class="section-title">Qué pasa ahora</h2>
        <ol class="lista">
          <li>El cliente recibe ${canal.mensaje} con el enlace al Portal del Cliente y las instrucciones para entrar.</li>
          <li>Entra con su DNI/NIE, sin crear una cuenta ni una contraseña.</li>
          <li>Ve el vídeo de presentación y navega por el portal con datos de ejemplo.</li>
          <li>El ${e.caduca} el acceso se cierra solo. Si contrata, creará su cuenta como cualquier otro cliente.</li>
        </ol>
      </section>
      <div class="acciones" style="gap:8px"><span class="small muted">¿El cliente no ha recibido ${canal.mensaje}?</span><button class="btn btn-link" data-accion="reenviar">Reenviar o cambiar el contacto</button></div>
      ${div}
      <div class="acciones"><button class="btn btn-primary" data-ir="lista">Volver a la lista de clientes</button></div>`;
  },

  cliente: () => `
    ${cabecera('Dar acceso de prueba al Portal del Cliente')}
    ${aviso('', 'Esta persona ya es cliente de MyBox VidaCare: puede entrar en su Portal del Cliente con su DNI/NIE. No hace falta crear un acceso de prueba.')}
    ${datos([['DNI / NIE', DNI], ['Estado', 'Cliente con póliza activa']])}
    ${div}
    <div class="acciones"><button class="btn btn-primary" data-ir="lista">Volver a la lista de clientes</button></div>`,
};

function formulario(activa) {
  const f = state.form;
  const er = state.errores;
  const esTel = f.canal !== 'email';
  const campo = esTel
    ? `<div class="campo"><label for="tel">Teléfono móvil*</label><div class="control">
         <div class="inputs"><span class="pais"><span class="flag" aria-hidden="true"></span>ES</span>
         <input id="tel" class="input tel ${er.contacto ? 'error' : ''}" type="tel" inputmode="numeric" placeholder="+34" value="${esc(f.tel)}" aria-invalid="${!!er.contacto}" ${er.contacto ? 'aria-describedby="err-contacto"' : ''}></div>
         ${er.contacto ? `<span class="msg-error" id="err-contacto">${er.contacto}</span>` : '<span class="small muted">Si ya tenemos el teléfono del cliente, aparece rellenado. Puedes cambiarlo.</span>'}
       </div></div>`
    : `<div class="campo"><label for="email">Correo electrónico*</label><div class="control">
         <div class="inputs"><input id="email" class="input ${er.contacto ? 'error' : ''}" type="email" value="${esc(f.email)}" aria-invalid="${!!er.contacto}" ${er.contacto ? 'aria-describedby="err-contacto"' : ''}></div>
         ${er.contacto ? `<span class="msg-error" id="err-contacto">${er.contacto}</span>` : '<span class="small muted">Si ya tenemos el correo del cliente, aparece rellenado. Puedes cambiarlo.</span>'}
       </div></div>`;

  const cabeza = activa
    ? `${aviso('warning', `Este cliente ya tiene un acceso de prueba activo hasta el ${CADUCA_ACTIVA}. Puedes reenviarle el enlace al mismo contacto o a uno nuevo. La fecha de caducidad no cambia.`)}
       ${datos([['DNI / NIE', DNI], ['Acceso de prueba', `Activo · hasta el ${CADUCA_ACTIVA}`], ['Enviado a', `+34 ${CONTACTO_CAIXABANK.tel}`]])}`
    : `${aviso('', 'Vas a dar al cliente un acceso de prueba de 14 días al Portal del Cliente de MyBox VidaCare. Le enviaremos el enlace por correo electrónico, WhatsApp o SMS.')}
       ${datos([['DNI / NIE', DNI], ['Duración de la prueba', `14 días · hasta el ${CADUCA}`]])}
       ${div}
       <section class="seccion"><h2 class="section-title">Cómo funciona el acceso de prueba</h2>
         <p class="small muted" style="margin:0">El cliente podrá conocer el Portal del Cliente de MyBox VidaCare antes de contratar, con datos de ejemplo.</p>
         <ul class="lista">
           <li>Recibirá un enlace al portal. Para entrar solo necesita su DNI/NIE: no tiene que crear una cuenta ni una contraseña.</li>
           <li>Al entrar verá un vídeo de presentación de los servicios y después podrá navegar por el portal: juegos cognitivos, contenidos, plan de hoy e informe de ejemplo.</li>
           <li>Durante la prueba no están disponibles los servicios con personas reales: mensajería con la orientadora, servicio legal y agenda de llamadas.</li>
           <li>El acceso caduca automáticamente a los 14 días y no se guarda nada de lo que haga durante la prueba.</li>
           <li>Si contrata MyBox VidaCare, recibirá un correo para crear su cuenta como cualquier otro cliente.</li>
         </ul>
       </section>`;

  const consentimiento = activa ? '' : `
    ${div}
    <section class="seccion"><h2 class="section-title">Consentimiento del cliente</h2>
      <p class="small muted" style="margin:0">Para crear el acceso de prueba, compartimos el DNI/NIE y el dato de contacto del cliente con Qida. Pídele su consentimiento antes de enviarlo.</p>
      <div class="control">
        <label class="check ${er.consent ? 'error' : ''}"><input type="checkbox" id="consent" ${f.consent ? 'checked' : ''} aria-invalid="${!!er.consent}" ${er.consent ? 'aria-describedby="err-consent"' : ''}><span class="box"></span><span>El cliente acepta que VidaCaixa comparta su DNI/NIE y su dato de contacto con Qida para crear su acceso de prueba al Portal del Cliente.*</span></label>
        ${er.consent ? `<span class="msg-error" id="err-consent">${er.consent}</span>` : ''}
      </div>
    </section>`;

  return `
    ${cabecera('Dar acceso de prueba al Portal del Cliente', 'intermedia')}
    ${cabeza}
    ${div}
    <section class="seccion"><h2 class="section-title">Datos de contacto del cliente</h2>
      <p class="small muted" style="margin:0">Usaremos este dato solo para enviarle el enlace al portal y las instrucciones para entrar.</p>
      <fieldset class="radios"><legend style="margin-bottom:14px">¿Cómo quieres enviarle el acceso?</legend>
        ${Object.entries(CANALES).map(([k, c]) => radio('canal', k, c.radio, f.canal === k)).join('')}
      </fieldset>
      ${campo}
    </section>
    ${div}
    <section class="seccion"><h2 class="section-title">Idioma de la demo</h2>
      <p class="small muted" style="margin:0">El cliente verá el portal, el vídeo de presentación y el mensaje con el acceso en el idioma que elijas.</p>
      <fieldset class="radios"><legend style="margin-bottom:14px">¿En qué idioma quiere ver la demo?</legend>
        ${Object.entries(IDIOMAS).map(([k, l]) => radio('idioma', k, l, f.idioma === k)).join('')}
      </fieldset>
    </section>
    ${consentimiento}
    ${div}
    <div class="acciones">
      <button class="btn btn-secondary" data-ir="lista">Cancelar</button>
      <button class="btn btn-primary" data-accion="${activa ? 'reenviar-activa' : 'enviar'}">${activa ? 'Reenviar enlace' : 'Enviar acceso de prueba'}</button>
    </div>`;
}

// ---------- validación ----------
const validar = (f, pedirConsent) => {
  const errores = {};
  if (f.canal === 'email') {
    if (!f.email.trim()) errores.contacto = 'Escribe el correo o el teléfono del cliente para enviarle el acceso.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) errores.contacto = 'Revisa el correo: falta la @ o el dominio.';
  } else {
    const cifras = f.tel.replace(/\D/g, '').replace(/^34(?=\d{9}$)/, '');
    if (!cifras) errores.contacto = 'Escribe el correo o el teléfono del cliente para enviarle el acceso.';
    else if (!/^\d{9}$/.test(cifras)) errores.contacto = 'Revisa el teléfono: tiene que tener 9 cifras.';
  }
  if (pedirConsent && !f.consent) errores.consent = 'Marca la casilla: sin el consentimiento del cliente no podemos crear el acceso.';
  return errores;
};

const enviar = (reenvio) => {
  const errores = validar(state.form, !reenvio);
  if (Object.keys(errores).length) {
    state = { ...state, errores };
    render();
    const primero = app.querySelector('[aria-invalid="true"]');
    if (primero) primero.focus();
    return;
  }
  const f = state.form;
  ir('confirmacion', { errores: {}, envio: { canal: f.canal, contacto: contactoTexto(f), idioma: f.idioma, caduca: reenvio ? CADUCA_ACTIVA : CADUCA, reenvio } });
};

// ---------- eventos ----------
app.addEventListener('click', (ev) => {
  const t = ev.target.closest('[data-ir], [data-accion]');
  if (!t) return;
  if (t.dataset.ir) return ir(t.dataset.ir, t.dataset.ir === 'lista' ? { form: formInicial(), errores: {} } : {});
  const a = t.dataset.accion;
  if (a === 'crear-demo') {
    const esc2 = selEscenario.value;
    return ir(esc2 === 'cliente' ? 'cliente' : esc2 === 'activa' ? 'activa' : 'formulario', { form: formInicial(), errores: {} });
  }
  if (a === 'enviar') return enviar(false);
  if (a === 'reenviar-activa') return enviar(true);
  if (a === 'reenviar') return ir(state.envio.reenvio ? 'activa' : 'formulario', { errores: {} });
});

app.addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.name === 'canal') { state = { ...state, form: { ...state.form, canal: t.value }, errores: {} }; render(); return; }
  if (t.name === 'idioma') state = { ...state, form: { ...state.form, idioma: t.value } };
  if (t.id === 'consent') { state = { ...state, form: { ...state.form, consent: t.checked }, errores: { ...state.errores, consent: undefined } }; render(); app.querySelector('#consent').focus(); }
});

app.addEventListener('input', (ev) => {
  const t = ev.target;
  if (t.id === 'email') state = { ...state, form: { ...state.form, email: t.value } };
  if (t.id === 'tel') state = { ...state, form: { ...state.form, tel: t.value } };
});

const reiniciar = () => { state = { pantalla: inicio(), form: formInicial(), errores: {}, envio: null }; render(); };
selEscenario.addEventListener('change', reiniciar);
selInicio.addEventListener('change', reiniciar);
selPrefill.addEventListener('change', () => { state = { ...state, form: formInicial(), errores: {} }; render(); });
document.getElementById('reiniciar').addEventListener('click', reiniciar);

function render() { app.innerHTML = pantallas[state.pantalla](); }
render();
