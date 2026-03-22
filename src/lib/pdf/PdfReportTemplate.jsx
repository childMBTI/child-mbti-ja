import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font, Svg, Circle, Line, Polygon } from '@react-pdf/renderer';

// Noto Sans JP - Local font files (avoid CDN timeout in serverless)
const fontPath = process.cwd() + '/public/fonts';
Font.register({
  family: 'NotoSansJP',
  fonts: [
    {
      src: fontPath + '/NotoSansJP-Regular.ttf',
      fontWeight: 'normal',
    },
    {
      src: fontPath + '/NotoSansJP-Bold.ttf',
      fontWeight: 'bold',
    },
  ],
});

const colors = {
  primary: '#667eea',
  secondary: '#764ba2',
  accent: '#f59e0b',
  text: '#1a1a2e',
  textLight: '#555',
  bg: '#f8f9ff',
  white: '#ffffff',
  border: '#e5e7eb',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
};

const styles = StyleSheet.create({
  page: {
    fontFamily: 'NotoSansJP',
    fontSize: 10,
    color: colors.text,
    backgroundColor: colors.white,
    padding: 40,
  },
  coverPage: {
    fontFamily: 'NotoSansJP',
    backgroundColor: colors.primary,
    padding: 0,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverContent: {
    textAlign: 'center',
    padding: 60,
  },
  coverTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: 8,
  },
  coverSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: 30,
  },
  coverType: {
    fontSize: 48,
    fontWeight: 'bold',
    color: colors.white,
    letterSpacing: 4,
    marginBottom: 10,
  },
  coverTypeName: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 40,
  },
  coverDate: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
  },
  coverBrand: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 12,
    paddingBottom: 6,
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
    marginTop: 14,
  },
  paragraph: {
    fontSize: 10,
    lineHeight: 1.8,
    color: colors.textLight,
    marginBottom: 10,
  },
  bulletItem: {
    flexDirection: 'row',
    marginBottom: 6,
    paddingLeft: 8,
  },
  bulletDot: {
    width: 14,
    fontSize: 10,
    color: colors.primary,
  },
  bulletText: {
    flex: 1,
    fontSize: 10,
    lineHeight: 1.6,
    color: colors.textLight,
  },
  card: {
    backgroundColor: colors.bg,
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 6,
  },
  cardText: {
    fontSize: 10,
    lineHeight: 1.7,
    color: colors.textLight,
  },
  tipCard: {
    backgroundColor: '#fffbeb',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    padding: 12,
    marginBottom: 10,
  },
  compatCard: {
    backgroundColor: colors.bg,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  compatType: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 4,
  },
  compatReason: {
    fontSize: 9,
    color: colors.textLight,
    lineHeight: 1.6,
    marginBottom: 2,
  },
  compatTips: {
    fontSize: 9,
    color: colors.success,
    lineHeight: 1.6,
  },
  radarContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  pageFooter: {
    position: 'absolute',
    bottom: 20,
    left: 40,
    right: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 8,
    color: '#bbb',
  },
  twoColumn: {
    flexDirection: 'row',
    gap: 12,
  },
  column: {
    flex: 1,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginVertical: 16,
  },
  badge: {
    backgroundColor: colors.primary,
    color: colors.white,
    fontSize: 9,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
});

