import {
  describeRoleOutlook,
  OUTLOOK_ACTION,
  OUTLOOK_LIMITS,
  OUTLOOK_SOURCE,
} from "./role-outlook";

export type RouteId = "actual" | "adyacente" | "independiente";
export type TaskKind = "repetitiva" | "criterio" | "personas" | "presencial";

export interface StageProfile {
  role: string;
  /** Rol de destino, opcional. */
  targetRole?: string;
  audience: string;
  strength: string;
  achievement: string;
  task: string;
  taskKind: TaskKind;
  employed: boolean;
  route: RouteId;
  hours: number;
  constraint: string;
  currentIncome: number | null;
  minimumIncome: number | null;
  scenarios: IncomeScenario[];
}

export type ScenarioOrigin = "hipotesis" | "oferta" | "publicado";
export type ScenarioBasis = "neto" | "bruto";
export type ScenarioSchedule = "completa" | "parcial" | "por_proyecto";
export type ScenarioField = "label" | "amount" | "location" | "source" | "date";

export interface IncomeScenario {
  label: string;
  amount: number | null;
  origin: ScenarioOrigin;
  basis: ScenarioBasis;
  schedule: ScenarioSchedule;
  location: string;
  source: string;
  /** Empty string or YYYY-MM-DD. */
  date: string;
}

export const MAX_SCENARIOS = 3;
export const STALE_AFTER_DAYS = 180;
export const SCENARIO_LIMITS = {
  label: 80,
  location: 80,
  source: 200,
} as const;

export const ORIGIN_LABELS: Record<ScenarioOrigin, string> = {
  hipotesis: "Hipótesis propia",
  oferta: "Oferta recibida",
  publicado: "Dato publicado",
};
export const BASIS_LABELS: Record<ScenarioBasis, string> = {
  neto: "Neto (líquido)",
  bruto: "Bruto",
};
export const SCHEDULE_LABELS: Record<ScenarioSchedule, string> = {
  completa: "Jornada completa",
  parcial: "Jornada parcial",
  por_proyecto: "Por proyecto",
};

export const BRUTO_NOTE =
  "Monto bruto: pide el líquido estimado antes de compararlo con tu ingreso neto.";
export const STALE_NOTE =
  "Dato posiblemente desactualizado: tiene más de 180 días. Confírmalo antes de decidir.";

export function emptyScenario(): IncomeScenario {
  return {
    label: "",
    amount: null,
    origin: "hipotesis",
    basis: "neto",
    schedule: "completa",
    location: "",
    source: "",
    date: "",
  };
}

export function isEmptyScenario(scenario: IncomeScenario): boolean {
  return (
    scenario.label.trim() === "" &&
    scenario.amount === null &&
    scenario.location.trim() === "" &&
    scenario.source.trim() === "" &&
    scenario.date === ""
  );
}

export function scenarioName(scenario: IncomeScenario, index: number): string {
  return scenario.label.trim() || `Escenario ${index + 1}`;
}

function parseIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day] = [
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
  ];
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

function todayUtc(today: Date): number {
  return Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
}

export interface ScenarioIssue {
  /** Index within the list given (empty rows included), or null for list-level issues. */
  index: number | null;
  field: ScenarioField | null;
  message: string;
}

