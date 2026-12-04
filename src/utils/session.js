// S1-08 · Responsable: David · Utilidades: sesión (guardar, leer y borrar)
// S1-09 · Responsable: Laura · Utilidades: sesión (requireAuth y logout)
// TODO: implementar según la guía (sección 4 · M1 y criterios de la sección 8.1 · Autenticación)

/**
 * Lo que se guarda en la sesión: solo el id, el nombre y el rol. Nunca la contraseña.
 * @typedef {Pick<import("../api/users.api.js").User, "id" | "name" | "role">} SessionUser
 */

/**
 * Guarda la sesión en localStorage o sessionStorage (el equipo elige uno y lo documenta),
 * bajo una sola clave, por ejemplo "astrobank.session".
 *
 * @param {import("../api/users.api.js").User} user Usuario autenticado; de él se guardan solo id, name y role.
 * @returns {void}
 * @throws {Error} Si el navegador no deja escribir en el almacenamiento.
 */
export function saveSession(user) {
  throw new Error("TODO S1-08");
}

/**
 * Lee la sesión guardada. No lanza errores: si el dato está dañado, lo trata como sesión vacía.
 *
 * @returns {SessionUser | null} El usuario en sesión, o null si no hay sesión.
 */
export function getSession() {
  throw new Error("TODO S1-08");
}

/**
 * Borra la sesión guardada. No lanza errores.
 *
 * @returns {void}
 */
export function clearSession() {
  throw new Error("TODO S1-08");
}

/**
 * Protege una página interna: si no hay sesión, redirige a pages/login.html.
 * Se llama al principio de cada página interna, antes de pedir datos. No lanza errores.
 *
 * @returns {SessionUser | null} El usuario en sesión, o null si no había (ya redirigió y la página debe terminar).
 */
export function requireAuth() {
  throw new Error("TODO S1-09");
}

/**
 * Cierra la sesión con confirmación: pregunta con SweetAlert2 (confirmAction de alerts.js),
 * borra la sesión y redirige al login.
 *
 * @returns {Promise<boolean>} true si cerró la sesión; false si el usuario canceló.
 */
export async function logout() {
  throw new Error("TODO S1-09");
}
