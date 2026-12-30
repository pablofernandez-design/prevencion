# Social · Prototipo

Prototipo navegable del buscador de actividades: Home, Mi plan, Participación social, lista, filtros y detalle.

## Verlo online

<https://pablofernandez-design.github.io/prevencion/Cliente/Mi%20Plan/Social/Prototipo/>

Sin la barra del prototipo: añade `portal.html` a esa dirección.

## Cómo se abre en local

```bash
python3 -m http.server 4611 --bind 127.0.0.1
```

Desde esta carpeta. Después, abrir <http://127.0.0.1:4611>. Al recargar la página, todo vuelve al principio.

La barra oscura de arriba no es parte del diseño. Cambia de pantalla, de dispositivo y de caso: con actividades, sin actividades o sin ubicación; con o sin programa de sueño; y el mes del programa. Para ver el portal sin la barra: <http://127.0.0.1:4611/portal.html>.

## Diseño de referencia

Figma, archivo *Portal del Cliente*, página *Mi plan*, sección «Social» (`5112:16852`). El diario de participación social queda fuera.

## Códigos postales que reconoce

| Código | Municipio | Qué enseña |
|---|---|---|
| 45223 | Seseña | 4 actividades |
| 45224, 45221, 45222 | Seseña Nuevo, Esquivias, Borox | 2 actividades cada uno |
| 45200 | Illescas | Sin actividades, ni cerca |

Cualquier otro código enseña un error.

## Qué es simulado

- **Actividades, direcciones, horarios y distancias:** inventados (`datos.js`).
- **Ver en la web oficial y compartir:** solo sale un aviso. No se abre ni se envía nada.
- **Ir a Juegos:** marca la actividad como hecha sin abrir ningún juego.

## Qué no está en el diseño

- El detalle de todas las actividades menos «Taller de memoria».
- Los errores del código postal: «Escribe los 5 números del código postal.» y «No encontramos este código postal. Revísalo.»
- «También cerca de ti» respeta la distancia del filtro (decidido el 30-12-2026). En Figma salen actividades a 5,6, 7 y 8 km con el filtro en 5 km: aquí hay que elegir 10 km para verlas.
- «Cerca de ti, según tus intereses», que solo sale cuando no hay resultados, llega siempre hasta 10 km.
- En el prototipo hoy es domingo 20 de diciembre de 2026 y las actividades van de enero a marzo de 2027. Por eso «Esta semana» y «Este fin de semana» no dan resultados. Para probar fechas, usa «Elegir fechas»: viene con la semana del 11 al 17 de enero.

## Excepción a los ADR de Qida

El 30-12-2026 se aceptó hacerlo en HTML, CSS y JavaScript sin dependencias, porque es un prototipo que no llega a producción. Se aparta de:

- **ADR-FE-001**: React 19, TypeScript estricto y Vite.
- **ADR-FE-004**: todos los textos con i18next, también en prototipos.
- **ADR-FE-014**: pnpm como gestor de paquetes.
- **ADR-FE-018**: interfaz con Axis y Tailwind 4.

Este código no debe reutilizarse en el producto. Si se construye de verdad, se empieza de cero cumpliendo los ADR.
