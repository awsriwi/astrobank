# AstroBank: plan de trabajo del equipo

Prototipo académico de banca en línea, inspirado visualmente en RappiCard, según la guía del proyecto:
https://gist.github.com/Janner-GP/6d7c1f1aeb840681c319d685b6f4dcb3

| | |
|---|---|
| **Líder del proyecto** | Bryan |
| **Equipo** | Laura · Juan M · David · Bryan |
| **Sprint 1** | Viernes 4 a martes 8 de diciembre. El 8 es festivo, así que cerramos el **lunes 7 en la noche**. |
| **Sprint 2 (entrega final)** | Miércoles 9 a miércoles 16 de diciembre |
| **Clave en Jira** | `AST` |
| **Flujo de Git** | Gitflow: ramas, commits y comandos en [GIT.md](GIT.md) |
| **Guías paso a paso** | Qué hacer y cómo, tarjeta por tarjeta: [guias/](guias/README.md) |

> **Pendiente:** la guía pide 3 sprints y nosotros tenemos 2. Bryan lo confirma con Janner. Si exige 3, el Sprint 2 se parte en dos: el **bloque A** (9 al 11 de diciembre) pasa a ser el Sprint 2 y el **bloque B** (14 al 16 de diciembre), el Sprint 3. Las tareas no cambian.

---

## Resumen: quién hace qué

| Persona | Rol | Sprint 1 | Sprint 2 | Puntos (S1 / S2) |
|---|---|---|---|---|
| **Bryan** | Líder del proyecto | Base técnica y capa de API | Cuentas, README final y video | 6 / 10 |
| **Laura** | Marca e interfaz | Guía de marca, layout y protección de rutas | Dashboard e Historial | 7 / 10 |
| **Juan M** | Registro y operaciones | Registro y validación de edad | Depósito, retiro y Perfil | 7 / 11 |
| **David** | Datos y transferencias | `db.json` y login | Bloqueo de cuentas y transferencias | 6 / 10 |

Bryan tiene menos puntos en el Sprint 2 porque liderar también toma tiempo.

---

## Bryan: líder del proyecto, base técnica y Cuentas

Paso a paso: [guias/BRYAN.md](guias/BRYAN.md).

**Como líder**
- Confirma con Janner si aceptamos 2 sprints.
- Crea el espacio en Jira e invita a los cuatro y al docente.
- Dirige el Planning del viernes 4 en la mañana.
- Dirige la daily de 10 minutos todos los días, a la hora que él fije.
- Revisa el tablero cada día y desbloquea a quien esté atascado.
- Toma las decisiones técnicas (versiones, estructura, contrato de datos) y las deja anotadas en el README.
- Revisa los PR que tocan `src/config.js` o `src/api/`. Los demás PR los revisan las parejas.
- Crea las ramas `release/` al cierre de cada sprint y las fusiona en `main` (ver [GIT.md](GIT.md)).
- Cierra cada sprint con la demo interna, la retrospectiva, el documento de retrospectiva y la captura del tablero.
- Es el único contacto del equipo con el docente.

**Código**
- **Sprint 1**
  - S1-01, configuración del repositorio. **Debe estar subida antes del mediodía del viernes 4**, porque desbloquea a todos.
  - S1-03, capa de API (`src/config.js` y `src/api/`) y utilidades.
- **Sprint 2**
  - S2-02, listado y detalle de cuentas (bloque A).
  - S2-03, abrir cuenta (bloque A).
  - S2-15, README final: consolida las secciones que escribe cada uno (bloque B).
  - S2-17, video: guion, recorrido por Jira y edición. Cada uno graba su propio flujo (bloque B).

## Laura: marca, interfaz base, Dashboard e Historial

Paso a paso: [guias/LAURA.md](guias/LAURA.md).

- **Sprint 1**
  - S1-04, guía de marca y tokens de Tailwind (viernes 4).
  - S1-05, layout responsive y funciones auxiliares para SweetAlert2 y Animate.css.
  - S1-09, protección de rutas y cierre de sesión (lunes 7).
- **Sprint 2**
  - S2-01, dashboard con los últimos 5 movimientos y los accesos rápidos (bloque A). Si el dashboard v1 (S1-10) no se terminó en el Sprint 1, también le corresponde.
  - S2-10, tabla del historial (bloque A).
  - S2-11, filtros combinables (bloque A).
  - S2-12, paginación (bloque B).
- **Además**
  - Cuida que todas las pantallas usen la misma paleta y tipografía.
  - Escribe la sección de guía de marca del README (entregable E5).

## Juan M: registro, operaciones básicas y Perfil

Paso a paso: [guias/JUAN-M.md](guias/JUAN-M.md).

- **Sprint 1**
  - S1-06, registro.
  - S1-07, validación de mayoría de edad.
- **Sprint 2**
  - S2-05, base de operaciones. **Es lo primero del miércoles 9**, porque desbloquea a David.
  - S2-06, depósito (bloque A).
  - S2-07, retiro (bloque A).
  - S2-13, ver y editar perfil (bloque B).
  - S2-14, cambio de contraseña (bloque B).
