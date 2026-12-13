/**
 * Desafíos Profesionales: datos y puntaje determinista.
 *
 * Seis personajes, uno por dimensión RIASEC, presentan desafíos reales de su
 * trabajo. Cada opción tiene una calidad fija (0-100) que mide criterio
 * profesional, y al terminar con un personaje el estudiante declara cuánto le
 * atrae ese trabajo. Ambos valores se calculan sin IA y se envían al backend
 * como métricas del juego.
 */

/** Debe coincidir con PROFESSIONAL_CHALLENGES_SLUG del backend. */
export const PROFESSIONAL_CHALLENGES_SLUG = "desafios-profesionales";

export type RiasecCode = "R" | "I" | "A" | "S" | "E" | "C";

export const RIASEC_ORDER: RiasecCode[] = ["R", "I", "A", "S", "E", "C"];

export const RIASEC_LABELS: Record<RiasecCode, string> = {
  R: "Realista",
  I: "Investigador",
  A: "Artístico",
  S: "Social",
  E: "Emprendedor",
  C: "Convencional",
};

/** Clave de interés enviada al backend en `metrics.extra`. */
export const RIASEC_INTEREST_KEYS: Record<RiasecCode, string> = {
  R: "interest_realistic",
  I: "interest_investigative",
  A: "interest_artistic",
  S: "interest_social",
  E: "interest_enterprising",
  C: "interest_conventional",
};

export interface ChallengeOption {
  id: string;
  label: string;
  /** Qué tan profesional es la decisión, de 0 a 100. */
  quality: number;
  /** Lo que el personaje responde al elegir esta opción. */
  feedback: string;
}

export interface Challenge {
  id: string;
  title: string;
  situation: string;
  options: ChallengeOption[];
}

export interface ProfessionalCharacter {
  id: string;
  name: string;
  role: string;
  riasec: RiasecCode;
  emoji: string;
  /** Clases de Tailwind para el avatar y los acentos del personaje. */
  accent: { avatar: string; ring: string; bar: string };
  intro: string;
  challenges: Challenge[];
}

/** 0 = "No es lo mío", 1 = "Tal vez", 2 = "Me encantaría". */
export type Affinity = 0 | 1 | 2;

export const AFFINITY_OPTIONS: { value: Affinity; label: string }[] = [
  { value: 2, label: "Me encantaría" },
  { value: 1, label: "Tal vez" },
  { value: 0, label: "No es lo mío" },
];

export interface CharacterRun {
  /** challengeId -> optionId elegido. */
  answers: Record<string, string>;
  affinity: Affinity | null;
}

export type ChallengeRuns = Record<string, CharacterRun>;

/** Umbral bajo el cual una decisión cuenta como error. */
export const LOW_QUALITY_THRESHOLD = 50;

