# Prototipo navegable gastro-turnos — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Un prototipo web clickeable, en formato teléfono, que muestre el MVP completo (trabajador, negocio y admin) con datos ficticios de Palermo, para usar en las entrevistas de validación.

**Architecture:** HTML + JS vanilla con módulos ES, sin compilación ni backend. La lógica pura (tarifas, carnet, horas, filtros) va en `logica.js`. Las transiciones de estado son funciones puras en `estado.js` que reciben un estado y devuelven otro nuevo; ambos archivos se prueban con `node --test`. `app.js` solo dibuja las pantallas y guarda el estado en `localStorage`.

**Tech Stack:** HTML/CSS/JS (ES2022 modules), Node 24 `node:test` para los tests. Sin dependencias.

**Spec:** `docs/investigacion-2026-12-02.md` §3 (MVP) y `docs/caba-2026-12-02.md` §1, §4 y §5 (carnet AGC, piso por hora, Palermo).

## Global Constraints

- Sin dependencias npm ni build: se sirve con `python -m http.server 8080 -d prototipo`, porque los módulos ES no cargan desde `file://`.
- `turnosParaTrabajador` ordena por `fecha` y luego por `inicio`; en caso de empate, mantiene el orden de entrada.
- **Datos 100 % ficticios.** Nada de nombres, DNI, CUIT ni teléfonos reales (regla de `AGENTS.md`). Los CUIT y DNI de ejemplo usan el formato `00-00000000-0`.
- Todo el texto de la interfaz va en español rioplatense (voseo): "Postulate", "Publicá un turno".
- Roles fijos y en este orden: `mozo`, `cocinero`, `ayudante_cocina`, `barman`, `bachero`, `eventos`. Etiquetas: Mozo/a, Cocinero/a, Ayudante de cocina, Barman, Bachero/a, Personal de eventos.
- Roles que exigen carnet de manipulador vigente: `cocinero`, `ayudante_cocina`, `barman`, `bachero`.
- `HORAS_MES_CONVENIO = 208` y la tabla de básicos son **valores de ejemplo** (🔴 en la investigación). La interfaz los muestra con la leyenda "Valores de ejemplo, no oficiales".
- Fuera del prototipo: pagos, chat, GPS, login real (OTP), subida real de archivos. Se simulan con botones.
- Vista de teléfono: 390×844 centrada en escritorio, a pantalla completa en el móvil.
- Fecha "hoy" inyectable; los datos semilla usan `HOY_DEMO = "2026-12-05"`.

## Review Focus

1. **Turno que cruza la medianoche** (22:00–03:00): debería contar 5 h, no −19. Test en Task 1 (`horasEntre`).
2. **Carnet vencido o por vencer**: un cocinero con carnet vencido no ve turnos de cocina, y el que vence en 30 días o menos recibe un aviso. Tests en Task 1 (`carnetVigente`, `diasParaVencer`, `turnosParaTrabajador`).
3. **Tarifa por debajo del piso**: el negocio puede publicar igual, pero ve una advertencia. Test en Task 1 (`validarTarifa`).
4. **Un trabajador en dos turnos superpuestos**: no puede asignarse dos veces al mismo horario. Test en Task 2 (`asignar`).
5. **Turno con cupo lleno o cancelado**: no admite nuevas postulaciones ni asignaciones. Test en Task 2 (`postular`, `asignar`).

---

## File Structure

```
prototipo/
  index.html     # marco de teléfono, selector de vista (Trabajador | Negocio | Admin), <main id="app">
  styles.css     # estilos móvil, componentes (tarjeta, botón, chip, aviso)
  logica.js      # funciones puras de dominio (sin DOM)
  datos.js       # semilla ficticia de Palermo + constantes (ROLES, BASICOS_EJEMPLO)
  estado.js      # transiciones de estado puras (postular, asignar, checkIn, …)
  app.js         # router por hash, render de pantallas, persistencia en localStorage
tests/
  logica.test.mjs
  estado.test.mjs
package.json     # solo {"type":"module","scripts":{"test":"node --test tests/"}}
```

### Modelo de datos (compartido por todas las tareas)