- **Además**
  - Prepara los casos de prueba de edad: alguien que cumple 18 hoy y alguien que los cumple mañana.
  - Prepara los casos de montos inválidos.

## David: datos, sesión y transferencias

Paso a paso: [guias/DAVID.md](guias/DAVID.md).

- **Sprint 1**
  - S1-02, `db/db.json` semilla y contrato de datos (viernes 4).
  - S1-08, login y sesión.
- **Sprint 2**
  - S2-04, bloquear y desbloquear cuentas. Lo hace el miércoles 9, porque las operaciones lo necesitan.
  - S2-08, transferencia entre cuentas propias (bloque A, desde el jueves 10).
  - S2-09, transferencia a terceros (bloque B).
- **Además**
  - Es el dueño de `db/db.json`: **solo él modifica la semilla** y los demás le piden los cambios. Así evitamos conflictos en Git.
  - Escribe la sección del README que explica cómo resolvimos las transferencias sin transacciones atómicas.

## Lo que hacemos los cuatro

- QA cruzado (S2-16) el lunes 14 y el martes 15.
- Revisión de PR en parejas fijas: **Laura con Juan M** y **David con Bryan**.
- Cada uno escribe la sección del README de su módulo.
- Cada uno graba su flujo para el video.
- Cada uno mueve sus tarjetas en Jira el mismo día en que cambian de estado.

---

## Backlog del Sprint 1 (4 al 8 de diciembre)

**Objetivo:** que una persona pueda registrarse (y que el sistema rechace a los menores de edad), iniciar sesión y entrar a una zona protegida con la marca AstroBank aplicada.

| ID | Historia | Épica | Pts | Responsable | Depende de |
|---|---|---|---|---|---|
| S1-01 | Repositorio, estructura de carpetas, `package.json` con versiones fijas y scripts (`api`, `dev`, `reset`), Tailwind | E0 | 3 | Bryan | — |
| S1-02 | `db/db.json` semilla coherente (3 usuarios, 5 cuentas, 15 movimientos) y contrato de datos | E0 | 3 | David | — |
| S1-03 | `src/config.js`, capa de API (`src/api/`) y utilidades (formato de moneda, enmascarar el número de cuenta, fechas) | E0 | 3 | Bryan | S1-01, S1-02 |
| S1-04 | Guía de marca AstroBank (paleta, tipografía, logo propio, tono) y tokens en Tailwind | E0 | 2 | Laura | S1-01 |
| S1-05 | Layout responsive y funciones auxiliares para SweetAlert2 y Animate.css | E0 | 3 | Laura | S1-04 |
| S1-06 | Registro con validaciones y correo/documento únicos | M1 | 5 | Juan M | S1-03 |
| S1-07 | Mayoría de edad y mensaje de "oficina más cercana" | M1 | 2 | Juan M | S1-06 |
| S1-08 | Login contra JSON Server y sesión (sin guardar la contraseña) | M1 | 3 | David | S1-03 |
| S1-09 | Protección de rutas y cierre de sesión con confirmación | M1 | 2 | Laura | S1-08 |
| S1-10 ⭐ | *Opcional:* dashboard v1 con saludo, saldo total y tarjetas de cuentas | M2 | 3 | El primero que se libere | S1-03, S1-09 |

## Backlog del Sprint 2 (9 al 16 de diciembre)

**Objetivo:** que el cliente pueda gestionar sus cuentas, mover dinero con validaciones y consultar su historial, y que la entrega quede completa.

| ID | Historia | Épica | Pts | Responsable | Bloque | Depende de |
|---|---|---|---|---|---|---|
| S2-01 | Dashboard: últimos 5 movimientos y accesos rápidos | M2 | 2 | Laura | A | S1-10 |
| S2-02 | Listado de cuentas y detalle con sus movimientos | M3 | 3 | Bryan | A | — |
| S2-03 | Abrir cuenta: número único, saldo 0, estado `active` | M3 | 3 | Bryan | A | — |
| S2-04 | Bloquear y desbloquear cuenta con confirmación | M3 | 2 | David | A | — |
| S2-05 | Base de operaciones: validación de montos, resumen y comprobante reutilizables | M4 | 3 | Juan M | A | S2-04 |
| S2-06 | Depósito | M4 | 2 | Juan M | A | S2-05 |
| S2-07 | Retiro | M4 | 2 | Juan M | A | S2-05 |
| S2-08 | Transferencia entre cuentas propias | M4 | 3 | David | A | S2-05 |
| S2-09 | Transferencia a terceros: búsqueda por número, errores y reversión si falla un paso | M4 | 5 | David | B | S2-08 |
| S2-10 | Historial: tabla con formato de moneda y colores por tipo | M5 | 3 | Laura | A | — |
| S2-11 | Filtros combinables por cuenta, tipo y fechas | M5 | 3 | Laura | A | S2-10 |
| S2-12 | Paginación de 10 registros por página | M5 | 2 | Laura | B | S2-11 |
| S2-13 | Ver y editar perfil (sin cambiar el documento) | M6 | 2 | Juan M | B | — |
| S2-14 | Cambio de contraseña validando la actual | M6 | 2 | Juan M | B | S2-13 |
| S2-15 | README final y sección "Cambiar de backend" | E7 | 2 | Bryan | B | Secciones de cada uno |
| S2-16 | QA cruzado: responsive, `try/catch`, sin `console.log`, 3 animaciones | E7 | 3 | Todos | B | M1 a M6 |
| S2-17 | Video demo de 5 a 8 minutos con recorrido por Jira | E7 | 2 | Bryan | B | S2-16 |
| S2-18 | Retrospectiva y capturas del tablero | E7 | — | Bryan | B | — |

