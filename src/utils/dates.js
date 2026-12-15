// S1-03 · Responsable: Bryan · Utilidades: fechas (parseLocalDate y formatDate)
// S1-07 · Responsable: Juan M · Utilidades: fechas (calcAge)
// TODO S1-07: implementar calcAge según la guía (sección 4 · M1 y criterios de la sección 8.1)

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const dateFormatter = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", year: "numeric" });

/**
 * Convierte "AAAA-MM-DD" en un Date a medianoche de la hora local.
 * new Date("2008-05-14") la interpreta en UTC y en Colombia queda en el día anterior.
 *
 * @param {string} isoDate Fecha "AAAA-MM-DD".
 * @returns {Date}
 * @throws {Error} Si el texto no tiene el formato "AAAA-MM-DD" o la fecha no existe (ej. "2026-02-30").
 */
export function parseLocalDate(isoDate) {
  if (typeof isoDate !== "string" || !DATE_ONLY_PATTERN.test(isoDate)) {
    throw new Error(`La fecha debe tener el formato AAAA-MM-DD: ${isoDate}`);
  }

  const [year, month, day] = isoDate.split("-").map(Number);
  // En Date los meses van de 0 (enero) a 11 (diciembre).
  const date = new Date(year, month - 1, day);

  // new Date(2026, 1, 30) no falla: se pasa al 2 de marzo. Si cambió el día, el mes o el año, la fecha no existe.
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    throw new Error(`La fecha no existe: ${isoDate}`);
  }

  return date;
}

/**
 * Formatea una fecha para mostrarla en la interfaz (es-CO).
 *
 * @param {string | Date} value Fecha ISO 8601 (campos date y createdAt), "AAAA-MM-DD" o un Date.
 * @returns {string} Ej.: "10 de ene de 2026".
 * @throws {Error} Si value no es una fecha válida.
 */
export function formatDate(value) {
  let date;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === "string" && DATE_ONLY_PATTERN.test(value)) {
    // Solo fecha, como birthDate: se lee en hora local para no correrse un día.
    date = parseLocalDate(value);
  } else if (typeof value === "string") {
    date = new Date(value);
  }

  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new Error(`Fecha no válida: ${value}`);
  }

  return dateFormatter.format(date);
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
  const birth = parseLocalDate(birthDate);

  if (!(today instanceof Date) || Number.isNaN(today.getTime())) {
    throw new Error("La fecha de referencia no es válida.");
  }

  // Normalizamos "hoy" a medianoche local para comparar solo día, mes y año
  const refToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  if (birth > refToday) {
    throw new Error(`La fecha de nacimiento no puede ser futura: ${birthDate}`);
  }

  let age = refToday.getFullYear() - birth.getFullYear();
  const monthDiff = refToday.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && refToday.getDate() < birth.getDate())) {
    age -= 1;
  }

  return age;
}
