import { ArrowRight, Gamepad2 } from 'lucide-react';
import { useLanguage } from '../../lib/i18n/LanguageContext';
import { SITE_LINKS } from '../../lib/siteLinks';

const characters = [
  { emoji: '🔧', name: 'Tomás', role: { es: 'Técnico en energías renovables', en: 'Renewable energy technician' } },
  { emoji: '🔬', name: 'Valentina', role: { es: 'Bioquímica en un laboratorio', en: 'Lab biochemist' } },
  { emoji: '🎨', name: 'Matías', role: { es: 'Diseñador gráfico', en: 'Graphic designer' } },
  { emoji: '🩺', name: 'Ignacia', role: { es: 'Enfermera en un CESFAM', en: 'Primary care nurse' } },
  { emoji: '🚀', name: 'Diego', role: { es: 'Emprendedor de una app de despacho', en: 'Delivery app founder' } },
  { emoji: '📊', name: 'Sofía', role: { es: 'Analista contable', en: 'Accounting analyst' } },
];

const copy = {
  eyebrow: { es: 'Nuevo juego · Desafíos Profesionales', en: 'New game · Professional Challenges' },
  title: { es: 'Ponte en los zapatos de seis profesionales', en: 'Step into the shoes of six professionals' },
  description: {
    es: 'Resuelve situaciones reales de su día a día, recibe su feedback y descubre con qué trabajos te imaginas. Tus decisiones suman a tu perfil vocacional RIASEC.',
    en: 'Solve real situations from their workday, get their feedback and find out which jobs you can picture yourself in. Your choices add to your RIASEC vocational profile.',
  },
  cta: { es: 'Jugar Desafíos Profesionales', en: 'Play Professional Challenges' },
  note: {
    es: 'Gratis · Unos 10 minutos · Inicia sesión con tu cuenta de Google',
    en: 'Free · About 10 minutes · Sign in with your Google account',
  },
};

export default function ChallengesSection() {
  const { lang } = useLanguage();
  const text = (entry) => entry[lang] ?? entry.es;

  return (
    <section id="desafios" className="aura-section scroll-mt-20" aria-labelledby="challenges-heading">
      <div className="aura-container">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-aura-primary">
              <Gamepad2 size={18} aria-hidden="true" />
              {text(copy.eyebrow)}
            </p>
            <h2
              id="challenges-heading"
              className="mt-5 font-display text-3xl font-bold leading-tight text-aura-ink md:text-5xl"
            >
              {text(copy.title)}
            </h2>
            <p className="mt-6 text-lg leading-8 text-aura-muted">{text(copy.description)}</p>
            <a href={SITE_LINKS.professionalChallenges} className="aura-button-primary mt-8">
              {text(copy.cta)}
              <ArrowRight size={18} aria-hidden="true" />
            </a>
            <p className="mt-4 text-sm text-aura-muted">{text(copy.note)}</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {characters.map((character) => (
              <li
                key={character.name}
                className="flex items-center gap-4 rounded-2xl border border-aura-primary/15 bg-white p-4 shadow-sm"
              >
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-aura-primary/10 text-2xl"
                  aria-hidden="true"
                >
                  {character.emoji}
                </span>
                <div>
                  <p className="font-bold text-aura-ink">{character.name}</p>
                  <p className="text-sm leading-6 text-aura-muted">{text(character.role)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