export const PROFESSIONAL_CHARACTERS: ProfessionalCharacter[] = [
  {
    id: "tomas",
    name: "Tomás",
    role: "Técnico en energías renovables",
    riasec: "R",
    emoji: "🔧",
    accent: { avatar: "bg-amber-100", ring: "ring-amber-400", bar: "bg-amber-500" },
    intro: "Instalo y mantengo paneles solares en techos de casas y colegios.",
    challenges: [
      {
        id: "tomas-panel",
        title: "Paneles sin energía",
        situation:
          "Después de una tormenta, un cliente llama porque sus paneles solares dejaron de generar energía.",
        options: [
          {
            id: "a",
            label: "Ir a terreno con equipo de seguridad y medir panel por panel",
            quality: 100,
            feedback:
              "¡Así se hace! Diagnosticar en terreno, con la seguridad primero, es la base del trabajo técnico.",
          },
          {
            id: "b",
            label: "Pedirle al cliente que suba al techo a revisar los cables",
            quality: 10,
            feedback:
              "Nunca. Subir a un techo sin capacitación ni arnés pone en riesgo la vida del cliente.",
          },
          {
            id: "c",
            label: "Cambiar todo el sistema por uno nuevo",
            quality: 40,
            feedback:
              "Podría funcionar, pero es caro e innecesario si todavía no sabes qué falló.",
          },
        ],
      },
      {
        id: "tomas-lluvia",
        title: "Instalación contra el reloj",
        situation:
          "Debes terminar una instalación hoy, pero empieza a llover fuerte.",
        options: [
          {
            id: "a",
            label: "Seguir trabajando para cumplir el plazo",
            quality: 15,
            feedback:
              "Trabajar con electricidad bajo la lluvia arriesga tu vida. Un plazo siempre se puede mover.",
          },
          {
            id: "b",
            label: "Suspender, asegurar el material y avisar al cliente una nueva fecha",
            quality: 100,
            feedback:
              "Exacto. Seguridad, cuidado del material y buena comunicación con el cliente.",
          },
          {
            id: "c",
            label: "Dejar todo como está e irte sin avisar",
            quality: 20,
            feedback:
              "El material puede dañarse y el cliente queda sin saber qué pasa. Avisar es parte del trabajo.",
          },
        ],
      },
    ],
  },
  {
    id: "valentina",
    name: "Valentina",
    role: "Bioquímica en un laboratorio",
    riasec: "I",
    emoji: "🔬",
    accent: { avatar: "bg-sky-100", ring: "ring-sky-400", bar: "bg-sky-500" },
    intro: "Investigo cómo detectar enfermedades con exámenes de sangre más rápidos.",
    challenges: [
      {
        id: "valentina-resultado",
        title: "Un resultado inesperado",
        situation:
          "Tu experimento entrega un resultado muy distinto al que esperabas.",
        options: [
          {
            id: "a",
            label: "Repetir el experimento y revisar si hubo un error",
            quality: 100,
            feedback:
              "La ciencia avanza verificando. Repetir y revisar es justo el paso correcto.",
          },
          {
            id: "b",
            label: "Borrar el resultado porque no calza con tu hipótesis",
            quality: 0,
            feedback:
              "Descartar datos incómodos es un error grave: a veces ahí está el descubrimiento.",
          },
          {
            id: "c",
            label: "Anunciarlo de inmediato como un gran hallazgo",
            quality: 30,
            feedback:
              "Muy apresurado. Sin verificarlo podrías difundir un error.",
          },
        ],
      },
      {
        id: "valentina-pregunta",
        title: "Una pregunta de investigación",
        situation:
          "Te piden averiguar por qué un medicamento funciona mejor en algunas personas que en otras.",
        options: [
          {
            id: "a",
            label: "Comparar datos de pacientes y plantear hipótesis",
            quality: 90,
            feedback:
              "Buen inicio: los datos dan pistas para formular hipótesis comprobables.",
          },
          {
            id: "b",
            label: "Preguntarles a tus amigos qué opinan",
            quality: 10,
            feedback:
              "Las opiniones no reemplazan la evidencia. Necesitas datos y método.",
          },
          {
            id: "c",
            label: "Leer estudios previos y diseñar un experimento",
            quality: 100,
            feedback:
              "¡Excelente! Partir de lo que ya se sabe y diseñar un experimento es el método científico.",
          },
        ],
      },
    ],
  },
  {
    id: "matias",
    name: "Matías",
    role: "Diseñador gráfico",
    riasec: "A",
    emoji: "🎨",
    accent: { avatar: "bg-pink-100", ring: "ring-pink-400", bar: "bg-pink-500" },
    intro: "Creo la identidad visual de marcas, afiches y aplicaciones.",
    challenges: [
      {
        id: "matias-logo",
        title: "Un cliente sin ideas claras",
        situation:
          "Una cafetería nueva te pide un logo, pero solo dice que quiere \"algo bonito\".",
        options: [
          {
            id: "a",
            label: "Preguntarle por su público y su estilo, y mostrarle bocetos",
            quality: 100,
            feedback:
              "Así es. Entender al cliente y probar ideas en bocetos es el corazón del diseño.",
          },
          {
            id: "b",
            label: "Copiar el logo de una cadena famosa",
            quality: 0,
            feedback:
              "Copiar diseños ajenos infringe derechos de autor y no le da identidad propia a la marca.",
          },
          {
            id: "c",
            label: "Hacer el diseño que a ti te gusta sin consultarle",
            quality: 40,
            feedback:
              "Tu estilo importa, pero el diseño debe resolver lo que necesita el cliente.",
          },
        ],
      },
      {
        id: "matias-critica",
        title: "Una crítica dura",
        situation:
          "El cliente revisa tu propuesta y dice que \"no le transmite nada\".",
        options: [
          {
            id: "a",
            label: "Pedirle ejemplos de lo que sí le gusta y proponer variaciones",
            quality: 100,
            feedback:
              "Muy bien. Recibir críticas y convertirlas en mejores versiones es parte del oficio.",
          },
          {
            id: "b",
            label: "Defender tu diseño y no cambiar nada",
            quality: 25,
            feedback:
              "Argumentar está bien, pero cerrarse a cambios suele terminar en un cliente perdido.",
          },
          {
            id: "c",
            label: "Abandonar el proyecto",
            quality: 10,
            feedback:
              "Las críticas son normales en diseño. Rendirse a la primera no te deja crecer.",
          },
        ],
      },
    ],
  },
  {
    id: "ignacia",
    name: "Ignacia",
    role: "Enfermera en un CESFAM",
    riasec: "S",
    emoji: "🩺",
    accent: { avatar: "bg-emerald-100", ring: "ring-emerald-400", bar: "bg-emerald-500" },
    intro: "Atiendo pacientes y enseño a las familias a cuidar su salud.",
    challenges: [
      {
        id: "ignacia-vacuna",
        title: "Un paciente asustado",
        situation:
          "Un niño llora y no quiere que lo vacunen.",
        options: [
          {
            id: "a",
            label: "Explicarle con calma qué va a pasar y pedirle a su familia que lo acompañe",
            quality: 100,
            feedback:
              "Exacto. La empatía y la confianza hacen que la atención sea segura y humana.",
          },
          {
            id: "b",
            label: "Vacunarlo rápido sin decirle nada",
            quality: 20,
            feedback:
              "Puede funcionar una vez, pero el niño le tomará miedo a la atención de salud.",
          },
          {
            id: "c",
            label: "Mandarlo a la casa sin vacunar",
            quality: 30,
            feedback:
              "La vacuna lo protege. Vale la pena buscar la forma de que se sienta seguro.",
          },
        ],
      },
      {
        id: "ignacia-urgencia",
        title: "Sala de espera llena",
        situation:
          "Hay muchos pacientes esperando y llega una persona con dificultad para respirar.",
        options: [
          {
            id: "a",
            label: "Atenderla primero porque es una urgencia",
            quality: 100,
            feedback:
              "Correcto. Priorizar según la gravedad (triage) salva vidas.",
          },
          {
            id: "b",
            label: "Respetar el orden de llegada",
            quality: 20,
            feedback:
              "El orden importa, pero una urgencia respiratoria no puede esperar.",
          },
          {
            id: "c",
            label: "Pedirle que vuelva mañana",
            quality: 0,
            feedback:
              "Nunca. Una dificultad para respirar puede ser grave y requiere atención inmediata.",
          },
        ],
      },
    ],
  },
  {
    id: "diego",
    name: "Diego",
    role: "Emprendedor de una app de despacho",
    riasec: "E",
    emoji: "🚀",
    accent: { avatar: "bg-orange-100", ring: "ring-orange-400", bar: "bg-orange-500" },
    intro: "Fundé una app que conecta almacenes de barrio con sus vecinos.",
    challenges: [
      {
        id: "diego-ventas",
        title: "Las ventas bajan",
        situation:
          "Este mes las ventas de tu app cayeron un 30%.",
        options: [
          {
            id: "a",
            label: "Hablar con clientes y revisar los datos para entender qué pasó",
            quality: 100,
            feedback:
              "¡Eso! Antes de actuar hay que entender el problema con datos y con clientes reales.",
          },
          {
            id: "b",
            label: "Bajar todos los precios a la mitad",
            quality: 30,
            feedback:
              "Podría atraer ventas, pero sin saber la causa puedes perder dinero sin resolver nada.",
          },
          {
            id: "c",
            label: "Esperar a que se arregle solo",
            quality: 10,
            feedback:
              "Emprender es actuar. Esperar sin hacer nada rara vez arregla un problema.",
          },
        ],
      },
      {
        id: "diego-inversion",
        title: "Una oferta de inversión",
        situation:
          "Un inversionista quiere poner dinero en tu empresa, pero pide quedarse con el 70%.",
        options: [
          {
            id: "a",
            label: "Aceptar de inmediato: el dinero es lo más importante",
            quality: 25,
            feedback:
              "Con el 70% dejarías de controlar tu empresa. Las decisiones grandes se analizan.",
          },
          {
            id: "b",
            label: "Negociar y comparar con otras opciones antes de decidir",
            quality: 100,
            feedback:
              "Muy bien. Negociar y comparar alternativas es clave para liderar un negocio.",
          },
          {
            id: "c",
            label: "Rechazarla sin escuchar la propuesta",
            quality: 40,
            feedback:
              "Proteger tu empresa está bien, pero escuchar no te compromete a nada.",
          },
        ],
      },
    ],
  },
  {
    id: "sofia",
    name: "Sofía",
    role: "Analista contable",
    riasec: "C",
    emoji: "📊",
    accent: { avatar: "bg-violet-100", ring: "ring-violet-400", bar: "bg-violet-500" },
    intro: "Ordeno las finanzas de empresas para que tomen buenas decisiones.",
    challenges: [
      {
        id: "sofia-cuadre",
        title: "Números que no cuadran",
        situation:
          "Al cerrar el mes aparece una diferencia de $200.000 en las cuentas.",
        options: [
          {
            id: "a",
            label: "Revisar movimiento por movimiento hasta encontrar el origen",
            quality: 100,
            feedback:
              "Perfecto. El orden y la revisión detallada son la base de una contabilidad confiable.",
          },
          {
            id: "b",
            label: "Ajustar el número para que cuadre",
            quality: 0,
            feedback:
              "Alterar cifras es una falta grave de ética profesional y puede ser ilegal.",
          },
          {
            id: "c",
            label: "Dejarlo para el próximo mes",
            quality: 20,
            feedback:
              "Las diferencias que se arrastran se vuelven más difíciles de encontrar.",
          },
        ],
      },
      {
        id: "sofia-plazo",
        title: "Un informe urgente",
        situation:
          "La gerencia necesita un informe para mañana y tienes otras tres tareas pendientes.",
        options: [
          {
            id: "a",
            label: "Priorizar el informe, ordenar las demás tareas y avisar los plazos",
            quality: 100,
            feedback:
              "Excelente. Planificar y comunicar prioridades es clave en este trabajo.",
          },
          {
            id: "b",
            label: "Hacer todo a la vez y entregar lo que alcances",
            quality: 35,
            feedback:
              "Querer abarcar todo suele terminar en trabajos incompletos y con errores.",
          },
          {
            id: "c",
            label: "Pedir más plazo sin revisar qué alcanzas a hacer",
            quality: 40,
            feedback:
              "Pedir plazo puede ser válido, pero primero hay que organizar lo que sí se puede lograr.",
          },
        ],
      },
    ],
  },
];