```js
// Trabajador
{ id, nombre, roles: string[], experiencia: {[rol]: años}, barrio,
  carnet: { vencimiento: "YYYY-MM-DD" } | null, verificado: boolean,
  disponibleHoy: boolean, valoraciones: number[] }
// Negocio
{ id, nombre, tipo: "bar"|"restaurante"|"hotel"|"catering", direccion, barrio,
  verificado: boolean, favoritos: string[] /* ids de trabajador */, valoraciones: number[] }
// Turno
{ id, negocioId, rol, cupo: number, fecha: "YYYY-MM-DD", inicio: "HH:MM", fin: "HH:MM",
  tarifaHora: number, dressCode, notas,
  estado: "abierto"|"cubierto"|"en_curso"|"finalizado"|"cancelado",
  postulantes: string[], asignados: string[],
  fichadas: {[trabajadorId]: { entrada?: "HH:MM", salida?: "HH:MM" }} }
// Estado global
{ trabajadores: Trabajador[], negocios: Negocio[], turnos: Turno[],
  sesion: { trabajadorId, negocioId } }
```

---

### Task 1: Lógica de dominio

**Files:**
- Create: `package.json`, `prototipo/logica.js`
- Test: `tests/logica.test.mjs`

**Interfaces:**
- Produces (todas exportadas desde `prototipo/logica.js`):
  - `ROLES_CON_CARNET: string[]`
  - `HORAS_MES_CONVENIO = 208`
  - `pisoPorHora(basicoMensual: number, horasMes = HORAS_MES_CONVENIO): number`, redondeado hacia arriba al entero
  - `validarTarifa(tarifaHora: number, piso: number): { ok: boolean, aviso: string|null }`
  - `horasEntre(inicio: "HH:MM", fin: "HH:MM"): number`, con decimales (2 decimales)
  - `carnetVigente(carnet: {vencimiento}|null, hoy: "YYYY-MM-DD"): boolean`
  - `diasParaVencer(carnet, hoy): number|null`
  - `seSuperponen(a: Turno, b: Turno): boolean`, que considera la fecha y el cruce de medianoche
  - `turnosParaTrabajador(turnos: Turno[], trabajador: Trabajador, hoy): Turno[]`
  - `promedio(valores: number[]): number|null`, con 1 decimal
  - `metricas(turnos: Turno[]): { publicados, cubiertos, tasaCobertura }`

- [ ] **Step 1: Write the failing tests** in `tests/logica.test.mjs`

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import * as L from "../prototipo/logica.js";

