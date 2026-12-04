// S2-02 · Responsable: Bryan · Página: detalle de cuenta (pages/account.html?id=)
// S2-04 · Responsable: David · Bloqueo y desbloqueo de cuentas
// TODO: implementar según la guía (sección 4 · M3 y criterios de la sección 8.1 · Dashboard y cuentas)

/**
 * Arranca pages/account.html?id=<id>. Cuando esté implementada, se llama al final de este archivo.
 *
 * Qué hace:
 * - Protege la página con requireAuth() y pinta la estructura con renderLayout().
 * - Lee el id de la URL y muestra la cuenta (tipo, número, saldo y estado) con sus movimientos.
 * - Conecta el botón de bloquear o desbloquear con toggleAccountStatus().
 *
 * Errores que maneja con try/catch y alerts.js (no los lanza hacia afuera):
 * - Falta el id, la cuenta no existe o es de otro usuario: error claro y vuelta a accounts.html.
 * - Backend sin conexión.
 *
 * @returns {Promise<void>}
 */
export async function initAccountPage() {
  throw new Error("TODO S2-02");
}

/**
 * Bloquea o desbloquea la cuenta después de confirmarlo con SweetAlert2:
 * cambia status entre "active" y "blocked" y actualiza la vista sin recargar.
 *
 * @param {import("../api/accounts.api.js").Account} account La cuenta tal como se muestra.
 * @returns {Promise<import("../api/accounts.api.js").Account | null>} La cuenta actualizada, o null si el usuario canceló.
 * @throws {Error} Si falla la petición al backend (initAccountPage lo muestra con alerts.js).
 */
export async function toggleAccountStatus(account) {
  throw new Error("TODO S2-04");
}
