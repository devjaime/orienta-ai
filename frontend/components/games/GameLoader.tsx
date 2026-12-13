"use client";

import { useQuery } from "@tanstack/react-query";
import { GamePlayer } from "@/components/games/GamePlayer";
import { Skeleton } from "@/components/ui";
import { api } from "@/lib/api";
import type { Game } from "@/lib/types";
import { LogicPuzzle } from "@/components/games/games/LogicPuzzle";
import { PatternRecognition } from "@/components/games/games/PatternRecognition";
import { DecisionSimulator } from "@/components/games/games/DecisionSimulator";
import { CreativityChallenge } from "@/components/games/games/CreativityChallenge";
import { TeamworkScenario } from "@/components/games/games/TeamworkScenario";
import { ProfessionalChallenges } from "@/components/games/games/ProfessionalChallenges";
import { InterestMap } from "@/components/games/games/InterestMap";

export const GAME_COMPONENTS: Record<string, React.ComponentType> = {
  "logic-puzzle": LogicPuzzle,
  "pattern-recognition": PatternRecognition,
  "decision-simulator": DecisionSimulator,
  "creativity-challenge": CreativityChallenge,
  "teamwork-scenario": TeamworkScenario,
  "desafios-profesionales": ProfessionalChallenges,
  "mapa-intereses": InterestMap,
};

/** Carga un juego por slug desde el backend y lo monta en el GamePlayer. */
export function GameLoader({ slug }: { slug: string }) {
  const { data: game, isLoading } = useQuery({
    queryKey: ["game", slug],
    queryFn: () => api.get<Game>(`/api/v1/games/slug/${slug}`),
    enabled: !!slug,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Skeleton variant="rect" width="100%" height={400} />
      </div>
    );
  }

  if (!game) {
    return (
      <div className="text-center py-12">
        <p className="text-aura-muted">Juego no encontrado</p>
      </div>
    );
  }

  const GameComponent = GAME_COMPONENTS[game.slug];

  if (!GameComponent) {
    return (
      <div className="text-center py-12">
        <p className="text-aura-muted">Juego no implementado: {game.slug}</p>
      </div>
    );
  }

  return (
    <GamePlayer game={game}>
      <GameComponent />
    </GamePlayer>
  );
}
