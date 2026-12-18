// S2-10 a S2-12 · Responsable: Laura · Página: historial de movimientos (pages/history.html)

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
/*Todos los movimientos consultados desde la API*/
let allTransactions = [];
/*Movimientos que cumplen los filtros*/
let filteredTransactions = [];
/* Página actual */
let page = 1;
/* Cantidad de movimientos por página*/
let pageSize = 10;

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
    updateTransactions(filteredTransactions);
}


/* Generación de los controles de paginación*/
function renderPagination(totalPages) {
    /* Seleccionar elementos HTML */
    const previousButton =
        document.getElementById("previous-page");
    const nextButton =
        document.getElementById("next-page");
    const pageNumbers =
        document.getElementById("page-numbers");
    const pageInfo =
        document.getElementById("page-info");

    /* Desactiva botones en inicio y fin */
    previousButton.disabled = page === 1;
    nextButton.disabled = page === totalPages;

    /* Indicador de página*/
    pageInfo.textContent =
        `Página ${page} de ${totalPages}`;

    /* ELIMINAR BOTONES NUMERADOS ANTERIORES */
    pageNumbers.innerHTML = "";

    /* Botón para cada página */
    for (let i = 1; i <= totalPages; i++) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = i;
        button.className =
            "w-9 h-9 rounded-sm text-sm transition cursor-pointer";

        /* Diferenciar la página seleccionada */
        if (i === page) {
            button.classList.add(
                "bg-secondary",
                "text-text"
            );
            button.setAttribute("aria-current", "page");
        } else {
            button.classList.add(
                "text-muted",
                "hover:bg-primary"
            );
        }

        /* Navegar a la página seleccionada */
        button.addEventListener("click", () => {
            page = i;
            renderTransactions();
        });

        /* Agregar botón al contenedor */
        pageNumbers.appendChild(button);
    }
}

/* Muestra movimeintos y totales */

function renderTransactions() {
    /* Seleccionar elementos HTML */
    const container =
        document.getElementById("transactions-container");
    const transactionsCount =
        document.getElementById("transactions-count");
    const incomeElement =
        document.getElementById("total-income");
    const expensesElement =
        document.getElementById("total-expenses");

    /* Total páginas */
    const totalPages = Math.max(
        1,
        Math.ceil(filteredTransactions.length / pageSize)
    );
    /* verificación página válida*/
    page = Math.min(Math.max(page, 1), totalPages);

    /* posiciones pa´gina */
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    /* movimientos por página */
    const pageTransactions =
        filteredTransactions.slice(start, end);

    /* LIMPIAR TABLA */
    container.innerHTML = "";

    /* Verificación de movimientos existentes */
    if (pageTransactions.length === 0) {
        const message = allTransactions.length === 0
            ? "No tienes movimientos registrados."
            : "No hay movimientos con esos filtros.";
        container.innerHTML = `
            <tr>
                <td colspan="4"
                    class="text-center text-muted py-8">
                    ${message}
                </td>
            </tr>
        `;
    } else {
        /* Crear las filas de la página actual */
        pageTransactions.forEach(transaction => {
            const row = createTransactionRow(transaction);
            container.appendChild(row);
        });
    }

    /* Actualiza movimientos */
    const firstMovement =
        filteredTransactions.length === 0 ? 0 : start + 1;
    const lastMovement =
        Math.min(end, filteredTransactions.length);
    transactionsCount.textContent =
        `Mostrando ${firstMovement}–${lastMovement} de ${filteredTransactions.length} movimientos`;

    /* Calculo de ingresos */
    const totalIncome = filteredTransactions
        .filter(transaction => isIncome(transaction.type))
        .reduce((total, transaction) =>
            total + transaction.amount, 0);

    /* Calculo de egreso */
    const totalExpenses = filteredTransactions
        .filter(transaction => !isIncome(transaction.type))
        .reduce((total, transaction) =>
            total + transaction.amount, 0);

    /* Actualización del resumen*/
    incomeElement.textContent =
        formatCurrency(totalIncome);
    expensesElement.textContent =
        formatCurrency(totalExpenses);

    /* Actualiza los controles de paginación*/
    renderPagination(totalPages);
}


/* EVENTOS DE PAGINACIÓN */
function setupPagination() {
    const previousButton =
        document.getElementById("previous-page");
    const nextButton =
        document.getElementById("next-page");
    const pageSizeSelect =
        document.getElementById("page-size");

    /*Botón anterior */
    previousButton.addEventListener("click", () => {
        if (page > 1) {
            page--;
            renderTransactions();
        }
    });

    /* Botón siguiente */
    nextButton.addEventListener("click", () => {
        const totalPages = Math.max(
            1,
            Math.ceil(filteredTransactions.length / pageSize)
        );
        if (page < totalPages) {
            page++;
            renderTransactions();
        }
    });

    /* Pestaña que cambia la cantidad de movimientos mostrados */
    pageSizeSelect.addEventListener("change", () => {
        // Convertir el valor del select a número
        pageSize = Number(pageSizeSelect.value);
        // Regresar a la primera página
        page = 1;
        // Actualizar la tabla
        renderTransactions();
    });
    pageSizeSelect.disabled = false;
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
        updateTransactions(allTransactions);

        /* Inicializar eventos de paginación */

        setupPagination();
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
            updateTransactions(allTransactions);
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

/*actualización del filtrado de los movimientos*/
function updateTransactions(transactions) {
    filteredTransactions = transactions;
    // Regresar a la primera página
    page = 1;
    // Actualizar la tabla
    renderTransactions();
}



initHistoryPage();