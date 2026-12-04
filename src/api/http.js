// S1-03 · Responsable: Bryan · Capa de API: cliente HTTP (el único archivo del frontend que usa fetch)
// TODO: implementar según la guía (sección 5.1 y criterios de la sección 8.2)

import { API_URL } from "../config.js";

/**
 * Hace una petición al backend y devuelve el cuerpo de la respuesta.
 * Arma la URL con API_URL + path, envía y recibe JSON, y convierte cualquier fallo en un Error.
 *
 * @param {string} path Ruta del recurso, empezando por "/". Ej.: "/accounts?userId=1".
 * @param {RequestInit} [options] Opciones de fetch: method, headers, body...
 * @returns {Promise<any>} El cuerpo de la respuesta convertido desde JSON.
 * @throws {Error} Si no hay conexión con el backend (fetch rechaza la promesa).
 * @throws {Error} Si la respuesta no es 2xx (404, 500...); el mensaje incluye el código HTTP.
 */
export async function request(path, options = {}) {
  throw new Error("TODO S1-03");
}

/**
 * GET: consulta un registro o una colección.
 *
 * @param {string} path Ruta con sus filtros. Ej.: "/users?email=mariana@correo.com".
 * @returns {Promise<any>} El objeto o el arreglo que devuelve el backend.
 * @throws {Error} Los mismos errores de request().
 */
export async function get(path) {
  throw new Error("TODO S1-03");
}

/**
 * POST: crea un registro en una colección.
 *
 * @param {string} path Ruta de la colección. Ej.: "/transactions".
 * @param {Object} data Datos del registro, sin id (lo asigna el backend).
 * @returns {Promise<any>} El registro creado, con su id.
 * @throws {Error} Los mismos errores de request().
 */
export async function post(path, data) {
  throw new Error("TODO S1-03");
}

/**
 * PATCH: actualiza solo los campos enviados de un registro.
 *
 * @param {string} path Ruta del registro. Ej.: "/accounts/1".
 * @param {Object} changes Campos que cambian. Ej.: { balance: 1250000 }.
 * @returns {Promise<any>} El registro completo, ya actualizado.
 * @throws {Error} Los mismos errores de request(); 404 si el registro no existe.
 */
export async function patch(path, changes) {
  throw new Error("TODO S1-03");
}
