'use client';

import { useState } from 'react';
import type { ContactCardRow, ContactContent, SiteSectionRow } from '@/lib/db/types';
import { renderPresetIcon } from '@/lib/utils/icons';

interface ContactSectionProps {
  section: SiteSectionRow;
  contact: ContactContent;
  cards: ContactCardRow[];
}

export function ContactSection({ section, contact, cards }: ContactSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyClick = async (card: ContactCardRow, e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!card.enable_copy || !card.copy_value) return;
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (card.card_type !== 'phone' || !isMobile) {
      e.preventDefault();
    }
    try {
      await navigator.clipboard.writeText(card.copy_value);
      setCopiedId(card.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === card.id ? null : prev));
      }, 2000);
    } catch {
      if (card.href && (card.card_type !== 'phone' || !isMobile)) {
        window.location.assign(card.href);
      }
    }
  };

  const cardIcon = (type: ContactCardRow['card_type']) => {
    if (type === 'phone') return renderPresetIcon('phone', 18);
    if (type === 'email') return renderPresetIcon('mail', 18);
    if (type === 'github') return renderPresetIcon('git', 18);
    if (type === 'location') return renderPresetIcon('mapPin', 18);
    return renderPresetIcon('code', 18);
  };

  const availabilityBadgeStyle =
    contact.availability_status === 'Available'
      ? 'badge badge--pass'
      : contact.availability_status === 'Busy'
        ? 'badge badge--cyan'
        : 'badge';

  return (
    <section id="contact" className="section container">
      <div className="contact-banner">
        <div className="contact-text">
          <span className="section__eyebrow">{section.eyebrow}</span>
          <h2>{contact.heading}</h2>
          <p dangerouslySetInnerHTML={{ __html: contact.lead_html }} />
        </div>

        <div className="contact-links">
          {cards.map((card) => {
            const isCopied = copiedId === card.id;
            const statusText =
              card.card_type === 'location' ? contact.availability_status || card.status_badge : card.status_badge;

            const inner = (
              <>
                <div className="contact-card__main">
                  <div className="icon-box">{cardIcon(card.card_type)}</div>
                  <div className="contact-card__meta">
                    <small>{card.label}</small>
                    <strong>{card.card_type === 'location' ? contact.location_label || card.value : card.value}</strong>
                  </div>
                </div>
                {card.enable_copy && (
                  <span
                    className="copy-badge"
                    style={isCopied ? { background: '#10B981', color: '#FFFFFF' } : undefined}
                  >
                    {isCopied ? 'Copied!' : 'Click to copy'}
                  </span>
                )}
                {card.is_external && !card.enable_copy && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                )}
                {statusText && <span className={availabilityBadgeStyle}>{statusText}</span>}
              </>
            );

            if (!card.href) {
              return (
                <div key={card.id} className="contact-card" style={{ cursor: 'default' }}>
                  {inner}
                </div>
              );
            }

            return (
              <a
                key={card.id}
                href={card.href}
                className="contact-card"
                target={card.is_external ? '_blank' : undefined}
                rel={card.is_external ? 'noopener noreferrer' : undefined}
                onClick={card.enable_copy ? (e) => handleCopyClick(card, e) : undefined}
              >
                {inner}
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
