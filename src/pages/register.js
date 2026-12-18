// S1-06, S1-07 · Responsable: Juan M · Página: registro de usuario (pages/register.html)

import { register } from "../services/auth.service.js";
import { validateRegisterData } from "../utils/validators.js"; //los campos del formulario estén bien escritos
import { showSuccess, showError, showWarning } from "../utils/alerts.js";
import { renderLayout } from "../components/layout.js";

const FIELDS = ["name", "document", "birthDate", "email", "phone", "password", "confirmPassword"];

// Limpia todos los bordes rojos y mensajes de error anteriores antes de volver a validar
function clearFieldErrors() {
  for (const field of FIELDS) {
    const input = document.getElementById(field);           // La cajita de texto en register.html
    const errorEl = document.getElementById(`error-${field}`); // El texto de error debajo de esa cajita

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

// Pinta los bordes en rojo y muestra el mensaje de error debajo de cada campo que falló
function showFieldErrors(errors) {
  for (const field of FIELDS) {
    const message = errors[field]; // Busca si este campo específico trae un mensaje de error

    if (message) {
      const input = document.getElementById(field);
      const errorEl = document.getElementById(`error-${field}`);

      if (input) {
        input.classList.remove("border-line-strong"); 
        input.classList.add("border-error");          // Pone el borde rojo
      }

      if (errorEl) {
        errorEl.textContent = message;       // Escribe el motivo del error
        errorEl.classList.remove("hidden");  // Hace visible el mensaje en pantalla
      }
    }
  }
}

export async function initRegisterPage() {
  renderLayout({ activePage: "register" });

  // Agarra el formulario y el botón de enviar
  const form = document.getElementById("register-form");
  const submitBtn = document.getElementById("submit-btn");

  // Si por alguna razón no existen en el HTML, frena para evitar errores
  if (!form || !submitBtn) {
    return;
  }

  // Bloquea fechas futuras en el calendario de fecha de nacimiento (máximo = hoy)
  const birthDateInput = document.getElementById("birthDate");
  if (birthDateInput) {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0"); 
    const dd = String(now.getDate()).padStart(2, "0");      
    birthDateInput.max = `${yyyy}-${mm}-${dd}`;             
  }

  // "Crear cuenta"
  form.addEventListener("submit", async (event) => {
    event.preventDefault(); // Evita que el navegador recargue la página
    clearFieldErrors();     // Limpia errores rojos de intentos anteriores

    // Lee lo que el usuario escribió en cada cajita del formulario
    const formData = {
      name: document.getElementById("name").value,
      document: document.getElementById("document").value,
      birthDate: document.getElementById("birthDate").value,
      email: document.getElementById("email").value,
      phone: document.getElementById("phone").value,
      password: document.getElementById("password").value,
      confirmPassword: document.getElementById("confirmPassword").value,
    };

    // Valida formato de campos (correo, contraseñas iguales, etc.)
    const errors = validateRegisterData(formData);
    // Si hay al menos 1 error, los pinta en rojo en pantalla y frena sin llamar al service
    if (Object.keys(errors).length > 0) {
      showFieldErrors(errors);
      return;
    }

    // Desactiva el botón para evitar que el usuario haga doble clic mientras guarda
    submitBtn.disabled = true;
    submitBtn.textContent = "Creando cuenta...";

    try {
      // 6. [CONEXIÓN CON auth.service.js -> users.api.js -> db.json]
      // Envía los datos al service (sin confirmPassword) para crear el usuario en JSON Server
      await register({
        name: formData.name,
        document: formData.document,
        birthDate: formData.birthDate,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
      });

      // 7. [CONEXIÓN CON alerts.js y login.html] Muestra éxito y redirige a iniciar sesión
      await showSuccess(
        "¡Cuenta creada con éxito!",
        "Ya puedes iniciar sesión con tu correo y contraseña."
      );
      window.location.href = "/pages/login.html";
    } catch (error) {
      // 8. Si auth.service.js lanzó un error con código específico, marca el campo exacto y avisa
      if (error.code === "UNDERAGE") {
        showFieldErrors({ birthDate: "Debes ser mayor de 18 años para registrarte." });
        await showWarning("Registro solo para mayores de edad", error.message);
      } else if (error.code === "EMAIL_EXISTS") {
        showFieldErrors({ email: error.message });
        await showError("Correo ya registrado", error.message);
      } else if (error.code === "DOCUMENT_EXISTS") {
        showFieldErrors({ document: error.message });
        await showError("Documento ya registrado", error.message);
      } else {
        // Cualquier otro error (por ejemplo, JSON Server apagado)
        await showError(
          "No se pudo completar el registro",
          error.message || "Verifica que el servidor esté encendido e inténtalo de nuevo."
        );
      }
    } finally {
      // Pase lo que pase (éxito o error), vuelve a habilitar el botón
      submitBtn.disabled = false;
      submitBtn.textContent = "Crear cuenta";
    }
  });
}


initRegisterPage();