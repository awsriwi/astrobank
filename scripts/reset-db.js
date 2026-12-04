// Copia la semilla db/db.json en db/db.local.json, que es el archivo sobre el que trabaja JSON Server.
//   npm run reset                          Sobrescribe db.local.json con la semilla.
//   node scripts/reset-db.js --if-missing  Solo la copia si db.local.json no existe (lo usa "preapi").
// Usa Node en lugar de cp para que funcione igual en Windows, macOS y Linux.
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const seedPath = fileURLToPath(new URL("../db/db.json", import.meta.url));
const localPath = fileURLToPath(new URL("../db/db.local.json", import.meta.url));
const onlyIfMissing = process.argv.includes("--if-missing");

if (onlyIfMissing && existsSync(localPath)) {
  console.log("db/db.local.json ya existe: se conservan los datos locales.");
  process.exit(0);
}

try {
  JSON.parse(readFileSync(seedPath, "utf8"));
} catch (error) {
  console.error(`No se pudo leer la semilla db/db.json: ${error.message}`);
  process.exit(1);
}

copyFileSync(seedPath, localPath);
console.log("db/db.local.json creado a partir de db/db.json.");
