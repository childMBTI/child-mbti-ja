import { childMbtiTypesJa } from './constants';
import { getCompatibilityLevel, getCompatibilityScore } from '../../../../data/mbtiCompatibility';

export { getCompatibilityLevel, getCompatibilityScore };

export function getCompatibilityDetails(childType, otherType) {
  const level = getCompatibilityLevel(childType, otherType);
  const score = getCompatibilityScore(childType, otherType);
  const childData = childMbtiTypesJa[childType];
  const otherData = childMbtiTypesJa[otherType];

  const summaries = {
    best: `${childData?.title || childType}と${otherData?.title || otherType}は素晴らしい組み合わせです！お互いの強みを引き出し、深い絆を築くことができます。`,
    good: `${childData?.title || childType}と${otherData?.title || otherType}は良い組み合わせです。共通の興味や価値観を共有し、自然に交流できます。`,
    challenging: `${childData?.title || childType}と${otherData?.title || otherType}は異なる視点を持っていますが、お互いから学ぶことがたくさんあります。`,
    neutral: `${childData?.title || childType}と${otherData?.title || otherType}はバランスの取れた関係を築くことができます。`,
    unknown: '相性情報がまだありません。',
  };

  const strengths = {
    best: ['お互いの強みを自然に引き出せる', '深い理解と共感が生まれる', '一緒に成長できる関係'],
    good: ['共通の興味を楽しめる', 'コミュニケーションがスムーズ', '安定した関係を築ける'],
    challenging: ['異なる視点から学べる', 'お互いの成長を促進できる', '新しい考え方を発見できる'],
    neutral: ['バランスの取れた交流ができる', 'お互いを尊重できる', '程よい距離感を保てる'],
    unknown: ['まずお互いを知りましょう'],
  };

  const cautions = {
    best: ['近すぎると甲えになることも', '意見の一致を当たり前と思わない'],
    good: ['時々コミュニケーションのずれがあるかも', '互いのペースの違いに注意'],
    challenging: ['コミュニケーションに工夫が必要', '価値観の違いを理解する努力が大切'],
    neutral: ['意識的に交流する機会を作ると良い', 'お互いの特性を知ることが大切'],
    unknown: ['まずMBTIタイプを確認しましょう'],
  };

  return {
    level,
    score,
    summary: summaries[level] || summaries.unknown,
    strengths: strengths[level] || strengths.unknown,
    cautions: cautions[level] || cautions.unknown,
  };
}
