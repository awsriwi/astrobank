
/**
 * Arranca pages/dashboard.html. Cuando esté implementada, se llama al final de este archivo.
 *
 * Qué hace:
 * - Protege la página con requireAuth() y pinta la estructura con renderLayout().
 * - Saluda al usuario por su nombre y muestra el saldo total (suma de sus cuentas).
 * - Pinta una tarjeta por cuenta (createAccountCard) y los últimos 5 movimientos (createTransactionRow).
 * - Muestra los accesos rápidos: Transferir, Depositar, Retirar e Historial.
 *
 * Errores que maneja con try/catch y alerts.js (no los lanza hacia afuera):
 * - Backend sin conexión al cargar cuentas o movimientos.
 * - Usuario sin cuentas: estado vacío con invitación a abrir una.
 */

import { renderLayout } from "../components/layout.js";
import { requireAuth } from "../utils/session.js";

export async function initDashboardPage() {
  const user = requireAuth();

  if (!user) return;

  renderLayout({
    activePage: "dashboard",
    user
  });
  
  /*Saludo con nombre*/
  const saludoMensaje = document.getElementById("saludo-mensaje");
  const firstName = user.name.trim().split(" ")[0];
  if (saludoMensaje) {
    saludoMensaje.textContent = `Hola, ${firstName}.`;
  }
}

initDashboardPage();