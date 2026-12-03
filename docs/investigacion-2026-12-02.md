# App de turnos gastronómicos a demanda — Investigación y plan (Argentina)

Fecha: 2026-12-02 · País: Argentina · Ciudad: a definir

**Escala de certeza usada:** 🟢 alta (fuente oficial o varias coincidentes) · 🟡 media (prensa o una sola fuente) · 🔴 baja (dato viejo, contradictorio o inferencia mía). **Todo dato normativo o de precios debe verificarse** en Boletín Oficial / InfoLEG / argentina.gob.ar y en las webs de cada empresa antes de decidir.

---

## Resumen en 5 líneas

1. **No encontré en Argentina una app de turnos gastronómicos por horas** como Brigad o Indeed Flex. El hueco existe; puede deberse a falta de oferta o a que el marco legal lo complica (🟡).
2. **"Clickeri" no aparece.** Lo más parecido es **Clickie**, un "Uber de los oficios" (plomeros, electricistas) que nació en Córdoba (🟢). Sirve como referencia de producto, pero no de modelo laboral.
3. **Punto legal clave:** la Ley 27.802 (Modernización Laboral, 2026) crea la figura de *prestador independiente de plataformas* **solo para reparto y movilidad de personas** (🟢). Un mozo o cocinero que cubre un turno **no entra en esa figura**, así que, por defecto, se aplica la Ley de Contrato de Trabajo (LCT).
4. Por eso el modelo "el trabajador es monotributista y factura al bar" tiene **alto riesgo de recalificación** como relación de dependencia o de interposición fraudulenta (art. 29 LCT). La vía más sólida es operar como **Empresa de Servicios Eventuales (ESE)** o asociarse con una.
5. **MVP recomendado:** marketplace de turnos en una sola ciudad, con matching semiautomático y la contratación formal resuelta mediante una ESE aliada. Cobrar un margen por hora trabajada.

---

## 1. Competidores

### Tabla comparativa

| Plataforma | País/es | Modelo | Qué cobra | Trabajadores | Fortalezas | Debilidades | Certeza |
|---|---|---|---|---|---|---|---|
| **Clickie** | Argentina (nació en Córdoba, se expande a CABA) | Marketplace de oficios del hogar con precio previo | Comisión al completar el trabajo: entre 15 % al profesional y 5–10 % al cliente (las fuentes no coinciden); plan Pro de USD 15/mes que baja la comisión a 12 % | Plomeros, electricistas, gasistas, pintores, etc. **No gastronomía** | UX tipo Uber, precio transparente, conoce el mercado argentino | No es staffing; sus trabajadores son independientes "naturales" | 🟡 |
| **Brigad** | Francia y Reino Unido; tiene app para España | Marketplace de *freelances* ("extras") en hostelería | ~10 % de fee al establecimiento sobre lo facturado por el talento (otra fuente, vieja, dice 25 %) | Camareros, cocineros, office, recepción | Referente directo del concepto; el profesional fija su tarifa; cobra en 72 h | Depende del estatus de autoentrepreneur francés, que no existe igual en Argentina | 🟡 |
| **StaffMe** | Francia | Freelances jóvenes por misiones | Desde ~20,5 €/h al cliente; comisión no publicada | Hostelería, eventos, retail | Rápido, pool estudiantil | Mismo límite legal que Brigad | 🔴 |
| **Indeed Flex** | Reino Unido, EE. UU. (dice operar en más de 18 mercados) | Agencia de empleo temporal digital: **el trabajador es empleado de la plataforma** (W-2 en EE. UU.) | ~15 % sobre el salario más fees de introducción (una sola fuente) | Hostelería, logística, retail | Modelo legalmente robusto, el más parecido a una ESE | Requiere estructura de agencia y capital | 🟡 |
| **Instawork** | EE. UU. (entre 25 y más de 50 ciudades según la fuente) | Marketplace de turnos, mayormente con trabajadores 1099 | No publicado | Hostelería, eventos, almacenes | Escaló ciudad por ciudad, que es justo tu estrategia | Litigios por clasificación en EE. UU. | 🟡 |
| **Coople** | Suiza, Reino Unido y otros de Europa | Agencia digital (empleador formal) | No publicado | Hostelería, eventos, salud, retail | Unos 17 años en el mercado, modelo agencia | — | 🟡 |
| **Jobandtalent** | España y otros de Europa y América | Agencia de trabajo temporal digital (ETT) | Margen sobre la hora; no publicado | Logística, hostelería, retail | Unicornio español, prueba que "ETT + app" escala | Menos "inmediato" que un marketplace | 🟡 |
| **Time Jobs** | Colombia (Bogotá), fundadores chilenos | Trabajo por horas **con contrato formal** | No encontrado | Meseros, operarios, aseo, call center | El modelo formal en LatAm es posible | Dato de ~2020: confirmar si sigue operando | 🔴 |
| **Uber** | Global | Marketplace de movilidad | Comisión por viaje | Conductores | Referencia de UX: matching instantáneo, precio y rating | En Argentina tiene ley específica (27.802) que **no se extiende** a gastronomía | 🟢 |