export function findScenarioIssue(
  scenarios: IncomeScenario[],
  today: Date = new Date(),
): ScenarioIssue | null {
  if (scenarios.length > MAX_SCENARIOS) {
    return {
      index: null,
      field: null,
      message: `Compara como máximo ${["", "un", "dos", "tres"][MAX_SCENARIOS]} escenarios a la vez.`,
    };
  }
  for (const [index, scenario] of scenarios.entries()) {
    if (isEmptyScenario(scenario)) continue;
    const name =
      scenario.label.trim().length > SCENARIO_LIMITS.label
        ? `Escenario ${index + 1}`
        : scenarioName(scenario, index);
    const issue = (field: ScenarioField, text: string): ScenarioIssue => ({
      index,
      field,
      message: `Revisa «${name}»: ${text}`,
    });
    const label = scenario.label.trim();
    if (scenario.amount !== null && label === "") {
      return issue("label", "indica el nombre del escenario.");
    }
    if (label.length > SCENARIO_LIMITS.label) {
      return issue(
        "label",
        `el nombre admite hasta ${SCENARIO_LIMITS.label} caracteres.`,
      );
    }
    if (
      scenario.amount !== null &&
      (!Number.isFinite(scenario.amount) ||
        scenario.amount < 0 ||
        scenario.amount > 1_000_000_000)
    ) {
      return issue(
        "amount",
        "el monto debe estar entre 0 y 1.000.000.000 CLP.",
      );
    }
    if (scenario.location.trim().length > SCENARIO_LIMITS.location) {
      return issue(
        "location",
        `el lugar admite hasta ${SCENARIO_LIMITS.location} caracteres.`,
      );
    }
    const source = scenario.source.trim();
    if (source.length > SCENARIO_LIMITS.source) {
      return issue(
        "source",
        `la fuente admite hasta ${SCENARIO_LIMITS.source} caracteres.`,
      );
    }
    const needsEvidence = scenario.origin !== "hipotesis";
    if (needsEvidence && source === "") {
      return issue(
        "source",
        "indica la fuente de una oferta o un dato publicado.",
      );
    }
    if (scenario.date === "") {
      if (needsEvidence) {
        return issue(
          "date",
          "indica la fecha de una oferta o un dato publicado.",
        );
      }
    } else {
      const parsed = parseIsoDate(scenario.date);
      if (parsed === null) {
        return issue("date", "la fecha no es válida.");
      }
      if (parsed.getTime() > todayUtc(today)) {
        return issue("date", "la fecha no puede ser futura.");
      }
    }
  }
  return null;
}

export function validateScenarios(
  scenarios: IncomeScenario[],
  today: Date = new Date(),
): void {
  const issue = findScenarioIssue(scenarios, today);
  if (issue) throw new Error(issue.message);
}

export function evaluateScenario(
  scenario: IncomeScenario,
  profile: Pick<StageProfile, "currentIncome" | "minimumIncome">,
  today: Date = new Date(),
) {
  const comparable = scenario.basis === "neto" && scenario.amount !== null;
  const comparison = comparable
    ? compareIncome(
        profile.currentIncome,
        profile.minimumIncome,
        scenario.amount,
      )
    : { gap: null, change: null, changePercent: null };
  const parsed = scenario.date === "" ? null : parseIsoDate(scenario.date);
  const stale =
    parsed !== null &&
    (todayUtc(today) - parsed.getTime()) / 86_400_000 > STALE_AFTER_DAYS;
  return { scenario, comparable, ...comparison, stale };
}

export const TRANSITION_ROUTES = {
  actual: {
    title: "Evolucionar en tu área",
    description:
      "Usar tu experiencia y nuevas herramientas para ampliar tu aporte en el mismo ámbito.",
    validation:
      "Contrasta funciones, condiciones e ingreso con tu jefatura o con empleadores de tu sector.",
  },
  adyacente: {
    title: "Pasar a un rol cercano",
    description:
      "Explorar otro puesto que valore habilidades que ya puedes demostrar.",
    validation:
      "Revisa tres ofertas reales: habilidades compartidas, brechas, renta y requisitos obligatorios.",
  },
  independiente: {
    title: "Probar un servicio propio",
    description:
      "Validar una necesidad concreta mediante un piloto acotado antes de ampliar tu actividad.",
    validation:
      "Conversa con posibles clientes y valida un piloto pagado. Considera costos, impuestos y variación de ingresos.",
  },
} as const;

export const TASK_GUIDANCE: Record<
  TaskKind,
  { label: string; experiment: string; evidence: string }
