import { useState, useCallback, useEffect, useRef } from 'react';
import { normalizeChild, normalizeConnection } from '../utils/normalizeData';
import { avatarOptions } from '../utils/constants';

export function useRelationshipData(user, loading, router) {
  // Core state
  const [children, setChildren] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState(null);
  const [connections, setConnections] = useState([]);
  const [selectedConnection, setSelectedConnection] = useState(null);
  const [showAddChild, setShowAddChild] = useState(false);
  const [showAddConnection, setShowAddConnection] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const [fetchError, setFetchError] = useState(null);
  const [toast, setToast] = useState(null);

  // Add child form
  const [newChildName, setNewChildName] = useState('');
  const [newChildType, setNewChildType] = useState('');
  const [newChildYear, setNewChildYear] = useState('2018');
  const [newChildAvatar, setNewChildAvatar] = useState(avatarOptions[0]);
  const [savingChild, setSavingChild] = useState(false);

  // Add connection form
  const [connRelation, setConnRelation] = useState('friend');
  const [connTab, setConnTab] = useState('direct');
  const [connName, setConnName] = useState('');
  const [connType, setConnType] = useState('');
  const [savingConn, setSavingConn] = useState(false);
  const [inviteUrl, setInviteUrl] = useState('');
  const [inviteCopied, setInviteCopied] = useState(false);

  // Use ref for selectedChildId to avoid dependency issues in fetchChildren
  const selectedChildIdRef = useRef(selectedChildId);
  selectedChildIdRef.current = selectedChildId;

  const selectedChild = children.find(c => c.id === selectedChildId);

  // Toast helper
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // Auth guard
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Fetch children
  const fetchChildren = useCallback(async () => {
    if (!user) return;
    setFetchError(null);
    try {
      const res = await fetch('/api/children');
      if (res.ok) {
        const data = await res.json();
        const normalized = (Array.isArray(data) ? data : []).map(normalizeChild);
        setChildren(normalized);
        if (normalized.length > 0 && !selectedChildIdRef.current) {
          setSelectedChildId(normalized[0].id);
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        console.error('子ども情報の取得に失敗:', res.status, errData);
        if (res.status === 401) {
          router.push('/login');
          return;
        }
        setFetchError(errData.error || 'データの読み込みに失敗しました。');
      }
    } catch (err) {
      console.error('お子さま情報の取得に失敗:', err);
      setFetchError('ネットワークエラーが発生しました。');
    } finally {
      setDataLoading(false);
    }
  }, [user, router]);

  // Fetch connections
  const fetchConnections = useCallback(async () => {
    if (!selectedChildId) {
      setConnections([]);
      return;
    }
    try {
      const res = await fetch(`/api/connections?childId=${selectedChildId}`);
      if (res.ok) {
        const data = await res.json();
        const normalized = (Array.isArray(data) ? data : []).map(normalizeConnection);
        setConnections(normalized);
      } else {
        console.error('関係情報の取得に失敗:', res.status);
      }
    } catch (err) {
      console.error('関係情報の取得に失敗:', err);
    }
  }, [selectedChildId]);

  useEffect(() => {
    if (user && !loading) fetchChildren();
  }, [user, loading, fetchChildren]);

  useEffect(() => {
    if (selectedChildId) fetchConnections();
  }, [selectedChildId, fetchConnections]);

  // Handlers
  const resetChildForm = () => {
    setNewChildName('');
    setNewChildType('');
    setNewChildYear('2018');
    setNewChildAvatar(avatarOptions[0]);
  };

  const resetConnForm = () => {
    setConnName('');
    setConnType('');
    setConnRelation('friend');
    setConnTab('direct');
  };

  const handleSaveChild = async () => {
    if (!newChildName.trim() || !newChildType) return;
    setSavingChild(true);
    try {
      const res = await fetch('/api/children', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newChildName.trim(),
          mbtiType: newChildType,
          birthYear: parseInt(newChildYear),
          avatar: newChildAvatar,
        }),
      });
      if (res.ok) {
        const child = normalizeChild(await res.json());
        setChildren(prev => [...prev, child]);
        setSelectedChildId(child.id);
        setShowAddChild(false);
        resetChildForm();
        showToast('お子さまを保存しました！');
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || '保存に失敗しました。もう一度お試しください。');
      }
    } catch (err) {
      console.error('お子さまの保存に失敗:', err);
      alert('ネットワークエラーが発生しました。');
    } finally {
      setSavingChild(false);
    }
  };

  const handleSaveConnection = async () => {
    if (!connName.trim() || !connType || !selectedChildId) return;
    setSavingConn(true);
    try {
      const res = await fetch('/api/connections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childId: selectedChildId,
          name: connName.trim(),
          mbtiType: connType,
          relation: connRelation,
        }),
      });
      if (res.ok) {
        const conn = normalizeConnection(await res.json());
        setConnections(prev => [...prev, conn]);
        setShowAddConnection(false);
        resetConnForm();
        showToast('関係を保存しました！');
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || '保存に失敗しました。もう一度お試しください。');
      }
    } catch (err) {
      console.error('関係の保存に失敗:', err);
      alert('ネットワークエラーが発生しました。');
    } finally {
      setSavingConn(false);
    }
  };

  const handleDeleteConnection = async (connId) => {
    if (!confirm('この関係を削除しますか？')) return;
    try {
      const res = await fetch(`/api/connections/${connId}`, { method: 'DELETE' });
      if (res.ok) {
        setConnections(prev => prev.filter(c => c.id !== connId));
        if (selectedConnection?.id === connId) setSelectedConnection(null);
        showToast('関係を削除しました。');
      } else {
        alert('削除に失敗しました。');
      }
    } catch (err) {
      console.error('関係の削除に失敗:', err);
      alert('ネットワークエラーが発生しました。');
    }
  };

  const handleGenerateInvite = async () => {
    try {
      const res = await fetch('/api/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ childId: selectedChildId }),
      });
      if (res.ok) {
        const data = await res.json();
        setInviteUrl(data.url || `${window.location.origin}/invite/${data.code}`);
      }
    } catch (err) {
      console.error('招待リンクの生成に失敗:', err);
    }
  };

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setInviteCopied(true);
      setTimeout(() => setInviteCopied(false), 2000);
    } catch { /* ignore */ }
  };

  const handleLineShare = () => {
    const msg = encodeURIComponent(
      `${selectedChild?.name || ''}ちゃんと一緒にMBTI性格タイプを調べてみよう！\n${inviteUrl}`
    );
    window.open(`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(inviteUrl)}&text=${msg}`, '_blank');
  };

  const handleRetry = () => {
    setDataLoading(true);
    setFetchError(null);
    fetchChildren();
  };

  return {
    // Data
    children, selectedChildId, setSelectedChildId, selectedChild,
    connections, selectedConnection, setSelectedConnection,
    dataLoading, signingOut, setSigningOut, fetchError, toast,
    // Modal states
    showAddChild, setShowAddChild, showAddConnection, setShowAddConnection,
    showShare, setShowShare,
    // Child form
    newChildName, setNewChildName, newChildType, setNewChildType,
    newChildYear, setNewChildYear, newChildAvatar, setNewChildAvatar, savingChild,
    // Connection form
    connRelation, setConnRelation, connTab, setConnTab,
    connName, setConnName, connType, setConnType, savingConn,
    inviteUrl, inviteCopied,
    // Handlers
    handleSaveChild, handleSaveConnection, handleDeleteConnection,
    handleGenerateInvite, handleCopyInvite, handleLineShare,
    resetChildForm, resetConnForm, handleRetry,
  };
}