### Sustitutos locales (lo que hoy usa el mercado argentino)
- **Bolsas de empleo:** Trabajos Gastro, Computrabajo, Jooble, LinkedIn y beBee. Sirven para contratación fija, son lentas y no permiten cubrir un turno "para hoy".
- **LABURO (somosder.ar):** tablero de dotación para boliches y fiestas. Es lo más cercano encontrado, pero no es un marketplace abierto (🔴).
- **Software de control horario** (VeoTime, Houra): gestiona personal propio, no consigue personal nuevo.
- **Informalidad:** grupos de WhatsApp, "conocidos" y agencias de eventos. **Este es tu verdadero competidor**: no cuesta nada, aunque es lento y poco confiable.

**Conclusión:** no hay un competidor directo en Argentina (certeza 🟡; puede existir algo pequeño que no indexé). Los modelos más parecidos son Brigad (marketplace de freelances) e Indeed Flex o Jobandtalent (agencia digital). **En Argentina, el modelo agencia es el más defendible.**

---

## 2. Viabilidad (marco argentino)

### 2.1 ¿Autónomo o asalariado?
- **Ley 27.802 (B.O. 06/03/2026, promulgada por Decreto 137/2026):** excluye de la LCT a los *prestadores independientes de plataformas tecnológicas* y les da un régimen propio (Título XII, arts. 119–128). Su **definición se limita a reparto y movilidad de personas** 🟢. Gastronomía queda afuera.
- **Consecuencia:** un mozo que trabaja 6 horas en el salón de un restaurante, con horario, uniforme, órdenes del encargado e integrado a la organización, reúne las **notas típicas de dependencia** (arts. 21–23 LCT, presunción de contrato de trabajo). Facturar como monotributista no lo impide: el juez mira la realidad, no el papel 🟢.
- **Art. 29 LCT (interposición):** si tu app "provee" trabajadores a terceros sin ser ESE habilitada, el trabajador puede considerarse empleado directo del restaurante, **con responsabilidad solidaria de la plataforma** 🟢. Este es el equivalente argentino de la "cesión ilegal" española.
- La propia doctrina sobre la 27.802 advierte que, aun para reparto, se puede recalificar la relación si hay dependencia real 🟡.
- **Trabajador eventual (arts. 99–100 LCT):** existe el contrato eventual para picos, eventos y reemplazos. Es justo tu caso de uso, pero es un **contrato laboral** con aportes, ART y convenio 🟢.

### 2.2 Tres modelos posibles y su riesgo

| Modelo | Cómo funciona | Riesgo legal | Complejidad |
|---|---|---|---|
| **A. Tablón de anuncios puro** | La app solo conecta. El restaurante contrata directo (como eventual, registrado por él) y paga fuera de la app | 🟢 Bajo para la plataforma, porque no intermedia la relación | Baja. Monetización limitada: no tocás el pago |
| **B. Marketplace de "freelances" (tipo Brigad)** | Trabajador monotributista factura al restaurante o a la app | 🔴 **Alto**: no hay figura legal que lo cubra en gastronomía | Media |
| **C. Agencia digital (ESE)** | La ESE (propia o aliada) emplea al trabajador como eventual, le liquida sueldo y cargas, y factura al restaurante | 🟢 Bajo si está habilitada | Alta, porque exige habilitación y garantías |