> = {
  repetitiva: {
    label: "Información o documentos repetitivos",
    experiment:
      "Prueba un borrador asistido por IA con datos ficticios. Compara el tiempo y los errores con tu proceso habitual; revisa cada resultado.",
    evidence:
      "Un antes y después que muestre tiempo empleado, correcciones y calidad.",
  },
  criterio: {
    label: "Análisis y decisiones con contexto",
    experiment:
      "Pide a una herramienta de IA alternativas para un caso ficticio. Explica qué aceptarías, qué descartarías y qué información falta.",
    evidence:
      "Un caso breve que demuestre tu criterio, verificación de fuentes y responsabilidad sobre la decisión.",
  },
  personas: {
    label: "Relaciones, coordinación o cuidado",
    experiment:
      "Ensaya una conversación con un caso ficticio y usa IA para preparar preguntas. Conserva el contacto humano y evalúa si las sugerencias son pertinentes.",
    evidence:
      "Una pauta de conversación y un ejemplo de cómo tu escucha o coordinación resolvió un problema.",
  },
  presencial: {
    label: "Trabajo práctico o presencial",
    experiment:
      "Documenta una tarea que dominas con una lista de verificación. Explora si una herramienta digital ayuda a registrar el trabajo; valida seguridad y calidad con alguien del oficio.",
    evidence:
      "Una demostración del proceso y una lista de verificación revisada por una persona del sector.",
  },
};

export function parseIncomeInput(raw: string, label: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const compact = trimmed.replace(/^\$/, "").replace(/\s+/g, "");
  if (!/^\d+$/.test(compact) && !/^\d{1,3}(\.\d{3})+$/.test(compact)) {
    throw new Error(
      `Revisa «${label}»: escribe un monto entero en pesos, por ejemplo 1.500.000.`,
    );
  }
  return Number(compact.replace(/\./g, ""));
}

export function countPlanActions(plan: {
  milestones: { actions: string[] }[];
}): number {
  return plan.milestones.reduce(
    (total, milestone) => total + milestone.actions.length,
    0,
  );
}

export function compareIncome(
  current: number | null,
  minimum: number | null,
  scenario: number | null,
) {
  for (const amount of [current, minimum, scenario]) {
    if (
      amount !== null &&
      (!Number.isFinite(amount) || amount < 0 || amount > 1_000_000_000)
    ) {
      throw new Error("Ingresa montos válidos entre 0 y 1.000.000.000 CLP.");
    }
  }
  return {
    gap:
      minimum !== null && scenario !== null
        ? Math.max(0, minimum - scenario)
        : null,
    change: current !== null && scenario !== null ? scenario - current : null,
    changePercent:
      current !== null && current > 0 && scenario !== null
        ? ((scenario - current) / current) * 100
        : null,
  };
}

