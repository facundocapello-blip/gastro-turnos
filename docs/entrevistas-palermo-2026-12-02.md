# Guion de entrevistas — piloto Palermo (10 negocios + 10 trabajadores)

Fecha: 2026-12-02 · Semana 1 del plan de validación (`docs/caba-2026-12-02.md` §7). Usa el prototipo de `prototipo/` (datos ficticios). Escala de certeza: 🟢 alta · 🟡 media · 🔴 baja.

## 1. Qué queremos aprender

| # | Hipótesis (de `docs/investigacion-2026-12-02.md` §3) | Se confirma si… | Se cae si… |
|---|---|---|---|
| H1 | A los negocios les falta gente con frecuencia y cubrir un turno "para hoy" les cuesta | Cuentan **un caso concreto del último mes** y lo que les costó (plata, horas, servicio peor) | "Pasa poco", "lo resuelvo con un llamado" |
| H2 | Pagarían un recargo por personal confiable en menos de 24 h | Nombran un monto por turno o un % sin que se lo sugiramos, o aceptan probar el concierge con un turno real | Solo lo harían gratis |
| H3 | Hay trabajadores disponibles y confiables que buscan turnos sueltos | Hicieron changas en los últimos 3 meses y tienen días libres concretos | No tienen tiempo o solo buscan trabajo fijo |
| H4 | Las dos partes repetirían (favoritos, rating) | Ya repiten informalmente con "los de siempre" y valoran tener esa lista | Prefieren no volver a trabajar con el mismo lugar o persona |
| H5 | La contratación formal (vía empresa de servicios eventuales aliada, modelo C) suma y no espanta | El negocio acepta pagar las cargas a cambio de no tener riesgo; el trabajador prefiere recibo | Ambos prefieren efectivo "en negro" aunque cueste menos |
| H6 | El carnet de manipulador es un filtro manejable | La mayoría de cocina y barra lo tiene o haría el curso gratuito de la AGC | Nadie lo tiene ni lo pide |

**Umbral orientativo para seguir con el concierge** 🔴 (propuesto, a ajustar): ≥6 de 10 negocios con un caso concreto reciente (H1) y ≥3 que se comprometan a pasar un turno real en semanas 3–6 (H2); ≥6 de 10 trabajadores con disponibilidad semanal concreta (H3).

## 2. Reglas para entrevistar

- **Hechos del pasado, no opiniones del futuro.** "¿Cuándo fue la última vez que…?" sirve; "¿usarías una app que…?" no sirve (casi todos dicen que sí).
- **Primero el problema, después el prototipo.** Los primeros 15 minutos no se muestra nada.
- **No vender ni defender.** Si critican el prototipo: "¿qué esperabas que pasara?" y anotar.
- **Pedir un compromiso al final** (un turno real, un contacto, sumarse al pool). Un elogio no cuenta como señal; un compromiso sí.
- **Sobre lo legal:** no prometer que el trabajo será registrado ni dar opiniones legales. Decir: "estamos evaluando hacerlo con una empresa de servicios eventuales habilitada; todavía no está definido". (El modelo lo define el abogado laboralista.)
- **Privacidad:** pedir permiso para tomar notas (y para grabar, si se graba). En el repo solo van códigos (N01–N10, T01–T10), rubro y barrio: **ni nombres, ni teléfonos, ni nombres de locales**. La planilla con contactos queda fuera del repo.

## 3. Muestra y reclutamiento

**Negocios (10, polo Palermo):** 4 bares/restaurantes (al menos 1 de Palermo Hollywood y 1 de Palermo Soho), 3 caterings o salones de eventos, 3 hoteles. Hablar con quien decide la contratación del personal (dueño/a, encargado/a de salón, jefe/a de cocina, RR. HH. en hoteles).

**Trabajadores (10):** mezclar roles (≥3 mozos/as, ≥2 cocina, ≥2 barra, ≥1 bachero/a, ≥2 eventos), edades y antigüedad (incluir 2–3 estudiantes de escuelas de cocina o coctelería). Que vivan o trabajen a menos de 45 min de Palermo en transporte público.

**Canales:** AHRCC (cámara porteña), recorrida a pie por Palermo en horario muerto (15–18 h), grupos de Facebook y WhatsApp de gastronómicos porteños, escuelas (IAG, Gato Dumas, Mausi Sebess), contactos personales. Ver `docs/caba-2026-12-02.md` §6.