**Recomendación:** empezar con **A** para validar la demanda, con un camino rápido a **C mediante una ESE aliada** (vos ponés la tecnología y la marca, la ESE pone la figura legal). Evitar B.

### 2.3 Empresa de Servicios Eventuales (Decreto 1694/2006)
- Requiere habilitación del Ministerio de Capital Humano mediante TAD, con el trámite "Alta como Empresa de Servicios Eventuales" 🟢.
- **Garantía principal:** depósito equivalente a **100 sueldos básicos** administrativos categoría A del CCT 130/75. **Garantía accesoria:** 3 veces ese monto (aval bancario, seguro de caución o hipoteca). Ambas se actualizan cada 31 de marzo 🟢. Es una barrera de capital fuerte; por eso conviene **aliarse con una ESE existente** al principio.
- No encontré si la Ley 27.802 modificó este régimen ⚠️ Verificar.

### 2.4 Convenio y cargas
- Gastronomía se rige por el **CCT 389/04 (UTHGRA–FEHGRA)**. Fija las categorías (mozo, cocinero, ayudante, bachero, barman) y el básico por hora 🟢 (número de CCT de memoria: verificar). Las escalas 2026 publicadas en blogs no coinciden entre sí 🔴: usar la escala oficial vigente.
- Trabajador registrado: alta temprana (ARCA, ex AFIP), aportes y contribuciones, **ART obligatoria** y cuota sindical/solidaria según convenio.
- **Monotributo:** solo aplica si optás por el modelo B, que no recomiendo.

### 2.5 Requisitos sanitarios y profesionales
- **Carnet de Manipulador de Alimentos** (art. 21 del Código Alimentario Argentino; reemplazó a la libreta sanitaria por la Resolución Conjunta 12/2019; texto modificado otra vez en 2022): obligatorio para quien manipula alimentos, **validez nacional, 3 años de vigencia**, con QR verificable en el registro de ANMAT 🟢. La app debería **pedirlo y verificarlo** para cocina y barra.
- Algunas jurisdicciones (por ejemplo CABA) tienen su propio trámite o curso 🟢. Verificá el de tu ciudad.
- Eventos con alcohol: chequear normativa local sobre expendio y menores 🔴.

### 2.6 Otros frentes
- **Protección de datos personales** (Ley 25.326): registrar las bases de datos ante la AAIP y manejar el DNI y el carnet con cuidado 🟢.
- **Defensa del consumidor:** aplica al lado de los negocios en la medida en que sean consumidores finales (es discutible).
- **Habilitación municipal** como empresa de servicios, según la ciudad.
- **Sindicato (UTHGRA):** puede ver la app como precarización. Conviene tener una estrategia de diálogo desde el inicio 🟡.

### 2.7 Escalado
- El marco laboral es nacional, así que escalar a otra ciudad argentina no cambia el modelo legal. Sí cambian las **seccionales de UTHGRA**, el carnet o curso local y la habilitación municipal.
- Escalar a otros países obliga a rehacer el análisis legal entero. En España, por ejemplo, haría falta una ETT.

---

## 3. MVP (mínimo para validar en una ciudad)

**Hipótesis a validar:** (1) los negocios pagan un recargo por conseguir personal confiable en menos de 24 h; (2) hay suficientes trabajadores disponibles y confiables; (3) las dos partes repiten.

**Recomendación de corte:** antes de programar una app nativa, hacer un **"MVP concierge"** de 4 a 6 semanas: formulario web, WhatsApp Business y una planilla, con matching manual a cargo tuyo. Programar solo cuando haya más de ~20 turnos cubiertos por semana.

### Perfil del trabajador (v1)
- Registro con teléfono (OTP), nombre, DNI (foto), CUIL y foto de perfil.
- Roles: mozo/a, cocinero/a, ayudante de cocina, barman, bachero/a, personal de eventos. Años de experiencia por rol y referencias opcionales.
- **Documentación:** carnet de manipulador (foto y vencimiento, con verificación manual por QR en ANMAT).
- Disponibilidad: franjas semanales y un interruptor "disponible hoy".
- Zona: barrio o radio, sin GPS en vivo.
- Feed de turnos con rol, lugar, horario, pago neto y botón **"Postularme"** o "Aceptar".
- Valoración del negocio después de cada turno.
- Historial de turnos y cobros.

