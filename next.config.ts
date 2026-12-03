import type { NextConfig } from 'next';

const parsedSupabase = (() => {
  try {
    return process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL) : null;
  } catch {
    return null;
  }
})();

const isLocalSupabase = Boolean(
  parsedSupabase && (parsedSupabase.hostname === '127.0.0.1' || parsedSupabase.hostname === 'localhost')
);

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowLocalIP: isLocalSupabase,
    remotePatterns: [
      ...(parsedSupabase
        ? [
            {
              protocol: (parsedSupabase.protocol.replace(':', '') === 'http' ? 'http' : 'https') as 'http' | 'https',
              hostname: parsedSupabase.hostname,
              ...(parsedSupabase.port ? { port: parsedSupabase.port } : {}),
              pathname: '/storage/v1/object/public/**',
            },
          ]
        : []),
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  poweredByHeader: false,
};

export default nextConfig;
