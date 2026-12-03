// Interfaz del prototipo: router por hash, render de pantallas y persistencia local.
import { semilla, HOY_DEMO, ROLES, BASICOS_EJEMPLO } from "./datos.js";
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
  try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch { /* sin almacenamiento: la demo sigue en memoria */ }
}

// Confirmación visible en la misma pantalla (confirm() no anda dentro de un iframe); se cierra sola a los 5 s.
let confirmando = null;
let confirmTimer;
const cerrarConfirmacion = () => { confirmando = null; clearTimeout(confirmTimer); };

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
const horasTxt = (t) => L.horasEntre(t.inicio, t.fin).toLocaleString("es-AR");
const pagoTotal = (t) => t.tarifaHora * L.horasEntre(t.inicio, t.fin);
const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const fechaCorta = (f) => {
  const d = new Date(f + "T00:00:00Z");
  return `${DIAS[d.getUTCDay()]} ${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
};
const fechaLarga = (f) => f.split("-").reverse().join("/");
const estrellasTexto = (vals) => {
  const p = L.promedio(vals);
  return p === null ? "Sin valoraciones" : `★ ${p} (${vals.length})`;
};
const ESTADO_TURNO = {
  abierto: ["Abierto", "primario"], cubierto: ["Cubierto", "ok"], en_curso: ["En curso", "aviso"],
  finalizado: ["Finalizado", ""], cancelado: ["Cancelado", "error"], asignado: ["Asignado", "ok"],
};
const chipEstado = (t, trabajadorId) => {
  const [txt, cls] = ESTADO_TURNO[trabajadorId ? L.estadoParaTrabajador(t, trabajadorId) : t.estado];
  return `<span class="chip ${cls}">${txt}</span>`;
};
const estrellas = (accion, datos, quien) =>
  `<div class="estrellas" role="group" aria-label="Valorá ${esc(quien)} de 1 a 5 estrellas">${[1, 2, 3, 4, 5].map((n) =>
    `<button type="button" data-accion="${accion}" data-puntaje="${n}" ${datos} aria-label="${n} ${n === 1 ? "estrella" : "estrellas"}">★</button>`).join("")}</div>`;

// Botón que pide confirmación: el primer toque muestra la pregunta con «Sí» y «No».
function confirmable({ clave, etiqueta, pregunta, si, accion, datos }) {
  if (confirmando !== clave)
    return `<button type="button" class="boton secundario" data-accion="pedir-confirmacion" data-clave="${clave}">${etiqueta}</button>`;
  return `<div class="aviso rojo confirmar" role="group" aria-labelledby="confirmar-pregunta">
    <p id="confirmar-pregunta"><strong>${pregunta}</strong></p>
    <div class="dos"><button type="button" class="boton peligro" data-accion="${accion}" ${datos}>${si}</button>
      <button type="button" class="boton secundario" data-accion="descartar-confirmacion">No</button></div>
    <p class="tenue">Si no elegís, se cierra en 5 segundos.</p></div>`;
}
const noPuedoIr = (t) => confirmable({
  clave: `liberar:${t.id}`, etiqueta: "No puedo ir",
  pregunta: "¿Liberás tu lugar? El turno se vuelve a publicar. En la app real se avisaría al negocio.",
  si: "Sí, libero el lugar", accion: "liberar", datos: `data-turno="${t.id}"`,
});
const botonRetirar = (t) =>
  `<button type="button" class="boton secundario" data-accion="retirar" data-turno="${t.id}">Retirar postulación</button>`;
const puedeLiberar = (t, wid) => t.asignados.includes(wid) && ["abierto", "cubierto"].includes(t.estado) && !t.fichadas[wid]?.entrada;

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
  if (!L.necesitaCarnet(w)) return "";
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
    <p class="tenue">${fechaCorta(t.fecha)} · ${t.inicio}–${t.fin} · ${horasTxt(t)} h · ${pesos(t.tarifaHora)}/h</p>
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
          <div class="aviso amarillo">No hay turnos para tus roles ahora. En la app real, con «Disponible hoy» activado te avisaríamos.</div>`;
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
      const accion = {
        asignado: `<div class="aviso verde">¡Estás asignado! Revisalo en «Mis turnos».</div>${puedeLiberar(t, w.id) ? noPuedoIr(t) : ""}`,
        esperando: `<div class="aviso amarillo">Postulado · esperando que el negocio elija.</div>${botonRetirar(t)}`,
        disponible: `<div class="accion-fija"><button class="boton" data-accion="postular" data-turno="${t.id}">Postularme · ${pesos(pagoTotal(t))}</button></div>`,
        cancelado: `<div class="aviso rojo">El negocio canceló este turno.</div>`,
        no_elegido: `<div class="aviso rojo">El negocio eligió a otra persona. ¡Seguí postulándote!</div>`,
        cerrado: `<div class="aviso rojo">Este turno ya no acepta postulaciones.</div>`,
      }[L.estadoPostulacion(t, w.id)];
      return `<a class="link" href="#/trabajador/turnos">← Volver</a>
        <h1>${esc(rolEtiqueta(t.rol))} · ${esc(neg.nombre)}</h1>
        <div class="tarjeta">
          <p><strong>${fechaCorta(t.fecha)}</strong> · ${t.inicio}–${t.fin} (${horasTxt(t)} h)${L.terminaAlDiaSiguiente(t.inicio, t.fin) ? " · termina al día siguiente" : ""}</p>
          <p>${esc(neg.direccion)}, ${esc(neg.barrio)}</p>
          <p class="tenue">Negocio: ${estrellasTexto(neg.valoraciones)} ${neg.verificado ? '<span class="chip ok">Verificado</span>' : ""}</p>
        </div>
        <div class="tarjeta cobro">
          <p class="monto">Cobrás ${pesos(pagoTotal(t))}</p>
          <p>${horasTxt(t)} h × ${pesos(t.tarifaHora)}/h · bruto</p>
          <p><strong>Cuándo:</strong> dentro de las 72 h de fichar la salida.<br><strong>Cómo:</strong> transferencia a tu CBU o CVU.</p>
          <p class="tenue">Condiciones de ejemplo, a validar en el piloto.</p>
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
        const situacion = L.estadoPostulacion(t, w.id);
        let extra = situacion === "esperando" ? `<span class="chip primario">Postulado</span>${botonRetirar(t)}`
          : situacion === "no_elegido" ? `<span class="chip error">No elegido</span>` : chipEstado(t, w.id);
        const fichada = L.accionFichada(t, w.id);
        if (fichada === "entrada")
          extra += `<button class="boton" data-accion="entrada" data-turno="${t.id}">Simular QR de entrada</button>`;
        if (puedeLiberar(t, w.id)) extra += noPuedoIr(t);
        if (fichada === "salida")
          extra += `<p class="tenue">Entrada ${f.entrada}</p><button class="boton" data-accion="salida" data-turno="${t.id}">Simular QR de salida</button>`;
        if (asignado && t.estado === "finalizado") {
          extra += f.entrada ? `<p class="tenue">Trabajaste ${f.entrada}–${f.salida ?? "?"}</p>` : "";
          extra += valorados.has(`w:${t.id}`)
            ? `<p class="tenue">¡Gracias por valorar!</p>`
            : `<p>Valorá al negocio:</p>${estrellas("valorar-negocio", `data-turno="${t.id}" data-negocio="${t.negocioId}"`, negocioDe(t).nombre)}`;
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


// ---------- pantallas: negocio ----------
const miNegocio = () => estado.negocios.find((n) => n.id === estado.sesion.negocioId);
const ORDEN_ESTADOS = ["abierto", "cubierto", "en_curso", "finalizado", "cancelado"];
const FECHA_DEFECTO = "2026-12-06";

function pisoDe(rol) {
  return L.pisoPorHora(BASICOS_EJEMPLO[rol]);
}

function badgesTrabajador(w, t) {
  const turnosHechos = estado.turnos.filter((x) => x.estado === "finalizado" && x.asignados.includes(w.id)).length;
  const fechaRef = t?.fecha ?? HOY_DEMO;
  const carnet = L.carnetVigente(w.carnet, fechaRef)
    ? '<span class="chip ok">Carnet al día</span>'
    : (L.ROLES_CON_CARNET.includes(t?.rol) ? '<span class="chip error">Sin carnet vigente</span>' : "");
  const fav = miNegocio().favoritos.includes(w.id) ? '<span class="chip primario">★ Favorito</span>' : "";
  return `<p class="tenue">${estrellasTexto(w.valoraciones)} · ${turnosHechos} turnos hechos</p>
    <p>${w.verificado ? '<span class="chip ok">Verificado</span>' : '<span class="chip aviso">Sin verificar</span>'} ${carnet} ${fav}</p>`;
}

const negocio = {
  tabs: [["publicar", "Publicar"], ["turnos", "Mis turnos"], ["favoritos", "Favoritos"]],
  inicial: "publicar",
  pantallas: {
    publicar(invitadoId) {
      const invitado = invitadoId ? trabajadorPorId(invitadoId) : null;
      const rol = invitado?.roles[0] ?? "mozo";
      const piso = pisoDe(rol);
      const inicial = { tarifaHora: piso, inicio: "20:00", fin: "00:00", cupo: 1, fecha: FECHA_DEFECTO };
      return `<h1>Publicá un turno</h1>
        <form data-form="publicar" class="tarjeta">
          <label for="f-rol">Rol</label>
          <select id="f-rol" name="rol">${ROLES.map((r) => `<option value="${r.id}" ${r.id === rol ? "selected" : ""}>${r.etiqueta}</option>`).join("")}</select>
          <div class="dos"><div><label for="f-cupo">Cupo</label><input id="f-cupo" name="cupo" type="number" min="1" max="10" value="1" required></div>
            <div><label for="f-fecha">Fecha</label><input id="f-fecha" name="fecha" type="date" value="${FECHA_DEFECTO}" min="${HOY_DEMO}" required></div></div>
          <div class="dos"><div><label for="f-inicio">Desde</label><input id="f-inicio" name="inicio" type="time" value="20:00" required></div>
            <div><label for="f-fin">Hasta</label><input id="f-fin" name="fin" type="time" value="00:00" required aria-describedby="f-dia-siguiente"></div></div>
          <p class="tenue" id="f-dia-siguiente">${textoDiaSiguiente(inicial)}</p>
          <label for="f-tarifa">Tarifa por hora ($)</label>
          <input id="f-tarifa" name="tarifaHora" type="number" min="1" step="1" value="${piso}" required aria-describedby="piso-texto aviso-tarifa">
          <p class="tenue" id="piso-texto">Piso sugerido: ${pesos(piso)}/h (valores de ejemplo, no oficiales)</p>
          <div id="aviso-tarifa" aria-live="polite"></div>
          <div id="error-horario" aria-live="polite"></div>
          <div class="costo" id="costo" aria-live="polite">${textoCosto(inicial)}</div>
          <label for="f-dress">Dress code</label><input id="f-dress" name="dressCode" placeholder="Ej.: remera negra y jean">
          <label for="f-notas">Notas</label><textarea id="f-notas" name="notas" rows="2" placeholder="Ej.: salón de 40 cubiertos"></textarea>
          <div class="accion-fija"><button class="boton" type="submit">Publicar turno</button></div>
        </form>`;
    },

    turnos() {
      const mios = estado.turnos.filter((t) => t.negocioId === miNegocio().id);
      if (!mios.length) return `<h1>Mis turnos</h1><p class="tenue">Todavía no publicaste turnos.</p>`;
      return `<h1>Mis turnos</h1>` + ORDEN_ESTADOS.map((e) => {
        const grupo = mios.filter((t) => t.estado === e)
          .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.inicio.localeCompare(b.inicio));
        if (!grupo.length) return "";
        return `<h3>${ESTADO_TURNO[e][0]}</h3>` + grupo.map((t) => `<a class="tarjeta" href="#/negocio/turno/${t.id}">
          <div class="fila"><h2>${esc(rolEtiqueta(t.rol))}</h2>${chipEstado(t)}</div>
          <p class="tenue">${fechaCorta(t.fecha)} · ${t.inicio}–${t.fin} · ${pesos(t.tarifaHora)}/h</p>
          <p>${t.asignados.length}/${t.cupo} cubiertos · ${t.postulantes.length} postulantes</p></a>`).join("");
      }).join("");
    },

    turno(id) {
      const t = turnoPorId(id);
      if (!t || t.negocioId !== miNegocio().id) return `<p>Turno no encontrado.</p>`;
      const postulantes = t.postulantes.map(trabajadorPorId).filter(Boolean);
      const lista = postulantes.length ? postulantes.map((w) => {
        const asignado = t.asignados.includes(w.id);
        const f = t.fichadas[w.id];
        const fichada = f?.entrada ? `<p class="tenue">Entrada ${f.entrada}${f.salida ? ` · salida ${f.salida}` : ""}</p>` : "";
        const boton = asignado ? '<span class="chip ok">Asignado</span>'
          : t.estado === "abierto" ? `<button class="boton chico" data-accion="elegir" data-turno="${t.id}" data-trabajador="${w.id}">Elegir</button>` : "";
        return `<div class="tarjeta"><div class="fila"><h2>${esc(w.nombre)}</h2>${boton}</div>${badgesTrabajador(w, t)}${fichada}</div>`;
      }).join("") : `<p class="tenue">Todavía no hay postulantes. En la app real te avisaríamos cuando alguien se postule.</p>`;
      const qr = ["cubierto", "en_curso"].includes(t.estado)
        ? `<h3>QR del local</h3><p class="tenue">El equipo lo escanea al entrar y al salir.</p><div class="qr"><span>${t.id}</span></div>` : "";
      const valorar = t.estado === "finalizado" ? `<a class="boton" href="#/negocio/valorar/${t.id}">Valorar al equipo</a>` : "";
      const avisados = new Set([...t.postulantes, ...t.asignados]).size;
      const cancelar = ["abierto", "cubierto"].includes(t.estado) ? confirmable({
        clave: `cancelar:${t.id}`, etiqueta: "Cancelar turno",
        pregunta: `¿Cancelás este turno? ${avisados ? `En la app real se avisaría a ${avisados} ${avisados === 1 ? "persona" : "personas"}.` : "Nadie se postuló todavía."}`,
        si: "Sí, cancelar", accion: "cancelar", datos: `data-turno="${t.id}"`,
      }) : "";
      return `<a class="link" href="#/negocio/turnos">← Volver</a>
        <h1>${esc(rolEtiqueta(t.rol))} · ${fechaCorta(t.fecha)}</h1>
        <div class="tarjeta"><div class="fila"><span>${t.inicio}–${t.fin} · ${pesos(t.tarifaHora)}/h</span>${chipEstado(t)}</div>
          <p>${t.asignados.length}/${t.cupo} cubiertos</p>
          <p class="tenue">${esc(t.notas || "")}</p></div>
        <h3>Postulantes</h3>${lista}${qr}${valorar}${cancelar}`;
    },

    valorar(id) {
      const t = turnoPorId(id);
      if (!t) return `<p>Turno no encontrado.</p>`;
      const neg = miNegocio();
      return `<a class="link" href="#/negocio/turno/${t.id}">← Volver</a><h1>¿Cómo trabajó el equipo?</h1>` +
        t.asignados.map(trabajadorPorId).map((w) => {
          const yaValorado = valorados.has(`n:${t.id}:${w.id}`);
          const esFav = neg.favoritos.includes(w.id);
          return `<div class="tarjeta"><h2>${esc(w.nombre)}</h2>
            ${yaValorado ? '<p class="tenue">¡Gracias por valorar!</p>'
              : estrellas("valorar-trabajador", `data-turno="${t.id}" data-trabajador="${w.id}"`, w.nombre)}
            <button class="boton ${esFav ? "secundario" : ""}" data-accion="favorito" data-trabajador="${w.id}">
              ${esFav ? "Quitar de favoritos" : "★ Agregar a favoritos"}</button></div>`;
        }).join("");
    },

    favoritos() {
      const favs = miNegocio().favoritos.map(trabajadorPorId).filter(Boolean);
      if (!favs.length) return `<h1>Favoritos</h1><p class="tenue">Cuando valores a alguien, agregalo a favoritos para volver a llamarlo.</p>`;
      return `<h1>Favoritos</h1>` + favs.map((w) => `<div class="tarjeta"><h2>${esc(w.nombre)}</h2>
        <p>${w.roles.map((r) => `<span class="chip">${esc(rolEtiqueta(r))}</span>`).join("")}</p>
        ${badgesTrabajador(w)}
        <a class="boton secundario" href="#/negocio/publicar/${w.id}">Publicar un turno</a></div>`).join("");
    },
  },
};

function textoDiaSiguiente({ inicio, fin, fecha }) {
  if (!inicio || !fin || !L.terminaAlDiaSiguiente(inicio, fin)) return "";
  const d = new Date(fecha + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + 1);
  const siguiente = fecha ? ` (${fechaCorta(d.toISOString().slice(0, 10))})` : "";
  return `Termina al día siguiente${siguiente}.`;
}

function textoCosto({ tarifaHora, inicio, fin, cupo }) {
  const tarifa = Number(tarifaHora), personas = Number(cupo);
  if (!(tarifa > 0) || !(personas >= 1) || !inicio || !fin || inicio === fin)
    return `<span class="costo-rotulo">Total estimado</span><span class="tenue">Completá cupo, horario y tarifa.</span>`;
  const c = L.costoTurno({ tarifaHora: tarifa, inicio, fin, cupo: personas });
  return `<span class="costo-rotulo">Total estimado</span>
    <span class="monto">${pesos(c.total)}</span>
    <span class="tenue">${personas} ${personas === 1 ? "persona" : "personas"} × ${c.horas.toLocaleString("es-AR")} h × ${pesos(tarifa)}/h · bruto, sin cargas ni comisión</span>`;
}

function actualizarFormulario(form, campo) {
  const piso = pisoDe(form.rol.value);
  if (campo === "rol") form.tarifaHora.value = piso;
  form.querySelector("#piso-texto").textContent = `Piso sugerido: ${pesos(piso)}/h (valores de ejemplo, no oficiales)`;
  const { aviso } = L.validarTarifa(Number(form.tarifaHora.value), piso);
  form.querySelector("#aviso-tarifa").innerHTML = aviso ? `<div class="aviso amarillo">${esc(aviso)}</div>` : "";
  const datos = Object.fromEntries(new FormData(form));
  form.querySelector("#f-dia-siguiente").textContent = datos.inicio === datos.fin ? "" : textoDiaSiguiente(datos);
  form.querySelector("#costo").innerHTML = textoCosto(datos);
  const error = L.errorHorario(datos, AHORA_DEMO);
  form.querySelector("#error-horario").innerHTML = error ? `<div class="aviso rojo">${error}</div>` : "";
}


// ---------- pantallas: admin ----------
const AHORA_DEMO = HOY_DEMO + "T12:00";

const admin = {
  tabs: [["inicio", "Inicio"], ["verificaciones", "Verificar"], ["sin-cubrir", "Sin cubrir"], ["sesion", "Ver como"]],
  inicial: "inicio",
  pantallas: {
    inicio() {
      const m = L.metricas(estado.turnos);
      const urgentes = estado.turnos.filter((t) => t.estado === "abierto" && L.empiezaEnMenosDe(t, AHORA_DEMO, 24)).length;
      const pendientes = estado.trabajadores.filter((w) => !w.verificado).length + estado.negocios.filter((n) => !n.verificado).length;
      return `<h1>Panel del piloto · Palermo</h1>
        <p class="tenue">Demo al ${fechaLarga(HOY_DEMO)} 12:00</p>
        <div class="metricas">
          <div class="tarjeta"><strong>${m.publicados}</strong><span class="tenue">publicados</span></div>
          <div class="tarjeta"><strong>${m.cubiertos}</strong><span class="tenue">cubiertos</span></div>
          <div class="tarjeta"><strong>${Math.round(m.tasaCobertura * 100)}%</strong><span class="tenue">cobertura</span></div>
        </div>
        ${urgentes ? `<a class="aviso rojo" style="display:block" href="#/admin/sin-cubrir">${urgentes} turno(s) abiertos empiezan en menos de 24 h →</a>`
          : '<div class="aviso verde">No hay turnos urgentes sin cubrir.</div>'}
        ${pendientes ? `<a class="aviso amarillo" style="display:block" href="#/admin/verificaciones">${pendientes} verificación(es) pendientes →</a>` : ""}
        <p class="tenue">Métricas a seguir en el piloto: cobertura, tiempo hasta cubrir, no-shows y recompra a 30 días.</p>`;
    },

    verificaciones() {
      const ws = estado.trabajadores.filter((w) => !w.verificado);
      const ns = estado.negocios.filter((n) => !n.verificado);
      const carnets = estado.trabajadores.filter((w) => w.carnet && (L.diasParaVencer(w.carnet, HOY_DEMO) <= 30));
      const fila = (nombre, detalle, tipo, id) => `<div class="tarjeta"><div class="fila"><div><h2>${esc(nombre)}</h2>
        <p class="tenue">${esc(detalle)}</p></div>
        <button class="boton chico" data-accion="aprobar" data-tipo="${tipo}" data-id="${id}">Aprobar</button></div></div>`;
      return `<h1>Verificaciones</h1>
        <h3>Trabajadores</h3>${ws.length ? ws.map((w) => fila(w.nombre, "DNI y CUIL de ejemplo · sin fotos en el prototipo", "trabajador", w.id)).join("") : '<p class="tenue">Nada pendiente.</p>'}
        <h3>Negocios</h3>${ns.length ? ns.map((n) => fila(n.nombre, `CUIT cargado · ${n.direccion}`, "negocio", n.id)).join("") : '<p class="tenue">Nada pendiente.</p>'}
        <h3>Carnets vencidos o por vencer</h3>
        ${carnets.length ? carnets.map((w) => {
          const d = L.diasParaVencer(w.carnet, HOY_DEMO);
          return `<div class="tarjeta"><div class="fila"><h2>${esc(w.nombre)}</h2>
            <span class="chip ${d < 0 ? "error" : "aviso"}">${d < 0 ? "Vencido" : `Vence en ${d} días`}</span></div></div>`;
        }).join("") : '<p class="tenue">Todos al día.</p>'}`;
    },

    "sin-cubrir"() {
      const abiertos = estado.turnos.filter((t) => t.estado === "abierto")
        .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.inicio.localeCompare(b.inicio));
      if (!abiertos.length) return `<h1>Sin cubrir</h1><p class="tenue">Todos los turnos están cubiertos.</p>`;
      return `<h1>Sin cubrir</h1>` + abiertos.map((t) => {
        const urgente = L.empiezaEnMenosDe(t, AHORA_DEMO, 24);
        return `<div class="tarjeta"><div class="fila"><h2>${esc(rolEtiqueta(t.rol))}</h2>
          ${urgente ? '<span class="chip error">&lt; 24 h</span>' : ""}</div>
          <p>${esc(negocioDe(t).nombre)}</p>
          <p class="tenue">${fechaCorta(t.fecha)} · ${t.inicio}–${t.fin} · ${t.asignados.length}/${t.cupo} · ${t.postulantes.length} postulantes</p></div>`;
      }).join("");
    },

    sesion() {
      const opt = (lista, actual) => lista.map((x) =>
        `<option value="${x.id}" ${x.id === actual ? "selected" : ""}>${esc(x.nombre)}</option>`).join("");
      return `<h1>Ver como…</h1>
        <p class="tenue">Para la demo en entrevistas: elegí qué trabajador y qué negocio están usando la app.</p>
        <div class="tarjeta"><label for="s-trabajador">Trabajador</label>
          <select id="s-trabajador" data-sesion="trabajadorId">${opt(estado.trabajadores, estado.sesion.trabajadorId)}</select>
          <a class="boton secundario" href="#/trabajador/turnos">Ir a la vista Trabajador</a></div>
        <div class="tarjeta"><label for="s-negocio">Negocio</label>
          <select id="s-negocio" data-sesion="negocioId">${opt(estado.negocios, estado.sesion.negocioId)}</select>
          <a class="boton secundario" href="#/negocio/turnos">Ir a la vista Negocio</a></div>`;
    },
  },
};

// ---------- acciones (clicks con data-accion) ----------
const ACCIONES = {
  reiniciar() {
    cerrarConfirmacion();
    try { localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ }
    estado = semilla();
    valorados.clear();
    toast("Demo reiniciada");
    render();
  },
  postular: (d) => aplicar(E.postular(estado, d.turno, yo().id), "¡Listo! Te postulaste."),
  disponible: () => aplicar(E.alternarDisponible(estado, yo().id)),
  entrada: (d) => aplicar(E.ficharEntrada(estado, d.turno, yo().id,
    L.horaDeFichada(turnoPorId(d.turno), "entrada")), "Entrada registrada"),
  salida: (d) => aplicar(E.ficharSalida(estado, d.turno, yo().id,
    L.horaDeFichada(turnoPorId(d.turno), "salida")), "Salida registrada"),
  "valorar-negocio": (d) => {
    const r = E.valorar(estado, { de: "trabajador", turnoId: d.turno, aId: d.negocio, puntaje: Number(d.puntaje) });
    if (!r.error) valorados.add(`w:${d.turno}`);
    aplicar(r, "¡Gracias por valorar!");
  },
  publicar(d) {
    const datos = { ...d, cupo: Number(d.cupo), tarifaHora: Number(d.tarifaHora) };
    if (!datos.rol || !datos.fecha || !datos.inicio || !datos.fin || !(datos.tarifaHora > 0) || !(datos.cupo >= 1))
      return toast("Completá rol, cupo, fecha, horario y tarifa", true);
    const error = L.errorHorario(datos, AHORA_DEMO);
    if (error) return toast(error, true);
    if (aplicar(E.publicarTurno(estado, miNegocio().id, datos), "Turno publicado"))
      location.hash = `#/negocio/turno/${estado.turnos.at(-1).id}`;
  },
  elegir: (d) => aplicar(E.asignar(estado, d.turno, d.trabajador), "Asignado. Lo ve en «Mis turnos» (en la demo no se envían mensajes)."),
  "pedir-confirmacion"(d) {
    cerrarConfirmacion();
    confirmando = d.clave;
    confirmTimer = setTimeout(() => { confirmando = null; render(); }, 5000);
    render();
    const no = document.querySelector('[data-accion="descartar-confirmacion"]');
    no?.focus({ preventScroll: true });
    no?.scrollIntoView({ block: "nearest" });
  },
  "descartar-confirmacion"() {
    cerrarConfirmacion();
    render();
  },
  cancelar(d) {
    cerrarConfirmacion();
    aplicar(E.cancelarTurno(estado, d.turno), "Turno cancelado. En la demo no se envían mensajes.");
  },
  retirar: (d) => aplicar(E.retirarPostulacion(estado, d.turno, yo().id), "Retiraste tu postulación"),
  liberar(d) {
    cerrarConfirmacion();
    aplicar(E.liberarTurno(estado, d.turno, yo().id), "Liberaste el lugar. El turno se volvió a publicar.");
  },
  "valorar-trabajador": (d) => {
    const r = E.valorar(estado, { de: "negocio", turnoId: d.turno, aId: d.trabajador, puntaje: Number(d.puntaje) });
    if (!r.error) valorados.add(`n:${d.turno}:${d.trabajador}`);
    aplicar(r, "¡Gracias por valorar!");
  },
  favorito: (d) => aplicar(E.alternarFavorito(estado, miNegocio().id, d.trabajador)),
  aprobar: (d) => aplicar(E.verificar(estado, d.tipo, d.id), "Aprobado"),
};