### Perfil del negocio (v1)
- Registro con CUIT, razón social, dirección, contacto y validación manual.
- **Publicar turno** en menos de 1 minuto: rol, cantidad, fecha y hora, dirección, tarifa (con sugerencia de piso de convenio), dress code y notas.
- Ver postulantes con rating, cantidad de turnos y verificaciones, y **elegir** o activar "aceptar al primero verificado".
- Check-in y check-out con QR en el local, que define las horas trabajadas.
- Valoración del trabajador y lista de **favoritos** para volver a llamarlos (alta retención).

### Panel admin (vos)
- Aprobar trabajadores y negocios, verificar documentos, ver turnos sin cubrir y resolver incidencias (ausencias, conflictos).

### Fuera del MVP
Pagos dentro de la app y nómina automática (lo resuelve la ESE aliada), chat interno (alcanza con WhatsApp), GPS en vivo, matching con IA, precios dinámicos y multiciudad.

### Métricas
Tasa de cobertura (turnos cubiertos / publicados), tiempo hasta cubrir, *no-shows*, negocios que repiten dentro de 30 días, trabajadores activos por semana y rating promedio.

### Stack sugerido (bajo costo)
PWA o **Expo (React Native)** con **Supabase** (auth por OTP, Postgres, storage de documentos y RLS) y notificaciones push o WhatsApp. Una sola base de código para iOS, Android y web.

---

## 4. Modelo de negocio

| Opción | Ventajas | Inconvenientes | Encaje local |
|---|---|---|---|
| **Margen por hora trabajada** (el negocio paga hora de convenio + cargas + X %) | Escala con el uso; es el estándar del sector (Indeed Flex ~15 %, Brigad ~10 %) | Requiere modelo ESE (C) para tocar el dinero de forma legal | ⭐ Mejor a mediano plazo |
| **Comisión por contratación** (fee fijo por turno cubierto, por ejemplo equivalente a 1 h) | Simple; compatible con el modelo A | Fuga: después del primer turno se contactan por fuera | Buena para validar |
| **Suscripción del negocio** (plan mensual con N turnos o publicaciones ilimitadas) | Ingreso previsible; reduce la fuga | Barrera de entrada con poca liquidez inicial | Para cadenas, hoteles y catering, en una fase 2 |
| **Tarifa por publicación** | Muy simple | Cobra aunque no se cubra el turno, lo que genera mala experiencia | ❌ Desaconsejado |
| **Cobro al trabajador** (comisión o premium) | Ingreso extra | Rechazo sindical y social, y riesgo reputacional | ❌ Evitar al inicio |
| **Urgencia o premium** (+% si el turno es para hoy) | Captura el valor real (la urgencia) | Hace falta liquidez para cumplir | Complemento |

**Recomendación:** validar con **fee por turno cubierto** (modelo A), migrar a **margen por hora vía ESE aliada** (C) y sumar **suscripción** para cuentas grandes. Gratis para el trabajador. Con inflación, **indexar las tarifas** a la escala de convenio, no fijarlas en pesos.

**Antifuga** (el gran problema de estos marketplaces): favoritos dentro de la app, seguro o ART incluidos, facturación simplificada, rating portable y cláusula de no-captación en los términos para el negocio (de exigibilidad limitada).

---

## 5. Qué hacer con Claude y qué no

### Con Claude (yo)
- Documentación de producto: PRD, user stories, flujos y criterios de aceptación.
- Arquitectura y modelo de datos; **código completo del MVP** (Expo + Supabase, panel admin y landing).
- Textos: onboarding, notificaciones y landing; **borradores orientativos** de términos y condiciones, política de privacidad y código de conducta.
- Plan de validación: guion de entrevistas a dueños de bares y trabajadores, encuestas, métricas y planilla del MVP concierge.
- Modelado financiero: unit economics, punto de equilibrio y escenarios de precio.
- Seguimiento de normativa (con búsqueda web), siempre como punto de partida y nunca como dictamen.

