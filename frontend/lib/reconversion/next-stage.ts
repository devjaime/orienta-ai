export type RouteId = "actual" | "adyacente" | "independiente";
export type TaskKind = "repetitiva" | "criterio" | "personas" | "presencial";

export interface StageProfile {
  role: string;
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
  scenarioIncome: number | null;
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

export function createStagePlan(profile: StageProfile) {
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
  const income = compareIncome(
    profile.currentIncome,
    profile.minimumIncome,
    profile.scenarioIncome,
  );
  const cadence =
    profile.hours <= 2
      ? "Trabaja en bloques de 30 minutos y completa una acción por vez. Ajusta los hitos si necesitas más tiempo."
      : "Distribuye tu tiempo semanal entre práctica, evidencia y conversaciones con tu red.";
  const firstAction = profile.employed
    ? "Identifica una oportunidad de mejora en tu trabajo y conversa sobre un piloto acotado."
    : "Contacta a una persona de tu sector y revisa una vacante o necesidad concreta que aproveche tu experiencia.";
  const headline = `${profile.role.trim()} | ${profile.strength.trim()} | Aporte a ${profile.audience.trim()}`;
  const pitch = `Mi experiencia en ${profile.role.trim()} puede aportar a ${profile.audience.trim()} desde ${profile.strength.trim()}. Un ejemplo de mi trabajo: ${profile.achievement.trim()}`;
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
      ],
    },
    {
      period: "Días 61–90",
      title: "Decidir con evidencia",
      actions: [
        "Pide retroalimentación sobre tu caso y tu presentación profesional a dos contactos.",
        income.gap === null
          ? "Obtén una referencia de ingreso neto verificable y compárala con el mínimo que necesitas."
          : income.gap > 0
            ? `El escenario deja una brecha mensual de ${formatCLP(income.gap)} frente a tu mínimo. Revisa condiciones y alternativas antes de comprometer un cambio.`
            : "El escenario alcanza tu mínimo declarado. Verifica estabilidad, jornada, beneficios y costos antes de decidir.",
        `Elige continuar, ajustar o pausar el experimento. ${profile.constraint.trim() ? `Respeta esta condición: ${profile.constraint.trim()}` : "Revisa si el ritmo es compatible con tus responsabilidades y bienestar."}`,
      ],
    },
  ];
  return { route, task, income, headline, pitch, milestones, cadence };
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
) {
  const plan = createStagePlan(profile);
  const amount = (value: number | null) =>
    value === null ? "Sin informar" : formatCLP(value);
  return [
    "# Mi siguiente etapa · Vocari",
    "",
    "Plan de trabajo orientativo. No predice empleabilidad ni garantiza ingresos.",
    "",
    `Ruta elegida: ${plan.route.title}`,
    `Situación: ${profile.employed ? "Con trabajo" : "Buscando trabajo o reingresando"}`,
    `Disponibilidad: ${profile.hours} h semanales`,
    `Condición a respetar: ${profile.constraint.trim() || "Sin informar"}`,
    "",
    "## Comparación de ingresos netos mensuales · CLP",
    `Ingreso actual: ${amount(profile.currentIncome)}`,
    `Mínimo necesario: ${amount(profile.minimumIncome)}`,
    `Escenario ingresado por ti (no estimación de Vocari): ${amount(profile.scenarioIncome)}`,
    `Brecha frente al mínimo: ${amount(plan.income.gap)}`,
    `Diferencia frente al actual: ${describeIncomeChange(plan.income.change, plan.income.changePercent) ?? "Sin informar"}`,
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
    "",
    "Método Vocari v1 · Reglas y plantillas, sin evaluación psicométrica ni IA generativa. Guarda este archivo en un lugar privado: contiene la información que ingresaste.",
  ].join("\n");
}
