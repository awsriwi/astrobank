// S2-02, S2-03 · Responsable: Bryan · Página: mis cuentas (pages/accounts.html)
// S2-04 · Responsable: David · Bloqueo y desbloqueo de cuentas
// TODO S2-03: abrir una cuenta nueva

import { getAccountsByUser } from "../api/accounts.api.js";
import { createAccountCard } from "../components/account-card.js";
import { renderLayout } from "../components/layout.js";
import { showError } from "../utils/alerts.js";
import { requireAuth } from "../utils/session.js";

/**
 * Arranca pages/accounts.html. Cuando esté implementada, se llama al final de este archivo.
 *
 * Qué hace:
 * - Protege la página con requireAuth() y pinta la estructura con renderLayout().
 * - Lista las cuentas del usuario con createAccountCard().
 * - Abre una cuenta nueva (Ahorros o Corriente) con un número único generado automáticamente,
 *   saldo 0 y estado "active", y la agrega al listado sin recargar.
 *
 * Errores que maneja con try/catch y alerts.js (no los lanza hacia afuera):
 * - Backend sin conexión al listar o al abrir la cuenta.
 *
 * @returns {Promise<void>}
 */
export async function initAccountsPage() {
  const user = requireAuth();
  if (!user) return;
  renderLayout({ activePage: "accounts", user });

  const list = document.querySelector("#accounts-list");
  const emptyMessage = document.querySelector("#accounts-empty");

  try {
    const accounts = await getAccountsByUser(user.id);
    list.replaceChildren(...accounts.map(createAccountCard));
    emptyMessage.hidden = accounts.length > 0;
  } catch (error) {
    await showError("No pudimos cargar tus cuentas", error.message);
  }
}

initAccountsPage();