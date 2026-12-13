import { describe, expect, it } from "vitest";
import {
  PROFESSIONAL_CHARACTERS,
  RIASEC_ORDER,
  buildChallengeMetrics,
  computeRiasecAffinity,
  isCharacterComplete,
  rankCharacters,
  scoreCharacter,
  type ChallengeRuns,
} from "./professional-challenges";

const byId = (id: string) => {
  const character = PROFESSIONAL_CHARACTERS.find((c) => c.id === id);
  if (!character) throw new Error(`missing character ${id}`);
  return character;
};

/** Responde cada desafío del personaje con la opción indicada por índice. */
function answer(id: string, optionIndexes: number[], affinity: 0 | 1 | 2 | null) {
  const character = byId(id);
  const answers: Record<string, string> = {};
  character.challenges.forEach((challenge, i) => {
    answers[challenge.id] = challenge.options[optionIndexes[i]].id;
  });
  return { answers, affinity };
}

describe("catálogo de personajes", () => {
  it("tiene un personaje por dimensión RIASEC, con desafíos y opciones válidas", () => {
    expect(PROFESSIONAL_CHARACTERS.map((c) => c.riasec).sort()).toEqual(
      [...RIASEC_ORDER].sort(),
    );
    for (const character of PROFESSIONAL_CHARACTERS) {
      expect(character.challenges.length).toBeGreaterThan(0);
      for (const challenge of character.challenges) {
        expect(challenge.options.length).toBeGreaterThanOrEqual(2);
        expect(Math.max(...challenge.options.map((o) => o.quality))).toBe(100);
        for (const option of challenge.options) {
          expect(option.quality).toBeGreaterThanOrEqual(0);
          expect(option.quality).toBeLessThanOrEqual(100);
          expect(option.feedback.length).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe("isCharacterComplete", () => {
  it("exige todas las respuestas y la afinidad", () => {
    const tomas = byId("tomas");
    expect(isCharacterComplete(tomas, undefined)).toBe(false);
    expect(isCharacterComplete(tomas, answer("tomas", [0, 1], null))).toBe(false);
    expect(
      isCharacterComplete(tomas, {
        answers: { [tomas.challenges[0].id]: "a" },
        affinity: 2,
      }),
    ).toBe(false);
    expect(isCharacterComplete(tomas, answer("tomas", [0, 1], 0))).toBe(true);
  });
});

describe("scoreCharacter", () => {
  it("promedia la calidad de las decisiones", () => {
    // Tomás: opción a = 100 y opción a = 15 -> 57.5 -> 58
    expect(scoreCharacter(byId("tomas"), answer("tomas", [0, 0], 1))).toBe(58);
    expect(scoreCharacter(byId("tomas"), undefined)).toBe(0);
  });
});

describe("computeRiasecAffinity", () => {
  it("convierte la afinidad a 0-100 y omite dimensiones no completadas", () => {
    const runs: ChallengeRuns = {
      tomas: answer("tomas", [0, 1], 2),
      sofia: answer("sofia", [0, 0], 1),
      matias: answer("matias", [0, 0], null),
    };
    expect(computeRiasecAffinity(runs)).toEqual({ R: 100, C: 50 });
  });
});

describe("rankCharacters", () => {
  it("ordena por afinidad, luego por criterio profesional", () => {
    const runs: ChallengeRuns = {
      tomas: answer("tomas", [2, 2], 1), // 30
      valentina: answer("valentina", [0, 2], 1), // 100
      ignacia: answer("ignacia", [0, 0], 2),
      diego: answer("diego", [0, 1], 0),
    };
    expect(rankCharacters(runs).map((c) => c.id)).toEqual([
      "ignacia",
      "valentina",
      "tomas",
      "diego",
    ]);
  });
});

describe("buildChallengeMetrics", () => {
  it("suma puntaje, cuenta errores y envía intereses solo de lo jugado", () => {
    const runs: ChallengeRuns = {
      // 100 + 100
      tomas: answer("tomas", [0, 1], 2),
      // 0 (error) + 10 (error)
      valentina: answer("valentina", [1, 1], 0),
      // incompleto: no cuenta
      diego: { answers: {}, affinity: null },
    };
    expect(buildChallengeMetrics(runs)).toEqual({
      level: 2,
      score: 210,
      errors: 2,
      extra: {
        characters_completed: 2,
        professional_judgment: 53,
        interest_realistic: 100,
        interest_investigative: 0,
      },
    });
  });

  it("sin personajes completados no inventa criterio ni intereses", () => {
    expect(buildChallengeMetrics({})).toEqual({
      level: 0,
      score: 0,
      errors: 0,
      extra: { characters_completed: 0 },
    });
  });
});
