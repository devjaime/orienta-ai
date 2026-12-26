# Vocari · Mi siguiente etapa: reconversión laboral después de los 50

Fecha: 27 de septiembre de 2026. Versión: 1.0.
Estado: MVP implementado en el repositorio; pendiente de despliegue y validación con usuarios.

## 1. Decisión de producto

Ayudar a personas con trayectoria a seguir participando en el trabajo con autonomía, ingresos sostenibles y reconocimiento de su experiencia. La promesa es «Tu experiencia tiene futuro. Dale un siguiente paso».

El problema no se reduce a descubrir una nueva vocación. Una persona puede querer conservar su profesión, sostener su sueldo, volver tras una pausa, cambiar de entorno o ampliar su actividad. El producto debe convertir esa incertidumbre en un experimento pequeño, verificable y compatible con su vida.

La demanda reportada por el responsable de Vocari constituye una señal cualitativa. Todavía no tenemos entrevistas, segmentación ni métricas suficientes para afirmar tamaño de mercado, disposición a pagar o eficacia del producto.

## 2. Estado observado de Vocari

Esta revisión inspecciona el código local; no certifica el estado operativo de producción.

| Área | Evidencia en el repositorio | Implicación |
| --- | --- | --- |
| Landing pública | `src/pages/LandingPage.jsx`, React/Vite; Netlify publica `dist` | Actualizar la web pública además de la plataforma |
| Plataforma | `frontend/app/page.tsx`, Next.js 16 y React 19 | La guía general del repositorio describe solo parte del stack actual |
| Reconversión adulta | `frontend/app/reconversion-gratis/page.tsx`, cuatro fases y generación de informe | Mantener el recorrido existente; ofrecer una entrada práctica más corta |
| Backend adulto | `backend/app/reconversion/{router,schemas,models,service}.py` | Existe una base para la futura continuidad del plan |
| Informes y revisión | `frontend/app/informe-reconversion/[token]`, panel de orientador | Posible integración posterior, con permisos explícitos |
| Producto escolar | RIASEC, recomendaciones y datos MINEDUC | Los salarios de titulados no deben presentarse como ofertas para profesionales de 50+ |
| Calidad | `frontend/vitest.config.mts`, script `test`, tests existentes | Sí hay Vitest en la plataforma, aunque AGENTS.md aún dice que no hay tests |
| Trabajo en curso | Cambios locales previos en backend, frontend, backlog y specs | Esta entrega agrega archivos y cambios acotados, preservando el trabajo existente |

**Hallazgo prioritario del flujo anterior:** `backend/app/reconversion/service.py:610` utiliza `base_income` de plantillas y, si la preferencia por seguridad alcanza 70, calcula `max(base_income, ingreso_actual_aprox * 0.92)`. Además presenta una `felicidad_estimada` calculada desde puntajes internos. Estos resultados no acreditan un salario de mercado ni una predicción validada de bienestar. Antes de ampliar ese recorrido, retirar la apariencia predictiva, explicitar procedencia y sustituir montos por escenarios verificables. La nueva herramienta no reutiliza estas fórmulas.

Brecha principal: el recorrido existente solicita contexto y responde con diagnósticos, pero no ofrece esta hoja de trabajo inmediata para comparar un ingreso declarado, preparar una marca personal demostrable y ejecutar un pequeño plan con seguimiento manual.

## 3. Investigación internacional y traducción a requisitos

Fuentes primarias consultadas el 27/09/2026. Las referencias fundamentan el enfoque; no validan el algoritmo ni avalan Vocari.

