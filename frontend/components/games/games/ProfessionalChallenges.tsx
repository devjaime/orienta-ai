"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Sparkles, Trophy } from "lucide-react";
import { useGame } from "@/components/games/GamePlayer";
import { Button } from "@/components/ui";
import {
  AFFINITY_OPTIONS,
  PROFESSIONAL_CHARACTERS,
  RIASEC_LABELS,
  buildChallengeMetrics,
  isCharacterComplete,
  rankCharacters,
  scoreCharacter,
  type Affinity,
  type ChallengeRuns,
  type ProfessionalCharacter,
} from "@/lib/games/professional-challenges";

type View = { characterId: string; step: number } | null;

function Avatar({
  character,
  size = "md",
}: {
  character: ProfessionalCharacter;
  size?: "md" | "lg";
}) {
  const dims = size === "lg" ? "h-16 w-16 text-3xl" : "h-12 w-12 text-2xl";
  return (
    <div
      aria-hidden
      className={`${dims} ${character.accent.avatar} flex shrink-0 items-center justify-center rounded-full`}
    >
      {character.emoji}
    </div>
  );
}

function SpeechBubble({
  character,
  children,
}: {
  character: ProfessionalCharacter;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <Avatar character={character} />
      <div className="relative flex-1 rounded-2xl rounded-tl-sm border border-gray-200 bg-white p-4 shadow-sm">
        <p className="mb-1 text-xs font-semibold text-aura-muted">{character.name}</p>
        <div className="text-aura-ink">{children}</div>
      </div>
    </div>
  );
}

function qualityTone(quality: number) {
  if (quality >= 80) return { label: "¡Bien decidido!", className: "bg-success/10 text-success" };
  if (quality >= 50) return { label: "Puede mejorar", className: "bg-warning/10 text-warning" };
  return { label: "Ojo con esta decisión", className: "bg-error/10 text-error" };
}

