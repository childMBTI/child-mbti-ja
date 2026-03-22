'use client';

export default function RelationshipMapError({ error, reset }) {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px', gap: '20px',
      fontFamily: "'Helvetica Neue', 'Hiragino Kaku Gothic ProN', sans-serif",
    }}>
      <div style={{ fontSize: '48px' }}>⚠️</div>
      <h2 style={{ color: 'white', fontSize: '20px', fontWeight: 700, margin: 0, textAlign: 'center' }}>
        ページの読み込みに失敗しました
      </h2>
      <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px', textAlign: 'center', maxWidth: '400px', lineHeight: 1.6 }}>
        {error?.message || 'エラーが発生しました。もう一度お試しください。'}
      </p>
      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          onClick={() => reset()}
          style={{
            background: 'linear-gradient(135deg, #667eea, #764ba2)',
            color: 'white', border: 'none', padding: '12px 28px',
            borderRadius: '12px', fontSize: '14px', fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          再試行
        </button>
        <button
          onClick={() => window.location.href = '/dashboard'}
          style={{
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.2)',
            color: 'white', padding: '12px 28px',
            borderRadius: '12px', fontSize: '14px', fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          ダッシュボードへ
        </button>
      </div>
    </div>
  );
}
