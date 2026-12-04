# Guía de Git del equipo

Trabajamos con **Gitflow**. Nadie sube cambios directo a `main` ni a `develop`: cada tarjeta de Jira tiene su rama y entra por un PR que aprueba tu pareja de revisión (**Laura con Juan M**, **David con Bryan**). El plan completo está en [EQUIPO.md](EQUIPO.md).

## Primer día

```bash
git clone https://github.com/awsriwi/astrobank.git
cd astrobank
git switch develop
npm install
npm start
```

## Tipos de rama

| Rama | Sale de | Se fusiona en | ¿Cuándo se usa? | Ejemplo |
|---|---|---|---|---|
| `main` | — | — | Lo que se entrega al docente. Solo recibe `release/` y `hotfix/`. | `main` |
| `develop` | `main` | — | Integración: aquí se junta todo lo terminado. Es la base del trabajo diario. | `develop` |
| `feature/` | `develop` | `develop` | Una por tarjeta de Jira: páginas, funcionalidades, README o video. | `feature/AST-12-registro` |
| `bugfix/` | `develop` | `develop` | Corregir un error que ya está en `develop`, por ejemplo uno del QA cruzado. | `bugfix/AST-30-saldo-negativo` |
| `release/` | `develop` | `main` y `develop` | Cierre de sprint: después del código congelado solo entran correcciones. | `release/sprint-1` |
| `hotfix/` | `main` | `main` y `develop` | Arreglo urgente de algo que ya se entregó. | `hotfix/AST-41-login` |

**Cómo nombrarlas:** tipo, clave de la tarjeta y dos o tres palabras en minúscula separadas por guiones, sin tildes, eñes ni espacios.

```mermaid
gitGraph
  commit id: "S1-01"
  branch develop
  branch feature/AST-12-registro
  commit id: "feat(registro)"
  commit id: "style(registro)"
  checkout develop
  merge feature/AST-12-registro
  branch release/sprint-1
  commit id: "fix(registro)"
  checkout main
  merge release/sprint-1 tag: "v0.1.0"
  checkout develop
  merge release/sprint-1
```

## Tipos de commit

**Formato:** `tipo(alcance): AST-xx descripción`

- **tipo:** uno de la tabla de abajo.
- **alcance:** el módulo que tocas: `registro`, `login`, `sesion`, `dashboard`, `cuentas`, `operaciones`, `historial`, `perfil`, `api`, `marca`, `layout`, `db`, `readme` o `config`.
- **AST-xx:** la clave de tu tarjeta en Jira. Así cada commit se puede rastrear hasta su tarjeta y, si conectamos GitHub con Jira, aparece dentro de ella.
- **descripción:** corta, en español, en minúscula y sin punto final.

| Tipo | ¿Cuándo se usa? | Ejemplo |
|---|---|---|
| `feat` | Cuando agregas una página, sección o funcionalidad nueva. | `feat(registro): AST-12 agrega el formulario de registro` |
| `style` | Cuando creas o modificas estilos visuales en CSS o en el diseño. | `style(marca): AST-4 ajusta la paleta y el hover de las tarjetas` |
| `fix` | Cuando corriges un error o resuelves un conflicto de merge. | `fix(historial): AST-31 resuelve el conflicto de merge con develop` |
| `docs` | Cuando creas o actualizas documentación. | `docs(readme): AST-15 agrega las instrucciones de instalación` |
| `chore` | Tareas de configuración inicial o de cierre de versión. | `chore(config): AST-1 agrega la estructura base del proyecto` |

Las claves de los ejemplos son inventadas: usa la de tu tarjeta.

## Paso a paso de una tarjeta

1. Mueve la tarjeta a `En curso` en Jira.
2. Ponte al día con `develop`:

   ```bash
   git switch develop
   git pull --no-rebase origin develop
   ```

3. Crea tu rama desde `develop`:

   ```bash
   git switch -c feature/AST-12-registro
   ```

4. Trabaja y guarda commits pequeños:

   ```bash
   git add .
   git commit -m "feat(registro): AST-12 agrega el formulario de registro"
   ```

5. Sube tu rama. La primera vez lleva `-u`; las siguientes, solo `git push origin feature/AST-12-registro`.

   ```bash
   git push -u origin feature/AST-12-registro
   ```

6. Antes de abrir el PR, trae lo último de `develop` y resuelve los conflictos en tu rama:

   ```bash
   git pull --no-rebase origin develop
   ```

