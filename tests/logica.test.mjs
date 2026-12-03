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
