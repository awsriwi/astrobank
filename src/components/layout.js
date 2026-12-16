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
    page: "credit",
    label: "Preaprobado",
    href: "credit.html"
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

  const headerContainer = document.createElement("div");
  headerContainer.className = `
    mx-auto
    grid
    grid-cols-[1fr_auto]
    md:flex
    max-w-6xl
    items-center
    justify-between
    gap-4
    px-4
    py-3
  `;

  const logoLink = document.createElement("a");

  if (user) {
    logoLink.href = "dashboard.html";
  } else {
    logoLink.href = "login.html";
  }

  logoLink.className = "shrink-0";
  const logo = document.createElement("img");
  logo.src = "/img/logo.webp";
  logo.alt = "AstroBank";

  logo.width = 480;
  logo.height = 439;

  logo.className = `
    w-16
    md:w-20
    h-auto
    object-contain
  `;

  logoLink.append(logo);
  const menuButton = document.createElement("button");

  menuButton.type = "button";
  menuButton.textContent = "☰ Menú";

  menuButton.className = `
    md:hidden
    bg-primary
    text-text
    rounded-sm
    px-4
    py-2
    font-semibold
    hover:bg-secondary
    transition
    duration-200
    cursor-pointer
    focus-visible:outline-2
    focus-visible:outline-accent
  `;

  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-controls", "main-navigation");

  nav.id = "main-navigation";

  nav.setAttribute(
    "aria-label",
    "Navegación principal"
  );

  nav.className = `
    hidden
    col-span-2
    w-full
    md:block
    md:w-auto
    md:flex-1
  `;

  const navList = document.createElement("ul");

  navList.className = `
    flex
    flex-col
    md:flex-row
    md:flex-wrap
    md:items-center
    md:justify-end
    gap-2
  `;

  /* Tipo de navegación*/
  let links;

  if (user) {
    /*Privado*/
    links = privateLinks;

  } else {
    /*Menú público*/
    links = publicLinks;

  }

  /*Enlaces del menú*/
  links.forEach(function (item) {

    const listItem = document.createElement("li");

    const link = document.createElement("a");

    link.href = item.href;
    link.textContent = item.label;
    link.className = `
      block
      rounded-sm
      px-4
      py-2
      text-sm
      font-medium
      transition
      duration-200
      focus-visible:outline-2
      focus-visible:outline-accent
    `;

    if (item.page === activePage) {

      link.classList.add(
        "bg-primary",
        "text-text"
      );

      link.setAttribute("aria-current", "page");

    } else {
      link.classList.add(
        "text-muted",
        "hover:bg-primary",
        "hover:text-text"
      );

    }

    listItem.append(link);
    navList.append(listItem);

  });

  /*SALUDO al usuario*/
  if (user) {

    const greeting = document.createElement("li");

    greeting.textContent = `Hola, ${user.name}`;

    greeting.className = `
      px-4
      py-2
      text-sm
      text-muted
      font-medium
      break-words
      min-w-0
      max-w-48
    `;

    navList.append(greeting);

    /*Cierre de sesión*/
    const logoutItem = document.createElement("li");

    const logoutButton = document.createElement("button");

    logoutButton.type = "button";
    logoutButton.textContent = "Cerrar sesión";

    logoutButton.className = `
      w-full
      md:w-auto
      border
      border-border
      text-text
      rounded-sm
      px-4
      py-2
      text-sm
      font-medium
      hover:border-danger
      hover:text-danger
      transition
      duration-200
      cursor-pointer
      focus-visible:outline-2
      focus-visible:outline-accent
    `;

    logoutButton.addEventListener("click", async function () {

      try {

        await logout();

      } catch (error) {

        await showError(
          "No pudimos cerrar tu sesión",
          "Inténtalo nuevamente."
        );

      }

    });


    logoutItem.append(logoutButton);
    navList.append(logoutItem);

  }

  /*Navbar*/
  nav.replaceChildren(navList);

  headerContainer.append(
    logoLink,
    menuButton,
    nav
  );

  header.replaceChildren(headerContainer);

  /*Menú responsive*/
  menuButton.addEventListener("click", function () {

    const isHidden = nav.classList.toggle("hidden");

    menuButton.setAttribute(
      "aria-expanded",
      String(!isHidden)
    );

    if (isHidden) {
      menuButton.textContent = "☰ Menú";
    } else {
      menuButton.textContent = "✕ Cerrar";
    }
  });

  /*Footer*/
  footer.className = `
    bg-surface
    border-t
    border-border
    mt-auto
  `;

  const footerText = document.createElement("p");

  footerText.textContent =
    "AstroBank · Todos los datos son ficticios.";

    footerText.className = `
    mx-auto
    max-w-6xl
    px-4
    py-5
    text-center
    text-sm
    text-muted
  `;

  footer.replaceChildren(footerText);

  /*Animaciones*/
  if (main) {

    main.classList.add(
      "animate__animated",
      "animate__fadeIn",
      "animate__faster"
    );

  }

}