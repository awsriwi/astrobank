// S2-02, S2-03 · Responsable: Bryan · Componente: tarjeta de cuenta
// S2-04 · Responsable: David · Componente: estado de bloqueo de la cuenta

import { formatAccountType, formatCurrency, maskAccountNumber } from "../utils/format.js";

/**
 * Crea la tarjeta de una cuenta: tipo, número enmascarado, saldo y estado, con enlace a
 * pages/account.html?id=<id>. La usan dashboard.js y accounts.js.
 *
 * @param {import("../api/accounts.api.js").Account} account
 * @returns {HTMLElement} Un <article> listo para insertar en la página.
 * @throws {Error} Si falta algún dato de la cuenta (type, number, balance o status).
 */
export function createAccountCard(account) {
  if (!account.type || !account.number || typeof account.balance !== "number" || !account.status) {
    throw new Error("A la cuenta le faltan datos para mostrarla.");
  }

  const card = document.createElement("article");
  card.className = "flex flex-col gap-3 rounded-xl border border-border bg-surface p-5 shadow-info shadow-2xs";

  const header = document.createElement("div");
  header.className = "flex flex-wrap items-center justify-between gap-2";

  const title = document.createElement("h2");
  title.className = "text-lg";
  title.textContent = `Cuenta de ${formatAccountType(account.type)}`;
  header.append(title, createStatusBadge(account.status));

  const number = document.createElement("p");
  number.className = "text-sm text-muted";
  number.textContent = maskAccountNumber(account.number);

  const balance = document.createElement("p");
  balance.className = "text-2xl font-bold";
  balance.textContent = formatCurrency(account.balance);

  const link = document.createElement("a");
  link.href = `account.html?id=${account.id}`;
  link.className = "self-start text-sm font-semibold text-info hover:underline";
  link.textContent = "Ver detalle y movimientos";

  card.append(header, number, balance, link);
  return card;
}

/**
 * Crea la etiqueta del estado de una cuenta ("Activa" o "Bloqueada"), para la tarjeta y el detalle.
 *
 * @param {"active" | "blocked"} status
 * @returns {HTMLElement} Un <span> con el texto y el color del estado.
 * @throws {Error} Si el estado no es "active" ni "blocked".
 */
export function createStatusBadge(status) {
  if (status !== "active" && status !== "blocked") {
    throw new Error(`Estado de cuenta inválido: ${status}`);
  }

  const badge = document.createElement("span");
  const isActive = status === "active";

  badge.textContent = isActive ? "Activa" : "Bloqueada";
  badge.className = isActive
    ? "inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800"
    : "inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800";

  return badge;
}