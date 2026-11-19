# Comparador de envíos USA → El Salvador

Sitio estático que compara el costo de traer un paquete desde Estados Unidos a El Salvador con tres servicios de casillero: **Quickbox USA**, **Shop USA** y **Buyex**.

Se ingresan una sola vez el peso, el valor declarado y la categoría del artículo, y el sitio muestra las ofertas lado a lado, ordenadas de la más barata a la más cara, con el desglose de flete, base gravable, DAI e IVA.

**En vivo:** <https://ship.josueamaya.dev>

> Los montos son estimaciones referenciales y no vinculantes. Cada oferta enlaza al cotizador oficial del proveedor para confirmar antes de comprar.

## Funcionalidades

- **Cálculo reactivo:** no hay botón de enviar; las ofertas se recalculan al escribir.
- **Ofertas, no proveedores:** Buyex aparece dos veces (aéreo y marítimo) porque son opciones distintas con precio y tiempo de entrega propios.
- **Desglose expandible:** flete, peso cobrable, cargos extra, base gravable (factura o CIF), DAI, IVA, seguro y flete aduanero teórico cuando aplica.
- **Ofertas no disponibles visibles:** si un proveedor no cubre la categoría, no habilita la modalidad para ese peso o su API no responde, la tarjeta explica el motivo en vez de desaparecer.
- **Catálogo unificado de 54 categorías**, mapeado al arancel de cada proveedor. Cuando un proveedor no tiene equivalente exacto, la oferta lo advierte.
- **Enlace compartible:** la cotización se serializa en la URL (`/?w=5.5&v=250&c=laptops-computadoras`).
- **Historial local:** las últimas 20 cotizaciones se guardan en `localStorage` y nunca salen del dispositivo.

## Cómo se calcula cada proveedor

| Proveedor | Método | Confianza |
| --- | --- | --- |
| Shop USA | Fórmula replicada de su código de producción; tarifas versionadas en el repo | `exact` |
| Buyex | Fórmula replicada de su código de producción; tarifas versionadas en el repo | `exact` |
| Quickbox | Consulta en vivo a su API (`node.qs.gt`), con caché de 24 h | `live` |

Quickbox calcula del lado del servidor y no expone su fórmula, por eso se consulta en vivo en lugar de deducirla. Es la única petición de red que sale del navegador. La caché tiene dos niveles (memoria y `localStorage`) para no repetir consultas al recargar, abrir un enlace compartido o volver sobre el historial.

Las tarifas replicadas viven en `src/data/rates/*.json`, junto con su fecha de verificación (`verifiedAt`) y la URL de donde se extrajeron. Un cambio de tarifa es un cambio de datos, no de código.

## Stack

- [Astro](https://astro.build) 7 con salida estática
- TypeScript
- [Vitest](https://vitest.dev) + jsdom para las pruebas
- pnpm como gestor de paquetes
- GitHub Pages para el despliegue

No hay backend, cuentas de usuario ni base de datos.

## Requisitos

- Node.js **24** (la versión exacta está en `.nvmrc`; `package.json` exige `>=22.13`)
- pnpm 11 (fijado en `packageManager`)

```sh
nvm use
pnpm install
```

> Con Node 20, pnpm 11 falla con `ERR_UNKNOWN_BUILTIN_MODULE: node:sqlite`. Si aparece ese error, revisa la versión de Node.

## Scripts

| Comando | Descripción |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Genera el sitio estático en `dist/` |
| `pnpm preview` | Sirve el build localmente |
| `pnpm check` | Verificación de tipos (`astro check`) |
| `pnpm test` | Ejecuta las pruebas una vez |
| `pnpm test:watch` | Pruebas en modo observación |

### Prueba contra la API real de Quickbox

La prueba de humo contra la API de Quickbox está desactivada por defecto porque depende de un tercero. Para confirmar que su contrato no cambió:

```sh
SC_LIVE=1 pnpm vitest run src/engine/providers/quickbox.live.test.ts
```

### Scripts de mantenimiento

Se ejecutan a mano; no forman parte del build ni del sitio publicado.

| Script | Uso |
| --- | --- |
| `node scripts/build-catalog.mjs` | Regenera `src/data/catalog.json` desde la curaduría y los catálogos fuente de cada proveedor. Falla si una referencia no existe. |
| `pnpm exec tsx scripts/preview.mjs [salida.html]` | Genera un HTML estático con varios escenarios renderizados, para revisar el diseño de las tarjetas sin levantar el servidor. |
| `node scripts/sample-quickbox.mjs [salida.json]` | Muestrea el cotizador de Quickbox sobre una matriz de entradas, en serie y con pausa. Úsalo cuando sospeches que cambiaron sus tarifas. |

## Estructura

```
src/
├── data/
│   ├── catalog.json        # Catálogo unificado (generado por build-catalog.mjs)
│   ├── catalogs/           # Catálogos fuente extraídos de cada proveedor
│   └── rates/              # Tarifas versionadas por proveedor
├── engine/                 # Motor de cotización: funciones puras, sin DOM
│   ├── providers/          # Un motor por proveedor
│   ├── catalog.ts          # Resolución de categorías por proveedor
│   ├── quote-cache.ts      # Caché de cotizaciones en vivo
│   └── types.ts            # Tipos compartidos
├── ui/                     # Render, combobox, historial, URL y formato
├── pages/                  # index.astro y 404.astro
└── styles/app.css
scripts/                    # Mantenimiento manual (ver arriba)
docs/specs/                 # Especificación funcional y técnica
```

El motor (`src/engine`) no toca el DOM ni lee estado global: las tarifas se inyectan como parámetro, lo que permite probarlo con fixtures.

## Despliegue

Cada push a `main` dispara `.github/workflows/deploy.yml`, que instala dependencias, corre `pnpm test` y `pnpm check`, construye el sitio y lo publica en GitHub Pages. Si las pruebas o los tipos fallan, no se publica.

El primer despliegue requiere un paso manual único en el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

`site` y `base` están fijos en `astro.config.mjs` para el dominio propio. Si cambia el dominio, hay que actualizarlos ahí.

## Seguridad

- La página incluye una Content-Security-Policy generada por Astro con hashes por script, sin `unsafe-inline`. `connect-src` solo permite el propio sitio y la API de Quickbox; si esa API cambia de dominio, hay que reflejarlo en `astro.config.mjs`.
- Todo lo leído de `localStorage` (historial y caché) se valida antes de usarse, porque termina renderizado en la página.
- Las actions del workflow están fijadas por SHA y los permisos de escritura viven solo en el job de deploy.

## Documentación

La especificación completa (alcance, reglas fiscales por proveedor, casos borde y decisiones de diseño) está en [`docs/specs/spec-001-comparador-envios.md`](docs/specs/spec-001-comparador-envios.md).
