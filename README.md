# Yaniris Salazar Nail Studio

Sitio one-page de React + Vite, optimizado primero para móviles, con precios y catálogo en español, galería de imágenes Cloudinary, enlaces contextuales a WhatsApp y ubicación mediante Google Maps.

## Requisitos

Node.js 20.19+ o 22.12+ y npm 10.9.9 (versión fijada en `package.json`).

## Instalar y ejecutar

```bash
npm install
npm run dev
```

Vite inicia en `http://localhost:5173`. Para generar el sitio estático optimizado y prerenderizado:

```bash
npm run build
npm run preview
```

El contenido completo se inserta durante el build en `dist/index.html`, por lo que título, descripción, Open Graph y cuerpo del sitio existen en el HTML inicial. Las imágenes de Cloudinary usan `f_auto,q_auto,w_800`; no se distribuyen copias innecesarias de las fotos originales.

## Estructura

- `src/App.jsx`: secciones, contenido, galería, textos contextuales y enlaces de reserva.
- `src/components/ui/spotlight-card.jsx`: tarjeta de precios con iluminación que sigue el cursor.
- `src/styles.css`: paleta, responsive, safe-area y movimiento reducido.
- `src/main.jsx`: montaje/hidratación de React.
- `scripts/prerender.mjs`: prerender de la ruta principal para SEO.
- `public/favicon.svg`: favicon de marca.
- `public/manus-routes.json`: manifiesto de rutas Webdev.

## Publicación

Ejecutar `npm run build` y publicar el directorio `dist/` en un hosting estático compatible con SPA/React. En Manus, guardar un checkpoint de los cambios y usar el flujo de publicación del proyecto; configurar dominio propio y su URL real antes de añadir canonical u `og:url`. Verificar que las URLs de imágenes y vídeos de Cloudinary sigan públicas y habilitar HTTPS. No se configura un backend, una dirección, horarios ni cuentas sociales porque no fueron proporcionados.
