// S1-06, S1-07 · Responsable: Juan M · Página: registro de usuario (pages/register.html)

import Swal from "sweetalert2";
import { register } from "../services/auth.service.js";
import { validateRegisterData } from "../utils/validators.js";
import { showSuccess, showError, showWarning } from "../utils/alerts.js";
import { renderLayout } from "../components/layout.js";


const FIELDS = ["name", "document", "birthDate", "email", "phone", "password", "confirmPassword"];

async function notifySuccess(title, text) {
  try {
    await showSuccess(title, text);
  } catch {
    await Swal.fire({ icon: "success", title, text });
  }
}

async function notifyError(title, text) {
  try {
    await showError(title, text);
  } catch {
    await Swal.fire({ icon: "error", title, text });
  }
}

async function notifyWarning(title, text) {
  try {
    await showWarning(title, text);
  } catch {
    await Swal.fire({ icon: "warning", title, text });
  }
}

function clearFieldErrors() {
  for (const field of FIELDS) {
    const input = document.getElementById(field);
    const errorEl = document.getElementById(`error-${field}`);

    if (input) {
      input.classList.remove("border-error");
      input.classList.add("border-line-strong");
    }
    if (errorEl) {
      errorEl.textContent = "";
      errorEl.classList.add("hidden");
    }
  }
}

function showFieldErrors(errors) {
  for (const [field, message] of Object.entries(errors)) {
    const input = document.getElementById(field);
    const errorEl = document.getElementById(`error-${field}`);

    if (input) {
      input.classList.remove("border-line-strong");
      input.classList.add("border-error");
    }
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.remove("hidden");
    }
  }
}

/**
 * Arranca pages/register.html.
 *
 * @returns {Promise<void>}
 */
export async function initRegisterPage() {
  renderLayout({
    activePage: "register"
  });
  
  const form = document.getElementById("register-form");
  const submitBtn = document.getElementById("submit-btn");

  if (!form || !submitBtn) return;

  const birthDateInput = document.getElementById("birthDate");
  if (birthDateInput) {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    birthDateInput.max = `${yyyy}-${mm}-${dd}`;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFieldErrors();

    const formData = {
      name: document.getElementById("name").value,
      document: document.getElementById("document").value,
      birthDate: document.getElementById("birthDate").value,
      email: document.getElementById("email").value,
      phone: document.getElementById("phone").value,
      password: document.getElementById("password").value,
      confirmPassword: document.getElementById("confirmPassword").value,
    };

    const errors = validateRegisterData(formData);
    if (Object.keys(errors).length > 0) {
      showFieldErrors(errors);
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Creando cuenta...";

    try {
      await register({
        name: formData.name,
        document: formData.document,
        birthDate: formData.birthDate,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
      });

      await notifySuccess(
        "¡Cuenta creada con éxito!",
        "Ya puedes iniciar sesión con tu correo y contraseña."
      );
      window.location.href = "/pages/login.html";
    } catch (error) {
      if (error.code === "UNDERAGE") {
        showFieldErrors({ birthDate: "Debes ser mayor de 18 años para registrarte." });
        await notifyWarning("Registro solo para mayores de edad", error.message);
      } else if (error.code === "EMAIL_EXISTS") {
        showFieldErrors({ email: error.message });
        await notifyError("Correo ya registrado", error.message);
      } else if (error.code === "DOCUMENT_EXISTS") {
        showFieldErrors({ document: error.message });
        await notifyError("Documento ya registrado", error.message);
      } else if (error.code === "INVALID_DATA" && error.details) {
        showFieldErrors(error.details);
      } else {
        await notifyError(
          "No se pudo completar el registro",
          "Verifica que el servidor esté encendido e inténtalo de nuevo."
        );
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Crear cuenta";
    }
  });
}

initRegisterPage();