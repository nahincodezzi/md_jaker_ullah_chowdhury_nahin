import Link from 'next/link';

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '24px',
        backgroundColor: '#0C111C',
        color: '#F8FAFC',
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      <div style={{ textAlign: 'center', maxWidth: '460px' }}>
        <p
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '13px',
            color: '#34D399',
            marginBottom: '10px',
            letterSpacing: '0.08em',
          }}
        >
          404 · NOT FOUND
        </p>
        <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '12px' }}>Page not found</h1>
        <p style={{ color: '#94A3B8', fontSize: '15px', lineHeight: 1.6, marginBottom: '24px' }}>
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
            borderRadius: '10px',
            backgroundColor: '#10B981',
            color: '#FFFFFF',
            fontWeight: 600,
            fontSize: '14px',
            textDecoration: 'none',
          }}
        >
          Return to Portfolio
        </Link>
      </div>
    </main>
  );
}
