// Datos 100 % ficticios para la demo del piloto en Palermo (CABA).
// Nombres de personas y locales inventados; CUIL/CUIT siempre 00-00000000-0.

export const HOY_DEMO = "2026-12-05";

export const ROLES = [
  { id: "mozo", etiqueta: "Mozo/a" },
  { id: "cocinero", etiqueta: "Cocinero/a" },
  { id: "ayudante_cocina", etiqueta: "Ayudante de cocina" },
  { id: "barman", etiqueta: "Barman" },
  { id: "bachero", etiqueta: "Bachero/a" },
  { id: "eventos", etiqueta: "Personal de eventos" },
];

// Básicos mensuales de EJEMPLO (no oficiales) para sugerir el piso por hora.
export const BASICOS_EJEMPLO = {
  mozo: 990555,
  cocinero: 1100000,
  ayudante_cocina: 950000,
  barman: 1050000,
  bachero: 900000,
  eventos: 990555,
};

const ID_FICTICIO = "00-00000000-0";

const w = (id, nombre, roles, experiencia, barrio, vencimiento, extra = {}) => ({
  id, nombre, cuil: ID_FICTICIO, roles, experiencia, barrio,
  carnet: vencimiento ? { vencimiento } : null,
  verificado: true, disponibleHoy: false, valoraciones: [], ...extra,
});

const n = (id, nombre, tipo, direccion, barrio, extra = {}) => ({
  id, nombre, cuit: ID_FICTICIO, tipo, direccion, barrio,
  verificado: true, favoritos: [], valoraciones: [], ...extra,
});

const t = (id, negocioId, rol, cupo, fecha, inicio, fin, tarifaHora, extra = {}) => ({
  id, negocioId, rol, cupo, fecha, inicio, fin, tarifaHora,
  dressCode: "Remera negra y jean", notas: "",
  estado: "abierto", postulantes: [], asignados: [], fichadas: {}, ...extra,
});

export function semilla() {
  return {
    trabajadores: [
      w("w1", "Lucía Ejemplo", ["mozo", "barman"], { mozo: 4, barman: 2 }, "Palermo", "2027-08-10",
        { disponibleHoy: true, valoraciones: [5, 4, 5] }),
      w("w2", "Martín Prueba", ["cocinero", "ayudante_cocina"], { cocinero: 6 }, "Villa Crespo", "2026-12-20",
        { valoraciones: [5, 5] }),
      w("w3", "Carla Demo", ["cocinero"], { cocinero: 3 }, "Colegiales", "2026-11-01",
        { valoraciones: [4] }),
      w("w4", "Diego Ficticio", ["mozo", "eventos"], { mozo: 2, eventos: 3 }, "Palermo", null,
        { valoraciones: [4, 5, 4] }),
      w("w5", "Sofía Muestra", ["barman"], { barman: 5 }, "Almagro", "2028-03-01",
        { valoraciones: [5] }),
      w("w6", "Tomás Borrador", ["bachero", "ayudante_cocina"], { bachero: 1 }, "Chacarita", "2027-05-05"),
      w("w7", "Valentina Ensayo", ["mozo"], { mozo: 1 }, "Palermo", null, { verificado: false }),
      w("w8", "Julián Maqueta", ["eventos", "mozo"], { eventos: 2, mozo: 2 }, "Belgrano", "2027-02-02",
        { valoraciones: [3, 4] }),
    ],
    negocios: [
      n("n1", "Bodegón La Esquina Inventada", "restaurante", "Calle Ficticia 1234", "Palermo Soho",
        { favoritos: ["w4"], valoraciones: [5, 4] }),
      n("n2", "Bar Ensayo", "bar", "Pasaje Demo 456", "Palermo Hollywood", { valoraciones: [4] }),
      n("n3", "Hotel Prueba Palermo", "hotel", "Av. Ejemplo 789", "Palermo Chico"),
      n("n4", "Catering Demo", "catering", "Calle Muestra 321", "Palermo"),
      n("n5", "Café Borrador", "bar", "Calle Maqueta 99", "Palermo Viejo", { verificado: false }),
    ],
    turnos: [
      t("t1", "n1", "mozo", 2, "2026-12-05", "20:00", "00:30", 6500,
        { notas: "Noche de viernes, salón de 40 cubiertos." }),
      t("t2", "n2", "barman", 1, "2026-12-05", "22:00", "03:00", 7000,
        { dressCode: "Todo negro", notas: "Coctelería clásica, barra con 2 personas." }),
      t("t3", "n1", "cocinero", 1, "2026-12-06", "11:00", "16:00", 6000,
        { dressCode: "Chaqueta propia", notas: "Cubrir parrilla por baja." }),
      t("t4", "n4", "eventos", 3, "2026-12-06", "19:00", "01:00", 4200,
        { dressCode: "Camisa blanca y pantalón negro", notas: "Casamiento de 120 personas." }),
      t("t5", "n3", "ayudante_cocina", 1, "2026-12-07", "07:00", "13:00", 5200,
        { notas: "Desayunos del hotel." }),
      t("t6", "n3", "mozo", 1, "2026-12-08", "08:00", "14:00", 5800,
        { estado: "cubierto", postulantes: ["w8"], asignados: ["w8"] }),
      t("t7", "n1", "mozo", 1, "2026-12-04", "20:00", "00:00", 6000,
        { estado: "finalizado", postulantes: ["w4"], asignados: ["w4"],
          fichadas: { w4: { entrada: "20:02", salida: "00:05" } } }),
      t("t8", "n4", "mozo", 2, "2026-12-07", "12:00", "17:00", 6200, { estado: "cancelado" }),
    ],
    sesion: { trabajadorId: "w1", negocioId: "n1" },
  };
}
