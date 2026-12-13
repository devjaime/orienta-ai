import { describe, expect, it } from "vitest";
import { RIASEC_ORDER } from "./professional-challenges";
import {
  INTEREST_ZONES,
  buildInterestMetrics,
  computeInterestScores,
  hollandCode,
  interestDifferentiation,
  type ZoneRuns,
} from "./interest-map";

const zone = (code: string) => {
  const found = INTEREST_ZONES.find((z) => z.riasec === code);
  if (!found) throw new Error(`missing zone ${code}`);
  return found;
};

/** Marca las primeras `count` actividades de la zona y la deja explorada. */
function explore(code: string, count: number) {
  return { selected: zone(code).activities.slice(0, count).map((a) => a.id), done: true };
}

describe("catálogo de zonas", () => {
  it("tiene una zona por dimensión RIASEC con cuatro actividades de id único", () => {
    expect(INTEREST_ZONES.map((z) => z.riasec)).toEqual(RIASEC_ORDER);
    const ids = INTEREST_ZONES.flatMap((z) => z.activities.map((a) => a.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const z of INTEREST_ZONES) expect(z.activities).toHaveLength(4);
  });
});

describe("computeInterestScores", () => {
  it("puntúa solo las zonas exploradas, como porcentaje de actividades marcadas", () => {
    const runs: ZoneRuns = {
      I: explore("I", 3),
      A: explore("A", 0),
      S: { selected: [zone("S").activities[0].id], done: false },
    };
    expect(computeInterestScores(runs)).toEqual({ I: 75, A: 0 });
  });

  it("ignora ids que no pertenecen a la zona", () => {
    const runs: ZoneRuns = { R: { selected: ["inventado", zone("R").activities[0].id], done: true } };
    expect(computeInterestScores(runs)).toEqual({ R: 25 });
  });
});

describe("hollandCode", () => {
  it("devuelve hasta tres letras con interés, de mayor a menor y desempate por orden RIASEC", () => {
    expect(hollandCode({ R: 25, I: 100, A: 75, S: 75, E: 0, C: 50 })).toEqual(["I", "A", "S"]);
  });

  it("omite dimensiones sin interés", () => {
    expect(hollandCode({ R: 0, I: 50, A: 0 })).toEqual(["I"]);
  });
});

describe("interestDifferentiation", () => {
  it("es la distancia entre el interés más alto y el más bajo con las seis zonas exploradas", () => {
    expect(interestDifferentiation({ R: 25, I: 100, A: 75, S: 75, E: 0, C: 50 })).toBe(100);
  });

  it("no se calcula si falta alguna zona", () => {
    expect(interestDifferentiation({ R: 25, I: 100 })).toBeUndefined();
  });
});

describe("buildInterestMetrics", () => {
  it("resume zonas exploradas, actividades marcadas e intereses para el backend", () => {
    const runs: ZoneRuns = {
      R: explore("R", 1),
      I: explore("I", 4),
      A: explore("A", 3),
      S: explore("S", 3),
      E: explore("E", 0),
      C: explore("C", 2),
    };
    expect(buildInterestMetrics(runs)).toEqual({
      level: 6,
      score: 13,
      errors: 0,
      extra: {
        zones_explored: 6,
        interest_realistic: 25,
        interest_investigative: 100,
        interest_artistic: 75,
        interest_social: 75,
        interest_enterprising: 0,
        interest_conventional: 50,
        interest_differentiation: 100,
      },
    });
  });

  it("sin zonas exploradas no envía intereses", () => {
    expect(buildInterestMetrics({})).toEqual({
      level: 0,
      score: 0,
      errors: 0,
      extra: { zones_explored: 0 },
    });
  });
});
