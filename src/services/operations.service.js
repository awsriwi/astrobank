// S2-05 a S2-07 · Responsable: Juan M · Servicio de operaciones: validación de montos, depósito y retiro
// S2-08 y S2-09 · Responsable: David · Servicio de operaciones: transferencias propias y a terceros

import { getAccountById, findAccountByNumber, updateAccount } from "../api/accounts.api.js";
import { createTransaction } from "../api/transactions.api.js";

/**
 * Resultado de una operación exitosa: sirve para refrescar la interfaz y armar el comprobante.
 * @typedef {Object} OperationResult
 * @property {import("../api/accounts.api.js").Account[]} accounts Cuentas involucradas, con el saldo ya actualizado.
 * @property {import("../api/transactions.api.js").Transaction[]} transactions Movimientos creados (dos en una transferencia).
 */

/**
 * Convierte y valida el monto que escribió el usuario.
 * El equipo decide si acepta decimales (la guía pide probar ese caso límite).
 *
 * @param {string | number} value
 * @returns {number} El monto como número, mayor a 0.
 * @throws {Error} Si está vacío, no es numérico, es negativo o es cero.
 */
export function parseAmount(value) {
  if (value === null || value === undefined) {
    throw new Error("Campo invalido");
  } else {
    const valueNormalizada = String(value).trim();
    if (valueNormalizada == "") {
      throw new Error("Ingresa un monto valido");
    }
    const valueReal = Number(valueNormalizada);
    if (!Number.isFinite(valueReal)) {
      throw new Error("El valor ingresado es invalido");
    } else if (valueReal <= 0) {
      throw new Error("El monto debe ser mayor a 0");
    } else if (!Number.isInteger(valueReal)) {
      throw new Error("No se permiten decimales");
    }
    return valueReal;
  }
}

/**
 * Deposita en una cuenta propia: suma al saldo y registra un movimiento "deposit".
 *
 * @param {Object} params
 * @param {number} params.accountId
 * @param {number} params.amount Monto ya validado con parseAmount.
 * @param {string} [params.description]
 * @returns {Promise<OperationResult>}
 * @throws {Error} Si la cuenta no existe o está bloqueada.
 * @throws {Error} Si falla alguna petición al backend.
 */
export async function deposit({ accountId, amount, description = "" }) {
  // 1. Validar el monto usando tu propia función parseAmount
  const validAmount = parseAmount(amount);

  // 2. Traer la cuenta actualizada desde JSON Server
  const account = await getAccountById(accountId);

  // 3. Revisar que la cuenta esté activa
  if (account.status !== "active") {
    throw new Error("No puedes depositar en una cuenta bloqueada.");
  }

  // 4. Sumar el monto al saldo actual y guardarlo en el backend
  const newBalance = account.balance + validAmount;
  const updatedAccount = await updateAccount(account.id, {
    balance: newBalance,
  });

  // 5. Preparar la descripción (si el usuario no escribió nada, ponemos "Depósito")
  let finalDescription = description.trim();
  if (finalDescription === "") {
    finalDescription = "Depósito";
  }

  // 6. Registrar el movimiento en la colección transactions
  const transaction = await createTransaction({
    accountId: account.id,
    type: "deposit",
    amount: validAmount,
    description: finalDescription,
    targetAccount: null,
    transferId: null,
    balanceAfter: newBalance,
    date: new Date().toISOString(),
  });

  // 7. Devolver la cuenta actualizada y el movimiento para el comprobante
  return {
    account: updatedAccount,
    transaction: transaction,
  };
}

/**
 * Retira de una cuenta propia: resta del saldo y registra un movimiento "withdrawal".
 *
 * @param {Object} params
 * @param {number} params.accountId
 * @param {number} params.amount Monto ya validado con parseAmount.
 * @param {string} [params.description]
 * @returns {Promise<OperationResult>}
 * @throws {Error} Si la cuenta no existe o está bloqueada.
 * @throws {Error} Si el monto supera el saldo disponible.
 * @throws {Error} Si falla alguna petición al backend.
 */
