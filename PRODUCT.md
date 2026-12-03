# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two primary audiences, weighted equally (confirmed 2026-12-03):

- **Trabajador gastronómico:** mozo/a, cocinero/a, ayudante de cocina, barman, bachero/a, personal de eventos. Busca turnos extra desde el celular, a menudo en tránsito y con una mano. Le importa cuánto cobra, cuándo y si es confiable.
- **Negocio:** dueño o encargado de un restaurante, bar, hotel o catering de Palermo que necesita cubrir un turno ya (baja, pico de viernes, evento). Le importa cubrir rápido, a quién manda y cuánto le cuesta en total.

Third, internal: el admin del piloto (verificaciones, turnos sin cubrir).

## Product Purpose

Cubrir turnos sueltos de gastronomía conectando trabajadores con negocios en CABA, con polo piloto en Palermo. Hoy está en etapa de validación: el prototipo se usa en 20 entrevistas (10 negocios, 10 trabajadores). Éxito del piloto: cobertura de turnos, tiempo hasta cubrir, no-shows y recompra a 30 días.

## Positioning

El competidor real es la informalidad (grupos de WhatsApp, conocidos). La app se diferencia por mostrar la plata con honestidad (cuánto cobra el trabajador y cuánto paga el negocio, bruto), exigir los requisitos locales (carnet de manipulador vigente, piso de tarifa de convenio) y dar trazabilidad (fichada por QR, valoraciones, favoritos).

## Operating Context

- Trabajadores: celular, fuera del local, a veces de noche; turnos que cruzan la medianoche son comunes.
- Negocios: celular en el salón o la cocina, con apuro, muchas veces el viernes a la tarde.
- Entrevistas: el entrevistador cambia de rol (trabajador / negocio / admin) durante la demo.
- Términos locales: turno, cubrir, postularse, fichar entrada/salida, carnet de manipulador (AGC), CBU/CVU, bruto, convenio.

## Capabilities and Constraints

- Prototipo navegable en HTML/CSS/JS sin dependencias, datos ficticios, estado en el navegador; sin login, pagos ni backend.
- Trabajador: turnos para vos, detalle con cobro, postularse/retirar, mis turnos, fichar por QR (simulado), "No puedo ir", valorar, perfil y carnet.
- Negocio: publicar con total estimado en vivo, elegir postulantes, QR del local, cancelar, valorar, favoritos.
- Admin: métricas, verificaciones, sin cubrir, "ver como".
- Sin decidir: modelo de contratación (ESE aliada vs. otros) y condiciones reales de pago (las de 72 h por transferencia son de ejemplo, a validar).

## Brand Commitments

Nombre de trabajo: "Turnos Gastro" (proyecto Chefty). Voz en español rioplatense, directa, sin promesas que la demo no cumple. Ningún compromiso visual vinculante: el estilo "Comanda" se decidió reemplazar (2026-12-03).

## Evidence on Hand

Investigación y guion en `docs/`. No hay testimonios, clientes, métricas ni logos reales: no inventarlos. Todos los nombres y datos del prototipo son ficticios y deben seguir marcados como tales.

## Product Principles

1. La plata primero y sin letra chica: total en pesos, bruto, cuándo y cómo.
2. Los dos lados son clientes: cada pantalla sirve a quien la usa, sin privilegiar a uno.
3. No prometer lo que no existe: avisos, pagos y escaneos simulados se dicen como tales.
4. Los requisitos locales son parte del flujo, no un trámite aparte.
5. Los momentos que generan confianza (te eligieron, cobraste) merecen su propio peso.

## Accessibility & Inclusion

Uso en celular con una mano, con luz variable (noche, cocina). Objetivo WCAG 2.2 AA: contraste 4,5:1, objetivos de 44 px, sin límites de tiempo.
