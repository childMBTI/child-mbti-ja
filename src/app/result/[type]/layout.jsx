// MBTI personality type keywords for children (Japanese)
const mbtiKeywords = {
  'INTJ': 'INTJ子供, INTJ児童, INTJ小学生, INTJ中学生, INTJ性格, INTJ特徴, INTJ活動, INTJ相性, INTJ関係, 子供MBTI',
  'INTP': 'INTP子供, INTP児童, INTP小学生, INTP中学生, INTP性格, INTP特徴, INTP活動, INTP相性, INTP関係, 子供MBTI',
  'ENTJ': 'ENTJ子供, ENTJ児童, ENTJ小学生, ENTJ中学生, ENTJ性格, ENTJ特徴, ENTJ活動, ENTJ相性, ENTJ関係, 子供MBTI',
  'ENTP': 'ENTP子供, ENTP児童, ENTP小学生, ENTP中学生, ENTP性格, ENTP特徴, ENTP活動, ENTP相性, ENTP関係, 子供MBTI',
  'INFJ': 'INFJ子供, INFJ児童, INFJ小学生, INFJ中学生, INFJ性格, INFJ特徴, INFJ活動, INFJ相性, INFJ関係, 子供MBTI',
  'INFP': 'INFP子供, INFP児童, INFP小学生, INFP中学生, INFP性格, INFP特徴, INFP活動, INFP相性, INFP関係, 子供MBTI',
  'ENFJ': 'ENFJ子供, ENFJ児童, ENFJ小学生, ENFJ中学生, ENFJ性格, ENFJ特徴, ENFJ活動, ENFJ相性, ENFJ関係, 子供MBTI',
  'ENFP': 'ENFP子供, ENFP児童, ENFP小学生, ENFP中学生, ENFP性格, ENFP特徴, ENFP活動, ENFP相性, ENFP関係, 子供MBTI',
  'ISTJ': 'ISTJ子供, ISTJ児童, ISTJ小学生, ISTJ中学生, ISTJ性格, ISTJ特徴, ISTJ活動, ISTJ相性, ISTJ関係, 子供MBTI',
  'ISFJ': 'ISFJ子供, ISFJ児童, ISFJ小学生, ISFJ中学生, ISFJ性格, ISFJ特徴, ISFJ活動, ISFJ相性, ISFJ関係, 子供MBTI',
  'ESTJ': 'ESTJ子供, ESTJ児童, ESTJ小学生, ESTJ中学生, ESTJ性格, ESTJ特徴, ESTJ活動, ESTJ相性, ESTJ関係, 子供MBTI',
  'ESFJ': 'ESFJ子供, ESFJ児童, ESFJ小学生, ESFJ中学生, ESFJ性格, ESFJ特徴, ESFJ活動, ESFJ相性, ESFJ関係, 子供MBTI',
  'ISTP': 'ISTP子供, ISTP児童, ISTP小学生, ISTP中学生, ISTP性格, ISTP特徴, ISTP活動, ISTP相性, ISTP関係, 子供MBTI',
  'ISFP': 'ISFP子供, ISFP児童, ISFP小学生, ISFP中学生, ISFP性格, ISFP特徴, ISFP活動, ISFP相性, ISFP関係, 子供MBTI',
  'ESTP': 'ESTP子供, ESTP児童, ESTP小学生, ESTP中学生, ESTP性格, ESTP特徴, ESTP活動, ESTP相性, ESTP関係, 子供MBTI',
  'ESFP': 'ESFP子供, ESFP児童, ESFP小学生, ESFP中学生, ESFP性格, ESFP特徴, ESFP活動, ESFP相性, ESFP関係, 子供MBTI'
};

