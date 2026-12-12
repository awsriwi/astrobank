// S1-08 · Responsable: David · Página: inicio de sesión (pages/login.html)
import Swal from "sweetalert2";
import { login } from "../services/auth.service.js";
import { saveSession, getSession } from "../utils/session.js";
import { showError, showSuccess } from "../utils/alerts.js";
import { renderLayout } from "../components/layout.js";

async function notifyError(title, text) {
    try {
        await showError(title, text);
    } catch {
        await Swal.fire({ icon: "error", title, text });
    }
}

async function notifySuccess(title, text) {
    try {
        await showSuccess(title, text);
    } catch {
        await Swal.fire({ icon: "success", title, text, timer: 1400, showConfirmButton: false });
    }
}

/**
 * Arranca pages/login.html. Cuando esté implementada, se llama al final de este archivo.
 *
 * Qué hace:
 * - Valida el formulario (correo y contraseña) antes de enviarlo.
 * - Autentica con login() de auth.service.js y guarda la sesión con saveSession() de session.js.
 * - Si todo sale bien, lleva a pages/dashboard.html.
 *
 * Errores que maneja con try/catch y alerts.js (no los lanza hacia afuera):
 * - Credenciales incorrectas: muestra el error con SweetAlert2 y no da acceso.
 * - Backend sin conexión: muestra el error y deja intentar de nuevo.
 *
 * @returns {Promise<void>}
 */
export async function initLoginPage() {
    if (getSession()) {
        window.location.href = "/pages/dashboard.html";
        return;
    }
    renderLayout({
        activePage: "login"
    });

    const form = document.getElementById("login-form");
    if (!form) return;

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("email")?.value.trim() || "";
        const password = document.getElementById("password")?.value || "";

        if (!email || !password) {
            await notifyError("Campos incompletos", "Ingresa tu correo electrónico y contraseña.");
            return;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;

        try {
            const user = await login(email, password);
            saveSession(user);
            await notifySuccess(`¡Bienvenido, ${user.name}!`, "Sesión iniciada correctamente.");
            window.location.href = "/pages/dashboard.html";
        } catch (error) {
            if (error.code === "INVALID_CREDENTIALS") {
                await notifyError("Credenciales incorrectas", error.message);
            } else {
                await notifyError(
                    "Backend sin conexión",
                    "No se pudo conectar con el servidor. Verifica que JSON Server esté activo e intenta de nuevo."
                );
            }
        } finally {
            if (submitBtn) submitBtn.disabled = false;
        }
    });
}

initLoginPage();