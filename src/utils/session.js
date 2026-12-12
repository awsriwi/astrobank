// S1-08 · Responsable: David · Utilidades: sesión (guardar, leer y borrar)
// S1-09 · Responsable: Laura · Utilidades: sesión (requireAuth y logout)
// TODO: implementar según la guía (sección 4 · M1 y criterios de la sección 8.1 · Autenticación)
import { confirmAction } from "./alerts.js";

const SESSION_KEY = "astrobank.session";

/**
 * Lo que se guarda en la sesión: solo el id, el nombre y el rol. Nunca la contraseña.
 * @typedef {Pick<import("../api/users.api.js").User, "id" | "name" | "role">} SessionUser
 */

/**
 * Guarda la sesión en localStorage o sessionStorage (el equipo elige uno y lo documenta),
 * bajo una sola clave, por ejemplo "astrobank.session".
 *
 * @param {import("../api/users.api.js").User} user Usuario autenticado; de él se guardan solo id, name y role.
 * @returns {void}
 * @throws {Error} Si el navegador no deja escribir en el almacenamiento.
 */
export function saveSession(user) {
    const sessionData = {
        id: user.id,
        name: user.name,
        role: user.role,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
}

/**
 * Lee la sesión guardada. No lanza errores: si el dato está dañado, lo trata como sesión vacía.
 *
 * @returns {SessionUser | null} El usuario en sesión, o null si no hay sesión.
 */
export function getSession() {
    try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (!raw) return null;

        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.id || !parsed.name || !parsed.role) return null;

        return {
            id: parsed.id,
            name: parsed.name,
            role: parsed.role,
        };
    } catch {
        return null;
    }
}

/**
 * Borra la sesión guardada. No lanza errores.
 *
 * @returns {void}
 */
export function clearSession() {
    try {
        localStorage.removeItem(SESSION_KEY);
    } catch {
        // No lanza errores según la especificación
    }
}

/**
 * Protege una página interna: si no hay sesión, redirige a pages/login.html.
 * Se llama al principio de cada página interna, antes de pedir datos. No lanza errores.
 *
 * @returns {SessionUser | null} El usuario en sesión, o null si no había (ya redirigió y la página debe terminar).
 */
export function requireAuth() {
    throw new Error("TODO S1-09");
}

/**
 * Cierra la sesión con confirmación: pregunta con SweetAlert2 (confirmAction de alerts.js),
 * borra la sesión y redirige al login.
 *
 * @returns {Promise<boolean>} true si cerró la sesión; false si el usuario canceló.
 */
export async function logout() {
    throw new Error("TODO S1-09");
}

/*PROTECCIÓN DE RUTAS*/
export function requireAuth() {
    const user = getSession();

    /*verificar sesión activa*/
    if (!user) {
        location.replace("login.html");
        return null;
    }
    return user;
}

/* CERRAR SESIÓN*/
export async function logout() {
    const confirmed = await confirmAction({

        title: "¿Cerrar sesión?",

        html: "Tendrás que iniciar sesión nuevamente para acceder a tus cuentas.",

        confirmText: "Cerrar sesión",

        cancelText: "Cancelar"

    });

    /*Confirmar la cerrada de sesión*/
    if (!confirmed) return false;

    /*Si se confirma el cierre de sesión*/
    clearSession();
    location.replace("login.html");
    return true;
}