// MBTI personality type detailed descriptions for children (Japanese)
const mbtiDescriptions = {
  'INTJ': '子供INTJ（小さな戦略思考家）の詳細な分析。計画的で未来志向の子供たちの特徴、強み、成長アドバイス、相性分析を発見してください。',
  'INTP': '子供INTP（好奇心旺盛な探検家）の詳細な分析。分析的思考と知的好奇心を持つ子供たちの特徴、強み、学習アドバイス、相性分析を確認してください。',
  'ENTJ': '子供ENTJ（天然のリーダー）の詳細な分析。リーダーシップと挑戦精神を持つ子供たちの特徴、強み、活動アドバイス、相性分析を探求してください。',
  'ENTP': '子供ENTP（創造的なイノベーター）の詳細な分析。創造的思考と新しい挑戦を愛する子供たちの特徴、強み、成長アドバイス、相性分析を発見してください。',
  'INFJ': '子供INFJ（賢い小さなヘルパー）の詳細な分析。深い洞察力と思いやりを持つ子供たちの特徴、強み、学習アドバイス、相性分析を学んでください。',
  'INFP': '子供INFP（平和な小さな夢想家）の詳細な分析。価値重視で自由な精神を持つ子供たちの特徴、強み、成長アドバイス、相性分析を理解してください。',
  'ENFJ': '子供ENFJ（インスピレーションを与える小さな先生）の詳細な分析。他者への配慮と社会貢献を続ける子供たちの特徴、強み、活動アドバイス、相性分析を発見してください。',
  'ENFP': '子供ENFP（熱狂的な小さなチアリーダー）の詳細な分析。情熱的でポジティブなエネルギーを持つ子供たちの特徴、強み、学習アドバイス、相性分析を学んでください。',
  'ISTJ': '子供ISTJ（信頼できる小さなヘルパー）の詳細な分析。責任感と体系的な生活を好む子供たちの特徴、強み、成長アドバイス、相性分析を理解してください。',
  'ISFJ': '子供ISFJ（思いやりのある小さな守護者）の詳細な分析。献身的で温かい思いやりを持つ子供たちの特徴、強み、活動アドバイス、相性分析を発見してください。',
  'ESTJ': '子供ESTJ（組織的な小さなリーダー）の詳細な分析。効率性と組織スキルを示す子供たちの特徴、強み、学習アドバイス、相性分析を学んでください。',
  'ESFJ': '子供ESFJ（社交的な小さなコネクター）の詳細な分析。温かい社交性と思いやりを持つ子供たちの特徴、強み、成長アドバイス、相性分析を理解してください。',
  'ISTP': '子供ISTP（実践的な小さな探検家）の詳細な分析。実用的で論理的なアプローチを好む子供たちの特徴、強み、活動アドバイス、相性分析を発見してください。',
  'ISFP': '子供ISFP（優しい小さなアーティスト）の詳細な分析。芸術的感覚と自由な精神を持つ子供たちの特徴、強み、学習アドバイス、相性分析を学んでください。',
  'ESTP': '子供ESTP（アクション小さなヒーロー）の詳細な分析。現在志向の楽しみとアクティブなライフスタイルを愛する子供たちの特徴、強み、成長アドバイス、相性分析を理解してください。',
  'ESFP': '子供ESFP（楽しい小さなエンターテイナー）の詳細な分析。喜びと社交活動を楽しむ子供たちの特徴、強み、活動アドバイス、相性分析を発見してください。'
};

export async function generateMetadata({ params }) {
  const resultId = params.type.toUpperCase();
  const keywords = mbtiKeywords[resultId] || `${resultId}, MBTI結果, 子供MBTI, 性格タイプ, MBTI相性, 児童心理`;
  const description = mbtiDescriptions[resultId] || `${resultId}性格タイプの詳細な分析結果。相性の良いMBTIタイプと挑戦的なMBTIタイプを発見し、理想的な友達関係を見つけてください。`;
  
  return {
    title: `子供MBTI ${resultId}性格タイプ結果 | ${resultId}特徴・相性分析`,
    description,
    keywords,
    openGraph: {
      title: `子供MBTI結果 - ${resultId}タイプ`,
      description: `${resultId}性格タイプの詳細な分析結果。相性の良いMBTIタイプと挑戦的なMBTIタイプを発見し、意味のある関係を築いてください。`,
      type: 'website',
      locale: 'ja_JP',
      url: `https://child-mbti-ja.vercel.app/result/${resultId.toLowerCase()}`,
      siteName: '子供MBTI'
    },
    twitter: {
      card: 'summary_large_image',
      title: `子供MBTI結果 - ${resultId}タイプ`,
      description: `${resultId}性格タイプの詳細な分析結果。相性の良いMBTIタイプと挑戦的なMBTIタイプを発見し、意味のある関係を築いてください。`
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  }
}

export default function ResultLayout({ children, params }) {
  const resultId = params.type.toUpperCase();
  
  return (
    <>
      <script
        async
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3506846365049386"
        crossOrigin="anonymous"
      />
      
      {/* Structured Data - TestResults Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "TestResults",
            "name": `子供MBTI ${resultId}性格タイプ結果`,
            "description": mbtiDescriptions[resultId] || `${resultId}性格タイプの結果`,
            "result": {
              "@type": "PsychologicalTrait",
              "name": `MBTI ${resultId}タイプ`,
              "description": `マイヤーズ・ブリッグス性格タイプ ${resultId}`
            },
            "mainEntity": {
              "@type": "Person",
              "description": `${resultId}性格タイプの子供`
            },
            "provider": {
              "@type": "Organization",
              "name": "子供MBTI研究チーム",
              "url": "https://child-mbti-ja.vercel.app"
            },
            "datePublished": new Date().toISOString(),
            "inLanguage": "ja-JP",
            "isAccessibleForFree": true
          })
        }}
      />
      
      {/* BreadcrumbList Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              {
                "@type": "ListItem",
                "position": 1,
                "name": "子供MBTIホーム",
                "item": "https://child-mbti-ja.vercel.app"
              },
              {
                "@type": "ListItem",
                "position": 2,
                "name": "性格テスト調査",
                "item": "https://child-mbti-ja.vercel.app/survey"
              },
              {
                "@type": "ListItem",
                "position": 3,
                "name": `${resultId}タイプ結果`,
                "item": `https://child-mbti-ja.vercel.app/result/${resultId.toLowerCase()}`
              }
            ]
          })
        }}
      />
      {children}
    </>
  );
}