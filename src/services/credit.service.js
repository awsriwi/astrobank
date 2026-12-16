// Servicio de riesgo crediticio: preaprobado automático, simulación y desembolso.
// El modelo (red neuronal MLP) se entrenó en Kaggle y se importa como JSON estático: no usa fetch.

import modelData from "../data/credit-mlp.json";
import { getAccountById, updateAccount } from "../api/accounts.api.js";
import { createTransaction } from "../api/transactions.api.js";
import { calcAge } from "../utils/dates.js";

const CREDIT_TX_PREFIX = "Desembolso crédito";
const BASE_ANNUAL_RATE = 0.16;
const MAX_PD_APPROVAL = 0.35;
const MAX_DTI_RATIO = 0.35;
const MIN_LOAN_AMOUNT = 500000;
const AMOUNT_STEP = 100000;
const DEFAULT_TERM_MONTHS = 24;

function relu(x) {
  return x > 0 ? x : 0;
}

function sigmoid(x) {
  return 1 / (1 + Math.exp(-x));
}

/**
 * Una capa densa: cada neurona suma (peso × entrada) + sesgo y aplica la activación.
 * weights viene como [neuronas][entradas], igual que lo exporta el notebook de Kaggle.
 */
function denseForward(input, weights, bias, activation) {
  return weights.map((neuronWeights, i) => {
    let sum = bias[i];
    for (let j = 0; j < input.length; j++) {
      sum += neuronWeights[j] * input[j];
    }
    return activation === "relu" ? relu(sum) : sigmoid(sum);
  });
}

/**
 * Arma las 16 entradas en el mismo orden de modelData.features y las estandariza
 * como StandardScaler: (valor - media) / desviación.
 */
function buildFeatureVector(params) {
  const trm = modelData.trm_ref || 4000;
  const annualIncomeUsd = (params.monthlyIncome * 12) / trm;
  const loanAmntUsd = params.requestedAmount / trm;
  const loanPercentIncome = annualIncomeUsd > 0 ? loanAmntUsd / annualIncomeUsd : 1;

  const raw = [
    params.age,
    annualIncomeUsd,
    params.employmentYears,
    loanAmntUsd,
    loanPercentIncome,
    params.hasPreviousDefault ? 1 : 0,
    params.creditHistoryYears,
    params.homeOwnership === "RENT" ? 1 : 0,
    params.homeOwnership === "OWN" ? 1 : 0,
    params.homeOwnership === "MORTGAGE" ? 1 : 0,
    params.purpose === "PERSONAL" ? 1 : 0,
    params.purpose === "EDUCATION" ? 1 : 0,
    params.purpose === "MEDICAL" ? 1 : 0,
    params.purpose === "VENTURE" ? 1 : 0,
    params.purpose === "HOMEIMPROVEMENT" ? 1 : 0,
    params.purpose === "DEBTCONSOLIDATION" ? 1 : 0,
  ];

  return raw.map((val, i) => (val - modelData.scaler.mean[i]) / modelData.scaler.scale[i]);
}

/**
 * Probabilidad de impago (PD) entre 0 y 1 según la red neuronal.
 */
export function predictDefaultProbability(params) {
  let vector = buildFeatureVector(params);
  const layers = modelData.layers;

  for (let i = 0; i < layers.length; i++) {
    const isLast = i === layers.length - 1;
    vector = denseForward(vector, layers[i].weights, layers[i].bias, isLast ? "sigmoid" : "relu");
  }

  return vector[0];
}

/**
 * Convierte la PD en un puntaje tipo FICO: PD 0 → 850, PD 1 → 300.
 */
export function pdToFicoScore(pd) {
  const clamped = Math.min(Math.max(pd, 0), 1);
  return Math.round(850 - clamped * 550);
}

export function getRiskBand(pd) {
  if (pd <= 0.18) return { label: "Riesgo bajo", tone: "low" };
  if (pd <= MAX_PD_APPROVAL) return { label: "Riesgo moderado", tone: "medium" };
  return { label: "Riesgo alto", tone: "high" };
}

/**
 * Cuota fija mensual (sistema francés).
 */
export function calculateMonthlyInstallment(amount, annualRate, termMonths) {
  const r = annualRate / 12;
  if (r <= 0) return amount / termMonths;
  return (amount * (r * Math.pow(1 + r, termMonths))) / (Math.pow(1 + r, termMonths) - 1);
}

/**
 * Edad del usuario para el modelo. calcAge lanza error si la fecha falta o no es válida:
 * en ese caso se usa 25 años para no romper la página.
 */
export function getSafeAge(birthDate) {
  try {
    const age = calcAge(birthDate);
    return Number.isFinite(age) && age >= 18 ? age : 25;
  } catch {
    return 25;
  }
}

function isCreditDisbursement(tx) {
  return (tx.description || "").startsWith(CREDIT_TX_PREFIX);
}

/**
 * Ingreso mensual estimado: promedio por mes de los depósitos y transferencias recibidas,
 * sin contar los desembolsos de crédito (si no, cada crédito subiría el cupo del siguiente).
 */
