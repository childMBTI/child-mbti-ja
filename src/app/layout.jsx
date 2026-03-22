import './globals.css'
import { Providers } from './providers'

// 🚀 Google SEO 世界最高レベル フック メタデータ
export const metadata = {
  title: '🌟 無料こどもMBTIテスト | 2分完成性格発見 | 即座結果No.1',
  description: '⭐ 日本No.1無料こどもMBTI！たった2分で性格タイプ完全発見！🎯 6-16歳完璧対応、即座結果、登録不要、専門家制作！今すぐお子様の性格の旅を始めましょう。',
  keywords: '無料こどもMBTIテスト, 子供性格クイズ, No.1こどもMBTI, 即座性格結果, 2分MBTIテスト, 登録不要MBTI, 楽しいこども性格テスト, 児童発達クイズ, 性格発見こども, 無料児童心理テスト, 即座MBTI結果, こども性格分析, 楽しい学習こども, 性格開発こども, こども専用MBTI, 自己発見子供たち, 児童心理評価, 無料キッズクイズ, こども性格タイプ, 日本No.1こどもMBTI, 専門家制作テスト, 学校生活性格, 友達関係性格, 学習スタイル分析',
  authors: [{ name: 'こどもMBTI専門チーム' }],
  creator: 'こどもMBTI専門チーム',
  publisher: 'こどもMBTI',
  category: 'Psychology Test, Personality Assessment, Child Development',
  classification: 'Psychology, Personality Assessment, Child Development',
  openGraph: {
    title: '🌟 無料こどもMBTIテスト | 2分完成性格発見！',
    description: '⭐ 日本No.1こどもMBTIテスト！🎯 無料、即座結果、登録不要。6-16歳完璧対応。今すぐお子様の性格発見の旅を始めましょう！',
    type: 'website',
    locale: 'ja_JP',
    url: 'https://jp.childmbti.com',
    siteName: 'No.1こどもMBTI',
    images: [
      {
        url: 'https://jp.childmbti.com/og-image-child-mbti-ja.jpg',
        width: 1200,
        height: 630,
        alt: 'No.1こどもMBTI - 無料性格テスト'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: '🌟 無料こどもMBTI | 2分 = 性格タイプ発見！',
    description: '⭐ 日本No.1無料こどもMBTI！🎯 即座結果、登録不要。6-16歳完璧。今すぐ発見しましょう！',
    images: ['https://jp.childmbti.com/twitter-card-child-mbti-ja.jpg'],
    creator: '@childmbtijp'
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

export default function RootLayout({ children }) {
  return (
    <html lang="ja">
      <head>
        {/* Google Tag Manager */}
        <script dangerouslySetInnerHTML={{
          __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-5H8K36JG');`
        }} />
        {/* End Google Tag Manager */}
        
        {/* Google tag (gtag.js) */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-DT7WV9EZ5M"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-DT7WV9EZ5M');
            `,
          }}
        />
        
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />
        
        {/* Google AdSense */}
        <meta name="google-adsense-account" content="ca-pub-7573178436946905" />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7573178436946905"
          crossOrigin="anonymous"
        />
        
        {/* Advanced SEO Hooking Meta Tags */}
        <meta name="theme-color" content="#667eea" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="format-detection" content="telephone=no" />
        
        {/* SEO Hooking Tags - Japanese */}
        <meta name="rating" content="general" />
        <meta name="distribution" content="global" />
        <meta name="language" content="Japanese" />
        <meta name="geo.region" content="JP" />
        <meta name="geo.placename" content="Japan" />
        <meta name="audience" content="こども, 子供たち, 親, 教育者" />
        <meta name="target_audience" content="6-16歳のこども" />
        <meta name="content-language" content="ja" />
        <meta name="copyright" content="© 2024 こどもMBTI" />
        <meta name="revisit-after" content="1 day" />
        <meta name="expires" content="never" />
        
        {/* 🚀 世界最高レベル フック キーワード - Japanese */}
        <meta name="news_keywords" content="無料, 即座, 2分, 登録不要, No.1テスト, 性格発見, 日本No.1, 専門家制作, 完璧対応" />
        <meta name="article:tag" content="無料こどもMBTIテスト, こども性格, 即座結果, 登録不要, No.1こどもMBTI, 専門家制作テスト" />
        <meta name="subject" content="こども性格発見, MBTI心理テスト, 児童発達評価" />
        <meta name="abstract" content="6-16歳こども専用MBTI性格テストでお子様の性格を2分で発見" />
        
        {/* Rich Snippets Support */}
        <meta property="product:price:amount" content="0" />
        <meta property="product:price:currency" content="JPY" />
        <meta property="product:availability" content="in stock" />
        <meta property="product:condition" content="new" />
        
        {/* SEO optimization */}
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        <meta name="googlebot" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        <meta name="bingbot" content="index, follow" />
        
        {/* Multilingual SEO optimization */}
        <link rel="alternate" hrefLang="en" href="https://childmbti.com/" />
        <link rel="alternate" hrefLang="ko" href="https://kr.childmbti.com/" />
        <link rel="alternate" hrefLang="zh" href="https://cn.childmbti.com/" />
        <link rel="alternate" hrefLang="ja" href="https://jp.childmbti.com/" />
        <link rel="alternate" hrefLang="x-default" href="https://childmbti.com/" />
        
        {/* Performance optimization */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://pagead2.googlesyndication.com" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        
        {/* Structured Data (JSON-LD) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              "name": "No.1こどもMBTI",
              "alternateName": "こども性格タイプテスト",
              "description": "6-16歳のこども専用専門MBTI性格タイプテスト。こどもに優しい心理分析でお子様の性格発見と健やかな成長サポートを提供します。",
              "url": "https://jp.childmbti.com",
              "applicationCategory": "LifestyleApplication",
              "operatingSystem": "Web Browser",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "JPY",
                "availability": "https://schema.org/InStock"
              },
              "provider": {
                "@type": "Organization",
                "name": "こどもMBTI専門チーム",
                "url": "https://jp.childmbti.com"
              },
              "audience": {
                "@type": "Audience",
                "audienceType": "こども, 子供たち, 若い探検家",
                "geographicArea": {
                  "@type": "Country",
                  "name": "Japan"
                }
              },
              "inLanguage": "ja-JP",
              "isAccessibleForFree": true,
              "mainEntity": {
                "@type": "Quiz",
                "name": "こどもMBTI性格タイプテスト",
                "description": "こども向けにカスタマイズされた24問の性格テスト",
                "educationalLevel": "Child",
                "timeRequired": "PT5M",
                "assesses": "性格タイプ, MBTI, こども発達"
              }
            })
          }}
        />
        
        {/* FAQ Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": [
                {
                  "@type": "Question",
                  "name": "こどもMBTIテストは無料ですか？",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "はい、こどもMBTIテストは完全に無料です。登録や支払いなしですぐにテストを始められます。"
                  }
                },
                {
                  "@type": "Question", 
                  "name": "こどもMBTIは普通のMBTIとどう違いますか？",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "こどもMBTIは6-16歳の子供向けに特別に設計されており、独特な発達段階と経験を考慮しています。学習、友情、個人的成長についてこども向けのアドバイスを提供します。"
                  }
                },
                {
                  "@type": "Question",
                  "name": "テストにはどのくらい時間がかかりますか？",
                  "acceptedAnswer": {
                    "@type": "Answer", 
                    "text": "こどもMBTIテストは約5分かかります。24個の簡単で楽しい質問で構成されています。"
                  }
                }
              ]
            })
          }}
        />
      </head>
      <body className="bg-gradient-to-br min-h-screen">
        {/* Google Tag Manager (noscript) */}
        <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5H8K36JG"
height="0" width="0" style={{display:'none',visibility:'hidden'}}></iframe></noscript>
        {/* End Google Tag Manager (noscript) */}
        
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}