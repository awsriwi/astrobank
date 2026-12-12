// S2-02, S2-03 · Responsable: Bryan · Página: mis cuentas (pages/accounts.html)
// S2-04 · Responsable: David · Bloqueo y desbloqueo de cuentas

import { createAccount, findAccountByNumber, getAccountsByUser } from "../api/accounts.api.js";
import { createAccountCard } from "../components/account-card.js";
import { renderLayout } from "../components/layout.js";
import { confirmAction, showError, showSuccess } from "../utils/alerts.js";
import { formatAccountType, formatCurrency, maskAccountNumber } from "../utils/format.js";
import { requireAuth } from "../utils/session.js";

const ACCOUNT_NUMBER_PREFIX = "40";
const MAX_NUMBER_ATTEMPTS = 5;

/**
 * Genera un número de cuenta de 10 dígitos: el prefijo "40" más 8 dígitos al azar.
 * Es texto, no número, para no perder los ceros a la izquierda (ej. "4000012345").
 *
 * @returns {string}
 */
function randomAccountNumber() {
  const digits = Math.floor(Math.random() * 100_000_000).toString().padStart(8, "0");
  return `${ACCOUNT_NUMBER_PREFIX}${digits}`;
}

/**
 * Genera un número que no tenga ninguna otra cuenta; lo intenta hasta 5 veces.
 *
 * @returns {Promise<string>}
 * @throws {Error} Si los 5 números ya existían, o si no hay conexión con el backend.
 */
async function generateUniqueAccountNumber() {
  for (let attempt = 1; attempt <= MAX_NUMBER_ATTEMPTS; attempt++) {
    const number = randomAccountNumber();
    const existing = await findAccountByNumber(number);
    if (!existing) return number;
  }
  throw new Error("No pudimos generar un número de cuenta disponible. Intenta de nuevo.");
}

/**
 * Abre una cuenta para el usuario: número único, saldo 0 y estado "active".
 *
 * @param {number} userId
 * @param {"savings" | "checking"} type
 * @returns {Promise<import("../api/accounts.api.js").Account>} La cuenta creada, con su id.
 * @throws {Error} Si no se pudo generar el número o falla el backend.
 */
async function openAccount(userId, type) {
  const number = await generateUniqueAccountNumber();
  return await createAccount({
    userId,
    number,
    type,
    balance: 0,
    status: "active",
    createdAt: new Date().toISOString(),
  });
}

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
  const form = document.querySelector("#open-account-form");
  const submitButton = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    // Se desactiva desde el primer clic: un doble clic no debe abrir dos cuentas.
    submitButton.disabled = true;
    try {
      const type = form.elements.type.value;
      const confirmed = await confirmAction({
        title: `¿Abrir una cuenta de ${formatAccountType(type).toLowerCase()}?`,
        html: `Empieza con saldo ${formatCurrency(0)} y queda activa de inmediato.`,
        confirmText: "Abrir cuenta",
      });
      if (!confirmed) return;

      const account = await openAccount(user.id, type);
      list.append(createAccountCard(account));
      emptyMessage.hidden = true;
      await showSuccess("Cuenta abierta", `Tu nueva cuenta ${maskAccountNumber(account.number)} ya está activa.`);
    } catch (error) {
      await showError("No pudimos abrir la cuenta", error.message);
    } finally {
      submitButton.disabled = false;
    }
  });

  try {
    const accounts = await getAccountsByUser(user.id);
    list.replaceChildren(...accounts.map(createAccountCard));
    emptyMessage.hidden = accounts.length > 0;
  } catch (error) {
    await showError("No pudimos cargar tus cuentas", error.message);
  }
}

initAccountsPage();