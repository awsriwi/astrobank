// S2-02, S2-03 · Responsable: Bryan · Página: mis cuentas (pages/accounts.html)
// S2-04 · Responsable: David · Bloqueo y desbloqueo de cuentas
// TODO: implementar según la guía (sección 4 · M3 y criterios de la sección 8.1 · Dashboard y cuentas)

/**
 * Arranca pages/accounts.html. Cuando esté implementada, se llama al final de este archivo.
 *
 * Qué hace:
 * - Protege la página con requireAuth() y pinta la estructura con renderLayout().
 * - Lista las cuentas del usuario con createAccountCard().
 * - Abre una cuenta nueva (Ahorros o Corriente) con un número único generado automáticamente,
 *   saldo 0 y estado "active", y la agrega al listado sin recargar.
 *
 * Errores que maneja con try/catch y alerts.js (no los lanza hacia afuera):
 * - Backend sin conexión al listar o al abrir la cuenta.
 *
 * @returns {Promise<void>}
 */
export async function initAccountsPage() {
  throw new Error("TODO S2-02, S2-03");
}
