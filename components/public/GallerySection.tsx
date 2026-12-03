'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ArtifactsContent, GalleryItemView, SiteSectionRow } from '@/lib/db/types';

interface GallerySectionProps {
  section: SiteSectionRow;
  artifacts: ArtifactsContent;
  items: GalleryItemView[];
}

interface LightboxSlide {
  src: string;
  alt: string;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function GallerySection({ section, artifacts, items }: GallerySectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isGrid, setIsGrid] = useState(false);
  const [isFading, setIsFading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [lbOpen, setLbOpen] = useState(false);
  const [lbSlides, setLbSlides] = useState<LightboxSlide[]>([]);
  const [lbIndex, setLbIndex] = useState(0);
  const [lbFromGallery, setLbFromGallery] = useState(true);

  const safeActiveIndex = items.length > 0 ? activeIndex % items.length : 0;
  const currentItem = items[safeActiveIndex] ?? null;

  const showArtifact = useCallback(
    (nextIdx: number) => {
      if (items.length === 0) return;
      const target = ((nextIdx % items.length) + items.length) % items.length;
      setIsFading(true);
      window.setTimeout(() => {
        setActiveIndex(target);
        setIsFading(false);
      }, 150);
    },
    [items.length]
  );

  const openGalleryLightbox = (index: number) => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    setLbSlides(
      items.map((it) => ({
        src: isLight ? it.light_url || it.dark_url : it.dark_url,
        alt: it.title_alt,
      }))
    );
    setLbIndex(index);
    setLbFromGallery(true);
    setLbOpen(true);
    document.body.classList.add('is-locked');
  };

  const closeLightbox = () => {
    setLbOpen(false);
    const pm = document.getElementById('projectModal');
    if (!pm || pm.hasAttribute('hidden')) {
      document.body.classList.remove('is-locked');
    }
  };

  useEffect(() => {
    const onThemeChange = (ev: Event) => {
      if (!lbOpen || !lbFromGallery) return;
      const custom = ev as CustomEvent<{ theme: 'dark' | 'light' }>;
      const isLight = custom.detail?.theme === 'light';
      setLbSlides(
        items.map((it) => ({
          src: isLight ? it.light_url || it.dark_url : it.dark_url,
          alt: it.title_alt,
        }))
      );
    };

    const onCustomOpen = (ev: Event) => {
      const custom = ev as CustomEvent<{ items: LightboxSlide[]; index: number }>;
      if (!custom.detail?.items?.length) return;
      setLbSlides(custom.detail.items);
      setLbIndex(custom.detail.index ?? 0);
      setLbFromGallery(false);
      setLbOpen(true);
      document.body.classList.add('is-locked');
    };

    window.addEventListener('portfolio:theme-change', onThemeChange);
    window.addEventListener('portfolio:open-lightbox', onCustomOpen);
    return () => {
      window.removeEventListener('portfolio:theme-change', onThemeChange);
      window.removeEventListener('portfolio:open-lightbox', onCustomOpen);
    };
  }, [lbOpen, lbFromGallery, items]);

  useEffect(() => {
    if (!lbOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (lbSlides.length > 1) {
        if (e.key === 'ArrowRight') setLbIndex((prev) => (prev + 1) % lbSlides.length);
        if (e.key === 'ArrowLeft') setLbIndex((prev) => (prev - 1 + lbSlides.length) % lbSlides.length);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [lbOpen, lbSlides.length]);

  useEffect(() => {
    if (
      !artifacts.autoplay_enabled ||
      isGrid ||
      lbOpen ||
      isHovered ||
      items.length <= 1 ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      showArtifact(safeActiveIndex + 1);
    }, artifacts.autoplay_interval_ms || 6000);
    return () => window.clearInterval(timer);
  }, [artifacts.autoplay_enabled, artifacts.autoplay_interval_ms, isGrid, lbOpen, isHovered, items.length, safeActiveIndex, showArtifact]);

  const activeLbSlide = lbSlides[lbIndex] ?? null;

  return (
    <>
      <section id="artifacts" className="section container">
        <div className="section__head section__head--row">
          <div>
            <span className="section__eyebrow">{section.eyebrow}</span>
            <h2 className="section__title" dangerouslySetInnerHTML={{ __html: section.title_html }} />
            {section.subtitle && <p className="section__lead">{section.subtitle}</p>}
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            id="viewToggle"
            aria-pressed={isGrid}
            onClick={() => setIsGrid((prev) => !prev)}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
            <span>{isGrid ? 'Slider view' : 'Grid view'}</span>
          </button>
        </div>

        <div
          className={`gallery-box${isGrid ? ' is-grid' : ''}`}
          id="galleryRoot"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {currentItem && (
            <div className="gallery-stage">
              <img
                className={`gallery-stage__img gallery-img-dark${isFading ? ' is-fading' : ''}`}
                id="galleryMainDark"
                src={currentItem.dark_url}
                alt={currentItem.title_alt}
                onClick={() => openGalleryLightbox(safeActiveIndex)}
              />
              <img
                className={`gallery-stage__img gallery-img-light${isFading ? ' is-fading' : ''}`}
                id="galleryMainLight"
                src={currentItem.light_url || currentItem.dark_url}
                alt={currentItem.title_alt}
                onClick={() => openGalleryLightbox(safeActiveIndex)}
              />
              <span className="gallery-stage__counter" id="galleryCounter">
                {pad(safeActiveIndex + 1)} / {pad(items.length)}
              </span>
              <div className="gallery-stage__controls">
                <button
                  type="button"
                  className="control-btn"
                  id="galleryPrev"
                  aria-label="Previous artifact"
                  onClick={() => showArtifact(safeActiveIndex - 1)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="control-btn"
                  id="galleryNext"
                  aria-label="Next artifact"
                  onClick={() => showArtifact(safeActiveIndex + 1)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          <div className="gallery-thumbs" id="galleryThumbs">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className={`gallery-thumb-item${idx === safeActiveIndex ? ' is-active' : ''}`}
                data-index={idx}
                onClick={() => {
                  if (isGrid) openGalleryLightbox(idx);
                  else showArtifact(idx);
                }}
              >
                <img className="gallery-img-dark" src={item.dark_url} alt={item.title_alt} />
                <img className="gallery-img-light" src={item.light_url || item.dark_url} alt={item.title_alt} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <div
        className="lightbox"
        id="lightbox"
        role="dialog"
        aria-modal="true"
        aria-label="Image viewer"
        hidden={!lbOpen}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeLightbox();
        }}
      >
        <button type="button" className="lightbox__close" id="lightboxClose" aria-label="Close lightbox" onClick={closeLightbox}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
        <button
          type="button"
          className="lightbox__nav lightbox__nav--prev"
          id="lightboxPrev"
          aria-label="Previous image"
          hidden={lbSlides.length <= 1}
          onClick={() => setLbIndex((prev) => (prev - 1 + lbSlides.length) % lbSlides.length)}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        {activeLbSlide && (
          <figure className="lightbox__figure">
            <img id="lightboxImg" src={activeLbSlide.src} alt={activeLbSlide.alt} />
            <figcaption className="lightbox__caption" id="lightboxCaption">
              {activeLbSlide.alt} ({pad(lbIndex + 1)} / {pad(lbSlides.length)})
            </figcaption>
          </figure>
        )}
        <button
          type="button"
          className="lightbox__nav lightbox__nav--next"
          id="lightboxNext"
          aria-label="Next image"
          hidden={lbSlides.length <= 1}
          onClick={() => setLbIndex((prev) => (prev + 1) % lbSlides.length)}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
    </>
  );
}