function findOption(challenge: Challenge, optionId: string | undefined) {
  return challenge.options.find((option) => option.id === optionId);
}

/** Un personaje está completo cuando respondió todos sus desafíos y su afinidad. */
export function isCharacterComplete(
  character: ProfessionalCharacter,
  run: CharacterRun | undefined,
): boolean {
  if (!run || run.affinity === null) return false;
  return character.challenges.every((challenge) =>
    Boolean(findOption(challenge, run.answers[challenge.id])),
  );
}

/** Promedio de calidad (0-100) de las decisiones tomadas con un personaje. */
export function scoreCharacter(
  character: ProfessionalCharacter,
  run: CharacterRun | undefined,
): number {
  if (!run) return 0;
  const qualities = character.challenges
    .map((challenge) => findOption(challenge, run.answers[challenge.id])?.quality)
    .filter((quality): quality is number => quality !== undefined);
  if (qualities.length === 0) return 0;
  const total = qualities.reduce((sum, quality) => sum + quality, 0);
  return Math.round(total / qualities.length);
}

/**
 * Afinidad (0-100) por dimensión RIASEC, solo para personajes completados.
 * Las dimensiones no jugadas no aparecen: no se inventa un interés.
 */
export function computeRiasecAffinity(
  runs: ChallengeRuns,
  characters: ProfessionalCharacter[] = PROFESSIONAL_CHARACTERS,
): Partial<Record<RiasecCode, number>> {
  const affinity: Partial<Record<RiasecCode, number>> = {};
  for (const character of characters) {
    const run = runs[character.id];
    if (!isCharacterComplete(character, run) || run.affinity === null) continue;
    affinity[character.riasec] = Math.round((run.affinity / 2) * 100);
  }
  return affinity;
}

