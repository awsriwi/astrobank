// S1-05 · Responsable: Laura · Utilidades: alertas y confirmaciones con SweetAlert2
// TODO: implementar según la guía (secciones 3 y 4 y criterios de la sección 8.2)
// Ninguna función lanza errores: todas devuelven una promesa que se resuelve cuando el usuario cierra la alerta.

import Swal from "sweetalert2";

/**
 * Muestra un mensaje de éxito (registro creado, operación realizada...).
 *
 * @param {string} title
 * @param {string} [text]
 * @returns {Promise<void>} Se resuelve cuando el usuario cierra la alerta.
 */
export async function showSuccess(title, text) {
  throw new Error("TODO S1-05");
}

/**
 * Muestra un error (credenciales incorrectas, saldo insuficiente, backend sin conexión...).
 *
 * @param {string} title
 * @param {string} [text]
 * @returns {Promise<void>} Se resuelve cuando el usuario cierra la alerta.
 */
export async function showError(title, text) {
  throw new Error("TODO S1-05");
}

/**
 * Muestra una advertencia (por ejemplo, a un menor de edad: debe acercarse a la oficina más cercana).
 *
 * @param {string} title
 * @param {string} [text]
 * @returns {Promise<void>} Se resuelve cuando el usuario cierra la alerta.
 */
export async function showWarning(title, text) {
  throw new Error("TODO S1-05");
}

/**
 * Pide confirmación antes de una acción: resumen de una operación, bloqueo de cuenta, cierre de sesión...
 *
 * @param {Object} options
 * @param {string} options.title
 * @param {string} [options.html] Resumen que se muestra; los datos que escribió el usuario van con escapeHtml (format.js).
 * @param {string} [options.confirmText] Texto del botón de confirmar; por defecto "Confirmar".
 * @param {string} [options.cancelText] Texto del botón de cancelar; por defecto "Cancelar".
 * @returns {Promise<boolean>} true si confirmó; false si canceló o cerró la alerta.
 */
export async function confirmAction({ title, html, confirmText = "Confirmar", cancelText = "Cancelar" }) {
  throw new Error("TODO S1-05");
}
