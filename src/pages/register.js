// S1-06, S1-07 · Responsable: Juan M · Página: registro de usuario (pages/register.html)
// TODO: implementar según la guía (sección 4 · M1 y criterios de la sección 8.1 · Autenticación)

/**
 * Arranca pages/register.html. Cuando esté implementada, se llama al final de este archivo.
 *
 * Qué hace:
 * - Valida el formulario con validators.js y muestra el error de cada campo.
 * - Registra con register() de auth.service.js.
 * - Si todo sale bien, redirige a pages/login.html con un mensaje de éxito.
 *
 * Errores que maneja con try/catch y alerts.js (no los lanza hacia afuera):
 * - Menor de 18 años: no se crea nada y se le indica acercarse a la oficina más cercana.
 * - Correo o documento ya registrados.
 * - Backend sin conexión.
 *
 * @returns {Promise<void>}
 */
export async function initRegisterPage() {
  throw new Error("TODO S1-06, S1-07");
}
