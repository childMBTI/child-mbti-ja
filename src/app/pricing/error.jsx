'use client';

export default function PricingError({ error, reset }) {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px', gap: '20px',
      fontFamily: "'Helvetica Neue', 'Hiragino Kaku Gothic ProN', sans-serif",
    }}>
      <div style={{ fontSize: '48px' }}>⚠️</div>
      <h2 style={{ color: 'white', fontSize: '20px', fontWeight: 700, margin: 0, textAlign: 'center' }}>
        ページの読み込みに失敗しました
      </h2>
      <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px', textAlign: 'center', maxWidth: '400px', lineHeight: 1.6 }}>
        {error?.message || 'エラーが発生しました。もう一度お試しください。'}
      </p>
      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          onClick={() => reset()}
          style={{
            background: 'rgba(255,255,255,0.2)',
            color: 'white', border: '1px solid rgba(255,255,255,0.3)',
            padding: '12px 28px', borderRadius: '12px',
            fontSize: '14px', fontWeight: 700, cursor: 'pointer',
          }}
        >
          再試行
        </button>
        <button
          onClick={() => window.location.href = '/'}
          style={{
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.2)',
            color: 'white', padding: '12px 28px',
            borderRadius: '12px', fontSize: '14px', fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          ホームへ戻る
        </button>
      </div>
    </div>
  );
}
