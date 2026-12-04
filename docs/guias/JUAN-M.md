# Guía de Juan M

Registro, validación de edad, depósito, retiro y perfil. Antes de empezar, lee [Empieza aquí](README.md).

## Tus tarjetas

| Orden | Tarjeta | Qué es | Cuándo | Depende de |
|---|---|---|---|---|
| 1 | [S1-06](#s1-06-registro) | Registro | Viernes 4 (formulario) a lunes 7 | S1-03 (Bryan) |
| 2 | [S1-07](#s1-07-mayoría-de-edad) | Mayoría de edad | Lunes 7 | S1-06 |
| 3 | [S2-05](#s2-05-base-de-operaciones) | Base de operaciones | Miércoles 9, lo primero | S2-04 (David) |
| 4 | [S2-06](#s2-06-depósito) | Depósito | Bloque A, listo el viernes 11 | S2-05 |
| 5 | [S2-07](#s2-07-retiro) | Retiro | Bloque A, listo el viernes 11 | S2-05 |
| 6 | [S2-13](#s2-13-ver-y-editar-el-perfil) | Ver y editar el perfil | Bloque B (14 al 16) | — |
| 7 | [S2-14](#s2-14-cambio-de-contraseña) | Cambio de contraseña | Bloque B | S2-13 |

**Te esperan:** David necesita tu S2-05 para las transferencias. Por eso es lo primero del miércoles 9.

**Además:** preparas los casos de prueba de edad y de montos inválidos (están en S1-07 y S2-05).

## S1-06: registro

**Qué entregas:** un formulario de registro con validaciones. Si todo está bien, crea el usuario en `users` y lleva al login con un mensaje de éxito. No deja repetir correo ni documento.

**Archivos:** `pages/register.html`, `src/pages/register.js`, las validaciones de `src/utils/validators.js` y `register` en `src/services/auth.service.js`.

**Usas:** `findUserByEmail`, `findUserByDocument` y `createUser` (Bryan, S1-03), y las alertas y `renderLayout` (Laura, S1-05).

**Paso a paso**

1. El HTML: dentro de `<main>`, debajo del `<h1>`, un `<form novalidate>` con 6 campos. Cada `<input>` lleva `id`, `name` y su `<label for>`:

   | Campo | `name` | `type` | Además |
   |---|---|---|---|
   | Nombre completo | `name` | `text` | `autocomplete="name"` |
   | Documento | `document` | `text` | `inputmode="numeric"` |
   | Fecha de nacimiento | `birthDate` | `date` | |
   | Correo | `email` | `email` | `autocomplete="email"` |
   | Teléfono | `phone` | `tel` | `autocomplete="tel"` |
   | Contraseña | `password` | `password` | `autocomplete="new-password"` |

   Debajo de cada campo, un `<p>` vacío para su error; al final, un `<button type="submit">` y un enlace a `login.html`. `novalidate` apaga los avisos del navegador, para que se vean tus mensajes.

2. Las validaciones en `validators.js`. Devuelven `true` o `false` y nunca lanzan errores:
   - `isValidEmail`: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`.
   - `isValidDocument`: solo dígitos, de 6 a 10 (`/^\d{6,10}$/`).
   - `isValidPhone`: celular colombiano, 10 dígitos que empiezan por 3 (`/^3\d{9}$/`).
   - `isValidPassword`: 8 o más caracteres, con minúscula, mayúscula, número y símbolo. Es más fácil con varias pruebas pequeñas (`/[a-z]/`, `/[A-Z]/`, `/\d/` y `/[^A-Za-z0-9]/`) más `length >= 8`.
   - `validateRegisterData(data)`: devuelve un mensaje por cada campo con error, por ejemplo `{ email: "Escribe un correo válido" }`, o `{}` si todo está bien. Incluye el nombre (que no esté vacío) y la fecha de nacimiento (S1-07).

   Estas reglas son decisiones del equipo: anótalas en el README.

3. `register(data)` en `auth.service.js`, en este orden:
   1. Limpia los datos: `trim()` en todos y el correo en minúscula.
   2. Valida con `validateRegisterData`. Si hay errores, lanza un error con el código `INVALID_DATA`.
   3. Revisa la mayoría de edad (S1-07). Si es menor, lanza `UNDERAGE` **antes de hacer cualquier petición**: así no se crea nada.
   4. Busca con `findUserByEmail` y `findUserByDocument`. Si alguno existe, lanza `EMAIL_TAKEN` o `DOCUMENT_TAKEN`.
   5. Crea el usuario con `createUser`: los 6 campos, más `role: "client"` y `createdAt: new Date().toISOString()`. Devuélvelo.

   Un error con código se arma así:

   ```js
   const error = new Error("Ese correo ya está registrado");
   error.code = "EMAIL_TAKEN";
   throw error;
   ```

4. `register.js`:
   1. Llama a `renderLayout({ activePage: "register" })`. Es una página pública: no lleva `requireAuth`.
   2. Escucha el `submit` del formulario y llama a `event.preventDefault()`.
   3. Lee los datos con `Object.fromEntries(new FormData(form))`. Por eso los `name` de la tabla.
   4. Muestra debajo de cada campo los errores de `validateRegisterData`, y borra los anteriores. Si hay errores, no sigas.
   5. Desactiva el botón mientras esperas: un doble clic no debe crear dos usuarios.
   6. `await register(data)`. Si sale bien, `await showSuccess(...)` y luego `location.href = "login.html"`.
   7. En el `catch`, elige el mensaje según `error.code`: `UNDERAGE` con `showWarning` (S1-07), `EMAIL_TAKEN` o `DOCUMENT_TAKEN` con `showError`, y cualquier otro con `showError` y `error.message`.
   8. En el `finally`, vuelve a activar el botón.

**Pruébalo**

- Un registro válido aparece en `/users` de JSON Server con `role: "client"` y `createdAt`, y te lleva al login.
- El mismo correo (también escrito con mayúsculas) o el mismo documento: error, y no se crea nada.
- Campos vacíos o inválidos: un mensaje debajo de cada uno.
- Con el servidor apagado: mensaje de error, y el botón vuelve a funcionar.
- Al terminar, `npm run reset` borra tus usuarios de prueba.

**Ojo con**

- La contraseña queda en texto plano en `db/db.local.json`. Es una limitación de JSON Server (un backend de prueba) y la anotamos en el README. Nunca la guardes en la sesión.
- Pinta los errores con el color de la marca (`text-error`) y conecta cada mensaje con su campo con `aria-describedby`.

## S1-07: mayoría de edad

**Qué entregas:** la edad se calcula con día y mes. Un menor de 18 no se registra (no se crea nada en `users`) y ve un mensaje que le indica acercarse a la oficina más cercana. La fecha es obligatoria y no puede ser futura.

**Archivos:** `calcAge` en `src/utils/dates.js` (las otras dos funciones de ese archivo son de Bryan), `isValidBirthDate` e `isAdult` en `src/utils/validators.js`, y el caso `UNDERAGE` de S1-06.

**Usas:** `parseLocalDate` (Bryan, S1-03).

**Paso a paso**

1. `calcAge(birthDate, today = new Date())`:
   1. Convierte la fecha con `parseLocalDate(birthDate)`. **No uses `new Date("2008-05-14")`**: lee la fecha en UTC y en Colombia da el día anterior.
   2. Si la fecha es posterior a `today`, lanza un error.
   3. Resta los años: `today.getFullYear() - nacimiento.getFullYear()`.
   4. Si este año todavía no llega el cumpleaños (el mes de hoy es menor, o es el mismo mes y el día de hoy es menor), resta 1.
2. `isValidBirthDate(birthDate)`: `false` si está vacía, si no tiene el formato `AAAA-MM-DD`, si no existe (usa `parseLocalDate` dentro de un `try/catch`) o si es futura.
3. `isAdult(birthDate, today = new Date())`: `calcAge(birthDate, today) >= 18`.
4. El mensaje va con `showWarning`, por ejemplo: "Para abrir tu cuenta en línea debes ser mayor de edad. Acércate a la oficina más cercana y te asesoramos."
5. En el README (sección Usuarios de prueba), explica cómo probarlo. Las fechas cambian cada día, así que descríbelas respecto a hoy: "nació hoy hace 18 años" y "cumple 18 mañana".

**Pruébalo** con fechas fijas en la consola. El segundo parámetro es "hoy", y en `new Date` los meses empiezan en 0 (11 es diciembre):

```js
const { calcAge } = await import("/src/utils/dates.js");
calcAge("2008-12-04", new Date(2026, 11, 4)); // 18: cumple hoy, ya es mayor
calcAge("2008-12-05", new Date(2026, 11, 4)); // 17: cumple mañana, todavía es menor
calcAge("2008-02-29", new Date(2026, 1, 28)); // 17
calcAge("2008-02-29", new Date(2026, 2, 1));  // 18
```

En el formulario: quien cumple 18 mañana no se registra ni aparece en `/users`; quien los cumple hoy sí se registra. Una fecha vacía o futura muestra el error del campo.

**Ojo con:** para poner la fecha de hoy en el `max` del `<input type="date">`, no uses `new Date().toISOString().slice(0, 10)`. Da la fecha en UTC, y después de las 7 p. m. en Colombia ya es mañana. Arma el texto con `getFullYear()`, `getMonth() + 1` y `getDate()`, y `padStart(2, "0")`.

## S2-05: base de operaciones

**Qué entregas:** la base que usan todas las operaciones. La página lee el tipo de la dirección, valida el monto, muestra un resumen para confirmar y un comprobante al final.

**Archivos:** `parseAmount` en `src/services/operations.service.js`, `pages/operations.html` y `src/pages/operations.js`.

**Usas:** `getAccountsByUser`, `formatCurrency`, `maskAccountNumber` y `escapeHtml` (Bryan), y `confirmAction`, `showSuccess` y `showError` (Laura).

**Paso a paso**

1. `parseAmount(value)`. Recomendación para el equipo: **pesos enteros, sin centavos**, porque `formatCurrency` no los muestra. En este orden:
   1. Pásalo a texto sin espacios a los lados: `String(value).trim()`.
   2. Si quedó vacío: "Escribe un monto".
   3. Si no son solo dígitos (`/^\d+$/`): "Escribe solo números, sin puntos, comas ni signos". Esto rechaza negativos, decimales, letras y trucos como `1e3`.
   4. Conviértelo con `Number`. Si es 0: "El monto debe ser mayor a 0".
   5. Devuélvelo.
2. `operations.js`:
   1. La plantilla de página interna.
   2. Lee el tipo con `new URLSearchParams(location.search).get("type")`. Si no es `deposit`, `withdrawal` ni `transfer`, muestra un error y vuelve a `dashboard.html`.
   3. Cambia el `<h1>` según el tipo: "Depositar", "Retirar" o "Transferir".
   4. El formulario: la cuenta (un `<select>` con las cuentas del usuario, número enmascarado y saldo, y las bloqueadas marcadas "Bloqueada"), el monto (`type="text"` con `inputmode="numeric"`) y una descripción opcional (`maxlength="60"`).
   5. Dos funciones para reusar: una que arme el resumen para `confirmAction` (cuenta, tipo, monto y descripción, esta última con `escapeHtml`) y otra que muestre el comprobante con `showSuccess` a partir del resultado de la operación (fecha, tipo, monto, cuenta y saldo nuevo). David las usa en las transferencias.
   6. Una función por formulario y un `switch` sobre el tipo. Deja el `case "transfer"` para David: así no editan las mismas líneas.

**Pruébalo:** en la consola, `const { parseAmount } = await import("/src/services/operations.service.js");` y estos casos:

| Escribes | Resultado |
|---|---|
| (nada) o solo espacios | "Escribe un monto" |
| `0` o `000` | "El monto debe ser mayor a 0" |
| `-5000` | Rechazado |
| `abc` o `12abc` | Rechazado |
| `1.000` o `1,5` | Rechazado: sin puntos ni comas |
| `1e3` o `0x10` | Rechazado (`Number` los convierte en 1000 y 16) |
| `" 50000 "` (con espacios) | `50000` |

**Ojo con:** `Number("")` da `0`, `Number("1.000")` da `1` y `parseFloat("12abc")` da `12`. Por eso primero revisas el texto y después lo conviertes.

## S2-06: depósito

**Qué entregas:** depositar en una cuenta propia, con resumen y confirmación, el saldo actualizado en JSON Server y en pantalla sin recargar, el movimiento registrado y el comprobante.

**Archivos:** `deposit` en `src/services/operations.service.js` y el formulario de depósito en `src/pages/operations.js`.

**Usas:** `getAccountById`, `updateAccount` y `createTransaction` (Bryan).

**Paso a paso: el servicio**

1. Trae la cuenta con `getAccountById(accountId)`, no la que tienes en pantalla: pudo cambiar desde otra pestaña.
2. Si su `status` es `"blocked"`, lanza un error: "Esta cuenta está bloqueada. Desbloquéala para operar."
3. Calcula el saldo nuevo: saldo + monto.
4. `updateAccount(id, { balance: saldoNuevo })`.
5. `createTransaction` con `accountId`, `type: "deposit"`, `amount`, `description` ("Depósito" si viene vacía), `targetAccount: null`, `transferId: null`, `balanceAfter: saldoNuevo` y `date: new Date().toISOString()`.
6. Si el paso 5 falla, devuelve el saldo a su valor anterior con otro `updateAccount` y lanza un error claro. Así no queda un saldo cambiado sin su movimiento.
7. Devuelve `{ accounts: [cuentaActualizada], transactions: [movimiento] }`.

**Paso a paso: la página.** Valida el monto con `parseAmount`, muestra el resumen con `confirmAction` y, si confirma, desactiva el botón y llama a `deposit`. Luego actualiza el saldo en el `<select>` y en pantalla, muestra el comprobante y limpia el formulario.

**Pruébalo**

- Deposita 50000: `/accounts` muestra el saldo nuevo, `/transactions` tiene el movimiento con el `balanceAfter` correcto, y la pantalla cambia sin recargar.
- Cancela en el resumen: nada cambia.
- En una cuenta bloqueada: error, y nada cambia.
- Falla a mitad de camino: haz un depósito, bloquea la petición `POST /transactions` como explica [Simular fallas](README.md#simular-fallas) y deposita de nuevo. El saldo debe volver a su valor y debes ver un error.

## S2-07: retiro

**Qué entregas:** lo mismo que el depósito, pero restando, y sin dejar retirar más del saldo disponible.

**Archivos:** `withdraw` en `src/services/operations.service.js` y el formulario de retiro en `src/pages/operations.js`.

**Paso a paso:** igual que el depósito, con dos diferencias:

1. Si el monto es mayor al saldo, lanza "Saldo insuficiente. Tienes … disponibles." (con el saldo en `formatCurrency`). Retirar el saldo exacto sí se permite: la cuenta queda en 0.
2. Resta en vez de sumar, y el movimiento es de tipo `"withdrawal"`.

Si el depósito y el retiro te quedan casi iguales, saca lo común a una función interna (sin `export`) que usen los dos.

**Pruébalo:** un monto mayor al saldo (error), el saldo exacto (queda en `$ 0`), una cuenta bloqueada (error) y la misma falla a mitad de camino del depósito.

## S2-13: ver y editar el perfil

**Qué entregas:** el usuario ve sus datos y edita los personales, excepto el documento.

**Archivos:** `pages/profile.html` y `src/pages/profile.js`.

**Usas:** `getUserById`, `findUserByEmail` y `updateUser` (Bryan), `saveSession` (David), `renderLayout` (Laura) y tus validaciones.

**Paso a paso**

1. La plantilla de página interna. La sesión solo tiene id, nombre y rol: trae el resto con `getUserById(user.id)`.
2. Un formulario con nombre, correo y teléfono editables. El documento se muestra como texto o con `readonly`, y nunca va en el `PATCH`. La fecha de nacimiento la deciden en equipo: si se puede editar, valídala con `isValidBirthDate` e `isAdult`.
3. Al guardar, valida. Si el correo cambió, búscalo con `findUserByEmail`: si lo tiene **otro** usuario (con otro `id`), muestra el error.
4. `updateUser(user.id, { name, email, phone })`, con el correo en minúscula.
5. Actualiza la sesión con `saveSession(usuarioActualizado)` y vuelve a llamar a `renderLayout`, para que el nombre nuevo se vea en la navegación.
6. Muestra un mensaje de éxito.

**Pruébalo**

- Cambia el nombre: se ve en `/users`, en la navegación y en el saludo del dashboard.
- Pon el correo de otro usuario: error. Deja tu mismo correo: se guarda sin problema.
- En *Network*, el `PATCH` no lleva el documento.

## S2-14: cambio de contraseña

**Qué entregas:** la contraseña cambia solo si la actual es correcta.

**Archivos:** `pages/profile.html` y `src/pages/profile.js`.

**Paso a paso**

1. Un segundo formulario en el perfil: contraseña actual (`autocomplete="current-password"`), nueva y confirmación (las dos con `autocomplete="new-password"`).
2. Trae el usuario con `getUserById` y compara la contraseña actual. Si no coincide: "La contraseña actual no es correcta".
3. Valida la nueva con `isValidPassword` y revisa que coincida con la confirmación.
4. `updateUser(user.id, { password: nueva })`, mensaje de éxito y limpia el formulario.

**Pruébalo**

- Actual incorrecta, nueva débil o confirmación distinta: error, y nada cambia.
- Cambio correcto: cierra sesión y entra con la nueva; la vieja ya no sirve.
