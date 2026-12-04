// S1-08 · Responsable: David · Página: inicio de sesión (pages/login.html)
// TODO: implementar según la guía (sección 4 · M1 y criterios de la sección 8.1 · Autenticación)

/**
 * Arranca pages/login.html. Cuando esté implementada, se llama al final de este archivo.
 *
 * Qué hace:
 * - Valida el formulario (correo y contraseña) antes de enviarlo.
 * - Autentica con login() de auth.service.js y guarda la sesión con saveSession() de session.js.
 * - Si todo sale bien, lleva a pages/dashboard.html.
 *
 * Errores que maneja con try/catch y alerts.js (no los lanza hacia afuera):
 * - Credenciales incorrectas: muestra el error con SweetAlert2 y no da acceso.
 * - Backend sin conexión: muestra el error y deja intentar de nuevo.
 *
 * @returns {Promise<void>}
 */
export async function initLoginPage() {
  throw new Error("TODO S1-08");
}
