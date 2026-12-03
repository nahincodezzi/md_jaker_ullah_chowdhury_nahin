'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { ProjectCategoryRow, ProjectRow, SiteSectionRow, WorkContent } from '@/lib/db/types';
import { computeProjectFilterStats } from '@/lib/utils/counts';

interface ProjectsSectionProps {
  section: SiteSectionRow;
  work: WorkContent;
  categories: ProjectCategoryRow[];
  projects: ProjectRow[];
}

export function ProjectsSection({ section, work, categories, projects }: ProjectsSectionProps) {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [modalProjectId, setModalProjectId] = useState<string | null>(null);
  const [activeScreenshotIdx, setActiveScreenshotIdx] = useState(0);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const filterStats = useMemo(
    () =>
      computeProjectFilterStats(
        categories.map((c) => ({ key: c.key, label: c.label, summaryLabel: c.summary_label })),
        projects,
        work.all_filter_label || 'All Projects'
      ),
    [categories, projects, work.all_filter_label]
  );

  const visibleFiltered = useMemo(
    () => projects.filter((p) => activeFilter === 'all' || p.category_key === activeFilter),
    [projects, activeFilter]
  );

  const activeModalProject = useMemo(
    () => projects.find((p) => p.id === modalProjectId) ?? null,
    [projects, modalProjectId]
  );

  const openModal = (proj: ProjectRow) => {
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    setActiveScreenshotIdx(0);
    setModalProjectId(proj.id);
    document.body.classList.add('is-locked');
  };

  const closeModal = () => {
    setModalProjectId(null);
    const lb = document.getElementById('lightbox');
    if (!lb || lb.hasAttribute('hidden')) {
      document.body.classList.remove('is-locked');
    }
    returnFocusRef.current?.focus();
  };

  const stepModal = (dir: -1 | 1) => {
    if (!activeModalProject) return;
    const list = visibleFiltered.length > 0 ? visibleFiltered : projects;
    const idx = list.findIndex((p) => p.id === activeModalProject.id);
    const nextIdx = (idx + dir + list.length) % list.length;
    const nextProj = list[nextIdx];
    if (nextProj) {
      setActiveScreenshotIdx(0);
      setModalProjectId(nextProj.id);
    }
  };

  useEffect(() => {
    if (modalProjectId) {
      closeBtnRef.current?.focus();
    }
  }, [modalProjectId]);

  useEffect(() => {
    if (!modalProjectId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const lb = document.getElementById('lightbox');
        if (!lb || lb.hasAttribute('hidden')) {
          closeModal();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [modalProjectId]);

  const subtitleText = section.subtitle || filterStats.summaryText;

  return (
    <>
      <section id="work" className="section container">
        <div className="section__head">
          <span className="section__eyebrow">{section.eyebrow}</span>
          <h2 className="section__title" dangerouslySetInnerHTML={{ __html: section.title_html }} />
          <p className="section__lead">{subtitleText}</p>
        </div>

        <div className="filters" role="tablist" aria-label="Project category filters">
          {filterStats.tabs.map((tab) => {
            const isSelected = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                className={`filter-btn${isSelected ? ' is-active' : ''}`}
                role="tab"
                aria-selected={isSelected}
                data-filter={tab.key}
                onClick={() => setActiveFilter(tab.key)}
              >
                {tab.displayLabel}
              </button>
            );
          })}
        </div>

        <div className="projects-grid">
          {projects.map((proj) => {
            const isHidden = activeFilter !== 'all' && proj.category_key !== activeFilter;
            if (proj.is_featured) {
              return (
                <article
                  key={proj.id}
                  className={`project-card project-card--featured${isHidden ? ' is-hidden' : ''}`}
                  data-category={proj.category_key}
                  data-org={proj.organization}
                >
                  <div className="featured-body">
                    <div className="featured-top">
                      <span className={`badge badge--${proj.badge_variant}`}>{proj.badge_text}</span>
                      {proj.secondary_badge_text && (
                        <span className={`badge badge--${proj.secondary_badge_variant || 'cyan'}`}>
                          {proj.secondary_badge_text}
                        </span>
                      )}
                    </div>
                    <h3 className="featured-title">{proj.title}</h3>
                    <p className="featured-stack">{proj.subtitle}</p>
                    <ul className="checks">
                      {proj.bullets_json.map((b, i) => (
                        <li key={i} dangerouslySetInnerHTML={{ __html: b }} />
                      ))}
                    </ul>
                    <div className="project-card__actions">
                      <button
                        type="button"
                        className="btn btn--primary btn--sm project__open"
                        onClick={() => openModal(proj)}
                      >
                        {proj.cta_label}
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                      </button>
                      {proj.external_url && proj.external_label && (
                        <a
                          href={proj.external_url}
                          className="btn btn--ghost btn--sm"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {proj.external_label}
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="featured-terminal" aria-label={`${proj.title} Details`}>
                    <div className="featured-terminal-head">
                      <span>{proj.terminal_title || proj.slug}</span>
                      {proj.terminal_badge && <span className="badge badge--pass">{proj.terminal_badge}</span>}
                    </div>
                    {proj.terminal_command && <div style={{ color: '#38BDF8' }}>{proj.terminal_command}</div>}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {proj.terminal_rows_json.map((row, idx) => (
                        <div key={idx}>
                          <span className="code-key">{row.key}</span>
                          {row.value}
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              );
            }

            return (
              <article
                key={proj.id}
                className={`project-card${isHidden ? ' is-hidden' : ''}`}
                data-category={proj.category_key}
                data-org={proj.organization}
              >
                <div className="project-card__top">
                  <span className="mono mono-label" style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                    {proj.code}
                  </span>
                  <span className={`badge badge--${proj.badge_variant}`}>{proj.badge_text}</span>
                </div>
                <div className="project-card__title">
                  <h3>{proj.title}</h3>
                  <p>{proj.subtitle}</p>
                </div>
                <ul className="checks checks--sm">
                  {proj.bullets_json.map((b, i) => (
                    <li key={i} dangerouslySetInnerHTML={{ __html: b }} />
                  ))}
                </ul>
                <div className="project-card__actions">
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm project__open"
                    onClick={() => openModal(proj)}
                  >
                    {proj.cta_label}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {work.footnote_html && (
          <p
            className="mono"
            style={{ marginTop: '20px', fontSize: '12.5px', color: 'var(--text-muted)', textAlign: 'center' }}
            dangerouslySetInnerHTML={{ __html: work.footnote_html }}
          />
        )}
      </section>

      <div
        className="pmodal"
        id="projectModal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pmTitle"
        hidden={!activeModalProject}
      >
        <div className="pmodal__backdrop" onClick={closeModal} aria-label="Close project modal" />
        {activeModalProject && (
          <div className="pmodal__panel">
            <header className="pmodal__head">
              <div className="pmodal__heading">
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <span className="mono-label badge badge--pass" id="pmId">
                    {activeModalProject.code || 'PRJ'}
                  </span>
                  <span className="badge badge--cyan" id="pmCat">
                    {activeModalProject.badge_text}
                  </span>
                </div>
                <h2 id="pmTitle" style={{ fontSize: '22px' }}>
                  {activeModalProject.title}
                </h2>
                <p id="pmType" style={{ color: 'var(--text-muted)', fontSize: '13.5px' }}>
                  {activeModalProject.subtitle} · {activeModalProject.organization}
                </p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                className="pmodal__close"
                onClick={closeModal}
                aria-label="Close details"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </header>

            <div className="pmodal__body">
              <div className="pmodal__info">
                <div>
                  <span className="section__eyebrow" style={{ fontSize: '11.5px' }}>
                    PROJECT OVERVIEW
                  </span>
                  <p
                    id="pmOverview"
                    style={{
                      marginTop: '6px',
                      fontSize: '14.5px',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.65,
                    }}
                  >
                    {activeModalProject.modal_overview}
                  </p>
                </div>
                <div>
                  <span className="section__eyebrow" style={{ fontSize: '11.5px' }}>
                    TESTING PERFORMED
                  </span>
                  <div className="chips" id="pmTesting" style={{ marginTop: '6px' }}>
                    {activeModalProject.modal_testing_json.map((t, i) => (
                      <span key={i}>{t}</span>
                    ))}
                  </div>
                </div>
                {activeModalProject.modal_tools_json.length > 0 && (
                  <div id="pmToolsBlock">
                    <span className="section__eyebrow" style={{ fontSize: '11.5px' }}>
                      TOOLS &amp; FRAMEWORKS
                    </span>
                    <div className="chips" id="pmTools" style={{ marginTop: '6px' }}>
                      {activeModalProject.modal_tools_json.map((t, i) => (
                        <span key={i}>{t}</span>
                      ))}
                    </div>
                  </div>
                )}

                {activeModalProject.screenshots.length > 0 && (
                  <div style={{ marginTop: '8px' }}>
                    <span className="section__eyebrow" style={{ fontSize: '11.5px' }}>
                      SCREENSHOTS ({activeModalProject.screenshots.length})
                    </span>
                    <div style={{ marginTop: '8px' }}>
                      {(() => {
                        const activeShot =
                          activeModalProject.screenshots[activeScreenshotIdx] ?? activeModalProject.screenshots[0];
                        if (!activeShot) return null;
                        return (
                          <>
                            <img
                              src={activeShot.url}
                              alt={activeShot.alt || activeShot.caption}
                              style={{
                                width: '100%',
                                maxHeight: '280px',
                                objectFit: 'cover',
                                borderRadius: '8px',
                                border: '1px solid var(--border)',
                                cursor: 'zoom-in',
                              }}
                              onClick={() => {
                                window.dispatchEvent(
                                  new CustomEvent('portfolio:open-lightbox', {
                                    detail: {
                                      items: activeModalProject.screenshots.map((s) => ({
                                        src: s.url,
                                        alt: s.caption || s.alt,
                                      })),
                                      index: activeScreenshotIdx,
                                    },
                                  })
                                );
                              }}
                            />
                            {activeShot.caption && (
                              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
                                {activeShot.caption}
                              </p>
                            )}
                            {activeModalProject.screenshots.length > 1 && (
                              <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                                {activeModalProject.screenshots.map((shot, idx) => (
                                  <button
                                    key={shot.id}
                                    type="button"
                                    onClick={() => setActiveScreenshotIdx(idx)}
                                    style={{
                                      padding: 0,
                                      borderRadius: '6px',
                                      overflow: 'hidden',
                                      border:
                                        idx === activeScreenshotIdx
                                          ? '2px solid var(--accent)'
                                          : '1px solid var(--border)',
                                    }}
                                  >
                                    <img
                                      src={shot.url}
                                      alt={shot.alt}
                                      style={{ width: '72px', height: '48px', objectFit: 'cover' }}
                                    />
                                  </button>
                                ))}
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="pmodal__points">
              <span className="section__eyebrow" style={{ fontSize: '11.5px' }}>
                KEY VALIDATION SCENARIOS
              </span>
              <ul className="checks" id="pmPoints" style={{ marginTop: '6px' }}>
                {activeModalProject.modal_points_json.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </div>

            <footer className="pmodal__foot">
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" className="btn btn--ghost btn--sm" id="pmPrev" onClick={() => stepModal(-1)}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                  Previous
                </button>
                <button type="button" className="btn btn--ghost btn--sm" id="pmNext" onClick={() => stepModal(1)}>
                  Next
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              </div>
              {activeModalProject.external_url && (
                <a
                  className="btn btn--primary btn--sm"
                  id="pmLink"
                  href={activeModalProject.external_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View on GitHub →
                </a>
              )}
            </footer>
          </div>
        )}
      </div>
    </>
  );
}
