import type { AboutCardRow, AboutContent, AboutFactRow, SiteSectionRow } from '@/lib/db/types';
import { renderPresetIcon } from '@/lib/utils/icons';

interface AboutSectionProps {
  section: SiteSectionRow;
  about: AboutContent;
  facts: AboutFactRow[];
  cards: AboutCardRow[];
}

export function AboutSection({ section, about, facts, cards }: AboutSectionProps) {
  return (
    <section id="about" className="section container">
      <div className="about__grid">
        <div className="about__text">
          <div className="section__head" style={{ marginBottom: 0 }}>
            <span className="section__eyebrow">{section.eyebrow}</span>
            <h2 className="section__title" dangerouslySetInnerHTML={{ __html: section.title_html }} />
          </div>
          {about.paragraphs_html.map((pHtml, idx) => (
            <p key={idx} dangerouslySetInnerHTML={{ __html: pHtml }} />
          ))}
        </div>

        <div className="about__facts">
          <span className="about__facts-title">{about.facts_title}</span>
          <dl>
            {facts.map((fact) => (
              <div key={fact.id} className="fact-row">
                <dt>{fact.label}</dt>
                <dd className={fact.is_accent && !fact.href ? 'accent-text' : undefined}>
                  {fact.href ? (
                    <a
                      href={fact.href}
                      className={fact.is_accent ? 'accent-text' : undefined}
                      style={{ fontWeight: 600 }}
                    >
                      {fact.value}
                    </a>
                  ) : (
                    fact.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="grid grid--4">
        {cards.map((card) => (
          <div key={card.id} className="card">
            <div className="icon-box">{renderPresetIcon(card.icon_key, 20)}</div>
            <h3>{card.title}</h3>
            <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>{card.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
