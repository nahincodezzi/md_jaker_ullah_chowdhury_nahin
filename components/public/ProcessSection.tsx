'use client';

import { useState } from 'react';
import type { SiteSectionRow, StlcStepRow } from '@/lib/db/types';

interface ProcessSectionProps {
  section: SiteSectionRow;
  steps: StlcStepRow[];
}

export function ProcessSection({ section, steps }: ProcessSectionProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const hasInteractiveDetails = steps.some((s) => Boolean(s.detail_text.trim()) || s.artifacts_json.length > 0);
  const activeStep = steps.find((s) => s.id === selectedId) ?? null;

  return (
    <section id="process" className="section container">
      <div className="section__head">
        <span className="section__eyebrow">{section.eyebrow}</span>
        <h2 className="section__title" dangerouslySetInnerHTML={{ __html: section.title_html }} />
        {section.subtitle && <p className="section__lead">{section.subtitle}</p>}
      </div>

      <div className="process-grid">
        {steps.map((step) => {
          const isOpen = selectedId === step.id;
          return (
            <div
              key={step.id}
              className="process-step"
              role={hasInteractiveDetails ? 'button' : undefined}
              tabIndex={hasInteractiveDetails ? 0 : undefined}
              aria-expanded={hasInteractiveDetails ? isOpen : undefined}
              style={hasInteractiveDetails ? { cursor: 'pointer' } : undefined}
              onClick={
                hasInteractiveDetails ? () => setSelectedId((prev) => (prev === step.id ? null : step.id)) : undefined
              }
              onKeyDown={
                hasInteractiveDetails
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId((prev) => (prev === step.id ? null : step.id));
                      }
                    }
                  : undefined
              }
            >
              <span className="process-step__num">{step.step_number}</span>
              <h3>{step.title}</h3>
              <p>{step.summary}</p>
            </div>
          );
        })}
      </div>

      {hasInteractiveDetails && activeStep && (activeStep.detail_text || activeStep.artifacts_json.length > 0) && (
        <div
          className="card"
          style={{ marginTop: '18px', borderColor: 'var(--border-accent)' }}
          aria-live="polite"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <strong>
              {activeStep.step_number} · {activeStep.title}
            </strong>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setSelectedId(null)}>
              Close
            </button>
          </div>
          {activeStep.detail_text && (
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '10px' }}>
              {activeStep.detail_text}
            </p>
          )}
          {activeStep.artifacts_json.length > 0 && (
            <div className="chips">
              {activeStep.artifacts_json.map((art, i) => (
                <span key={i}>{art}</span>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
