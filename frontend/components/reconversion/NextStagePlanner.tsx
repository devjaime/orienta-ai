"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, Download, Plus, RotateCcw, Trash2 } from "lucide-react";
import {
  BASIS_LABELS,
  BRUTO_NOTE,
  countPlanActions,
  createStagePlan,
  describeIncomeChange,
  emptyScenario,
  exportStagePlan,
  findScenarioIssue,
  formatCLP,
  formatScenarioDate,
  MAX_SCENARIOS,
  ORIGIN_LABELS,
  parseIncomeInput,
  SCENARIO_LIMITS,
  SCHEDULE_LABELS,
  STALE_NOTE,
  TASK_GUIDANCE,
  TRANSITION_ROUTES,
  type IncomeScenario,
  type ScenarioBasis,
  type ScenarioOrigin,
  type ScenarioSchedule,
  type StageProfile,
  type RouteId,
  type TaskKind,
} from "@/lib/reconversion/next-stage";
import {
  OUTLOOK_LIMITS,
  OUTLOOK_SOURCE,
} from "@/lib/reconversion/role-outlook";

const fieldClass =
  "mt-2 block min-h-12 w-full rounded-xl border border-aura-muted/30 bg-white px-4 py-3 text-base text-aura-ink focus:outline-none focus:ring-2 focus:ring-aura-primary";
const panelClass =
  "rounded-3xl border border-aura-primary/15 bg-white p-6 md:p-8";
const INCOME_FIELDS = [
  {
    name: "currentIncome",
    label: "Ingreso actual",
    placeholder: "Ej.: 1.500.000",
  },
  {
    name: "minimumIncome",
    label: "Mínimo que necesitas mantener",
    placeholder: "Ej.: 1.300.000",
  },
] as const;

function scenarioFieldName(key: number, field: string) {
  return `scenario-${key}-${field}`;
}

