/**
 * Mapa de Intereses: el estudiante recorre seis zonas de un mapa (una por
 * dimensión RIASEC) y marca las actividades que le motivan. El puntaje es
 * determinista: porcentaje de actividades marcadas en cada zona explorada.
 */
import {
  RIASEC_INTEREST_KEYS,
  RIASEC_ORDER,
  type RiasecCode,
} from "./professional-challenges";

export const INTEREST_MAP_SLUG = "mapa-intereses";

export interface InterestActivity {
  id: string;
  label: string;
}

export interface InterestZone {
  riasec: RiasecCode;
  name: string;
  emoji: string;
  tagline: string;
  /** Texto para el resultado cuando esta zona es la de mayor interés. */
  insight: string;
  accent: { tile: string; bar: string; chip: string };
  activities: InterestActivity[];
}

export const INTEREST_ZONES: InterestZone[] = [
  {
    riasec: "R",
    name: "Taller y terreno",
    emoji: "🛠️",
    tagline: "Herramientas, máquinas y trabajo al aire libre",
    insight: "Te motiva hacer cosas concretas con tus manos y ver resultados tangibles.",
    accent: { tile: "bg-amber-50 border-amber-200", bar: "bg-amber-500", chip: "bg-amber-100 text-amber-800" },
    activities: [
      { id: "r-reparar", label: "Reparar una bicicleta o un electrodoméstico" },
      { id: "r-construir", label: "Construir un mueble o una maqueta" },
      { id: "r-terreno", label: "Trabajar al aire libre, en el campo o en una obra" },
      { id: "r-instalar", label: "Instalar paneles solares o una red eléctrica" },
    ],
  },
  {
    riasec: "I",
    name: "Laboratorio",
    emoji: "🔭",
    tagline: "Preguntas, experimentos y descubrimientos",
    insight: "Te motiva entender cómo funcionan las cosas e investigar hasta encontrar respuestas.",
    accent: { tile: "bg-sky-50 border-sky-200", bar: "bg-sky-500", chip: "bg-sky-100 text-sky-800" },
    activities: [
      { id: "i-experimento", label: "Hacer un experimento para probar una idea" },
      { id: "i-misterio", label: "Resolver un problema difícil de matemáticas o lógica" },
      { id: "i-investigar", label: "Investigar por qué ocurre una enfermedad" },
      { id: "i-estrellas", label: "Observar estrellas o estudiar cómo funciona el cuerpo" },
    ],
  },
  {
    riasec: "A",
    name: "Estudio creativo",
    emoji: "🎨",
    tagline: "Arte, diseño, música y nuevas ideas",
    insight: "Te motiva crear y expresarte con libertad, buscando formas originales de hacer las cosas.",
    accent: { tile: "bg-pink-50 border-pink-200", bar: "bg-pink-500", chip: "bg-pink-100 text-pink-800" },
    activities: [
      { id: "a-disenar", label: "Diseñar un logo, un afiche o una prenda" },
      { id: "a-musica", label: "Componer música o tocar en una banda" },
      { id: "a-escribir", label: "Escribir una historia o un guion" },
      { id: "a-video", label: "Grabar y editar un video" },
    ],
  },
  {
    riasec: "S",
    name: "Plaza comunitaria",
    emoji: "🤝",
    tagline: "Personas, ayuda y trabajo en equipo",
    insight: "Te motiva acompañar, enseñar y cuidar a otras personas.",
    accent: { tile: "bg-emerald-50 border-emerald-200", bar: "bg-emerald-500", chip: "bg-emerald-100 text-emerald-800" },
    activities: [
      { id: "s-ensenar", label: "Explicarle una materia a un compañero" },
      { id: "s-cuidar", label: "Cuidar a alguien que está enfermo" },
      { id: "s-voluntariado", label: "Organizar un voluntariado en tu barrio" },
      { id: "s-escuchar", label: "Escuchar y aconsejar a un amigo con un problema" },
    ],
  },
  {
    riasec: "E",
    name: "Distrito emprendedor",
    emoji: "📈",
    tagline: "Proyectos, liderazgo y negocios",
    insight: "Te motiva liderar, convencer y poner en marcha proyectos propios.",
    accent: { tile: "bg-orange-50 border-orange-200", bar: "bg-orange-500", chip: "bg-orange-100 text-orange-800" },
    activities: [
      { id: "e-vender", label: "Vender un producto o una idea" },
      { id: "e-liderar", label: "Liderar un equipo en un proyecto" },
      { id: "e-emprender", label: "Crear tu propio emprendimiento" },
      { id: "e-negociar", label: "Negociar un acuerdo o un precio" },
    ],
  },
  {
    riasec: "C",
    name: "Centro de datos",
    emoji: "🗂️",
    tagline: "Orden, números y planificación",
    insight: "Te motiva organizar la información y que todo funcione con orden y precisión.",
    accent: { tile: "bg-violet-50 border-violet-200", bar: "bg-violet-500", chip: "bg-violet-100 text-violet-800" },
    activities: [
      { id: "c-planilla", label: "Ordenar datos en una planilla" },
      { id: "c-presupuesto", label: "Llevar las cuentas o el presupuesto de un grupo" },
      { id: "c-planificar", label: "Planificar un calendario o un evento paso a paso" },
      { id: "c-revisar", label: "Revisar un documento para que no tenga errores" },
    ],
  },
];

