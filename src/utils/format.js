// S1-03 · Responsable: Bryan · Utilidades: formato de moneda, números de cuenta, tipos y texto para HTML
// TODO: implementar según la guía (sección 4 · M2, M3 y M5 y criterios de la sección 8.1)

/**
 * Formatea un monto como moneda local: pesos colombianos con Intl.NumberFormat("es-CO").
 *
 * @param {number} amount
 * @returns {string} Ej.: 1500000 → "$ 1.500.000".
 * @throws {Error} Si amount no es un número finito.
 */
export function formatCurrency(amount) {
  throw new Error("TODO S1-03");
}

/**
 * Enmascara un número de cuenta y deja visibles solo los últimos 4 dígitos.
 *
 * @param {string} number
 * @returns {string} Ej.: "4001234567" → "•••• 4567".
 * @throws {Error} Si number está vacío.
 */
export function maskAccountNumber(number) {
  throw new Error("TODO S1-03");
}

/**
 * Traduce el tipo de cuenta para mostrarlo en la interfaz.
 *
 * @param {import("../api/accounts.api.js").Account["type"]} type
 * @returns {string} "Ahorros" o "Corriente".
 * @throws {Error} Si el tipo no existe.
 */
export function formatAccountType(type) {
  throw new Error("TODO S1-03");
}

/**
 * Traduce el tipo de movimiento para mostrarlo en la interfaz.
 *
 * @param {import("../api/transactions.api.js").Transaction["type"]} type
 * @returns {string} "Depósito", "Retiro", "Transferencia enviada" o "Transferencia recibida".
 * @throws {Error} Si el tipo no existe.
 */
export function formatTransactionType(type) {
  throw new Error("TODO S1-03");
}

/**
 * Escapa &, <, >, " y ' para poner texto que escribió el usuario dentro de un HTML,
 * por ejemplo la descripción en el resumen de confirmAction (alerts.js).
 *
 * @param {string} text
 * @returns {string} Ej.: "<b>Arriendo</b>" → "&lt;b&gt;Arriendo&lt;/b&gt;".
 */
export function escapeHtml(text) {
  throw new Error("TODO S1-03");
}
