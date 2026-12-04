// S2-13, S2-14 · Responsable: Juan M · Página: perfil (pages/profile.html)
// TODO: implementar según la guía (sección 4 · M6 y criterios de la sección 8.1 · Historial y perfil)

/**
 * Arranca pages/profile.html. Cuando esté implementada, se llama al final de este archivo.
 *
 * Qué hace:
 * - Protege la página con requireAuth() y pinta la estructura con renderLayout().
 * - Muestra los datos personales y permite editarlos, excepto el documento (updateUser de users.api.js).
 * - Cambia la contraseña solo si la contraseña actual es correcta.
 * - Después de guardar, actualiza la sesión para que el nombre nuevo se vea en toda la app.
 *
 * Errores que maneja con try/catch y alerts.js (no los lanza hacia afuera):
 * - Datos inválidos (validators.js) o correo ya usado por otro usuario.
 * - Contraseña actual incorrecta.
 * - Backend sin conexión.
 *
 * @returns {Promise<void>}
 */
export async function initProfilePage() {
  throw new Error("TODO S2-13, S2-14");
}