### Profesionales externos (imprescindibles)
- **Abogado laboralista:** elegir entre los modelos A, B y C, contrato con la ESE aliada, encuadre en el CCT 389/04, términos y condiciones finales y riesgo del art. 29 LCT. **Es lo más importante antes de cobrar el primer peso.**
- **Contador o estudio contable:** forma societaria (SAS, SRL), facturación, IVA, IIBB de tu jurisdicción y liquidación de sueldos si vas por ESE.
- **ESE habilitada** (como socio): para no inmovilizar las garantías del Decreto 1694/2006.
- **Asesor en datos personales**, si el volumen crece: registro en la AAIP y tratamiento de DNI y carnet.
- **Desarrollador senior o auditor de seguridad** antes de manejar dinero o documentos a escala: revisión de seguridad y de RLS.
- **Seguros:** ART y responsabilidad civil para eventos.

---

## Próximos pasos sugeridos
1. Decirme la **ciudad** para ajustar el carnet y curso local, la habilitación, la seccional de UTHGRA, el tamaño de mercado y los competidores informales.
2. Hacer 10 entrevistas con negocios y 10 con trabajadores (te armo el guion).
3. Consultar a un abogado laboralista con la tabla de modelos A/B/C.
4. Lanzar el MVP concierge de 4 a 6 semanas.

## Fuentes
- Ley 27.802, texto oficial: https://www.argentina.gob.ar/normativa/nacional/norma-423680/texto
- Ley 27.802 (ARCA/AFIP): https://biblioteca.afip.gob.ar/dcp/LEY_C_027802_2026_02_27
- Dossier BCN trabajo en plataformas (jun. 2026): https://bcn.gob.ar/uploads/adjuntos/Dossier-338-legis-nacional-trabajo-en-plataformas-digitales-jun-2026.pdf
- Infobae, reforma y repartidores: https://www.infobae.com/economia/2026/02/28/tras-la-sancion-de-la-reforma-laboral-que-cambia-para-los-repartidores-de-pedidos-ya-rappi-y-otras-aplicaciones/
- Ley 27.802 comentada: https://garciaalonso.com.ar/blog/ley-27802-comentada-que-cambio/
- Guía Microjuris reforma: https://aldiaargentina.microjuris.com/wp-content/uploads/2026/03/ANX_Guia-practica-y-sistematica-de-la-reforma-laboral.pdf
- Decreto 1694/2006: https://www.argentina.gob.ar/normativa/nacional/decreto-1694-2006-122396/texto
- Registro de ESE: https://www.argentina.gob.ar/registro-de-empresas-de-servicios-eventuales
- Carnet de manipulador (ANMAT): https://www.argentina.gob.ar/noticias/se-emitieron-los-primeros-carnets-de-manipuladores-de-alimentos
- Resolución Conjunta 12/2019: https://www.argentina.gob.ar/normativa/nacional/322624/texto
- Curso de manipulación de alimentos (CABA): https://buenosaires.gob.ar/tramites/curso-de-manipulacion-higienica-de-los-alimentos
- Clickie: https://clickie.com.ar/como-funciona · https://www.forbesargentina.com/negocios/el-momento-uber-oficios-startup-cordobesa-usa-inteligencia-artificial-ordenar-negocio-arreglos-hogar-n92074 · https://www.iprofesional.com/negocios/464543-clickie-app-de-plomeros-y-electricistas-que-se-expande-en-argentina
- Brigad / StaffMe: https://www.hospia.eu/fournisseurs/recrutement/brigad/ · https://www.tourmag.com/Hotellerie-Restauration-Brigad-l-appli-qui-permet-de-recruter-des-extras-par-SMS_a93556.html
- Indeed Flex: https://betterteam.com/uk/indeed-flex · https://indeedflex.com/career-hub/guides/indeed-flex-vs-instawork
- Instawork: https://www.instawork.com/compared-to/indeed-flex
- Coople: https://slashdot.org/software/p/Coople/alternatives
- Time Jobs (Colombia): https://www.semana.com/economia/articulo/time-jobs-la-app-que-permitira-a-los-colombianos-trabajar-por-horas/202016/
- Trabajos Gastro: https://trabajosgastro.ar/ · LABURO: https://laburo.somosder.ar/para/staff-para-boliches-y-fiestas-nocturnas
- Escalas UTHGRA 2026 (no oficial, cifras inconsistentes): https://restaurantargentina.com/blog/convenio-colectivo-gastronomico-2026-sueldos/