function todayIso() {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export default function NextStagePlanner() {
  const [profile, setProfile] = useState<StageProfile | null>(null);
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState("");
  const [completed, setCompleted] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [scenarioKeys, setScenarioKeys] = useState<number[]>([0]);
  const nextKey = useRef(1);
  const resultRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const plan = profile ? createStagePlan(profile) : null;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const amounts: Record<string, number | null> = {};
    for (const field of INCOME_FIELDS) {
      try {
        amounts[field.name] = parseIncomeInput(
          String(data.get(field.name) ?? ""),
          field.label,
        );
      } catch (cause) {
        fail(cause, field.name);
        return;
      }
    }
    const scenarios: IncomeScenario[] = [];
    for (const [index, key] of scenarioKeys.entries()) {
      const field = (name: string) => scenarioFieldName(key, name);
      const label = text(field("label"));
      let amount: number | null;
      try {
        amount = parseIncomeInput(
          String(data.get(field("amount")) ?? ""),
          `Monto de ${label || `Escenario ${index + 1}`}`,
        );
      } catch (cause) {
        fail(cause, field("amount"));
        return;
      }
      scenarios.push({
        ...emptyScenario(),
        label,
        amount,
        origin: text(field("origin")) as ScenarioOrigin,
        basis: text(field("basis")) as ScenarioBasis,
        schedule: text(field("schedule")) as ScenarioSchedule,
        location: text(field("location")),
        source: text(field("source")),
        date: text(field("date")),
      });
    }
    const issue = findScenarioIssue(scenarios);
    if (issue) {
      fail(
        new Error(issue.message),
        issue.index !== null && issue.field
          ? scenarioFieldName(scenarioKeys[issue.index], issue.field)
          : "",
      );
      return;
    }
    const next: StageProfile = {
      role: text("role"),
      targetRole: text("targetRole"),
      audience: text("audience"),
      strength: text("strength"),
      achievement: text("achievement"),
      task: text("task"),
      taskKind: text("taskKind") as TaskKind,
      route: text("route") as RouteId,
      employed: text("employment") === "employed",
      hours: Number(text("hours")),
      constraint: text("constraint"),
      currentIncome: amounts.currentIncome,
      minimumIncome: amounts.minimumIncome,
      scenarios,
    };
    try {
      createStagePlan(next);
      setProfile(next);
      setCompleted([]);
      setError("");
      setErrorField("");
      setNotice("Tu plan está listo. Puedes marcar acciones y descargarlo.");
      requestAnimationFrame(() => {
        resultRef.current?.focus();
        resultRef.current?.scrollIntoView({ block: "start" });
      });
    } catch (cause) {
      fail(cause);
    }
  }

  function fail(cause: unknown, field = "") {
    setError(
      cause instanceof Error
        ? cause.message
        : "Revisa tus respuestas e inténtalo de nuevo.",
    );
    setErrorField(field);
    if (field) {
      focusField(field);
    }
  }

  function focusField(name: string) {
    formRef.current?.querySelector<HTMLElement>(`[name="${name}"]`)?.focus();
  }

  function invalidateAnswers(message: string) {
    if (profile) {
      setProfile(null);
      setCompleted([]);
      setNotice(message);
    }
  }

  function addScenario() {
    if (scenarioKeys.length >= MAX_SCENARIOS) return;
    const key = nextKey.current++;
    setScenarioKeys((keys) => [...keys, key]);
    invalidateAnswers(
      "Actualizaste tus respuestas. Genera el plan nuevamente para ver los cambios.",
    );
    requestAnimationFrame(() => focusField(scenarioFieldName(key, "label")));
  }

  function removeScenario(key: number) {
    if (scenarioKeys.length <= 1) return;
    const position = scenarioKeys.indexOf(key);
    const neighbour = scenarioKeys[position + 1] ?? scenarioKeys[position - 1];
    setScenarioKeys((keys) => keys.filter((item) => item !== key));
    if (errorField.startsWith(`scenario-${key}-`)) {
      setError("");
      setErrorField("");
    }
    invalidateAnswers(
      "Actualizaste tus respuestas. Genera el plan nuevamente para ver los cambios.",
    );
    setNotice(
      `Escenario ${position + 1} quitado. Genera el plan nuevamente para ver los cambios.`,
    );
    requestAnimationFrame(() =>
      focusField(scenarioFieldName(neighbour, "label")),
    );
  }

  function clearAll() {
    setProfile(null);
    setCompleted([]);
    setError("");
    setErrorField("");
    setNotice("Respuestas borradas de esta página.");
    setScenarioKeys([nextKey.current++]);
    formRef.current?.reset();
    formRef.current?.querySelector("input")?.focus();
  }

  function download() {
    if (!profile) return;
    const url = URL.createObjectURL(
      new Blob([exportStagePlan(profile, completed)], {
        type: "text/markdown;charset=utf-8",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "mi-siguiente-etapa-vocari.md";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice(
      "Descarga solicitada. El archivo contiene tus respuestas; guárdalo en un lugar privado.",
    );
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-aura-primary/5 p-5 text-sm leading-6 text-aura-muted">
        <strong className="text-aura-ink">
          Tu experiencia es el punto de partida.
        </strong>{" "}
        Esta herramienta gratuita funciona sin registro. Las respuestas se
        procesan en esta página y no se envían al servidor ni se guardan al
        cerrarla. Descarga tu plan si quieres conservarlo.
      </div>
      <form
        autoComplete="off"
        ref={formRef}
        onSubmit={submit}
        onChange={(event) => {
          const target: EventTarget = event.target;
          if (
            errorField &&
            (target instanceof HTMLInputElement ||
              target instanceof HTMLSelectElement) &&
            target.name === errorField
          ) {
            setErrorField("");
          }
          invalidateAnswers(
            "Actualizaste tus respuestas. Genera el plan nuevamente para ver los cambios.",
          );
        }}
        className="space-y-6"
      >
        <fieldset className={panelClass}>
          <legend className="px-2 text-xl font-bold">
            1. El cambio que quieres explorar
          </legend>
          <p className="mb-6 text-aura-muted">
            Puedes evolucionar en tu oficio o profesión. Aprender programación
            es solo una opción entre muchas.
          </p>
          <div className="grid gap-5 md:grid-cols-2">
            <label className="font-medium">
              Tu rol u oficio actual o más reciente
              <input
                name="role"
                required
                maxLength={100}
                placeholder="Ej.: coordinación de operaciones"
                className={fieldClass}
              />
            </label>
            <label className="font-medium">
              Tu situación laboral
              <select name="employment" className={fieldClass}>
                <option value="employed">Actualmente tengo trabajo</option>
                <option value="searching">
                  Busco trabajo o quiero reingresar
                </option>
              </select>
            </label>
            <label className="font-medium">
              Camino que quieres probar
              <select name="route" className={fieldClass}>
                {Object.entries(TRANSITION_ROUTES).map(([key, route]) => (
                  <option key={key} value={key}>
                    {route.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="font-medium">
              Rol que quieres explorar (opcional)
              <input
                name="targetRole"
                maxLength={100}
                aria-describedby="target-role-help"
                placeholder="Ej.: asistente de compras"
                className={fieldClass}
              />
              <span
                id="target-role-help"
                className="mt-2 block text-sm font-normal text-aura-muted"
              >
                Te avisamos si aparece entre los roles que más caen según el
                Foro Económico Mundial.
              </span>
            </label>
            <label className="font-medium">
              Horas semanales que puedes dedicar
              <input
                name="hours"
                type="number"
                min="1"
                max="40"
                step="1"
                required
                defaultValue="2"
                className={fieldClass}
              />
            </label>
            <label className="font-medium md:col-span-2">
              Una condición que necesitas respetar (opcional)
              <input
                name="constraint"
                maxLength={200}
                placeholder="Ej.: horario de cuidados, trabajo en mi ciudad o flexibilidad"
                className={fieldClass}
              />
            </label>
          </div>
        </fieldset>
        <fieldset className={panelClass}>
          <legend className="px-2 text-xl font-bold">
            2. Tus ingresos, con claridad
          </legend>
          <p id="income-help" className="mb-6 text-aura-muted">
            Opcional. Usa montos netos mensuales en pesos chilenos (CLP); puedes
            escribirlos con o sin puntos de miles (ej.: 1.500.000). Los
            escenarios los ingresas tú: pueden ser una oferta, un dato publicado
            o una hipótesis. Vocari no estima sueldos de mercado.
          </p>
          <div className="grid gap-5 md:grid-cols-2">
            {INCOME_FIELDS.map((field) => {
              const invalid = errorField === field.name;
              return (
                <label className="font-medium" key={field.name}>
                  {field.label}
                  <input
                    aria-describedby={
                      invalid ? "income-help income-error" : "income-help"
                    }
                    aria-invalid={invalid ? "true" : undefined}
                    name={field.name}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder={field.placeholder}
                    className={fieldClass}
                  />
                </label>
              );
            })}
          </div>
          <fieldset className="mt-8 space-y-5">
            <legend className="text-lg font-bold">
              Escenarios a comparar (hasta {MAX_SCENARIOS})
            </legend>
            <p id="scenario-help" className="text-sm text-aura-muted">
              Cada escenario indica de dónde viene el monto. Una oferta o un
              dato publicado requiere fuente y fecha. Solo los montos netos se
              comparan con tu ingreso.
            </p>
            {scenarioKeys.map((key, index) => (
              <ScenarioRow
                key={key}
                id={key}
                index={index}
                canRemove={scenarioKeys.length > 1}
                invalidField={
                  errorField.startsWith(`scenario-${key}-`)
                    ? errorField.slice(`scenario-${key}-`.length)
                    : ""
                }
                onRemove={() => removeScenario(key)}
              />
            ))}
            <button
              type="button"
              className="aura-button-secondary"
              disabled={scenarioKeys.length >= MAX_SCENARIOS}
              onClick={addScenario}
            >
              <Plus size={18} aria-hidden="true" /> Agregar escenario
            </button>
          </fieldset>
        </fieldset>
        <fieldset className={panelClass}>
          <legend className="px-2 text-xl font-bold">
            3. Lo que ya sabes aportar
          </legend>
          <p className="mb-6 text-aura-muted">
            Completa estos campos con ejemplos propios. No necesitas indicar tu
            edad ni incluir información confidencial.
          </p>
          <div className="grid gap-5 md:grid-cols-2">
            <label className="font-medium">
              Una fortaleza que puedes demostrar
              <input
                name="strength"
                required
                maxLength={120}
                placeholder="Ej.: mejora de procesos y coordinación de equipos"
                className={fieldClass}
              />
            </label>
            <label className="font-medium">
              A quién quieres aportar
              <input
                name="audience"
                required
                maxLength={120}
                placeholder="Ej.: pequeñas empresas de logística"
                className={fieldClass}
              />
            </label>
            <label className="font-medium md:col-span-2">
              Un logro real: qué hiciste y qué cambió
              <textarea
                name="achievement"
                required
                maxLength={600}
                rows={3}
                placeholder="Describe el contexto, tu acción y un resultado que puedas respaldar. No hace falta inventar una cifra."
                className={fieldClass}
              />
            </label>
            <label className="font-medium">
              Una tarea de tu trabajo que quieres mejorar
              <input
                name="task"
                required
                maxLength={180}
                placeholder="Ej.: preparar el reporte semanal de entregas"
                className={fieldClass}
              />
            </label>
            <label className="font-medium">
              Qué caracteriza esa tarea
              <select name="taskKind" className={fieldClass}>
                {Object.entries(TASK_GUIDANCE).map(([key, task]) => (
                  <option key={key} value={key}>
                    {task.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </fieldset>
        {error && (
          <p id="income-error" role="alert" className="text-red-700">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <button
            className="aura-button-primary w-full sm:w-auto"
            type="submit"
          >
            Construir mi plan <ArrowRight size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="aura-button-secondary"
            onClick={clearAll}
          >
            <RotateCcw size={18} aria-hidden="true" /> Borrar respuestas
          </button>
        </div>
        <p className="text-sm text-aura-muted">
          Plan orientativo con reglas transparentes. No es un test psicológico
          ni garantiza contratación, permanencia o sueldo.
        </p>
      </form>
      <p role="status" className="text-sm text-aura-primary">
        {notice}
      </p>
      {plan && profile && (
        <section
          ref={resultRef}
          tabIndex={-1}
          aria-labelledby="plan-title"
          className="scroll-mt-24 space-y-6 rounded-3xl bg-aura-surface-low p-4 focus:outline-none focus:ring-2 focus:ring-aura-primary md:p-8"
        >
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="aura-kicker">Tu siguiente etapa</p>
              <h2 id="plan-title" className="mt-3 text-3xl font-bold">
                Un plan que parte de tu experiencia
              </h2>
            </div>
            <button
              type="button"
              onClick={download}
              className="aura-button-primary shrink-0"
            >
              <Download size={18} aria-hidden="true" /> Descargar mi plan
            </button>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {Object.entries(TRANSITION_ROUTES).map(([key, route]) => (
              <article
                key={key}
                className={`${panelClass} ${profile.route === key ? "ring-2 ring-aura-primary" : ""}`}
              >
                <p className="mb-3 text-sm font-semibold text-aura-primary">
                  {profile.route === key
                    ? "Camino elegido por ti"
                    : "Otra opción para contrastar"}
                </p>
                <h3 className="text-lg font-bold">{route.title}</h3>
                <p className="mt-3 text-aura-muted">{route.description}</p>
                <p className="mt-4 text-sm leading-6">{route.validation}</p>
              </article>
            ))}
          </div>
          <article
            className={
              plan.outlook.status === "declining"
                ? "rounded-3xl border border-amber-300 bg-amber-50 p-6 md:p-8"
                : panelClass
            }
          >
            <h3 className="text-xl font-bold">
              {plan.outlook.status === "declining"
                ? "Atención: este rol aparece en caída"
                : "Perspectiva del rol de destino"}
            </h3>
            <p className="mt-3 leading-7">{plan.outlook.message}</p>
            {plan.outlook.status !== "missing" && (
              <p className="mt-3 text-sm text-aura-muted">
                {OUTLOOK_LIMITS} Fuente:{" "}
                <a
                  href={OUTLOOK_SOURCE.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-aura-primary underline"
                >
                  {OUTLOOK_SOURCE.label}
                </a>
                .
              </p>
            )}
          </article>
          <article className={panelClass}>
            <h3 className="text-xl font-bold">
              ¿Estos escenarios cuidan el ingreso que necesitas?
            </h3>
            <p className="mt-2 text-sm text-aura-muted">
              Cálculo con tus montos, en CLP netos mensuales. No incluye
              inflación, beneficios, costos de formación ni variaciones futuras.
              No es una estimación de Vocari ni una recomendación de escenario.
            </p>
            <dl className="my-5 grid gap-5 sm:grid-cols-2">
              {[
                ["Actual", profile.currentIncome],
                ["Mínimo necesario", profile.minimumIncome],
              ].map(([label, value]) => (
                <div key={String(label)}>
                  <dt className="text-sm text-aura-muted">{label}</dt>
                  <dd className="mt-1 text-xl font-bold">
                    {value === null ? "Sin informar" : formatCLP(Number(value))}
                  </dd>
                </div>
              ))}
            </dl>
            {plan.scenarios.length === 0 && (
              <p className="font-semibold">
                No ingresaste escenarios. Puedes agregarlos arriba para
                compararlos.
              </p>
            )}
            <div className="grid gap-4 lg:grid-cols-3">
              {plan.scenarios.map((item, index) => (
                <section
                  key={index}
                  aria-label={`Escenario ${index + 1}: ${item.name}`}
                  className="rounded-2xl border border-aura-primary/15 p-4"
                >
                  <h4 className="text-lg font-bold">
                    Escenario {index + 1}: {item.name}
                  </h4>
                  <p className="mt-1 text-xl font-bold">
                    {item.scenario.amount === null
                      ? "Sin monto"
                      : `${formatCLP(item.scenario.amount)} CLP`}
                  </p>
                  <dl className="mt-3 space-y-1 text-sm">
                    {[
                      ["Procedencia", ORIGIN_LABELS[item.scenario.origin]],
                      ["Base", BASIS_LABELS[item.scenario.basis]],
                      ["Jornada", SCHEDULE_LABELS[item.scenario.schedule]],
                      [
                        "Lugar o modalidad",
                        item.scenario.location || "Sin informar",
                      ],
                      ["Fuente", item.scenario.source || "Sin informar"],
                      ["Fecha", formatScenarioDate(item.scenario.date)],
                    ].map(([label, value]) => (
                      <div key={label} className="flex flex-wrap gap-x-2">
                        <dt className="text-aura-muted">{label}:</dt>
                        <dd className="break-words font-medium">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  {item.stale && (
                    <p className="mt-3 text-sm font-medium text-amber-800">
                      {STALE_NOTE}
                    </p>
                  )}
                  {item.scenario.basis === "bruto" ? (
                    <p className="mt-3 text-sm font-semibold">{BRUTO_NOTE}</p>
                  ) : (
                    <div className="mt-3 text-sm">
                      <p className="font-semibold">
                        {item.gap === null
                          ? "Completa el mínimo y el monto para calcular la brecha."
                          : item.gap > 0
                            ? `Faltan ${formatCLP(item.gap)} al mes para alcanzar tu mínimo.`
                            : "Alcanza tu mínimo declarado; aún debes validar sus condiciones."}
                      </p>
                      {item.change !== null && (
                        <p className="mt-1">
                          Diferencia frente al ingreso actual:{" "}
                          {describeIncomeChange(
                            item.change,
                            item.changePercent,
                          )}
                          .
                        </p>
                      )}
                    </div>
                  )}
                </section>
              ))}
            </div>
          </article>
          <article className={panelClass}>
            <h3 className="text-xl font-bold">
              Tu marca personal: experiencia que se puede demostrar
            </h3>
            <p className="mt-2 text-aura-muted">
              Borrador para adaptar en tu CV, perfil o conversaciones. Tu edad
              no define tu aporte. Usa ejemplos verificables y lenguaje que
              sientas propio.
            </p>
            <p className="mt-5 font-bold text-aura-primary">{plan.headline}</p>
            <blockquote className="mt-4 border-l-4 border-aura-primary/30 pl-4 leading-7">
              {plan.pitch}
            </blockquote>
          </article>
          <article className={panelClass}>
            <h3 className="text-xl font-bold">
              IA y tu trabajo: empieza por una tarea
            </h3>
            <p className="mt-3 font-medium">{profile.task}</p>
            <p className="mt-2 leading-7 text-aura-muted">
              {plan.task.experiment}
            </p>
            <p className="mt-4 text-sm">
              Esta guía depende de la categoría que elegiste; no mide tu riesgo
              de despido. Trabaja con datos ficticios o autorizados y verifica
              los resultados.
            </p>
          </article>
          <div>
            <h3 className="text-2xl font-bold">Tu plan de 30, 60 y 90 días</h3>
            <p className="mt-2 text-aura-muted">
              {profile.hours} h semanales · Hitos flexibles. {plan.cadence}
            </p>
            <p className="mt-2">
              {profile.constraint
                ? `Condición a respetar: ${profile.constraint}`
                : "Ajusta el ritmo a tu bienestar y responsabilidades."}
            </p>
            <p className="mt-2 text-sm" aria-live="polite">
              {completed.length} de {countPlanActions(plan)} acciones marcadas.
              El avance se conserva en tu descarga.
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {plan.milestones.map((milestone, index) => (
              <article className={panelClass} key={milestone.period}>
                <p className="text-sm font-bold text-aura-primary">
                  {milestone.period}
                </p>
                <h4 className="my-3 text-lg font-bold">{milestone.title}</h4>
                <ul className="space-y-4">
                  {milestone.actions.map((action, actionIndex) => {
                    const id = `${index}-${actionIndex}`;
                    return (
                      <li key={id}>
                        <label className="flex cursor-pointer gap-3 text-sm leading-6">
                          <input
                            className="mt-1 h-5 w-5 shrink-0 accent-aura-primary"
                            type="checkbox"
                            checked={completed.includes(id)}
                            onChange={(event) =>
                              setCompleted((items) =>
                                event.target.checked
                                  ? [...items, id]
                                  : items.filter((item) => item !== id),
                              )
                            }
                          />
                          <span>{action}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </article>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={download}
              className="aura-button-primary"
            >
              <Download size={18} aria-hidden="true" /> Descargar plan con mi
              avance
            </button>
            <button
              type="button"
              className="aura-button-secondary"
              onClick={clearAll}
            >
              <RotateCcw size={18} aria-hidden="true" /> Borrar y comenzar de
              nuevo
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function ScenarioRow({
  id,
  index,
  canRemove,
  invalidField,
  onRemove,
}: {
  id: number;
  index: number;
  canRemove: boolean;
  invalidField: string;
  onRemove: () => void;
}) {
  const number = index + 1;
  const field = (name: string) => scenarioFieldName(id, name);
  const props = (name: string) => ({
    name: field(name),
    "aria-invalid": invalidField === name ? ("true" as const) : undefined,
    "aria-describedby":
      invalidField === name ? "scenario-help income-error" : "scenario-help",
    className: fieldClass,
  });
  return (
    <fieldset className="rounded-2xl border border-aura-primary/15 p-4 md:p-5">
      <legend className="px-2 font-bold">Escenario {number}</legend>
      <div className="grid gap-5 md:grid-cols-2">
        <label className="font-medium">
          Nombre del escenario
          <input
            {...props("label")}
            maxLength={SCENARIO_LIMITS.label}
            autoComplete="off"
            placeholder="Ej.: oferta de coordinación"
          />
        </label>
        <label className="font-medium">
          Monto mensual en CLP
          <input
            {...props("amount")}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Ej.: 1.200.000"
          />
        </label>
        <label className="font-medium">
          Procedencia del monto
          <select {...props("origin")} defaultValue="hipotesis">
            {Object.entries(ORIGIN_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="font-medium">
          Base del monto
          <select {...props("basis")} defaultValue="neto">
            {Object.entries(BASIS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="font-medium">
          Jornada
          <select {...props("schedule")} defaultValue="completa">
            {Object.entries(SCHEDULE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="font-medium">
          Lugar o modalidad (opcional)
          <input
            {...props("location")}
            maxLength={SCENARIO_LIMITS.location}
            autoComplete="off"
            placeholder="Ej.: Valparaíso, remoto o híbrido"
          />
        </label>
        <label className="font-medium">
          Fuente (obligatoria si es oferta o dato publicado)
          <input
            {...props("source")}
            maxLength={SCENARIO_LIMITS.source}
            autoComplete="off"
            placeholder="Ej.: carta de oferta o aviso de empleo"
          />
        </label>
        <label className="font-medium">
          Fecha del dato
          <input
            {...props("date")}
            type="date"
            max={todayIso()}
            suppressHydrationWarning
          />
        </label>
      </div>
      <button
        type="button"
        className="aura-button-secondary mt-5"
        disabled={!canRemove}
        aria-label={`Quitar este escenario (Escenario ${number})`}
        onClick={onRemove}
      >
        <Trash2 size={18} aria-hidden="true" /> Quitar este escenario
      </button>
    </fieldset>
  );
}
