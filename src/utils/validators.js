// S1-06, S1-07 · Responsable: Juan M · Utilidades: validaciones de formularios
// TODO: implementar según la guía (sección 4 · M1 y M6 y criterios de la sección 8.1 · Autenticación)
// Ninguna función lanza errores: devuelven false (o el mensaje del campo) cuando algo no es válido.

/**
 * Valida el formato de un correo.
 *
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  throw new Error("TODO S1-06");
}

/**
 * Valida un número de documento: solo dígitos y la longitud que defina el equipo.
 *
 * @param {string} documentNumber
 * @returns {boolean}
 */
export function isValidDocument(documentNumber) {
  throw new Error("TODO S1-06");
}

/**
 * Valida un teléfono: celular colombiano de 10 dígitos.
 *
 * @param {string} phone
 * @returns {boolean}
 */
export function isValidPhone(phone) {
  throw new Error("TODO S1-06");
}

/**
 * Valida la contraseña con la regla que defina el equipo (documentarla en el README).
 * Las de la semilla, como "Demo1234*", tienen 8 o más caracteres, mayúscula, minúscula, número y símbolo.
 *
 * @param {string} password
 * @returns {boolean}
 */
export function isValidPassword(password) {
  throw new Error("TODO S1-06");
}

/**
 * Valida la fecha de nacimiento: obligatoria, con formato "AAAA-MM-DD", existente y no futura.
 *
 * @param {string} birthDate
 * @returns {boolean}
 */
export function isValidBirthDate(birthDate) {
  throw new Error("TODO S1-07");
}

/**
 * Indica si la persona es mayor de edad (18 años cumplidos, según calcAge).
 *
 * @param {string} birthDate Fecha de nacimiento "AAAA-MM-DD", ya validada con isValidBirthDate.
 * @param {Date} [today] Fecha de referencia; por defecto, hoy.
 * @returns {boolean}
 */
export function isAdult(birthDate, today = new Date()) {
  throw new Error("TODO S1-07");
}

/**
 * Valida todos los campos del formulario de registro.
 *
 * @param {import("../services/auth.service.js").RegisterData} data
 * @returns {Record<string, string>} Un mensaje por cada campo con error; objeto vacío si todo es válido.
 */
export function validateRegisterData(data) {
  throw new Error("TODO S1-06");
}