test("pisoPorHora divide por 208 y redondea arriba", () => {
  assert.equal(L.pisoPorHora(990555), 4763);
});
test("validarTarifa avisa bajo el piso pero deja publicar", () => {
  assert.deepEqual(L.validarTarifa(5000, 4763), { ok: true, aviso: null });
  const r = L.validarTarifa(4000, 4763);
  assert.equal(r.ok, true);
  assert.match(r.aviso, /por debajo del piso/);
});
test("horasEntre normal y cruzando medianoche", () => {
  assert.equal(L.horasEntre("18:00", "23:30"), 5.5);
  assert.equal(L.horasEntre("22:00", "03:00"), 5);
});
test("carnet vigente, vencido, nulo y días para vencer", () => {
  assert.equal(L.carnetVigente({ vencimiento: "2027-01-01" }, "2026-12-05"), true);
  assert.equal(L.carnetVigente({ vencimiento: "2026-12-04" }, "2026-12-05"), false);
  assert.equal(L.carnetVigente(null, "2026-12-05"), false);
  assert.equal(L.diasParaVencer({ vencimiento: "2026-12-25" }, "2026-12-05"), 20);
  assert.equal(L.diasParaVencer(null, "2026-12-05"), null);
});
test("seSuperponen detecta solapes incluso tras medianoche", () => {
  const a = { fecha: "2026-12-05", inicio: "22:00", fin: "03:00" };
  assert.equal(L.seSuperponen(a, { fecha: "2026-12-06", inicio: "01:00", fin: "05:00" }), true);
  assert.equal(L.seSuperponen(a, { fecha: "2026-12-05", inicio: "12:00", fin: "16:00" }), false);
});
test("turnosParaTrabajador filtra rol, estado, carnet y ordena por fecha", () => {
  const t = (id, rol, fecha, estado = "abierto") =>
    ({ id, rol, fecha, inicio: "20:00", fin: "23:00", estado, postulantes: [], asignados: [] });
  const turnos = [t("3", "mozo", "2026-12-07"), t("1", "mozo", "2026-12-06"),
                  t("2", "cocinero", "2026-12-06"), t("4", "mozo", "2026-12-06", "cancelado")];
  const sinCarnet = { id: "w1", roles: ["mozo", "cocinero"], carnet: null };
  assert.deepEqual(L.turnosParaTrabajador(turnos, sinCarnet, "2026-12-05").map(x => x.id), ["1", "3"]);
  const conCarnet = { ...sinCarnet, carnet: { vencimiento: "2028-01-01" } };
  assert.deepEqual(L.turnosParaTrabajador(turnos, conCarnet, "2026-12-05").map(x => x.id), ["1", "2", "3"]);
});
test("promedio y métricas con vacíos", () => {
  assert.equal(L.promedio([]), null);
  assert.equal(L.promedio([5, 4, 4]), 4.3);
  assert.deepEqual(L.metricas([]), { publicados: 0, cubiertos: 0, tasaCobertura: 0 });
  const ts = [{ estado: "cubierto" }, { estado: "abierto" }, { estado: "finalizado" }, { estado: "cancelado" }];
  assert.deepEqual(L.metricas(ts), { publicados: 3, cubiertos: 2, tasaCobertura: 0.67 });
});
```

- [ ] **Step 2: Run** `npm test` → Expected: FAIL (no se puede importar `logica.js`).
- [ ] **Step 3: Implement** `package.json` y las funciones de `prototipo/logica.js` con las firmas de arriba. Reglas: fechas como texto `YYYY-MM-DD` comparadas en UTC; un turno cuyo `fin` sea menor o igual que `inicio` termina al día siguiente; `turnosParaTrabajador` excluye los turnos de fecha anterior a `hoy`, los que no están `abierto`, los de roles que el trabajador no tiene y los de roles con carnet si el carnet no está vigente; `metricas` excluye los cancelados del total publicado y cuenta como cubiertos `cubierto`, `en_curso` y `finalizado`; `tasaCobertura` lleva 2 decimales.
- [ ] **Step 4: Run** `npm test` → Expected: 7 PASS.
- [ ] **Step 5: Commit** `git add package.json prototipo/logica.js tests/logica.test.mjs && git commit -m "prototipo: lógica de dominio con tests"`

---

### Task 2: Transiciones de estado y datos semilla

**Files:**
- Create: `prototipo/datos.js`, `prototipo/estado.js`
- Test: `tests/estado.test.mjs`

**Interfaces:**
- Consumes: `seSuperponen`, `horasEntre`, `carnetVigente`, `ROLES_CON_CARNET` de Task 1.
- Produces:
  - `datos.js`: `HOY_DEMO = "2026-12-05"`, `ROLES: {id, etiqueta}[]` (en el orden de Global Constraints), `BASICOS_EJEMPLO: {[rol]: number}`, `semilla(): Estado`. La semilla trae 8 trabajadores (uno con carnet vencido, uno que vence en ≤ 30 días y uno sin verificar), 5 negocios de Palermo (bar, restaurante, hotel, catering y uno sin verificar), 8 turnos entre el 2026-12-05 y el 2026-12-08 (uno de 22:00 a 03:00, uno con tarifa bajo el piso, uno `cubierto` y uno `finalizado` sin valorar) y `sesion: {trabajadorId: "w1", negocioId: "n1"}`. Los nombres de los locales son inventados, no de locales reales.
  - `estado.js`: todas puras, devuelven `{ estado, error: string|null }` y, si hay error, devuelven el mismo estado sin cambios:
    - `publicarTurno(estado, negocioId, datosTurno)`: crea un turno con `id` nuevo, `estado: "abierto"` y arrays vacíos
    - `postular(estado, turnoId, trabajadorId)`
    - `asignar(estado, turnoId, trabajadorId)`: si se llena el cupo, pasa a `cubierto`
    - `ficharEntrada(estado, turnoId, trabajadorId, hora)`: pasa a `en_curso`
    - `ficharSalida(estado, turnoId, trabajadorId, hora)`: cuando todos los asignados fichan la salida, pasa a `finalizado`
    - `valorar(estado, {de: "negocio"|"trabajador", turnoId, aId, puntaje})`: `puntaje` es un entero de 1 a 5
    - `alternarFavorito(estado, negocioId, trabajadorId)`
    - `verificar(estado, tipo: "trabajador"|"negocio", id)`
    - `cancelarTurno(estado, turnoId)`

- [ ] **Step 1: Write the failing tests** in `tests/estado.test.mjs` (cada uno arranca de `semilla()`):
  - `postular` agrega al postulante; postular dos veces → `error` "Ya te postulaste"; postular a un turno `cancelado` o `cubierto` → `error` y el estado no cambia.
  - `asignar` hasta completar el cupo → `estado: "cubierto"`; asignar de más → `error` "Cupo completo".
  - `asignar` a un trabajador que ya está en un turno superpuesto (22:00–03:00 contra 01:00–05:00 del día siguiente) → `error` "Ya tiene un turno en ese horario".
  - `asignar` a alguien sin carnet vigente en un turno de `cocinero` → `error` "Carnet de manipulador vencido o faltante".
  - `ficharEntrada` y luego `ficharSalida` para el único asignado → `estado: "finalizado"` y `fichadas[id]` con las dos horas.
  - `valorar` con puntaje 6 → `error`; con 4 → se agrega a `valoraciones` del destinatario.
  - `alternarFavorito` dos veces deja `favoritos` como estaba.
  - `semilla()` no contiene ningún DNI o CUIT con dígitos distintos de 0 (`/\d{2}-\d{8}-\d/` solo puede coincidir con `00-00000000-0`).
- [ ] **Step 2: Run** `npm test` → Expected: FAIL en `estado.test.mjs`.
- [ ] **Step 3: Implement** `datos.js` y `estado.js`. Copiar el estado con `structuredClone` y generar los ids como `"t" + (turnos.length + 1)`.
- [ ] **Step 4: Run** `npm test` → Expected: todos PASS (Task 1 + Task 2).
- [ ] **Step 5: Commit** `git add prototipo/datos.js prototipo/estado.js tests/estado.test.mjs && git commit -m "prototipo: estado puro y semilla ficticia Palermo"`

---

### Task 3: Interfaz base y flujo del trabajador

**Files:**
- Create: `prototipo/index.html`, `prototipo/styles.css`, `prototipo/app.js`

**Interfaces:**
- Consumes: todo lo de Task 1 y 2.
- Produces en `app.js`: `cargar(): Estado` (de `localStorage["gastro-turnos-demo"]`, o `semilla()` si no hay nada), `guardar(estado)`, `aplicar(resultado)` (guarda y re-renderiza; si hay `error`, lo muestra en un toast), un router por hash `#/<vista>/<pantalla>[/<id>]` y `render()`.

