// Transiciones de estado puras: reciben un estado y devuelven { estado, error }.
// Si hay error, devuelven el mismo estado (misma referencia) sin cambios.
import { seSuperponen, carnetVigente, ROLES_CON_CARNET } from "./logica.js";

const ok = (estado) => ({ estado, error: null });
const falla = (estado, error) => ({ estado, error });

// Aplica `cambio` sobre una copia profunda; `cambio` puede devolver un texto de error.
function conCopia(estado, cambio) {
  const copia = structuredClone(estado);
  const error = cambio(copia);
  return error ? falla(estado, error) : ok(copia);
}

const buscarTurno = (s, id) => s.turnos.find((t) => t.id === id);
const buscarTrabajador = (s, id) => s.trabajadores.find((w) => w.id === id);
const buscarNegocio = (s, id) => s.negocios.find((n) => n.id === id);

export function publicarTurno(estado, negocioId, datosTurno) {
  return conCopia(estado, (s) => {
    if (!buscarNegocio(s, negocioId)) return "Negocio inexistente";
    s.turnos.push({
      dressCode: "", notas: "", ...datosTurno,
      id: "t" + (s.turnos.length + 1), negocioId,
      estado: "abierto", postulantes: [], asignados: [], fichadas: {},
    });
  });
}

export function postular(estado, turnoId, trabajadorId) {
  return conCopia(estado, (s) => {
    const t = buscarTurno(s, turnoId);
    if (!t) return "Turno inexistente";
    if (t.estado !== "abierto") return "Este turno ya no acepta postulaciones";
    if (t.postulantes.includes(trabajadorId)) return "Ya te postulaste";
    t.postulantes.push(trabajadorId);
  });
}

export function asignar(estado, turnoId, trabajadorId) {
  return conCopia(estado, (s) => {
    const t = buscarTurno(s, turnoId);
    const w = buscarTrabajador(s, trabajadorId);
    if (!t || !w) return "Turno o trabajador inexistente";
    if (t.estado === "cancelado" || t.estado === "finalizado") return "El turno no admite asignaciones";
    if (t.asignados.includes(trabajadorId)) return "Ya está asignado";
    if (t.asignados.length >= t.cupo) return "Cupo completo";
    if (ROLES_CON_CARNET.includes(t.rol) && !carnetVigente(w.carnet, t.fecha))
      return "Carnet de manipulador vencido o faltante";
    const choca = s.turnos.some((o) => o.id !== t.id && o.estado !== "cancelado"
      && o.asignados.includes(trabajadorId) && seSuperponen(o, t));
    if (choca) return "Ya tiene un turno en ese horario";
    t.asignados.push(trabajadorId);
    t.novedad = [...(t.novedad ?? []).filter((id) => id !== trabajadorId), trabajadorId];
    if (!t.postulantes.includes(trabajadorId)) t.postulantes.push(trabajadorId);
    if (t.asignados.length >= t.cupo) t.estado = "cubierto";
  });
}

export function ficharEntrada(estado, turnoId, trabajadorId, hora) {
  return conCopia(estado, (s) => {
    const t = buscarTurno(s, turnoId);
    if (!t?.asignados.includes(trabajadorId)) return "No estás asignado a este turno";
    if (t.estado === "cancelado" || t.estado === "finalizado") return "El turno ya no está activo";
    t.fichadas[trabajadorId] = { ...t.fichadas[trabajadorId], entrada: hora };
    t.estado = "en_curso";
  });
}

export function ficharSalida(estado, turnoId, trabajadorId, hora) {
  return conCopia(estado, (s) => {
    const t = buscarTurno(s, turnoId);
    if (!t?.asignados.includes(trabajadorId)) return "No estás asignado a este turno";
    if (!t.fichadas[trabajadorId]?.entrada) return "Primero fichá la entrada";
    t.fichadas[trabajadorId].salida = hora;
    if (t.asignados.every((id) => t.fichadas[id]?.salida)) t.estado = "finalizado";
  });
}

