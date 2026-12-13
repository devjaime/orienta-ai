"""
Tests para el modulo games: puntaje y seed de Desafios Profesionales.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

import pytest
from sqlalchemy import func, select

from app.games import service as games_service
from app.games.models import Game, GameDifficulty
from app.games.service import (
    PROFESSIONAL_CHALLENGES_SLUG,
    calculate_skills_scores,
    ensure_professional_challenges_game,
    get_game_by_slug,
    list_games,
)

if TYPE_CHECKING:
    from sqlalchemy.ext.asyncio import AsyncSession


def _metrics(extra: dict[str, Any]) -> dict[str, Any]:
    return {
        "level": 2,
        "time_seconds": 180,
        "errors": 1,
        "hints_used": 0,
        "score": 210,
        "extra": extra,
    }


class TestProfessionalChallengesScores:
    def test_maps_judgment_and_played_interests(self) -> None:
        scores = calculate_skills_scores(
            PROFESSIONAL_CHALLENGES_SLUG,
            _metrics(
                {
                    "characters_completed": 2,
                    "professional_judgment": 53,
                    "interest_realistic": 100,
                    "interest_investigative": 0,
                }
            ),
        )
        assert scores == {
            "professional_judgment": 53,
            "interest_realistic": 100,
            "interest_investigative": 0,
        }

    def test_clamps_out_of_range_values(self) -> None:
        scores = calculate_skills_scores(
            PROFESSIONAL_CHALLENGES_SLUG,
            _metrics({"professional_judgment": 140, "interest_social": -20}),
        )
        assert scores == {"professional_judgment": 100, "interest_social": 0}

    def test_ignores_non_numeric_values(self) -> None:
        scores = calculate_skills_scores(
            PROFESSIONAL_CHALLENGES_SLUG,
            _metrics({"professional_judgment": "alto", "interest_artistic": True}),
        )
        assert scores == {}

    def test_no_played_characters_produces_no_scores(self) -> None:
        scores = calculate_skills_scores(
            PROFESSIONAL_CHALLENGES_SLUG, _metrics({"characters_completed": 0})
        )
        assert scores == {}


def test_existing_decision_simulator_scores_unchanged() -> None:
    scores = calculate_skills_scores(
        "decision-simulator",
        {"score": 120, "risk_score": 80, "ethics_score": 60, "leadership_score": 70},
    )
    assert scores == {
        "decision_making": 100,
        "risk_assessment": 80,
        "ethical_judgment": 60,
        "leadership": 70,
    }


@pytest.mark.asyncio
async def test_seed_creates_game_once(db_session: AsyncSession) -> None:
    await ensure_professional_challenges_game(db_session)
    await ensure_professional_challenges_game(db_session)

    count = await db_session.scalar(
        select(func.count()).select_from(Game).where(Game.slug == PROFESSIONAL_CHALLENGES_SLUG)
    )
    assert count == 1

    game = await db_session.scalar(select(Game).where(Game.slug == PROFESSIONAL_CHALLENGES_SLUG))
    assert game is not None
    assert game.name == "Desafíos Profesionales"
    assert game.is_active is True
    assert game.difficulty == GameDifficulty.EASY
    assert "professional_judgment" in game.skills_evaluated


@pytest.mark.asyncio
async def test_catalog_registers_game_on_first_read(
    db_session: AsyncSession, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(games_service, "_catalog_ready", False)

    game = await get_game_by_slug(db_session, PROFESSIONAL_CHALLENGES_SLUG)
    assert game.slug == PROFESSIONAL_CHALLENGES_SLUG

    games = await list_games(db_session)
    assert [g.slug for g in games] == [PROFESSIONAL_CHALLENGES_SLUG]


@pytest.mark.asyncio
async def test_seed_keeps_existing_games(db_session: AsyncSession) -> None:
    db_session.add(
        Game(
            name="Torre de Decisiones",
            slug="torre-decisiones",
            description="Juego existente",
            skills_evaluated=["logica"],
            duration_minutes=7,
            difficulty=GameDifficulty.MEDIUM,
            config={},
            is_active=True,
        )
    )
    await db_session.commit()

    await ensure_professional_challenges_game(db_session)

    slugs = set((await db_session.scalars(select(Game.slug))).all())
    assert slugs == {"torre-decisiones", PROFESSIONAL_CHALLENGES_SLUG}
