/* Barra del prototipo. El portal va en un iframe: al cambiar de dispositivo solo
   cambia su tamaño, así que el recorrido sigue en el mismo punto. */
const TAM = { mobile: [390, 844], tablet: [744, 1133], desktop: [1440, 0] }; // 0 = alto disponible
const iframe = document.querySelector('iframe'), escena = document.querySelector('.escena'), hueco = document.querySelector('.hueco');
let device = 'desktop';

function ajustar() {
  const W = escena.clientWidth, H = escena.clientHeight;
  let w = W, h = H, k = 1;
  if (innerWidth >= 600) {
    const margen = device === 'desktop' ? 0 : 32;
    w = TAM[device][0];
    k = Math.min(1, (W - margen) / w);
    if (TAM[device][1]) { h = TAM[device][1]; k = Math.min(k, (H - margen) / h); }
    else { if (W > w) w = W; h = H / k; }
  }
  iframe.style.cssText = `width:${w}px;height:${h}px;transform:scale(${k})`;
  hueco.style.cssText = `width:${w * k}px;height:${h * k}px`;
}
function marcar() {
  const h = iframe.contentWindow.location.hash.slice(1) || 'inicio';
  // Sueño y sus fases están dentro de Mi plan
  document.querySelectorAll('[data-pantalla]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.pantalla === 'inicio') === (h === 'inicio')));
}
document.querySelector('.barra').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.pantalla) return iframe.contentWindow.irA(b.dataset.pantalla);
  device = document.body.dataset.device = b.dataset.device;
  document.querySelectorAll('.dispositivos button').forEach(x => x.setAttribute('aria-pressed', x === b));
  ajustar();
});
function enlazar() { iframe.contentWindow.addEventListener('hashchange', marcar); marcar(); }
iframe.addEventListener('load', enlazar);
addEventListener('resize', ajustar);
ajustar();
