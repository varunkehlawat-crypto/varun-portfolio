import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Varun Kehlawat — Full-Stack Developer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #070A14 0%, #0D142C 60%, #161032 100%)',
          color: '#EAF0FF',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '22px',
            color: '#35E4FF',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            fontWeight: 700,
          }}
        >
          <span>Portfolio</span>
          <span style={{ color: '#5C688C' }}>•</span>
          <span>Delhi, India</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            style={{
              fontSize: '76px',
              fontWeight: 900,
              letterSpacing: '-0.03em',
              lineHeight: 1.05,
              color: '#EAF0FF',
            }}
          >
            Varun Kehlawat
          </div>
          <div
            style={{
              fontSize: '34px',
              fontWeight: 600,
              color: '#35E4FF',
            }}
          >
            Full-Stack Developer · BCA (AI &amp; DS)
          </div>
          <div
            style={{
              fontSize: '24px',
              color: '#96A2C6',
              maxWidth: '900px',
              lineHeight: 1.4,
            }}
          >
            React · Next.js · TypeScript · Node.js · Express · MongoDB · Supabase
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(150,162,198,0.2)',
            paddingTop: '24px',
            fontSize: '20px',
            color: '#96A2C6',
          }}
        >
          <span>varun-portfolio-indol.vercel.app</span>
          <span style={{ color: '#A277FF' }}>github.com/varunkehlawat-crypto</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
