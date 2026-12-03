import type { ActiveCvInfo, FooterContent, FooterLinkRow } from '@/lib/db/types';

interface FooterSectionProps {
  footer: FooterContent;
  links: FooterLinkRow[];
  activeCv: ActiveCvInfo | null;
}

export function FooterSection({ footer, links, activeCv }: FooterSectionProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <span>
          &copy; <span id="year">{year}</span> {footer.copyright_owner} · {footer.role_title}
          {footer.tagline ? ` · ${footer.tagline}` : ''}
        </span>
        <div className="footer__links">
          {links.map((link) => {
            if (link.is_cv_download) {
              return (
                <a
                  key={link.id}
                  href={activeCv ? '/cv' : link.href}
                  download={activeCv?.download_filename ?? 'CV.pdf'}
                >
                  {link.label}
                </a>
              );
            }
            return (
              <a
                key={link.id}
                href={link.href}
                target={link.is_external ? '_blank' : undefined}
                rel={link.is_external ? 'noopener noreferrer' : undefined}
              >
                {link.label}
              </a>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
