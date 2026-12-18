// S2-05 a S2-07 · Responsable: Juan M · Página: operaciones (pages/operations.html?type=): base, depósito y retiro
// S2-08 y S2-09 · Responsable: David · Página: operaciones (pages/operations.html?type=): transferencias

import { requireAuth } from "../utils/session.js"; // Revisa si el usuario inició sesión
import { renderLayout } from "../components/layout.js"; 
import { showError, showSuccess, confirmAction } from "../utils/alerts.js"; 
import { getAccountsByUser } from "../api/accounts.api.js"; // Trae las cuentas del usuario desde el backend
import {
  formatCurrency,
  maskAccountNumber,
  formatAccountType,
  escapeHtml,
} from "../utils/format.js"; // Formatea dinero, oculta números de cuenta y limpia texto
import {
  parseAmount, // validar monto
  deposit, 
  withdraw,
  transferBetweenOwnAccounts, 
  transferToThirdParty,
} from "../services/operations.service.js"; 

const VALID_TYPES = ["deposit", "withdrawal", "transfer"];


export async function initOperationsPage() {
  // 1. Verifica quién está conectado; si no hay sesión, lo saca al login
  const user = requireAuth();
  if (!user) {
    return;
  }

  try {
    renderLayout({ activePage: "operations", user });

    // 2. Lee la URL para saber si el usuario entró a depositar, retirar o transferir
    const params = new URLSearchParams(window.location.search);
    const type = params.get("type");

    if (!VALID_TYPES.includes(type)) {
      await showError(
        "Operación no válida",
        "Debes indicar una operación válida: depósito, retiro o transferencia."
      );
      return;
    }

    // 3. Pide al backend todas las cuentas del usuario logueado
    const accounts = await getAccountsByUser(user.id);
    const accountSelect = document.querySelector("#account-select"); // Menú desplegable de cuenta origen
    accountSelect.innerHTML = "";

    // Verifica si tiene cuentas
    if (accounts.length === 0) {
      const opcion = document.createElement("option");
      opcion.value = "";
      opcion.textContent = "No tienes cuentas registradas";
      accountSelect.append(opcion);
      return;
    }

    // Llena el menú desplegable con las cuentas y sus saldos actuales en la vista de operations.html
    const renderSourceAccounts = () => {
      const currentVal = accountSelect.value; // Guarda cuál estaba elegida antes de limpiar
      accountSelect.innerHTML = "";
      for (const account of accounts) {
        const opcion = document.createElement("option");
        opcion.value = account.id; // Valor interno: el ID de la cuenta
        const label = `${formatAccountType(account.type)} ${maskAccountNumber(account.number)} — ${formatCurrency(account.balance)}`; //Pinta los valores de forma bonita
        opcion.textContent = account.status === "active" ? label : `${label} (Bloqueada)`;
        accountSelect.append(opcion);
      }
      if (currentVal) accountSelect.value = currentVal; // Vuelve a dejar marcada la misma cuenta
    };

    renderSourceAccounts();

    // Elementos del HTML que vamos a leer o cambiar en pantalla
    const titleEl = document.querySelector("#operation-title");
    const subtitleEl = document.querySelector("#operation-subtitle");
    const submitBtn = document.querySelector("#submit-btn");
    const destinationGroup = document.querySelector("#destination-group");
    const destinationInput = document.querySelector("#destination-input");
    const form = document.querySelector("#operation-form");
    const amountInput = document.querySelector("#amount-input");
    const descriptionInput = document.querySelector("#description-input");
    const receiptSection = document.querySelector("#receipt-section");

    let transferModeSelect = null; // Selector de modalidad (solo se usa en transferencias)
    let ownTargetSelect = null;    // Selector de cuenta destino propia (solo en transferencias)

    // Cambia los textos y campos visibles según el tipo de operación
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

      // Crea el selector para elegir entre "cuentas propias" o "terceros"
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

      // Llena el destino con las cuentas del usuario, quitando la que eligió como origen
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

      // Muestra la lista de cuentas propias o la caja de texto para terceros según lo elegido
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

      // Si solo tiene 1 cuenta, lo pasa directo a transferencia a terceros
      if (accounts.length < 2) {
        transferModeSelect.value = "third_party";
      }

      syncTransferModeUI();
      accountSelect.addEventListener("change", renderOwnTargetOptions);
      transferModeSelect.addEventListener("change", syncTransferModeUI);
    }

    // 5. Cuando el usuario envía el formulario
    form.addEventListener("submit", async (event) => {
      event.preventDefault(); // Evita que la página se recargue sola

      try {
        // Busca los datos completos de la cuenta que eligio el usuario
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

        // Si es transferencia, valida la cuenta destino (propia o de terceros)
        const transferMode = transferModeSelect?.value || "own"; // si es indefinido no muestra error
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

            targetOwnAccount = accounts.find(   //Buscar cuenta destino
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

        // Convierte el monto a número y revisa que sea mayor a 0
        const amount = parseAmount(amountInput.value); // cantidad
        const description = descriptionInput.value.trim(); // lo que se ponga en descripcion

        // Arma el resumen que se muestra antes de confirmar y también en el comprobante final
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

        // Muestra la ventana de confirmación; si el usuario cancela, frena aquí
        const confirmed = await confirmAction({
          title: `¿${titleEl.textContent}?`,
          html: resumenHtml,
          confirmText: submitBtn.textContent,
        });

        if (!confirmed) {
          return;
        }

        //Llama al servicio (operations.service.js) para mover el dinero en el backend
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
          if (transferMode === "own") {  // Cuenta propia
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

          // Actualiza los saldos en la lista local y refresca el desplegable
          result.accounts.forEach((updated) => {
            const idx = accounts.findIndex((a) => a.id === updated.id);
            if (idx !== -1) accounts[idx] = updated;
          });
          renderSourceAccounts();

          // Saca los 2 movimientos que devolvió el backend: salida (txOut) y entrada (txIn)
          const [txOut, txIn] = result.transactions;
          nuevoSaldoHtml = `
            <p><strong>Referencia:</strong> ${escapeHtml(txOut.transferId)}</p>
            <p><strong>Nuevo saldo origen:</strong> ${formatCurrency(txOut.balanceAfter)}</p>
          `;

          if (transferMode === "own") {
            nuevoSaldoHtml += `<p><strong>Nuevo saldo destino:</strong> ${formatCurrency(txIn.balanceAfter)}</p>`;
          }
        }

        // 7. Esconde el formulario y muestra el comprobante con los nuevos saldos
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

        // Al hacer clic en "Hacer otra operación", recarga la página para empezar de cero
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