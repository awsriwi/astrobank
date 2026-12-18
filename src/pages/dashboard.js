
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
import { getAccountsByUser } from "../api/accounts.api.js";
import { getTransactionsByAccounts } from "../api/transactions.api.js";
import { createAccountCard } from "../components/account-card.js";
import { createTransactionRow } from "../components/transaction-row.js";
import { formatCurrency } from "../utils/format.js"
import { showError } from "../utils/alerts.js";

/*Saldo Total*/
function renderTotalBalance(accounts) {
  const totalBalance = document.getElementById("total-balance");
  if (!totalBalance) return;
  const total = accounts.reduce((suma, account) => suma + account.balance, 0);
  totalBalance.textContent = formatCurrency(total);
}

/* Tarjetas de las cuentas*/
function renderAccounts(accounts) {
  const container =
    document.getElementById("cuentas-contenedor");
  // Limpiar el contenedor
  container.replaceChildren();

  // Veificar si el usuario tiene cuentas
  if (accounts.length === 0) {
    container.innerHTML = `
            <p class="text-muted text-sm">
                Aún no tienes cuentas.
                <a href="accounts.html"
                   class="text-info underline">
                    Abre tu primera cuenta.
                </a>
            </p>
        `;
    return;
  }

  // Crear una tarjeta por cada cuenta
  accounts.forEach(account => {
    const card = createAccountCard(account);
    container.appendChild(card);
  });
}

/*Mensajes en tabla*/
function renderTransactionsMessage(message) {
  const container =
    document.getElementById("transactions-container");
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.colSpan = 4;
  cell.className = "p-6 text-center text-secondary";
  cell.textContent = message;
  row.appendChild(cell);
  container.replaceChildren(row);
}

/* Muestra los últimos movimientos*/
function renderRecentTransactions(transactions) {
  const container =
    document.getElementById("transactions-container");
  // Limpiar los movimientos anteriores
  container.replaceChildren();

  // Verificar si existen movimientos
  if (transactions.length === 0) {
    renderTransactionsMessage(
      "Aún no tienes movimientos registrados."
    );
    return;
  }

  // Crear una fila por cada movimiento
  transactions.forEach(transaction => {
    const row = createTransactionRow(transaction);
    container.appendChild(row);
  });
}

/*Inicialización del dashboard*/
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

  /* Mensajes mientras se consulta la información */
  const accountsContainer =
    document.getElementById("cuentas-contenedor");
  accountsContainer.textContent = "Cargando cuentas...";
  renderTransactionsMessage("Cargando movimientos...");

  /* Variable para almacenar las cuentas */
  let accounts = [];

  try {
    console.log("Usuario autenticado:", user.id);
    accounts = await getAccountsByUser(user.id);
    console.log("Cuentas encontradas:", accounts);
    renderTotalBalance(accounts);
    renderAccounts(accounts);
    console.log("Tarjetas generadas correctamente");
  } catch (error) {
    console.error(error);
    await showError(
      "No pudimos cargar tus cuentas",
      error.message
    );
    return;
  }
  /* No consultar movimientos si no hay cuentas */
  if (accounts.length === 0) {
    renderTransactionsMessage(
      "Aún no tienes movimientos registrados."
    );
    return;
  }

  try {
    // Obtener los ID de las cuentas del usuario
    const accountIds = accounts.map(account => account.id);
    // Consultar los 5 movimientos más recientes
    const transactions = await getTransactionsByAccounts(
      accountIds,
      {
        order: "desc",
        limit: 5
      }
    );

    // Insertar los movimientos en la tabla
    renderRecentTransactions(transactions);

  } catch (error) {
    renderTransactionsMessage(
      "No pudimos cargar tus movimientos."
    );

    await showError(
      "Error al cargar movimientos",
      error.message
    );

  }
}

initDashboardPage();