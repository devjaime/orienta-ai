import {
  ArrowRight,
  BriefcaseBusiness,
  Fingerprint,
  Wallet,
} from "lucide-react";
import { SITE_LINKS } from "../../lib/siteLinks";

const benefits = [
  {
    icon: Wallet,
    title: "Cuida tus ingresos",
    text: "Compara un escenario con el sueldo actual y el mínimo que necesitas mantener.",
  },
  {
    icon: Fingerprint,
    title: "Haz visible tu aporte",
    text: "Transforma un logro real en una presentación para tu CV, perfil o próxima conversación.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Prueba tu siguiente paso",
    text: "Explora un cambio cercano a tu experiencia y una tarea que puedes mejorar con IA.",
  },
];

export default function NextStageSection() {
  return (
    <section
      id="siguiente-etapa"
      lang="es"
      className="aura-section scroll-mt-20 bg-aura-ink text-white"
      aria-labelledby="next-stage-heading"
    >
      <div className="aura-container">
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-cyan-200">
              Reconversión laboral después de los 50
            </p>
            <h2
              id="next-stage-heading"
              className="mt-5 font-display text-3xl font-bold leading-tight md:text-5xl"
            >
              Tu experiencia cuenta.
              <br />
              Tu siguiente etapa también.
            </h2>
            <p className="mt-6 text-lg leading-8 text-white/80">
              Quieres seguir activo, cuidar lo que has construido y encontrar
              dónde aportar. Empieza con un plan que reconozca tu trayectoria,
              tus responsabilidades y lo que quieres aprender.
            </p>
            <a
              href={SITE_LINKS.nextStage}
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-white px-6 py-4 font-bold text-aura-primary focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-cyan-200"
            >
              Crear mi plan de siguiente etapa{" "}
              <ArrowRight size={18} aria-hidden="true" />
            </a>
            <p className="mt-4 text-sm text-white/70">
              Gratis · Sin registro · Plan descargable · Disponible en español
            </p>
          </div>
          <div className="rounded-3xl border border-white/20 bg-white/5 p-6 md:p-8">
            <p className="text-sm font-semibold text-cyan-200">
              MI SIGUIENTE ETAPA / TU HOJA DE TRABAJO
            </p>
            <div className="mt-6 space-y-7">
              {benefits.map((benefit) => (
                <div key={benefit.title} className="flex gap-4">
                  <benefit.icon
                    className="mt-1 shrink-0 text-cyan-200"
                    size={24}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-lg font-bold">{benefit.title}</h3>
                    <p className="mt-2 leading-7 text-white/75">{benefit.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-7 border-t border-white/15 pt-5 text-sm leading-6 text-white/70">
              Te llevas acciones para 30, 60 y 90 días. Tú eliges el ritmo; la
              herramienta no promete empleo ni un sueldo determinado.
            </p>
          </div>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <details className="rounded-2xl border border-white/20 p-5">
            <summary className="cursor-pointer font-semibold">
              ¿Tengo que empezar desde cero o trabajar en tecnología?
            </summary>
            <p className="mt-4 leading-7 text-white/80">
              Puedes actualizar tu rol, trasladar habilidades a un puesto
              cercano o probar un servicio propio. Tu experiencia, criterio y
              relaciones son parte del punto de partida.
            </p>
          </details>
          <details className="rounded-2xl border border-white/20 p-5">
            <summary className="cursor-pointer font-semibold">
              ¿La IA hará desaparecer mi trabajo?
            </summary>
            <p className="mt-4 leading-7 text-white/80">
              La exposición a IA no equivale a perder el empleo. La{" "}
              <a
                className="underline underline-offset-4"
                href="https://www.ilo.org/publications/generative-ai-and-jobs-2025-update"
              >
                OIT (2025)
              </a>{" "}
              señala que la transformación de tareas es el resultado más
              probable para la mayoría de los empleos expuestos. El plan te
              ayuda a explorar una tarea y a demostrar tu aporte.
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}
