import type { Metadata } from "next";
import Link from "next/link";
import NextStagePlanner from "@/components/reconversion/NextStagePlanner";

export const metadata: Metadata = {
  title: "Mi siguiente etapa · Reconversión laboral después de los 50 | Vocari",
  description:
    "Construye un plan de reconversión con tu experiencia: compara ingresos, prepara tu marca personal y explora cómo trabajar con IA. Gratis y sin registro.",
};

export default function NextStagePage() {
  return (
    <div className="min-h-screen bg-aura-surface text-aura-ink">
      <header className="border-b border-aura-primary/10 bg-white">
        <div className="aura-container flex flex-wrap items-center justify-between gap-3 py-5">
          <Link href="/" className="text-xl font-bold text-aura-primary">
            Vocari
          </Link>
          <Link
            href="/reconversion-gratis"
            className="text-sm font-medium underline underline-offset-4"
          >
            Explorar el diagnóstico de reconversión
          </Link>
        </div>
      </header>
      <main className="aura-container max-w-6xl py-12 md:py-16">
        <div className="mb-10 max-w-3xl">
          <p className="aura-kicker">
            Mi siguiente etapa · Pensado para la vida laboral después de los 50
          </p>
          <h1 className="mt-5 text-4xl font-bold tracking-tight md:text-5xl">
            Tu experiencia tiene futuro.
            <br />
            <span className="text-aura-primary">Dale un siguiente paso.</span>
          </h1>
          <p className="mt-6 text-lg leading-8 text-aura-muted">
            Organiza un cambio que considere tus ingresos, tu trayectoria y el
            tiempo que tienes. Saldrás con un borrador de marca personal y
            acciones para probar durante los próximos 90 días.
          </p>
          <p className="mt-3 text-sm text-aura-muted">
            Abierto a personas de cualquier edad. Sin correo, sin puntajes de
            “vigencia” y a tu ritmo.
          </p>
        </div>
        <NextStagePlanner />
        <section
          className="mt-16 border-t border-aura-primary/15 pt-8"
          aria-labelledby="resources-title"
        >
          <h2 id="resources-title" className="text-xl font-bold">
            Recursos para seguir explorando
          </h2>
          <div className="mt-5 grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="font-bold">
                Experiencia y oportunidades en Chile
              </h3>
              <p className="mt-2 leading-7 text-aura-muted">
                <a
                  className="underline"
                  href="https://www.chilevalora.cl/certifica-experiencia"
                >
                  ChileValora
                </a>{" "}
                permite explorar la certificación de competencias.{" "}
                <a className="underline" href="https://sence.gob.cl/node/1852">
                  Experiencia Mayor de SENCE
                </a>{" "}
                apoya la contratación y capacitación de personas de 50 años o
                más a través de empleadores. Revisa bases, cobertura y
                disponibilidad en los sitios oficiales.
              </p>
            </div>
            <div>
              <h3 className="font-bold">La evidencia detrás del enfoque</h3>
              <p className="mt-2 leading-7 text-aura-muted">
                La{" "}
                <a
                  className="underline"
                  href="https://www.ilo.org/publications/generative-ai-and-jobs-2025-update"
                >
                  OIT (2025)
                </a>{" "}
                distingue exposición a IA de pérdida de empleo. La{" "}
                <a
                  className="underline"
                  href="https://www.oecd.org/en/publications/promoting-better-career-choices-for-longer-working-lives_1ef9a0d0-en.html"
                >
                  OCDE (2024)
                </a>{" "}
                estudia la movilidad a lo largo de la vida laboral. Este plan
                aplica esas ideas mediante reglas y plantillas propias de
                Vocari; no es una evaluación validada por esas organizaciones.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
