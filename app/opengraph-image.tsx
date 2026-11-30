import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export default function OGImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #0D0D0C 0%, #161614 100%)',
          fontFamily: 'system-ui, sans-serif',
          color: '#F4F1EA',
          padding: '60px',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            fontSize: '72px',
            fontWeight: 700,
            lineHeight: 1.1,
            textAlign: 'center',
            marginBottom: '24px',
            letterSpacing: '-0.02em',
          }}
        >
          Vatsal Chauhan
        </div>
        <div
          style={{
            fontSize: '28px',
            fontWeight: 400,
            color: '#A29E94',
            textAlign: 'center',
            maxWidth: '800px',
            lineHeight: 1.5,
          }}
        >
          Full Stack Developer &bull; AI/ML Enthusiast
        </div>
        <div
          style={{
            marginTop: '48px',
            display: 'flex',
            gap: '32px',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '18px',
              color: '#FF5A36',
              fontWeight: 500,
            }}
          >
            <span>🚀</span> Building the future
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '18px',
              color: '#A29E94',
              fontWeight: 500,
            }}
          >
            <span>💡</span> AI/ML powered
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: '48px',
            right: '60px',
            fontSize: '16px',
            color: '#4A4741',
            fontFamily: 'monospace',
          }}
        >
          vatsalchauhan.dev
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}