export interface ZoneRun {
  selected: string[];
  /** La zona cuenta como explorada solo cuando el estudiante la confirma. */
  done: boolean;
}

export type ZoneRuns = Partial<Record<RiasecCode, ZoneRun>>;

export type InterestScores = Partial<Record<RiasecCode, number>>;

/** Porcentaje (0-100) de actividades marcadas en cada zona explorada. */
export function computeInterestScores(
  runs: ZoneRuns,
  zones: InterestZone[] = INTEREST_ZONES,
): InterestScores {
  const scores: InterestScores = {};
  for (const zone of zones) {
    const run = runs[zone.riasec];
    if (!run?.done) continue;
    const valid = zone.activities.filter((a) => run.selected.includes(a.id)).length;
    scores[zone.riasec] = Math.round((valid / zone.activities.length) * 100);
  }
  return scores;
}

/** Hasta tres letras con interés > 0, de mayor a menor; empates en orden RIASEC. */
export function hollandCode(scores: InterestScores): RiasecCode[] {
  return RIASEC_ORDER.filter((code) => (scores[code] ?? 0) > 0)
    .sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0))
    .slice(0, 3);
}

/** Diferenciación de Holland: máximo menos mínimo, solo con las seis zonas. */
export function interestDifferentiation(scores: InterestScores): number | undefined {
  const values = RIASEC_ORDER.map((code) => scores[code]);
  if (values.some((v) => v === undefined)) return undefined;
  const defined = values as number[];
  return Math.max(...defined) - Math.min(...defined);
}

export interface InterestMetrics {
  level: number;
  score: number;
  errors: number;
  extra: Record<string, number>;
}

export function buildInterestMetrics(
  runs: ZoneRuns,
  zones: InterestZone[] = INTEREST_ZONES,
): InterestMetrics {
  const scores = computeInterestScores(runs, zones);
  const explored = zones.filter((z) => runs[z.riasec]?.done);
  const selected = explored.reduce(
    (total, zone) =>
      total + zone.activities.filter((a) => runs[zone.riasec]?.selected.includes(a.id)).length,
    0,
  );

  const extra: Record<string, number> = { zones_explored: explored.length };
  for (const code of RIASEC_ORDER) {
    const value = scores[code];
    if (value !== undefined) extra[RIASEC_INTEREST_KEYS[code]] = value;
  }
  const differentiation = interestDifferentiation(scores);
  if (differentiation !== undefined) extra.interest_differentiation = differentiation;

  return { level: explored.length, score: selected, errors: 0, extra };
}
