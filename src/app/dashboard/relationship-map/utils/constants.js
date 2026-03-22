import childMbtiTypesJa from '../../../../data/CHILD_MBTI_TYPES_JA';

export { childMbtiTypesJa };

export const MBTI_TYPES = Object.keys(childMbtiTypesJa);

export const relationEmojis = {
  friend: '👫',
  mother: '👩',
  father: '👨',
  grandmother: '👵',
  grandfather: '👴',
  teacher: '👩‍🏫',
  other: '👤',
};

export const relationLabels = {
  friend: '友達',
  mother: 'お母さん',
  father: 'お父さん',
  grandmother: 'おばあちゃん',
  grandfather: 'おじいちゃん',
  teacher: '先生',
  other: 'その他',
};

export const avatarOptions = ['👧', '👦', '🧒', '👶', '🧒🏻', '👧🏻', '👦🏻'];

export const compatColors = {
  best: '#10b981',
  good: '#3b82f6',
  challenging: '#f59e0b',
  neutral: '#6b7280',
  unknown: '#6b7280',
};

export const compatLabels = {
  best: '最高の相性',
  good: '良い相性',
  challenging: '挑戦的な相性',
  neutral: '普通の相性',
  unknown: '不明',
};
