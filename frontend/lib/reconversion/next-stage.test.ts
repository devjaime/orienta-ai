import { describe, expect, it } from "vitest";
import {
  compareIncome,
  countPlanActions,
  createStagePlan,
  describeIncomeChange,
  evaluateScenario,
  exportStagePlan,
  formatScenarioDate,
  findScenarioIssue,
  isEmptyScenario,
  parseIncomeInput,
  validateScenarios,
  type IncomeScenario,
  type StageProfile,
} from "./next-stage";

const TODAY = new Date("2026-11-27T12:00:00");

const scenario = (overrides: Partial<IncomeScenario> = {}): IncomeScenario => ({
  label: "Rol cercano",
  amount: 1200000,
  origin: "hipotesis",
  basis: "neto",
  schedule: "completa",
  location: "",
  source: "",
  date: "",
  ...overrides,
});

const profile: StageProfile = {
  role: "Coordinación de operaciones",
  audience: "empresas de logística",
  strength: "mejora de procesos",
  achievement:
    "Organicé las entregas y reduje reclamos con un seguimiento semanal.",
  task: "Preparar un reporte",
  taskKind: "repetitiva",
  route: "adyacente",
  employed: true,
  hours: 2,
  constraint: "Horario compatible con cuidados",
  currentIncome: 1500000,
  minimumIncome: 1300000,
  scenarios: [scenario()],
};

describe("Comparación de ingresos declarados", () => {
  it("distingue pérdida frente al sueldo actual de brecha frente al mínimo", () => {
    expect(compareIncome(1500000, 1300000, 1200000)).toEqual({
      gap: 100000,
      change: -300000,
      changePercent: -20,
    });
  });
  it("no confunde alcanzar el mínimo con mantener el sueldo", () => {
    expect(compareIncome(1500000, 1300000, 1400000)).toMatchObject({
      gap: 0,
      change: -100000,
    });
  });
  it("conserva datos ausentes sin convertirlos en ceros", () => {
    expect(compareIncome(null, null, null)).toEqual({
      gap: null,
      change: null,
      changePercent: null,
    });
    expect(compareIncome(1500000, 1300000, null).gap).toBeNull();
  });
  it("acepta ingreso cero sin división por cero", () => {
    expect(compareIncome(0, 800000, 0)).toEqual({
      gap: 800000,
      change: 0,
      changePercent: null,
    });
  });
  it.each([-1, Infinity, NaN, 1000000001])(
    "rechaza un monto inválido: %s",
    (amount) => {
      expect(() => compareIncome(amount, 0, 0)).toThrow();
    },
  );
});

describe("Validación de escenarios de ingreso", () => {
  it("ignora filas completamente vacías", () => {
    const empty = scenario({ label: "", amount: null });
    expect(isEmptyScenario(empty)).toBe(true);
    expect(isEmptyScenario(scenario())).toBe(false);
    expect(() => validateScenarios([empty, scenario()], TODAY)).not.toThrow();
  });
  it("exige nombre cuando hay monto y lo nombra como Escenario N", () => {
    expect(() =>
      validateScenarios([scenario(), scenario({ label: " " })], TODAY),
    ).toThrow(/Escenario 2.*nombre/i);
  });
  it("permite como máximo tres escenarios", () => {
    const four = [scenario(), scenario(), scenario(), scenario()];
    expect(() => validateScenarios(four, TODAY)).toThrow(/tres escenarios/i);
  });
  it.each([
    { field: "label", value: "x".repeat(81) },
    { field: "location", value: "x".repeat(81) },
    { field: "source", value: "x".repeat(201) },
  ])(
    "rechaza $field demasiado largo y nombra el escenario",
    ({ field, value }) => {
      expect(() =>
        validateScenarios([scenario({ [field]: value })], TODAY),
      ).toThrow(/Rol cercano|Escenario 1/);
      expect(
        findScenarioIssue([scenario({ [field]: value })], TODAY),
      ).toMatchObject({
        index: 0,
        field,
      });
    },
  );
  it.each(["oferta", "publicado"] as const)(
    "exige fuente y fecha para %s",
    (origin) => {
      expect(() =>
        validateScenarios([scenario({ origin, date: "2026-11-01" })], TODAY),
      ).toThrow(/Rol cercano.*fuente/i);
      expect(() =>
        validateScenarios([scenario({ origin, source: "Carta" })], TODAY),
      ).toThrow(/Rol cercano.*fecha/i);
      expect(findScenarioIssue([scenario({ origin })], TODAY)).toMatchObject({
        index: 0,
        field: "source",
      });
    },
  );
  it("acepta oferta con fuente y fecha válidas, y la hipótesis sin ellas", () => {
    expect(() =>
      validateScenarios(
        [scenario({ origin: "oferta", source: "Carta", date: "2026-11-01" })],
        TODAY,
      ),
    ).not.toThrow();
    expect(() => validateScenarios([scenario()], TODAY)).not.toThrow();
  });
  it("rechaza fechas futuras o inexistentes", () => {
    const base = { origin: "oferta" as const, source: "Carta" };
    expect(() =>
      validateScenarios([scenario({ ...base, date: "2026-11-28" })], TODAY),
    ).toThrow(/fecha.*futura/i);
    expect(() =>
      validateScenarios([scenario({ ...base, date: "2026-02-31" })], TODAY),
    ).toThrow(/fecha/i);
    expect(() =>
      validateScenarios([scenario({ ...base, date: "2026-11-27" })], TODAY),
    ).not.toThrow();
  });
  it("aplica las reglas de monto de compareIncome", () => {
    expect(() => validateScenarios([scenario({ amount: -5 })], TODAY)).toThrow(
      /Rol cercano.*monto/i,
    );
    expect(() =>
      validateScenarios([scenario({ amount: 1_000_000_001 })], TODAY),
    ).toThrow(/monto/i);
  });
});

