"use client";

import { RoleGuard } from "@/components/auth/RoleGuard";
import { GameProvider } from "@/components/games/GamePlayer";
import { GameLoader } from "@/components/games/GameLoader";
import { useParams } from "next/navigation";

export default function GamePage() {
  const params = useParams();
  const slug = params.slug as string;

  return (
    <RoleGuard allowedRoles={["estudiante"]}>
      <GameProvider>
        <GameLoader slug={slug} />
      </GameProvider>
    </RoleGuard>
  );
}