function estimateMonthlyInflows(transactions) {
  const inflows = transactions.filter(
    (tx) => (tx.type === "deposit" || tx.type === "transfer_in") && !isCreditDisbursement(tx)
  );
  if (inflows.length === 0) return 0;

  const months = new Set(inflows.map((tx) => String(tx.date).slice(0, 7)));
  const total = inflows.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
  return Math.round(total / months.size);
}

/**
 * Zona 1: cupo preaprobado automático con los datos que ya tiene el usuario.
 */
export function evaluateAutoPreapproval(user, accounts, transactions) {
  const activeAccounts = accounts.filter((acc) => acc.status === "active");
  const totalBalance = activeAccounts.reduce((sum, acc) => sum + Number(acc.balance || 0), 0);

  const disbursedCredits = transactions.filter(isCreditDisbursement);
  const totalDisbursed = disbursedCredits.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
  // Cuota aproximada de los créditos ya desembolsados: el simulador la suma al endeudamiento (DTI).
  const existingMonthlyDebt =
    totalDisbursed > 0
      ? Math.round(calculateMonthlyInstallment(totalDisbursed, BASE_ANNUAL_RATE, DEFAULT_TERM_MONTHS))
      : 0;

  if (activeAccounts.length === 0) {
    return {
      eligible: false,
      status: "NO_DISPONIBLE",
      reason: "Necesitas al menos una cuenta activa para consultar o desembolsar un preaprobado.",
      approvedAmount: 0,
      maxApprovedAmount: 0,
      totalDisbursed,
      existingMonthlyDebt,
      disbursedCredits,
      estimatedMonthlyIncome: 1500000,
      totalBalance: 0,
      score: 300,
      pd: 1,
      riskBand: getRiskBand(1),
      annualRate: null,
      monthlyInstallment: 0,
      termMonths: DEFAULT_TERM_MONTHS,
    };
  }

  const baseBalance = Math.max(0, totalBalance - totalDisbursed);
  const estimatedMonthlyIncome = Math.max(
    estimateMonthlyInflows(transactions),
    Math.round(baseBalance * 0.6),
    1500000
  );
  const candidateAmount = Math.max(
    MIN_LOAN_AMOUNT,
    Math.round((estimatedMonthlyIncome * 4) / AMOUNT_STEP) * AMOUNT_STEP
  );
  const age = getSafeAge(user.birthDate);

  const simulation = simulateCreditApplication({
    age,
    monthlyIncome: estimatedMonthlyIncome,
    requestedAmount: candidateAmount,
    termMonths: DEFAULT_TERM_MONTHS,
    employmentYears: 2,
    homeOwnership: "RENT",
    purpose: "PERSONAL",
    hasPreviousDefault: false,
    creditHistoryYears: Math.max(1, Math.min(age - 18, 5)),
  });

  const maxApprovedAmount = simulation.approvedAmount;
  const remainingQuota = Math.max(0, maxApprovedAmount - totalDisbursed);
  const hasQuota = simulation.status !== "NO_APROBADO" && remainingQuota >= MIN_LOAN_AMOUNT;
  const adjustedInstallment =
    hasQuota && simulation.annualRate
      ? Math.round(calculateMonthlyInstallment(remainingQuota, simulation.annualRate, DEFAULT_TERM_MONTHS))
      : 0;

  let status = simulation.status;
  let reason = "";
  if (simulation.status === "NO_APROBADO") {
    reason = "Con tu perfil actual no hay un cupo preaprobado disponible. Puedes probar escenarios en el simulador.";
  } else if (remainingQuota < MIN_LOAN_AMOUNT) {
    status = "CUPO_USADO";
    reason = "Ya utilizaste tu cupo preaprobado disponible con los desembolsos registrados.";
  }

  return {
    eligible: hasQuota,
    status,
    reason,
    approvedAmount: hasQuota ? remainingQuota : 0,
    maxApprovedAmount,
    totalDisbursed,
    existingMonthlyDebt,
    disbursedCredits,
    estimatedMonthlyIncome,
    totalBalance,
    score: simulation.score,
    pd: simulation.pd,
    riskBand: simulation.riskBand,
    annualRate: simulation.annualRate,
    monthlyInstallment: adjustedInstallment,
    termMonths: DEFAULT_TERM_MONTHS,
  };
}

function buildResult(status, requestedAmount, approvedAmount, termMonths, check) {
  const approved = status !== "NO_APROBADO";
  return {
    status,
    requestedAmount,
    approvedAmount: approved ? approvedAmount : 0,
    termMonths,
    pd: check.pd,
    score: pdToFicoScore(check.pd),
    riskBand: getRiskBand(check.pd),
    annualRate: approved ? check.annualRate : null,
    monthlyInstallment: approved ? Math.round(check.monthlyInstallment) : 0,
    totalPayment: approved ? Math.round(check.monthlyInstallment * termMonths) : 0,
    dti: check.dti,
  };
}

