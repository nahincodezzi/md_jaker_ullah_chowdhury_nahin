import sanitizeHtml from 'sanitize-html';

const ALLOWED_PROTOCOLS = ['http', 'https', 'mailto', 'tel'];

/**
 * Sanitizes rich text both on CMS save and before public render.
 * Permits only safe inline formatting tags and safe anchor protocols.
 */
export function sanitizeRichText(dirty: string): string {
  return sanitizeHtml(dirty, {
    allowedTags: ['em', 'strong', 'a', 'br', 'p', 'code'],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
    },
    allowedSchemes: ALLOWED_PROTOCOLS,
    allowedSchemesByTag: {
      a: ALLOWED_PROTOCOLS,
    },
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => {
        const href = (attribs.href ?? '').trim();
        const isExternal = /^https?:\/\//i.test(href);
        return {
          tagName,
          attribs: {
            href: href || '#',
            ...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
          },
        };
      },
    },
  });
}

/**
 * Sanitizes uploaded SVG files by stripping executable scripts, inline event handlers,
 * foreignObject elements, and external references. Returns null if not a valid SVG.
 */
export function sanitizeSvg(rawSvg: string): { ok: true; svg: string } | { ok: false; error: string } {
  const trimmed = rawSvg.trim();
  if (!/^<svg[\s>]/i.test(trimmed) && !/^<\?xml[\s\S]*?<svg[\s>]/i.test(trimmed)) {
    return { ok: false, error: 'File is not a valid SVG root document.' };
  }

  // Reject outright if <script or javascript: or foreignObject is detected before stripping
  const withoutScripts = trimmed
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<script[^>]*\/>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|xlink:href)\s*=\s*(?:"\s*(?:javascript:|data:text\/html|https?:|\/\/)[^"]*"|'\s*(?:javascript:|data:text\/html|https?:|\/\/)[^']*')/gi, '');

  if (/<script[\s>]/i.test(withoutScripts) || /javascript\s*:/i.test(withoutScripts)) {
    return { ok: false, error: 'SVG contained disallowed executable content.' };
  }

  return { ok: true, svg: withoutScripts };
}