export function createStagePlan(
  profile: StageProfile,
  today: Date = new Date(),
) {
  for (const value of [
    profile.role,
    profile.audience,
    profile.strength,
    profile.achievement,
    profile.task,
  ]) {
    if (!value.trim())
      throw new Error(
        "Completa los campos de experiencia con información propia.",
      );
  }
  if (
    !Number.isInteger(profile.hours) ||
    profile.hours < 1 ||
    profile.hours > 40
  ) {
    throw new Error("Elige entre 1 y 40 horas semanales.");
  }
  const route = TRANSITION_ROUTES[profile.route];
  const task = TASK_GUIDANCE[profile.taskKind];
  validateScenarios(profile.scenarios, today);
  const scenarios = profile.scenarios
    .map((scenario, index) => ({
      ...evaluateScenario(scenario, profile, today),
      name: scenarioName(scenario, index),
    }))
    .filter(({ scenario }) => !isEmptyScenario(scenario));
  const incomeAction = describeIncomeAction(scenarios);
  const cadence =
    profile.hours <= 2
      ? "Trabaja en bloques de 30 minutos y completa una acción por vez. Ajusta los hitos si necesitas más tiempo."
      : "Distribuye tu tiempo semanal entre práctica, evidencia y conversaciones con tu red.";
  const firstAction = profile.employed
    ? "Identifica una oportunidad de mejora en tu trabajo y conversa sobre un piloto acotado."
    : "Contacta a una persona de tu sector y revisa una vacante o necesidad concreta que aproveche tu experiencia.";
  const headline = `${profile.role.trim()} | ${profile.strength.trim()} | Aporte a ${profile.audience.trim()}`;
  const pitch = `Mi experiencia en ${profile.role.trim()} puede aportar a ${profile.audience.trim()} desde ${profile.strength.trim()}. Un ejemplo de mi trabajo: ${profile.achievement.trim()}`;
  // Sin destino escrito, evolucionar en la misma área apunta al rol actual.
  const outlook = describeRoleOutlook(
    profile.targetRole?.trim() ||
      (profile.route === "actual" ? profile.role : ""),
  );
  const milestones = [
    {
      period: "Primeros 30 días",
      title: "Hacer visible tu experiencia",
      actions: [
        firstAction,
        `Documenta este logro con contexto, tu acción y un resultado verificable: ${profile.achievement.trim()}`,
        `Reserva ${profile.hours} h por semana. ${cadence}`,
      ],
    },
    {
      period: "Días 31–60",
      title: "Probar y contrastar",
      actions: [
        `Trabaja sobre esta tarea: ${profile.task.trim()}. ${task.experiment}`,
        task.evidence,
        route.validation,
        ...(outlook.status === "declining" ? [OUTLOOK_ACTION] : []),
      ],
    },
    {
      period: "Días 61–90",
      title: "Decidir con evidencia",
      actions: [
        "Pide retroalimentación sobre tu caso y tu presentación profesional a dos contactos.",
        incomeAction,
        `Elige continuar, ajustar o pausar el experimento. ${profile.constraint.trim() ? `Respeta esta condición: ${profile.constraint.trim()}` : "Revisa si el ritmo es compatible con tus responsabilidades y bienestar."}`,
      ],
    },
  ];
  return {
    route,
    task,
    scenarios,
    headline,
    pitch,
    milestones,
    cadence,
    outlook,
  };
}

function describeIncomeAction(
  scenarios: { name: string; gap: number | null }[],
): string {
  const withGap = scenarios.filter(
    (item): item is { name: string; gap: number } => item.gap !== null,
  );
  if (withGap.length === 0) {
    return "Obtén una referencia de ingreso neto verificable y compárala con el mínimo que necesitas.";
  }
  const reaching = withGap.find((item) => item.gap === 0);
  if (reaching) {
    return `El escenario «${reaching.name}» alcanza tu mínimo declarado. Verifica estabilidad, jornada, beneficios y costos antes de decidir.`;
  }
  const closest = withGap.reduce((best, item) =>
    item.gap < best.gap ? item : best,
  );
  return `El escenario «${closest.name}» es el de menor brecha: ${formatCLP(closest.gap)} mensuales frente a tu mínimo. Revisa condiciones y alternativas antes de comprometer un cambio.`;
}

