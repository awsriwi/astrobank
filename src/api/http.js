// S1-03 · Responsable: Bryan · Capa de API: cliente HTTP (el único archivo del frontend que usa fetch)

import { API_URL } from "../config.js";

const CONNECTION_ERROR_MESSAGE = "No pudimos conectar con el servidor. Intenta de nuevo.";

/**
 * Hace una petición al backend y devuelve el cuerpo de la respuesta.
 * Arma la URL con API_URL + path, envía y recibe JSON, y convierte cualquier fallo en un Error.
 *
 * @param {string} path Ruta del recurso, empezando por "/". Ej.: "/accounts?userId=1".
 * @param {RequestInit} [options] Opciones de fetch: method, headers, body...
 * @returns {Promise<any>} El cuerpo de la respuesta convertido desde JSON.
 * @throws {Error} Si no hay conexión con el backend (fetch rechaza la promesa).
 * @throws {Error} Si la respuesta no es 2xx (404, 500...); el mensaje incluye el código HTTP
 *   y error.status lo trae como número, para distinguir un 404 de otros fallos.
 */
export async function request(path, options = {}) {
  const headers = { ...options.headers };
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    // fetch solo rechaza la promesa cuando no llega al servidor (apagado, sin red).
    throw new Error(CONNECTION_ERROR_MESSAGE);
  }

  // Un 404 o un 500 no hacen fallar a fetch: hay que revisarlos con response.ok.
  if (!response.ok) {
    const error = new Error(`El servidor respondió con un error (${response.status}).`);
    error.status = response.status;
    throw error;
  }

  return await response.json();
}

/**
 * GET: consulta un registro o una colección.
 *
 * @param {string} path Ruta con sus filtros. Ej.: "/users?email=mariana@correo.com".
 * @returns {Promise<any>} El objeto o el arreglo que devuelve el backend.
 * @throws {Error} Los mismos errores de request().
 */
export async function get(path) {
  return await request(path);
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
  return await request(path, { method: "POST", body: JSON.stringify(data) });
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
  return await request(path, { method: "PATCH", body: JSON.stringify(changes) });
}
