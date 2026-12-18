// S2-05 a S2-07 · Responsable: Juan M · Página: operaciones (pages/operations.html?type=): base, depósito y retiro
// S2-08 y S2-09 · Responsable: David · Página: operaciones (pages/operations.html?type=): transferencias
import { requireAuth } from "../utils/session.js";
import { renderLayout } from "../components/layout.js";
import { showError, showSuccess, confirmAction } from "../utils/alerts.js";
import { getAccountsByUser } from "../api/accounts.api.js";
import {
  formatCurrency,
  maskAccountNumber,
  formatAccountType,
  escapeHtml,
} from "../utils/format.js";
import {
  parseAmount,
  deposit,
  withdraw,
  transferBetweenOwnAccounts,
  transferToThirdParty,
} from "../services/operations.service.js";

const VALID_TYPES = ["deposit", "withdrawal", "transfer"];

/**
 * Arranca pages/operations.html?type=deposit|withdrawal|transfer.
 */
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

    const accounts = await getAccountsByUser(user.id);
    const accountSelect = document.querySelector("#account-select");
    accountSelect.innerHTML = "";

    if (accounts.length === 0) {
      const opcion = document.createElement("option");
      opcion.value = "";
      opcion.textContent = "No tienes cuentas registradas";
      accountSelect.append(opcion);
      return;
    }

    const renderSourceAccounts = () => {
      const currentVal = accountSelect.value;
      accountSelect.innerHTML = "";
      for (const account of accounts) {
        const opcion = document.createElement("option");
        opcion.value = account.id;
        const label = `${formatAccountType(account.type)} ${maskAccountNumber(account.number)} — ${formatCurrency(account.balance)}`;
        opcion.textContent = account.status === "active" ? label : `${label} (Bloqueada)`;
        accountSelect.append(opcion);
      }
      if (currentVal) accountSelect.value = currentVal;
    };

    renderSourceAccounts();

    const titleEl = document.querySelector("#operation-title");
    const subtitleEl = document.querySelector("#operation-subtitle");
    const submitBtn = document.querySelector("#submit-btn");
    const destinationGroup = document.querySelector("#destination-group");
    const destinationInput = document.querySelector("#destination-input");
    const form = document.querySelector("#operation-form");
    const amountInput = document.querySelector("#amount-input");
    const descriptionInput = document.querySelector("#description-input");
    const receiptSection = document.querySelector("#receipt-section");

    let transferModeSelect = null;
    let ownTargetSelect = null;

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
      subtitleEl.textContent = "Envía dinero entre tus cuentas propias o a terceros en AstroBank.";
      submitBtn.textContent = "Confirmar transferencia";

      destinationGroup.classList.remove("hidden");

      const modeWrapper = document.createElement("div");
      modeWrapper.className = "mb-4";
      modeWrapper.innerHTML = `
        <label for="transfer-mode-select" class="block text-sm font-medium text-text mb-1">
          Tipo de transferencia
        </label>
        <select id="transfer-mode-select" class="${accountSelect.className}">
          <option value="own">Entre cuentas propias</option>
          <option value="third_party">A cuenta de terceros</option>
        </select>
      `;
      destinationGroup.parentNode.insertBefore(modeWrapper, destinationGroup);
      transferModeSelect = modeWrapper.querySelector("#transfer-mode-select");

      ownTargetSelect = document.createElement("select");
      ownTargetSelect.id = "own-target-select";
      ownTargetSelect.className = destinationInput.className;
      destinationGroup.appendChild(ownTargetSelect);

      const renderOwnTargetOptions = () => {
        const selectedSourceId = accountSelect.value;
        ownTargetSelect.innerHTML = "";

        const availableTargets = accounts.filter(
          (acc) => String(acc.id) !== String(selectedSourceId)
        );

        if (availableTargets.length === 0) {
          const opt = document.createElement("option");
          opt.value = "";
          opt.textContent = "Necesitas al menos 2 cuentas propias";
          ownTargetSelect.append(opt);
          return;
        }

        for (const acc of availableTargets) {
          const opt = document.createElement("option");
          opt.value = acc.id;
          const label = `${formatAccountType(acc.type)} ${maskAccountNumber(acc.number)} — ${formatCurrency(acc.balance)}`;
          opt.textContent = acc.status === "active" ? label : `${label} (Bloqueada)`;
          ownTargetSelect.append(opt);
        }
      };

      const syncTransferModeUI = () => {
        const isOwn = transferModeSelect.value === "own";
        if (isOwn) {
          ownTargetSelect.classList.remove("hidden");
          destinationInput.classList.add("hidden");
          destinationInput.removeAttribute("required");
          renderOwnTargetOptions();
        } else {
          ownTargetSelect.classList.add("hidden");
          destinationInput.classList.remove("hidden");
          destinationInput.setAttribute("required", "true");
        }
      };

      if (accounts.length < 2) {
        transferModeSelect.value = "third_party";
      }

      syncTransferModeUI();
      accountSelect.addEventListener("change", renderOwnTargetOptions);
      transferModeSelect.addEventListener("change", syncTransferModeUI);
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      try {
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

        const transferMode = transferModeSelect?.value || "own";
        let targetOwnAccount = null;
        let targetThirdPartyNumber = "";

        if (type === "transfer") {
          if (transferMode === "own") {
            if (accounts.length < 2) {
              await showError(
                "Cuentas insuficientes",
                "Necesitas al menos dos cuentas propias para hacer una transferencia interna."
              );
              return;
            }

            targetOwnAccount = accounts.find(
              (cuenta) => String(cuenta.id) === ownTargetSelect?.value
            );

            if (!targetOwnAccount) {
              await showError("Cuenta destino requerida", "Selecciona una cuenta de destino.");
              return;
            }

            if (targetOwnAccount.status !== "active") {
              await showError(
                "Cuenta destino bloqueada",
                "La cuenta de destino está bloqueada y no puede recibir transferencias."
              );
              return;
            }
          } else {
            targetThirdPartyNumber = destinationInput.value.trim();
            if (!targetThirdPartyNumber) {
              await showError(
                "Cuenta destino requerida",
                "Ingresa el número de la cuenta destino."
              );
              return;
            }
            if (targetThirdPartyNumber === selectedAccount.number) {
              await showError(
                "Cuenta destino inválida",
                "No puedes transferir a la misma cuenta de origen."
              );
              return;
            }
          }
        }

        const amount = parseAmount(amountInput.value);
        const description = descriptionInput.value.trim();

        let resumenHtml = `
          <p><strong>Cuenta origen:</strong> ${formatAccountType(selectedAccount.type)} ${maskAccountNumber(selectedAccount.number)}</p>
          <p><strong>Monto:</strong> ${formatCurrency(amount)}</p>
        `;

        if (type === "transfer") {
          if (transferMode === "own" && targetOwnAccount) {
            resumenHtml += `<p><strong>Modalidad:</strong> Entre cuentas propias</p>`;
            resumenHtml += `<p><strong>Cuenta destino:</strong> ${formatAccountType(targetOwnAccount.type)} ${maskAccountNumber(targetOwnAccount.number)}</p>`;
          } else {
            resumenHtml += `<p><strong>Modalidad:</strong> A terceros</p>`;
            resumenHtml += `<p><strong>Cuenta destino:</strong> ${escapeHtml(targetThirdPartyNumber)}</p>`;
          }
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

        let result = null;
        let nuevoSaldoHtml = "";

        if (type === "deposit") {
          result = await deposit({
            accountId: selectedAccount.id,
            amount,
            description,
          });
          nuevoSaldoHtml = `<p><strong>Nuevo saldo:</strong> ${formatCurrency(result.account.balance)}</p>`;
        } else if (type === "withdrawal") {
          result = await withdraw({
            accountId: selectedAccount.id,
            amount,
            description,
          });
          nuevoSaldoHtml = `<p><strong>Nuevo saldo:</strong> ${formatCurrency(result.account.balance)}</p>`;
        } else if (type === "transfer") {
          if (transferMode === "own") {
            result = await transferBetweenOwnAccounts({
              fromAccountId: selectedAccount.id,
              toAccountId: targetOwnAccount.id,
              amount,
              description,
            });
          } else {
            result = await transferToThirdParty({
              fromAccountId: selectedAccount.id,
              targetNumber: targetThirdPartyNumber,
              amount,
              description,
            });
          }

          result.accounts.forEach((updated) => {
            const idx = accounts.findIndex((a) => a.id === updated.id);
            if (idx !== -1) accounts[idx] = updated;
          });
          renderSourceAccounts();

          const [txOut, txIn] = result.transactions;
          nuevoSaldoHtml = `
            <p><strong>Referencia:</strong> ${escapeHtml(txOut.transferId)}</p>
            <p><strong>Nuevo saldo origen:</strong> ${formatCurrency(txOut.balanceAfter)}</p>
          `;

          if (transferMode === "own") {
            nuevoSaldoHtml += `<p><strong>Nuevo saldo destino:</strong> ${formatCurrency(txIn.balanceAfter)}</p>`;
          }
        }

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

        await showSuccess("Operación realizada con éxito.");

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