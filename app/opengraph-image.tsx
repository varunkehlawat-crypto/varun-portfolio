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
          background: 'radial-gradient(circle at 82% 45%, rgba(232,85,46,0.22) 0%, #070707 58%)',
          color: '#F4F1EA',
          fontFamily: 'Georgia, serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '20px',
            color: '#E8552E',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            fontFamily: 'system-ui, sans-serif',
            fontWeight: 600,
          }}
        >
          <span>Full-Stack Developer</span>
          <span style={{ color: '#35322F' }}>•</span>
          <span style={{ color: '#8E8880' }}>Delhi, India</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            style={{
              fontSize: '84px',
              fontWeight: 400,
              letterSpacing: '-0.03em',
              lineHeight: 1.02,
              color: '#F4F1EA',
            }}
          >
            Varun Kehlawat
          </div>
          <div
            style={{
              fontSize: '32px',
              fontWeight: 400,
              fontStyle: 'italic',
              color: '#E8552E',
            }}
          >
            BCA (AI &amp; DS) · K.R. Mangalam University (2025–2028)
          </div>
          <div
            style={{
              fontSize: '22px',
              color: '#8E8880',
              fontFamily: 'system-ui, sans-serif',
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
            borderTop: '1px solid rgba(244,241,234,0.12)',
            paddingTop: '24px',
            fontSize: '18px',
            fontFamily: 'system-ui, sans-serif',
            color: '#8E8880',
          }}
        >
          <span>varun-portfolio-indol.vercel.app</span>
          <span style={{ color: '#F4F1EA' }}>github.com/varunkehlawat-crypto</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
