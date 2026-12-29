# Mi plan y Sueño · Prototipo

Prototipo navegable para enseñar el recorrido: inicio, diario del sueño (por voz y manual), Mi plan y resultados.

## Verlo online

<https://pablofernandez-design.github.io/prevencion/Cliente/Mi%20Plan/Prototipo/>

Sin la barra del prototipo: añade `portal.html` a esa dirección.

## Cómo se abre en local

```bash
python3 -m http.server 4610 --bind 127.0.0.1
```

Desde esta carpeta. Después, abrir <http://127.0.0.1:4610>. Al recargar la página, todo vuelve al principio.

La barra oscura de arriba no es parte del diseño: cambia entre Home y Mi plan, y entre mobile, tablet y desktop sin reiniciar el recorrido. Para ver el portal sin la barra: <http://127.0.0.1:4610/portal.html>.

## Diseño de referencia

Figma, archivo *Portal del Cliente*, página *Mi plan*: secciones «Diario del sueño» (`4867:13467`), «Mi plan» (`5064:113954`) y «Mi plan - Sueño - Resultados del diario» (`5064:113955`). El programa social queda fuera.

## Qué es simulado

- **Voz:** no se graba ni se envía nada, y no se pide el micrófono. Cada animación dura 3,5 segundos (`SEG_ANIMACION` en `app.js`) y se pasa a la revisión con respuestas de ejemplo.
- **Datos:** las noches son inventadas (`datos.js`). No hay datos de personas reales.
- **Ir a Juegos:** marca la actividad como hecha sin abrir ningún juego.

## Excepción a los ADR de Qida

El 29-12-2026 se aceptó hacerlo en HTML, CSS y JavaScript sin dependencias, porque es un prototipo que no llega a producción. Se aparta de:

- **ADR-FE-001**: React 19, TypeScript estricto y Vite.
- **ADR-FE-004**: todos los textos con i18next, también en prototipos.
- **ADR-FE-014**: pnpm como gestor de paquetes.
- **ADR-FE-018**: interfaz con Axis y Tailwind 4.

Este código no debe reutilizarse en el producto. Si se construye de verdad, se empieza de cero cumpliendo los ADR.
