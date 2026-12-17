// Controlador de pages/credit.html: preaprobado automático (Zona 1), simulador (Zona 2) y desembolso.

import { requireAuth } from "../utils/session.js";
import { renderLayout } from "../components/layout.js";
import { getUserById } from "../api/users.api.js";
import { getAccountsByUser } from "../api/accounts.api.js";
import { getTransactionsByAccounts } from "../api/transactions.api.js";
import { formatDate } from "../utils/dates.js";
import { formatCurrency, maskAccountNumber, formatAccountType, escapeHtml } from "../utils/format.js";
import { showSuccess, showError, showWarning, confirmAction } from "../utils/alerts.js";
import {
  evaluateAutoPreapproval,
  simulateCreditApplication,
  disburseCredit,
  getSafeAge,
} from "../services/credit.service.js";

let currentUser = null;
let currentAccounts = [];
let currentPreapproval = null;
let lastSimulation = null;
let incomePrefilled = false;

function getActiveAccounts() {
  return currentAccounts.filter((acc) => acc.status === "active");
}

function formatPercent(value) {
  return `${(value * 100).toFixed(1)}%`;
}

function getAccountLabel(account) {
  return `${formatAccountType(account.type)} ${maskAccountNumber(account.number)}`;
}

function getToneClasses(tone) {
  if (tone === "low") {
    return { badge: "bg-success/15 text-success border border-success/40", bar: "bg-success" };
  }
  if (tone === "medium") {
    return { badge: "bg-warning/15 text-warning border border-warning/40", bar: "bg-warning" };
  }
  return { badge: "bg-danger/15 text-danger border border-danger/40", bar: "bg-danger" };
}

// Colores de la card de score según el puntaje (escala 300 a 850).
// El fondo de la card es el color del score suave sobre el oscuro (/15 = 15% de opacidad, como los badges),
// el número y el ícono llevan el color completo y el borde solo se pinta al pasar el mouse (hover:).
const SCORE_COLOR_CLASSES = {
  good: {
    number: "text-success",
    icon: "text-success",
    card: ["bg-success/15", "hover:border-success"],
  },
  regular: {
    number: "text-warning",
    icon: "text-warning",
    card: ["bg-warning/15", "hover:border-warning"],
  },
  bad: {
    number: "text-danger",
    icon: "text-danger",
    card: ["bg-danger/15", "hover:border-danger"],
  },
};

function updateScoreCardColor(score) {
  const card = document.getElementById("score-card");
  const scoreText = document.getElementById("preapproval-score");
  const icon = document.getElementById("score-icon");
  if (!card || !scoreText || !icon) return;

  // Limpia los colores previos (el puntaje cambia al desembolsar y se vuelve a pintar).
  const allColors = Object.values(SCORE_COLOR_CLASSES);
  // bg-surface (gris inicial) se quita: dos colores de fondo a la vez chocan y no se sabe cuál gana.
  card.classList.remove("bg-surface", ...allColors.flatMap((c) => c.card));
  scoreText.classList.remove(...allColors.map((c) => c.number));
  icon.classList.remove("text-accent", ...allColors.map((c) => c.icon));

  let colors = SCORE_COLOR_CLASSES.bad;
  if (score >= 700) {
    colors = SCORE_COLOR_CLASSES.good;
  } else if (score >= 550) {
    colors = SCORE_COLOR_CLASSES.regular;
  }

  card.classList.add(...colors.card);
  scoreText.classList.add(colors.number);
  icon.classList.add(colors.icon);
}

function populateAccountSelectors() {
  const activeAccounts = getActiveAccounts();
  const selectors = document.querySelectorAll("[data-credit-account-select]");

  selectors.forEach((select) => {
    if (activeAccounts.length === 0) {
      select.innerHTML = `<option value="">Sin cuentas activas disponibles</option>`;
      select.disabled = true;
      return;
    }

    // Se conserva la cuenta que el usuario ya había elegido, si sigue activa.
    const previousValue = select.value;
    select.disabled = false;
    select.innerHTML = activeAccounts
      .map(
        (acc) =>
          `<option value="${acc.id}">${escapeHtml(getAccountLabel(acc))} — Saldo: ${escapeHtml(formatCurrency(acc.balance))}</option>`
      )
      .join("");
    if (activeAccounts.some((acc) => String(acc.id) === previousValue)) {
      select.value = previousValue;
    }
  });
}

