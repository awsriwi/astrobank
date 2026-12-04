// S1-03 · Responsable: Bryan · Capa de API: usuarios
// TODO: implementar según la guía (sección 4 · M1 y M6, sección 5 y criterios de la sección 8)

import { get, post, patch } from "./http.js";

/**
 * Usuario de la colección `users` (modelo de la sección 5 de la guía).
 * @typedef {Object} User
 * @property {number} id
 * @property {string} name Nombre completo.
 * @property {string} document Número de documento: único y no editable desde el perfil.
 * @property {string} birthDate Fecha de nacimiento "AAAA-MM-DD" (leerla con parseLocalDate).
 * @property {string} email Correo: único.
 * @property {string} phone
 * @property {string} password
 * @property {"client" | "admin"} role "admin" solo si se hace el panel opcional de administrador.
 * @property {string} createdAt Fecha y hora ISO 8601.
 */

/**
 * Trae un usuario por su id.
 *
 * @param {number} id
 * @returns {Promise<User>}
 * @throws {Error} Si el usuario no existe (404) o no hay conexión con el backend.
 */
export async function getUserById(id) {
  throw new Error("TODO S1-03");
}

/**
 * Busca un usuario por correo. Lo usan el login y la validación de correo repetido.
 *
 * @param {string} email
 * @returns {Promise<User | null>} El usuario, o null si ninguno tiene ese correo.
 * @throws {Error} Si no hay conexión con el backend.
 */
export async function findUserByEmail(email) {
  throw new Error("TODO S1-03");
}

/**
 * Busca un usuario por número de documento (validación de documento repetido).
 *
 * @param {string} documentNumber
 * @returns {Promise<User | null>} El usuario, o null si ninguno tiene ese documento.
 * @throws {Error} Si no hay conexión con el backend.
 */
export async function findUserByDocument(documentNumber) {
  throw new Error("TODO S1-03");
}

/**
 * Crea un usuario. No aplica reglas de negocio: la edad y los duplicados se validan antes, en auth.service.js.
 *
 * @param {Omit<User, "id">} data
 * @returns {Promise<User>} El usuario creado, con el id que asignó el backend.
 * @throws {Error} Si el backend rechaza la petición o no hay conexión.
 */
export async function createUser(data) {
  throw new Error("TODO S1-03");
}

/**
 * Actualiza solo los campos enviados (edición de perfil y cambio de contraseña).
 *
 * @param {number} id
 * @param {Partial<Omit<User, "id" | "document">>} changes
 * @returns {Promise<User>} El usuario actualizado.
 * @throws {Error} Si el usuario no existe (404) o no hay conexión con el backend.
 */
export async function updateUser(id, changes) {
  throw new Error("TODO S1-03");
}