export function valorar(estado, { de, turnoId, aId, puntaje }) {
  return conCopia(estado, (s) => {
    if (!Number.isInteger(puntaje) || puntaje < 1 || puntaje > 5) return "El puntaje va de 1 a 5";
    if (!buscarTurno(s, turnoId)) return "Turno inexistente";
    const destino = de === "negocio" ? buscarTrabajador(s, aId) : buscarNegocio(s, aId);
    if (!destino) return "Destinatario inexistente";
    destino.valoraciones.push(puntaje);
  });
}

export function alternarFavorito(estado, negocioId, trabajadorId) {
  return conCopia(estado, (s) => {
    const neg = buscarNegocio(s, negocioId);
    if (!neg) return "Negocio inexistente";
    neg.favoritos = neg.favoritos.includes(trabajadorId)
      ? neg.favoritos.filter((id) => id !== trabajadorId)
      : [...neg.favoritos, trabajadorId];
  });
}

export function verificar(estado, tipo, id) {
  return conCopia(estado, (s) => {
    const x = tipo === "trabajador" ? buscarTrabajador(s, id) : buscarNegocio(s, id);
    if (!x) return "No encontrado";
    x.verificado = true;
  });
}

export function cancelarTurno(estado, turnoId) {
  return conCopia(estado, (s) => {
    const t = buscarTurno(s, turnoId);
    if (!t) return "Turno inexistente";
    if (t.estado === "finalizado") return "No se puede cancelar un turno finalizado";
    t.estado = "cancelado";
  });
}

export function alternarDisponible(estado, trabajadorId) {
  return conCopia(estado, (s) => {
    const w = buscarTrabajador(s, trabajadorId);
    if (!w) return "Trabajador inexistente";
    w.disponibleHoy = !w.disponibleHoy;
  });
}

export function cambiarSesion(estado, { trabajadorId, negocioId }) {
  return conCopia(estado, (s) => {
    if (trabajadorId !== undefined && !buscarTrabajador(s, trabajadorId)) return "Trabajador inexistente";
    if (negocioId !== undefined && !buscarNegocio(s, negocioId)) return "Negocio inexistente";
    s.sesion = { ...s.sesion, ...(trabajadorId && { trabajadorId }), ...(negocioId && { negocioId }) };
  });
}

export function retirarPostulacion(estado, turnoId, trabajadorId) {
  return conCopia(estado, (s) => {
    const t = buscarTurno(s, turnoId);
    if (!t?.postulantes.includes(trabajadorId) || t.asignados.includes(trabajadorId))
      return "No estás postulado a este turno";
    t.postulantes = t.postulantes.filter((id) => id !== trabajadorId);
  });
}

// El asignado avisa que no puede ir (antes de fichar la entrada): libera el lugar y el turno se reabre.
export function liberarTurno(estado, turnoId, trabajadorId) {
  return conCopia(estado, (s) => {
    const t = buscarTurno(s, turnoId);
    if (!t?.asignados.includes(trabajadorId)) return "No estás asignado a este turno";
    if (!["abierto", "cubierto"].includes(t.estado) || t.fichadas[trabajadorId]?.entrada)
      return "Ya no podés liberar este turno";
    t.asignados = t.asignados.filter((id) => id !== trabajadorId);
    t.novedad = (t.novedad ?? []).filter((id) => id !== trabajadorId);
    t.postulantes = t.postulantes.filter((id) => id !== trabajadorId);
    t.estado = "abierto";
  });
}

// El trabajador abrió el turno donde lo eligieron: la novedad deja de estar encendida.
export function marcarVisto(estado, turnoId, trabajadorId) {
  const t = buscarTurno(estado, turnoId);
  if (!t?.novedad?.includes(trabajadorId)) return ok(estado);
  return conCopia(estado, (s) => {
    const u = buscarTurno(s, turnoId);
    u.novedad = u.novedad.filter((id) => id !== trabajadorId);
  });
}
