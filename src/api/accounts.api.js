// S1-03 · Responsable: Bryan · Capa de API: cuentas

import { get, post, patch } from "./http.js";

/**
 * Cuenta de la colección `accounts` (modelo de la sección 5 de la guía).
 * @typedef {Object} Account
 * @property {number} id
 * @property {number} userId Dueño de la cuenta (id en users).
 * @property {string} number Número único, generado al abrir la cuenta.
 * @property {"savings" | "checking"} type Ahorros o Corriente.
 * @property {number} balance Saldo en pesos colombianos (COP).
 * @property {"active" | "blocked"} status Una cuenta "blocked" no puede hacer operaciones.
 * @property {string} createdAt Fecha y hora ISO 8601.
 */

/**
 * Trae las cuentas de un usuario.
 *
 * @param {number} userId
 * @returns {Promise<Account[]>} Sus cuentas; arreglo vacío si no tiene ninguna.
 * @throws {Error} Si no hay conexión con el backend.
 */
export async function getAccountsByUser(userId) {
  const params = new URLSearchParams({ userId }); 
  return await get(`/accounts?${params}`); //pide las cuentas del usuario loggeado
}

/**
 * Trae una cuenta por su id (detalle de cuenta y operaciones).
 *
 * @param {number} id
 * @returns {Promise<Account>}
 * @throws {Error} Si la cuenta no existe (404) o no hay conexión con el backend.
 */
export async function getAccountById(id) {
  return await get(`/accounts/${id}`);
}

/**
 * Busca una cuenta por su número (transferencia a terceros y número único al abrir una cuenta).
 *
 * @param {string} number
 * @returns {Promise<Account | null>} La cuenta, o null si ese número no existe.
 * @throws {Error} Si no hay conexión con el backend.
 */
export async function findAccountByNumber(number) {
  const params = new URLSearchParams({ number });
  const accounts = await get(`/accounts?${params}`);
  return accounts[0] ?? null;
}

/**
 * Crea una cuenta. Quien la abre define el número único, el saldo 0 y el estado "active".
 *
 * @param {Omit<Account, "id">} data
 * @returns {Promise<Account>} La cuenta creada, con su id.
 * @throws {Error} Si el backend rechaza la petición o no hay conexión.
 */
export async function createAccount(data) {
  return await post("/accounts", data);
}

/**
 * Actualiza solo los campos enviados: el saldo (operaciones) o el estado (bloqueo y desbloqueo).
 *
 * @param {number} id
 * @param {Partial<Pick<Account, "balance" | "status">>} changes
 * @returns {Promise<Account>} La cuenta actualizada.
 * @throws {Error} Si la cuenta no existe (404) o no hay conexión con el backend.
 */
export async function updateAccount(id, changes) {
  return await patch(`/accounts/${id}`, changes);
}