function renderPreapprovalZone(preapproval) {
  const badge = document.getElementById("preapproval-badge");
  const amountEl = document.getElementById("preapproval-amount");
  const amountNoteEl = document.getElementById("preapproval-amount-note");
  const scoreEl = document.getElementById("preapproval-score");
  const riskEl = document.getElementById("preapproval-risk");
  const installmentEl = document.getElementById("preapproval-installment");
  const rateEl = document.getElementById("preapproval-rate");
  const balanceEl = document.getElementById("preapproval-balance");
  const disbursedEl = document.getElementById("preapproval-disbursed");
  const messageEl = document.getElementById("preapproval-message");
  const disburseBtn = document.getElementById("btn-disburse-preapproval");

  const statusMap = {
    APROBADO: { label: "Preaprobado disponible", tone: "low" },
    CONTRAOFERTA: { label: "Preaprobado ajustado", tone: "medium" },
    CUPO_USADO: { label: "Cupo utilizado", tone: "medium" },
    NO_APROBADO: { label: "No preaprobado", tone: "high" },
    NO_DISPONIBLE: { label: "Sin cuentas activas", tone: "high" },
  };

  const statusMeta = statusMap[preapproval.status] || { label: "Evaluado", tone: "medium" };
  const toneClasses = getToneClasses(statusMeta.tone);

  badge.textContent = statusMeta.label;
  badge.className = `rounded-sm px-3 py-1 text-xs font-semibold ${toneClasses.badge}`;

  amountEl.textContent = formatCurrency(preapproval.approvedAmount);
  amountNoteEl.textContent =
    preapproval.maxApprovedAmount > 0
      ? `Cupo base estimado: ${formatCurrency(preapproval.maxApprovedAmount)}`
      : "Requiere mejorar perfil o activar una cuenta";

  scoreEl.textContent = `${preapproval.score} / 850`;
  updateScoreCardColor(preapproval.score);
  riskEl.textContent = `${preapproval.riskBand.label} (PD ${formatPercent(preapproval.pd)})`;

  installmentEl.textContent =
    preapproval.monthlyInstallment > 0 ? formatCurrency(preapproval.monthlyInstallment) : "—";
  rateEl.textContent =
    preapproval.annualRate !== null
      ? `Tasa EA estimada: ${formatPercent(preapproval.annualRate)}`
      : "Tasa EA estimada: —";

  balanceEl.textContent = formatCurrency(preapproval.totalBalance);
  disbursedEl.textContent = `Desembolsado: ${formatCurrency(preapproval.totalDisbursed)}`;

  messageEl.textContent = preapproval.reason;
  messageEl.hidden = !preapproval.reason;

  disburseBtn.disabled = !preapproval.eligible || getActiveAccounts().length === 0;

  // Solo la primera vez: si el usuario ya escribió su ingreso, no se le borra al recargar.
  const incomeInput = document.getElementById("sim-income");
  if (incomeInput && !incomePrefilled) {
    incomeInput.value = String(Math.round(preapproval.estimatedMonthlyIncome / 100000) * 100000);
    incomePrefilled = true;
  }

  renderDisbursedHistory(preapproval.disbursedCredits || []);
}

function renderDisbursedHistory(disbursedCredits) {
  const section = document.getElementById("disbursed-section");
  const tbody = document.getElementById("disbursed-list");

  if (!disbursedCredits.length) {
    section.hidden = true;
    tbody.innerHTML = "";
    return;
  }

  section.hidden = false;
  tbody.innerHTML = disbursedCredits
    .map(
      (tx) => `
        <tr class="border-b border-accent/40 last:border-b-0">
          <td class="p-3 whitespace-nowrap">${escapeHtml(formatDate(tx.date))}</td>
          <td class="p-3">${escapeHtml(tx.description)}</td>
          <td class="p-3 text-right font-semibold tabular-nums">${escapeHtml(formatCurrency(tx.amount))}</td>
        </tr>
      `
    )
    .join("");
}

