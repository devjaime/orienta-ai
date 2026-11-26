import { describe, expect, it } from "vitest";
import {
  compareIncome,
  createStagePlan,
  exportStagePlan,
  type StageProfile,
} from "./next-stage";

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
  scenarioIncome: 1200000,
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

describe("Plan de siguiente etapa", () => {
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
    const exported = exportStagePlan(profile, ["0-0", "2-2"]);
    expect(exported.match(/- \[x\]/g)).toHaveLength(2);
    expect(exported).toContain(profile.achievement);
    expect(exported).toContain("no estimación de Vocari");
    expect(exported).toContain("https://www.ilo.org/");
  });
});
