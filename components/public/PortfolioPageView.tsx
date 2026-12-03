import type { PortfolioSnapshot, SiteSectionRow } from '@/lib/db/types';
import { AboutSection } from './AboutSection';
import { ContactSection } from './ContactSection';
import { EducationSection } from './EducationSection';
import { ExperienceSection } from './ExperienceSection';
import { FooterSection } from './FooterSection';
import { GallerySection } from './GallerySection';
import { HeaderNav } from './HeaderNav';
import { HeroSection } from './HeroSection';
import { MotionBackground } from './MotionBackground';
import { ProcessSection } from './ProcessSection';
import { ProjectsSection } from './ProjectsSection';
import { SkillsSection } from './SkillsSection';
import { TestRunnerSection } from './TestRunnerSection';
import { ToolsBarSection } from './ToolsBarSection';

interface PortfolioPageViewProps {
  snapshot: PortfolioSnapshot;
  isPreview?: boolean;
}

export function PortfolioPageView({ snapshot, isPreview = false }: PortfolioPageViewProps) {
  const byKey = new Map<string, SiteSectionRow>(snapshot.sections.map((s) => [s.section_key, s]));

  const renderSection = (section: SiteSectionRow) => {
    switch (section.section_key) {
      case 'hero':
        return <HeroSection key={section.id} hero={snapshot.hero} stats={snapshot.heroStats} activeCv={snapshot.activeCv} />;
      case 'tools_bar':
        return <ToolsBarSection key={section.id} label={snapshot.toolsBarLabel} items={snapshot.toolsBarItems} />;
      case 'about':
        return <AboutSection key={section.id} section={section} about={snapshot.about} facts={snapshot.aboutFacts} cards={snapshot.aboutCards} />;
      case 'process':
        return <ProcessSection key={section.id} section={section} steps={snapshot.stlcSteps} />;
      case 'skills':
        return <SkillsSection key={section.id} section={section} groups={snapshot.skillGroups} />;
      case 'experience':
        return <ExperienceSection key={section.id} section={section} experiences={snapshot.experiences} />;
      case 'work':
        return (
          <ProjectsSection
            key={section.id}
            section={section}
            work={snapshot.work}
            categories={snapshot.projectCategories}
            projects={snapshot.projects}
          />
        );
      case 'test_runner':
        return (
          <TestRunnerSection
            key={section.id}
            section={section}
            runner={snapshot.testRunner}
            scenarios={snapshot.runnerScenarios}
          />
        );
      case 'artifacts':
        return (
          <GallerySection
            key={section.id}
            section={section}
            artifacts={snapshot.artifacts}
            items={snapshot.galleryItems}
          />
        );
      case 'education':
        return (
          <EducationSection
            key={section.id}
            content={snapshot.educationContent}
            educationList={snapshot.educationList}
            certifications={snapshot.certifications}
            languages={snapshot.languages}
          />
        );
      case 'contact':
        return <ContactSection key={section.id} section={section} contact={snapshot.contact} cards={snapshot.contactCards} />;
      default:
        return null;
    }
  };

  const headerSection = byKey.get('header');
  const footerSection = byKey.get('footer');
  const mainSections = snapshot.sections.filter(
    (s) => s.is_visible && !['site_settings', 'header', 'footer'].includes(s.section_key)
  );

  return (
    <>
      <MotionBackground
        enabled={snapshot.siteSettings.motion_bg_enabled}
        tokens={snapshot.siteSettings.motion_bg_tokens}
      />

      {isPreview && (
        <div
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 200,
            background: '#0F766E',
            color: '#FFFFFF',
            padding: '8px 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          <span>DRAFT PREVIEW MODE — Only visible to authenticated admin</span>
          <form action="/api/preview/exit" method="POST">
            <button
              type="submit"
              style={{
                background: '#FFFFFF',
                color: '#0F172A',
                padding: '4px 12px',
                borderRadius: '6px',
                fontWeight: 600,
                fontSize: '12px',
              }}
            >
              Exit Preview
            </button>
          </form>
        </div>
      )}

      {headerSection?.is_visible && (
        <HeaderNav
          header={snapshot.header}
          navItems={snapshot.navItems}
          siteSettings={snapshot.siteSettings}
          activeCv={snapshot.activeCv}
        />
      )}

      <main id="top">{mainSections.map((sec) => renderSection(sec))}</main>

      {footerSection?.is_visible && (
        <FooterSection footer={snapshot.footer} links={snapshot.footerLinks} activeCv={snapshot.activeCv} />
      )}
    </>
  );
}
