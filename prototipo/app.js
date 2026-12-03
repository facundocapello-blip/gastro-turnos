// Interfaz del prototipo: router por hash, render de pantallas y persistencia local.
import { semilla, HOY_DEMO, ROLES } from "./datos.js";
import * as L from "./logica.js";
import * as E from "./estado.js";

const CLAVE = "gastro-turnos-demo";
const AGC_URL = "https://buenosaires.gob.ar/tramites/inscripcion-al-curso-de-manipulacion-de-alimentos";

// ---------- estado y persistencia ----------
export function cargar() {
  try {
    const guardado = localStorage.getItem(CLAVE);
    return guardado ? JSON.parse(guardado) : semilla();
  } catch {
    return semilla();
  }
}

export function guardar(estado) {
  localStorage.setItem(CLAVE, JSON.stringify(estado));
}

let estado = cargar();
const valorados = new Set(); // valoraciones hechas en esta sesión de demo

// Aplica el resultado de una transición; devuelve true si no hubo error.
export function aplicar(resultado, mensajeOk) {
  if (resultado.error) {
    toast(resultado.error, true);
    return false;
  }
  estado = resultado.estado;
  guardar(estado);
  if (mensajeOk) toast(mensajeOk);
  render();
  return true;
}

// ---------- utilidades de presentación ----------
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const rolEtiqueta = (id) => ROLES.find((r) => r.id === id)?.etiqueta ?? id;
const negocioDe = (t) => estado.negocios.find((n) => n.id === t.negocioId);
const trabajadorPorId = (id) => estado.trabajadores.find((w) => w.id === id);
const turnoPorId = (id) => estado.turnos.find((t) => t.id === id);
const pesos = (n) => "$" + Math.round(n).toLocaleString("es-AR");
const pagoTotal = (t) => t.tarifaHora * L.horasEntre(t.inicio, t.fin);
const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const fechaCorta = (f) => {
  const d = new Date(f + "T00:00:00Z");
  return `${DIAS[d.getUTCDay()]} ${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
};
const fechaLarga = (f) => f.split("-").reverse().join("/");
const horaActual = () => new Date().toTimeString().slice(0, 5);
const estrellasTexto = (vals) => {
  const p = L.promedio(vals);
  return p === null ? "Sin valoraciones" : `★ ${p} (${vals.length})`;
};
const ESTADO_TURNO = {
  abierto: ["Abierto", "primario"], cubierto: ["Cubierto", "ok"], en_curso: ["En curso", "aviso"],
  finalizado: ["Finalizado", ""], cancelado: ["Cancelado", "error"],
};
const chipEstado = (t) => {
  const [txt, cls] = ESTADO_TURNO[t.estado];
  return `<span class="chip ${cls}">${txt}</span>`;
};
const estrellas = (accion, datos) =>
  `<div class="estrellas">${[1, 2, 3, 4, 5].map((n) =>
    `<button type="button" data-accion="${accion}" data-puntaje="${n}" ${datos} aria-label="${n} estrellas">★</button>`).join("")}</div>`;

let toastTimer;
function toast(texto, esError = false) {
  const el = document.getElementById("toast");
  el.textContent = texto;
  el.className = "toast" + (esError ? " error" : "");
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 2600);
}

// ---------- pantallas: trabajador ----------
const yo = () => trabajadorPorId(estado.sesion.trabajadorId);

function avisoCarnet(w) {
  const dias = L.diasParaVencer(w.carnet, HOY_DEMO);
  if (!L.carnetVigente(w.carnet, HOY_DEMO)) {
    return `<div class="aviso rojo">Sin carnet de manipulador vigente: no vas a ver turnos de cocina ni de barra.
      <a class="boton secundario" href="${AGC_URL}" target="_blank" rel="noopener">Hacer el curso gratis (AGC)</a></div>`;
  }
  if (dias <= 30) {
    return `<div class="aviso amarillo">Tu carnet de manipulador vence en ${dias} días (${fechaLarga(w.carnet.vencimiento)}).
      <a class="boton secundario" href="${AGC_URL}" target="_blank" rel="noopener">Renovar gratis (AGC)</a></div>`;
  }
  return `<div class="aviso verde">Carnet de manipulador al día · vence ${fechaLarga(w.carnet.vencimiento)}</div>`;
}

function tarjetaTurno(t, href, extra = "") {
  const neg = negocioDe(t);
  return `<a class="tarjeta" href="${href}">
    <div class="fila"><h2>${esc(rolEtiqueta(t.rol))}</h2><span class="monto">${pesos(pagoTotal(t))}</span></div>
    <p>${esc(neg.nombre)} · <span class="tenue">${esc(neg.barrio)}</span></p>
    <p class="tenue">${fechaCorta(t.fecha)} · ${t.inicio}–${t.fin} · ${L.horasEntre(t.inicio, t.fin)} h · ${pesos(t.tarifaHora)}/h</p>
    ${extra}</a>`;
}

const trabajador = {
  tabs: [["turnos", "Turnos"], ["mis-turnos", "Mis turnos"], ["perfil", "Perfil"]],
  inicial: "turnos",
  pantallas: {
    turnos() {
      const w = yo();
      const lista = L.turnosParaTrabajador(estado.turnos, w, HOY_DEMO);
      const hint = L.carnetVigente(w.carnet, HOY_DEMO) ? "" : avisoCarnet(w);
      if (!lista.length) {
        return `<h1>Turnos para vos</h1>${hint}
          <div class="aviso amarillo">No hay turnos para tus roles ahora. Activá «Disponible hoy» y te avisamos.</div>`;
      }
      return `<h1>Turnos para vos</h1>${hint}
        ${lista.map((t) => tarjetaTurno(t, `#/trabajador/turno/${t.id}`,
          t.postulantes.includes(w.id) ? `<span class="chip primario">Postulado</span>` : "")).join("")}`;
    },

    turno(id) {
      const t = turnoPorId(id);
      if (!t) return `<p>Turno no encontrado.</p>`;
      const w = yo();
      const neg = negocioDe(t);
      let accion;
      if (t.asignados.includes(w.id)) accion = `<div class="aviso verde">¡Estás asignado! Revisalo en «Mis turnos».</div>`;
      else if (t.postulantes.includes(w.id)) accion = `<div class="aviso amarillo">Postulado · esperando que el negocio elija.</div>`;
      else if (t.estado === "abierto") accion = `<button class="boton" data-accion="postular" data-turno="${t.id}">Postularme</button>`;
      else accion = `<div class="aviso rojo">Este turno ya no acepta postulaciones.</div>`;
      return `<a class="link" href="#/trabajador/turnos">← Volver</a>
        <h1>${esc(rolEtiqueta(t.rol))} · ${esc(neg.nombre)}</h1>
        <div class="tarjeta">
          <p><strong>${fechaCorta(t.fecha)}</strong> · ${t.inicio}–${t.fin} (${L.horasEntre(t.inicio, t.fin)} h)</p>
          <p>${esc(neg.direccion)}, ${esc(neg.barrio)}</p>
          <p class="monto">${pesos(pagoTotal(t))} <span class="tenue">(${pesos(t.tarifaHora)}/h)</span></p>
          <p class="tenue">Negocio: ${estrellasTexto(neg.valoraciones)} ${neg.verificado ? '<span class="chip ok">Verificado</span>' : ""}</p>
        </div>
        <div class="tarjeta"><p><strong>Dress code:</strong> ${esc(t.dressCode || "—")}</p>
          <p><strong>Notas:</strong> ${esc(t.notas || "—")}</p>
          <p class="tenue">Cupo: ${t.asignados.length}/${t.cupo}</p></div>
        ${accion}`;
    },

    "mis-turnos"() {
      const w = yo();
      const mios = estado.turnos
        .filter((t) => t.postulantes.includes(w.id) || t.asignados.includes(w.id))
        .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.inicio.localeCompare(b.inicio));
      if (!mios.length) return `<h1>Mis turnos</h1><p class="tenue">Todavía no te postulaste a ningún turno.</p>`;
      const item = (t) => {
        const asignado = t.asignados.includes(w.id);
        const f = t.fichadas[w.id] ?? {};
        let extra = asignado ? chipEstado(t) : `<span class="chip primario">Postulado</span>`;
        if (asignado && t.estado === "cubierto")
          extra += `<button class="boton" data-accion="entrada" data-turno="${t.id}">Escanear QR de entrada</button>`;
        if (asignado && t.estado === "en_curso" && f.entrada && !f.salida)
          extra += `<p class="tenue">Entrada ${f.entrada}</p><button class="boton" data-accion="salida" data-turno="${t.id}">Escanear QR de salida</button>`;
        if (asignado && t.estado === "finalizado") {
          extra += f.entrada ? `<p class="tenue">Trabajaste ${f.entrada}–${f.salida ?? "?"}</p>` : "";
          extra += valorados.has(`w:${t.id}`)
            ? `<p class="tenue">¡Gracias por valorar!</p>`
            : `<p>Valorá al negocio:</p>${estrellas("valorar-negocio", `data-turno="${t.id}" data-negocio="${t.negocioId}"`)}`;
        }
        return `<div class="tarjeta">${tarjetaTurno(t, `#/trabajador/turno/${t.id}`).replace(/^<a class="tarjeta"/, '<a class="link-tarjeta"')}${extra}</div>`;
      };
      return `<h1>Mis turnos</h1>${mios.map(item).join("")}`;
    },

    perfil() {
      const w = yo();
      const finalizados = estado.turnos.filter((t) => t.estado === "finalizado" && t.asignados.includes(w.id)).length;
      return `<h1>${esc(w.nombre)}</h1>
        <div class="tarjeta">
          <p class="tenue">${esc(w.barrio)} · ${estrellasTexto(w.valoraciones)} · ${finalizados} turnos hechos</p>
          <p>${w.verificado ? '<span class="chip ok">Identidad verificada</span>' : '<span class="chip aviso">Verificación pendiente</span>'}</p>
          <p>${w.roles.map((r) => `<span class="chip">${esc(rolEtiqueta(r))} · ${w.experiencia[r] ?? 0} años</span>`).join("")}</p>
        </div>
        <div class="tarjeta"><label class="interruptor">Disponible hoy
          <input type="checkbox" data-accion="disponible" ${w.disponibleHoy ? "checked" : ""}></label></div>
        ${avisoCarnet(w)}
        <p class="tenue">En la app real acá se cargan DNI, CUIL y la foto del carnet; en el prototipo se simulan.</p>`;
    },
  },
};

// ---------- acciones (clicks con data-accion) ----------
const ACCIONES = {
  reiniciar() {
    localStorage.removeItem(CLAVE);
    estado = semilla();
    valorados.clear();
    toast("Demo reiniciada");
    render();
  },
  postular: (d) => aplicar(E.postular(estado, d.turno, yo().id), "¡Listo! Te postulaste."),
  disponible: () => aplicar(E.alternarDisponible(estado, yo().id)),
  entrada: (d) => aplicar(E.ficharEntrada(estado, d.turno, yo().id, horaActual()), "Entrada registrada"),
  salida: (d) => aplicar(E.ficharSalida(estado, d.turno, yo().id, horaActual()), "Salida registrada"),
  "valorar-negocio": (d) => {
    const r = E.valorar(estado, { de: "trabajador", turnoId: d.turno, aId: d.negocio, puntaje: Number(d.puntaje) });
    if (!r.error) valorados.add(`w:${d.turno}`);
    aplicar(r, "¡Gracias por valorar!");
  },
};

// ---------- router ----------
export const VISTAS = { trabajador };

function ruta() {
  const [vista = "trabajador", pantalla, id] = location.hash.replace(/^#\/?/, "").split("/");
  const v = VISTAS[vista] ? vista : "trabajador";
  return { vista: v, pantalla: pantalla || VISTAS[v].inicial, id };
}

export function render() {
  const { vista, pantalla, id } = ruta();
  const def = VISTAS[vista];
  const fn = def.pantallas[pantalla] ?? def.pantallas[def.inicial];
  document.getElementById("app").innerHTML = fn(id);
  document.querySelectorAll("#selector a").forEach((a) =>
    a.classList.toggle("activo", a.dataset.vista === vista));
  document.getElementById("tabs").innerHTML = def.tabs.map(([p, txt]) =>
    `<a href="#/${vista}/${p}" class="${p === pantalla ? "activo" : ""}">${txt}</a>`).join("");
}

if (typeof document !== "undefined") {
  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-accion]");
    if (!el || el.tagName === "INPUT") return;
    ACCIONES[el.dataset.accion]?.(el.dataset, el);
  });
  document.addEventListener("change", (ev) => {
    const el = ev.target.closest("input[data-accion]");
    if (el) ACCIONES[el.dataset.accion]?.(el.dataset, el);
  });
  document.addEventListener("submit", (ev) => {
    const form = ev.target.closest("form[data-form]");
    if (!form) return;
    ev.preventDefault();
    ACCIONES[form.dataset.form]?.(Object.fromEntries(new FormData(form)), form);
  });
  window.addEventListener("hashchange", render);
  render();
}
