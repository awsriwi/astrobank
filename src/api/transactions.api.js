// S1-03 · Responsable: Bryan · Capa de API: movimientos

import { get, post } from "./http.js";

/**
 * Movimiento de la colección `transactions` (modelo de la sección 5 de la guía).
 * @typedef {Object} Transaction
 * @property {number} id
 * @property {number} accountId Cuenta a la que pertenece el movimiento.
 * @property {"deposit" | "withdrawal" | "transfer_out" | "transfer_in"} type
 * @property {number} amount Monto positivo; el tipo dice si es ingreso o egreso.
 * @property {string} description
 * @property {string | null} targetAccount En transferencias, número de la otra cuenta; null en depósitos y retiros.
 * @property {string | null} transferId Une el transfer_out y el transfer_in de una misma transferencia; null si no es transferencia.
 * @property {number} balanceAfter Saldo de la cuenta justo después del movimiento.
 * @property {string} date Fecha y hora ISO 8601.
 */

/**
 * Orden y límite opcionales para consultar movimientos.
 * @typedef {Object} TransactionQuery
 * @property {"asc" | "desc"} [order] Orden por fecha; por defecto "desc" (los más recientes primero).
 * @property {number} [limit] Máximo de resultados (el dashboard pide 5).
 */

/**
 * Arma los filtros de JSON Server: un accountId por cuenta, orden por fecha y límite opcional.
 * Ej.: [1, 2] y { limit: 5 } → "accountId=1&accountId=2&_sort=date&_order=desc&_limit=5".
 *
 * @param {number[]} accountIds
 * @param {TransactionQuery} query
 * @returns {URLSearchParams}
 */
function buildTransactionParams(accountIds, query) {
  const params = new URLSearchParams();
  accountIds.forEach((id) => params.append("accountId", id));
  params.set("_sort", "date");
  params.set("_order", query.order ?? "desc");
  if (query.limit !== undefined) {
    params.set("_limit", query.limit);
  }
  return params;
}

/**
 * Trae los movimientos de una cuenta (detalle de cuenta).
 *
 * @param {number} accountId
 * @param {TransactionQuery} [query]
 * @returns {Promise<Transaction[]>} Arreglo vacío si la cuenta no tiene movimientos.
 * @throws {Error} Si no hay conexión con el backend.
 */
export async function getTransactionsByAccount(accountId, query = {}) {
  const params = buildTransactionParams([accountId], query);
  return await get(`/transactions?${params}`);
}

/**
 * Trae los movimientos de varias cuentas a la vez (dashboard e historial).
 *
 * @param {number[]} accountIds Ids de las cuentas del usuario en sesión.
 * @param {TransactionQuery} [query]
 * @returns {Promise<Transaction[]>} Arreglo vacío si no hay movimientos o si accountIds está vacío.
 * @throws {Error} Si no hay conexión con el backend.
 */
export async function getTransactionsByAccounts(accountIds, query = {}) {
  // Sin cuentas no se pide nada: GET /transactions sin filtro traería los movimientos de todos los usuarios.
  if (accountIds.length === 0) {
    return [];
  }
  const params = buildTransactionParams(accountIds, query);
  return await get(`/transactions?${params}`);
}

/**
 * Registra un movimiento.
 *
 * @param {Omit<Transaction, "id">} data
 * @returns {Promise<Transaction>} El movimiento creado, con su id.
 * @throws {Error} Si el backend rechaza la petición o no hay conexión.
 */
export async function createTransaction(data) {
  return await post("/transactions", data);
}
