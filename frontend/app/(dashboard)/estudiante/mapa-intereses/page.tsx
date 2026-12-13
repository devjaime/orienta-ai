"use client";

import { RoleGuard } from "@/components/auth/RoleGuard";
import { GameProvider } from "@/components/games/GamePlayer";
import { GameLoader } from "@/components/games/GameLoader";
import { INTEREST_MAP_SLUG } from "@/lib/games/interest-map";

export default function MapaInteresesPage() {
  return (
    <RoleGuard allowedRoles={["estudiante"]}>
      <GameProvider>
        <GameLoader slug={INTEREST_MAP_SLUG} />
      </GameProvider>
    </RoleGuard>
  );
}
