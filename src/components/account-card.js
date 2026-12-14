// S2-02, S2-03 · Responsable: Bryan · Componente: tarjeta de cuenta
// S2-04 · Responsable: David · Componente: estado de bloqueo de la cuenta
// TODO: implementar según la guía (sección 4 · M2 y M3 y criterios de la sección 8.1 · Dashboard y cuentas)

/**
 * Crea la tarjeta de una cuenta: tipo, número enmascarado, saldo y estado, con enlace a
 * pages/account.html?id=<id>. La usan dashboard.js y accounts.js.
 *
 * @param {import("../api/accounts.api.js").Account} account
 * @returns {HTMLElement} Un <article> listo para insertar en la página.
 * @throws {Error} Si falta algún dato de la cuenta (type, number, balance o status).
 */
export function createAccountCard(account) {
    throw new Error("TODO S2-02, S2-03");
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
    badge.className = isActive ?
        "inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800" :
        "inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800";

    return badge;
}