**Mensaje de contacto (negocios):**
> Hola, estoy investigando cómo los bares y restaurantes de Palermo cubren turnos cuando les falta alguien. No vendo nada: busco 30 minutos para entender cómo lo resuelven hoy y mostrarles una maqueta para que me digan qué no sirve. ¿Les queda bien algún día entre las 15 y las 18?

**Mensaje de contacto (trabajadores):**
> Hola, estoy armando algo para que la gente de gastronomía consiga turnos sueltos en Palermo. Busco charlar 30 minutos con mozos, cocineros, barmans y bacheros para entender cómo consiguen changas hoy. Te invito un café. ¿Te sumás?

## 4. Preparación del prototipo

1. Antes de la primera entrevista, recorrer los dos flujos de abajo de punta a punta y confirmar que funcionan.
2. Levantarlo en la notebook: `python -m http.server 8080 -d prototipo` y abrir http://localhost:8080.
   Para mostrarlo en el celular del entrevistado (misma red wifi): `python -m http.server 8080 -d prototipo --bind 0.0.0.0` y abrir `http://<IP-de-la-notebook>:8080` (la IP sale de `ipconfig`). Si la red del local no lo permite, usar la notebook en vista angosta.
3. **Antes de cada entrevista: «Reiniciar demo»** (abajo de la pantalla), para que todos vean lo mismo.
4. **Solo para entrevistas a negocios**, después de reiniciar: el turno de mozo del viernes 5 arranca sin postulantes. Cargar dos: en vista Trabajador (Lucía) abrir ese turno → **Postularme**; en Admin › «Ver como» pasar a **Diego Ficticio** y postularlo también. Dejar la sesión en el negocio **Bodegón La Esquina Inventada**.
5. Avisar siempre: "Es una maqueta con datos inventados; la fecha de hoy en la maqueta es el viernes 5 de diciembre. No hay pagos ni cuentas reales."

## 5. Guion para negocios (35–40 min)

### A. Apertura (2 min)
- Quién soy, qué estoy haciendo, que no vendo nada, permiso para anotar.
- Rubro, cantidad de cubiertos o habitaciones, cuántas personas trabajan, días y horarios fuertes.

### B. Cómo es hoy (15 min) — sin mostrar nada
1. Contame la **última vez** que te faltó alguien para un turno. ¿Qué día era? ¿Qué rol? ¿Cuánto antes te enteraste?
2. ¿Qué hiciste? ¿A quién llamaste, en qué orden? ¿Cuánto tardaste en conseguir a alguien?
3. ¿Lo conseguiste? Si no, ¿qué pasó con el servicio (mesas cerradas, demoras, reseñas, gente cubriendo doble)?
4. ¿Cuántas veces pasó en el último mes? ¿Hay épocas peores (fin de año, temporada, fines de semana largos)?
5. ¿Cómo le pagaste a esa persona? ¿Por hora, por turno, en efectivo, con recibo? ¿Cuánto?
6. ¿Tenés una lista de "los de siempre" para llamar? ¿Cómo la armaste? ¿Qué pasa cuando no atienden?
7. ¿Probaste agencias, bolsas de empleo (Trabajos Gastro, Computrabajo), grupos de WhatsApp? ¿Qué te gustó y qué no?
8. ¿Qué te preocupa cuando entra alguien que no conocés? (Que no venga, que no sepa, robos, el carnet, un accidente, un juicio.)
9. ¿Alguna vez una persona que tomaste por un turno te reclamó o te hizo juicio? ¿Te preocupa? *(No profundizar si incomoda.)*

**Preguntas extra según el segmento:**
- **Catering y eventos:** ¿Cuántos extras convocás para un evento grande? ¿Con cuánta anticipación? ¿Qué pasa si fallan 2 de 10 el mismo día?
- **Hoteles:** ¿Quién aprueba sumar personal eventual? ¿Pueden tomar gente que no esté registrada? ¿Trabajan hoy con alguna agencia de eventuales?
- **Bares:** ¿Cuántos "no vengo" de último momento tuviste en el último mes? ¿Cómo se entera el resto del equipo?

### C. Prueba del prototipo (12 min) — vista **Negocio** (Bodegón La Esquina Inventada)
Darle el teléfono o la notebook y pedirle que **piense en voz alta**. No ayudar salvo que se trabe más de 1 minuto.

