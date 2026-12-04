// S2-10 · Responsable: Laura · Componente: fila de movimiento (formato de moneda y color por tipo)
// TODO: implementar según la guía (sección 4 · M5 y criterios de la sección 8.1 · Historial y perfil)

/**
 * Indica si un tipo de movimiento es ingreso (deposit, transfer_in) o egreso (withdrawal, transfer_out).
 *
 * @param {import("../api/transactions.api.js").Transaction["type"]} type
 * @returns {boolean} true si es ingreso; false si es egreso.
 * @throws {Error} Si el tipo no es uno de los cuatro válidos.
 */
export function isIncome(type) {
  throw new Error("TODO S2-10");
}

/**
 * Crea la fila de un movimiento: fecha, descripción, tipo y monto en moneda local,
 * con el color de ingreso o egreso. La usan history.js y dashboard.js (últimos 5).
 *
 * @param {import("../api/transactions.api.js").Transaction} transaction
 * @returns {HTMLElement} La fila del movimiento (un <tr> en la tabla del historial).
 * @throws {Error} Si el movimiento no tiene un tipo válido.
 */
export function createTransactionRow(transaction) {
  throw new Error("TODO S2-10");
}
