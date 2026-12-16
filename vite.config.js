import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

const root = dirname(fileURLToPath(import.meta.url));

// Páginas de pages/. Cada una es una entrada del build (aplicación multipágina).
const pages = ["login", "register", "dashboard", "accounts", "account", "operations", "history", "profile", "credit"];

export default defineConfig({
  // Multipágina: sin respaldo SPA, una ruta que no existe responde 404 en vez de servir index.html.
  appType: "mpa",
  plugins: [tailwindcss()],
  build: {
    // Vite 8 renombró build.rollupOptions a build.rolldownOptions; el nombre viejo queda como alias obsoleto.
    rolldownOptions: {
      input: {
        index: resolve(root, "index.html"),
        ...Object.fromEntries(pages.map((name) => [name, resolve(root, "pages", `${name}.html`)])),
      },
    },
  },
});
