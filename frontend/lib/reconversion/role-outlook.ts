/**
 * Roles que el Future of Jobs Report 2027 proyecta en caída neta a 2032.
 * Solo incluye los 15 de mayor caída porcentual (figura 2.1) y cuatro que el
 * texto nombra entre los de mayores pérdidas de puestos. `netChange` se informa
 * solo cuando el texto del informe publica la cifra; no se estima del gráfico.
 */
export const OUTLOOK_SOURCE = {
  label: "Foro Económico Mundial, Future of Jobs Report 2027",
  url: "https://www.weforum.org/publications/the-future-of-jobs-report-2027/2-jobs-outlook",
} as const;

export const OUTLOOK_LIMITS =
  "Son expectativas globales de empleadores para 2027–2032, no son datos de Chile ni una predicción sobre ti. Contrástalas con ofertas de tu zona.";

export interface DecliningRole {
  id: string;
  label: string;
  /** Variación neta en %, si el texto del informe la publica. */
  netChange?: number;
  pattern: RegExp;
}

// Los patrones se aplican desde el inicio del texto normalizado (sin tildes ni
// formas inclusivas). Los roles más específicos van primero.
export const DECLINING_ROLES: DecliningRole[] = [
  {
    id: "caja-bancaria",
    label: "Cajeros bancarios",
    pattern: /^cajer[oa]s? (bancari[oa]s?|de(l)? banco)\b/,
  },
  {
    id: "caja",
    label: "Cajeros de comercio",
    netChange: -16,
    pattern: /^cajer[oa]s?\b(?! automatic)/,
  },
  {
    id: "secretaria-legal",
    label: "Secretariado jurídico",
    pattern: /^secretari[oa]s? (juridic|legal)/,
  },
  {
    id: "asistente-ejecutivo",
    label: "Asistentes ejecutivos",
    pattern:
      /^(secretari[oa]s? (ejecutiv|de gerencia)|asistentes? (ejecutiv|de gerencia))/,
  },
  {
    id: "administrativo",
    label: "Asistentes administrativos",
    pattern:
      /^(secretari[oa]s?( administrativ[oa]s?)?$|(asistentes?|auxiliar(es)?) administrativ|administrativ[oa]s?$)/,
  },
  {
    id: "contable",
    label: "Auxiliares de contabilidad y remuneraciones",
    pattern:
      /^(asistentes?|auxiliar(es)?) (contables?|de (contabilidad|remuneraciones))\b/,
  },
  {
    id: "contador",
    label: "Contadores y auditores",
    pattern: /^(contador(a|es|as)?|auditor(a|es|as)?)\b/,
  },
  {
    id: "postal",
    label: "Trabajadores postales",
    netChange: -30,
    pattern: /^carter[oa]s?\b/,
  },
  {
    id: "digitacion",
    label: "Digitadores de datos",
    netChange: -26,
    pattern: /^digitador(a|es|as)?\b/,
  },
  {
    id: "bodega",
    label: "Personal de bodega y control de inventario",
    netChange: -25,
    pattern:
      /^(bodeguer[oa]s?|(asistentes?|auxiliar(es)?|operari[oa]s?|encargad[oa]s?) de (bodega|inventarios?))\b/,
  },
  {
    id: "desarrollo-web",
    label: "Desarrolladores web",
    netChange: -22,
    pattern: /^(desarrollador|programador)(a|es|as)? web\b(?!.*full ?stack)/,
  },
  {
    id: "testing",
    label: "Testers de software",
    netChange: -16,
    pattern: /^(testers?|qa testers?|analistas? (de )?qa)\b/,
  },
  {
    id: "atencion-cliente",
    label: "Atención al cliente",
    pattern:
      /^((ejecutiv[oa]s?|agentes?|asistentes?|operador(a|es|as)?|representantes?) de )?(atencion|servicio) (al|a) clientes?\b/,
  },
  {
    id: "telemarketing",
    label: "Telemarketing",
    netChange: -14,
    pattern:
      /^((ejecutiv[oa]s?|agentes?|operador(a|es|as)?) de )?(telemarketing|televentas)\b/,
  },
  {
    id: "venta-calle",
    label: "Venta puerta a puerta y ambulante",
    pattern: /^vendedor(a|es|as)? (ambulante|puerta a puerta|callejer)/,
  },
  {
    id: "venta-tienda",
    label: "Vendedores de tienda",
    pattern:
      /^vendedor(a|es|as)? (de|en) (tiendas?|multitiendas?|retail|local(es)?)\b/,
  },
  { id: "artesania", label: "Artesanos", pattern: /^artesan[oa]s?\b/ },
  {
    id: "diseno-grafico",
    label: "Diseñadores gráficos",
    pattern: /^disenador(a|es|as)? grafic[oa]s?\b/,
  },
  {
    id: "reclutamiento",
    label: "Reclutadores",
    pattern: /^reclutador(a|es|as)?\b/,
  },
];

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\(([ao]s?)\)|\/([ao]s?)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function findDecliningRoles(text: string): DecliningRole[] {
  const found = new Set<DecliningRole>();
  for (const part of normalize(text).split(/[,;/]| [oy] /)) {
    const role = part
      .trim()
      .replace(/^(trabajar (como|de|en)|ser|rol de|puesto de) /, "");
    const match = DECLINING_ROLES.find(({ pattern }) => pattern.test(role));
    if (match) found.add(match);
  }
  return [...found];
}

export interface RoleOutlook {
  /** missing: no hay un rol que revisar. unknown: no está en la lista. */
  status: "declining" | "unknown" | "missing";
  message: string;
}

export const OUTLOOK_ACTION =
  "El rol que exploras aparece en caída: busca al menos un rol de otra área que use tus fortalezas y compara requisitos, ingresos y ofertas reales antes de decidir.";

export function describeRoleOutlook(role: string): RoleOutlook {
  const name = role.trim();
  if (name === "") {
    return {
      status: "missing",
      message:
        "Escribe el rol que quieres explorar para revisar si aparece entre los que más caen.",
    };
  }
  const matches = findDecliningRoles(name);
  if (matches.length === 0) {
    return {
      status: "unknown",
      message: `No encontramos «${name}» en nuestra lista de roles en caída. Eso no significa que esté creciendo: la lista es parcial y depende de cómo escribas el rol.`,
    };
  }
  const detail = matches
    .map(({ label, netChange }) =>
      netChange === undefined
        ? label
        : `${label} (${Math.abs(netChange)} % menos de puestos)`,
    )
    .join("; ");
  return {
    status: "declining",
    message: `«${name}» coincide con roles que los empleadores esperan reducir a 2032: ${detail}. Puede seguir siendo una opción para ti, pero conviene compararla con otra.`,
  };
}
