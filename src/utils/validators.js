// S1-06 · Responsable: Juan M · Utilidades: validaciones de formularios
import { parseLocalDate, calcAge } from "./dates.js";

/**
 * Valida el formato de un correo.
 *
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  if (typeof email !== "string") return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Valida un número de documento: solo dígitos, entre 6 y 12 caracteres.
 *
 * @param {string} documentNumber
 * @returns {boolean}
 */
export function isValidDocument(documentNumber) {
  if (typeof documentNumber !== "string") return false;
  return /^\d{6,12}$/.test(documentNumber.trim());
}

/**
 * Valida un teléfono: celular colombiano de 10 dígitos (empieza por 3).
 *
 * @param {string} phone
 * @returns {boolean}
 */
export function isValidPhone(phone) {
  if (typeof phone !== "string") return false;
  return /^3\d{9}$/.test(phone.trim());
}

/**
 * Valida la contraseña: mínimo 8 caracteres, al menos una mayúscula,
 * una minúscula, un número y un símbolo (coherente con "Demo1234*").
 *
 * @param {string} password
 * @returns {boolean}
 */
export function isValidPassword(password) {
  if (typeof password !== "string") return false;
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/.test(password);
}

/**
 * Valida la fecha de nacimiento: obligatoria, con formato "AAAA-MM-DD", existente y no futura.
 *
 * @param {string} birthDate
 * @returns {boolean}
 */
export function isValidBirthDate(birthDate) {
  try {
    const birth = parseLocalDate(birthDate);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return birth <= today;
  } catch {
    return false;
  }
}

/**
 * Indica si la persona es mayor de edad (18 años cumplidos, según calcAge).
 *
 * @param {string} birthDate Fecha de nacimiento "AAAA-MM-DD", ya validada con isValidBirthDate.
 * @param {Date} [today] Fecha de referencia; por defecto, hoy.
 * @returns {boolean}
 */
export function isAdult(birthDate, today = new Date()) {
  try {
    return calcAge(birthDate, today) >= 18;
  } catch {
    return false;
  }
}

/**
 * Valida todos los campos del formulario de registro (S1-06).
 *
 * @param {import("../services/auth.service.js").RegisterData & { confirmPassword?: string }} data
 * @returns {Record<string, string>} Un mensaje por cada campo con error; objeto vacío si todo es válido.
 */
export function validateRegisterData(data) {
  const errors = {};

  const name = typeof data?.name === "string" ? data.name.trim() : "";
  if (name.length < 3) {
    errors.name = "Ingresa tu nombre completo (mínimo 3 caracteres).";
  }

  if (!isValidDocument(data?.document)) {
    errors.document = "Ingresa un documento válido (solo dígitos, entre 6 y 12).";
  }

  if (!data?.birthDate) {
    errors.birthDate = "La fecha de nacimiento es obligatoria.";
  } else if (!isValidBirthDate(data.birthDate)) {
    errors.birthDate = "Ingresa una fecha de nacimiento válida y que no sea futura.";
  }

  if (!isValidEmail(data?.email)) {
    errors.email = "Ingresa un correo electrónico válido.";
  }

  if (!isValidPhone(data?.phone)) {
    errors.phone = "Ingresa un celular colombiano de 10 dígitos (ej. 3001234567).";
  }

  if (!isValidPassword(data?.password)) {
    errors.password = "Mínimo 8 caracteres, con mayúscula, minúscula, número y símbolo.";
  }

  if (data?.confirmPassword !== undefined && data.confirmPassword !== data.password) {
    errors.confirmPassword = "Las contraseñas no coinciden.";
  }

  return errors;
}