// S1-03 · Responsable: Bryan · Utilidades: formato de moneda, números de cuenta, tipos y texto para HTML

// Se crea una sola vez y se reutiliza: crear un Intl.NumberFormat en cada llamada es más lento.
const currencyFormatter = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP" });

const ACCOUNT_TYPES = {
  savings: "Ahorros",
  checking: "Corriente",
};

const TRANSACTION_TYPES = {
  deposit: "Depósito",
  withdrawal: "Retiro",
  transfer_out: "Transferencia enviada",
  transfer_in: "Transferencia recibida",
};

/**
 * Formatea un monto como moneda local: pesos colombianos con Intl.NumberFormat("es-CO").
 *
 * @param {number} amount
 * @returns {string} Ej.: 1500000 → "$ 1.500.000".
 * @throws {Error} Si amount no es un número finito.
 */
export function formatCurrency(amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    throw new Error(`Monto no válido: ${amount}`);
  }
  return currencyFormatter.format(amount);
}

/**
 * Enmascara un número de cuenta y deja visibles solo los últimos 4 dígitos.
 *
 * @param {string} number
 * @returns {string} Ej.: "4001234567" → "•••• 4567".
 * @throws {Error} Si number está vacío.
 */

//Ocultar primeros 4 numeros
export function maskAccountNumber(number) {
  if (typeof number !== "string" || number.trim() === "") {
    throw new Error("El número de cuenta está vacío.");
  }
  return `•••• ${number.slice(-4)}`;
}

/**
 * Traduce el tipo de cuenta para mostrarlo en la interfaz.
 *
 * @param {import("../api/accounts.api.js").Account["type"]} type
 * @returns {string} "Ahorros" o "Corriente".
 * @throws {Error} Si el tipo no existe.
 */

//Traduce el tipo de cuenta
export function formatAccountType(type) {
  // Object.hasOwn evita aceptar nombres heredados de Object, como "toString".
  if (!Object.hasOwn(ACCOUNT_TYPES, type)) {
    throw new Error(`Tipo de cuenta desconocido: ${type}`);
  }
  return ACCOUNT_TYPES[type];
}

/**
 * Traduce el tipo de movimiento para mostrarlo en la interfaz.
 *
 * @param {import("../api/transactions.api.js").Transaction["type"]} type
 * @returns {string} "Depósito", "Retiro", "Transferencia enviada" o "Transferencia recibida".
 * @throws {Error} Si el tipo no existe.
 */
export function formatTransactionType(type) {
  if (!Object.hasOwn(TRANSACTION_TYPES, type)) {
    throw new Error(`Tipo de movimiento desconocido: ${type}`);
  }
  return TRANSACTION_TYPES[type];
}

/**
 * Escapa &, <, >, " y ' para poner texto que escribió el usuario dentro de un HTML,
 * por ejemplo la descripción en el resumen de confirmAction (alerts.js).
 *
 * @param {string} text
 * @returns {string} Ej.: "<b>Arriendo</b>" → "&lt;b&gt;Arriendo&lt;/b&gt;".
 */
export function escapeHtml(text) {
  // El & va primero: si se reemplazara al final, dañaría los &lt; y &gt; ya puestos.
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
