import { test } from "node:test";
import assert from "node:assert/strict";
import { semilla } from "../prototipo/datos.js";
import * as E from "../prototipo/estado.js";

const turno = (estado, id) => estado.turnos.find((t) => t.id === id);
const trabajador = (estado, id) => estado.trabajadores.find((w) => w.id === id);

test("postular agrega una vez y rechaza duplicado, cancelado y cubierto", () => {
  const s0 = semilla();
  const r1 = E.postular(s0, "t1", "w1");
  assert.equal(r1.error, null);
  assert.deepEqual(turno(r1.estado, "t1").postulantes, ["w1"]);
  const r2 = E.postular(r1.estado, "t1", "w1");
  assert.equal(r2.error, "Ya te postulaste");
  assert.equal(r2.estado, r1.estado);
  for (const id of ["t8", "t6"]) { // t8 cancelado, t6 cubierto
    const r = E.postular(s0, id, "w4");
    assert.ok(r.error);
    assert.equal(r.estado, s0);
  }
});

test("asignar completa el cupo y rechaza de más", () => {
  let { estado } = E.asignar(semilla(), "t1", "w1");
  assert.equal(turno(estado, "t1").estado, "abierto");
  ({ estado } = E.asignar(estado, "t1", "w4"));
  assert.equal(turno(estado, "t1").estado, "cubierto");
  const r = E.asignar(estado, "t1", "w8");
  assert.equal(r.error, "Cupo completo");
});

test("asignar rechaza turnos superpuestos tras medianoche", () => {
  let { estado } = E.asignar(semilla(), "t2", "w5"); // barman 05/12 22:00–03:00
  const pub = E.publicarTurno(estado, "n2", {
    rol: "barman", cupo: 1, fecha: "2026-12-06", inicio: "01:00", fin: "05:00",
    tarifaHora: 7000, dressCode: "Negro", notas: "",
  });
  assert.equal(pub.error, null);
  const nuevo = pub.estado.turnos.at(-1);
  assert.equal(nuevo.id, "t9");
  assert.equal(nuevo.estado, "abierto");
  const r = E.asignar(pub.estado, nuevo.id, "w5");
  assert.equal(r.error, "Ya tiene un turno en ese horario");
});

test("asignar exige carnet vigente para cocina", () => {
  const r = E.asignar(semilla(), "t3", "w3"); // w3 con carnet vencido
  assert.equal(r.error, "Carnet de manipulador vencido o faltante");
});

test("fichar entrada y salida finaliza el turno", () => {
  let { estado } = E.asignar(semilla(), "t3", "w2");
  assert.equal(turno(estado, "t3").estado, "cubierto");
  ({ estado } = E.ficharEntrada(estado, "t3", "w2", "11:00"));
  assert.equal(turno(estado, "t3").estado, "en_curso");
  ({ estado } = E.ficharSalida(estado, "t3", "w2", "16:05"));
  assert.equal(turno(estado, "t3").estado, "finalizado");
  assert.deepEqual(turno(estado, "t3").fichadas.w2, { entrada: "11:00", salida: "16:05" });
  assert.ok(E.ficharEntrada(semilla(), "t3", "w1", "11:00").error);
});

test("valorar valida el puntaje y lo agrega al destinatario", () => {
  const s0 = semilla();
  assert.ok(E.valorar(s0, { de: "negocio", turnoId: "t7", aId: "w4", puntaje: 6 }).error);
  const antes = trabajador(s0, "w4").valoraciones.length;
  const { estado, error } = E.valorar(s0, { de: "negocio", turnoId: "t7", aId: "w4", puntaje: 4 });
  assert.equal(error, null);
  assert.equal(trabajador(estado, "w4").valoraciones.length, antes + 1);
  assert.equal(trabajador(estado, "w4").valoraciones.at(-1), 4);
  const r = E.valorar(s0, { de: "trabajador", turnoId: "t7", aId: "n1", puntaje: 5 });
  assert.equal(r.estado.negocios.find((n) => n.id === "n1").valoraciones.at(-1), 5);
});