| Fuente y alcance | Hallazgo relevante | Decisión para Vocari |
| --- | --- | --- |
| [OCDE, Promoting Better Career Choices for Longer Working Lives, 2024](https://www.oecd.org/en/publications/promoting-better-career-choices-for-longer-working-lives_1ef9a0d0-en.html) | La movilidad dentro y entre empresas u ocupaciones puede mejorar el encaje laboral y reducir costos de cambios no deseados. Considera cuidados y salud. | Mostrar continuidad, cambio cercano y actividad propia. Recoger restricciones personales sin diagnosticar salud. |
| [Reino Unido, Midlife MOT](https://jobhelp.campaign.gov.uk/midlifemot/home-page/) | Integra trabajo, salud y dinero, con recursos para planificar y revisar la situación. | Vincular objetivo laboral, disponibilidad e ingreso necesario; facilitar revisiones del plan. |
| [DWP, evaluación cualitativa de Midlife MOT, 2025](https://www.gov.uk/government/publications/jobcentre-plus-midlife-mot-qualitative-research/jobcentre-plus-midlife-mot-qualitative-research) | Examina implementación y experiencia de sesiones sobre trabajo, bienestar y planificación económica. No demuestra por sí sola impacto causal en colocación. | Validar utilidad y comprensión con personas reales antes de prometer resultados. |
| [Singapur, SkillsFuture Level-Up](https://www.myskillsfuture.gov.sg/content/portal/en/career-resources/career-resources/education-career-personal-development/SkillsFuture_Level-Up_Programme.html) | Apoyo para actualización de habilidades de ciudadanos de 40+ que considera costos de formación e ingresos durante el aprendizaje. | Priorizar aprendizaje aplicado y compatible con el tiempo disponible; investigar apoyos locales. No trasladar elegibilidad ni subsidios singapurenses a Chile. |
| [OIT, Generative AI and jobs: A 2025 update](https://www.ilo.org/publications/generative-ai-and-jobs-2025-update) | Uno de cada cuatro trabajadores está en una ocupación con algún grado de exposición a IA generativa. Exposición no significa despido: la transformación es el resultado más probable para la mayoría de los empleos expuestos. | Trabajar por tareas, con verificación humana. Prohibir porcentajes individuales de reemplazo y mensajes de inevitabilidad. |
| [CareerOneStop, experiencia en el CV, EE. UU.](https://cloudfront.careeronestop.org/JobSearch/Resumes/ResumeGuide/work-experience.aspx) | Recomienda enfatizar habilidades, tareas y resultados pertinentes al puesto objetivo. | Construir marca personal desde logros verificables; no inventar cifras, certificaciones o dominio de IA. |
| [SENCE, Experiencia Mayor, Chile](https://sence.gob.cl/node/1852) | Apoyo a empresas para contratación y capacitación de personas de 50 años o más. | Enlazar a bases oficiales; no ofrecerlo como transferencia directa ni asegurar cupos o elegibilidad. |
| [ChileValora, certificación de experiencia](https://www.chilevalora.cl/certifica-experiencia) | Permite explorar evaluación y certificación de competencias adquiridas en la experiencia. | Reconocer el oficio y aprendizaje previo, además de la formación académica. Validar condiciones en origen. |

No existe una lista universal de requisitos para «mantenerse vigente». La síntesis de producto es: demostrar capacidades pertinentes, actualizar una habilidad aplicada, contrastar demanda, activar relaciones profesionales y sostener un ritmo económicamente y personalmente viable. Son hipótesis de diseño para probar, no una garantía de empleo.

## 4. Personas y necesidades

- Persona empleada que quiere seguir aportando: identificar una mejora o ampliación del rol sin asumir que debe renunciar.
- Persona desvinculada o que reingresa: reconstruir contactos, traducir experiencia y validar oportunidades cercanas sin exigir historial digital perfecto.
- Persona con oficio o trabajo presencial: documentar procesos y competencias; evitar imponer una carrera tecnológica.
- Persona que explora independencia: comprobar demanda y costos antes de interpretar facturación como sueldo.
- Persona con cuidados, discapacidad o poco tiempo: ajustar el ritmo, modalidad y contexto sin atribuir limitaciones a su edad.

Trabajo principal del usuario: «Ayúdame a decidir qué cambio puedo probar, qué debo demostrar y qué ingreso necesito verificar, aprovechando lo que ya sé hacer».

## 5. MVP implementado

### Entrada y landing

- Sección `#siguiente-etapa` en las landings Vite y Next.js, inmediatamente después del hero.
- Mensaje explícito sobre reconversión después de los 50, ingresos, experiencia y marca personal.
- Acceso desde navegación, CTA del hero y tarjeta profesional; se mantiene el camino escolar.
- Ruta pública Next.js `/mi-siguiente-etapa`.
- Landing Vite enlaza a `https://app.vocari.cl/mi-siguiente-etapa`; Next enlaza a la ruta local.
- La nueva sección y herramienta están en español; se indica en el CTA de la sección. Las traducciones existentes del hero se mantienen.
- FAQ de la sección: continuidad de carrera y exposición a IA sin alarmismo.

### Información solicitada

| Campo | Uso | Regla |
| --- | --- | --- |
| Rol u oficio | Contextualizar la presentación | Obligatorio, hasta 100 caracteres |
| Situación laboral | Ajustar la primera acción | Con empleo / búsqueda o reingreso |
| Camino elegido | Ordenar el experimento | Área actual / rol cercano / servicio propio |
| Rol que quieres explorar (opcional) | Avisar si el destino figura entre los roles en caída del Future of Jobs Report 2027 | Lista cerrada en `role-outlook.ts`. Sin destino, el camino «Área actual» revisa el rol actual. Sin coincidencia se informa falta de datos, no crecimiento. Porcentaje solo si el informe lo publica en su texto |
| Horas semanales | Ajustar ritmo | Entero de 1 a 40 |
| Condición a respetar | Recordatorio de límites personales | Opcional, hasta 200 caracteres |
| Ingreso actual y mínimo | Comparación aritmética | Opcionales e independientes, CLP netos mensuales, cero válido |
| Escenarios de ingreso (hasta 3) | Comparación aritmética con procedencia | Fila vacía ignorada. Nombre obligatorio si hay monto (hasta 80 caracteres); monto en CLP, cero válido; procedencia (hipótesis, oferta o dato publicado); base neta o bruta; jornada (completa, parcial o por proyecto); lugar o modalidad opcional (hasta 80); fuente (hasta 200) y fecha obligatorias para oferta o dato publicado, sin fecha futura. Solo los montos netos se comparan; un dato con más de 180 días se marca como posiblemente desactualizado |
| Fortaleza y destinatario del aporte | Marca personal | Obligatorios, hasta 120 caracteres cada uno |
| Logro verificable | Evidencia del aporte | Obligatorio, hasta 600 caracteres |
| Tarea a mejorar | Experimento concreto | Obligatoria, hasta 180 caracteres |
| Tipo de tarea | Selección de una guía | Repetitiva / criterio / personas / presencial |

No se solicita edad exacta, fecha de nacimiento, nombre, correo ni historial de salud. La herramienta está abierta a cualquier edad. El usuario clasifica su tarea; Vocari no infiere una capacidad o empleabilidad a partir de edad, salud o situación familiar.

### Resultado

1. Tres caminos visibles y el camino elegido destacado, con sus respectivos pasos de validación.
2. Una tarjeta por escenario con sus atributos y, solo si es neto, comparación frente al mínimo necesario y frente al ingreso actual. Un monto bruto no se compara y solicita el líquido estimado.
3. Titular y presentación profesional editables mediante las respuestas del formulario, con el logro original.
4. Experimento de mejora de una tarea con herramientas digitales o IA, datos ficticios y revisión humana.
5. Nueve acciones agrupadas en 30/60/90 días, adaptadas al estado laboral, camino, tarea, disponibilidad y condición personal.
6. Casillas de progreso y descarga Markdown con datos, acciones marcadas, metodología y referencias.
7. Recursos oficiales de Chile y referencias metodológicas.

El plan de 90 días organiza acciones; no promete una reconversión completada en ese plazo. Para 1–2 horas semanales recomienda bloques de 30 minutos y flexibilidad en los hitos.

### Reglas deterministas

Con A = ingreso actual, M = mínimo necesario, E = escenario ingresado:

- Brecha = `max(0, M - E)` únicamente cuando M y E están informados.
- Diferencia = `E - A` únicamente cuando A y E están informados.
- Diferencia porcentual = `(E - A) / A * 100` únicamente cuando A > 0.
- Ausente se representa como `null`, nunca como cero.
- Rechazar negativos, infinitos, NaN y valores superiores a 1.000.000.000 CLP; la UI acepta pesos enteros.
- Alcanzar el mínimo no significa conservar el sueldo actual ni validar la calidad de la oferta.
- El ingreso de escenario es declarado; no se estima a partir de RIASEC, edad, mercado o IA.

Ejemplo: A=$1.500.000, M=$1.300.000, E=$1.200.000 produce brecha de $100.000 y diferencia de -$300.000 (-20%).

### Privacidad, límites y accesibilidad

- Estado solamente en memoria React. Sin envío de respuestas, analítica de campos, cookies nuevas ni persistencia automática.
- Descarga voluntaria en el dispositivo; explicar que contiene los datos ingresados.
- Botón para borrar respuestas y comenzar de nuevo. Al editar, invalidar el resultado anterior para evitar un plan desactualizado.
- No conexión a modelos generativos, API, token público ni base de datos en este MVP.
- Controles nativos con etiquetas, fieldsets, botones amplios, foco en resultados, avisos de estado y diseño de una columna en móvil.
- No puntuaciones de «vigencia», «juventud», riesgo de despido ni aptitud psicológica.
- No mensajes que responsabilicen al usuario por discriminación etaria. La marca personal no elimina barreras estructurales.
- El comparador no proyecta jubilación, rentabilidad, inflación o impuestos. En servicios propios se pide revisar costos e ingresos netos.

## 6. Arquitectura y archivos

- `frontend/lib/reconversion/next-stage.ts`: tipos, reglas, plantillas y exportación; independiente de UI y de servicios externos.
- `frontend/components/reconversion/NextStagePlanner.tsx`: formulario, resultado, progreso y descarga.
- `frontend/app/mi-siguiente-etapa/page.tsx`: página pública, metadata y recursos; el formulario es una isla cliente.
- `frontend/lib/reconversion/next-stage.test.ts`: pruebas de cálculo, ausentes, cero, validación y personalización.
- `src/components/landing/NextStageSection.jsx` y `frontend/components/landing/NextStageSection.tsx`: contenido equivalente para los dos despliegues existentes.
- `siteLinks` en cada aplicación centraliza el destino.

No se añaden dependencias ni migraciones. La lógica nueva no modifica puntuaciones RIASEC ni informes adultos previos. Se acepta duplicación acotada de la sección por la separación actual de aplicaciones; revisar un paquete de contenido compartido si crece.

## 7. Fases para continuar

| Prioridad | Entrega | Dependencias | Criterio de aceptación |
| --- | --- | --- | --- |
| P0 · realizado | MVP y landing de esta especificación | Dos frontends actuales | Recorrido sin login/API; cálculo, descarga y variantes verificadas |
| P0 · siguiente | Corregir apariencia predictiva del informe adulto previo | Revisión de fórmulas e informe UI | Ningún monto basado en el 92 % del sueldo ni puntuación de felicidad se presenta como pronóstico validado |
| P0 · siguiente | Piloto de usabilidad con 8–12 personas de 50–65+ | Reclutamiento con consentimiento; incluir oficios, desempleo y cuidados | Cada persona entiende qué sabe y qué no sabe el plan; registrar bloqueos y utilidad de la primera acción |
| P0 · siguiente | Mejorar comprensión según el piloto | Entrevistas y sesiones observadas | Lenguaje sin edadismo, montos y límites entendidos; resolver bloqueos de móvil y teclado |
| P1 · realizado en la herramienta (sin persistencia) | Tres escenarios comparables con ofertas verificables | Diseño de referencias de mercado | Cada monto distingue hipótesis, oferta o dato publicado, moneda, neto/bruto, jornada, ubicación, fuente y fecha. Implementado: hasta tres escenarios, moneda CLP, aviso a 180 días y exportación completa; no incluye referencias de mercado ni conversión de moneda |
| P1 | Carpeta de evidencias y revisión de marca personal | Consentimiento, revisión de almacenamiento y permisos | Usuario puede editar, exportar y eliminar logros; ningún logro se publica automáticamente |
| P1 | Continuidad con orientador | Autenticación, autorización por propietario y consentimiento | Compartir solo campos seleccionados; el sueldo queda privado por defecto |
| P1 | Seguimiento de acciones a 7/30/60/90 días | Cuenta optativa, preferencias de contacto | Reanudar sin perder avance, pausar, modificar metas y desactivar avisos |
| P2 | Catálogo de formación corta y certificación | Fuentes curadas, actualización y cobertura | Mostrar costo total, dedicación, requisito, vigencia y capacidad demostrable; no solo diplomas |
| P2 | Laboratorio de tareas con IA | Evaluación de privacidad y calidad por oficio | Comparación antes/después con verificación humana; nunca subir información laboral confidencial por defecto |
| P2 | Red de aliados y oportunidades inclusivas | Acuerdos, revisión de empleadores y moderación | Criterios transparentes y evidencia del puesto, sin promesa de contratación |

No implementar todavía: ranking automático de candidatos, decisiones de empleabilidad, estimadores de pérdida de empleo individual, scraping de perfiles privados, promesas de mantener salario o dependencia de un LLM para acceder al plan.

## 8. Contrato propuesto para persistencia futura (no implementado)

Antes de migrar, revisar entidades adultas existentes y definir si el propietario será usuario autenticado o una sesión adulta con autenticación verificable. No reutilizar un token público de informe para exponer sueldos.

Modelo propuesto `CareerTransitionPlan`: `id`, `owner_user_id`, `schema_version`, `method_version`, `profile_snapshot`, `selected_route`, `income_scenarios`, `milestones`, `completed_action_ids`, `sharing_scope`, `created_at`, `updated_at`, `deleted_at`.

- Perfil propio por defecto, con autorización en API y controles de base de datos acordes al backend existente.
- `GET/POST/PATCH/DELETE /api/v1/career-transition-plans` como contrato a revisar, no endpoints disponibles.
- Compartir con un orientador exige consentimiento por destinatario, campos y duración. Revocación verificable.
- Separar métricas agregadas de respuestas y montos. No incluir PII ni valores financieros en logs o eventos.
- Antes de incorporar un proveedor IA, revisión de retención, jurisdicción, entrenamiento, costo, consentimiento y opción de trabajar sin IA.
- Política de retención, borrado de copias y portabilidad definida antes del lanzamiento con datos persistidos.

## 9. Validación de valor y métricas

Objetivo principal: aumentar la capacidad de ejecutar un siguiente paso útil y realista, no acumular tests completados.

Hipótesis y umbrales iniciales para el piloto, sujetos a revisión; no son resultados observados:

- Al menos 8 de 10 participantes describen correctamente de dónde sale el monto del escenario.
- Al menos 7 de 10 terminan una hoja sin ayuda y encuentran una acción pertinente a su situación.
- Al menos 6 de 10 ejecutan una acción verificable en 14 días: conversación, revisión de oferta o evidencia de una tarea.
- Ningún participante interpreta el plan como garantía de mantener sueldo o predicción de despido.
- Medir tiempo hasta primera acción útil, abandonos por campo, comprensión de la brecha y utilidad del borrador de marca.
- Después de 30/90 días, recoger voluntariamente entrevistas obtenidas, cambios internos, pilotos pagados y nivel de confianza; separar percepción de resultados observables.
- Analizar diferencias entre personas con empleo, sin empleo, oficios y disponibilidad reducida. No crear perfiles de riesgo por edad.

En el MVP no hay telemetría nueva. Para el piloto, usar entrevistas consentidas. Una futura instrumentación podrá registrar eventos como `plan_created` y `plan_exported` sin enviar respuestas ni salario, después de revisar consentimiento y minimización.

## 10. Criterios de aceptación y QA

- Acceso a la herramienta desde ambas landings; en Vite el enlace abre el despliegue Next, que debe publicarse primero.
- Completar con empleo y sin empleo, las tres rutas y las cuatro categorías de tareas.
- Comprobar ingresos ausentes, cero, inferiores, iguales y superiores al mínimo; no permitir montos negativos.
- No atribuir una competencia tecnológica o cifra de éxito no ingresada por el usuario.
- Verificar plan con 1–2 horas y con mayor disponibilidad; incluir condiciones personales en el resultado.
- Editar un dato invalida el plan anterior; reconstruir usa los valores nuevos.
- Marcar/desmarcar acciones actualiza el avance; la exportación refleja el estado.
- Borrar limpia formulario y resultado. Recargar no debe restaurar respuestas de la aplicación.
- Confirmar descarga Markdown, lectura por teclado, foco, textos largos, zoom y pantalla estrecha.
- Verificar ausencia de peticiones con las respuestas mediante herramientas de desarrollo antes del lanzamiento.
- Ejecutar Vitest, TypeScript, lint de archivos afectados, build Vite y build Next; registrar bloqueos preexistentes por separado.

## 11. Lanzamiento y aprendizaje

1. Revisar MVP local y resultados de QA.
2. Desplegar Next con `/mi-siguiente-etapa`, comprobar respuesta y flujo.
3. Publicar landing Vite y validar enlaces de producción, metadatos y ambos recorridos.
4. Invitar al piloto sin afirmar que la eficacia está demostrada.
5. Revisar hallazgos a las dos semanas; priorizar una mejora de comprensión y una de utilidad.
6. Decidir persistencia y acompañamiento humano según demanda observada.

Modelo comercial por validar: mantener la hoja inicial gratuita; explorar cobro por acompañamiento humano o programas de empleadores con protección de la información individual. No monetizar una puntuación de empleabilidad ni vender los datos del usuario.