describe("Comparación por escenario", () => {
  it("compara solo escenarios netos", () => {
    expect(evaluateScenario(scenario(), profile, TODAY)).toMatchObject({
      comparable: true,
      gap: 100000,
      change: -300000,
      changePercent: -20,
      stale: false,
    });
  });
  it("nunca compara un escenario bruto", () => {
    expect(
      evaluateScenario(scenario({ basis: "bruto" }), profile, TODAY),
    ).toMatchObject({
      comparable: false,
      gap: null,
      change: null,
      changePercent: null,
    });
  });
  it("marca como desactualizado solo a más de 180 días", () => {
    const at = (date: string) =>
      evaluateScenario(
        scenario({ origin: "oferta", source: "Carta", date }),
        profile,
        TODAY,
      ).stale;
    expect(at("2026-05-31")).toBe(false); // 180 días
    expect(at("2026-05-30")).toBe(true); // 181 días
    expect(evaluateScenario(scenario(), profile, TODAY).stale).toBe(false);
  });
});

describe("Plan de siguiente etapa", () => {
  it("la acción de ingresos pide una referencia neta si ningún escenario es comparable", () => {
    const plan = createStagePlan(
      {
        ...profile,
        scenarios: [scenario({ basis: "bruto" }), scenario({ amount: null })],
      },
      TODAY,
    );
    expect(plan.milestones[2].actions[1]).toContain(
      "referencia de ingreso neto",
    );
  });
  it("nombra el escenario que alcanza el mínimo", () => {
    const plan = createStagePlan(
      {
        ...profile,
        scenarios: [
          scenario({ label: "Muy lejos", amount: 900000 }),
          scenario({ label: "Alcanza", amount: 1400000 }),
        ],
      },
      TODAY,
    );
    expect(plan.milestones[2].actions[1]).toContain("Alcanza");
    expect(plan.milestones[2].actions[1]).toContain("alcanza tu mínimo");
  });
  it("nombra el escenario con menor brecha y la indica", () => {
    const plan = createStagePlan(
      {
        ...profile,
        scenarios: [
          scenario({ label: "A", amount: 1000000 }),
          scenario({ label: "B", amount: 1200000 }),
          scenario({ label: "C", amount: 1100000, basis: "bruto" }),
        ],
      },
      TODAY,
    );
    const action = plan.milestones[2].actions[1];
    expect(action).toContain("«B»");
    expect(action).toContain("100.000");
    expect(plan.scenarios).toHaveLength(3);
  });
  it("rechaza un escenario inválido al crear el plan", () => {
    expect(() =>
      createStagePlan(
        { ...profile, scenarios: [scenario({ origin: "oferta" })] },
        TODAY,
      ),
    ).toThrow(/fuente/i);
  });
  it("adapta el primer paso a una persona sin empleo y el ritmo al tiempo disponible", () => {
    const result = createStagePlan({ ...profile, employed: false, hours: 1 });
    expect(result.milestones[0].actions[0]).toContain("vacante");
    expect(result.cadence).toContain("30 minutos");
    expect(result.milestones[2].actions[1]).toContain("100.000");
    expect(result.milestones[2].actions[2]).toContain(profile.constraint);
  });
  it("conserva el logro original sin atribuir habilidades de IA no demostradas", () => {
    const plan = createStagePlan(profile);
    expect(plan.pitch).toContain(profile.achievement);
    expect(plan.headline).not.toMatch(/experto en IA|joven|senior/i);
  });
  it("cambia el experimento y la validación según las elecciones", () => {
    const plan = createStagePlan({
      ...profile,
      taskKind: "presencial",
      route: "independiente",
    });
    expect(plan.task.experiment).toContain("oficio");
    expect(plan.milestones[1].actions[2]).toContain("piloto pagado");
  });
  it("rechaza espacios en campos obligatorios y disponibilidad fuera de rango", () => {
    expect(() => createStagePlan({ ...profile, role: "  " })).toThrow();
    expect(() => createStagePlan({ ...profile, hours: 0 })).toThrow();
  });
  it("exporta las respuestas, límites y acciones marcadas", () => {
    const exported = exportStagePlan(profile, ["0-0", "2-2"], TODAY);
    expect(exported.match(/- \[x\]/g)).toHaveLength(2);
    expect(exported).toContain(profile.achievement);
    expect(exported).toContain("no estimación de Vocari");
    expect(exported).toContain("https://www.ilo.org/");
  });
  it("exporta cada escenario con todos sus atributos", () => {
    const exported = exportStagePlan(
      {
        ...profile,
        scenarios: [
          scenario(),
          scenario({
            label: "Oferta antigua",
            origin: "oferta",
            basis: "bruto",
            schedule: "parcial",
            location: "Remoto",
            source: "Carta de oferta",
            date: "2026-01-10",
          }),
        ],
      },
      [],
      TODAY,
    );
    expect(exported).toContain("Escenario 1: Rol cercano");
    expect(exported).toContain("Escenario 2: Oferta antigua");
    expect(exported).toContain("Moneda: CLP");
    expect(exported).toContain("Procedencia: Oferta recibida");
    expect(exported).toContain("Base: Bruto");
    expect(exported).toContain("Jornada: Jornada parcial");
    expect(exported).toContain("Lugar o modalidad: Remoto");
    expect(exported).toContain("Fuente: Carta de oferta");
    expect(exported).toContain("Fecha: 10 de enero de 2026");
    expect(exported).toContain("posiblemente desactualizado");
    expect(exported).toContain("Brecha frente al mínimo: $100.000");
    expect(exported).toContain("no se compara con el ingreso neto");
    expect(exported).toContain("no estimación de Vocari");
  });
  it("exporta la diferencia de ingresos en lenguaje legible", () => {
    expect(exportStagePlan(profile, [], TODAY)).toContain(
      "Diferencia frente al actual: $300.000 menos al mes (\u221220,0 %)",
    );
  });
});