// Radar Chart Component (SVG)
function RadarChart({ data }) {
  const size = 200;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 70;
  const labels = Object.keys(data);
  const values = Object.values(data);
  const n = labels.length;

  const labelMap = {
    creativity: '創造性',
    logic: '論理性',
    social: '社交性',
    emotional: '感受性',
    leadership: 'リーダーシップ',
    independence: '独立性',
    adaptability: '適応力',
    persistence: '持続力',
  };

  const getPoint = (index, value) => {
    const angle = (Math.PI * 2 * index) / n - Math.PI / 2;
    const r = (value / 10) * radius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const gridLevels = [2, 4, 6, 8, 10];

  const dataPoints = values.map((v, i) => getPoint(i, v));
  const polygonPoints = dataPoints.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <View style={styles.radarContainer}>
      <Svg width={size} height={size + 30} viewBox={`0 0 ${size} ${size + 30}`}>
        {/* Grid circles */}
        {gridLevels.map((level) => {
          const r = (level / 10) * radius;
          const points = Array.from({ length: n }, (_, i) => {
            const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
            return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
          }).join(' ');
          return (
            <Polygon
              key={level}
              points={points}
              fill="none"
              stroke="#e0e0e0"
              strokeWidth={0.5}
            />
          );
        })}

        {/* Axis lines */}
        {labels.map((_, i) => {
          const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
          return (
            <Line
              key={i}
              x1={cx}
              y1={cy}
              x2={cx + radius * Math.cos(angle)}
              y2={cy + radius * Math.sin(angle)}
              stroke="#e0e0e0"
              strokeWidth={0.5}
            />
          );
        })}

        {/* Data polygon */}
        <Polygon
          points={polygonPoints}
          fill="rgba(102, 126, 234, 0.25)"
          stroke={colors.primary}
          strokeWidth={1.5}
        />

        {/* Data points */}
        {dataPoints.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={3} fill={colors.primary} />
        ))}

        {/* Labels */}
        {labels.map((label, i) => {
          const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
          const lx = cx + (radius + 20) * Math.cos(angle);
          const ly = cy + (radius + 20) * Math.sin(angle);
          return (
            <Text
              key={label}
              x={lx}
              y={ly}
              style={{ fontSize: 7, textAnchor: 'middle', fill: colors.textLight }}
            >
              {labelMap[label] || label}
            </Text>
          );
        })}
      </Svg>
    </View>
  );
}

// Footer Component
function PageFooter({ pageNum }) {
  return (
    <View style={styles.pageFooter} fixed>
      <Text>こどもMBTI 詳細レポート</Text>
      <Text>© {new Date().getFullYear()} childmbti.com</Text>
    </View>
  );
}

