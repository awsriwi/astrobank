// S2-10 · Responsable: Laura · Componente: fila de movimiento (formato de moneda y color por tipo)
// TODO: implementar según la guía (sección 4 · M5 y criterios de la sección 8.1 · Historial y perfil)

/* importar funciones de formato de moneda y fechas*/
import { formatCurrency, formatTransactionType } from "../utils/format.js";

import { formatDate } from "../utils/dates.js";


/* Identificación de ingreo o egreso segpun moviento*/
export function isIncome(type) {
  if (type === "deposit" || type === "transfer_in") {
    return true;
  }

  if (type === "withdrawal" || type === "transfer_out") {
    return false;
  }

  throw new Error("Tipo de movimiento inválido");
}

/* Creación de la fila de tablas de movimientos*/
export function createTransactionRow(transaction) {
  const income = isIncome(transaction.type);
  const sign = income ? "+" : "-";
  const color = income ? "text-success" : "text-danger";

  const row = document.createElement("tr");
  row.className = "hover:bg-primary/30 transition";
  /* COLUMNA 1: FECHA */
    const date = document.createElement("td");
    date.className = "px-4 py-4 text-muted whitespace-nowrap";
    date.textContent = formatDate(transaction.date);
  /* COLUMNA 2: DESCRIPCIÓN */
    const description = document.createElement("td");
    description.className = "px-4 py-4";
    description.textContent = transaction.description;
  /* COLUMNA 3: TIPO DE MOVIMIENTO */
    const type = document.createElement("td");
    type.className = "px-4 py-4";
    /* Etiqueta de tipo de movimiento */
    const typeLabel = document.createElement("span");
    typeLabel.className = "bg-primary rounded-sm px-3 py-1 text-xs";
    typeLabel.textContent = formatTransactionType(transaction.type);
    type.appendChild(typeLabel);
  /* COLUMNA 4: MONTO */
    const amount = document.createElement("td");
    amount.className = `px-4 py-4 text-right font-semibold whitespace-nowrap tabular-nums ${color}`;
    amount.textContent = `${sign}${formatCurrency(transaction.amount)}`;

  row.append(date, description, type, amount);
  return row;
}