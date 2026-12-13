"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, CheckCircle2, Map as MapIcon, Sparkles } from "lucide-react";
import { useGame } from "@/components/games/GamePlayer";
import { Button } from "@/components/ui";
import { RIASEC_LABELS, type RiasecCode } from "@/lib/games/professional-challenges";
import {
  INTEREST_ZONES,
  buildInterestMetrics,
  computeInterestScores,
  hollandCode,
  interestDifferentiation,
  type InterestZone,
  type ZoneRuns,
} from "@/lib/games/interest-map";

const zoneByCode = (code: RiasecCode) => INTEREST_ZONES.find((z) => z.riasec === code);

function MapView({
  runs,
  onOpen,
  onFinish,
}: {
  runs: ZoneRuns;
  onOpen: (code: RiasecCode) => void;
  onFinish: () => void;
}) {
  const explored = INTEREST_ZONES.filter((z) => runs[z.riasec]?.done).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-semibold text-aura-ink">Recorre el mapa</h2>
          <p className="text-sm text-aura-muted">
            Entra a cada zona y marca las actividades que te motivan. No hay respuestas correctas.
          </p>
        </div>
        <span className="text-sm font-medium text-aura-muted">
          {explored}/{INTEREST_ZONES.length} zonas exploradas
        </span>
      </div>

      <div className="grid gap-4 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-4 sm:grid-cols-2 lg:grid-cols-3">
        {INTEREST_ZONES.map((zone) => {
          const run = runs[zone.riasec];
          return (
            <button
              key={zone.riasec}
              type="button"
              onClick={() => onOpen(zone.riasec)}
              className={`relative rounded-2xl border-2 p-5 text-left transition hover:-translate-y-0.5 hover:shadow-md ${zone.accent.tile}`}
            >
              {run?.done && (
                <CheckCircle2 className="absolute right-4 top-4 h-5 w-5 text-success" aria-label="Explorada" />
              )}
              <span className="text-4xl" aria-hidden>
                {zone.emoji}
              </span>
              <p className="mt-3 font-semibold text-aura-ink">{zone.name}</p>
              <p className="mt-1 text-sm text-aura-muted">{zone.tagline}</p>
              <p className="mt-3 text-sm font-medium text-aura-primary">
                {run?.done
                  ? `${run.selected.length} actividad${run.selected.length === 1 ? "" : "es"} marcada${run.selected.length === 1 ? "" : "s"}`
                  : "Explorar →"}
              </p>
            </button>
          );
        })}
      </div>

      <div className="flex justify-center">
        <Button
          onClick={onFinish}
          disabled={explored === 0}
          variant={explored === INTEREST_ZONES.length ? "primary" : "secondary"}
        >
          Ver mi mapa de intereses
        </Button>
      </div>
    </div>
  );
}

