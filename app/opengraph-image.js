import { ImageResponse } from 'next/og';

export const alt = 'NatioNotice — Job Circulars, Notices & Deadlines Bangladesh';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: '#f6f5f0',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          borderTop: '14px solid #0b4f3a',
          fontFamily: 'Georgia, serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 28, color: '#5a625d', fontFamily: 'sans-serif' }}>
          Bangladesh Job Circulars, Notices & Deadlines
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', fontSize: 96, fontWeight: 700, color: '#0b4f3a', lineHeight: 1.05 }}>
            Natio
            <span style={{ color: '#b4232c' }}>Notice</span>
          </div>
          <div style={{ fontSize: 34, color: '#2b322e', maxWidth: 920, lineHeight: 1.35, fontFamily: 'sans-serif' }}>
            Government, Bank, NGO, Teaching & Defense job circulars with clear application deadlines.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: 24,
            borderTop: '2px solid #dedad0',
            fontSize: 24,
            color: '#5a625d',
            fontFamily: 'sans-serif',
          }}
        >
          <span>NatioNotice Bangladesh</span>
          <span style={{ color: '#0b4f3a', fontWeight: 600 }}>ahmedzarir.dev</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