describe("Diferencia frente al ingreso actual", () => {
  it("describe una baja con signo menos tipográfico y coma decimal", () => {
    expect(describeIncomeChange(-300000, -20)).toBe(
      "$300.000 menos al mes (\u221220,0 %)",
    );
  });
  it("describe un aumento", () => {
    expect(describeIncomeChange(100000, 6.666)).toBe(
      "$100.000 más al mes (+6,7 %)",
    );
  });
  it("describe la ausencia de diferencia", () => {
    expect(describeIncomeChange(0, 0)).toBe("Sin diferencia (0,0 %)");
  });
  it("aclara cuando no hay porcentaje", () => {
    expect(describeIncomeChange(-50000, null)).toBe(
      "$50.000 menos al mes (sin porcentaje porque el ingreso actual es cero)",
    );
  });
  it("devuelve null sin datos", () => {
    expect(describeIncomeChange(null, null)).toBeNull();
  });
});

describe("Lectura tolerante de montos en pesos", () => {
  it.each([
    { raw: "1500000", expected: 1500000 },
    { raw: "1.500.000", expected: 1500000 },
    { raw: "$1.500.000", expected: 1500000 },
    { raw: "1 500 000", expected: 1500000 },
    { raw: "1\u00a0500\u00a0000", expected: 1500000 },
    { raw: " 0 ", expected: 0 },
  ])("interpreta $raw como $expected", ({ raw, expected }) => {
    expect(parseIncomeInput(raw, "Ingreso actual")).toBe(expected);
  });
  it.each(["", "   "])("devuelve null para un campo vacío: %j", (raw) => {
    expect(parseIncomeInput(raw, "Ingreso actual")).toBeNull();
  });
  it.each(["-1", "1,5", "1.5", "abc", "1.50.000", "1..500", "1.500.00"])(
    "rechaza %j y nombra el campo",
    (raw) => {
      expect(() => parseIncomeInput(raw, "Ingreso actual")).toThrow(
        "Revisa «Ingreso actual»: escribe un monto entero en pesos, por ejemplo 1.500.000.",
      );
    },
  );
});

describe("Total de acciones del plan", () => {
  it("cuenta las acciones de todos los hitos del plan generado", () => {
    const plan = createStagePlan(profile);
    expect(countPlanActions(plan)).toBe(9);
    expect(countPlanActions({ milestones: [] })).toBe(0);
  });
});

describe("Fecha de un escenario", () => {
  it("muestra la fecha en formato chileno legible", () => {
    expect(formatScenarioDate("2026-01-10")).toBe("10 de enero de 2026");
    expect(formatScenarioDate("2026-12-31")).toBe("31 de diciembre de 2026");
  });
  it("indica cuando la fecha no está informada", () => {
    expect(formatScenarioDate("")).toBe("Sin informar");
  });
});
