// Lógica de dominio pura (sin DOM). Fechas "YYYY-MM-DD", horas "HH:MM".

export const ROLES_CON_CARNET = ["cocinero", "ayudante_cocina", "barman", "bachero"];
export const HORAS_MES_CONVENIO = 208; // valor de ejemplo, no oficial

const DIA_MS = 24 * 60 * 60 * 1000;
const aMinutos = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const diaUTC = (fecha) => Date.parse(fecha + "T00:00:00Z");
const redondear = (n, dec) => Math.round(n * 10 ** dec) / 10 ** dec;

export function pisoPorHora(basicoMensual, horasMes = HORAS_MES_CONVENIO) {
  return Math.ceil(basicoMensual / horasMes);
}

export function validarTarifa(tarifaHora, piso) {
  if (tarifaHora >= piso) return { ok: true, aviso: null };
  return {
    ok: true,
    aviso: `La tarifa está por debajo del piso sugerido ($${piso}/h). Podés publicar igual, pero puede costar cubrir el turno.`,
  };
}

// Duración en minutos; si fin <= inicio el turno termina al día siguiente.
const duracionMin = (inicio, fin) => {
  let d = aMinutos(fin) - aMinutos(inicio);
  if (d <= 0) d += 24 * 60;
  return d;
};

export function horasEntre(inicio, fin) {
  return redondear(duracionMin(inicio, fin) / 60, 2);
}

export function terminaAlDiaSiguiente(inicio, fin) {
  return aMinutos(fin) <= aMinutos(inicio);
}

// Lo que paga el negocio (bruto, sin cargas ni comisión): por persona y por el cupo completo.
export function costoTurno({ tarifaHora, inicio, fin, cupo }) {
  const horas = horasEntre(inicio, fin);
  const porPersona = Math.round(tarifaHora * horas);
  return { horas, porPersona, total: porPersona * cupo };
}

export function diasParaVencer(carnet, hoy) {
  if (!carnet?.vencimiento) return null;
  return Math.round((diaUTC(carnet.vencimiento) - diaUTC(hoy)) / DIA_MS);
}

export function carnetVigente(carnet, hoy) {
  const d = diasParaVencer(carnet, hoy);
  return d !== null && d >= 0;
}

const intervalo = (t) => {
  const desde = diaUTC(t.fecha) + aMinutos(t.inicio) * 60000;
  return [desde, desde + duracionMin(t.inicio, t.fin) * 60000];
};

export function seSuperponen(a, b) {
  const [a1, a2] = intervalo(a);
  const [b1, b2] = intervalo(b);
  return a1 < b2 && b1 < a2;
}

export function turnosParaTrabajador(turnos, trabajador, hoy) {
  return turnos
    .filter((t) => t.estado === "abierto")
    .filter((t) => t.fecha >= hoy)
    .filter((t) => trabajador.roles.includes(t.rol))
    // el carnet tiene que estar vigente el día del turno (igual que en `asignar`)
    .filter((t) => !ROLES_CON_CARNET.includes(t.rol) || carnetVigente(trabajador.carnet, t.fecha))
    .sort((x, y) => x.fecha.localeCompare(y.fecha) || x.inicio.localeCompare(y.inicio));
}

export function promedio(valores) {
  if (!valores?.length) return null;
  return redondear(valores.reduce((s, v) => s + v, 0) / valores.length, 1);
}

const CUBIERTOS = ["cubierto", "en_curso", "finalizado"];

export function metricas(turnos) {
  const publicados = turnos.filter((t) => t.estado !== "cancelado").length;
  const cubiertos = turnos.filter((t) => CUBIERTOS.includes(t.estado)).length;
  return {
    publicados,
    cubiertos,
    tasaCobertura: publicados ? redondear(cubiertos / publicados, 2) : 0,
  };
}

// ¿El turno empieza entre `desde` ("YYYY-MM-DDTHH:MM") y `desde + horas`?
export function empiezaEnMenosDe(turno, desde, horas) {
  const [fecha, hora] = desde.split("T");
  const ref = diaUTC(fecha) + aMinutos(hora) * 60000;
  const [inicio] = intervalo(turno);
  return inicio >= ref && inicio - ref < horas * 3600000;
}

// Qué fichada le toca al trabajador: "entrada", "salida" o null.
export function accionFichada(turno, trabajadorId) {
  if (!turno.asignados.includes(trabajadorId)) return null;
  if (!["abierto", "cubierto", "en_curso"].includes(turno.estado)) return null;
  const f = turno.fichadas?.[trabajadorId] ?? {};
  if (!f.entrada) return "entrada";
  if (!f.salida) return "salida";
  return null;
}

// Situación del trabajador frente a un turno, para mostrarle el mensaje correcto.
export function estadoPostulacion(turno, trabajadorId) {
  if (turno.asignados.includes(trabajadorId)) return "asignado";
  const postulado = turno.postulantes.includes(trabajadorId);
  if (turno.estado === "cancelado") return postulado ? "cancelado" : "cerrado";
  if (turno.estado === "abierto") return postulado ? "esperando" : "disponible";
  return postulado ? "no_elegido" : "cerrado";
}

// En la demo la fichada usa el horario del turno (la fecha de la demo es fija).
export function horaDeFichada(turno, tipo) {
  return tipo === "entrada" ? turno.inicio : turno.fin;
}

export function necesitaCarnet(trabajador) {
  return trabajador.roles.some((r) => ROLES_CON_CARNET.includes(r));
}

// Estado del turno tal como lo ve el trabajador: si ya lo eligieron, «asignado»
// aunque al negocio todavía le falte cubrir cupo.
export function estadoParaTrabajador(turno, trabajadorId) {
  const elegido = turno.asignados.includes(trabajadorId);
  return elegido && ["abierto", "cubierto"].includes(turno.estado) ? "asignado" : turno.estado;
}

// Motivo por el que no se puede publicar ese horario, o null. `ahora` = "YYYY-MM-DDTHH:MM".
export function errorHorario({ fecha, inicio, fin }, ahora) {
  if (inicio && inicio === fin) return "Desde y Hasta no pueden ser iguales.";
  if (fecha && inicio && `${fecha}T${inicio}` < ahora) return "Ese horario ya pasó. Elegí uno posterior.";
  return null;
}

// Día límite del pago de ejemplo: 72 h después de la salida (que puede caer al día siguiente).
export function fechaLimitePago(turno) {
  const dias = (terminaAlDiaSiguiente(turno.inicio, turno.fin) ? 1 : 0) + 3;
  return new Date(diaUTC(turno.fecha) + dias * DIA_MS).toISOString().slice(0, 10);
}

export function turnosConNovedad(turnos, trabajadorId) {
  return turnos.filter((t) => t.novedad?.includes(trabajadorId));
}
