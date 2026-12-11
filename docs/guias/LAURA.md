# Guía de Laura

Tu trabajo es que AstroBank se vea igual en todas las pantallas: marca, layout, alertas, Dashboard e Historial. Antes de empezar, lee [Empieza aquí](README.md).

## Tus tarjetas

| Orden | Tarjeta | Qué es | Cuándo | Depende de |
|---|---|---|---|---|
| 1 | [S1-04](#s1-04-guía-de-marca-y-tokens) | Guía de marca y tokens de Tailwind | Viernes 4 | S1-01 |
| 2 | [S1-05](#s1-05-layout-y-alertas) | Layout y alertas | Sábado 5 a lunes 7 | S1-04 |
| 3 | [S1-09](#s1-09-protección-de-rutas-y-cierre-de-sesión) | Protección de rutas y cierre de sesión | Lunes 7 | S1-08 (David) |
| 4 | [S1-10](#s1-10-opcional-y-s2-01-dashboard) | Dashboard v1 (opcional) | Si te liberas en el Sprint 1 | S1-03, S1-09 |
| 5 | [S2-10](#s2-10-tabla-del-historial) | Tabla del historial | Bloque A (9 al 11) | — |
| 6 | [S2-01](#s1-10-opcional-y-s2-01-dashboard) | Dashboard: últimos 5 movimientos y accesos rápidos | Bloque A | S1-10 |
| 7 | [S2-11](#s2-11-filtros-combinables) | Filtros combinables | Bloque A, listos el lunes 14 | S2-10 |
| 8 | [S2-12](#s2-12-paginación) | Paginación | Bloque B (14 al 16) | S2-11 |

**Te esperan:** todos usan tu `renderLayout` y tus alertas (S1-05), y las páginas internas necesitan tu `requireAuth` (S1-09). Avisa apenas lleguen a `develop`.

**Además:** cuidas que todas las pantallas usen la misma paleta y tipografía, y que se cumplan las [3 animaciones](#las-3-animaciones-con-animatecss).

## S1-04: guía de marca y tokens

**Qué entregas:** la paleta, la tipografía y el logo de AstroBank, aplicados como tokens de Tailwind, y la sección "Guía de marca" del README (entregable E5).

**Archivos:** `src/styles/main.css` (bloque `@theme`), `public/img/logo.webp` y la sección "Guía de marca" de `README.md`.

**Cómo funcionan los tokens:** en Tailwind v4 no hay `tailwind.config.js`. Cada variable del bloque `@theme` crea sus clases:

| Variable en `@theme` | Clases que crea |
|---|---|
| `--color-primary` | `bg-primary`, `text-primary`, `border-primary`… |
| `--color-success-soft` | `bg-success-soft`, `text-success-soft`… |
| `--font-display` | `font-display` |

Los valores actuales son provisionales: cámbialos con libertad.

**Paso a paso**

1. Define la identidad. RappiCard es solo la referencia de estilo y tono: no copies sus logos, imágenes ni textos.
2. Ajusta los colores del `@theme` en `main.css`. **Conserva los nombres de los tokens** (`primary`, `accent`, `canvas`, `surface`, `line`, `line-strong`, `ink`, `ink-muted`, `success`, `error`, `warning` y sus `-soft`): las páginas ya usan clases como `bg-canvas` y `text-primary`. Si cambias un nombre, cámbialo en todas las páginas.
3. Revisa el contraste: el texto debe tener al menos 4.5:1 sobre su fondo. Puedes medirlo con el *Contrast Checker* de WebAIM.
4. Si quieres otra fuente, pídesela a Bryan: se instala con `@fontsource` y se importan solo los pesos que uses, como ya está en `main.css`.
5. Logo: diseña uno propio (en Figma, Canva o Inkscape) y expórtalo como SVG en `public/img/logo.svg`.
   - Mantén la proporción 4:1 (200 × 50) o ajusta el `width` y el `height` del `<img>` en las 8 páginas.
   - Convierte el texto a trazos al exportar (*outline* o *convert to paths*). Un SVG dentro de `<img>` no puede usar las fuentes de la página, y en otro computador se vería con otra letra.
   - Conserva el `<title>` y el `role="img"` del SVG actual: así lo entiende un lector de pantalla.
6. Escribe la "Guía de marca" del README:
   - Los colores en una tabla (token, hex y uso).
   - La tipografía: fuente, pesos y dónde va cada una.
   - El logo.
   - Cómo se aplicó en Tailwind: los tokens de `@theme`.
   - El tono de voz: cómo le hablamos al cliente (por ejemplo, de "tú" y con frases cortas).

**Pruébalo**

- Recorre todas las páginas: ningún color quedó roto ni a medio cambiar.
- Las fuentes cargan: *Network* → filtro *Font*.
- A 360 px, el logo se ve completo.

**Ojo con**

- No uses colores sueltos de Tailwind (`bg-blue-500`): si falta un color, agrégalo como token.
- `accent` es para detalles. Los botones principales van en `primary`: un solo color para la acción principal.

## S1-05: layout y alertas

**Qué entregas:** `renderLayout`, que pinta el encabezado, la navegación y el pie en todas las páginas, y las cuatro funciones de alertas con SweetAlert2 y Animate.css.

**Archivos:** `src/components/layout.js` y `src/utils/alerts.js`.

**Usas:** `logout` de `session.js` (S1-09, tuya) para el botón de cerrar sesión.

**Paso a paso: alertas**

1. Cada función llama a `Swal.fire` y espera con `await` a que el usuario cierre:
   - `showSuccess` con `icon: "success"`, `showError` con `icon: "error"` y `showWarning` con `icon: "warning"`.
   - `confirmAction` con `showCancelButton: true`, `confirmButtonText` y `cancelButtonText`. Devuelve `result.isConfirmed`: `true` solo si confirmó.
2. Dale la marca a los botones. `buttonsStyling: false` quita el estilo de SweetAlert2 y `customClass` pone clases de Tailwind:

   ```js
   customClass: {
     confirmButton: "rounded-lg bg-primary px-4 py-2 font-semibold text-white hover:bg-primary-900",
     cancelButton: "rounded-lg border border-line-strong px-4 py-2 font-semibold text-ink",
     actions: "gap-3",
   },
   ```

3. Anima la entrada y la salida con Animate.css (cuenta como una de las 3 interacciones):

   ```js
   showClass: { popup: "animate__animated animate__fadeInUp animate__faster" },
   hideClass: { popup: "animate__animated animate__fadeOutDown animate__faster" },
   ```

4. Pon estas opciones comunes en un solo objeto y reúsalo en las cuatro funciones. Agrega también `import "animate.css";` en `alerts.js`: Vite no lo duplica.

**Paso a paso: layout**

1. Busca `header`, `nav` y `footer` con `document.querySelector`. Si falta alguno, lanza un error, como dice el JSDoc.
2. Sin `user` (login y registro), la navegación es pública: "Iniciar sesión" (`login.html`) y "Crear cuenta" (`register.html`).
3. Con `user`: Inicio (`dashboard.html`), Mis cuentas (`accounts.html`), Historial (`history.html`) y Perfil (`profile.html`), el saludo con el nombre (con `textContent`) y un botón "Cerrar sesión" que llama a `logout()`. Las operaciones se abren desde los accesos rápidos del dashboard.
4. Marca el enlace de `activePage` con `aria-current="page"` y un estilo distinto.
5. Piensa primero en el móvil: a 360 px los enlaces no caben en una línea. Usa un botón "Menú" que muestre u oculte la lista (con `aria-expanded`), visible solo en pantallas pequeñas (`md:hidden`), y deja la lista siempre visible desde `md:`.
6. Llena el `nav` con `replaceChildren()`. Así `renderLayout` se puede llamar dos veces sin duplicar nada: Juan M la vuelve a llamar cuando el usuario cambia su nombre en el perfil.
7. Dale una entrada suave al contenido de la página (`main`), por ejemplo con `animate__fadeIn`: es la segunda interacción con Animate.css.

**Pruébalo** en la consola de cualquier página:

```js
const alertas = await import("/src/utils/alerts.js");
await alertas.showError("Prueba", "Así se ve un error");
await alertas.confirmAction({ title: "¿Seguro?" }); // true o false

const { renderLayout } = await import("/src/components/layout.js");
renderLayout({ activePage: "dashboard", user: { id: 1, name: "Mariana Ortiz", role: "client" } });
```

- Con el teclado (`Tab` y `Enter`) puedes recorrer el menú y las alertas; `Esc` cierra una confirmación y devuelve `false`.
- A 360 px, el botón "Menú" abre y cierra la lista.

**Ojo con**

- Escribe las clases completas dentro del JavaScript, nunca armadas por partes, o Tailwind no las genera.
- Si las animaciones no se ven, revisa si tu sistema operativo tiene activado "reducir movimiento": Animate.css lo respeta y las apaga.

## S1-09: protección de rutas y cierre de sesión

**Qué entregas:** ninguna página interna se abre sin sesión; cerrar sesión pide confirmación y borra la sesión; y la raíz del sitio lleva al dashboard o al login según haya sesión.

**Archivos:** `requireAuth` y `logout` en `src/utils/session.js` (las otras tres funciones de ese archivo son de David) e `index.html`.

**Usas:** `getSession` y `clearSession` (David, S1-08) y tu `confirmAction`.

**Paso a paso**

1. `requireAuth()`: lee la sesión con `getSession()`. Si no hay, redirige con `location.replace("login.html")` y devuelve `null`; si hay, devuelve el usuario. Con `replace` (y no `href`), el botón Atrás no vuelve a la página protegida.
2. `logout()`: pregunta con `confirmAction` ("¿Cerrar sesión?"). Si cancela, devuelve `false`. Si confirma, llama a `clearSession()`, redirige con `location.replace("login.html")` y devuelve `true`.
3. `index.html`: cambia la etiqueta `<meta http-equiv="refresh">` por un módulo que decida a dónde ir.

   ```html
   <script type="module">
     import { getSession } from "/src/utils/session.js";
     location.replace(getSession() ? "./pages/dashboard.html" : "./pages/login.html");
   </script>
   ```

   Deja el enlace "Ir a AstroBank" como respaldo y borra el comentario `TODO S1-09`.
4. Revisa con cada dueño que su página interna empiece con `requireAuth()`, como en la [plantilla](README.md#plantilla-de-una-página-interna).

Para probar sin pasar por el login, crea la sesión a mano en la consola con la clave que use David (pregúntale cuál es):

```js
localStorage.setItem("astrobank.session", JSON.stringify({ id: 1, name: "Mariana Ortiz", role: "client" }));
```

**Pruébalo**

- Sin sesión, abre `/pages/dashboard.html` o `/pages/history.html`: te lleva al login.
- Con sesión, entras. Cierra sesión: si cancelas, sigues dentro; si confirmas, la sesión desaparece de *Local Storage*, vuelves al login y el botón Atrás no te deja entrar.
- Abre <http://localhost:5173> con sesión y sin ella.

## S1-10 (opcional) y S2-01: dashboard

**Qué entregas:** saludo con el nombre, saldo total, una tarjeta por cuenta, los últimos 5 movimientos y los accesos rápidos (Transferir, Depositar, Retirar e Historial). S1-10 es la primera mitad: saludo, saldo total y tarjetas. S2-01 agrega los movimientos y los accesos.

**Archivos:** `pages/dashboard.html` y `src/pages/dashboard.js`.

**Usas:** `getAccountsByUser`, `getTransactionsByAccounts`, `formatCurrency` y `createAccountCard` (Bryan), y tu `createTransactionRow` (S2-10).

**Paso a paso**

1. La plantilla de página interna.
2. Saludo con el primer nombre (`user.name.split(" ")[0]`) y `textContent`.
3. `getAccountsByUser(user.id)`. El saldo total es la suma de los `balance` (con `reduce`), mostrada con `formatCurrency`.
4. Una tarjeta por cuenta con `createAccountCard`. Si no hay cuentas, muestra un mensaje con un enlace a `accounts.html` para abrir una, y no pidas movimientos.
5. Últimos 5: `getTransactionsByAccounts(ids, { order: "desc", limit: 5 })` y una fila por movimiento con `createTransactionRow`, en una tabla pequeña.
6. Accesos rápidos: enlaces a `operations.html?type=transfer`, `operations.html?type=deposit`, `operations.html?type=withdrawal` y `history.html`.

**Pruébalo**

- Con Mariana, el total coincide con la suma de sus cuentas en `/accounts`.
- Con otro usuario de la semilla, solo ves lo suyo.
- Con un usuario sin cuentas, ves el mensaje y ningún error.

**Ojo con**

- `createAccountCard` es de Bryan (S2-02). Si haces S1-10 en el Sprint 1, pídele que la adelante.
- Haz S2-10 antes de S2-01: los últimos 5 usan tu `createTransactionRow`.
- A 360 px no cabe una tabla de 4 columnas: envuélvela en un contenedor con `overflow-x-auto` u oculta columnas en el móvil (`hidden sm:table-cell`).

## S2-10: tabla del historial

**Qué entregas:** una tabla con todos los movimientos del usuario, con los montos en pesos y un color para ingreso y otro para egreso.

**Archivos:** `src/components/transaction-row.js`, `pages/history.html` y `src/pages/history.js`.

**Usas:** `getAccountsByUser`, `getTransactionsByAccounts`, `formatDate`, `formatTransactionType` y `formatCurrency` (Bryan).

**Paso a paso**

1. `isIncome(type)`: `deposit` y `transfer_in` son ingresos; `withdrawal` y `transfer_out`, egresos. Cualquier otro valor lanza un error.
2. `createTransactionRow(transaction)`: un `<tr>` con la fecha (`formatDate`), la descripción (`textContent`), el tipo (`formatTransactionType`) y el monto (`formatCurrency`), con signo `+` o `-` y la clase `text-success` o `text-error`.
3. `history.js`: la plantilla, luego las cuentas del usuario y `getTransactionsByAccounts(ids)` (del más reciente al más antiguo), y una fila por movimiento.
4. Tabla semántica: `<table>`, un `<caption>` (puede ir oculto con `sr-only`) y un `<thead>` con `<th scope="col">`.

**Pruébalo:** con Mariana ves todos sus movimientos, los ingresos en verde con `+` y los egresos en rojo con `-`.

**Ojo con:** no dependas solo del color. El signo y el tipo también dicen si el dinero entra o sale.

## S2-11: filtros combinables

**Qué entregas:** filtros por cuenta, tipo y rango de fechas que se pueden combinar.

**Archivos:** `pages/history.html` y `src/pages/history.js`.

**Usas:** `parseLocalDate` (Bryan).

**Paso a paso**

1. Guarda en una variable todos los movimientos que cargaste en S2-10. Los filtros trabajan sobre esa lista en el navegador: no vuelvas a pedirle nada al servidor.
2. Un formulario con un `<label>` por campo:
   - Cuenta: un `<select>` con "Todas" y las cuentas del usuario (número enmascarado).
   - Tipo: "Todos", Depósito, Retiro, Transferencia enviada y Transferencia recibida.
   - Desde y Hasta: `<input type="date">`, que entrega el texto `"AAAA-MM-DD"`.
3. Cuando cambie un filtro, calcula la lista con `filter` y vuelve a pintar la tabla. Un movimiento pasa si cumple **todos** los filtros que tienen valor.
4. Fechas: `parseLocalDate(desde)` es la medianoche de ese día. Para "hasta" usa el final del día: el `Date` de `parseLocalDate(hasta)` con `setHours(23, 59, 59, 999)`. Compara con `new Date(movimiento.date)`.
5. Si "desde" es posterior a "hasta", muestra el error y no filtres.
6. Si no queda nada, muestra "No hay movimientos con esos filtros" en vez de una tabla vacía.
7. Un botón "Limpiar filtros" que deje todo como al principio.

**Por qué en el navegador y no con `date_gte` y `date_lte` de JSON Server:** JSON Server compara las fechas como texto, y `date_lte=2026-01-31` deja por fuera los movimientos del 31 de enero, porque el texto `"2026-01-31T10:00:00Z"` es "mayor" que `"2026-01-31"`.

**Pruébalo**

- Cada filtro solo, y luego combinados (cuenta, tipo y fechas).
- Desde y hasta el mismo día: ves los movimientos de ese día.
- "Desde" posterior a "hasta": error.

## S2-12: paginación

**Qué entregas:** máximo 10 movimientos por página, con botones para moverse entre páginas.

**Archivos:** `pages/history.html` y `src/pages/history.js`.

**Paso a paso**

1. Una variable `page` que empieza en 1. Total de páginas: `Math.max(1, Math.ceil(lista.length / 10))`.
2. Pinta solo `lista.slice((page - 1) * 10, page * 10)`.
3. Botones "Anterior" y "Siguiente", desactivados en la primera y en la última página, y el texto "Página 2 de 3".
4. Cuando cambie un filtro, vuelve a la página 1.

**Pruébalo**

- Con el usuario de la semilla que tiene más de 10 movimientos (pídeselo a David), la página 1 tiene 10 y la última, el resto.
- Filtra hasta que queden menos de 10: una sola página, con los dos botones desactivados.

## Las 3 animaciones con Animate.css

La guía del curso pide Animate.css en al menos 3 interacciones distintas. Tú cuidas que se cumplan:

1. Entrada y salida de las alertas (S1-05).
2. Entrada del contenido de cada página (S1-05).
3. Una más con sentido, por ejemplo las tarjetas del dashboard con `animate__fadeInUp` o un `animate__headShake` en un formulario con errores (acuérdalo con Juan M y David para el registro y el login).

Para repetir una animación sobre el mismo elemento, quita sus clases cuando termine:

```js
element.classList.add("animate__animated", "animate__headShake");
element.addEventListener("animationend", () => {
  element.classList.remove("animate__animated", "animate__headShake");
}, { once: true });
```