7. Abre el PR en GitHub **hacia `develop`** y pide la revisión a tu pareja. Si tocaste `src/config.js` o `src/api/`, agrega también a Bryan. Antes, revisa la [Definición de Hecho](EQUIPO.md#definición-de-hecho).
8. Cuando se fusione, mueve la tarjeta a `Listo` y borra tu rama local:

   ```bash
   git switch develop
   git pull --no-rebase origin develop
   git branch -d feature/AST-12-registro
   ```

## Comandos esenciales (hoja de referencia rápida)

| Acción | Comando | ¿Para qué sirve? |
|---|---|---|
| Clonar repositorio | `git clone <URL-DEL-REPO>` | Descarga el repositorio remoto de GitHub a tu computador por primera vez. |
| Ver estado | `git status` | Muestra en qué rama estás, qué archivos modificaste y si hay conflictos. |
| Ver ramas locales | `git branch` | Lista las ramas en tu computador (el asterisco `*` marca tu rama actual). |
| Traer ramas nuevas | `git fetch origin` | Consulta a GitHub si tus compañeros crearon ramas o cambios nuevos, sin mezclarlos aún. |
| Cambiar de rama | `git switch <nombre-rama>` (o `git checkout <nombre-rama>`) | Te mueve de tu rama actual a otra rama existente. |
| Crear y cambiar a rama | `git switch -c feature/mi-rama` (o `git checkout -b feature/mi-rama`) | Crea una rama nueva a partir de donde estás parado y te mueve a ella. En Gitflow, párate primero en `develop`. |
| Preparar archivos | `git add <archivo>` (o `git add .`) | Pasa tus archivos modificados al área de preparación (*staging area*) para el próximo commit. |
| Guardar commit | `git commit -m "tipo(alcance): AST-xx mensaje"` | Guarda una fotografía de tus cambios en tu historial local. |
| Subir rama por primera vez | `git push -u origin <nombre-rama>` | Sube tu rama nueva a GitHub y la deja conectada con la versión remota. |
| Subir nuevos commits | `git push origin <nombre-rama>` | Envía tus últimos commits locales a la rama en GitHub. |
| Descargar e integrar | `git pull --no-rebase origin <nombre-rama>` | Descarga los cambios que subió un compañero a GitHub y los fusiona con tu rama local. |

## Cierre de sprint (Bryan)

Al congelar el código (lunes 7 y martes 15, 6 p. m.):

1. Crea la rama de release desde `develop` y súbela:

   ```bash
   git switch develop
   git pull --no-rebase origin develop
   git switch -c release/sprint-1
   git push -u origin release/sprint-1
   ```

2. Desde ese momento solo entran correcciones (`fix`) a la rama de release, también por PR.
3. Abre un PR de `release/sprint-1` hacia `main`. Cuando se fusione, marca la versión:

   ```bash
   git switch main
   git pull --no-rebase origin main
   git tag -a v0.1.0 -m "Entrega del Sprint 1"
   git push origin v0.1.0
   ```

4. Abre otro PR de `release/sprint-1` hacia `develop`, para que las correcciones no se pierdan.

Versiones: `v0.1.0` al cerrar el Sprint 1 y `v1.0.0` en la entrega final (`release/sprint-2`).

## Arreglos urgentes (hotfix)

Si algo falla en `main` después de una entrega:

```bash
git switch main
git pull --no-rebase origin main
git switch -c hotfix/AST-41-login
```

Corrige, sube la rama y abre un PR hacia `main`. Cuando se fusione, abre otro de la misma rama hacia `develop`.

## Configuración inicial (Bryan, una sola vez)

El primer commit (S1-01) va directo a `main`, porque todavía no existe `develop`. El remoto `origin` ya está configurado.

```bash
git add .
git commit -m "chore(config): AST-xx agrega la estructura base del proyecto"
git push -u origin main
git switch -c develop
git push -u origin develop
```

Si el repositorio de GitHub se creó con un README o una licencia, antes del primer push trae ese commit con `git pull --no-rebase origin main --allow-unrelated-histories`.

Luego, en GitHub:

- **Settings → Collaborators:** invitar a Laura, Juan M, David y al docente.
- **Settings → General → Default branch:** `develop`, para que los PR apunten ahí y `git clone` traiga esa rama.
- **Settings → Rules → Rulesets** (o **Settings → Branches**): proteger `main` y `develop` con *Require a pull request before merging* y 1 aprobación. En repositorios privados esto exige GitHub Pro o Team (Pro viene con el GitHub Student Developer Pack); si no se puede activar, la regla se cumple por acuerdo del equipo.
