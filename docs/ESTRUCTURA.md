# Estructura del proyecto

## Árbol de carpetas

```text
astrobank/
├── index.html                  Entrada del sitio: por ahora redirige a pages/login.html
├── pages/                      Una página HTML por pantalla; cada una carga main.css y su módulo de src/pages/
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── accounts.html
│   ├── account.html            Detalle: account.html?id=<id>
│   ├── operations.html         Operación: operations.html?type=deposit|withdrawal|transfer
│   ├── history.html
│   └── profile.html
├── public/                     Archivos que Vite sirve tal cual, sin procesarlos
│   └── img/                    Imágenes del sitio
│       └── logo.svg            Logo provisional: solo la palabra "AstroBank"
├── src/                        Código del frontend, en ES Modules
│   ├── config.js               La única URL del backend (API_URL)
│   ├── api/                    Peticiones al backend; solo http.js usa fetch
│   │   ├── http.js
│   │   ├── users.api.js
│   │   ├── accounts.api.js
│   │   └── transactions.api.js
│   ├── services/               Reglas de negocio que combinan varias peticiones (registro, login, operaciones)
│   │   ├── auth.service.js
│   │   └── operations.service.js
│   ├── components/             Piezas de interfaz que se repiten entre páginas
│   │   ├── layout.js
│   │   ├── account-card.js
│   │   └── transaction-row.js
│   ├── utils/                  Funciones de apoyo: sesión, formato, fechas, validaciones y alertas
│   │   ├── session.js
│   │   ├── format.js
│   │   ├── dates.js
│   │   ├── validators.js
│   │   └── alerts.js
│   ├── pages/                  Un módulo por página HTML: une la vista con services, api, components y utils
│   │   ├── login.js
│   │   ├── register.js
│   │   ├── dashboard.js
│   │   ├── accounts.js
│   │   ├── account.js
│   │   ├── operations.js
│   │   ├── history.js
│   │   └── profile.js
│   └── styles/                 Estilos: Tailwind CSS y los tokens de marca en @theme
│       └── main.css
├── db/                         Datos de JSON Server: db.json es la semilla versionada; db.local.json, la copia local ignorada
│   └── db.json
├── scripts/                    Scripts de Node del proyecto
│   └── reset-db.js             Copia db/db.json en db/db.local.json
├── docs/                       Documentación interna del equipo
│   ├── EQUIPO.md               Plan de trabajo: quién hace qué, backlog y calendario
│   ├── ESTRUCTURA.md           Este archivo: carpetas y capas
│   ├── GIT.md                  Gitflow: tipos de rama, tipos de commit y comandos
│   └── guias/                  Paso a paso de cada persona: "Empieza aquí" y una guía por integrante
│       ├── README.md
│       ├── BRYAN.md
│       ├── LAURA.md
│       ├── JUAN-M.md
│       └── DAVID.md
├── .gitignore
├── package.json
├── vite.config.js
└── README.md
```

`node_modules/`, `dist/` y `db/db.local.json` se generan en cada equipo y no se suben al repositorio.

## Capas

```mermaid
flowchart LR
  html["Páginas HTML<br/>pages/*.html"] --> pages["src/pages<br/>un módulo por página"]
  pages --> services["src/services<br/>reglas de negocio"]
  services --> api["src/api<br/>users · accounts · transactions"]
  api --> http["src/api/http.js<br/>único uso de fetch"]
  http --> server[("JSON Server<br/>db/db.local.json")]
  config["src/config.js<br/>API_URL"] --> http
```

Reglas de la arquitectura:

1. Solo `src/api/http.js` usa `fetch`, y es el único que lee `API_URL` de `src/config.js`.
2. Las páginas nunca llaman a `fetch` ni a `http.js`: usan `src/services/` o, cuando no hay reglas de negocio (por ejemplo, listar cuentas), las funciones de `src/api/`.
3. `components/` y `utils/` son de apoyo: los usan las páginas y los servicios, y no hacen peticiones.
4. JSON Server trabaja sobre `db/db.local.json`. La semilla `db/db.json` solo la edita David, y `npm run reset` la vuelve a copiar.
