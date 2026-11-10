// @ts-check
import { defineConfig } from 'astro/config';

/*
 * El sitio se publica en un dominio propio, servido desde la raiz.
 *
 * `site` y `base` quedan fijos a proposito: antes se inyectaban desde
 * actions/configure-pages, pero ese valor depende de si el dominio ya estaba
 * configurado al momento del build. Un build hecho antes de asignar el dominio
 * salio con base `/shipping-calculator/` y todos los assets dieron 404.
 */
export default defineConfig({
  site: 'https://ship.josueamaya.dev',
  base: '/',
  output: 'static',
  trailingSlash: 'ignore',

  /*
   * Content-Security-Policy. Astro calcula el hash de cada script y estilo que
   * emite y escribe la politica en un <meta> de cada pagina, asi que no hace
   * falta `unsafe-inline`. Si algo llegara a inyectar HTML, el navegador no
   * ejecutaria su script.
   *
   * `connect-src` solo permite el propio sitio y la API de Quickbox, la unica
   * consulta que sale del navegador (ver el pie de la pagina). Un cambio de
   * dominio de esa API hay que reflejarlo aqui o la tarjeta dejara de cargar.
   *
   * GitHub Pages no permite cabeceras propias, y `frame-ancestors` no funciona
   * desde un <meta>: la proteccion contra iframes queda fuera de alcance.
   */
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "connect-src 'self' https://node.qs.gt",
        "img-src 'self' data:",
        "font-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
    },
  },
});
