# Guías de trabajo: empieza aquí

Estas guías dicen **qué hacer y cómo hacerlo**, tarjeta por tarjeta. Cada persona tiene la suya:

| Persona | Guía | Qué hace |
|---|---|---|
| Bryan | [BRYAN.md](BRYAN.md) | Liderazgo, capa de API, Cuentas, README final y video |
| Laura | [LAURA.md](LAURA.md) | Marca, layout, protección de rutas, Dashboard e Historial |
| Juan M | [JUAN-M.md](JUAN-M.md) | Registro, mayoría de edad, depósito, retiro y Perfil |
| David | [DAVID.md](DAVID.md) | Datos semilla, login y sesión, bloqueo de cuentas y transferencias |

Lee esta página completa antes de tu primera tarjeta. Las fechas y las dependencias salen del [plan del equipo](../EQUIPO.md), y el manejo de ramas y commits, de la [guía de Git](../GIT.md).

Las guías dan los pasos y las pistas, no el código terminado: escribirlo es parte de aprender. Si una pista no te alcanza, pregunta (sección 9).

## 1. Prepara tu computador (una sola vez)

1. Instala la versión LTS de Node.js desde nodejs.org. Necesitas la 22.12 o superior: compruébalo con `node -v`.
2. Clona el repositorio y arráncalo, como dice "Primer día" en la [guía de Git](../GIT.md#primer-día).
3. `npm start` deja dos servidores corriendo en la misma terminal:
   - **web** (Vite): abre <http://localhost:5173> y verás la pantalla de inicio de sesión.
   - **api** (JSON Server): al arrancar escribe las direcciones de `/users`, `/accounts` y `/transactions`. Ábrelas en el navegador para ver los datos.
4. En VS Code, instala la extensión **Tailwind CSS IntelliSense**: autocompleta las clases y los colores de la marca.

Para detener todo: `Ctrl + C` en la terminal.

## 2. Cómo está armado el proyecto

Cada pantalla tiene dos archivos: el HTML en `pages/` y su JavaScript en `src/pages/`. El JavaScript de la pantalla no habla directo con el servidor: llama funciones de otras carpetas.

Por ejemplo, cuando alguien inicia sesión:

1. `pages/login.html` carga `src/pages/login.js`.
2. `login.js` llama a `login()` de `src/services/auth.service.js`.
3. `login()` llama a `findUserByEmail()` de `src/api/users.api.js`.
4. `findUserByEmail()` llama a `get()` de `src/api/http.js`, el **único** archivo que usa `fetch`.
5. `http.js` arma la dirección con `API_URL` de `src/config.js` y le pregunta a JSON Server.

| Carpeta | Qué va ahí |
|---|---|
| `src/api/` | Las peticiones al servidor. Las hace Bryan en S1-03. |
| `src/services/` | Reglas de negocio: registro, login y operaciones. |
| `src/components/` | Piezas de interfaz que se repiten: layout, tarjeta de cuenta y fila de movimiento. |
| `src/utils/` | Ayudas sin pantalla: sesión, formatos, fechas, validaciones y alertas. |
| `src/pages/` | Un archivo por pantalla, que conecta el HTML con todo lo anterior. |

Hay más detalle y un diagrama en [ESTRUCTURA.md](../ESTRUCTURA.md).

## 3. Cómo trabajar sobre un stub

Todas las funciones ya existen, pero vacías: son *stubs*. Encima de cada una hay un comentario (JSDoc) que dice qué recibe, qué devuelve y qué errores puede lanzar. Por dentro solo tienen una línea como esta:

```js
throw new Error("TODO S1-08");
```

Tu trabajo es reemplazar esa línea por el código real.

- **No cambies el nombre ni los parámetros** de una función: alguien más la usa. Si necesitas cambiarlos, avísale primero a esa persona y a Bryan.
- Si una función que necesitas todavía lanza `TODO`, su dueño no la ha terminado. Avanza con tu parte (el HTML, las validaciones), prueba lo tuyo desde la consola (sección 5) y conéctalo cuando llegue a `develop`.
- Tu HTML va dentro de `<main>`, debajo del `<h1>`. El comentario que hay ahí dice qué pide la guía del curso para esa pantalla: úsalo como lista de chequeo.
- Los scripts de las páginas son `type="module"`: se ejecutan cuando el HTML ya cargó, así que puedes buscar elementos con `document.querySelector` sin esperar `DOMContentLoaded`.
- Las páginas no arrancan solas: cuando tu función `init…Page()` funcione, agrega su llamada al final del archivo.
- Cuando termines, sigue el [paso a paso de una tarjeta](../GIT.md#paso-a-paso-de-una-tarjeta) de la guía de Git. Si alguien espera tu tarjeta, avísale en el grupo apenas se fusione.

### Plantilla de una página interna

Todas las páginas internas empiezan igual. Este es el ejemplo con la página de historial:

```js
import { requireAuth } from "../utils/session.js";
import { renderLayout } from "../components/layout.js";
import { showError } from "../utils/alerts.js";

export async function initHistoryPage() {
  const user = requireAuth();
  if (!user) return;
  renderLayout({ activePage: "history", user });

  try {
    // Aquí pides los datos con funciones de src/api o src/services y pintas la página.
  } catch (error) {
    await showError("No pudimos cargar tus movimientos", error.message);
  }
}

initHistoryPage();
```

`requireAuth()` devuelve `null` cuando no hay sesión, después de mandar al login. Por eso el `return`.

## 4. Reglas del código

Salen de los criterios de la guía del curso (sección 8.2) y de nuestra [Definición de Hecho](../EQUIPO.md#definición-de-hecho):

- `fetch` solo en `src/api/http.js`, y la dirección del servidor solo en `src/config.js`.
- Toda petición va dentro de un `try/catch`. Si falla, el usuario ve un mensaje con SweetAlert2 (`src/utils/alerts.js`).
- Nada de `console.log` ni de código comentado en el PR. Úsalos para probar, pero bórralos antes.
- HTML semántico: `<form>`, `<section>`, `<button type="submit">` y un `<label for="...">` por cada `<input id="...">`.
- Para mostrar algo que escribió el usuario (un nombre, una descripción), usa `textContent` y no `innerHTML`.
- Usa los colores de la marca (`bg-primary`, `text-ink`, `text-success`…), no colores sueltos como `bg-blue-500`.
- Escribe las clases de Tailwind completas. `"text-success"` funciona; armarlas por partes (`"text-" + color`) no, porque Tailwind no las encuentra.
- Los `import` de nuestros archivos llevan ruta relativa y terminan en `.js` (`"../utils/session.js"`); los paquetes de npm van por su nombre (`"sweetalert2"`).
- No instales paquetes sin hablarlo con Bryan: él decide las versiones. Si se aprueba, instálalo con `npm install nombre --save-exact`, para que quede sin `^`.
- Prueba en 360 px de ancho y en escritorio.

## 5. Cómo probar tu trabajo

- **Consola** (`F12` → *Console*): no debe haber errores en rojo.
- **Red** (`F12` → *Network*): muestra cada petición a JSON Server y su respuesta.
- **Datos**: lo que haces en la app queda guardado en `db/db.local.json`. Para volver a los datos iniciales, corre `npm run reset`.
- **Sesión**: `F12` → *Application* → *Local Storage*.
- **Móvil**: `F12` y luego `Ctrl + Shift + M`; elige 360 px de ancho.
- **Una función sola**, sin pantalla: en la consola de cualquier página escribe

  ```js
  const formato = await import("/src/utils/format.js");
  formato.formatCurrency(1500000);
  ```

Usuario de la semilla para probar el login: `mariana@correo.com` con la contraseña `Demo1234*`. David agrega más en S1-02.

### Simular fallas

Cada pantalla debe mostrar un mensaje cuando algo falla. Para comprobarlo:

- **Servidor apagado:** corre `npm run api` y `npm run dev` en dos terminales, en lugar de `npm start`, y detén solo la de `api` con `Ctrl + C`. Con `npm start`, `Ctrl + C` apaga los dos.
- **Una petición que falla:** en *Network*, haz clic derecho sobre una petición y elige *Block request URL*. Las siguientes peticiones a esa dirección fallarán. Chrome abre un panel donde ves el bloqueo; quítalo al terminar.

## 6. JSON Server en un minuto

Estas peticiones las hacen solo las funciones de `src/api/`, pero conviene entenderlas:

| Petición | Qué devuelve |
|---|---|
| `GET /users?email=mariana@correo.com` | Un **arreglo**: con el usuario, o vacío si no existe |
| `GET /accounts/1` | La cuenta con id 1, o un error 404 si no existe |
| `GET /accounts?userId=1` | Las cuentas de ese usuario (un arreglo) |
| `GET /transactions?accountId=1&accountId=2&_sort=date&_order=desc&_limit=5` | Los 5 movimientos más recientes de esas dos cuentas |
| `POST /transactions` con un JSON | Crea el registro, le asigna un `id` y lo devuelve |
| `PATCH /accounts/1` con `{ "balance": 250000 }` | Cambia solo ese campo y devuelve la cuenta completa |

- Los filtros comparan el texto exacto: `?email=Mariana@correo.com` no encuentra a `mariana@correo.com`. Por eso guardamos y buscamos los correos en minúscula.
- JSON Server no tiene transacciones: si una operación necesita tres peticiones y falla la segunda, la primera ya quedó guardada. David explica cómo lo resolvemos en S2-08 y S2-09.

## 7. Errores comunes

| Ves esto | Qué pasa | Qué hacer |
|---|---|---|
| `Error: TODO S1-03` en la consola | Esa función todavía es un stub | Revisa en Jira quién la tiene y cuándo llega |
| `TypeError: Failed to fetch` | JSON Server está apagado | Mira la terminal y vuelve a correr `npm start` |
| Pantalla de error de Vite: `Failed to resolve import "../utils/sesion.js"` | La ruta del `import` está mal escrita | Revisa el nombre del archivo y que termine en `.js` |
| `does not provide an export named 'getSesion'` | Ese nombre no existe en el archivo | Copia el nombre exacto de la función |
| Una clase de Tailwind no hace nada | Está mal escrita o armada por partes | Escríbela completa; IntelliSense te muestra si existe |
| `EADDRINUSE` o `Port 5173 is in use` en la terminal | Ya tienes otro `npm start` abierto | Ciérralo con `Ctrl + C` en su terminal |
| `'concurrently' no se reconoce…` o `command not found` | Faltan los paquetes | Corre `npm install` |

## 8. QA cruzado (S2-16, lunes 14 y martes 15)

Cada uno revisa pantallas que **no** hizo, con esta lista:

- [ ] Funciona a 360 px y en escritorio.
- [ ] Con el servidor apagado (ver [Simular fallas](#simular-fallas)), la pantalla muestra un mensaje en vez de romperse.
- [ ] No hay `console.log` ni código comentado.
- [ ] Cada `input` tiene su `label`.
- [ ] La app usa Animate.css en al menos 3 interacciones distintas.
- [ ] La dirección del servidor solo aparece en `src/config.js`, y `fetch` solo en `src/api/http.js`.
- [ ] Se cumplen los criterios de la sección 8.1 de la guía del curso para ese módulo.

Si encuentras un error, crea la tarjeta en Jira y corrígelo en una rama `bugfix/` (ver la [guía de Git](../GIT.md)).

## 9. Si te bloqueas

1. Lee el JSDoc de la función y tu guía.
2. Revisa la [guía del curso](https://gist.github.com/Janner-GP/6d7c1f1aeb840681c319d685b6f4dcb3), secciones 4 y 8.
3. Si llevas 30 minutos atascado, pregunta en el grupo o en la daily. Bryan se encarga de desbloquear.

## Glosario

| Palabra | Qué significa |
|---|---|
| Stub | Función que ya tiene su nombre y su documentación, pero todavía no hace nada. |
| JSDoc | El comentario `/** ... */` encima de cada función, que explica cómo usarla. |
| PR (pull request) | La solicitud para fusionar tu rama en `develop`; tu pareja la revisa y la aprueba. |
| `async` / `await` | La forma de esperar la respuesta del servidor sin congelar la página. |
| `try/catch` | El bloque que atrapa un error para mostrar un mensaje en vez de que la página se rompa. |
| Semilla | `db/db.json`: los datos iniciales del proyecto. Solo la edita David. |
| Token de marca | Un color o una fuente con nombre propio (`primary`, `accent`…), definido en `src/styles/main.css`. |
| Sesión | Los datos del usuario que inició sesión, guardados en el navegador (`localStorage`). |
