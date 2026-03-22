import { ImageResponse } from 'next/og'

export const runtime = 'edge'

export const alt = 'MBTI Personality Type Result - こどもMBTI'
export const size = {
  width: 1200,
  height: 630,
}

export const contentType = 'image/png'

// MBTI Type 情報 - こどもMBTI日本語版
const mbtiInfo = {
  'INTJ': { emoji: '🔮', name: '小さな戦略思考家', color: '#6366f1' },
  'INTP': { emoji: '🤔', name: '好奇心旺盛な探検家', color: '#8b5cf6' },
  'ENTJ': { emoji: '👑', name: '天然のリーダー', color: '#dc2626' },
  'ENTP': { emoji: '💡', name: '創造的なイノベーター', color: '#f59e0b' },
  'INFJ': { emoji: '🌟', name: '賢い小さなヘルパー', color: '#10b981' },
  'INFP': { emoji: '🌈', name: '平和な小さな夢想家', color: '#ec4899' },
  'ENFJ': { emoji: '🤗', name: '温かい小さなリーダー', color: '#f97316' },
  'ENFP': { emoji: '🎭', name: '熱狂的な小さなチアリーダー', color: '#e84393' },
  'ISTJ': { emoji: '🛡️', name: '信頼できる小さな守護者', color: '#2d3436' },
  'ISFJ': { emoji: '💝', name: '思いやりのある小さなヘルパー', color: '#636e72' },
  'ESTJ': { emoji: '💼', name: '生まれながらの小さな組織者', color: '#74b9ff' },
  'ESFJ': { emoji: '❤️', name: '温かい小さな世話焼き', color: '#ff7675' },
  'ISTP': { emoji: '🔧', name: '巧みな小さな職人', color: '#00b894' },
  'ISFP': { emoji: '🌸', name: '優しい小さなアーティスト', color: '#fd79a8' },
  'ESTP': { emoji: '⚡', name: '大胆な小さな冒険家', color: '#fdcb6e' },
  'ESFP': { emoji: '🎪', name: '楽しい小さなエンターテイナー', color: '#e84393' }
}

export default async function Image({ params }) {
  const mbtiType = params.type.toUpperCase()
  const typeInfo = mbtiInfo[mbtiType] || { emoji: '🌟', name: 'Personality', color: '#667eea' }

  return new ImageResponse(
    (
      <div
        style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'Arial, sans-serif',
          position: 'relative',
        }}
      >
        {/* Top Badge */}
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.15)',
            borderRadius: '50px',
            padding: '12px 24px',
            marginBottom: '40px',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            display: 'flex',
            alignItems: 'center',
            fontSize: '18px',
            color: 'white',
            fontWeight: '500',
          }}
        >
          こどもMBTI 性格タイプ結果
        </div>

        {/* MBTI Type with Emoji */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            marginBottom: '30px',
          }}
        >
          <div style={{ fontSize: '80px', marginRight: '20px' }}>
            {typeInfo.emoji}
          </div>
          <div
            style={{
              fontSize: '96px',
              fontWeight: 'bold',
              color: typeInfo.color,
              textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
            }}
          >
            {mbtiType}
          </div>
        </div>

        {/* Type Name */}
        <div
          style={{
            fontSize: '36px',
            fontWeight: '600',
            color: 'rgba(255, 255, 255, 0.95)',
            marginBottom: '30px',
            textAlign: 'center',
          }}
        >
          {typeInfo.name}
        </div>

        {/* CTA Badge */}
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '16px',
            padding: '14px 32px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            fontSize: '26px',
            fontWeight: '700',
            color: '#fff',
            border: '2px solid rgba(255, 255, 255, 0.3)',
          }}
        >
          🎯 無料で診断できます！
        </div>

        {/* Bottom Branding */}
        <div
          style={{
            position: 'absolute',
            bottom: '30px',
            display: 'flex',
            alignItems: 'center',
            fontSize: '20px',
            color: 'rgba(255, 255, 255, 0.6)',
          }}
        >
          jp.childmbti.com — 6〜16歳のお子様の性格タイプを発見
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}