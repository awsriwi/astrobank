// S2-05 a S2-07 · Responsable: Juan M · Página: operaciones (pages/operations.html?type=): base, depósito y retiro
import { requireAuth } from "../utils/session";
import { renderLayout } from "../components/layout";
import { showError, confirmAction } from "../utils/alerts";
import { getAccountsByUser } from "../api/accounts.api.js";
import { formatCurrency, maskAccountNumber, formatAccountType, escapeHtml, } from "../utils/format.js";
import { parseAmount, deposit, withdraw } from "../services/operations.service.js";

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
    const accounts = await getAccountsByUser(user.id)
    const accountSelect = document.querySelector("#account-select")
    accountSelect.innerHTML = ""
    if (accounts.length === 0) {
      const opcion = document.createElement('option')
      opcion.value = ""
      opcion.textContent = "No tienes cuentas registradas"
      accountSelect.append(opcion)
      return
    }
    for (const account of accounts) {
      const opcion = document.createElement('option');
      opcion.value = account.id;

      const label = `${formatAccountType(account.type)} ${maskAccountNumber(account.number)} — ${formatCurrency(account.balance)}`;
      opcion.textContent = account.status === 'active' ? label : `${label} (Bloqueada)`;

      accountSelect.append(opcion);
    }
    const titleEl = document.querySelector("#operation-title");
    const subtitleEl = document.querySelector("#operation-subtitle");
    const submitBtn = document.querySelector("#submit-btn");
    const destinationGroup = document.querySelector("#destination-group");

    if (type === "deposit") {
      titleEl.textContent = "Depositar dinero";
      subtitleEl.textContent = "Agrega saldo a una de tus cuentas activas.";
      submitBtn.textContent = "Confirmar depósito";
    } else if (type === "withdrawal") {
      titleEl.textContent = "Retirar dinero";
      subtitleEl.textContent = "Retira saldo de una de tus cuentas activas.";
      submitBtn.textContent = "Confirmar retiro";
    } else if (type === "transfer") {
      titleEl.textContent = "Transferir dinero";
      subtitleEl.textContent = "Envía dinero a otra cuenta de AstroBank.";
      submitBtn.textContent = "Confirmar transferencia";
      destinationGroup.classList.remove("hidden");
    }

    const form = document.querySelector("#operation-form");
    const destinationInput = document.querySelector("#destination-input");
    const amountInput = document.querySelector("#amount-input");
    const descriptionInput = document.querySelector("#description-input");
    const receiptSection = document.querySelector("#receipt-section");

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      try {
        // 1. Buscar la cuenta elegida en el arreglo accounts
        const selectedAccount = accounts.find(
          (cuenta) => String(cuenta.id) === accountSelect.value
        );

        if (!selectedAccount) {
          await showError("Cuenta requerida", "Selecciona una cuenta para continuar.");
          return;
        }

        if (selectedAccount.status !== "active") {
          await showError("Cuenta bloqueada", "No puedes operar con una cuenta bloqueada.");
          return;
        }

        // 2. Validar cuenta destino si es transferencia
        const destinationNumber = destinationInput.value.trim();
        if (type === "transfer" && destinationNumber === "") {
          await showError("Cuenta destino requerida", "Ingresa el número de la cuenta destino.");
          return;
        }

        // 3. Validar monto con tu función de operations.service.js
        const amount = parseAmount(amountInput.value);
        const description = descriptionInput.value.trim();

        // 4. Armar el resumen y pedir confirmación
        let resumenHtml = `
          <p><strong>Cuenta:</strong> ${formatAccountType(selectedAccount.type)} ${maskAccountNumber(selectedAccount.number)}</p>
          <p><strong>Monto:</strong> ${formatCurrency(amount)}</p>
        `;

        if (type === "transfer") {
          resumenHtml += `<p><strong>Destino:</strong> ${escapeHtml(destinationNumber)}</p>`;
        }

        if (description !== "") {
          resumenHtml += `<p><strong>Descripción:</strong> ${escapeHtml(description)}</p>`;
        }

        const confirmed = await confirmAction({
          title: `¿${titleEl.textContent}?`,
          html: resumenHtml,
          confirmText: submitBtn.textContent,
        });

        if (!confirmed) {
          return;
        }

        // 5. Ejecutar el depósito real en el backend
        let result = null;

        if (type === "deposit") {
          result = await deposit({
            accountId: selectedAccount.id,
            amount: amount,
            description: description,
          });
        } else if (type === "withdrawal") {
          result = await withdraw({
            accountId: selectedAccount.id,
            amount: amount,
            description: description,
          });
        }

        // 6. Armar la línea del nuevo saldo
        let nuevoSaldoHtml = "";
        if (result !== null) {
          nuevoSaldoHtml = `<p><strong>Nuevo saldo:</strong> ${formatCurrency(result.account.balance)}</p>`;
        }

        // 7. Ocultar formulario y mostrar comprobante
        form.classList.add("hidden");
        receiptSection.classList.remove("hidden");

        receiptSection.innerHTML = `
          <h2 class="text-xl font-bold text-success">Operación exitosa</h2>
          <div class="space-y-2 text-sm text-text">
            <p><span class="text-muted">Tipo:</span> <strong>${escapeHtml(titleEl.textContent)}</strong></p>
            ${resumenHtml}
            ${nuevoSaldoHtml}
          </div>
          <div class="flex flex-wrap gap-3 pt-2">
            <button
              id="new-operation-btn"
              type="button"
              class="bg-primary text-text font-semibold rounded-lg px-4 py-2 hover:bg-secondary transition cursor-pointer"
            >
              Hacer otra operación
            </button>
            <a
              href="dashboard.html"
              class="border border-border text-text font-semibold rounded-lg px-4 py-2 hover:bg-canvas transition"
            >
              Volver al inicio
            </a>
          </div>
        `;

        document.querySelector("#new-operation-btn").addEventListener("click", () => {
          window.location.reload();
        });
      } catch (error) {
        await showError("No se pudo realizar la operación", error.message);
      }
    });

  } catch (error) {
    await showError("Error al cargar operaciones", error.message);
  }


}

initOperationsPage();