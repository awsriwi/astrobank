# AstroBank

Prototipo académico de banca en línea. Todos los usuarios, cuentas y montos son ficticios, y no es el sitio de ninguna entidad real.

> **Equipo:** el plan de trabajo (quién hace qué, backlog y calendario) está en [docs/EQUIPO.md](docs/EQUIPO.md); el paso a paso de cada persona, en [docs/guias/](docs/guias/README.md); y el flujo de Git (ramas, commits y comandos), en [docs/GIT.md](docs/GIT.md).

## Banco elegido

> TODO S2-15 · Bryan: RappiCard como referencia de estilo y tono, sin usar sus logos, imágenes ni textos. Explicar qué se tomó de su identidad y por qué.

## Integrantes

> TODO S2-15 · Bryan: nombre completo, rol y usuario de GitHub de cada integrante (Bryan, líder; Laura; Juan M; David).

## Instalación y ejecución

**Requisitos:** Node.js 22.12 o superior y npm. Probado con Node 26.13.1 y npm 11.20.0.

```bash
npm install   # instala las versiones exactas de package.json
npm start     # levanta JSON Server y Vite a la vez
```

Luego abre <http://localhost:5173>: la raíz redirige a `pages/login.html`.

- La primera vez, `npm start` crea `db/db.local.json` copiando la semilla `db/db.json`. JSON Server trabaja sobre esa copia, así que lo que se crea o se modifica desde la app nunca toca la semilla.
- Cuando llegue una semilla nueva (por ejemplo, después de un `git pull` que cambie `db/db.json`), corre `npm run reset` para usarla.
- JSON Server escucha en el puerto 3000. La URL completa del backend está solo en `src/config.js`.

| Script | Qué hace |
|---|---|
| `npm start` | Levanta `api` y `dev` a la vez con concurrently. Si uno de los dos termina con error, detiene el otro. |
| `npm run dev` | Solo Vite, el servidor de desarrollo (puerto 5173). |
| `npm run api` | Solo JSON Server 0.17.4 sobre `db/db.local.json` (puerto 3000). Antes, `preapi` crea esa copia si no existe. |
| `npm run reset` | Vuelve a copiar `db/db.json` en `db/db.local.json` y descarta los datos locales. Si JSON Server está encendido, recarga los datos solo. |
| `npm run build` | Genera `dist/` con `index.html` y todas las páginas de `pages/`. |
| `npm run preview` | Sirve `dist/` para revisar el build (puerto 4173). Necesita la API encendida con `npm run api`. |

## Estructura del proyecto

> TODO S2-15 · Bryan: resumen de las carpetas y las capas. El detalle está en [docs/ESTRUCTURA.md](docs/ESTRUCTURA.md).

## Modelo de datos

> TODO S1-02 · David: documentar cada colección (`users`, `accounts`, `transactions`) con sus campos y relaciones, incluido `transferId`.

## Usuarios de prueba

> TODO S1-02 · David: correo y contraseña de cada usuario de la semilla.
>
> TODO S1-07 · Juan M: datos de prueba de una persona menor de edad (alguien que cumple 18 hoy y alguien que los cumple mañana) para probar la validación del registro.

## Capturas

> TODO S2-15 · Bryan: capturas de las pantallas principales, en escritorio y en móvil.

## Decisiones técnicas

- **Sin frameworks de JS.** HTML5 semántico, Tailwind CSS y JavaScript ES6+ con ES Modules, `fetch` y `async/await`. Vite se usa solo como servidor de desarrollo y empaquetador, en modo multipágina: `index.html` y cada página de `pages/` son entradas del build en `vite.config.js`.
- **JSON Server fijo en 0.17.4.** La guía pide fijar la versión porque el comportamiento de los filtros cambia entre versiones; no se usa la 1.0 beta. En la 0.17.4 funcionan los filtros `?campo=valor`, `_gte` y `_lte`, `_like`, `_sort` y `_order`, `_page` y `_limit`, y los `id` nuevos son números consecutivos.
- **Backend intercambiable.** La URL del backend aparece una sola vez, en `src/config.js`. Solo `src/api/http.js` usa `fetch`; las pantallas llaman a las funciones de `src/api/*.api.js` o de `src/services/`.
- **Tailwind CSS v4 con `@tailwindcss/vite`.** No hay `tailwind.config.js`: los colores y las fuentes de marca son variables CSS en el bloque `@theme` de `src/styles/main.css`, lo que cumple el criterio de "configuración de Tailwind o variables CSS". Los valores actuales son provisionales hasta S1-04.
- **Fuentes con @fontsource.** Bricolage Grotesque para títulos e Instrument Sans para texto. Se instalan por npm y Vite las empaqueta, sin pedir nada a Google Fonts.
- **SweetAlert2 y Animate.css por npm**, importados en JavaScript (`src/utils/alerts.js` y `src/components/layout.js`), sin CDN.
- **Versiones exactas** en `package.json`, sin `^` ni `~`, y `package-lock.json` en el repositorio: todo el equipo instala lo mismo.
- **Semilla y copia de trabajo.** `db/db.json` es la semilla versionada (entregable E3) y solo la edita David. JSON Server trabaja sobre `db/db.local.json`, que está en `.gitignore` y se crea con `scripts/reset-db.js`, escrito en Node en lugar de `cp` para que funcione igual en Windows, macOS y Linux.
- **Node.js 22.12 o superior**, porque Vite 8 pide 20.19+ o 22.12+ y concurrently 10 pide 22+.
- **`build.rolldownOptions` en `vite.config.js`.** Vite 8 renombró `build.rollupOptions` a `build.rolldownOptions`; el nombre viejo sigue funcionando, pero está marcado como obsoleto.
- TODO S2-09 · David: explicar cómo se manejan las transferencias, ya que JSON Server no tiene transacciones atómicas (nota de la sección 5 de la guía).