test("alternarFavorito dos veces vuelve al inicio", () => {
  const s0 = semilla();
  const fav0 = s0.negocios.find((n) => n.id === "n1").favoritos;
  let { estado } = E.alternarFavorito(s0, "n1", "w1");
  assert.ok(estado.negocios.find((n) => n.id === "n1").favoritos.includes("w1"));
  ({ estado } = E.alternarFavorito(estado, "n1", "w1"));
  assert.deepEqual(estado.negocios.find((n) => n.id === "n1").favoritos, fav0);
});

test("verificar y cancelarTurno", () => {
  let { estado } = E.verificar(semilla(), "trabajador", "w7");
  assert.equal(trabajador(estado, "w7").verificado, true);
  ({ estado } = E.verificar(estado, "negocio", "n5"));
  assert.equal(estado.negocios.find((n) => n.id === "n5").verificado, true);
  ({ estado } = E.cancelarTurno(estado, "t1"));
  assert.equal(turno(estado, "t1").estado, "cancelado");
});

test("la semilla no tiene DNI ni CUIT reales", () => {
  const texto = JSON.stringify(semilla());
  const ids = texto.match(/\d{2}-\d{8}-\d/g) ?? [];
  assert.ok(ids.length > 0);
  assert.ok(ids.every((x) => x === "00-00000000-0"));
});

test("alternarDisponible cambia el interruptor del trabajador", () => {
  const s0 = semilla();
  const antes = trabajador(s0, "w2").disponibleHoy;
  const { estado, error } = E.alternarDisponible(s0, "w2");
  assert.equal(error, null);
  assert.equal(trabajador(estado, "w2").disponibleHoy, !antes);
});

test("cambiarSesion cambia quién usa la demo y valida ids", () => {
  const { estado } = E.cambiarSesion(semilla(), { trabajadorId: "w3" });
  assert.deepEqual(estado.sesion, { trabajadorId: "w3", negocioId: "n1" });
  assert.ok(E.cambiarSesion(semilla(), { negocioId: "n99" }).error);
});

test("retirarPostulacion saca al postulante de un turno abierto", () => {
  const { estado } = E.postular(semilla(), "t1", "w1");
  const r = E.retirarPostulacion(estado, "t1", "w1");
  assert.equal(r.error, null);
  assert.deepEqual(turno(r.estado, "t1").postulantes, []);
  assert.equal(E.retirarPostulacion(semilla(), "t1", "w1").error, "No estás postulado a este turno");
});

test("liberarTurno: el asignado avisa que no va y el turno vuelve a abrirse", () => {
  const r = E.liberarTurno(semilla(), "t6", "w8"); // t6 cubierto por w8
  assert.equal(r.error, null);
  const t6 = turno(r.estado, "t6");
  assert.equal(t6.estado, "abierto");
  assert.deepEqual(t6.asignados, []);
  assert.deepEqual(t6.postulantes, []);
  assert.equal(E.liberarTurno(semilla(), "t7", "w4").error, "Ya no podés liberar este turno");
  let { estado } = E.ficharEntrada(semilla(), "t6", "w8", "08:00");
  assert.equal(E.liberarTurno(estado, "t6", "w8").error, "Ya no podés liberar este turno");
});
test("asignar deja una novedad para el trabajador elegido y marcarVisto la apaga", () => {
  const r = E.asignar(semilla(), "t1", "w1");
  assert.deepEqual(turno(r.estado, "t1").novedad, ["w1"]);
  const v = E.marcarVisto(r.estado, "t1", "w1");
  assert.equal(v.error, null);
  assert.deepEqual(turno(v.estado, "t1").novedad, []);
  const otra = E.marcarVisto(v.estado, "t1", "w1");
  assert.equal(otra.estado, v.estado, "sin novedad no cambia nada");
});
test("liberarTurno apaga la novedad de quien libera", () => {
  const r = E.asignar(semilla(), "t1", "w1");
  const l = E.liberarTurno(r.estado, "t1", "w1");
  assert.deepEqual(turno(l.estado, "t1").novedad, []);
});