export async function withdraw({ accountId, amount, description = "" }) {
  // 1. Validar el monto con parseAmount
  const validAmount = parseAmount(amount);

  // 2. Traer la cuenta actualizada desde JSON Server
  const account = await getAccountById(accountId);

  // 3. Revisar que la cuenta esté activa
  if (account.status !== "active") {
    throw new Error("No puedes retirar de una cuenta bloqueada.");
  }

  // 4. Revisar que el saldo sea suficiente
  if (validAmount > account.balance) {
    throw new Error("Saldo insuficiente para realizar el retiro.");
  }

  // 5. Restar el monto al saldo actual y guardarlo en el backend
  const newBalance = account.balance - validAmount;
  const updatedAccount = await updateAccount(account.id, {
    balance: newBalance,
  });

  // 6. Preparar la descripción (si está vacía, ponemos "Retiro")
  let finalDescription = description.trim();
  if (finalDescription === "") {
    finalDescription = "Retiro";
  }

  // 7. Registrar el movimiento en la colección transactions
  const transaction = await createTransaction({
    accountId: account.id,
    type: "withdrawal",
    amount: validAmount,
    description: finalDescription,
    targetAccount: null,
    transferId: null,
    balanceAfter: newBalance,
    date: new Date().toISOString(),
  });

  // 8. Devolver la cuenta actualizada y el movimiento para el comprobante
  return {
    account: updatedAccount,
    transaction: transaction,
  };
}

/**
 * Transfiere entre dos cuentas del mismo usuario: registra "transfer_out" en el origen
 * y "transfer_in" en el destino, con el mismo transferId.
 * JSON Server no tiene transacciones atómicas (PATCH del origen, PATCH del destino y POST de
 * los movimientos son peticiones separadas): si una falla hay que revertir o informar,
 * y explicar en el README cómo se resolvió.
 *
 * @param {Object} params
 * @param {number} params.fromAccountId
 * @param {number} params.toAccountId
 * @param {number} params.amount Monto ya validado con parseAmount.
 * @param {string} [params.description]
 * @returns {Promise<OperationResult>}
 * @throws {Error} Si el origen y el destino son la misma cuenta.
 * @throws {Error} Si alguna de las cuentas no existe o está bloqueada.
 * @throws {Error} Si el monto supera el saldo disponible del origen.
 * @throws {Error} Si falla alguna petición al backend (ver la nota sobre atomicidad).
 */