export function formatScenarioDate(isoDate: string): string {
  const parsed = isoDate === "" ? null : parseIsoDate(isoDate);
  if (parsed === null) return isoDate === "" ? "Sin informar" : isoDate;
  return new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function formatCLP(amount: number) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function describeIncomeChange(
  change: number | null,
  changePercent: number | null,
): string | null {
  if (change === null) return null;
  if (change === 0) return "Sin diferencia (0,0 %)";
  const amount = formatCLP(Math.abs(change));
  const direction = change < 0 ? "menos" : "más";
  if (changePercent === null) {
    return `${amount} ${direction} al mes (sin porcentaje porque el ingreso actual es cero)`;
  }
  const percent = new Intl.NumberFormat("es-CL", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(Math.abs(changePercent));
  const sign = changePercent < 0 ? "\u2212" : "+";
  return `${amount} ${direction} al mes (${sign}${percent} %)`;
}

export function exportStagePlan(
  profile: StageProfile,
  completed: string[] = [],
  today: Date = new Date(),
) {
  const plan = createStagePlan(profile, today);
  const targetRole = profile.targetRole?.trim() ?? "";
  const showOutlook = plan.outlook.status !== "missing";
  const amount = (value: number | null) =>
    value === null ? "Sin informar" : formatCLP(value);
  return [
    "# Mi siguiente etapa · Vocari",
    "",
    "Plan de trabajo orientativo. No predice empleabilidad ni garantiza ingresos.",
    "",
    `Ruta elegida: ${plan.route.title}`,
    ...(targetRole ? [`Rol que quieres explorar: ${targetRole}`] : []),
    `Situación: ${profile.employed ? "Con trabajo" : "Buscando trabajo o reingresando"}`,
    `Disponibilidad: ${profile.hours} h semanales`,
    `Condición a respetar: ${profile.constraint.trim() || "Sin informar"}`,
    ...(showOutlook
      ? [
          "",
          "## Perspectiva del rol de destino",
          plan.outlook.message,
          OUTLOOK_LIMITS,
        ]
      : []),
    "",
    "## Comparación de ingresos netos mensuales · CLP",
    `Ingreso actual: ${amount(profile.currentIncome)}`,
    `Mínimo necesario: ${amount(profile.minimumIncome)}`,
    "Escenarios ingresados por ti (no estimación de Vocari):",
    ...(plan.scenarios.length === 0
      ? ["Sin escenarios informados"]
      : plan.scenarios.flatMap((item, index) => [
          "",
          `### Escenario ${index + 1}: ${item.name}`,
          `Monto mensual: ${amount(item.scenario.amount)}`,
          "Moneda: CLP",
          `Procedencia: ${ORIGIN_LABELS[item.scenario.origin]}`,
          `Base: ${item.scenario.basis === "neto" ? "Neto" : "Bruto"}`,
          `Jornada: ${SCHEDULE_LABELS[item.scenario.schedule]}`,
          `Lugar o modalidad: ${item.scenario.location.trim() || "Sin informar"}`,
          `Fuente: ${item.scenario.source.trim() || "Sin informar"}`,
          `Fecha: ${formatScenarioDate(item.scenario.date)}`,
          ...(item.stale ? [STALE_NOTE] : []),
          ...(item.scenario.basis === "bruto"
            ? [
                "Monto bruto: no se compara con el ingreso neto; pide el líquido estimado.",
              ]
            : [
                `Brecha frente al mínimo: ${amount(item.gap)}`,
                `Diferencia frente al actual: ${describeIncomeChange(item.change, item.changePercent) ?? "Sin informar"}`,
              ]),
        ])),
    "",
    "## Borrador de marca personal",
    plan.headline,
    "",
    plan.pitch,
    "",
    "Revisa y adapta el texto; utiliza solamente logros que puedas respaldar.",
    "",
    "## Experimento sobre tus tareas",
    profile.task,
    plan.task.experiment,
    "La categoría fue elegida por ti. No es un diagnóstico de automatización o riesgo de despido.",
    ...plan.milestones.flatMap((milestone, index) => [
      "",
      `## ${milestone.period} · ${milestone.title}`,
      ...milestone.actions.map(
        (action, actionIndex) =>
          `- [${completed.includes(`${index}-${actionIndex}`) ? "x" : " "}] ${action}`,
      ),
    ]),
    "",
    "## Referencias",
    "OIT (2025): https://www.ilo.org/publications/generative-ai-and-jobs-2025-update",
    "OCDE (2024): https://www.oecd.org/en/publications/promoting-better-career-choices-for-longer-working-lives_1ef9a0d0-en.html",
    ...(showOutlook ? [`${OUTLOOK_SOURCE.label}: ${OUTLOOK_SOURCE.url}`] : []),
    "",
    "Método Vocari v1 · Reglas y plantillas, sin evaluación psicométrica ni IA generativa. Guarda este archivo en un lugar privado: contiene la información que ingresaste.",
  ].join("\n");
}