function renderSimulationResult(result) {
  const emptyState = document.getElementById("sim-empty-state");
  const content = document.getElementById("sim-result-content");
  const badge = document.getElementById("sim-status-badge");
  const scoreEl = document.getElementById("sim-score");
  const scoreBar = document.getElementById("sim-score-bar");
  const riskLabel = document.getElementById("sim-risk-label");
  const pdEl = document.getElementById("sim-pd");
  const approvedEl = document.getElementById("sim-approved-amount");
  const installmentEl = document.getElementById("sim-installment");
  const rateEl = document.getElementById("sim-rate");
  const totalEl = document.getElementById("sim-total");
  const messageEl = document.getElementById("sim-message");
  const disburseBox = document.getElementById("sim-disburse-box");
  const disburseBtn = document.getElementById("btn-disburse-simulation");

  emptyState.hidden = true;
  content.hidden = false;

  const statusMeta = {
    APROBADO: {
      label: "Aprobado",
      tone: "low",
      message: `Tu solicitud por ${formatCurrency(result.approvedAmount)} a ${result.termMonths} meses cumple los criterios de riesgo y capacidad de pago.`,
    },
    CONTRAOFERTA: {
      label: "Aprobado con contraoferta",
      tone: "medium",
      message: `El monto solicitado (${formatCurrency(result.requestedAmount)}) excede tu límite de riesgo o endeudamiento, pero puedes desembolsar hasta ${formatCurrency(result.approvedAmount)}.`,
    },
    NO_APROBADO: {
      label: "No aprobado",
      tone: "high",
      message:
        "Con estas condiciones se supera el límite de riesgo o endeudamiento. Intenta reducir el monto o ampliar el plazo.",
    },
  }[result.status];

  const toneClasses = getToneClasses(statusMeta.tone);
  badge.textContent = statusMeta.label;
  badge.className = `rounded-sm px-2.5 py-1 text-xs font-semibold ${toneClasses.badge}`;

  const scorePct = Math.round(((result.score - 300) / 550) * 100);
  scoreEl.textContent = `${result.score} / 850`;
  scoreBar.style.width = `${Math.min(Math.max(scorePct, 4), 100)}%`;
  scoreBar.className = `h-full rounded-full transition-all duration-300 ${toneClasses.bar}`;

  riskLabel.textContent = result.riskBand.label;
  pdEl.textContent = `Prob. de impago: ${formatPercent(result.pd)}`;
  approvedEl.textContent = result.approvedAmount > 0 ? formatCurrency(result.approvedAmount) : "—";
  installmentEl.textContent = result.monthlyInstallment > 0 ? formatCurrency(result.monthlyInstallment) : "—";
  rateEl.textContent = result.annualRate !== null ? `${formatPercent(result.annualRate)} EA` : "—";
  totalEl.textContent = result.totalPayment > 0 ? formatCurrency(result.totalPayment) : "—";

  messageEl.textContent = statusMeta.message;

  const canDisburse = result.status !== "NO_APROBADO" && result.approvedAmount > 0;
  disburseBox.hidden = !canDisburse;
  disburseBtn.disabled = !canDisburse || getActiveAccounts().length === 0;
}

/**
 * Tras desembolsar una simulación, la oferta ya se usó: se oculta el botón
 * para que no se pueda desembolsar dos veces la misma oferta.
 */
function closeUsedSimulation() {
  lastSimulation = null;
  document.getElementById("sim-disburse-box").hidden = true;
  document.getElementById("sim-message").textContent =
    "Oferta desembolsada. Vuelve a evaluar para simular un nuevo crédito.";
}

function refreshDisburseButton(button) {
  const hasActiveAccounts = getActiveAccounts().length > 0;
  if (button.id === "btn-disburse-preapproval") {
    button.disabled = !currentPreapproval?.eligible || !hasActiveAccounts;
  } else {
    button.disabled = !lastSimulation?.approvedAmount || !hasActiveAccounts;
  }
}