| Tarea | Qué pedirle | Qué observar |
|---|---|---|
| 1 | "Te falta un mozo para mañana a la noche. Publicá el turno." (pestaña **Publicar**) | Tiempo (objetivo < 1 min). Si entiende el **piso sugerido** por hora. Qué hace si pone una tarifa más baja (aparece el aviso). Si le falta algún campo. |
| 2 | "Fijate quién se postuló a la noche de viernes y elegí a alguien." (**Mis turnos** → turno de mozo del viernes 5) | Qué mira para decidir (estrellas, turnos hechos, carnet, verificado). Qué otra información quería ver. |
| 3 | "El turno ya pasó. Valorá a quien trabajó y guardalo para volver a llamarlo." (turno finalizado del jueves 4 → valorar → **★ Agregar a favoritos**) | Si le encuentra valor a los favoritos. Si usaría la app solo para llamar a sus favoritos (riesgo de fuga). |
| 4 | Mostrarle (sin tarea) que el trabajador ficha entrada y salida con un QR del local. | ¿Le sirve? ¿Hoy cómo controla las horas? ¿Le molesta tener un QR pegado? |

Después de las tareas: ¿Qué fue lo más útil? ¿Qué falta para que lo uses el próximo viernes? ¿Qué sacarías?

### D. Precio y modelo (6 min)
1. Ese último turno que te faltó cubrir: si alguien te lo resolvía en 2 horas con una persona verificada, **¿cuánto valía para vos?** (Dejar que diga un número antes de dar opciones.)
2. Recién después, mostrar dos opciones y preguntar cuál prefiere y por qué:
   - **Fee fijo por turno cubierto** (por ejemplo, el equivalente a 1 hora de la tarifa). No se paga si no se cubre.
   - **Todo incluido por hora**: la persona viene registrada por una empresa de servicios eventuales (sueldo, cargas y ART incluidos) y te llega una sola factura; la hora sale más cara.
3. ¿Qué tendría que pasar para que pagues la opción formal? ¿Qué te frena?
4. Si la persona te gusta, ¿la seguirías llamando por la app o directo? ¿Por qué?

### E. Cierre y compromiso (3 min)
- "En unas semanas vamos a cubrir turnos reales a mano en Palermo, por WhatsApp. **¿Me pasás el próximo turno que necesites cubrir?**" → anotar sí / no / tal vez y el motivo.
- ¿Conocés a otro dueño o encargado que debería conocer esto? (contacto)
- ¿Te puedo escribir en 3 semanas?

## 6. Guion para trabajadores (30–35 min)

### A. Apertura (2 min)
- Quién soy, que no ofrezco trabajo hoy, permiso para anotar.
- Rol o roles, años de experiencia, si hoy tiene trabajo fijo, barrio (solo el barrio).

### B. Cómo es hoy (12 min) — sin mostrar nada
1. Contame la **última changa o turno suelto** que hiciste. ¿Cómo te enteraste? ¿Con cuánta anticipación?
2. ¿Cuánto te pagaron? ¿Por hora o por turno? ¿Cuándo y cómo cobraste (efectivo, transferencia, recibo)?
3. ¿Cuántos turnos sueltos hiciste en el último mes? ¿Cuántos más hubieras querido hacer?
4. ¿Qué días y horarios tenés libres en una semana normal? ¿Hasta dónde viajás por un turno? ¿Cuánto tardás en llegar a Palermo?
5. ¿Alguna vez te dejaron de pagar, te pagaron menos o te tuvieron más horas de lo acordado? ¿Qué hiciste?
6. ¿Alguna vez faltaste a un turno que habías aceptado? ¿Qué pasó? *(Sin juzgar: sirve para entender los no-shows.)*
7. ¿En qué grupos de WhatsApp o Facebook estás? ¿Qué funciona y qué no?
8. **Carnet de manipulador:** ¿lo tenés? ¿Cuándo vence? ¿Te lo pidieron alguna vez? Si no lo tenés, ¿sabías que el curso de la AGC es gratis? ¿Lo harías?
9. ¿Qué preferís: cobrar un poco menos en mano o un poco más con recibo, aportes y ART? ¿Por qué? *(No inducir la respuesta.)*

