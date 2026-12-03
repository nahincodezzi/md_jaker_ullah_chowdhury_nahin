import type { ExperienceRow, SiteSectionRow } from '@/lib/db/types';

interface ExperienceSectionProps {
  section: SiteSectionRow;
  experiences: ExperienceRow[];
}

export function ExperienceSection({ section, experiences }: ExperienceSectionProps) {
  return (
    <section id="experience" className="section container">
      <div className="section__head">
        <span className="section__eyebrow">{section.eyebrow}</span>
        <h2 className="section__title" dangerouslySetInnerHTML={{ __html: section.title_html }} />
      </div>

      <div className="timeline">
        {experiences.map((exp) => {
          const companyDisplay = exp.company_note ? `${exp.company} (${exp.company_note})` : exp.company;
          const companyMeta = exp.location ? `${companyDisplay} · ${exp.location}` : companyDisplay;
          return (
            <div
              key={exp.id}
              className={`timeline__item${exp.is_current ? ' timeline__item--current' : ''}`}
            >
              <div className="timeline__top">
                <div className="timeline__role-group">
                  <div className="timeline__role-title">
                    <h3>{exp.role_title}</h3>
                    {exp.is_current && <span className="badge badge--pass">Current Role</span>}
                  </div>
                  <p className="timeline__company">{companyMeta}</p>
                </div>
                <span className="date-tag">
                  {exp.start_date} — {exp.end_date}
                </span>
              </div>
              <ul className="checks">
                {exp.bullets_json.map((bullet, idx) => (
                  <li key={idx} dangerouslySetInnerHTML={{ __html: bullet }} />
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
