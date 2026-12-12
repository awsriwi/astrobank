// S1-05 · Responsable: Laura · Componente: estructura común (encabezado, navegación y pie)
// TODO: implementar según la guía (sección 4 y criterios de la sección 8.2)

import "animate.css";

import { logout } from "../utils/session.js";

import { showError } from "../utils/alerts.js";

/*Navegación página general*/
const publicLinks = [
  {
    page: "login",
    label: "Iniciar sesión",
    href: "login.html"
  },
  {
    page: "register",
    label: "Crear cuenta",
    href: "register.html"
  }
];

/*Navegación página privada*/
const privateLinks = [
  {
    page: "dashboard",
    label: "Inicio",
    href: "dashboard.html"
  },
  {
    page: "accounts",
    label: "Mis cuentas",
    href: "accounts.html"
  },
  {
    page: "history",
    label: "Historial",
    href: "history.html"
  },
  {
    page: "profile",
    label: "Perfil",
    href: "profile.html"
  }
];

/*Principales*/
export function renderLayout({ activePage, user = null }) {
  const header = document.querySelector("header");
  const nav = document.querySelector("header nav");
  const footer = document.querySelector("footer");
  const main = document.querySelector("main");

  if (!header || !nav || !footer) {
    throw new Error(
      "La página debe contener header, nav y footer."
    );
  }

  /*Header*/
  header.className = `
    bg-surface
    border-b
    border-border
  `;
  

/**
 * Pinta el encabezado, la navegación y el pie dentro de los <header>, <nav> y <footer>
 * que ya trae cada página HTML. La llaman todas las páginas, también login y registro.
 * En las páginas internas la navegación incluye el botón de cerrar sesión (logout de session.js).
 *
 * @param {Object} options
 * @param {string} options.activePage Página actual, para marcar su enlace. Ej.: "dashboard".
 * @param {import("../utils/session.js").SessionUser | null} [options.user] Usuario en sesión; null en login y registro (navegación pública).
 * @returns {void}
 * @throws {Error} Si la página no tiene los elementos header, nav o footer.
 */
export function renderLayout({ activePage: "login", user = null }) {
  throw new Error("TODO S1-05");
  
 
}

export function renderLayout({ activePage: "dashboard", user = usuario }) {
  throw new Error("TODO S1-05");
 
}