### C. Prueba del prototipo (12 min) — vista **Trabajador** (Lucía, mozo y barman)
El entrevistador hace de negocio entre las tareas 2 y 3.

| Tarea | Qué pedirle | Qué observar |
|---|---|---|
| 1 | "Buscá un turno para esta noche que te convenga." (pestaña **Turnos**) | Qué mira primero (plata total, horario, lugar, rating del negocio). Si entiende el pago total vs. por hora. Qué dato le falta (propinas, comida, cómo vuelve de madrugada). |
| 2 | "Postulate a ese turno." (detalle → **Postularme**) | Si sabe qué pasa después. ¿Cuánto esperaría la respuesta del negocio antes de buscar otra cosa? |
| — | *Entrevistador:* en Admin › «Ver como» cambiar al negocio del turno, en **Negocio › Mis turnos** elegir a Lucía y volver a la vista Trabajador. | — |
| 3 | "Te eligieron. Llegaste al local: marcá la entrada y después la salida." (**Mis turnos** → **Escanear QR de entrada / salida**) | Si le parece bien fichar así. ¿Le da confianza sobre las horas que le van a pagar? |
| 4 | "Ahora fijate tu perfil." (**Perfil** → interruptor **Disponible hoy**) | ¿Lo activaría? ¿Le gustaría que le avisen por WhatsApp? ¿Cuántos avisos por día tolera? |
| 5 | *(Si trabaja en cocina o barra)* En Admin › «Ver como» pasar a **Carla** (carnet vencido) o **Martín** (vence en 15 días) y mostrar el aviso. | ¿Se entiende? ¿Le sirve el link al curso gratuito de la AGC? |

Después de las tareas: ¿Qué te gustó? ¿Qué te haría desconfiar? ¿Qué falta para que la uses esta semana?

### D. Plata y confianza (5 min)
1. Para un turno de mozo de viernes a la noche (20 a 00:30), **¿cuánto es lo mínimo que aceptarías?** ¿Y para que te convenga de verdad?
2. ¿Te molestaría que el negocio te valore con estrellas? ¿Y poder valorar vos al negocio?
3. ¿Qué tendría que tener la app para que confíes en que vas a cobrar?

### E. Cierre y compromiso (3 min)
- "En unas semanas vamos a ofrecer turnos reales en Palermo. Para entrar hay que mostrar DNI, carnet (si aplica) y una referencia. **¿Querés sumarte al grupo inicial?**" → sí / no / tal vez y el motivo. Los datos de contacto van a la planilla privada, no al repo.
- ¿Conocés a 2 personas más que deberían estar? (contacto)

## 7. Hoja de notas (una por entrevista)

Copiar en la planilla privada (no en el repo). Para el repo, solo la síntesis anonimizada de la sección 8.

```
Código: N__ / T__        Fecha:        Entrevistador:
Segmento / rol:          Zona:          Duración:
Caso concreto reciente (qué, cuándo, cuánto costó):
Cómo lo resuelve hoy y cuánto paga:
Frecuencia (veces por mes):
Tareas del prototipo: 1 ☐ ok ☐ con ayuda ☐ no  ·  2 ☐ ☐ ☐  ·  3 ☐ ☐ ☐  ·  4 ☐ ☐ ☐  ·  5 ☐ ☐ ☐
Lo que no entendió / lo que pidió que no está:
Precio dicho espontáneamente:
Preferencia: fee por turno ☐  todo incluido por hora ☐  ninguno ☐   (motivo):
Formal vs. informal (cita textual corta):
Carnet: tiene ☐ vence ____ / no tiene ☐ haría el curso ☐
Compromiso: turno real / pool ☐ sí ☐ tal vez ☐ no   ·   referidos: __
Frase textual más reveladora:
Señales para H1–H6 (+ / – / ?):
```

## 8. Síntesis (completar al terminar la semana)

| Código | Segmento/rol | H1 | H2 | H3 | H4 | H5 | H6 | Compromiso | Precio dicho |
|---|---|---|---|---|---|---|---|---|---|
| N01 | | | | | | | | | |
| … | | | | | | | | | |
| T01 | | | | | | | | | |
| … | | | | | | | | | |

Después de las 20 entrevistas, anotar en `ESTADO.md`: hipótesis confirmadas y caídas, cambios al prototipo (lo pedido por ≥3 personas) y cuántos compromisos hay para el concierge de las semanas 3–6.