// Cover Page
function CoverPage({ mbtiType, freeData, tier }) {
  const tierLabel = tier === 'family' ? 'ファミリーレポート' : tier === 'premium' ? 'プレミアムレポート' : 'ベーシックレポート';
  return (
    <Page size="A4" style={styles.coverPage}>
      <View style={styles.coverContent}>
        <Text style={styles.coverTitle}>{tierLabel}</Text>
        <Text style={styles.coverSubtitle}>こどもMBTI 性格分析レポート</Text>
        <Text style={styles.coverType}>{mbtiType}</Text>
        <Text style={styles.coverTypeName}>{freeData.title}</Text>
        <Text style={{ ...styles.coverSubtitle, fontSize: 13 }}>{freeData.subtitle}</Text>
        <View style={{ marginTop: 40 }}>
          <Text style={styles.coverDate}>
            作成日: {new Date().toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' })}
          </Text>
          <Text style={styles.coverBrand}>childmbti.com</Text>
        </View>
      </View>
    </Page>
  );
}

// Basic Section: Personality Summary
function PersonalitySummaryPage({ premiumData, freeData }) {
  return (
    <Page size="A4" style={styles.page}>
      <Text style={styles.sectionTitle}>■ 性格タイプ詳細分析</Text>
      <Text style={styles.paragraph}>{premiumData.personalitySummary}</Text>

      <View style={styles.divider} />

      <Text style={styles.sectionSubtitle}>【強み】</Text>
      {freeData.strengths.map((s, i) => (
        <View key={i} style={styles.bulletItem}>
          <Text style={styles.bulletDot}>●</Text>
          <Text style={styles.bulletText}>{s}</Text>
        </View>
      ))}

      <Text style={styles.sectionSubtitle}>【成長ポイント】</Text>
      {freeData.challenges.map((c, i) => (
        <View key={i} style={styles.bulletItem}>
          <Text style={styles.bulletDot}>○</Text>
          <Text style={styles.bulletText}>{c}</Text>
        </View>
      ))}

      <PageFooter />
    </Page>
  );
}

// Basic Section: Learning Style
function LearningStylePage({ premiumData }) {
  const ls = premiumData.learningStyleDetail;
  return (
    <Page size="A4" style={styles.page}>
      <Text style={styles.sectionTitle}>■ 学習スタイル分析</Text>
      <Text style={styles.paragraph}>{ls.overview}</Text>

      <Text style={styles.sectionSubtitle}>最適な学習方法</Text>
      {ls.bestMethods.map((m, i) => (
        <View key={i} style={styles.bulletItem}>
          <Text style={styles.bulletDot}>✓</Text>
          <Text style={styles.bulletText}>{m}</Text>
        </View>
      ))}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>【おすすめ学習環境】</Text>
        <Text style={styles.cardText}>{ls.studyEnvironment}</Text>
      </View>

      <Text style={styles.sectionSubtitle}>やる気を引き出すコツ</Text>
      {ls.motivationTips.map((t, i) => (
        <View key={i} style={styles.tipCard}>
          <Text style={styles.cardText}>{t}</Text>
        </View>
      ))}

      <Text style={styles.sectionSubtitle}>得意な教科・分野</Text>
      {ls.subjectStrengths.map((s, i) => (
        <View key={i} style={styles.bulletItem}>
          <Text style={styles.bulletDot}>★</Text>
          <Text style={styles.bulletText}>{s}</Text>
        </View>
      ))}

      <PageFooter />
    </Page>
  );
}

// Basic Section: Communication Tips
function CommunicationTipsPage({ premiumData }) {
  return (
    <Page size="A4" style={styles.page}>
      <Text style={styles.sectionTitle}>■ コミュニケーションのコツ</Text>
      {premiumData.communicationTips.map((tip, i) => (
        <View key={i} style={styles.card}>
          <Text style={styles.cardTitle}>{i + 1}. {tip.title}</Text>
          <Text style={styles.cardText}>{tip.description}</Text>
        </View>
      ))}
      <PageFooter />
    </Page>
  );
}

// Premium Section: Parent Guide
function ParentGuidePage({ premiumData }) {
  const pg = premiumData.parentGuide;
  return (
    <>
      <Page size="A4" style={styles.page}>
        <Text style={styles.sectionTitle}>■ 保護者ガイド</Text>

        <Text style={styles.sectionSubtitle}>【効果的な褒め方】</Text>
        {pg.praisingTips.map((tip, i) => (
          <View key={i} style={styles.card}>
            <Text style={{ ...styles.badge }}>{tip.situation}</Text>
            <Text style={styles.cardText}>{tip.approach}</Text>
            <Text style={{ ...styles.cardText, color: colors.success, marginTop: 4 }}>
              ▶ 例: {tip.example}
            </Text>
          </View>
        ))}

        <Text style={styles.sectionSubtitle}>【上手な叱り方】</Text>
        {pg.disciplineTips.map((tip, i) => (
          <View key={i} style={styles.card}>
            <Text style={{ ...styles.badge, backgroundColor: colors.warning }}>{tip.situation}</Text>
            <Text style={styles.cardText}>{tip.approach}</Text>
            <Text style={{ ...styles.cardText, color: colors.warning, marginTop: 4 }}>
              ▶ 例: {tip.example}
            </Text>
          </View>
        ))}

        <PageFooter />
      </Page>

      <Page size="A4" style={styles.page}>
        <Text style={styles.sectionTitle}>■ やる気UP法</Text>
        {pg.motivationMethods.map((m, i) => (
          <View key={i} style={styles.tipCard}>
            <Text style={styles.cardTitle}>{m.method}</Text>
            <Text style={styles.cardText}>{m.howTo}</Text>
            <Text style={{ ...styles.cardText, color: colors.primary, marginTop: 4 }}>
              効果: {m.effect}
            </Text>
          </View>
        ))}
        <PageFooter />
      </Page>
    </>
  );
}

// Premium Section: Friend Compatibility
function FriendCompatibilityPage({ premiumData }) {
  const fc = premiumData.friendCompatibility;
  return (
    <Page size="A4" style={styles.page}>
      <Text style={styles.sectionTitle}>■ 友達相性分析</Text>

      <Text style={styles.sectionSubtitle}>【最高の相性】</Text>
      {fc.bestFriends.map((f, i) => (
        <View key={i} style={styles.compatCard}>
          <Text style={styles.compatType}>◎ {f.type}タイプ</Text>
          <Text style={styles.compatReason}>{f.reason}</Text>
          <Text style={styles.compatTips}>▶ {f.tips}</Text>
        </View>
      ))}

      <Text style={styles.sectionSubtitle}>【良い相性】</Text>
      {fc.goodFriends.map((f, i) => (
        <View key={i} style={styles.compatCard}>
          <Text style={styles.compatType}>○ {f.type}タイプ</Text>
          <Text style={styles.compatReason}>{f.reason}</Text>
          <Text style={styles.compatTips}>▶ {f.tips}</Text>
        </View>
      ))}

      <Text style={styles.sectionSubtitle}>【成長できる相性】</Text>
      {fc.challengingFriends.map((f, i) => (
        <View key={i} style={styles.compatCard}>
          <Text style={styles.compatType}>△ {f.type}タイプ</Text>
          <Text style={styles.compatReason}>{f.reason}</Text>
          <Text style={styles.compatTips}>▶ {f.tips}</Text>
        </View>
      ))}

      <PageFooter />
    </Page>
  );
}

// Premium Section: Extracurricular
function ExtracurricularPage({ premiumData }) {
  return (
    <Page size="A4" style={styles.page}>
      <Text style={styles.sectionTitle}>■ おすすめ習い事</Text>
      {premiumData.extracurricular.map((item, i) => (
        <View key={i} style={styles.card}>
          <Text style={styles.cardTitle}>{i + 1}. {item.activity}</Text>
          <Text style={styles.cardText}>{item.reason}</Text>
          <Text style={{ ...styles.cardText, color: colors.success, marginTop: 4 }}>
            ▶ 効果: {item.benefit}
          </Text>
        </View>
      ))}
      <PageFooter />
    </Page>
  );
}

// Premium Section: Radar Chart
function RadarChartPage({ premiumData, freeData }) {
  return (
    <Page size="A4" style={styles.page}>
      <Text style={styles.sectionTitle}>■ 性格レーダーチャート</Text>
      <Text style={styles.paragraph}>
        {freeData.title}（{freeData.type}）タイプの8つの性格特性をレーダーチャートで可視化しました。
      </Text>
      <RadarChart data={premiumData.radarChart} />
      <View style={styles.divider} />
      <Text style={styles.sectionSubtitle}>各指標の解説</Text>
      {Object.entries(premiumData.radarChart).map(([key, value]) => {
        const labelMap = {
          creativity: '創造性',
          logic: '論理性',
          social: '社交性',
          emotional: '感受性',
          leadership: 'リーダーシップ',
          independence: '独立性',
          adaptability: '適応力',
          persistence: '持続力',
        };
        const barWidth = (value / 10) * 100;
        return (
          <View key={key} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <Text style={{ width: 80, fontSize: 9, color: colors.textLight }}>{labelMap[key]}</Text>
            <View style={{ flex: 1, height: 8, backgroundColor: '#e5e7eb', borderRadius: 4 }}>
              <View style={{ width: `${barWidth}%`, height: 8, backgroundColor: colors.primary, borderRadius: 4 }} />
            </View>
            <Text style={{ width: 28, fontSize: 9, color: colors.primary, textAlign: 'right' }}>{value}/10</Text>
          </View>
        );
      })}
      <PageFooter />
    </Page>
  );
}

// Family Section: Parent-Child Dynamic
function ParentChildDynamicPage({ premiumData }) {
  const pcd = premiumData.parentChildDynamic;
  const dynamics = [
    { label: '外向的な保護者との関係', text: pcd.withExtrovertParent, icon: '[E]' },
    { label: '内向的な保護者との関係', text: pcd.withIntrovertParent, icon: '[I]' },
    { label: '思考型の保護者との関係', text: pcd.withThinkingParent, icon: '[T]' },
    { label: '感情型の保護者との関係', text: pcd.withFeelingParent, icon: '[F]' },
    { label: '判断型の保護者との関係', text: pcd.withJudgingParent, icon: '[J]' },
    { label: '知覚型の保護者との関係', text: pcd.withPerceivingParent, icon: '[P]' },
  ];
  return (
    <Page size="A4" style={styles.page}>
      <Text style={styles.sectionTitle}>■ 親子相性分析</Text>
      {dynamics.map((d, i) => (
        <View key={i} style={styles.card}>
          <Text style={styles.cardTitle}>{d.icon} {d.label}</Text>
          <Text style={styles.cardText}>{d.text}</Text>
        </View>
      ))}
      <PageFooter />
    </Page>
  );
}

// Family Section: Sibling Dynamic
function SiblingDynamicPage({ premiumData }) {
  const sd = premiumData.siblingDynamic;
  return (
    <Page size="A4" style={styles.page}>
      <Text style={styles.sectionTitle}>■ きょうだい相性分析</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>年上のきょうだいとして</Text>
        <Text style={styles.cardText}>{sd.asOlderSibling}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>年下のきょうだいとして</Text>
        <Text style={styles.cardText}>{sd.asYoungerSibling}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>一人っ子として</Text>
        <Text style={styles.cardText}>{sd.asOnlyChild}</Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ ...styles.card, flex: 1 }}>
          <Text style={styles.cardTitle}>【相性の良いタイプ】</Text>
          {sd.bestSiblingTypes.map((t, i) => (
            <Text key={i} style={{ ...styles.cardText, color: colors.success }}>● {t}</Text>
          ))}
        </View>
        <View style={{ ...styles.card, flex: 1 }}>
          <Text style={styles.cardTitle}>【注意が必要なタイプ】</Text>
          {sd.challengingSiblingTypes.map((t, i) => (
            <Text key={i} style={{ ...styles.cardText, color: colors.warning }}>● {t}</Text>
          ))}
        </View>
      </View>

      <PageFooter />
    </Page>
  );
}

