'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { RunnerScenarioWithLines, SiteSectionRow, TestRunnerContent } from '@/lib/db/types';

interface TestRunnerSectionProps {
  section: SiteSectionRow;
  runner: TestRunnerContent;
  scenarios: RunnerScenarioWithLines[];
}

export function TestRunnerSection({ section, runner, scenarios }: TestRunnerSectionProps) {
  const [activeKey, setActiveKey] = useState<string>(scenarios[0]?.suite_key ?? '');
  const [isRunning, setIsRunning] = useState(false);
  const [renderedCommand, setRenderedCommand] = useState<string>('');
  const [visibleLineCount, setVisibleLineCount] = useState<number>(0);
  const [cleared, setCleared] = useState(false);

  const termBodyRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const autoStartedRef = useRef(false);

  const activeScenario = scenarios.find((s) => s.suite_key === activeKey) ?? scenarios[0] ?? null;

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  const runScenario = useCallback(
    (scenario: RunnerScenarioWithLines | null) => {
      if (!scenario || isRunning) return;
      clearTimers();
      setCleared(false);
      setIsRunning(true);
      setRenderedCommand(scenario.command);
      setVisibleLineCount(0);

      const speed = scenario.typing_speed_ms || 220;
      if (scenario.lines.length === 0) {
        setIsRunning(false);
        return;
      }

      scenario.lines.forEach((_, idx) => {
        const id = window.setTimeout(() => {
          setVisibleLineCount(idx + 1);
          if (termBodyRef.current) {
            termBodyRef.current.scrollTop = termBodyRef.current.scrollHeight;
          }
          if (idx === scenario.lines.length - 1) {
            setIsRunning(false);
          }
        }, (idx + 1) * speed);
        timersRef.current.push(id);
      });
    },
    [isRunning]
  );

  useEffect(() => {
    const el = termBodyRef.current;
    if (!el || !activeScenario || autoStartedRef.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting && !autoStartedRef.current) {
            autoStartedRef.current = true;
            observer.disconnect();
            runScenario(activeScenario);
          }
        });
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lineClass = (type: 'info' | 'pass' | 'fail' | 'warn' | 'highlight') => {
    if (type === 'pass' || type === 'highlight') return 'term-pass';
    return 'term-info';
  };

  const lineStyle = (type: 'info' | 'pass' | 'fail' | 'warn' | 'highlight') => {
    if (type === 'highlight') return { fontWeight: 700 };
    if (type === 'fail') return { color: '#EF4444', fontWeight: 600 };
    if (type === 'warn') return { color: '#F59E0B', fontWeight: 600 };
    return undefined;
  };

  return (
    <section id="test-runner" className="test-runner-section container">
      <div className="section__head" style={{ marginBottom: '20px' }}>
        <span className="section__eyebrow">{section.eyebrow}</span>
        <h2 className="section__title" dangerouslySetInnerHTML={{ __html: section.title_html }} />
        {section.subtitle && <p className="section__lead">{section.subtitle}</p>}
      </div>

      <div className="terminal-box">
        <div className="terminal-header">
          <div className="terminal-dots">
            <span className="terminal-dot dot--red" />
            <span className="terminal-dot dot--yellow" />
            <span className="terminal-dot dot--green" />
          </div>
          <span className="terminal-title">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="4 17 10 11 4 5" />
              <line x1="12" y1="19" x2="20" y2="19" />
            </svg>
            {runner.prompt_label}
          </span>
          <span className="badge badge--pass" style={{ fontSize: '11px' }}>
            {runner.status_badge}
          </span>
        </div>

        <div className="terminal-tabs">
          {scenarios.map((sc) => (
            <button
              key={sc.id}
              type="button"
              className={`terminal-tab${activeScenario?.suite_key === sc.suite_key ? ' is-active' : ''}`}
              data-suite={sc.suite_key}
              onClick={() => {
                if (isRunning) return;
                setActiveKey(sc.suite_key);
                runScenario(sc);
              }}
            >
              {sc.tab_label}
            </button>
          ))}
        </div>

        <div className="terminal-body" id="terminalBody" ref={termBodyRef}>
          {cleared ? (
            <div className="term-line">
              <span className="term-prompt">$</span>
              <span className="term-info">Console cleared. Click &quot;{runner.run_button_label}&quot; to simulate live test execution.</span>
            </div>
          ) : (
            renderedCommand && (
              <>
                <div className="term-line">
                  <span className="term-prompt">$</span>
                  <span>{renderedCommand}</span>
                </div>
                {activeScenario?.lines.slice(0, visibleLineCount).map((line) => (
                  <div key={line.id} className="term-line">
                    <span className={lineClass(line.line_type)} style={lineStyle(line.line_type)}>
                      {line.text}
                    </span>
                  </div>
                ))}
              </>
            )
          )}
        </div>

        <div className="terminal-footer">
          <span className="terminal-hint">{runner.hint_text}</span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className="btn btn--outline btn--sm"
              id="clearTestBtn"
              onClick={() => {
                if (isRunning) return;
                setCleared(true);
                setRenderedCommand('');
                setVisibleLineCount(0);
              }}
            >
              {runner.clear_button_label}
            </button>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              id="runTestBtn"
              disabled={isRunning}
              onClick={() => runScenario(activeScenario)}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              {runner.run_button_label}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
