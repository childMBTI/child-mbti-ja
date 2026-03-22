'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useAuth } from '../../../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useRelationshipData } from '../hooks/useRelationshipData';
import { useFlowGraph } from '../hooks/useFlowGraph';
import TopNav from './layout/TopNav';
import ChildSelector from './layout/ChildSelector';
import EmptyState from './layout/EmptyState';
import Legend from './layout/Legend';
import BottomNav from './layout/BottomNav';
import CompatibilityPanel from './panels/CompatibilityPanel';
import AddChildModal from './modals/AddChildModal';
import AddConnectionModal from './modals/AddConnectionModal';
import ShareModal from './modals/ShareModal';

// Dynamic import React Flow to avoid SSR issues
const MindMapFlow = dynamic(() => import('./MindMapFlow'), {
  ssr: false,
  loading: () => (
    <div style={{
      height: 500, borderRadius: 20,
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.08)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'rgba(255,255,255,0.4)', fontSize: 14,
    }}>
      マップを読み込み中...
    </div>
  ),
});

export default function RelationshipMapContent() {
  const { user, signOut, loading } = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const data = useRelationshipData(user, loading, router);
  const { nodes, edges } = useFlowGraph(data.selectedChild, data.connections);

  // Loading state
  if (!mounted || loading) {
    return (
      <div className="loading-screen">
        <div className="loading-orb"></div>
        <p className="loading-text">読み込み中...</p>
        <style jsx>{`
          .loading-screen {
            min-height: 100vh;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex; flex-direction: column;
            align-items: center; justify-content: center; gap: 20px;
          }
          .loading-orb {
            width: 56px; height: 56px;
            border: 3px solid rgba(255, 255, 255, 0.3);
            border-top: 3px solid white;
            border-radius: 50%;
            animation: spin 0.9s linear infinite;
          }
          .loading-text { color: rgba(255, 255, 255, 0.85); font-size: 16px; font-weight: 500; }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  if (!user) return null;

  const handleNodeClicked = (connectionId) => {
    const conn = data.connections.find(c => c.id === connectionId);
    if (conn) data.setSelectedConnection(conn);
  };

  const handleOpenAddConnection = () => {
    data.resetConnForm();
    data.setShowAddConnection(true);
  };

  const handleOpenAddChild = () => {
    data.resetChildForm();
    data.setShowAddChild(true);
  };

  return (
    <div className="page-root">
      {/* Animated background blobs */}
      <div className="bg-layer" aria-hidden="true">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
      </div>

      <div className="page-layout">
        <TopNav
          router={router}
          signOut={signOut}
          signingOut={data.signingOut}
          setSigningOut={data.setSigningOut}
        />

        <main className="main-content">
          <ChildSelector
            children={data.children}
            selectedChildId={data.selectedChildId}
            setSelectedChildId={data.setSelectedChildId}
            selectedChild={data.selectedChild}
            onAddChild={handleOpenAddChild}
          />

          {/* Data loading indicator */}
          {data.dataLoading && (
            <div className="data-loading">
              <div className="data-loading-spinner"></div>
              <span>データを読み込み中...</span>
            </div>
          )}

          {/* Error state with retry - only show if no children loaded locally */}
          {data.fetchError && !data.dataLoading && data.children.length === 0 && (
            <div className="error-state">
              <span className="error-icon">⚠️</span>
              <p className="error-text">{data.fetchError}</p>
              <button className="btn-retry" onClick={data.handleRetry}>
                再読み込み
              </button>
            </div>
          )}

          {/* Empty state - only if not loading AND no error AND no children */}
          {!data.dataLoading && !data.fetchError && data.children.length === 0 && (
            <EmptyState onAddChild={handleOpenAddChild} />
          )}

          {data.selectedChild && (
            <section className="mindmap-section">
              <MindMapFlow
                key={`${data.selectedChildId}-${data.connections.length}`}
                initialNodes={nodes}
                initialEdges={edges}
                onNodeClicked={handleNodeClicked}
                onAddConnection={handleOpenAddConnection}
              />
              <Legend />
            </section>
          )}

          {/* Compatibility Panel */}
          {data.selectedConnection && data.selectedChild && (
            <CompatibilityPanel
              selectedChild={data.selectedChild}
              selectedConnection={data.selectedConnection}
              onClose={() => data.setSelectedConnection(null)}
              onDelete={data.handleDeleteConnection}
              router={router}
            />
          )}

          {/* Add Child Modal */}
          <AddChildModal
            show={data.showAddChild}
            onClose={() => data.setShowAddChild(false)}
            name={data.newChildName}
            setName={data.setNewChildName}
            type={data.newChildType}
            setType={data.setNewChildType}
            year={data.newChildYear}
            setYear={data.setNewChildYear}
            avatar={data.newChildAvatar}
            setAvatar={data.setNewChildAvatar}
            saving={data.savingChild}
            onSave={data.handleSaveChild}
          />

          {/* Add Connection Modal */}
          <AddConnectionModal
            show={data.showAddConnection}
            onClose={() => data.setShowAddConnection(false)}
            selectedChild={data.selectedChild}
            relation={data.connRelation}
            setRelation={data.setConnRelation}
            tab={data.connTab}
            setTab={data.setConnTab}
            name={data.connName}
            setName={data.setConnName}
            type={data.connType}
            setType={data.setConnType}
            saving={data.savingConn}
            onSave={data.handleSaveConnection}
            inviteUrl={data.inviteUrl}
            inviteCopied={data.inviteCopied}
            onGenerateInvite={data.handleGenerateInvite}
            onCopyInvite={data.handleCopyInvite}
            onLineShare={data.handleLineShare}
          />

          {/* Share Modal */}
          <ShareModal
            show={data.showShare}
            onClose={() => data.setShowShare(false)}
            selectedChild={data.selectedChild}
            inviteUrl={data.inviteUrl}
            inviteCopied={data.inviteCopied}
            onCopyInvite={data.handleCopyInvite}
            onLineShare={data.handleLineShare}
          />

          <BottomNav router={router} />
        </main>
      </div>

      {/* Toast notification */}
      {data.toast && (
        <div className={`toast toast-${data.toast.type}`}>
          <span className="toast-icon">{data.toast.type === 'success' ? '✅' : '❌'}</span>
          {data.toast.message}
        </div>
      )}

      <style jsx>{`
        .page-root {
          min-height: 100vh;
          background: linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
          position: relative;
          overflow-x: hidden;
          font-family: 'Helvetica Neue', 'Hiragino Kaku Gothic ProN', 'Meiryo', sans-serif;
        }
        .bg-layer {
          position: fixed; inset: 0;
          pointer-events: none; z-index: 0; overflow: hidden;
        }
        .blob {
          position: absolute; border-radius: 50%;
          filter: blur(80px); opacity: 0.25;
        }
        .blob-1 {
          width: 600px; height: 600px;
          background: radial-gradient(circle, #667eea, #764ba2);
          top: -200px; right: -150px;
          animation: blobDrift 18s ease-in-out infinite alternate;
        }
        .blob-2 {
          width: 400px; height: 400px;
          background: radial-gradient(circle, #f093fb, #f5576c);
          bottom: 10%; left: -100px;
          animation: blobDrift 22s ease-in-out infinite alternate-reverse;
        }
        .blob-3 {
          width: 350px; height: 350px;
          background: radial-gradient(circle, #4facfe, #00f2fe);
          top: 45%; right: 5%;
          animation: blobDrift 15s ease-in-out infinite alternate;
        }
        @keyframes blobDrift {
          0% { transform: translate(0, 0) scale(1); }
          100% { transform: translate(30px, 40px) scale(1.08); }
        }
        .page-layout {
          position: relative; z-index: 1;
          min-height: 100vh;
          display: flex; flex-direction: column;
        }
        .main-content {
          flex: 1; max-width: 900px; width: 100%;
          margin: 0 auto; padding: 32px 24px 80px;
          display: flex; flex-direction: column; gap: 24px;
        }
        .mindmap-section {
          animation: slideDown 0.5s ease 0.15s both;
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .data-loading {
          display: flex; align-items: center; justify-content: center; gap: 12px;
          padding: 40px 20px;
          color: rgba(255, 255, 255, 0.6);
          font-size: 14px;
        }
        .data-loading-spinner {
          width: 20px; height: 20px;
          border: 2px solid rgba(255, 255, 255, 0.2);
          border-top: 2px solid rgba(255, 255, 255, 0.7);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        .error-state {
          display: flex; flex-direction: column; align-items: center;
          gap: 12px; padding: 40px 20px;
          background: rgba(239, 68, 68, 0.08);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: 16px;
        }
        .error-icon { font-size: 32px; }
        .error-text {
          color: rgba(255, 255, 255, 0.7);
          font-size: 14px; text-align: center; margin: 0;
        }
        .btn-retry {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: white; padding: 10px 24px; border-radius: 10px;
          font-size: 14px; font-weight: 600; cursor: pointer;
          transition: all 0.2s ease;
        }
        .btn-retry:hover {
          background: rgba(255, 255, 255, 0.18);
          transform: translateY(-1px);
        }
        .toast {
          position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%);
          padding: 14px 28px; border-radius: 14px;
          font-size: 14px; font-weight: 600; z-index: 300;
          display: flex; align-items: center; gap: 8px;
          animation: toastIn 0.3s ease, toastOut 0.3s ease 2.7s forwards;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }
        .toast-success {
          background: rgba(16, 185, 129, 0.9);
          color: white;
          backdrop-filter: blur(12px);
        }
        .toast-error {
          background: rgba(239, 68, 68, 0.9);
          color: white;
          backdrop-filter: blur(12px);
        }
        .toast-icon { font-size: 16px; }
        @keyframes toastIn {
          from { opacity: 0; transform: translateX(-50%) translateY(20px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        @keyframes toastOut {
          from { opacity: 1; }
          to { opacity: 0; transform: translateX(-50%) translateY(20px); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 768px) {
          .main-content { padding: 20px 16px 60px; gap: 16px; }
          .toast { bottom: 60px; padding: 12px 20px; font-size: 13px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .blob { animation: none !important; }
          .mindmap-section { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