// Family Section: Family Strategy
function FamilyStrategyPage({ premiumData }) {
  const fs = premiumData.familyStrategy;
  return (
    <Page size="A4" style={styles.page}>
      <Text style={styles.sectionTitle}>■ 家族コミュニケーション戦略</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>【コミュニケーションスタイル】</Text>
        <Text style={styles.cardText}>{fs.communicationStyle}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>【衝突解決のヒント】</Text>
        <Text style={styles.cardText}>{fs.conflictResolution}</Text>
      </View>

      <Text style={styles.sectionSubtitle}>【おすすめ家族アクティビティ】</Text>
      {fs.familyActivities.map((a, i) => (
        <View key={i} style={styles.bulletItem}>
          <Text style={styles.bulletDot}>★</Text>
          <Text style={styles.bulletText}>{a}</Text>
        </View>
      ))}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>【毎日のルーティンのコツ】</Text>
        <Text style={styles.cardText}>{fs.dailyRoutineTips}</Text>
      </View>

      <View style={styles.tipCard}>
        <Text style={styles.cardTitle}>【特別な瞬間】</Text>
        <Text style={styles.cardText}>{fs.specialMoments}</Text>
      </View>

      <PageFooter />
    </Page>
  );
}

// Main Document Component
export function MbtiPdfReport({ mbtiType, freeData, premiumData, tier }) {
  const isBasic = tier === 'basic';
  const isPremium = tier === 'premium';
  const isFamily = tier === 'family';

  return (
    <Document
      title={`${mbtiType} こどもMBTIレポート`}
      author="こどもMBTI"
      subject={`${freeData.title} - 性格分析レポート`}
    >
      <CoverPage mbtiType={mbtiType} freeData={freeData} tier={tier} />

      {/* Basic tier pages */}
      <PersonalitySummaryPage premiumData={premiumData} freeData={freeData} />
      <LearningStylePage premiumData={premiumData} />
      <CommunicationTipsPage premiumData={premiumData} />

      {/* Premium tier pages */}
      {(isPremium || isFamily) && <ParentGuidePage premiumData={premiumData} />}
      {(isPremium || isFamily) && <FriendCompatibilityPage premiumData={premiumData} />}
      {(isPremium || isFamily) && <ExtracurricularPage premiumData={premiumData} />}
      {(isPremium || isFamily) && <RadarChartPage premiumData={premiumData} freeData={freeData} />}

      {/* Family tier pages */}
      {isFamily && <ParentChildDynamicPage premiumData={premiumData} />}
      {isFamily && <SiblingDynamicPage premiumData={premiumData} />}
      {isFamily && <FamilyStrategyPage premiumData={premiumData} />}
    </Document>
  );
}
