"use client";

import { RoleGuard } from "@/components/auth/RoleGuard";
import { GameProvider } from "@/components/games/GamePlayer";
import {
  Card,
  CardContent,
  Badge,
  Skeleton,
  Button,
} from "@/components/ui";
import {
  Gamepad2,
  Clock,
  Zap,
  Brain,
  Lightbulb,
  Users,
  Briefcase,
  Map as MapIcon,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Game } from "@/lib/types";

const GAME_ICONS: Record<string, typeof Gamepad2> = {
  "logic-puzzle": Brain,
  "pattern-recognition": Zap,
  "decision-simulator": Lightbulb,
  "creativity-challenge": Lightbulb,
  "teamwork-scenario": Users,
  "desafios-profesionales": Briefcase,
  "mapa-intereses": MapIcon,
};

const GAME_COLORS: Record<string, string> = {
  "logic-puzzle": "bg-aura-primary/10 text-aura-primary",
  "pattern-recognition": "bg-aura-primary/10 text-aura-primary",
  "decision-simulator": "bg-warning/10 text-warning",
  "creativity-challenge": "bg-error/10 text-error",
  "teamwork-scenario": "bg-success/10 text-success",
  "desafios-profesionales": "bg-aura-violet/10 text-aura-violet",
  "mapa-intereses": "bg-success/10 text-success",
};

const GAME_DESCRIPTIONS: Record<string, string> = {
  "logic-puzzle": "Resuelve puzzles de logica y patrones",
  "pattern-recognition": "Identifica patrones visuales",
  "decision-simulator": "Enfrenta escenarios de decision",
  "creativity-challenge": "Expresa tu creatividad",
  "teamwork-scenario": "Colabora en equipos simulados",
  "desafios-profesionales": "Resuelve desafíos reales junto a seis profesionales",
  "mapa-intereses": "Recorre seis zonas y descubre qué actividades te motivan",
};

interface NextAction {
  action_type: "game" | "test" | "chat" | "careers";
  target_url: string;
  label: string;
  reason: string;
  priority: number;
}

interface NextActionsResponse {
  items: NextAction[];
}

function GameCard({ game }: { game: Game }) {
  const Icon = GAME_ICONS[game.slug] || Gamepad2;
  const bgColor = GAME_COLORS[game.slug] || "bg-gray-100";
  const description = GAME_DESCRIPTIONS[game.slug] || game.description;

  return (
    <Link href={`/estudiante/juegos/${game.slug}`}>
      <Card className="hover:border-aura-teal transition-colors cursor-pointer">
        <CardContent className="flex items-center gap-4 p-4">
          <div className={`p-3 rounded-lg ${bgColor}`}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-medium text-aura-ink">{game.name}</h3>
            <p className="text-sm text-aura-muted">{description}</p>
            <div className="flex items-center gap-3 mt-2">
              <span className="flex items-center gap-1 text-xs text-aura-muted">
                <Clock className="h-3 w-3" />
                {game.duration_minutes} min
              </span>
              <Badge
                variant={
                  game.difficulty === "easy"
                    ? "success"
                    : game.difficulty === "medium"
                      ? "warning"
                        : "error"
                }
              >
                {game.difficulty === "easy"
                  ? "Facil"
                  : game.difficulty === "medium"
                    ? "Medio"
                      : "Dificil"}
              </Badge>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-aura-muted" />
        </CardContent>
      </Card>
    </Link>
  );
}

function GameList() {
  const { data, isLoading } = useQuery({
    queryKey: ["games"],
    queryFn: () => api.get<Game[]>("/api/v1/games"),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <Card key={i}>
            <CardContent className="flex items-center gap-4 p-4">
              <Skeleton variant="circle" width={48} height={48} />
              <div className="flex-1">
                <Skeleton variant="text" width="60%" />
                <Skeleton variant="text" width="80%" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const games = data ?? [];

  if (games.length === 0) {
    return (
      <div className="text-center py-12">
        <Gamepad2 className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <p className="text-aura-muted">
          No hay juegos disponibles actualmente
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {games.map((game) => (
        <GameCard key={game.id} game={game} />
      ))}
    </div>
  );
}

export default function JuegosPage() {
  const { data: nextActionsData } = useQuery({
    queryKey: ["student-next-actions"],
    queryFn: () => api.get<NextActionsResponse>("/api/v1/students/me/next-actions"),
  });
  const nextActions = nextActionsData?.items ?? [];
  const mainAction = nextActions[0];

  return (
    <RoleGuard allowedRoles={["estudiante"]}>
      <GameProvider>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-aura-ink">
              Juegos de Habilidades
            </h1>
            <p className="text-aura-muted">
              Evalua tus habilidades cognitivas y blandas con juegos interactivos
            </p>
          </div>

          <div className="bg-aura-primary/5 border border-aura-primary/20 rounded-lg p-4">
            <h2 className="font-medium text-aura-ink mb-1">
              Como funcionan los juegos?
            </h2>
            <p className="text-sm text-aura-primary">
              Cada juego evalua diferentes habilidades. Los resultados se guardan en
              tu perfil y te ayudan a descubrir tu perfil vocacional completo.
            </p>
          </div>

          {mainAction && (
            <Card className="border-aura-teal/30 bg-aura-teal/5">
              <CardContent className="p-4 md:p-5">
                <p className="text-xs uppercase tracking-wide text-aura-muted mb-2">
                  Ruta recomendada para ti
                </p>
                <h2 className="text-lg font-semibold text-aura-ink mb-1">
                  {mainAction.label}
                </h2>
                <p className="text-sm text-aura-muted mb-4">
                  {mainAction.reason}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link href={mainAction.target_url}>
                    <Button size="sm">Comenzar ahora</Button>
                  </Link>
                  {nextActions.slice(1, 3).map((action) => (
                    <Link key={`${action.action_type}-${action.target_url}`} href={action.target_url}>
                      <Button variant="secondary" size="sm">
                        {action.label}
                      </Button>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <GameList />
        </div>
      </GameProvider>
    </RoleGuard>
  );
}