Pantallas del trabajador (`#/trabajador/...`):
1. `perfil`: nombre, roles en chips, experiencia, interruptor "Disponible hoy", estado del carnet (vigente / vence en N días / vencido o faltante) y botón "Hacer el curso gratis (AGC)" que abre `https://buenosaires.gob.ar/tramites/inscripcion-al-curso-de-manipulacion-de-alimentos` en una pestaña nueva.
2. `turnos` (pantalla inicial): tarjetas de `turnosParaTrabajador` con negocio, rol, fecha, horario, horas y pago total (`tarifaHora × horasEntre`). Si no hay turnos: "No hay turnos para tus roles ahora. Activá «Disponible hoy» y te avisamos."
3. `turno/<id>`: detalle con dress code y notas, botón "Postularme" o el estado "Postulado" / "Asignado".
4. `mis-turnos`: turnos donde está postulado o asignado. En los asignados de hoy, botón "Escanear QR de entrada" o "de salida" (simulado: ficha con la hora actual). En los finalizados, "Valorar al negocio" (1 a 5 estrellas).

Elementos comunes: barra de pestañas inferior por vista, selector de vista arriba (Trabajador | Negocio | Admin), botón "Reiniciar demo" (borra `localStorage` y vuelve a la semilla) y la leyenda "Prototipo · datos ficticios".

- [ ] **Step 1: Implement** los tres archivos. CSS móvil con variables (`--color-primario`) y tipografía del sistema, sin librerías.
- [ ] **Step 2: Verify** levantando el servidor con `python -m http.server 8080 -d prototipo` y abriendo `http://localhost:8080` en el navegador integrado. Recorrido: ver turnos → postularse a uno → verlo en "Mis turnos" como "Postulado". Con el trabajador del carnet vencido (cambiar `sesion` en la semilla o desde el selector de Admin en Task 5), los turnos de cocina no aparecen. La consola no debe mostrar errores.
- [ ] **Step 3: Run** `npm test` → Expected: todos PASS.
- [ ] **Step 4: Commit** `git add prototipo/index.html prototipo/styles.css prototipo/app.js && git commit -m "prototipo: interfaz base y flujo del trabajador"`

