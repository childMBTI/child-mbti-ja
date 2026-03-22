export function normalizeChild(raw) {
  return {
    id: raw.id,
    name: raw.name,
    mbtiType: raw.mbti_type || raw.mbtiType,
    birthYear: raw.birth_year || raw.birthYear,
    avatar: raw.avatar_emoji || raw.avatar,
    inviteCode: raw.invite_code || raw.inviteCode,
    connectionsCount: raw.connections_count ?? raw.connectionsCount ?? 0,
    createdAt: raw.created_at || raw.createdAt,
  };
}

export function normalizeConnection(raw) {
  return {
    id: raw.id,
    childId: raw.child_id || raw.childId,
    name: raw.related_name || raw.name,
    mbtiType: raw.related_mbti || raw.mbtiType,
    relation: raw.relation_type || raw.relation,
    relatedUserId: raw.related_user_id,
    relatedChildId: raw.related_child_id,
    status: raw.status,
    createdAt: raw.created_at || raw.createdAt,
  };
}
