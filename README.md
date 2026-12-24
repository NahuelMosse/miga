# Miga

Landing y marca de Miga, una panadería de masa madre **ficticia** en Palermo, Buenos Aires. La página busca dos cosas: que la gente vaya al local y que encargue los panes del fin de semana por WhatsApp.

Publicada en https://nahuelmosse.github.io/miga/. La marca (el logo, los colores y cómo se aplica) está en https://nahuelmosse.github.io/miga/marca/.

Es HTML, CSS y JavaScript sin build, en `src/modules/landing/presentation/`: `index.html`, `assets/` y `marca/`. Todas las rutas son relativas, así que funciona bajo el subpath de GitHub Pages. Se diseña desde 390 px.

## Qué es de ejemplo

- La panadería no existe. No hay dirección, teléfono ni precios inventados: la página pide la ubicación y el precio por mensaje.
- Los botones de WhatsApp abren la aplicación con el pedido escrito y sin destinatario. El número va en `data-whatsapp`, en el `<body>` de `index.html`.
- Las fotos y las aplicaciones de la marca están generadas con IA: no son un local, personas ni productos reales.

Las tipografías son Sansita y Chivo, con licencia SIL Open Font License (`assets/fonts/*-OFL.txt`).

## Tests

```sh
npm install
npx playwright install chromium
npx playwright test
```

Levantan la página con `apps/e2e/serve.mjs`, en la raíz y bajo `/miga/`. Con `APP_URL` corren contra otra dirección.
