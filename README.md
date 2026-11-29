# Miga

Landing de Miga, una panadería de masa madre **ficticia** en Villa Crespo (CABA): los panes y facturas del día con precio, los horarios, cómo pedir por WhatsApp para retirar en el local y dónde queda. Está pensada para vecinos que entran desde el celular: se diseña desde 390 px y el pedido queda en una barra fija abajo, al alcance del pulgar.

Publicada en https://nahuelmosse.github.io/miga/.

Es HTML, CSS y JavaScript sin build, en `src/modules/landing/presentation/`: `index.html`, `styles.css`, `main.js` y las fotos de `assets/`. Todas las rutas son relativas, así que funciona bajo el subpath de GitHub Pages.

## Datos de ejemplo

La panadería no existe, así que estos datos son inventados:

- la lista del día: 6 panes y 5 facturas con precio en pesos, fija en la página;
- los horarios: martes a sábado de 8 a 20, domingo de 8 a 14, lunes cerrado;
- el WhatsApp, +54 9 11 0000-0000 (enlaces `wa.me` en `index.html`);
- la dirección, Thames 1050, y la cifra de la oferta, 48 horas de fermentación por hogaza.

No hay carrito ni backend: cada botón de pedido abre WhatsApp con un mensaje precargado.

## Fotos

Son de Wikimedia Commons, con licencia libre. El autor y la licencia de cada una están en el pie de la página y en `specs/MIGA-1-landing/CREDITS.md`.

## Tests

Escenarios de Playwright en `apps/e2e/`, uno o más por cada requisito del encargo:

```sh
npm install
npx playwright install chromium
npx playwright test
```

Levantan la página con `apps/e2e/serve.mjs`; uno de los tests la pide bajo `/miga/` para comprobar que cada recurso carga con rutas relativas. Con `APP_URL` corren contra otra URL, por ejemplo la publicada.
