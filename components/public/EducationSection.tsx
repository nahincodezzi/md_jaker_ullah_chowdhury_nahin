import type { CertificationRow, EducationContent, EducationRow, LanguageRow } from '@/lib/db/types';
import { renderPresetIcon } from '@/lib/utils/icons';

interface EducationSectionProps {
  content: EducationContent;
  educationList: EducationRow[];
  certifications: CertificationRow[];
  languages: LanguageRow[];
}

export function EducationSection({
  content,
  educationList,
  certifications,
  languages,
}: EducationSectionProps) {
  return (
    <section id="education" className="section container">
      <div className="edu-cert-grid">
        <div>
          <div className="section__head" style={{ marginBottom: '20px' }}>
            <span className="section__eyebrow">{content.edu_eyebrow}</span>
            <h2 className="section__title" dangerouslySetInnerHTML={{ __html: content.edu_title_html }} />
          </div>
          <div className="edu-list">
            {educationList.map((edu) => (
              <div key={edu.id} className="edu-item">
                <div className="edu-item__left">
                  <div className="icon-box">{renderPresetIcon('graduation', 18)}</div>
                  <div className="edu-item__details">
                    <h3>{edu.degree}</h3>
                    <p>
                      {edu.institution}
                      {edu.year_label ? ` · ${edu.year_label}` : ''}
                    </p>
                  </div>
                </div>
                <span className={`badge badge--${edu.badge_variant}`}>{edu.result_badge}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="section__head" style={{ marginBottom: '20px' }}>
            <span className="section__eyebrow">{content.cert_eyebrow}</span>
            <h2 className="section__title" dangerouslySetInnerHTML={{ __html: content.cert_title_html }} />
          </div>
          <div className="cert-list">
            {certifications.map((cert) => (
              <div key={cert.id} className="cert-item">
                {renderPresetIcon('award', 18)}
                {cert.credential_url ? (
                  <a href={cert.credential_url} target="_blank" rel="noopener noreferrer">
                    {cert.name}
                  </a>
                ) : (
                  <span>
                    {cert.name}
                    {cert.issuer ? ` · ${cert.issuer}` : ''}
                    {cert.year_label ? ` (${cert.year_label})` : ''}
                  </span>
                )}
              </div>
            ))}
            {languages.length > 0 && (
              <div className="lang-item">
                <span className="mono" style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-muted)' }}>
                  {content.languages_label}
                </span>
                {languages.map((lang) => (
                  <span key={lang.id} className={`badge badge--${lang.badge_variant}`}>
                    {lang.name} ({lang.proficiency})
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
