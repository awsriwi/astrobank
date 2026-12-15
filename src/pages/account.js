// S2-02 · Responsable: Bryan · Página: detalle de cuenta (pages/account.html?id=)
// S2-04 · Responsable: David · Bloqueo y desbloqueo de cuentas
import { getAccountById, updateAccount } from "../api/accounts.api.js";
import { getTransactionsByAccount } from "../api/transactions.api.js";
import { createStatusBadge } from "../components/account-card.js";
import { renderLayout } from "../components/layout.js";
import { createTransactionRow } from "../components/transaction-row.js";
import { confirmAction, showError } from "../utils/alerts.js";
import { formatAccountType, formatCurrency, maskAccountNumber } from "../utils/format.js";
import { requireAuth } from "../utils/session.js";

// El mismo mensaje si la cuenta no existe o es de otra persona: así no se revela qué ids existen.
const NOT_FOUND_MESSAGE = "No encontramos esa cuenta.";

/**
 * Lee el id de la dirección (account.html?id=3).
 *
 * @returns {number | null} El id, o null si falta o no es un entero positivo ("abc", "1.5", "-2").
 */
function readAccountId() {
  const id = Number(new URLSearchParams(location.search).get("id"));
  return Number.isInteger(id) && id > 0 ? id : null;
}

/**
 * Muestra el error y devuelve al listado de cuentas.
 *
 * @param {string} message
 * @returns {Promise<void>}
 */
async function returnToAccounts(message) {
  await showError("Cuenta no disponible", message);
  location.href = "accounts.html";
}

/**
 * Pinta los datos de la cuenta y el texto del botón según su estado.
 *
 * @param {import("../api/accounts.api.js").Account} account
 * @returns {void}
 */
function renderAccount(account) {
  document.querySelector("#account-type").textContent = `Cuenta de ${formatAccountType(account.type)}`;
  document.querySelector("#account-number").textContent = maskAccountNumber(account.number);
  document.querySelector("#account-balance").textContent = formatCurrency(account.balance);
  document.querySelector("#account-status").replaceChildren(createStatusBadge(account.status));

  const toggleButton = document.querySelector("#toggle-status");
  toggleButton.textContent = account.status === "blocked" ? "Desbloquear cuenta" : "Bloquear cuenta";
  toggleButton.hidden = false;
}

/**
 * Pinta los movimientos en la tabla, o el mensaje de "sin movimientos".
 *
 * @param {import("../api/transactions.api.js").Transaction[]} transactions
 * @returns {void}
 */
function renderTransactions(transactions) {
  document.querySelector("#transactions-body").replaceChildren(...transactions.map(createTransactionRow));
  document.querySelector("#transactions-empty").hidden = transactions.length > 0;
}

/**
 * Arranca pages/account.html?id=<id>. Cuando esté implementada, se llama al final de este archivo.
 *
 * Qué hace:
 * - Protege la página con requireAuth() y pinta la estructura con renderLayout().
 * - Lee el id de la URL y muestra la cuenta (tipo, número, saldo y estado) con sus movimientos.
 * - Conecta el botón de bloquear o desbloquear con toggleAccountStatus().
 *
 * Errores que maneja con try/catch y alerts.js (no los lanza hacia afuera):
 * - Falta el id, la cuenta no existe o es de otro usuario: error claro y vuelta a accounts.html.
 * - Backend sin conexión.
 *
 * @returns {Promise<void>}
 */
export async function initAccountPage() {
  const user = requireAuth();
  if (!user) return;
  renderLayout({ activePage: "accounts", user });

  const id = readAccountId();
  if (id === null) {
    await returnToAccounts(NOT_FOUND_MESSAGE);
    return;
  }

  let account;
  try {
    account = await getAccountById(id);
  } catch (error) {
    if (error.status === 404) {
      await returnToAccounts(NOT_FOUND_MESSAGE);
    } else {
      await showError("No pudimos cargar la cuenta", error.message);
    }
    return;
  }

  // Nunca mostrar la cuenta de otra persona, aunque el id exista.
  if (account.userId !== user.id) {
    await returnToAccounts(NOT_FOUND_MESSAGE);
    return;
  }

  renderAccount(account);

  document.querySelector("#toggle-status").addEventListener("click", async () => {
    try {
      const updated = await toggleAccountStatus(account);
      if (updated) {
        account = updated;
        renderAccount(account);
      }
    } catch (error) {
      await showError("No pudimos cambiar el estado de la cuenta", error.message);
    }
  });

  try {
    renderTransactions(await getTransactionsByAccount(account.id));
  } catch (error) {
    await showError("No pudimos cargar los movimientos", error.message);
  }
}

/**
 * Bloquea o desbloquea la cuenta después de confirmarlo con SweetAlert2:
 * cambia status entre "active" y "blocked" y actualiza la vista sin recargar.
 *
 * @param {import("../api/accounts.api.js").Account} account La cuenta tal como se muestra.
 * @returns {Promise<import("../api/accounts.api.js").Account | null>} La cuenta actualizada, o null si el usuario canceló.
 * @throws {Error} Si falla la petición al backend (initAccountPage lo muestra con alerts.js).
 */
export async function toggleAccountStatus(account) {
  const isBlocked = account.status === "blocked";
  const nextStatus = isBlocked ? "active" : "blocked";
  const confirmed = await confirmAction({
    title: isBlocked ? "Desbloquear cuenta" : "Bloquear cuenta",
    html: isBlocked
      ? "¿Deseas desbloquear la cuenta? Sus operaciones volverán a estar habilitadas."
      : "¿Deseas bloquear la cuenta? Mientras esté bloqueada no permitirá depósitos, retiros ni transferencias.",
    confirmText: isBlocked ? "Sí, desbloquear" : "Sí, bloquear",
    cancelText: "Cancelar",
  });

  if (!confirmed) return null;

  return await updateAccount(account.id, { status: nextStatus });
}

initAccountPage();