Los IDs S1-xx y S2-xx son de planeación. Al crear cada tarjeta, Jira le asigna su clave (`AST-1`, `AST-2`…), y esa es la que usamos en ramas y commits.

---

## Calendario

| Día | Qué pasa |
|---|---|
| Jueves 3 | Bryan consulta a Janner por los 2 sprints |
| Viernes 4, mañana | Planning y configuración de Jira. Bryan sube S1-01 antes del mediodía |
| Viernes 4, tarde | David: `db.json` · Laura: marca · Juan M: formulario de registro · Bryan: capa de API |
| Sábado 5 y domingo 6 | Opcional: layout, registro y login |
| Lunes 7 | Integración y revisión de PR. **6 p. m.: código congelado** (`release/sprint-1`), demo, retrospectiva y captura. Cierre del Sprint 1 |
| Martes 8 | Festivo |
| Miércoles 9 | Arranca el Sprint 2. Primero: S2-05 (Juan M) y S2-04 (David) |
| Viernes 11 | Listos depósito, retiro y transferencias propias |
| Lunes 14 | Listos las transferencias a terceros y los filtros. Empieza el QA cruzado |
| Martes 15 | **6 p. m.: código congelado** (`release/sprint-2`) |
| Miércoles 16 | Video, README final, captura, retrospectiva y **entrega** |

Si no trabajamos el fin de semana, S1-09 y la historia opcional pasan al Sprint 2.

---

## Reglas de trabajo

### Jira

- El tablero tiene 3 columnas: `Por hacer → En curso → Listo`.
- Cada historia pertenece a su épica; si no, no aparece en el Cronograma.
- Mueve tus tarjetas el mismo día en que cambian de estado.

### Git (Gitflow)

- `main` y `develop` están protegidas: nadie sube cambios directamente.
- Una rama por tarjeta, que sale de `develop`: `feature/AST-12-registro`.
- Commits con tipo, alcance y la clave de la tarjeta: `feat(registro): AST-12 agrega el formulario de registro`.
- Todo cambio entra por un PR hacia `develop`, aprobado por tu pareja de revisión.
- Los tipos de rama, los tipos de commit, el paso a paso y los comandos están en [GIT.md](GIT.md).

### Definición de Hecho

Una tarjeta pasa a `Listo` solo si:

- [ ] Funciona contra JSON Server.
- [ ] Cada petición está en un `try/catch` y muestra un mensaje al usuario.
- [ ] Se probó a 360 px y en escritorio.
- [ ] No tiene `console.log` ni código comentado.
- [ ] Su PR fue revisado y fusionado en `develop`.

## Decisiones técnicas ya tomadas

- **JSON Server fijo en 0.17.4:** ya está en `package.json` con la versión exacta, así que basta con `npm install`. No lo instalen aparte: `npm install json-server` instala la versión 1, que está en beta y cambia los filtros y la paginación.
- **Datos:** `db/db.json` es la semilla y solo la edita David. JSON Server trabaja sobre `db/db.local.json`, que no se sube a Git; `npm run reset` la vuelve a copiar desde la semilla.
- **Tipos de movimiento:** `deposit`, `withdrawal`, `transfer_out` y `transfer_in`. Las dos partes de una transferencia comparten un mismo `transferId`.
- **Fecha de nacimiento:** no uses `new Date("AAAA-MM-DD")`. En Colombia ese código toma el día anterior y calcula mal la edad de alguien que cumple 18 mañana. Separa la fecha con `split("-")` y arma la fecha local.
- **Sesión:** guarda solo el id, el nombre y el rol. Nunca guardes la contraseña.
- **Marca:** AstroBank tiene nombre y logo propios. RappiCard es solo la referencia de estilo y tono: no usamos logos, imágenes ni textos de Rappi. Los productos son los que pide la guía (cuentas de ahorros y corriente).
- **El resto** (versiones, Tailwind v4 y estructura de carpetas) está en la sección *Decisiones técnicas* del [README](../README.md) y en [ESTRUCTURA.md](ESTRUCTURA.md).
