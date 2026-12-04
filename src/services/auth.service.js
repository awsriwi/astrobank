// S1-06, S1-07 · Responsable: Juan M · Servicio de autenticación: registro y validación de edad
// S1-08 · Responsable: David · Servicio de autenticación: inicio de sesión
// TODO: implementar según la guía (sección 4 · M1 y criterios de la sección 8.1 · Autenticación)

import { findUserByEmail, findUserByDocument, createUser } from "../api/users.api.js";

/**
 * Datos que llegan del formulario de registro.
 * @typedef {Object} RegisterData
 * @property {string} name
 * @property {string} document
 * @property {string} birthDate Fecha "AAAA-MM-DD".
 * @property {string} email
 * @property {string} phone
 * @property {string} password
 */

/**
 * Registra un usuario nuevo con role "client" y createdAt.
 * Antes de crear nada valida los campos, la mayoría de edad (calcAge >= 18)
 * y que el correo y el documento no estén registrados.
 * Conviene que cada error lleve un `code` para que la pantalla elija el mensaje.
 *
 * @param {RegisterData} data
 * @returns {Promise<import("../api/users.api.js").User>} El usuario creado.
 * @throws {Error} Si algún campo no es válido, o la fecha de nacimiento está vacía o es futura.
 * @throws {Error} Si la persona es menor de 18 años: no se crea ningún registro y la pantalla indica acercarse a la oficina más cercana.
 * @throws {Error} Si ya existe un usuario con ese correo o con ese documento.
 * @throws {Error} Si no hay conexión con el backend.
 */
export async function register(data) {
  throw new Error("TODO S1-06, S1-07");
}

/**
 * Valida las credenciales contra JSON Server.
 *
 * @param {string} email
 * @param {string} password
 * @returns {Promise<import("../api/users.api.js").User>} El usuario autenticado (la sesión guarda solo su id, nombre y rol).
 * @throws {Error} Si el correo no existe o la contraseña no coincide (el mismo mensaje en los dos casos).
 * @throws {Error} Si no hay conexión con el backend.
 */
export async function login(email, password) {
  throw new Error("TODO S1-08");
}