function CharacterHub({
  runs,
  onSelect,
  onFinish,
}: {
  runs: ChallengeRuns;
  onSelect: (characterId: string) => void;
  onFinish: () => void;
}) {
  const completedCount = PROFESSIONAL_CHARACTERS.filter((c) =>
    isCharacterComplete(c, runs[c.id]),
  ).length;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-aura-primary/20 bg-aura-primary/5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-aura-ink">¿A quién quieres acompañar hoy?</h2>
            <p className="text-sm text-aura-muted">
              Cada profesional te enfrenta a dos desafíos reales de su trabajo.
            </p>
          </div>
          <span className="rounded-full bg-white px-3 py-1 text-sm font-medium text-aura-primary">
            {completedCount}/{PROFESSIONAL_CHARACTERS.length} profesionales
          </span>
        </div>
      </div>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PROFESSIONAL_CHARACTERS.map((character) => {
          const done = isCharacterComplete(character, runs[character.id]);
          return (
            <li key={character.id}>
              <button
                type="button"
                onClick={() => onSelect(character.id)}
                disabled={done}
                className={`flex h-full w-full flex-col gap-3 rounded-xl border-2 bg-white p-4 text-left transition ${
                  done
                    ? "cursor-default border-success/40"
                    : `border-gray-200 hover:-translate-y-0.5 hover:shadow-md hover:ring-2 ${character.accent.ring}`
                }`}
              >
                <div className="flex items-center gap-3">
                  <Avatar character={character} />
                  <div className="min-w-0">
                    <p className="font-semibold text-aura-ink">{character.name}</p>
                    <p className="text-sm text-aura-muted">{character.role}</p>
                  </div>
                </div>
                <p className="text-sm text-aura-ink">{character.intro}</p>
                <div className="mt-auto flex items-center justify-between text-xs">
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-aura-muted">
                    Perfil {RIASEC_LABELS[character.riasec]}
                  </span>
                  {done ? (
                    <span className="flex items-center gap-1 font-medium text-success">
                      <CheckCircle2 className="h-4 w-4" />
                      Criterio {scoreCharacter(character, runs[character.id])}
                    </span>
                  ) : (
                    <span className="font-medium text-aura-primary">Jugar →</span>
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      {completedCount > 0 && (
        <div className="flex justify-center">
          <Button onClick={onFinish} variant={completedCount === PROFESSIONAL_CHARACTERS.length ? "primary" : "secondary"}>
            Terminar y ver mis resultados
          </Button>
        </div>
      )}
    </div>
  );
}

function CharacterChallenge({
  character,
  step,
  answers,
  onAnswer,
  onNext,
  onAffinity,
  onBack,
}: {
  character: ProfessionalCharacter;
  step: number;
  answers: Record<string, string>;
  onAnswer: (challengeId: string, optionId: string) => void;
  onNext: () => void;
  onAffinity: (affinity: Affinity) => void;
  onBack: () => void;
}) {
  const total = character.challenges.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1 text-sm text-aura-muted hover:text-aura-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a los profesionales
        </button>
        <div className="flex items-center gap-1" aria-label={`Paso ${Math.min(step + 1, total + 1)} de ${total + 1}`}>
          {Array.from({ length: total + 1 }).map((_, i) => (
            <span
              key={i}
              className={`h-2 w-8 rounded-full ${i <= step ? character.accent.bar : "bg-gray-200"}`}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4">
        <Avatar character={character} size="lg" />
        <div>
          <p className="text-lg font-bold text-aura-ink">{character.name}</p>
          <p className="text-sm text-aura-muted">{character.role}</p>
        </div>
      </div>

      {step < total ? (
        <ChallengeStep
          character={character}
          challengeIndex={step}
          selectedOptionId={answers[character.challenges[step].id]}
          onAnswer={onAnswer}
          onNext={onNext}
          isLast={step === total - 1}
        />
      ) : (
        <div className="space-y-4">
          <SpeechBubble character={character}>
            <p className="font-medium">
              ¿Te imaginas trabajando como {character.role.toLowerCase()}?
            </p>
            <p className="text-sm text-aura-muted">No hay respuestas correctas: cuéntame lo que sientes.</p>
          </SpeechBubble>
          <div className="grid gap-3 sm:grid-cols-3">
            {AFFINITY_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onAffinity(option.value)}
                className="rounded-xl border-2 border-gray-200 bg-white p-4 font-medium text-aura-ink transition hover:border-aura-primary hover:bg-aura-primary/5"
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ChallengeStep({
  character,
  challengeIndex,
  selectedOptionId,
  onAnswer,
  onNext,
  isLast,
}: {
  character: ProfessionalCharacter;
  challengeIndex: number;
  selectedOptionId: string | undefined;
  onAnswer: (challengeId: string, optionId: string) => void;
  onNext: () => void;
  isLast: boolean;
}) {
  const challenge = character.challenges[challengeIndex];
  const selected = challenge.options.find((o) => o.id === selectedOptionId);

  return (
    <div className="space-y-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-aura-muted">
        Desafío {challengeIndex + 1} · {challenge.title}
      </p>
      <SpeechBubble character={character}>
        <p>{challenge.situation}</p>
        <p className="mt-1 font-medium">¿Qué harías tú?</p>
      </SpeechBubble>

      <div className="space-y-3">
        {challenge.options.map((option) => {
          const isSelected = option.id === selectedOptionId;
          return (
            <button
              key={option.id}
              type="button"
              disabled={Boolean(selected)}
              aria-pressed={isSelected}
              onClick={() => onAnswer(challenge.id, option.id)}
              className={`w-full rounded-xl border-2 bg-white p-4 text-left font-medium text-aura-ink transition ${
                isSelected
                  ? `ring-2 ${character.accent.ring} border-transparent`
                  : selected
                    ? "border-gray-100 opacity-60"
                    : "border-gray-200 hover:border-aura-primary"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <SpeechBubble character={character}>
              <span
                className={`mb-2 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${qualityTone(selected.quality).className}`}
              >
                {qualityTone(selected.quality).label}
              </span>
              <p>{selected.feedback}</p>
            </SpeechBubble>
            <div className="flex justify-end">
              <Button onClick={onNext}>{isLast ? "Continuar" : "Siguiente desafío"}</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Results({ runs }: { runs: ChallengeRuns }) {
  const ranked = rankCharacters(runs);
  const metrics = buildChallengeMetrics(runs);
  const top = ranked[0];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-center">
        <Trophy className="mx-auto mb-3 h-12 w-12 text-aura-gold" />
        <h2 className="text-2xl font-bold text-aura-ink">¡Recorrido completado!</h2>
        {metrics.extra.professional_judgment !== undefined && (
          <p className="mt-1 text-aura-muted">
            Tu criterio profesional promedio:{" "}
            <strong className="text-aura-primary">{metrics.extra.professional_judgment}/100</strong>
          </p>
        )}
      </div>

      {top && (
        <SpeechBubble character={top}>
          <p className="flex items-center gap-1 font-semibold">
            <Sparkles className="h-4 w-4 text-aura-gold" />
            Te conectaste más con mi trabajo
          </p>
          <p className="text-sm text-aura-muted">
            {top.role} · perfil {RIASEC_LABELS[top.riasec]}. Explora carreras de este perfil
            para seguir descubriendo.
          </p>
        </SpeechBubble>
      )}

      {ranked.length > 0 ? (
        <ul className="space-y-3">
          {ranked.map((character) => {
            const affinity = runs[character.id].affinity ?? 0;
            const affinityLabel = AFFINITY_OPTIONS.find((o) => o.value === affinity)?.label;
            return (
              <li
                key={character.id}
                className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4"
              >
                <Avatar character={character} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-aura-ink">
                      {character.name} <span className="font-normal text-aura-muted">· {character.role}</span>
                    </p>
                    <span className="text-sm text-aura-muted">{affinityLabel}</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full ${character.accent.bar}`}
                      style={{ width: `${(affinity / 2) * 100}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-aura-muted">
                    Criterio profesional: {scoreCharacter(character, runs[character.id])}/100
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-center text-aura-muted">
          No alcanzaste a completar ningún profesional. ¡Inténtalo de nuevo cuando quieras!
        </p>
      )}

      <p className="text-center text-sm text-aura-muted">
        Estos resultados se suman a tu perfil vocacional junto con tu test RIASEC.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/estudiante/carreras">
          <Button>Explorar carreras</Button>
        </Link>
        <Link href="/estudiante/juegos">
          <Button variant="secondary">Ver otros juegos</Button>
        </Link>
      </div>
    </div>
  );
}

export function ProfessionalChallenges() {
  const { state, metrics: gameMetrics, updateMetrics, endGame } = useGame();
  const [runs, setRuns] = useState<ChallengeRuns>({});
  const [view, setView] = useState<View>(null);
  const [finishing, setFinishing] = useState(false);
  const submittedRef = useRef(false);

  const metrics = useMemo(() => buildChallengeMetrics(runs), [runs]);

  // Mantiene las métricas del juego al día para que "Terminar" envíe lo jugado.
  useEffect(() => {
    updateMetrics(metrics);
  }, [metrics, updateMetrics]);

  const allDone = PROFESSIONAL_CHARACTERS.every((c) => isCharacterComplete(c, runs[c.id]));
  const finished = finishing || allDone;

  // endGame envía las métricas del contexto: esperar a que reflejen la última jugada.
  const metricsSynced =
    gameMetrics.level === metrics.level &&
    gameMetrics.score === metrics.score &&
    gameMetrics.errors === metrics.errors &&
    JSON.stringify(gameMetrics.extra) === JSON.stringify(metrics.extra);

  // Envía el resultado una sola vez.
  useEffect(() => {
    if (!finished || !metricsSynced || submittedRef.current) return;
    submittedRef.current = true;
    void endGame();
  }, [finished, metricsSynced, endGame]);

  if (finished || state === "completed") {
    return <Results runs={runs} />;
  }

  const character = view
    ? PROFESSIONAL_CHARACTERS.find((c) => c.id === view.characterId)
    : undefined;

  const updateRun = (characterId: string, update: Partial<ChallengeRuns[string]>) => {
    setRuns((prev) => {
      const current = prev[characterId] ?? { answers: {}, affinity: null };
      return {
        ...prev,
        [characterId]: {
          answers: { ...current.answers, ...update.answers },
          affinity: update.affinity !== undefined ? update.affinity : current.affinity,
        },
      };
    });
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={view ? `${view.characterId}-${view.step}` : "hub"}
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -12 }}
        transition={{ duration: 0.18 }}
      >
        {character && view ? (
          <CharacterChallenge
            character={character}
            step={view.step}
            answers={runs[character.id]?.answers ?? {}}
            onAnswer={(challengeId, optionId) =>
              updateRun(character.id, { answers: { [challengeId]: optionId } })
            }
            onNext={() => setView({ characterId: character.id, step: view.step + 1 })}
            onAffinity={(affinity) => {
              updateRun(character.id, { affinity });
              setView(null);
            }}
            onBack={() => setView(null)}
          />
        ) : (
          <CharacterHub
            runs={runs}
            onSelect={(characterId) => {
              const run = runs[characterId];
              const target = PROFESSIONAL_CHARACTERS.find((c) => c.id === characterId);
              // Retoma donde quedó si ya había respondido algún desafío.
              const step = target
                ? target.challenges.findIndex((ch) => !run?.answers[ch.id])
                : 0;
              setView({
                characterId,
                step: step === -1 ? (target?.challenges.length ?? 0) : step,
              });
            }}
            onFinish={() => setFinishing(true)}
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
}
