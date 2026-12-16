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

import { getAccountsByUser } from "../api/accounts.api.js";
import { getTransactionsByAccounts } from "../api/transactions.api.js";

import { createTransactionRow, isIncome } from "../components/transaction-row.js";

import {
    formatCurrency,
    maskAccountNumber,
    formatAccountType
} from "../utils/format.js";

import { parseLocalDate } from "../utils/dates.js";
import { showError } from "../utils/alerts.js";


/* ALMACENAR TODOS LOS MOVIMIENTOS */
let allTransactions = [];


/* Filtro de movimientos */
function filterTransactions() {
    const account = document.getElementById("filter-account").value;
    const type = document.getElementById("filter-type").value;
    const from = document.getElementById("filter-from").value;
    const to = document.getElementById("filter-to").value;


    const startDate = from ? parseLocalDate(from) : null;
    const endDate = to ? parseLocalDate(to) : null;

    /* Incluir todo el último día */
    if (endDate) {
        endDate.setHours(23, 59, 59, 999);
    }

    /* Validar el rango de fechas */
    if (startDate && endDate && startDate > endDate) {
        showError(
            "Rango de fechas inválido",
            "La fecha inicial no puede ser posterior a la final."
        );
        return;
    }

    /* Aplicar los filtros combinables */
    const filteredTransactions = allTransactions.filter(transaction => {
        const transactionDate = new Date(transaction.date);

        /* Verificar cada condición */
        const matchesAccount =
            !account || String(transaction.accountId) === account;
        const matchesType =
            !type || transaction.type === type;
        const matchesFrom =
            !startDate || transactionDate >= startDate;
        const matchesTo =
            !endDate || transactionDate <= endDate;

        /* Debe cumplir todas las condiciones */
        return matchesAccount &&
            matchesType &&
            matchesFrom &&
            matchesTo;
    });


    /* Actualizar la tabla */
    renderTransactions(filteredTransactions);
}


/* Muestra movimeintos y totales */
function renderTransactions(transactions) {
    const container = document.getElementById("transactions-container");
    const transactionsCount = document.getElementById("transactions-count");
    const incomeElement = document.getElementById("total-income");
    const expensesElement = document.getElementById("total-expenses");

    /* Limpiar los movimientos anteriores */
    container.innerHTML = "";

    /* Verificar si existen resultados */
    if (transactions.length === 0) {
        container.innerHTML = `
            <tr>
                <td colspan="4"
                    class="text-center text-muted py-8">
                    No hay movimientos con esos filtros.
                </td>
            </tr>
        `;
    } else {
        /* Crear las filas */
        transactions.forEach(transaction => {
            const row = createTransactionRow(transaction);
            container.appendChild(row);
        });
    }

    /* Actualizar cantidad de movimientos */
    transactionsCount.textContent =
        `${transactions.length} de ${allTransactions.length} movimientos`;

    /* Calcular ingresos */
    const totalIncome = transactions
        .filter(transaction => isIncome(transaction.type))
        .reduce((total, transaction) => total + transaction.amount, 0);

    /* Calcular egresos */
    const totalExpenses = transactions
        .filter(transaction => !isIncome(transaction.type))
        .reduce((total, transaction) => total + transaction.amount, 0);

    /* Actualizar las tarjetas de resumen */
    incomeElement.textContent = formatCurrency(totalIncome);
    expensesElement.textContent = formatCurrency(totalExpenses);
}


export async function initHistoryPage() {
    /* Protección de rutas */
    const user = requireAuth();
    if (!user) return;
    /* Generación del layout */
    renderLayout({
        activePage: "history",
        user
    });
    /* Seleccionar elementos del formulario */
    const filtersForm = document.getElementById("filters-form");
    const filtersFields = document.getElementById("filters-fields");
    const accountSelect = document.getElementById("filter-account");
    const clearFilters = document.getElementById("clear-filters");
    const container = document.getElementById("transactions-container");
    const transactionsCount = document.getElementById("transactions-count");
    const incomeElement = document.getElementById("total-income");
    const expensesElement = document.getElementById("total-expenses");

    /* Estado inicial */
    transactionsCount.textContent = "Cargando movimientos...";
    incomeElement.textContent = "—";
    expensesElement.textContent = "—";
    clearFilters.disabled = true;

    try {
        /* Consultar cuentas del usuario */
        const accounts = await getAccountsByUser(user.id);
        /* Obtener los ID de las cuentas */
        const accountIds = accounts.map(account => account.id);
        /* Consultar y almacenar todos los movimientos */
        allTransactions = await getTransactionsByAccounts(accountIds);

        /* Agregar las cuentas al select */
        accounts.forEach(account => {
            const option = document.createElement("option");
            option.value = account.id;
            option.textContent =
                `${formatAccountType(account.type)} ${maskAccountNumber(account.number)}`;
            accountSelect.appendChild(option);
        });

        /* Mostrar todos los movimientos inicialmente */
        renderTransactions(allTransactions);
        if (allTransactions.length === 0) {
            container.querySelector("td").textContent =
                "No tienes movimientos registrados.";
        }

        /* Habilitar filtros */
        filtersFields.disabled = false;
        clearFilters.disabled = false;

        /* Evitar que el formulario recargue la página */
        filtersForm.addEventListener("submit", event => {
            event.preventDefault();
        });

        /* Filtrar automáticamente al cambiar un campo */
        filtersForm.addEventListener("change", filterTransactions);

        /* Limpiar filtros */
        clearFilters.addEventListener("click", () => {
            filtersForm.reset();
            renderTransactions(allTransactions);
        });

    } catch (error) {
        /* Manejo de errores */
        container.innerHTML = `
            <tr>
                <td colspan="4"
                    class="text-center text-danger py-8">
                    No fue posible cargar los movimientos.
                </td>
            </tr>
        `;
        transactionsCount.textContent = "Movimientos no disponibles";
        incomeElement.textContent = "—";
        expensesElement.textContent = "—";

        await showError(
            "Error al cargar el historial",
            error.message
        );
    }
}




initHistoryPage();