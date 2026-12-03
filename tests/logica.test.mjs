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

test("empiezaEnMenosDe cuenta solo turnos futuros dentro de la ventana", () => {
  const t = (fecha, inicio) => ({ fecha, inicio, fin: "23:00" });
  const desde = "2026-12-05T12:00";
  assert.equal(L.empiezaEnMenosDe(t("2026-12-05", "20:00"), desde, 24), true);
  assert.equal(L.empiezaEnMenosDe(t("2026-12-06", "11:00"), desde, 24), true);
  assert.equal(L.empiezaEnMenosDe(t("2026-12-06", "19:00"), desde, 24), false);
  assert.equal(L.empiezaEnMenosDe(t("2026-12-04", "20:00"), desde, 24), false);
});

// ---- correcciones de la revisión final ----
const turnoBase = (extra) => ({ id: "t", rol: "mozo", fecha: "2026-12-05", inicio: "20:00", fin: "00:30",
  cupo: 2, estado: "abierto", postulantes: [], asignados: [], fichadas: {}, ...extra });

test("accionFichada permite entrar en turno con cupo parcial o ya en curso", () => {
  assert.equal(L.accionFichada(turnoBase({ asignados: ["w1"], postulantes: ["w1"] }), "w1"), "entrada");
  const enCurso = turnoBase({ estado: "en_curso", asignados: ["w1", "w2"], fichadas: { w1: { entrada: "20:00" } } });
  assert.equal(L.accionFichada(enCurso, "w2"), "entrada");
  assert.equal(L.accionFichada(enCurso, "w1"), "salida");
  assert.equal(L.accionFichada(turnoBase({ postulantes: ["w3"] }), "w3"), null);
  assert.equal(L.accionFichada(turnoBase({ estado: "cancelado", asignados: ["w1"] }), "w1"), null);
});

test("estadoPostulacion distingue cancelado y no elegido", () => {
  assert.equal(L.estadoPostulacion(turnoBase({ postulantes: ["w1"] }), "w1"), "esperando");
  assert.equal(L.estadoPostulacion(turnoBase({ postulantes: ["w1"], estado: "cancelado" }), "w1"), "cancelado");
  assert.equal(L.estadoPostulacion(turnoBase({ postulantes: ["w1", "w2"], asignados: ["w2"], estado: "cubierto" }), "w1"), "no_elegido");
  assert.equal(L.estadoPostulacion(turnoBase({ asignados: ["w1"] }), "w1"), "asignado");
  assert.equal(L.estadoPostulacion(turnoBase(), "w1"), "disponible");
  assert.equal(L.estadoPostulacion(turnoBase({ estado: "cubierto" }), "w1"), "cerrado");
});

test("turnosParaTrabajador evalúa el carnet en la fecha del turno", () => {
  const w = { id: "w2", roles: ["cocinero"], carnet: { vencimiento: "2026-12-20" } };
  const ts = [turnoBase({ id: "antes", rol: "cocinero", fecha: "2026-12-06" }),
              turnoBase({ id: "despues", rol: "cocinero", fecha: "2026-12-22" })];
  assert.deepEqual(L.turnosParaTrabajador(ts, w, "2026-12-05").map((t) => t.id), ["antes"]);
});

test("horaDeFichada usa el horario del turno, no el reloj real", () => {
  const t = turnoBase();
  assert.equal(L.horaDeFichada(t, "entrada"), "20:00");
  assert.equal(L.horaDeFichada(t, "salida"), "00:30");
});

test("necesitaCarnet solo para roles de cocina o barra", () => {
  assert.equal(L.necesitaCarnet({ roles: ["mozo", "eventos"] }), false);
  assert.equal(L.necesitaCarnet({ roles: ["mozo", "barman"] }), true);
});

test("estadoParaTrabajador muestra Asignado aunque falte cubrir cupo", () => {
  const t = { estado: "abierto", asignados: ["w1"], postulantes: ["w1", "w5"] };
  assert.equal(L.estadoParaTrabajador(t, "w1"), "asignado");
  assert.equal(L.estadoParaTrabajador({ ...t, estado: "cubierto" }, "w1"), "asignado");
  assert.equal(L.estadoParaTrabajador({ ...t, estado: "en_curso" }, "w1"), "en_curso");
  assert.equal(L.estadoParaTrabajador(t, "w5"), "abierto");
});

test("terminaAlDiaSiguiente detecta turnos que cruzan medianoche", () => {
  assert.equal(L.terminaAlDiaSiguiente("20:00", "00:30"), true);
  assert.equal(L.terminaAlDiaSiguiente("20:00", "20:00"), true);
  assert.equal(L.terminaAlDiaSiguiente("11:00", "16:00"), false);
});

test("costoTurno multiplica tarifa, horas y cupo", () => {
  assert.deepEqual(L.costoTurno({ tarifaHora: 6500, inicio: "20:00", fin: "00:30", cupo: 2 }),
    { horas: 4.5, porPersona: 29250, total: 58500 });
  assert.deepEqual(L.costoTurno({ tarifaHora: 0, inicio: "11:00", fin: "16:00", cupo: 1 }),
    { horas: 5, porPersona: 0, total: 0 });
});
test("errorHorario rechaza Desde igual a Hasta", () => {
  const r = L.errorHorario({ fecha: "2026-12-06", inicio: "20:00", fin: "20:00" }, "2026-12-05T12:00");
  assert.equal(r, "Desde y Hasta no pueden ser iguales.");
});
test("errorHorario rechaza un turno que ya empezó", () => {
  const r = L.errorHorario({ fecha: "2026-12-05", inicio: "08:00", fin: "10:00" }, "2026-12-05T12:00");
  assert.equal(r, "Ese horario ya pasó. Elegí uno posterior.");
});
test("errorHorario acepta un turno futuro, también si cruza la medianoche o falta un dato", () => {
  const ahora = "2026-12-05T12:00";
  assert.equal(L.errorHorario({ fecha: "2026-12-05", inicio: "22:00", fin: "03:00" }, ahora), null);
  assert.equal(L.errorHorario({ fecha: "", inicio: "", fin: "" }, ahora), null);
});
test("fechaLimitePago: 72 h después de la salida, contando el cruce de medianoche", () => {
  assert.equal(L.fechaLimitePago({ fecha: "2026-12-05", inicio: "20:00", fin: "00:30" }), "2026-12-09");
  assert.equal(L.fechaLimitePago({ fecha: "2026-12-06", inicio: "11:00", fin: "16:00" }), "2026-12-09");
});
test("turnosConNovedad devuelve los turnos donde eligieron al trabajador y no lo vio", () => {
  const ts = [{ id: "a", novedad: ["w1"] }, { id: "b", novedad: [] }, { id: "c" }, { id: "d", novedad: ["w2"] }];
  assert.deepEqual(L.turnosConNovedad(ts, "w1").map((t) => t.id), ["a"]);
});
