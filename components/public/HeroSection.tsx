import Image from 'next/image';
import type { ActiveCvInfo, HeroContent, HeroStatRow } from '@/lib/db/types';
import { AnimatedCounter } from './AnimatedCounter';

interface HeroSectionProps {
  hero: HeroContent;
  stats: HeroStatRow[];
  activeCv: ActiveCvInfo | null;
}

export function HeroSection({ hero, stats, activeCv }: HeroSectionProps) {
  const cvHref = activeCv ? '/cv' : '#';
  const cvFilename = activeCv?.download_filename ?? 'CV.pdf';

  return (
    <section className="hero container">
      <div className="hero__grid">
        <div className="hero__content">
          <div className="hero__pills">
            <span className="pill pill--pass">
              <span className="radar-dot" aria-hidden="true" />
              {hero.experience_pill}
            </span>
            <span className="pill">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
                <circle cx="12" cy="9.5" r="2.5" />
              </svg>
              {hero.location_pill}
            </span>
          </div>

          <span className="hero__eyebrow">{hero.eyebrow}</span>
          <h1 className="hero__title">
            {hero.headline_prefix} <br />
            <span className="gradient-text">{hero.headline_highlight}</span>
          </h1>

          <p className="hero__subtitle" dangerouslySetInnerHTML={{ __html: hero.subtitle_html }} />

          <div className="hero__actions">
            <a href={hero.cta_primary_href} className="btn btn--primary">
              {hero.cta_primary_label}
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </a>
            <a href={cvHref} className="btn btn--ghost" download={cvFilename}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 4v11" />
                <path d="M7 10l5 5 5-5" />
                <path d="M5 20h14" />
              </svg>
              {hero.cta_cv_label}
            </a>
            <a href={hero.cta_secondary_href} className="btn btn--outline btn--sm">
              {hero.cta_secondary_label}
            </a>
          </div>

          <div className="hero__stats">
            {stats.map((stat) => (
              <div key={stat.id} className="stat-item">
                <span className={`stat-item__num${stat.is_highlight ? ' highlight' : ''}`}>
                  {stat.numeric_count !== null ? (
                    <>
                      <AnimatedCounter target={stat.numeric_count} />
                      {stat.suffix}
                    </>
                  ) : (
                    stat.value_text
                  )}
                </span>
                <span className="stat-item__label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="hero__visual">
          <div className="hero__card-frame">
            <Image
              src={hero.profile_image_url}
              alt={hero.profile_image_alt}
              className="hero__photo"
              width={682}
              height={1024}
              sizes="(max-width: 860px) 92vw, 380px"
              priority
              fetchPriority="high"
            />
            <div className="hero__photo-badge">
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{hero.release_status_label}</span>
              <span className="badge badge--pass">{hero.release_status_badge}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
