// S1-06, S1-07 · Responsable: Juan M · Servicio de autenticación: registro y validación de edad
// S1-08 · Responsable: David · Servicio de autenticación: inicio de sesión

import { findUserByEmail, findUserByDocument, createUser } from "../api/users.api.js";
import { validateRegisterData, isAdult } from "../utils/validators.js";
import { createHash } from "../utils/hash.js";

function createAuthError(code, message, details) {
  const error = new Error(message);
  error.code = code;
  if (details) error.details = details;
  return error;
}

export async function register(data) {
  const errors = validateRegisterData(data);
  if (Object.keys(errors).length > 0) {
    throw createAuthError("INVALID_DATA", "Revisa los campos del formulario.", errors);
  }

  if (!isAdult(data.birthDate)) {
    throw createAuthError(
      "UNDERAGE",
      "Debes tener al menos 18 años cumplidos para abrir una cuenta digital. Acércate a una oficina de AstroBank con tu representante legal."
    );
  }

  const normalizedEmail = data.email.trim().toLowerCase();
  const normalizedDocument = data.document.trim();

  const existingEmail = await findUserByEmail(normalizedEmail);
  if (existingEmail) {
    throw createAuthError("EMAIL_EXISTS", "Ya existe una cuenta registrada con este correo.");
  }

  const existingDocument = await findUserByDocument(normalizedDocument);
  if (existingDocument) {
    throw createAuthError("DOCUMENT_EXISTS", "Ya existe una cuenta registrada con este documento.");
  }

  const hashedPassword = createHash(data.password);

  const newUser = {
    name: data.name.trim(),
    document: normalizedDocument,
    birthDate: data.birthDate,
    email: normalizedEmail,
    phone: data.phone.trim(),
    password: hashedPassword,
    role: "client",
    createdAt: new Date().toISOString(),
  };

  return await createUser(newUser);
}

export async function login(email, password) {
  const user = await findUserByEmail(email.trim().toLowerCase());

  if (!user) {
    throw createAuthError("INVALID_CREDENTIALS", "Correo o contraseña incorrectos.");
  }

  const hashedPassword = createHash(password);

  if (user.password !== hashedPassword && user.password !== password) {
    throw createAuthError("INVALID_CREDENTIALS", "Correo o contraseña incorrectos.");
  }

  return user;
}