| Paquete | Versión |
|---|---|
| vite | 8.4.1 |
| tailwindcss y @tailwindcss/vite | 4.3.5 |
| json-server | 0.17.4 |
| sweetalert2 | 11.26.26 |
| animate.css | 4.1.1 |
| concurrently | 10.1.0 |
| @fontsource/bricolage-grotesque y @fontsource/instrument-sans | 5.3.0 |

## Guía de marca

1. Identidad de marca
AstroBank es un prototipo académico de banca digital diseñado para facilitar la consulta de cuentas y la gestión de operaciones financieras. Su identidad busca transmitir confianza, claridad, elegancia e innovación. La estética minimalista de RappiCard sirve como referencia visual, sin reproducir sus logotipos ni otros activos de marca

2. Logotipo
![Logo de AstroBank](public/img/logo.webp)

La letra A estilizada identifica a AstroBank
El nombre se presenta en minúsculas. La versión principal utiliza blanco y gris lavanda sobre fondos oscuros

3. Paletas de colores
| Token | HEX | Aplicación |
|---|---|---|
| `primary` | `#3B3B4E` | Botones principales y elementos de marca |
| `secondary` | `#4D4E67` | Elementos secundarios y estados hover apropiados |
| `accent` | `#A5A6BE` | Detalles destacados sobre fondos oscuros |
| `bg` | `#111116` | Fondo general |
| `surface` | `#191A22` | Tarjetas y contenedores oscuros |
| `light` | `#F5F4F9` | Superficies claras |
| `text` | `#F5F4F9` | Texto sobre fondos oscuros |
| `text-dark` | `#191A22` | Texto sobre superficies claras |
| `muted` | `#A5A6BE` | Texto secundario sobre fondos oscuros |
| `border` | `#3B3B4E` | Bordes decorativos en superficies oscuras |
| `success` | `#34D399` | Confirmaciones e ingresos sobre fondos oscuros |
| `danger` | `#F87171` | Errores y egresos sobre fondos oscuros |
| `warning` | `#F5CE75` | Advertencias sobre fondos oscuros |
| `info` | `#93B4F5` | Información sobre fondos oscuros |

4. Tipografía
- Manrope: fuente principal para párrafos, tablas, botones, formularios y navegación. Pesos recomendados: 400 (regular), 500 (medio), 600 (semibold), 700 (bold)
- Space Grotesk: títulos, encabezados, saldos y elementos destacados. Pesos recomendados: 500, 600 y 700

Las fuentes se autoalojan mediante Fontsource. Con paquetes variables, los nombres CSS son Manrope Variable y Space Grotesk Variable

| Elemento | Clases |
|---|---|
| Título principal | `font-display text-3xl font-bold` |
| Título de sección | `font-display text-2xl font-semibold` |
| Texto general | `font-primary text-base` |
| Texto secundario oscuro | `font-primary text-sm text-muted` |
| Saldos | `font-display text-3xl font-bold tabular-nums` |

4. Bordes
| Clase | Valor |
|---|---|
| `rounded-sm` | 8 px |
| `rounded-md` | 12 px |
| `rounded-lg` | 16 px |
| `rounded-xl` | 24 px |

5. Implementación con tailwind CSS 4
Los tokens se centralizan en la directiva @theme del CSS principal

(tokens del bloque `@theme` en `src/styles/main.css`).

## Cambiar de backend

> TODO S2-15 · Bryan: indicar la única línea que hay que cambiar (`API_URL` en `src/config.js`).