function ZoneView({
  zone,
  selected,
  onToggle,
  onDone,
  onBack,
}: {
  zone: InterestZone;
  selected: string[];
  onToggle: (activityId: string) => void;
  onDone: () => void;
  onBack: () => void;
}) {
  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1 text-sm text-aura-muted hover:text-aura-ink"
      >
        <ArrowLeft className="h-4 w-4" /> Volver al mapa
      </button>

      <div className={`flex items-center gap-4 rounded-2xl border-2 p-5 ${zone.accent.tile}`}>
        <span className="text-5xl" aria-hidden>
          {zone.emoji}
        </span>
        <div>
          <h2 className="text-xl font-bold text-aura-ink">{zone.name}</h2>
          <p className="text-sm text-aura-muted">{zone.tagline}</p>
        </div>
      </div>

      <div>
        <p className="font-medium text-aura-ink">¿Cuáles de estas actividades te motivan?</p>
        <p className="text-sm text-aura-muted">Marca todas las que quieras, o ninguna.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {zone.activities.map((activity) => {
          const active = selected.includes(activity.id);
          return (
            <button
              key={activity.id}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(activity.id)}
              className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition ${
                active
                  ? "border-aura-primary bg-aura-primary/5"
                  : "border-gray-200 bg-white hover:border-aura-primary/50"
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${
                  active ? "border-aura-primary bg-aura-primary text-white" : "border-gray-300"
                }`}
                aria-hidden
              >
                {active && <Check className="h-4 w-4" />}
              </span>
              <span className="text-aura-ink">{activity.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex justify-end">
        <Button onClick={onDone}>Listo, volver al mapa</Button>
      </div>
    </div>
  );
}

function Results({ runs }: { runs: ZoneRuns }) {
  const scores = computeInterestScores(runs);
  const code = hollandCode(scores);
  const differentiation = interestDifferentiation(scores);
  const ranked = INTEREST_ZONES.filter((z) => scores[z.riasec] !== undefined).sort(
    (a, b) => (scores[b.riasec] ?? 0) - (scores[a.riasec] ?? 0),
  );
  const top = code[0] ? zoneByCode(code[0]) : undefined;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-center">
        <MapIcon className="mx-auto mb-3 h-12 w-12 text-aura-primary" />
        <h2 className="text-2xl font-bold text-aura-ink">Tu mapa de intereses</h2>
        {code.length > 0 ? (
          <>
            <p className="mt-1 text-aura-muted">Tus zonas favoritas forman tu código de intereses:</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {code.map((letter) => {
                const zone = zoneByCode(letter);
                return (
                  <span
                    key={letter}
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${zone?.accent.chip ?? ""}`}
                  >
                    {letter} · {RIASEC_LABELS[letter]}
                  </span>
                );
              })}
            </div>
          </>
        ) : (
          <p className="mt-1 text-aura-muted">
            No marcaste actividades todavía. Vuelve a recorrer el mapa cuando quieras.
          </p>
        )}
      </div>

      {top && (
        <div className={`flex items-start gap-4 rounded-2xl border-2 p-5 ${top.accent.tile}`}>
          <span className="text-4xl" aria-hidden>
            {top.emoji}
          </span>
          <div>
            <p className="flex items-center gap-1 font-semibold text-aura-ink">
              <Sparkles className="h-4 w-4 text-aura-gold" />
              Tu zona más fuerte: {top.name}
            </p>
            <p className="mt-1 text-sm text-aura-muted">{top.insight}</p>
          </div>
        </div>
      )}

      {ranked.length > 0 && (
        <ul className="space-y-3">
          {ranked.map((zone) => (
            <li key={zone.riasec} className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-semibold text-aura-ink">
                  {zone.emoji} {zone.name}{" "}
                  <span className="font-normal text-aura-muted">· {RIASEC_LABELS[zone.riasec]}</span>
                </p>
                <span className="text-sm font-medium text-aura-muted">{scores[zone.riasec]}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
                <motion.div
                  className={`h-full ${zone.accent.bar}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${scores[zone.riasec]}%` }}
                  transition={{ duration: 0.6 }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      {differentiation !== undefined && (
        <p className="rounded-xl bg-aura-primary/5 p-4 text-sm text-aura-ink">
          {differentiation >= 50
            ? "Tus intereses están bien definidos: hay zonas que te atraen mucho más que otras."
            : "Tus intereses son amplios: varias zonas te atraen parecido. Es normal; seguir explorando te ayudará a definirlos."}
        </p>
      )}

      <p className="text-center text-sm text-aura-muted">
        Estos resultados se suman a tu perfil vocacional junto con tu test RIASEC.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/estudiante/carreras">
          <Button>Explorar carreras</Button>
        </Link>
        <Link href="/estudiante/desafios">
          <Button variant="secondary">Jugar Desafíos Profesionales</Button>
        </Link>
      </div>
    </div>
  );
}

export function InterestMap() {
  const { state, metrics: gameMetrics, updateMetrics, endGame } = useGame();
  const [runs, setRuns] = useState<ZoneRuns>({});
  const [openZone, setOpenZone] = useState<RiasecCode | null>(null);
  const [finishing, setFinishing] = useState(false);
  const submittedRef = useRef(false);

  const metrics = useMemo(() => buildInterestMetrics(runs), [runs]);

  // Mantiene las métricas del juego al día para que "Terminar" envíe lo explorado.
  useEffect(() => {
    updateMetrics(metrics);
  }, [metrics, updateMetrics]);

  // endGame envía las métricas del contexto: esperar a que reflejen la última acción.
  const metricsSynced =
    gameMetrics.level === metrics.level &&
    gameMetrics.score === metrics.score &&
    gameMetrics.errors === metrics.errors &&
    JSON.stringify(gameMetrics.extra) === JSON.stringify(metrics.extra);

  // Envía el resultado una sola vez.
  useEffect(() => {
    if (!finishing || !metricsSynced || submittedRef.current) return;
    submittedRef.current = true;
    void endGame();
  }, [finishing, metricsSynced, endGame]);

  if (finishing || state === "completed") {
    return <Results runs={runs} />;
  }

  const zone = openZone ? zoneByCode(openZone) : undefined;
  // Mientras la zona está abierta se editan las marcas sin contarla como explorada.
  const draft = openZone ? (runs[openZone]?.selected ?? []) : [];

  const setZone = (code: RiasecCode, selected: string[], done: boolean) =>
    setRuns((prev) => ({ ...prev, [code]: { selected, done } }));

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={openZone ?? "map"}
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -12 }}
        transition={{ duration: 0.18 }}
      >
        {zone && openZone ? (
          <ZoneView
            zone={zone}
            selected={draft}
            onToggle={(activityId) => {
              const next = draft.includes(activityId)
                ? draft.filter((id) => id !== activityId)
                : [...draft, activityId];
              setZone(openZone, next, runs[openZone]?.done ?? false);
            }}
            onDone={() => {
              setZone(openZone, draft, true);
              setOpenZone(null);
            }}
            onBack={() => setOpenZone(null)}
          />
        ) : (
          <MapView runs={runs} onOpen={setOpenZone} onFinish={() => setFinishing(true)} />
        )}
      </motion.div>
    </AnimatePresence>
  );
}
