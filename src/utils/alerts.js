// S1-05 · Responsable: Laura · Utilidades: alertas y confirmaciones con SweetAlert2
// TODO: implementar según la guía (secciones 3 y 4 y criterios de la sección 8.2)
// Ninguna función lanza errores: todas devuelven una promesa que se resuelve cuando el usuario cierra la alerta.

import Swal from "sweetalert2";
import "animate.css";


/* Configuración de las alertas */

const alertConfig = {
  buttonsStyling: false,

  customClass: {
    popup: "bgsurface! text-text! rounded-xl! font-primary!",

    /*titulos de las alertas*/
    title: "font-display! text-text! font-bold!",

    /*descripción de las alertas*/
    htmlContainer: "text-muted!",

    /*Botón de confimación*/
    confirmButton: `
      bg-info
      text-text
      rounded-lg
      px-6
      py-3
      font-semibold
      hover:bg-secondary
      transition
      duration-200
      cursor-pointer
      focus-visible:outline-2
      focus-visible:outline-accent
    `,

    /*Botón de cancelar*/
      cancelButton: `
      border
      border-accent
      text-text
      rounded-lg
      px-6
      py-3
      font-semibold
      hover:bg-primary
      transition
      duration-200
      cursor-pointer
      focus-visible:outline-2
      focus-visible:outline-accent
    `,

    /*contenedor de botones*/
    actions: gap-3
  },

  /*ANIMACIONES*/
  showClass: {
    popup:"animate__animated animate__fadeInUp animate__faster"
  },

  hideClass: {
    popup: "animate__animated animate__fadeOutDown animate__faster"
  }
};



/*Función ALERTA DE ÉXTIO*/

export async function showSuccess(title, text) {
  await Swal.fire({
    ...alertConfig,

    titleText: title,
    text: text,

    icon: "sucess",
    iconColor: "var(--color-success)",

    confirmButtonText: "Continuar"
  });
}

/*Función ALERTA DE ÉXTIO*/
export async function showError(title, text) {
  await Swal.fire({
    ...alertConfig,

    titleText: title,
    text: text,

    icon: "error",
    iconColor: "var(--color-danger",

    confirmButtonText: "Entendido"
  });
}

/*Función ALERTA DE ADVERTENCIA*/
export async function showWarning(title, text) {
  await Swal.fire({
    ...alertConfig,

    titleText: title,
    text: text,

    icon: "warning",
    iconColor: "var(--color-warning",

    confirmButtonText: "Entendido"
  });
}

/*Función CONFIRMACIÓN*/
export async function confirmAction({

  title,
  html,
  confirmText = "Confirmar",
  cancelText = "Cancelar"

}) {
   const result = await Swal.fire({
    ...alertConfig,

    titleText: title,

    html:html,

    icon:"question",
    iconColor: "var(--color-info)",

    showCancelButton: true,

    confirmButtonText: confirmText,
    cancelButtonText: cancelText,

    focusCancel: true
   });

   return result.isConfirmed;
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
