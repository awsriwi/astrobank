# Guía de David

Datos, sesión y transferencias. Eres el dueño de `db/db.json`: solo tú modificas la semilla, y los demás te piden los cambios. Antes de empezar, lee [Empieza aquí](README.md).

## Tus tarjetas

| Orden | Tarjeta | Qué es | Cuándo | Depende de |
|---|---|---|---|---|
| 1 | [S1-02](#s1-02-semilla-y-contrato-de-datos) | Semilla y contrato de datos | Viernes 4 | — |
| 2 | [S1-08](#s1-08-login-y-sesión) | Login y sesión | Sábado 5 a lunes 7 | S1-03 (Bryan) |
| 3 | [S2-04](#s2-04-bloquear-y-desbloquear-cuentas) | Bloquear y desbloquear cuentas | Miércoles 9 | — |
| 4 | [S2-08](#s2-08-transferencia-entre-cuentas-propias) | Transferencia entre cuentas propias | Jueves 10, lista el viernes 11 | S2-05 (Juan M) |
| 5 | [S2-09](#s2-09-transferencia-a-terceros) | Transferencia a terceros | Bloque B, lista el lunes 14 | S2-08 |

**Te esperan:** Bryan necesita tu semilla para probar S1-03; Laura, tu sesión (S1-08) para S1-09; y Juan M, tu S2-04 para las operaciones.

**Además:** escribes la sección del README que explica cómo resolvimos las transferencias sin transacciones atómicas (S2-09).

## S1-02: semilla y contrato de datos

**Qué entregas:** `db/db.json` con datos coherentes (mínimo 3 usuarios, 5 cuentas y 15 movimientos, entregable E3) y las secciones "Modelo de datos" y "Usuarios de prueba" del README.

**Archivos:** `db/db.json` y `README.md`.

**El contrato de datos:** los campos y sus tipos están en los JSDoc (`@typedef`) de `src/api/users.api.js`, `src/api/accounts.api.js` y `src/api/transactions.api.js`. La semilla actual trae un ejemplo de cada colección: cópialo y respeta los nombres y los tipos. Por ejemplo, el `number` de una cuenta es texto y el `balance` es un número.

**Paso a paso**

1. Planea en una hoja de cálculo: los usuarios, sus cuentas y los movimientos de cada cuenta en orden de fecha, con una columna de saldo acumulado.
2. Conserva a Mariana (id 1, `mariana@correo.com`, `Demo1234*`): las guías la usan para probar.
3. Escribe el JSON siguiendo las reglas de abajo.
4. Corre `npm run reset`: si el JSON tiene un error, el script te lo dice. Luego revisa `/users`, `/accounts` y `/transactions` en el navegador.
5. Escribe en el README:
   - **Modelo de datos:** una tabla por colección (campo, tipo y descripción) y las relaciones: un usuario tiene cuentas (`userId`), una cuenta tiene movimientos (`accountId`) y las dos partes de una transferencia comparten `transferId`.
   - **Usuarios de prueba:** correo, contraseña y para qué sirve cada uno, por ejemplo "tiene una cuenta bloqueada".
6. Cuando se fusione, avisa al equipo para que corra `npm run reset`.

**Reglas de coherencia**

- [ ] Los `id` de cada colección son números consecutivos: 1, 2, 3…
- [ ] Cada `userId` existe en `users` y cada `accountId` existe en `accounts`.
- [ ] Los números de cuenta tienen 10 dígitos, van como texto y no se repiten. Los correos (en minúscula) y los documentos tampoco se repiten.
- [ ] Las contraseñas cumplen la regla de Juan M: 8 o más caracteres, con mayúscula, minúscula, número y símbolo, como `Demo1234*`.
- [ ] Todos los usuarios son mayores de edad y tienen `role: "client"`.
- [ ] En cada cuenta, con los movimientos ordenados por fecha, `balanceAfter` es el saldo anterior más el monto (`deposit` y `transfer_in`) o menos el monto (`withdrawal` y `transfer_out`). El `balance` de la cuenta es el `balanceAfter` de su último movimiento.
- [ ] Cada transferencia son dos movimientos con el mismo `transferId` (por ejemplo `"trf-0001"`), el mismo monto y la misma fecha: un `transfer_out` en el origen, con `targetAccount` igual al número del destino, y un `transfer_in` en el destino, con `targetAccount` igual al número del origen. En depósitos y retiros, `targetAccount` y `transferId` van en `null`.
- [ ] Las fechas van en formato ISO con `Z` (`"2026-01-10T10:10:00Z"`), son posteriores al `createdAt` de su cuenta, no son futuras y están repartidas en varios meses, para probar los filtros.
- [ ] Hay al menos una cuenta `savings`, una `checking` y una `blocked`.
- [ ] Un usuario tiene más de 10 movimientos, para probar la paginación.
- [ ] Hay al menos una transferencia entre usuarios distintos.
- [ ] Opcional: un usuario sin cuentas, para probar las pantallas vacías.

**Ojo con**

- JSON no admite comas al final ni comentarios, y usa comillas dobles. VS Code marca los errores en rojo.
- Todo es ficticio: nada de nombres, correos ni documentos de personas reales.

## S1-08: login y sesión

**Qué entregas:** el login valida contra JSON Server. Con datos incorrectos muestra un error con SweetAlert2 y no deja entrar. La sesión guarda solo el id, el nombre y el rol.

**Archivos:** `login` en `src/services/auth.service.js`; `saveSession`, `getSession` y `clearSession` en `src/utils/session.js`; `pages/login.html` y `src/pages/login.js`.

**Usas:** `findUserByEmail` (Bryan, S1-03), `showError` y `renderLayout` (Laura, S1-05) e `isValidEmail` (Juan M, S1-06; si aún no está, basta con revisar que el correo no esté vacío).

**Paso a paso**

1. `login(email, password)`:
   1. Quita los espacios del correo con `trim()` y pásalo a minúscula.
   2. Búscalo con `findUserByEmail(email)`.
   3. Si no existe o la contraseña no coincide, lanza **el mismo** error en los dos casos: "Correo o contraseña incorrectos", con el código `INVALID_CREDENTIALS`. Así nadie puede averiguar qué correos están registrados.
   4. Devuelve el usuario.
2. `session.js`. Recomendado: `localStorage`, con una sola clave guardada en una constante, por ejemplo `const SESSION_KEY = "astrobank.session"`. Cuéntale la clave a Laura.
   - `saveSession(user)`: guarda `JSON.stringify({ id: user.id, name: user.name, role: user.role })`. Nunca la contraseña.
   - `getSession()`: lee la clave; si no hay nada, devuelve `null`. El `JSON.parse` va dentro de un `try/catch`: si el dato está dañado, devuelve `null`, porque esta función nunca lanza errores.
   - `clearSession()`: `localStorage.removeItem(SESSION_KEY)`.
3. `login.html`: un `<form novalidate>` con el correo (`type="email"`, `autocomplete="email"`) y la contraseña (`autocomplete="current-password"`), cada uno con su `<label>`, un `<button type="submit">` y un enlace a `register.html`.
4. `login.js`:
   1. `renderLayout({ activePage: "login" })`. Es una página pública: no lleva `requireAuth`.
   2. En el `submit`: `event.preventDefault()` y revisa que los dos campos tengan algo.
   3. Desactiva el botón mientras esperas.
   4. `login()`, luego `saveSession(user)` y `location.replace("dashboard.html")`.
   5. En el `catch`: si `error.code` es `INVALID_CREDENTIALS`, "Correo o contraseña incorrectos"; si no, un mensaje de conexión.
   6. En el `finally`, vuelve a activar el botón.

**Pruébalo**

- `mariana@correo.com` con `Demo1234*`: llegas al dashboard, y en *Application* → *Local Storage* ves la sesión **sin** contraseña.
- `MARIANA@correo.com` también entra.
- Una contraseña mala y un correo que no existe muestran el mismo mensaje.
- Con el servidor apagado: mensaje de conexión.
- Escribe cualquier texto en la clave desde *Application*: `getSession()` devuelve `null` y nada se rompe.

**Anótalo en el README:** dónde se guarda la sesión y qué lleva. Si el equipo prefiere `sessionStorage` (la sesión se cierra con la pestaña), el cambio es solo en `session.js`.

## S2-04: bloquear y desbloquear cuentas

**Qué entregas:** bloquear o desbloquear una cuenta con confirmación, y la etiqueta de estado en las tarjetas y en el detalle. Una cuenta bloqueada no puede operar, y el sistema lo informa.

**Archivos:** `createStatusBadge` en `src/components/account-card.js` y `toggleAccountStatus` en `src/pages/account.js`. Bryan también trabaja en esos dos archivos (S2-02): cada uno edita solo sus funciones.

**Usas:** `updateAccount` y `maskAccountNumber` (Bryan) y `confirmAction` (Laura).

**Paso a paso**

1. `createStatusBadge(status)`: un `<span>` con "Activa" (`bg-success-soft text-success`) o "Bloqueada" (`bg-error-soft text-error`). Cualquier otro valor lanza un error. Escribe las clases completas.
2. `toggleAccountStatus(account)`:
   1. El estado nuevo es el contrario del actual.
   2. Pregunta con `confirmAction` y explica la consecuencia, por ejemplo: "La cuenta •••• 4567 no podrá hacer depósitos, retiros ni transferencias mientras esté bloqueada."
   3. Si cancela, devuelve `null`.
   4. `updateAccount(account.id, { status: nuevoEstado })` y devuelve la cuenta actualizada. Si falla, deja que el error suba: `initAccountPage` (Bryan) lo muestra.
3. Acuerda con Bryan el `id` del botón en `account.html`, y que la página repinte la etiqueta y el texto del botón sin recargar.
4. El estado se revisa también en los servicios de operaciones: Juan M lo hace en el depósito y el retiro, y tú en las transferencias, para el origen y el destino.

**Pruébalo**

- Bloquea: aparece la confirmación, la etiqueta cambia a "Bloqueada" sin recargar y `/accounts` muestra `"blocked"`.
- Cancela: nada cambia.
- Con la cuenta bloqueada, intenta depositar (cuando exista S2-06): error.
- Desbloquéala e inténtalo otra vez: funciona.

## S2-08: transferencia entre cuentas propias

**Qué entregas:** mover dinero entre dos cuentas del mismo usuario. Valida, pide confirmación, actualiza los dos saldos, crea los dos movimientos con el mismo `transferId` y muestra el comprobante.

**Archivos:** `transferBetweenOwnAccounts` en `src/services/operations.service.js`, el formulario de transferencia en `src/pages/operations.js` (`?type=transfer`) y dos funciones nuevas en `src/api/` (ver "Si algo falla a mitad de camino").

**Usas:** `parseAmount`, el resumen y el comprobante de Juan M (S2-05), y `getAccountById`, `updateAccount` y `createTransaction` (Bryan).

**Paso a paso: el servicio**

1. Si el origen y el destino son la misma cuenta, lanza un error.
2. Trae las dos cuentas con `getAccountById`, no las de la pantalla.
3. Si alguna está bloqueada, lanza un error que diga cuál.
4. Si el monto es mayor al saldo del origen: "Saldo insuficiente".
5. Prepara `transferId = crypto.randomUUID()` y una sola fecha (`new Date().toISOString()`) para los dos movimientos.
6. Haz las 4 peticiones en este orden:
   1. `updateAccount` del origen: resta el monto.
   2. `updateAccount` del destino: suma el monto.
   3. `createTransaction` del `transfer_out`, en el origen, con `targetAccount` igual al número del destino.
   4. `createTransaction` del `transfer_in`, en el destino, con `targetAccount` igual al número del origen.
7. Devuelve `{ accounts: [origen, destino], transactions: [salida, entrada] }`.

**Si algo falla a mitad de camino.** JSON Server guarda cada petición por separado. Lleva una lista con la forma de deshacer cada paso que salió bien y, si uno falla, recórrela al revés:

```js
const undo = [];
try {
  const origen = await updateAccount(from.id, { balance: from.balance - amount });
  undo.push(() => updateAccount(from.id, { balance: from.balance }));
  // ...cada paso siguiente agrega su propia forma de deshacerse
} catch (error) {
  for (const step of undo.reverse()) await step();
  throw new Error("La transferencia no se completó y tu dinero no se movió.");
}
```

- Si deshacer también falla (por ejemplo, porque se apagó el servidor), lanza un error distinto que diga que la operación quedó incompleta y hay que revisar los saldos.
- Para deshacer un movimiento ya creado hay que borrarlo, y la capa de API no trae `DELETE`. Agrega `remove(path)` en `http.js` (no puede llamarse `delete`, que es una palabra reservada) y `deleteTransaction(id)` en `transactions.api.js`. Como tocas `src/api/`, Bryan revisa ese PR.
- Al borrar, JSON Server 0.17.4 también borra los registros "huérfanos": los que tienen un `userId` o un `accountId` que ya no existe. Con la semilla coherente no pasa nada.

**Paso a paso: la página.** Escribe el `case "transfer"` del `switch` de Juan M. Primero pregunta "¿A dónde?": "Mis cuentas" (un `<select>` de destino sin la cuenta de origen) u "Otra persona" (el número de cuenta, en S2-09). Luego valida el monto con `parseAmount`, muestra el resumen, pide confirmación, llama al servicio, actualiza los dos saldos en pantalla y muestra el comprobante.

**Pruébalo**

- Transfiere 100000 entre dos cuentas: los dos saldos cambian en `/accounts` y en pantalla, y en `/transactions` hay un `transfer_out` y un `transfer_in` con el mismo `transferId`.
- La misma cuenta como origen y destino: error.
- Un monto mayor al saldo: error. El saldo exacto sí se permite.
- Origen o destino bloqueado: error.
- Falla a mitad de camino: haz una transferencia, bloquea la petición `POST /transactions` como explica [Simular fallas](README.md#simular-fallas) y transfiere de nuevo. Los dos saldos deben volver a como estaban, sin movimientos sueltos.

## S2-09: transferencia a terceros

**Qué entregas:** transferir a la cuenta de otra persona buscándola por su número, con errores claros y reversión si falla un paso, y la sección del README que explica cómo lo resolvieron.

**Archivos:** `transferToThirdParty` en `src/services/operations.service.js`, la opción "Otra persona" del formulario y la nota en "Decisiones técnicas" del README, que hoy dice `TODO S2-09 · David`.

**Usas:** `findAccountByNumber` (Bryan) y todo lo de S2-08.

**Paso a paso**

1. Valida el número que escribió el usuario: 10 dígitos. Si no: "Escribe un número de cuenta de 10 dígitos".
2. Búscalo con `findAccountByNumber(targetNumber)`. Si devuelve `null`: "No existe una cuenta con ese número" (la guía del curso pide un error claro).
3. Si el destino es la misma cuenta de origen: error.
4. Desde aquí es igual a S2-08. Saca los pasos comunes a una función interna (sin `export`), por ejemplo `executeTransfer(from, to, amount, description)`, y úsala en las dos transferencias: así la reversión se escribe una sola vez.
5. En el README, explica en pocas líneas el orden de las peticiones, qué se valida antes de empezar, cómo se deshace cada paso, qué ve el usuario si algo falla y cómo lo probaron.

**Pruébalo**

- Un número que no existe: error claro, y nada cambia.
- El número de la misma cuenta de origen: error.
- La cuenta bloqueada de la semilla como destino: error.
- Una transferencia correcta: entra con el otro usuario y busca el `transfer_in` en su historial.
- La misma falla a mitad de camino de S2-08.
