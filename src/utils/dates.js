// S1-03 · Responsable: Bryan · Utilidades: fechas (parseLocalDate y formatDate)
// S1-07 · Responsable: Juan M · Utilidades: fechas (calcAge)
// TODO: implementar según la guía (sección 4 · M1 y M5 y criterios de la sección 8.1)

/**
 * Convierte "AAAA-MM-DD" en un Date a medianoche de la hora local.
 * new Date("2008-05-14") la interpreta en UTC y en Colombia queda en el día anterior.
 *
 * @param {string} isoDate Fecha "AAAA-MM-DD".
 * @returns {Date}
 * @throws {Error} Si el texto no tiene el formato "AAAA-MM-DD" o la fecha no existe (ej. "2026-02-30").
 */
export function parseLocalDate(isoDate) {
  throw new Error("TODO S1-03");
}

/**
 * Formatea una fecha para mostrarla en la interfaz (es-CO).
 *
 * @param {string | Date} value Fecha ISO 8601 (campos date y createdAt), "AAAA-MM-DD" o un Date.
 * @returns {string} Ej.: "10 de ene de 2026".
 * @throws {Error} Si value no es una fecha válida.
 */
export function formatDate(value) {
  throw new Error("TODO S1-03");
}

/**
 * Calcula la edad en años cumplidos teniendo en cuenta día y mes:
 * quien cumple 18 mañana todavía tiene 17.
 *
 * @param {string} birthDate Fecha de nacimiento "AAAA-MM-DD".
 * @param {Date} [today] Fecha de referencia; por defecto, hoy. Sirve para probar los casos límite.
 * @returns {number} Años cumplidos.
 * @throws {Error} Si birthDate no es válida o es futura.
 */
export function calcAge(birthDate, today = new Date()) {
  throw new Error("TODO S1-07");
}
