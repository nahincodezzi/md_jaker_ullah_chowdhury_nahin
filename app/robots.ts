import type { MetadataRoute } from 'next';
import { serverEnv } from '@/lib/env';

export default function robots(): MetadataRoute.Robots {
  // Never mention ADMIN_PATH here so the secret path cannot be discovered via robots.txt
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${serverEnv.siteUrl}/sitemap.xml`,
  };
}