export async function transferBetweenOwnAccounts({ fromAccountId, toAccountId, amount, description }) {
  if (!fromAccountId || !toAccountId) {
    throw new Error("Debes seleccionar la cuenta de origen y la cuenta de destino.");
  }

  const [fromAccount, toAccount] = await Promise.all([
    getAccountById(Number(fromAccountId)),
    getAccountById(Number(toAccountId)),
  ]);

  if (!fromAccount || !toAccount) {
    throw new Error("Una de las cuentas seleccionadas no existe.");
  }
  if (fromAccount.id === toAccount.id) {
    throw new Error("No puedes transferir a la misma cuenta de origen.");
  }
  if (fromAccount.status === "blocked") {
    throw new Error(`La cuenta origen (${fromAccount.number}) está bloqueada y no puede operar.`);
  }
  if (toAccount.status === "blocked") {
    throw new Error(`La cuenta destino (${toAccount.number}) está bloqueada y no puede recibir transferencias.`);
  }
  if (typeof amount !== "number" || Number.isNaN(amount) || amount <= 0) {
    throw new Error("El monto a transferir debe ser mayor a 0.");
  }
  if (amount > fromAccount.balance) {
    throw new Error("Saldo insuficiente en la cuenta origen.");
  }

  const transferId = `TRF-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const now = new Date().toISOString();
  const newFromBalance = fromAccount.balance - amount;
  const newToBalance = toAccount.balance + amount;
  const cleanDescription = description?.trim() || "";

  let updatedFrom = null;
  let updatedTo = null;

  try {
    updatedFrom = await updateAccount(fromAccount.id, { balance: newFromBalance });
    updatedTo = await updateAccount(toAccount.id, { balance: newToBalance });

    const txOut = await createTransaction({
      accountId: fromAccount.id,
      type: "transfer_out",
      amount,
      description: cleanDescription || `Transferencia enviada a ${toAccount.number}`,
      targetAccount: toAccount.number,
      transferId,
      balanceAfter: newFromBalance,
      date: now,
    });

    const txIn = await createTransaction({
      accountId: toAccount.id,
      type: "transfer_in",
      amount,
      description: cleanDescription || `Transferencia recibida de ${fromAccount.number}`,
      targetAccount: fromAccount.number,
      transferId,
      balanceAfter: newToBalance,
      date: now,
    });

    return {
      accounts: [updatedFrom, updatedTo],
      transactions: [txOut, txIn],
    };
  } catch (error) {
    try {
      if (updatedFrom) {
        await updateAccount(fromAccount.id, { balance: fromAccount.balance });
      }
      if (updatedTo) {
        await updateAccount(toAccount.id, { balance: toAccount.balance });
      }
    } catch {
      throw new Error(
        "Error crítico de conexión: la transferencia quedó a medias y no se pudo revertir automáticamente."
      );
    }
    throw new Error(error.message || "No se pudo completar la transferencia. Los saldos fueron revertidos.");
  }
}

/**
 * Transfiere a la cuenta de otra persona, buscándola por su número.
 * Registra los mismos movimientos y tiene la misma nota de atomicidad que transferBetweenOwnAccounts.
 *
 * @param {Object} params
 * @param {number} params.fromAccountId
 * @param {string} params.targetNumber Número de la cuenta destino.
 * @param {number} params.amount Monto ya validado con parseAmount.
 * @param {string} [params.description]
 * @returns {Promise<OperationResult>}
 * @throws {Error} Si no existe una cuenta con ese número (con un mensaje claro para el usuario).
 * @throws {Error} Si el destino es la misma cuenta de origen.
 * @throws {Error} Si alguna de las cuentas está bloqueada.
 * @throws {Error} Si el monto supera el saldo disponible del origen.
 * @throws {Error} Si falla alguna petición al backend.
 */
export async function transferToThirdParty({ fromAccountId, targetNumber, amount, description }) {
  const cleanNumber = String(targetNumber ?? "").trim();

  if (!fromAccountId) {
    throw new Error("Seleccionar la cuenta de origen.");
  }
  if (!cleanNumber) {
    throw new Error("Ingresar número de cuenta destino.");
  }

  const [fromAccount, toAccount] = await Promise.all([
    getAccountById(Number(fromAccountId)),
    findAccountByNumber(cleanNumber),
  ]);

  if (!fromAccount) {
    throw new Error("Cuenta de origen seleccionada no existe.");
  }
  if (!toAccount) {
    throw new Error(`No existe ninguna cuenta AstroBank con el número "${cleanNumber}".`);
  }
  if (fromAccount.id === toAccount.id) {
    throw new Error("No puedes transferir a terceros hacia tu misma cuenta de origen.");
  }
  if (fromAccount.status === "blocked") {
    throw new Error(`La cuenta origen (${fromAccount.number}) está bloqueada y no puede operar.`);
  }
  if (toAccount.status === "blocked") {
    throw new Error(`La cuenta destino (${toAccount.number}) está bloqueada y no puede recibir transferencias.`);
  }
  if (typeof amount !== "number" || Number.isNaN(amount) || amount <= 0) {
    throw new Error("El monto a transferir debe ser mayor a 0.");
  }
  if (amount > fromAccount.balance) {
    throw new Error("Saldo insuficiente en la cuenta origen.");
  }

  const transferId = `TRF-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const now = new Date().toISOString();
  const newFromBalance = fromAccount.balance - amount;
  const newToBalance = toAccount.balance + amount;
  const cleanDescription = description?.trim() || "";

  let updatedFrom = null;
  let updatedTo = null;

  try {
    updatedFrom = await updateAccount(fromAccount.id, { balance: newFromBalance });
    updatedTo = await updateAccount(toAccount.id, { balance: newToBalance });

    const txOut = await createTransaction({
      accountId: fromAccount.id,
      type: "transfer_out",
      amount,
      description: cleanDescription || `Transferencia enviada a ${toAccount.number}`,
      targetAccount: toAccount.number,
      transferId,
      balanceAfter: newFromBalance,
      date: now,
    });

    const txIn = await createTransaction({
      accountId: toAccount.id,
      type: "transfer_in",
      amount,
      description: cleanDescription || `Transferencia recibida de ${fromAccount.number}`,
      targetAccount: fromAccount.number,
      transferId,
      balanceAfter: newToBalance,
      date: now,
    });

    return {
      accounts: [updatedFrom, updatedTo],
      transactions: [txOut, txIn],
    };
  } catch (error) {
    try {
      if (updatedFrom) {
        await updateAccount(fromAccount.id, { balance: fromAccount.balance });
      }
      if (updatedTo) {
        await updateAccount(toAccount.id, { balance: toAccount.balance });
      }
    } catch {
      throw new Error(
        "Error crítico de conexión: la transferencia quedó a medias y no se pudo revertir automáticamente."
      );
    }
    throw new Error(error.message || "No se pudo completar la transferencia. Los saldos fueron revertidos.");
  }
}