// ---------- router ----------
export const VISTAS = { trabajador, negocio, admin };

function ruta() {
  const [vista = "trabajador", pantalla, id] = location.hash.replace(/^#\/?/, "").split("/");
  const v = VISTAS[vista] ? vista : "trabajador";
  return { vista: v, pantalla: pantalla || VISTAS[v].inicial, id };
}

export function render() {
  const { vista, pantalla, id } = ruta();
  const def = VISTAS[vista];
  const fn = def.pantallas[pantalla] ?? def.pantallas[def.inicial];
  const reinicio = confirmando !== "reiniciar" ? "" : confirmable({
    clave: "reiniciar", pregunta: "¿Reiniciar la demo? Se borra todo lo cargado.",
    si: "Sí, borrar", accion: "reiniciar", datos: "",
  });
  document.getElementById("app").innerHTML = reinicio + fn(id);
  document.querySelectorAll("#selector a").forEach((a) => {
    const activo = a.dataset.vista === vista;
    a.classList.toggle("activo", activo);
    if (activo) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
  });
  document.getElementById("tabs").innerHTML = def.tabs.map(([p, txt]) =>
    `<a href="#/${vista}/${p}"${p === pantalla ? ' class="activo" aria-current="page"' : ""}>${txt}</a>`).join("");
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
    const form = ev.target.closest('form[data-form="publicar"]');
    if (form) actualizarFormulario(form, ev.target.name);
    const sel = ev.target.closest("select[data-sesion]");
    if (sel) aplicar(E.cambiarSesion(estado, { [sel.dataset.sesion]: sel.value }), "Sesión cambiada");
  });
  document.addEventListener("input", (ev) => {
    const form = ev.target.closest('form[data-form="publicar"]');
    if (form && ev.target.name !== "rol") actualizarFormulario(form, ev.target.name);
  });
  document.addEventListener("submit", (ev) => {
    const form = ev.target.closest("form[data-form]");
    if (!form) return;
    ev.preventDefault();
    ACCIONES[form.dataset.form]?.(Object.fromEntries(new FormData(form)), form);
  });
  window.addEventListener("hashchange", () => { cerrarConfirmacion(); render(); });
  render();
}
