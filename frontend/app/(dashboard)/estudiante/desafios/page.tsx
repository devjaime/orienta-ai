"use client";

import { RoleGuard } from "@/components/auth/RoleGuard";
import { GameProvider } from "@/components/games/GamePlayer";
import { GameLoader } from "@/components/games/GameLoader";
import { PROFESSIONAL_CHALLENGES_SLUG } from "@/lib/games/professional-challenges";

export default function DesafiosPage() {
  return (
    <RoleGuard allowedRoles={["estudiante"]}>
      <GameProvider>
        <GameLoader slug={PROFESSIONAL_CHALLENGES_SLUG} />
      </GameProvider>
    </RoleGuard>
  );
}
