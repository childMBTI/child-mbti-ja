// こどもMBTI サーベイ SEOメタデータ (Child MBTI Survey SEO metadata)
export const metadata = {
  title: '🌟 無料こどもMBTI性格テスト | 6-16歳向け24問性格診断 | 子供の性格発見',
  description: '6-16歳の子供向けに設計された24問のMBTI性格タイプ診断テスト。学校生活、友達関係、学習スタイルに基づいた専門的な性格分析。お子様の強みと成長ポイントを発見しましょう。',
  keywords: 'こどもMBTIテスト, 子供性格診断, 小学生性格テスト, 中学生性格分析, 6歳から16歳性格テスト, 子供MBTIタイプ, 学習スタイル診断, 友達関係テスト, 子供の強み発見, 無料性格診断, こども性格タイプ, 学校生活性格テスト',
  openGraph: {
    title: 'こどもMBTI性格テスト - 24問で子供の性格タイプを発見しよう',
    description: '6-16歳の子供向けに設計された専門的なMBTIテスト。学校生活・友達関係・学習スタイルに基づいた24問で、お子様の性格タイプと強みを発見しましょう。',
    type: 'website',
    locale: 'ja_JP',
    url: 'https://jp.childmbti.com/survey',
    siteName: 'こどもMBTI',
    images: [
      {
        url: '/images/child-mbti-survey-ja.jpg',
        width: 1200,
        height: 630,
        alt: 'こどもMBTI性格診断テスト - 6-16歳向け24問で子供の性格タイプを発見'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'こどもMBTI性格テスト - 24問で子供の性格タイプを発見しよう',
    description: '6-16歳の子供向けに設計された専門的なMBTIテスト。学校生活・友達関係・学習スタイルに基づいた24問で、お子様の性格タイプと強みを発見しましょう。',
    images: ['/images/child-mbti-survey-ja.jpg']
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
  alternates: {
    canonical: 'https://jp.childmbti.com/survey',
    languages: {
      'ko-KR': 'https://kr.childmbti.com/survey',
      'en-US': 'https://childmbti.com/survey',
      'zh-CN': 'https://cn.childmbti.com/survey',
      'ja-JP': 'https://jp.childmbti.com/survey'
    }
  }
};

export default function SurveyLayout({ children }) {
  return (
    <>
      {/* Google AdSense Script */}
      <script
        async
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7573178436946905"
        crossOrigin="anonymous"
      />

      {/* Google AdSense Auto Ads Activation */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
            (adsbygoogle = window.adsbygoogle || []).push({
              google_ad_client: "ca-pub-7573178436946905",
              enable_page_level_ads: true,
              page_level_ads_config: {
                level: "minor"
              }
            });
          `
        }}
      />

      {/* Structured Data - Survey Quiz Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Quiz",
            "name": "こどもMBTI性格タイプ診断テスト",
            "description": "6-16歳の子供向けに設計された24問のMBTI性格タイプ診断テスト。学校生活、友達関係、学習スタイルに基づいた性格分析。",
            "about": {
              "@type": "Thing",
              "name": "MBTI性格タイプ",
              "description": "マイヤーズ・ブリッグス・タイプ指標による性格診断"
            },
            "numberOfQuestions": 24,
            "timeRequired": "PT5M",
            "educationalLevel": "Child",
            "audience": {
              "@type": "Audience",
              "audienceType": "Children, 6-16 years old, Elementary school students, Middle school students"
            },
            "provider": {
              "@type": "Organization",
              "name": "こどもMBTI研究チーム",
              "url": "https://jp.childmbti.com"
            },
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "JPY",
              "availability": "https://schema.org/InStock"
            },
            "inLanguage": "ja-JP",
            "isAccessibleForFree": true,
            "learningResourceType": "Assessment",
            "assesses": [
              "性格タイプ",
              "MBTI性格分析",
              "学習スタイル",
              "友達関係の相性",
              "子供の強みと成長ポイント"
            ]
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
                "name": "こどもMBTI ホーム",
                "item": "https://jp.childmbti.com"
              },
              {
                "@type": "ListItem",
                "position": 2,
                "name": "性格診断テスト",
                "item": "https://jp.childmbti.com/survey"
              }
            ]
          })
        }}
      />
      {children}
    </>
  );
}