---

### Task 4: Flujo del negocio

**Files:**
- Modify: `prototipo/app.js` (pantallas `#/negocio/...`), `prototipo/styles.css` si hace falta

**Interfaces:**
- Consumes: `publicarTurno`, `asignar`, `valorar`, `alternarFavorito`, `cancelarTurno`, `pisoPorHora`, `validarTarifa`, `BASICOS_EJEMPLO`, `promedio`.

Pantallas:
1. `publicar` (pantalla inicial): formulario con rol, cupo (1–10), fecha, inicio, fin, tarifa por hora, dress code y notas. Al elegir el rol, completa la tarifa con `pisoPorHora(BASICOS_EJEMPLO[rol])` y muestra "Piso sugerido: $X/h (valores de ejemplo, no oficiales)". Si la tarifa queda por debajo, muestra el `aviso` de `validarTarifa` en amarillo y deja publicar igual. Al publicar, va a `turno/<id>`.
2. `turnos`: los turnos del negocio agrupados por estado, con el contador "N/cupo cubiertos".
3. `turno/<id>`: lista de postulantes con nombre, rating (`promedio`), cantidad de turnos finalizados, insignias "Verificado" y "Carnet al día", y una ★ si es favorito. Botones "Elegir" (`asignar`) y "Cancelar turno". Cuando el turno está cubierto o en curso, muestra el "QR del local" (un cuadrado con el id del turno; es solo visual).
4. `valorar/<turnoId>`: estrellas por cada asignado y botón "Agregar a favoritos".
5. `favoritos`: lista de favoritos con el botón "Invitar a un turno" (lleva a `publicar` con una nota precargada "Invitación a <nombre>").

- [ ] **Step 1: Implement** las pantallas.
- [ ] **Step 2: Verify** en el navegador: publicar un turno de mozo con tarifa bajo el piso (aparece el aviso y se publica igual) → en la vista Trabajador, postularse → en la vista Negocio, elegirlo → el turno queda "cubierto" → como trabajador, fichar entrada y salida → como negocio, valorar y agregar a favoritos. La consola no debe mostrar errores.
- [ ] **Step 3: Run** `npm test` → Expected: todos PASS.
- [ ] **Step 4: Commit** `git add prototipo/app.js prototipo/styles.css && git commit -m "prototipo: flujo del negocio"`

---

### Task 5: Panel admin, README y cierre

**Files:**
- Modify: `prototipo/app.js` (pantallas `#/admin/...`), `README.md`, `ESTADO.md`

**Interfaces:**
- Consumes: `verificar`, `metricas`, `carnetVigente`, `diasParaVencer`.

Pantallas:
1. `inicio`: métricas (`metricas`: publicados, cubiertos y % de cobertura) más el contador de turnos abiertos que empiezan en menos de 24 h desde `HOY_DEMO`.
2. `verificaciones`: trabajadores y negocios sin verificar, cada uno con el botón "Aprobar". Trabajadores con carnet vencido o que vence en 30 días o menos.
3. `sin-cubrir`: turnos `abierto` ordenados por fecha.
4. `sesion`: selector "Ver como trabajador…" y "Ver como negocio…" que cambia `estado.sesion`. Sirve para la demo en entrevistas.

- [ ] **Step 1: Implement** las pantallas.
- [ ] **Step 2: Verify** en el navegador: aprobar al trabajador sin verificar (desaparece de la lista) → la cobertura cambia después de cubrir un turno → cambiar la sesión al trabajador con carnet vencido (no ve turnos de cocina y ve el botón del curso AGC) → "Reiniciar demo" vuelve a la semilla. Probar también en 375×812 (preset mobile). La consola no debe mostrar errores.
- [ ] **Step 3: Update** `README.md` con la sección "Prototipo" (cómo levantarlo con `python -m http.server 8080 -d prototipo`, cómo correr `npm test` y la aclaración "datos ficticios, no es la app final") y el bloque Continuidad de `ESTADO.md` (qué se hizo, pruebas reales con su resultado, próxima tarea: usarlo en las entrevistas de Palermo).
- [ ] **Step 4: Run** `npm test` → Expected: todos PASS.
- [ ] **Step 5: Commit** `git add prototipo/app.js README.md ESTADO.md && git commit -m "prototipo: panel admin y documentación"`
