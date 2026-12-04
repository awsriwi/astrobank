// S1-10, S2-01 · Responsable: Laura · Página: inicio o dashboard (pages/dashboard.html)
// TODO: implementar según la guía (sección 4 · M2 y criterios de la sección 8.1 · Dashboard y cuentas)

/**
 * Arranca pages/dashboard.html. Cuando esté implementada, se llama al final de este archivo.
 *
 * Qué hace:
 * - Protege la página con requireAuth() y pinta la estructura con renderLayout().
 * - Saluda al usuario por su nombre y muestra el saldo total (suma de sus cuentas).
 * - Pinta una tarjeta por cuenta (createAccountCard) y los últimos 5 movimientos (createTransactionRow).
 * - Muestra los accesos rápidos: Transferir, Depositar, Retirar e Historial.
 *
 * Errores que maneja con try/catch y alerts.js (no los lanza hacia afuera):
 * - Backend sin conexión al cargar cuentas o movimientos.
 * - Usuario sin cuentas: estado vacío con invitación a abrir una.
 *
 * @returns {Promise<void>}
 */
export async function initDashboardPage() {
  throw new Error("TODO S1-10, S2-01");
}
