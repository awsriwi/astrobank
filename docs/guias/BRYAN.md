# Guía de Bryan

Eres el líder: además de tus tarjetas, mantienes al equipo desbloqueado. Antes de empezar, lee [Empieza aquí](README.md).

## Tus tarjetas

| Orden | Tarjeta | Qué es | Cuándo | Depende de |
|---|---|---|---|---|
| 1 | [S1-01](#s1-01-repositorio-y-estructura) | Repositorio y estructura base | Viernes 4, antes del mediodía | — |
| 2 | [S1-03](#s1-03-capa-de-api-y-utilidades) | Capa de API y utilidades | Viernes 4, tarde | S1-01, S1-02 (David) |
| 3 | [S2-02](#s2-02-listado-y-detalle-de-cuentas) | Listado y detalle de cuentas | Bloque A (9 al 11) | — |
| 4 | [S2-03](#s2-03-abrir-cuenta) | Abrir cuenta | Bloque A | — |
| 5 | [S2-15](#s2-15-readme-final) | README final y "Cambiar de backend" | Bloque B (14 al 16) | Secciones de cada uno |
| 6 | [S2-17](#s2-17-video-demo) | Video demo | Miércoles 16 | S2-16 (QA cruzado) |
| 7 | [S2-18](#s2-18-retrospectiva-y-capturas) | Retrospectiva y capturas del tablero | Cierre de cada sprint | — |

**Te esperan:** Juan M (S1-06) y David (S1-08) necesitan tu S1-03 para registrar e iniciar sesión. Avísales apenas se fusione en `develop`.

## Como líder

**Viernes 4, mañana**

- [ ] Planning con el equipo.
- [ ] Jira: proyecto Scrum con la clave `AST` y acceso para Laura, Juan M, David y el docente.
- [ ] Una épica por módulo (M1 a M6, más E0 y E7 del backlog) y una tarjeta por historia, con responsable y puntos. Comparte las claves (`AST-1`, `AST-2`…): son las que van en ramas y commits.
- [ ] Tablero con 3 columnas: `Por hacer → En curso → Listo`.
- [ ] Subir S1-01 antes del mediodía (ver abajo).
- [ ] Si aún no está confirmado, preguntarle a Janner si acepta 2 sprints. El plan B está en [EQUIPO.md](../EQUIPO.md).

**Todos los días**

- Daily de 10 minutos: qué hice, qué haré y qué me bloquea.
- Revisa el tablero: si una tarjeta lleva un día sin moverse, pregunta.
- Revisa los PR de David (tu pareja) y todos los que toquen `src/config.js` o `src/api/`.

**Cierre de cada sprint (lunes 7 y martes 15, 6 p. m.)**

- Rama `release/` y versión, como dice "Cierre de sprint" en la [guía de Git](../GIT.md#cierre-de-sprint-bryan).
- Demo interna, retrospectiva y captura del tablero ([S2-18](#s2-18-retrospectiva-y-capturas)).

### Qué revisar en un PR

- [ ] Cumple la [Definición de Hecho](../EQUIPO.md#definición-de-hecho).
- [ ] Con `Ctrl + Shift + F` en VS Code: `fetch(` solo aparece en `src/api/http.js`, y dentro de `src/` la palabra `localhost` solo aparece en `src/config.js`.
- [ ] No cambia el nombre ni los parámetros de funciones que usan otros.
- [ ] `package.json` no trae paquetes nuevos sin acuerdo, y las versiones siguen exactas.
- [ ] Lo probaste tú: trae la rama con `git fetch origin`, cámbiate con `git switch <rama>` y córrela.

## S1-01: repositorio y estructura

**Estado:** el esqueleto está hecho. Falta lo que solo tú puedes hacer:

1. Revisa los cambios con `git status` y súbelos siguiendo "Configuración inicial" en la [guía de Git](../GIT.md#configuración-inicial-bryan-una-sola-vez): primer commit en `main`, rama `develop` y ajustes de GitHub.
2. Avisa al equipo para que hagan el "Primer día".

## S1-03: capa de API y utilidades

**Qué entregas:** las funciones de `src/api/` funcionando contra JSON Server, y las utilidades de formato y fechas que usa todo el equipo.

**Archivos:** `src/api/http.js`, `src/api/users.api.js`, `src/api/accounts.api.js`, `src/api/transactions.api.js`, `src/utils/format.js` y, de `src/utils/dates.js`, `parseLocalDate` y `formatDate` (`calcAge` es de Juan M). `src/config.js` ya está listo.

**Usas:** nada de otros. Eres la base, y te sirve tener la semilla de David para probar.

**Paso a paso**

1. Empieza por `request(path, options)` en `http.js`, la única función que usa `fetch`:
   1. Arma la dirección: `API_URL + path`.
   2. Si hay `body`, envía el encabezado `"Content-Type": "application/json"`.
   3. Si `fetch` falla (servidor apagado), lanza un `Error` con un mensaje para el usuario, por ejemplo: "No pudimos conectar con el servidor. Intenta de nuevo."
   4. Si `response.ok` es `false` (404, 500…), lanza un `Error` que incluya `response.status`.
   5. Devuelve `await response.json()`.
2. `get`, `post` y `patch` solo llaman a `request` con el método correcto. En `post` y `patch`, el cuerpo va con `JSON.stringify(...)`.
3. Implementa cada función de `src/api/*.api.js` con esta tabla:

   | Función | Petición | Devuelve |
   |---|---|---|
   | `getUserById(id)` | `GET /users/{id}` | El usuario |
   | `findUserByEmail(email)` | `GET /users?email=…` | El primero del arreglo, o `null` |
   | `findUserByDocument(documentNumber)` | `GET /users?document=…` | El primero, o `null` |
   | `createUser(data)` | `POST /users` | El usuario con su `id` |
   | `updateUser(id, changes)` | `PATCH /users/{id}` | El usuario actualizado |
   | `getAccountsByUser(userId)` | `GET /accounts?userId=…` | Arreglo de cuentas |
   | `getAccountById(id)` | `GET /accounts/{id}` | La cuenta |
   | `findAccountByNumber(number)` | `GET /accounts?number=…` | La primera, o `null` |
   | `createAccount(data)` | `POST /accounts` | La cuenta con su `id` |
   | `updateAccount(id, changes)` | `PATCH /accounts/{id}` | La cuenta actualizada |
   | `getTransactionsByAccount(accountId, query)` | `GET /transactions?accountId=…&_sort=date&_order=…` | Arreglo de movimientos |
   | `getTransactionsByAccounts(accountIds, query)` | Igual, con un `accountId=` por cada cuenta | Arreglo de movimientos |
   | `createTransaction(data)` | `POST /transactions` | El movimiento con su `id` |

   En las dos consultas de movimientos, `query.order` vale `"desc"` si no llega, y `query.limit` agrega `_limit`.

4. Arma los filtros con `URLSearchParams`: codifica por ti los caracteres especiales, como el `+` o la `@` de un correo.

   ```js
   const params = new URLSearchParams();
   accountIds.forEach((id) => params.append("accountId", id));
   params.set("_sort", "date");
   // ...y la petición: get(`/transactions?${params}`)
   ```

5. `format.js`:
   - `formatCurrency`: `new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP" })`. Con `1500000` da `"$ 1.500.000"`.
   - `maskAccountNumber`: `"•••• "` más los últimos 4 dígitos (`number.slice(-4)`).
   - `formatAccountType` y `formatTransactionType`: un objeto que traduce cada valor. Si el valor no existe, lanza un error.
   - `escapeHtml`: reemplaza `&`, `<`, `>`, `"` y `'` por sus entidades (`&amp;`, `&lt;`…). Empieza por `&`, o dañarás las demás. Juan M y David la usan para poner la descripción que escribió el usuario en los resúmenes de `confirmAction`.
6. `dates.js`:
   - `parseLocalDate("2008-05-14")`: valida el formato con una expresión regular, separa con `split("-")`, convierte a números y arma `new Date(año, mes - 1, día)`. Para rechazar fechas que no existen, comprueba que el resultado tenga el mismo año, mes y día que pediste: `new Date(2026, 1, 30)` se convierte sin avisar en el 2 de marzo.
   - `formatDate`: si llega `"AAAA-MM-DD"`, usa `parseLocalDate`; si llega una fecha ISO con hora, `new Date(value)`. Si la fecha no es válida (`isNaN(date.getTime())`), lanza un error. Formatea con `new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", year: "numeric" })`, que da `"10 de ene de 2026"`.

**Pruébalo** con `npm start`, en la consola de cualquier página:

```js
const users = await import("/src/api/users.api.js");
await users.findUserByEmail("mariana@correo.com"); // el usuario
await users.findUserByEmail("nadie@correo.com");   // null
```

- `getAccountById(999)` lanza un error con el 404.
- Con el servidor apagado (ver [Simular fallas](README.md#simular-fallas)), cualquier función lanza tu mensaje de conexión.
- `formatCurrency(1500000)` → `"$ 1.500.000"`, `maskAccountNumber("4001234567")` → `"•••• 4567"`, `formatDate("2026-01-10T10:10:00Z")` → `"10 de ene de 2026"` y `parseLocalDate("2026-02-30")` lanza un error.

**Ojo con**

- Con `accountIds` vacío, `getTransactionsByAccounts` debe devolver `[]` sin pedir nada: `GET /transactions` sin filtro trae los movimientos de **todos** los usuarios.
- Los filtros de JSON Server comparan el texto exacto: `?email=Mariana@correo.com` no encuentra a `mariana@correo.com`. Juan M y David guardan y buscan los correos en minúscula.
- El espacio que pone `Intl` entre `$` y el número es un espacio especial (no separable). Se ve igual, pero si comparas textos en una prueba, no coincide con uno escrito a mano.
- `Intl` no muestra centavos en COP: `1500000.6` se ve como `$ 1.500.001`. Por eso las operaciones usan pesos enteros (Juan M, S2-05).
- Aquí no va lógica de negocio (edad, saldos, duplicados): eso vive en `src/services/`.

## S2-02: listado y detalle de cuentas

**Qué entregas:** `accounts.html` lista las cuentas del usuario, y `account.html?id=…` muestra una cuenta con sus movimientos.

**Archivos:** `pages/accounts.html`, `src/pages/accounts.js`, `pages/account.html`, `initAccountPage` en `src/pages/account.js` y `createAccountCard` en `src/components/account-card.js`.

**Usas:** `requireAuth` y `renderLayout` (Laura), `createStatusBadge` (David, S2-04), `createTransactionRow` (Laura, S2-10) y tus funciones de API y de formato.

**Paso a paso**

1. Haz primero `createAccountCard(account)`, porque también la usa el dashboard de Laura. Si alguien toma S1-10 en el Sprint 1, adelántala.
   - Crea un `<article>` con `document.createElement`. Dentro van el tipo (`formatAccountType`), el número enmascarado, el saldo (`formatCurrency`), el estado (`createStatusBadge`, cuando David la tenga) y un enlace a `account.html?id=${account.id}`.
   - Pon cada dato con `textContent`.
2. `initAccountsPage`: la plantilla de página interna, luego `getAccountsByUser(user.id)` y una tarjeta por cuenta. Si no tiene cuentas, muestra un mensaje que invite a abrir una (S2-03).
3. `initAccountPage`:
   1. Lee el id de la dirección con `new URLSearchParams(location.search).get("id")` y conviértelo con `Number`.
   2. Si falta o no es un número válido, muestra un error y vuelve a `accounts.html`.
   3. Pide la cuenta con `getAccountById(id)`. Si no existe (404) o `account.userId !== user.id`, muestra el mismo error ("No encontramos esa cuenta") y vuelve a `accounts.html`. Nunca muestres la cuenta de otra persona.
   4. Pinta el tipo, el número, el saldo y el estado, y los movimientos de `getTransactionsByAccount(account.id)` en una tabla con `createTransactionRow`.
   5. Deja el botón de bloquear o desbloquear con un `id` que acuerdes con David: él escribe `toggleAccountStatus` (S2-04) y tú la llamas en el clic.

**Pruébalo**

- `account.html?id=1` con la sesión de Mariana: ves su cuenta y sus movimientos.
- `account.html?id=999`, `account.html?id=abc` y `account.html` sin id: error y vuelta al listado.
- El id de una cuenta de otro usuario de la semilla: el mismo error.
- A 360 px, las tarjetas quedan una debajo de la otra.

**Ojo con:** David también edita `account.js` y `account-card.js` (S2-04). Cada uno toca solo sus funciones, y antes de abrir el PR traes lo último de `develop`.

## S2-03: abrir cuenta

**Qué entregas:** en `accounts.html`, un formulario para abrir una cuenta de Ahorros o Corriente, con número único, saldo 0 y estado `active`. La cuenta nueva aparece en el listado sin recargar.

**Archivos:** `pages/accounts.html` y `src/pages/accounts.js`.

**Usas:** `findAccountByNumber` y `createAccount` (tuyas), `confirmAction` y `showSuccess` (Laura).

**Paso a paso**

1. Formulario con un `<select>` de tipo y su `<label>`: `savings` es Ahorros y `checking`, Corriente.
2. Pide confirmación con `confirmAction`, por ejemplo "¿Abrir una cuenta de ahorros?".
3. Genera el número como texto de 10 dígitos: un prefijo fijo, como `"40"`, más 8 dígitos al azar (`Math.random`, `Math.floor` y `padStart(8, "0")`). Guárdalo como texto, no como número.
4. Comprueba con `findAccountByNumber` que no exista. Si existe, genera otro; si chocan 5 veces seguidas, muestra un error.
5. `createAccount({ userId: user.id, number, type, balance: 0, status: "active", createdAt: new Date().toISOString() })`.
6. Agrega la tarjeta al listado con `createAccountCard` y muestra un mensaje de éxito con el número enmascarado.

**Pruébalo**

- Abre una cuenta: aparece en `/accounts` de JSON Server con saldo 0, estado `active` y un número de 10 dígitos, y en el listado sin recargar.
- Abre varias: ningún número se repite.
- Desactiva el botón mientras se crea: un doble clic no debe abrir dos cuentas.

## S2-15: README final

**Qué entregas:** el README completo según el entregable E2, con la sección "Cambiar de backend".

**Archivos:** `README.md`.

**Paso a paso**

1. Pide con tiempo las secciones de cada uno, porque son la dependencia de esta tarjeta: Modelo de datos y Usuarios de prueba (David, con el menor de edad de Juan M), Guía de marca (Laura) y la nota de transferencias (David).
2. Escribe las tuyas: Banco elegido, Integrantes (nombre, rol y usuario de GitHub), Estructura (un resumen y el enlace a `docs/ESTRUCTURA.md`), Capturas y Cambiar de backend.
3. En Decisiones técnicas, agrega la sesión (dónde se guarda y que solo lleva id, nombre y rol) y que las contraseñas quedan en texto plano porque JSON Server es un backend de prueba.
4. Capturas: escritorio y móvil (360 px) de las pantallas principales. Guárdalas en una carpeta, por ejemplo `docs/capturas/`, y enlázalas.
5. Comprueba "Cambiar de backend" (criterio de la sección 8.2): con `npm run dev` corriendo, levanta JSON Server en otro puerto desde otra terminal.

   ```bash
   npx json-server --watch db/db.local.json --port 3001
   ```

   Cambia el puerto en `API_URL` (`src/config.js`), navega la app y deja la línea como estaba. Si funciona cambiando solo esa línea, la sección está comprobada.
6. Haz el recorrido desde cero: clona el repositorio en otra carpeta, sigue solo el README y confirma que arranca.

## S2-17: video demo

**Qué entregas:** un video de 5 a 8 minutos con los flujos principales y un recorrido rápido por Jira (entregable E8).

**Paso a paso**

1. Escribe el guion con tiempos. Una propuesta:

   | Parte | Quién | Tiempo |
   |---|---|---|
   | AstroBank y el equipo | Bryan | 0:30 |
   | Registro (menor rechazado y registro exitoso) y login | Juan M y David | 1:30 |
   | Dashboard, cuentas, abrir y bloquear una cuenta | Laura, Bryan y David | 1:30 |
   | Depósito, retiro y transferencias, con un error | Juan M y David | 2:00 |
   | Historial con filtros y paginación, y perfil | Laura y Juan M | 1:00 |
   | Jira: épicas, tablero y sprints | Bryan | 1:00 |

2. Cada uno graba su flujo, por ejemplo con la Xbox Game Bar de Windows (`Win + Alt + R`) u OBS Studio. Antes de grabar: `npm run reset`, el mismo tamaño de ventana y el navegador sin otras pestañas.
3. Une las partes y confirma que dura entre 5 y 8 minutos.

## S2-18: retrospectiva y capturas

- Al cierre de cada sprint, captura el tablero de Jira (entregable E7).
- Escribe la retrospectiva (entregable E9): qué salió bien, qué salió mal y qué mejoraríamos. Un documento corto con una sección por sprint, por ejemplo `docs/RETROSPECTIVA.md`.
