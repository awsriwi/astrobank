// S2-05 a S2-07 · Responsable: Juan M · Página: operaciones (pages/operations.html?type=): base, depósito y retiro
import { requireAuth } from "../utils/session";
import { renderLayout } from "../components/layout";
import { showError } from "../utils/alerts";

// S2-08 y S2-09 · Responsable: David · Página: operaciones (pages/operations.html?type=): transferencias
// TODO: implementar según la guía (sección 4 · M4 y criterios de la sección 8.1 · Operaciones)

/**
 * Arranca pages/operations.html?type=deposit|withdrawal|transfer. Cuando esté implementada,
 * se llama al final de este archivo.
 *
 * Qué hace:
 * - Protege la página con requireAuth() y pinta la estructura con renderLayout().
 * - Lee type de la URL y muestra el formulario de esa operación (transfer: a cuenta propia o a terceros).
 * - Valida el monto con parseAmount() y muestra un resumen para confirmar con confirmAction().
 * - Ejecuta la operación con operations.service.js, actualiza los saldos en pantalla sin recargar
 *   y muestra el comprobante.
 *
 * Errores que maneja con try/catch y alerts.js (no los lanza hacia afuera):
 * - type ausente o desconocido.
 * - Monto inválido, saldo insuficiente, misma cuenta de origen y destino, cuenta destino inexistente
 *   o cuenta bloqueada.
 * - Backend sin conexión o una operación que quedó a medias.
 * @returns {Promise<void>}
 */
const VALID_TYPES = ["deposit", "withdrawal", "transfer"];

export async function initOperationsPage() {
  const user = requireAuth();
  if (!user) {
    return;
  }

  try {
    renderLayout({ activePage: "operations", user });

    const params = new URLSearchParams(window.location.search);
    const type = params.get("type");

    if (!VALID_TYPES.includes(type)) {
      await showError(
        "Operación no válida",
        "Debes indicar una operación válida: depósito, retiro o transferencia."
      );
      return;
    }
  } catch (error) {
    await showError("Error al cargar operaciones", error.message);
  }
}

initOperationsPage();