'use client';

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="mn">
      <body
        style={{
          background: '#f4f1eb',
          color: '#292824',
          padding: '80px 24px',
          fontFamily: 'Arial, sans-serif',
        }}
      >
        <h1>Хуудсыг нээхэд алдаа гарлаа.</h1>
        <p>Хуудсыг дахин ачаална уу.</p>
        <button
          onClick={reset}
          style={{
            padding: '14px 22px',
            border: '1px solid #88745e',
            background: 'transparent',
            cursor: 'pointer',
          }}
        >
          Дахин оролдох
        </button>
      </body>
    </html>
  );
}