/**
 * Zona 2: evalúa un escenario. Si el monto pedido no pasa, busca (búsqueda binaria)
 * el monto más alto que sí pasa y lo devuelve como contraoferta.
 * existingMonthlyDebt (opcional): cuotas de créditos que ya tiene; cuentan en el DTI.
 */
export function simulateCreditApplication(input) {
  const cleanRequested = Math.round(Number(input.requestedAmount));
  const cleanIncome = Math.round(Number(input.monthlyIncome));
  const cleanTerm = Number(input.termMonths);
  const existingMonthlyDebt = Math.max(0, Number(input.existingMonthlyDebt) || 0);

  if (!Number.isFinite(cleanRequested) || cleanRequested < MIN_LOAN_AMOUNT) {
    throw new Error("El monto mínimo para simular un crédito es de $ 500.000.");
  }
  if (!Number.isFinite(cleanIncome) || cleanIncome <= 0) {
    throw new Error("El ingreso mensual debe ser mayor a cero.");
  }
  if (!Number.isFinite(cleanTerm) || cleanTerm <= 0) {
    throw new Error("Selecciona un plazo válido en meses.");
  }

  const normalizedInput = {
    ...input,
    monthlyIncome: cleanIncome,
    requestedAmount: cleanRequested,
    termMonths: cleanTerm,
  };

  const evaluateAmount = (amount) => {
    const pd = predictDefaultProbability({ ...normalizedInput, requestedAmount: amount });
    const annualRate = BASE_ANNUAL_RATE + pd * 0.22;
    const monthlyInstallment = calculateMonthlyInstallment(amount, annualRate, cleanTerm);
    const dti = (monthlyInstallment + existingMonthlyDebt) / cleanIncome;
    const viable = pd <= MAX_PD_APPROVAL && dti <= MAX_DTI_RATIO;
    return { viable, pd, annualRate, monthlyInstallment, dti };
  };

  const direct = evaluateAmount(cleanRequested);
  if (direct.viable) {
    return buildResult("APROBADO", cleanRequested, cleanRequested, cleanTerm, direct);
  }

  // Si ni el monto mínimo pasa, no hay contraoferta posible.
  const minimum = evaluateAmount(MIN_LOAN_AMOUNT);
  if (!minimum.viable) {
    return buildResult("NO_APROBADO", cleanRequested, 0, cleanTerm, direct);
  }

  // low siempre es viable y high nunca lo es: se acercan hasta quedar a menos de un paso.
  let low = MIN_LOAN_AMOUNT;
  let high = cleanRequested;
  while (high - low > AMOUNT_STEP) {
    const mid = (low + high) / 2;
    if (evaluateAmount(mid).viable) {
      low = mid;
    } else {
      high = mid;
    }
  }

  // Se redondea hacia abajo a múltiplos de $ 100.000. La red no es perfectamente monótona:
  // si el redondeado no pasa, se ofrece el mínimo, que ya sabemos que sí pasa.
  const roundedAmount = Math.max(MIN_LOAN_AMOUNT, Math.floor(low / AMOUNT_STEP) * AMOUNT_STEP);
  const roundedCheck = evaluateAmount(roundedAmount);
  const offerAmount = roundedCheck.viable ? roundedAmount : MIN_LOAN_AMOUNT;
  const offerCheck = roundedCheck.viable ? roundedCheck : minimum;

  return buildResult("CONTRAOFERTA", cleanRequested, offerAmount, cleanTerm, offerCheck);
}

/**
 * Desembolsa el crédito: suma el monto al saldo (PATCH /accounts/:id)
 * y registra un depósito (POST /transactions) con el prefijo "Desembolso crédito".
 */
export async function disburseCredit({ userId, accountId, amount, termMonths, annualRate, monthlyInstallment }) {
  const cleanAmount = Math.round(Number(amount));
  if (!Number.isFinite(cleanAmount) || cleanAmount < MIN_LOAN_AMOUNT) {
    throw new Error("El monto a desembolsar no es válido.");
  }

  const account = await getAccountById(accountId);
  if (!account) {
    throw new Error("La cuenta destino no existe.");
  }
  if (Number(account.userId) !== Number(userId)) {
    throw new Error("No tienes permiso para desembolsar en esta cuenta.");
  }
  if (account.status !== "active") {
    throw new Error("La cuenta destino está bloqueada. Elige una cuenta activa.");
  }

  const newBalance = Math.round(Number(account.balance)) + cleanAmount;
  const updatedAccount = await updateAccount(account.id, { balance: newBalance });

  const ratePct = (Number(annualRate) * 100).toFixed(1);
  const description = `${CREDIT_TX_PREFIX} AstroBank (${termMonths} cuotas · ${ratePct}% EA)`;

  const transaction = await createTransaction({
    accountId: account.id,
    type: "deposit",
    amount: cleanAmount,
    description,
    targetAccount: null,
    transferId: null,
    balanceAfter: newBalance,
    date: new Date().toISOString(),
  });

  return {
    account: updatedAccount,
    transaction,
    newBalance,
    summary: { amount: cleanAmount, termMonths, annualRate, monthlyInstallment },
  };
}
