import type { SiteSectionRow, SkillGroupWithItems } from '@/lib/db/types';
import { renderPresetIcon } from '@/lib/utils/icons';

interface SkillsSectionProps {
  section: SiteSectionRow;
  groups: SkillGroupWithItems[];
}

export function SkillsSection({ section, groups }: SkillsSectionProps) {
  return (
    <section id="skills" className="section container">
      <div className="section__head">
        <span className="section__eyebrow">{section.eyebrow}</span>
        <h2 className="section__title" dangerouslySetInnerHTML={{ __html: section.title_html }} />
        {section.subtitle && <p className="section__lead">{section.subtitle}</p>}
      </div>

      <div className="grid grid--4">
        {groups.map((grp) => (
          <div key={grp.id} className="skill-card">
            <div className="skill-card__header">
              <div className="icon-box">{renderPresetIcon(grp.icon_key, 18)}</div>
              <h3>{grp.title}</h3>
            </div>
            <div className="chips">
              {grp.items.map((item) => (
                <span key={item.id}>{item.name}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
