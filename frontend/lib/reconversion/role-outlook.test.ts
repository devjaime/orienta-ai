import { describe, expect, it } from "vitest";
import { DECLINING_ROLES, findDecliningRoles } from "./role-outlook";
import {
  countPlanActions,
  createStagePlan,
  exportStagePlan,
  type StageProfile,
} from "./next-stage";

const ids = (text: string) => findDecliningRoles(text).map((role) => role.id);

const profile: StageProfile = {
  role: "Coordinación de operaciones",
  audience: "empresas de logística",
  strength: "mejora de procesos",
  achievement: "Organicé las entregas y reduje reclamos.",
  task: "Preparar un reporte",
  taskKind: "repetitiva",
  route: "adyacente",
  employed: true,
  hours: 2,
  constraint: "",
  currentIncome: null,
  minimumIncome: null,
  scenarios: [],
};

describe("Detección de roles en caída", () => {
  it.each([
    ["Cartero", "postal"],
    ["Digitadora de datos", "digitacion"],
    ["Bodeguero", "bodega"],
    ["Encargada de inventario", "bodega"],
    ["Desarrollador web", "desarrollo-web"],
    ["Asistente administrativa", "administrativo"],
    ["Secretaria", "administrativo"],
    ["Auxiliar contable", "contable"],
    ["Cajero bancario", "caja-bancaria"],
    ["Secretaria jurídica", "secretaria-legal"],
    ["Tester de software", "testing"],
    ["Ejecutivo de atención al cliente", "atencion-cliente"],
    ["Cajera de supermercado", "caja"],
    ["Artesano", "artesania"],
    ["Ejecutiva de telemarketing", "telemarketing"],
    ["Vendedor ambulante", "venta-calle"],
    ["Asistente de gerencia", "asistente-ejecutivo"],
    ["Vendedora de tienda", "venta-tienda"],
    ["Contador auditor", "contador"],
    ["Diseñador gráfico", "diseno-grafico"],
    ["Reclutadora", "reclutamiento"],
  ])("reconoce «%s»", (text, id) => {
    expect(ids(text)).toEqual([id]);
  });
  it("ignora mayúsculas, tildes, espacios y formas inclusivas", () => {
    expect(ids("  CAJERO/A   de comercio ")).toEqual(["caja"]);
    expect(ids("Diseñador(a) grafico(a)")).toEqual(["diseno-grafico"]);
    expect(ids("Trabajar como cajera")).toEqual(["caja"]);
  });
  it("revisa cada rol cuando se escriben varios", () => {
    expect(ids("Cajera o bodeguera")).toEqual(["caja", "bodega"]);
    expect(ids("enfermera, cajera y cajero")).toEqual(["caja"]);
  });
  it.each([
    "",
    "Enfermera",
    "Jefe de bodega",
    "Desarrollador web full stack",
    "Técnico de cajeros automáticos",
    "Cajeros automáticos",
    "Profesora de diseño gráfico",
    "Vendedor",
    "Diseñador UX",
    "Gerente de atención al cliente",
  ])("no alerta con «%s»", (text) => {
    expect(ids(text)).toEqual([]);
  });
  it("publica porcentaje solo con las cifras del texto del informe", () => {
    const withPercent = DECLINING_ROLES.filter((role) => role.netChange);
    expect(
      Object.fromEntries(withPercent.map((role) => [role.id, role.netChange])),
    ).toEqual({
      postal: -30,
      digitacion: -26,
      bodega: -25,
      "desarrollo-web": -22,
      testing: -16,
      caja: -16,
      telemarketing: -14,
    });
  });
});

describe("Alerta en el plan", () => {
  it("advierte sobre el rol de destino y agrega una acción de contraste", () => {
    const plan = createStagePlan({ ...profile, targetRole: "Cajera" });
    expect(plan.outlook.status).toBe("declining");
    expect(plan.outlook.message).toContain("«Cajera»");
    expect(plan.outlook.message).toContain("16 %");
    expect(countPlanActions(plan)).toBe(10);
    expect(plan.milestones[1].actions[3]).toContain("otra área");
  });
  it("no convierte la falta de datos en una buena señal", () => {
    const plan = createStagePlan({ ...profile, targetRole: "Enfermera" });
    expect(plan.outlook.status).toBe("unknown");
    expect(plan.outlook.message).toContain("no significa que esté creciendo");
    expect(countPlanActions(plan)).toBe(9);
  });
  it("sin destino, revisa el rol actual solo al evolucionar en la misma área", () => {
    const own = { ...profile, role: "Bodeguero" };
    expect(createStagePlan({ ...own, route: "actual" }).outlook.status).toBe(
      "declining",
    );
    expect(createStagePlan(own).outlook.status).toBe("missing");
    expect(createStagePlan({ ...own, targetRole: "  " }).outlook.status).toBe(
      "missing",
    );
  });
  it("prioriza el destino escrito sobre el rol actual", () => {
    const plan = createStagePlan({
      ...profile,
      role: "Bodeguero",
      route: "actual",
      targetRole: "Enfermera",
    });
    expect(plan.outlook.status).toBe("unknown");
  });
  it("exporta la alerta con sus límites y su fuente", () => {
    const exported = exportStagePlan({ ...profile, targetRole: "Cajera" });
    expect(exported).toContain("Rol que quieres explorar: Cajera");
    expect(exported).toContain("## Perspectiva del rol de destino");
    expect(exported).toContain("no son datos de Chile");
    expect(exported).toContain("https://www.weforum.org/");
  });
  it("no cambia la descarga de quien no indica un destino", () => {
    const exported = exportStagePlan(profile);
    expect(exported).not.toContain("Perspectiva");
    expect(exported).not.toContain("weforum");
  });
});
