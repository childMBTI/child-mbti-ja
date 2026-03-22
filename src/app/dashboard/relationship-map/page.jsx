'use client';

import { Suspense } from 'react';
import RelationshipMapContent from './components/RelationshipMapContent';

export default function RelationshipMapPage() {
  return (
    <Suspense fallback={
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div style={{
          width: 56, height: 56,
          border: '3px solid rgba(255,255,255,0.3)',
          borderTop: '3px solid white',
          borderRadius: '50%',
          animation: 'spin 0.9s linear infinite',
        }} />
      </div>
    }>
      <RelationshipMapContent />
    </Suspense>
  );
}