async function handleDisburse(offer, selectElement, triggerButton) {
  if (!offer || !offer.approvedAmount || offer.approvedAmount <= 0) {
    await showWarning("Oferta no disponible", "No hay un monto aprobado listo para desembolsar.");
    return;
  }

  const accountId = Number(selectElement?.value);
  if (!accountId) {
    await showWarning("Cuenta requerida", "Necesitas al menos una cuenta activa para recibir el desembolso.");
    return;
  }

  const selectedAccount = currentAccounts.find((a) => Number(a.id) === accountId);
  if (!selectedAccount) {
    await showError("Cuenta no encontrada", "Vuelve a seleccionar una cuenta válida.");
    return;
  }

  const accountLabel = getAccountLabel(selectedAccount);
  const confirmed = await confirmAction({
    title: "¿Confirmar desembolso del crédito?",
    html: `
      Se acreditarán <strong>${escapeHtml(formatCurrency(offer.approvedAmount))}</strong> en tu cuenta
      <strong>${escapeHtml(accountLabel)}</strong>.<br>
      Plazo: <strong>${escapeHtml(String(offer.termMonths))} meses</strong> · Cuota aprox.:
      <strong>${escapeHtml(formatCurrency(offer.monthlyInstallment))}</strong>.
    `,
    confirmText: "Sí, desembolsar",
    cancelText: "Cancelar",
  });

  if (!confirmed) return;

  const isSimulation = triggerButton.id === "btn-disburse-simulation";
  // Si el botón tiene una etiqueta aparte (el del preaprobado, con la flecha animada),
  // solo se cambia ese texto; si se cambiara todo el botón se borraría el ícono.
  const labelEl = triggerButton.querySelector("[data-btn-label]") || triggerButton;
  const originalText = labelEl.textContent;
  triggerButton.disabled = true;
  labelEl.textContent = "Desembolsando...";

  let result;
  try {
    result = await disburseCredit({
      userId: currentUser.id,
      accountId,
      amount: offer.approvedAmount,
      termMonths: offer.termMonths,
      annualRate: offer.annualRate,
      monthlyInstallment: offer.monthlyInstallment,
    });
  } catch (error) {
    labelEl.textContent = originalText;
    refreshDisburseButton(triggerButton);
    await showError("No pudimos desembolsar el crédito", error.message || "Inténtalo nuevamente en unos momentos.");
    return;
  }

  if (isSimulation) {
    closeUsedSimulation();
  }

  await showSuccess(
    "Desembolso exitoso",
    `Se acreditaron ${formatCurrency(result.summary.amount)} en tu cuenta ${accountLabel}. Nuevo saldo: ${formatCurrency(result.newBalance)}.`
  );

  // El desembolso ya quedó hecho: si falla la recarga, el error no debe decir que el desembolso falló.
  try {
    await loadUserCreditData();
  } catch {
    await showWarning("Datos sin actualizar", "El crédito se desembolsó, pero no pudimos recargar la página. Actualízala.");
  } finally {
    labelEl.textContent = originalText;
    refreshDisburseButton(triggerButton);
  }
}

async function loadUserCreditData() {
  const [user, accounts] = await Promise.all([getUserById(currentUser.id), getAccountsByUser(currentUser.id)]);

  currentUser = user;
  currentAccounts = accounts;

  const accountIds = accounts.map((a) => a.id);
  const transactions = await getTransactionsByAccounts(accountIds);

  currentPreapproval = evaluateAutoPreapproval(user, accounts, transactions);
  renderPreapprovalZone(currentPreapproval);
  populateAccountSelectors();
}

function handleSimulationSubmit(form) {
  return async (event) => {
    event.preventDefault();
    const formData = new FormData(form);

    try {
      lastSimulation = simulateCreditApplication({
        age: getSafeAge(currentUser.birthDate),
        monthlyIncome: Number(formData.get("monthlyIncome")),
        requestedAmount: Number(formData.get("requestedAmount")),
        termMonths: Number(formData.get("termMonths")),
        employmentYears: Number(formData.get("employmentYears")),
        homeOwnership: String(formData.get("homeOwnership")),
        purpose: String(formData.get("purpose")),
        hasPreviousDefault: formData.get("hasPreviousDefault") === "true",
        creditHistoryYears: Number(formData.get("creditHistoryYears")),
        // Los créditos ya desembolsados cuentan como deuda al calcular la capacidad de pago.
        existingMonthlyDebt: currentPreapproval?.existingMonthlyDebt ?? 0,
      });

      renderSimulationResult(lastSimulation);
      populateAccountSelectors();
    } catch (error) {
      await showWarning("Revisa los datos", error.message);
    }
  };
}

async function initCreditPage() {
  const session = requireAuth();
  if (!session) return;

  renderLayout({ activePage: "credit", user: session });
  currentUser = { id: session.id };

  try {
    await loadUserCreditData();
  } catch {
    await showError("Error al cargar créditos", "Verifica que el servidor local (JSON Server) esté encendido.");
    return;
  }

  const preapprovalBtn = document.getElementById("btn-disburse-preapproval");
  const preapprovalSelect = document.getElementById("preapproval-account-select");
  preapprovalBtn.addEventListener("click", () => {
    handleDisburse(currentPreapproval, preapprovalSelect, preapprovalBtn);
  });

  const form = document.getElementById("credit-simulator-form");
  form.addEventListener("submit", handleSimulationSubmit(form));

  const simDisburseBtn = document.getElementById("btn-disburse-simulation");
  const simSelect = document.getElementById("simulation-account-select");
  simDisburseBtn.addEventListener("click", () => {
    handleDisburse(lastSimulation, simSelect, simDisburseBtn);
  });
}

initCreditPage();