/** Personajes completados ordenados por afinidad y luego por criterio profesional. */
export function rankCharacters(
  runs: ChallengeRuns,
  characters: ProfessionalCharacter[] = PROFESSIONAL_CHARACTERS,
): ProfessionalCharacter[] {
  return characters
    .filter((character) => isCharacterComplete(character, runs[character.id]))
    .map((character, index) => ({ character, index }))
    .sort((a, b) => {
      const affinityDiff =
        (runs[b.character.id].affinity ?? 0) - (runs[a.character.id].affinity ?? 0);
      if (affinityDiff !== 0) return affinityDiff;
      const scoreDiff =
        scoreCharacter(b.character, runs[b.character.id]) -
        scoreCharacter(a.character, runs[a.character.id]);
      if (scoreDiff !== 0) return scoreDiff;
      return a.index - b.index;
    })
    .map(({ character }) => character);
}

export interface ChallengeMetrics {
  level: number;
  score: number;
  errors: number;
  extra: Record<string, number>;
}

/** Métricas que se envían al backend al terminar (o interrumpir) el juego. */
export function buildChallengeMetrics(
  runs: ChallengeRuns,
  characters: ProfessionalCharacter[] = PROFESSIONAL_CHARACTERS,
): ChallengeMetrics {
  const completed = characters.filter((character) =>
    isCharacterComplete(character, runs[character.id]),
  );

  let score = 0;
  let errors = 0;
  let answered = 0;
  for (const character of completed) {
    for (const challenge of character.challenges) {
      const option = findOption(challenge, runs[character.id].answers[challenge.id]);
      if (!option) continue;
      answered += 1;
      score += option.quality;
      if (option.quality < LOW_QUALITY_THRESHOLD) errors += 1;
    }
  }

  const extra: Record<string, number> = {
    characters_completed: completed.length,
  };
  if (answered > 0) {
    extra.professional_judgment = Math.round(score / answered);
  }
  const affinity = computeRiasecAffinity(runs, characters);
  for (const code of RIASEC_ORDER) {
    const value = affinity[code];
    if (value !== undefined) extra[RIASEC_INTEREST_KEYS[code]] = value;
  }

  return { level: completed.length, score, errors, extra };
}
