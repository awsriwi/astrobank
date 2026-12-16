// S2-10 a S2-12 · Responsable: Laura · Página: historial de movimientos (pages/history.html)
// TODO: implementar según la guía (sección 4 · M5 y criterios de la sección 8.1 · Historial y perfil)

/**
 * Arranca pages/history.html. Cuando esté implementada, se llama al final de este archivo.
 *
 * Qué hace:
 * - Protege la página con requireAuth() y pinta la estructura con renderLayout().
 * - Muestra todos los movimientos del usuario con createTransactionRow().
 * - Filtra por cuenta, tipo y rango de fechas, y los filtros se pueden combinar.
 * - Pagina con un máximo de 10 registros por página.
 *
 * Errores que maneja con try/catch y alerts.js (no los lanza hacia afuera):
 * - Backend sin conexión.
 * - Rango de fechas inválido (fecha inicial posterior a la final).
 * - Sin resultados para los filtros: estado vacío.
 *
 */

import { requireAuth } from "../utils/session.js";
import { renderLayout } from "../components/layout.js";

export async function initHistoryPage() {

    /* Protección de rutas */
    const user = requireAuth();
    if (!user) return;
    /* Generación del layout */
    renderLayout({
        activePage: "history",
        user
    });

    /* Pendiente: consultar los movimientos del usuario */

}

initHistoryPage();