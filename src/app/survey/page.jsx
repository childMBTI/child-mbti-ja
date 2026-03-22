'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { trackTestCompleted } from '../../lib/analytics';
import { calculateMBTI } from '../../lib/mbti-engine';

export default function SurveyPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }} />}>
      <SurveyContent />
    </Suspense>
  );
}

function SurveyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inviteCode = searchParams.get('invite');
  const [phase, setPhase] = useState('age'); // 'age' | 'survey' | 'submitting'
  const [age, setAge] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selectedValue, setSelectedValue] = useState(null);
  const questionStartTime = useRef(Date.now());
  const navTimerRef = useRef(null);
  const { user, supabase } = useAuth();

  // Child-optimized 24 questions (5-point Likert scale) - Japanese
  const questions = [
    // E/I Dimension - 6 questions
    {
      id: 1, category: 'E/I',
      text: 'お友達と一緒に時間を過ごすとき、どんなふうに遊ぶのが好きですか？',
      optionA: 'たくさんのお友達と一緒に遊んだりお話したりするのが好き',
      optionB: '1人か2人の親しいお友達と静かに過ごすのが好き',
    },
    {
      id: 2, category: 'E/I',
      text: '学校が終わって疲れたとき、どうすると元気になりますか？',
      optionA: '家族やお友達とお話したり一緒に遊んだりする',
      optionB: '自分の部屋で静かに休む',
    },
    {
      id: 3, category: 'E/I',
      text: '学校で新しいクラスメートに会ったとき、どうしますか？',
      optionA: '自分から話しかけて友達になろうとする',
      optionB: '相手が先に話しかけてくるのを待つ',
    },
    {
      id: 4, category: 'E/I',
      text: '休日にはどんなことをして過ごすのが好きですか？',
      optionA: 'お友達や家族と一緒に外に出かける',
      optionB: '家で読書をしたり絵を描いたり一人で遊ぶ',
    },
    {
      id: 5, category: 'E/I',
      text: 'お友達と連絡を取るとき、どんな方法が好きですか？',
      optionA: '電話をしたりビデオ通話をしたりするのが好き',
      optionB: 'メッセージを送ったり手紙を書いたりする方が好き',
    },
    {
      id: 6, category: 'E/I',
      text: '授業中やグループ活動では、どんなふうに参加しますか？',
      optionA: 'よく手を挙げて発言し、自分の考えを発表する',
      optionB: 'しっかり聞いて、よく考えてから話す',
    },

    // S/N Dimension - 6 questions
    {
      id: 7, category: 'S/N',
      text: '新しいことを勉強するとき、どんな方法が好きですか？',
      optionA: '実際の例を使って一歩ずつ学ぶのが好き',
      optionB: '最初に全体的な概念を理解して、いろいろな可能性を想像するのが好き',
    },
    {
      id: 8, category: 'S/N',
      text: '問題を解決するとき、どうしますか？',
      optionA: '前にうまくいった方法を使う',
      optionB: '新しい創造的な解決方法を考える',
    },
    {
      id: 9, category: 'S/N',
      text: 'お友達とお話するとき、どんな話題が好きですか？',
      optionA: '今日起こった面白いことや学んだかっこいい知識',
      optionB: '将来の夢や想像力豊かなアイデア',
    },
    {
      id: 10, category: 'S/N',
      text: '家族旅行では、どんなことが一番楽しみですか？',
      optionA: '楽しいことがあるとわかっている場所に行くこと',
      optionB: '今まで行ったことのない新しい場所を探検すること',
    },
    {
      id: 11, category: 'S/N',
      text: '宿題やプロジェクトをするとき、どんなふうに進めますか？',
      optionA: '一つひとつの手順を丁寧に確認しながら進める',
      optionB: '全体を考えてから始める',
    },
    {
      id: 12, category: 'S/N',
      text: 'どんな本や映画が一番好きですか？',
      optionA: '現実の生活や実際に起こりそうな話',
      optionB: '魔法や想像の世界があるファンタジーの話',
    },

    // T/F Dimension - 6 questions
    {
      id: 13, category: 'T/F',
      text: '何かを決めるとき、どんなことが決断の助けになりますか？',
      optionA: '何が一番合理的で公平かを考える',
      optionB: '人の気持ちがどうなるかを考える',
    },
    {
      id: 14, category: 'T/F',
      text: 'お友達が間違いをしたとき、どうしますか？',
      optionA: '問題がどこにあるかを見つけて、解決方法を考える手伝いをする',
      optionB: '気持ちを楽にしてあげて、大丈夫だと伝える',
    },
    {
      id: 15, category: 'T/F',
      text: 'お友達同士がけんかしているとき、どうしますか？',
      optionA: '事実に基づいて誰が正しいかを判断しようとする',
      optionB: 'みんなが仲直りできるように、それぞれの気持ちを楽にしてあげる',
    },
    {
      id: 16, category: 'T/F',
      text: 'お友達が助けを求めてきたとき、どんなふうに手伝いますか？',
      optionA: '問題解決の良いアイデアを提案する',
      optionB: '気持ちを聞いて、支えてあげる',
    },
    {
      id: 17, category: 'T/F',
      text: '他の子どもたちを見るとき、主にどんなことに注目しますか？',
      optionA: 'どれくらい賢くて、何が得意かということ',
      optionB: 'どれくらい優しくて、頑張っているかということ',
    },
    {
      id: 18, category: 'T/F',
      text: 'グループで決めごとをするとき、何が一番大切ですか？',
      optionA: 'みんなにとって公平なルールであることを確認する',
      optionB: 'みんなの気持ちを考慮することを確認する',
    },

    // J/P Dimension - 6 questions
    {
      id: 19, category: 'J/P',
      text: '一日の過ごし方は、どんなふうに決めるのが好きですか？',
      optionA: '何をするかを計画して、その計画通りに進めるのが好き',
      optionB: '柔軟に対応して、何が起こるかを見るのが好き',
    },
    {
      id: 20, category: 'J/P',
      text: '終わっていない宿題があるとき、どんな気持ちになりますか？',
      optionA: '心配になって、すぐに終わらせたくなる',
      optionB: 'あまり心配にならず、後でやればいいと思う',
    },
    {
      id: 21, category: 'J/P',
      text: '計画や約束についてどう思いますか？',
      optionA: '計画は大切で、守るべきものだと思う',
      optionB: 'もっと良いことがあったら、計画は変更してもいいと思う',
    },
    {
      id: 22, category: 'J/P',
      text: '学校の遠足では、どんなスタイルが好きですか？',
      optionA: '事前にすべてのことを計画しておく',
      optionB: '現地に着いてから何をするかを決める',
    },
    {
      id: 23, category: 'J/P',
      text: '学校のプロジェクトをするとき、どんなふうに進めるのが好きですか？',
      optionA: '最初から最後まで順番に段階的に進める',
      optionB: '面白い部分から始めて、やりたいことをやる',
    },
    {
      id: 24, category: 'J/P',
      text: '何かを決めなければいけないとき、あなたはどんな感じですか？',
      optionA: 'よく考えて決めたら、その選択を守る',
      optionB: '選択肢を開いたままにして、後で決めるのが好き',
    },
  ];

  // Likert scale options
  const likertOptions = [
    { value: -2, label: '完全にこっち!', size: 'lg', side: 'A' },
    { value: -1, label: '少しこっち', size: 'md', side: 'A' },
    { value: 0,  label: 'どちらも同じ', size: 'sm', side: 'N' },
    { value: 1,  label: '少しこっち', size: 'md', side: 'B' },
    { value: 2,  label: '完全にこっち!', size: 'lg', side: 'B' },
  ];

  const categoryLabels = {
    'E/I': 'エネルギーの方向',
    'S/N': '認識の仕方',
    'T/F': '判断の仕方',
    'J/P': '生活スタイル',
  };

  const progress = phase === 'age' ? 0 : ((currentQuestion + 1) / questions.length) * 100;
  const currentQ = phase === 'survey' ? questions[currentQuestion] : null;

  // Reset timer when question changes
  useEffect(() => {
    if (phase === 'survey') {
      questionStartTime.current = Date.now();
    }
  }, [currentQuestion, phase]);

  const handleAgeSelect = (selectedAge) => {
    setAge(selectedAge);
    setPhase('survey');
  };

  const handleLikertSelect = (value) => {
    setSelectedValue(value);
  };

  const handleNext = () => {
    if (selectedValue === null) return;

    const responseTime = Date.now() - questionStartTime.current;
    const newAnswers = [...answers, {
      questionId: questions[currentQuestion].id,
      likertValue: selectedValue,
      responseTime,
      category: questions[currentQuestion].category,
    }];

    setAnswers(newAnswers);
    setSelectedValue(null);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      calculateAndRedirect(newAnswers);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      const prevAnswer = answers[answers.length - 1];
      setSelectedValue(prevAnswer?.likertValue ?? null);
      setCurrentQuestion(currentQuestion - 1);
      setAnswers(answers.slice(0, -1));
    }
  };

  const calculateAndRedirect = async (finalAnswers) => {
    setPhase('submitting');

    try {
      if (typeof window === 'undefined') throw new Error('Client-side only');

      // Use new engine
      const result = calculateMBTI(finalAnswers, age);
      const { mbtiType } = result;

      const validTypes = [
        'INTJ','INTP','ENTJ','ENTP','INFJ','INFP','ENFJ','ENFP',
        'ISTJ','ISFJ','ESTJ','ESFJ','ISTP','ISFP','ESTP','ESFP',
      ];

      if (!validTypes.includes(mbtiType)) {
        throw new Error(`Invalid MBTI type: ${mbtiType}`);
      }

      // Store enhanced result
      try {
        const resultData = {
          ...result,
          answers: finalAnswers,
          completedAt: new Date().toISOString(),
          language: 'ja',
        };
        localStorage.setItem(`mbti-result-${mbtiType}`, JSON.stringify(resultData));
        // Also store as latest result for easy access
        localStorage.setItem('mbti-latest-result', JSON.stringify(resultData));
      } catch (storageError) {
        console.warn('Failed to save to localStorage:', storageError);
      }

      // Save to Supabase if user is logged in
      if (user && supabase) {
        try {
          await supabase.from('test_results').insert({
            user_id: user.id,
            mbti_type: result.mbtiType,
            dimension_scores: result.scores,
            answers: finalAnswers,
          });
        } catch (dbError) {
          console.warn('Failed to save to Supabase:', dbError);
        }
      }

      // Save invite code association if present
      if (inviteCode) {
        try {
          localStorage.setItem('pendingInvite', JSON.stringify({
            code: inviteCode,
            mbtiType: mbtiType,
            timestamp: Date.now()
          }));
        } catch (inviteStorageError) {
          console.warn('Failed to save invite to localStorage:', inviteStorageError);
        }
      }

      // GA4: track test completion
      trackTestCompleted(mbtiType);

      await new Promise(resolve => setTimeout(resolve, 2000));
      router.push(`/result/${mbtiType.toLowerCase()}`);

      navTimerRef.current = setTimeout(() => {
        if (typeof window !== 'undefined') {
          window.location.href = `/result/${mbtiType.toLowerCase()}`;
        }
      }, 3000);
    } catch (error) {
      console.error('Error in calculateAndRedirect:', error);
      alert('結果の計算中にエラーが発生しました。もう一度お試しください。');
      setPhase('survey');
    }
  };

  // Keyboard shortcuts
  const handleNextRef = useRef(handleNext);
  handleNextRef.current = handleNext;

  useEffect(() => {
    if (phase !== 'survey') return;
    const handleKeyPress = (e) => {
      if (e.key >= '1' && e.key <= '5') {
        const idx = parseInt(e.key) - 1;
        setSelectedValue(likertOptions[idx].value);
      } else if (e.key === 'Enter') {
        handleNextRef.current();
      } else if (e.key === 'Escape') {
        router.push('/');
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [phase, router]);

  // ── Age Selection Phase ──
  if (phase === 'age') {
    return (
      <div className="survey-container">
        <div className="age-card">
          <h2 className="age-title">お子さんの年齢を教えてください</h2>
          <p className="age-subtitle">年齢に応じて精度が補正されます</p>
          <div className="age-grid">
            {Array.from({ length: 11 }, (_, i) => i + 6).map((y) => (
              <button
                key={y}
                className={`age-button ${age === y ? 'selected' : ''}`}
                onClick={() => handleAgeSelect(y)}
              >
                {y}歳
              </button>
            ))}
          </div>
        </div>
        <style jsx>{`${baseStyles}${ageStyles}`}</style>
      </div>
    );
  }

  // ── Submitting Phase ──
  if (phase === 'submitting') {
    return (
      <div className="survey-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner"></div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: '#374151', marginBottom: 8 }}>
            AIが性格を精密分析中...
          </h2>
          <p style={{ color: '#6B7280', fontSize: 16 }}>
            加重スコアリング＋ベイジアン型推論中
          </p>
        </div>
        <style jsx>{`${baseStyles}
          .spinner {
            width: 64px; height: 64px;
            border: 3px solid #E5E7EB;
            border-top-color: #4F46E5;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
            margin: 0 auto 24px;
          }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  // ── Survey Phase ──
  return (
    <div className="survey-container">
      <header className="seo-header">
        <h1 className="visually-hidden">こども MBTI 性格テスト 質問 {currentQuestion + 1}番</h1>
      </header>

      {/* Progress */}
      <div className="progress-header">
        <div className="progress-info">
          <span className="progress-text">
            {categoryLabels[currentQ.category]} · 第 {currentQuestion + 1}問 / 全 {questions.length}問
          </span>
          <span className="progress-percent">{Math.round(progress)}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }}></div>
        </div>
      </div>

      {/* Question */}
      <main className="question-card">
        <div className="question-category">
          {categoryLabels[currentQ.category]}
        </div>

        <h2 className="question-text">{currentQ.text}</h2>

        {/* Likert Scale */}
        <div className="likert-container">
          {/* Option A label */}
          <div className="option-label option-a">
            <span className="option-badge">A</span>
            <span>{currentQ.optionA}</span>
          </div>

          {/* 5-point scale */}
          <div className="likert-scale">
            {likertOptions.map((opt) => (
              <button
                key={opt.value}
                className={`likert-btn likert-${opt.size} ${opt.side === 'A' ? 'side-a' : opt.side === 'B' ? 'side-b' : 'side-n'} ${selectedValue === opt.value ? 'selected' : ''}`}
                onClick={() => handleLikertSelect(opt.value)}
                title={opt.label}
              >
                <span className="likert-dot"></span>
                <span className="likert-label">{opt.label}</span>
              </button>
            ))}
          </div>

          {/* Option B label */}
          <div className="option-label option-b">
            <span className="option-badge">B</span>
            <span>{currentQ.optionB}</span>
          </div>
        </div>

        <div className="question-hint">
          正解はありません！素直な気持ちで答えてください。
        </div>
      </main>

      {/* Navigation */}
      <div className="navigation-buttons">
        <button
          className="nav-button prev-button"
          onClick={handlePrevious}
          disabled={currentQuestion === 0}
        >
          前の問題
        </button>
        <button
          className="nav-button next-button"
          onClick={handleNext}
          disabled={selectedValue === null}
        >
          {currentQuestion === questions.length - 1 ? '結果を見る!' : '次の問題'}
        </button>
      </div>

      <style jsx>{`${baseStyles}${surveyStyles}`}</style>
    </div>
  );
}

// ============================================================
// Styles
// ============================================================

const baseStyles = `
  .survey-container {
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    position: relative;
    padding: 20px;
    display: flex;
    flex-direction: column;
  }
  .survey-container::before {
    content: '';
    position: absolute;
    inset: 0;
    background:
      radial-gradient(circle at 20% 80%, rgba(120,119,198,0.3) 0%, transparent 50%),
      radial-gradient(circle at 80% 20%, rgba(255,120,198,0.3) 0%, transparent 50%),
      radial-gradient(circle at 40% 40%, rgba(120,219,226,0.2) 0%, transparent 50%);
    pointer-events: none;
  }
  .visually-hidden {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0;
  }
  .seo-header { position: absolute; top: 0; left: 0; }
`;

const ageStyles = `
  .age-card {
    background: rgba(255,255,255,0.95);
    backdrop-filter: blur(20px);
    border-radius: 32px;
    padding: 48px;
    margin: auto;
    max-width: 520px;
    width: 100%;
    box-shadow: 0 32px 64px rgba(0,0,0,0.12);
    position: relative;
    z-index: 10;
    text-align: center;
  }
  .age-title {
    font-size: 28px;
    font-weight: 800;
    background: linear-gradient(135deg, #1F2937, #4F46E5);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 8px;
  }
  .age-subtitle {
    font-size: 15px;
    color: #6B7280;
    margin-bottom: 32px;
  }
  .age-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
  }
  .age-button {
    padding: 16px 8px;
    border: 2px solid #E5E7EB;
    border-radius: 16px;
    background: white;
    font-size: 18px;
    font-weight: 700;
    color: #374151;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .age-button:hover {
    border-color: #4F46E5;
    background: #EEF2FF;
    transform: translateY(-2px);
  }
  .age-button.selected {
    border-color: #4F46E5;
    background: #4F46E5;
    color: white;
  }
  @media (max-width: 480px) {
    .age-card { padding: 32px 24px; }
    .age-grid { grid-template-columns: repeat(3, 1fr); }
  }
`;

const surveyStyles = `
  .progress-header {
    background: rgba(255,255,255,0.95);
    backdrop-filter: blur(20px);
    border-radius: 20px;
    padding: 24px;
    margin-bottom: 20px;
    box-shadow: 0 16px 40px rgba(0,0,0,0.08);
    position: relative;
    z-index: 10;
  }
  .progress-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .progress-text {
    font-size: 15px;
    font-weight: 700;
    color: #374151;
  }
  .progress-percent {
    font-size: 20px;
    font-weight: 800;
    background: linear-gradient(45deg, #4F46E5, #7C3AED);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  .progress-bar {
    width: 100%;
    height: 10px;
    background: #E5E7EB;
    border-radius: 10px;
    overflow: hidden;
  }
  .progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #4F46E5, #7C3AED, #EC4899);
    border-radius: 10px;
    transition: width 0.6s ease;
  }

  .question-card {
    background: rgba(255,255,255,0.95);
    backdrop-filter: blur(20px);
    border-radius: 28px;
    padding: 40px;
    margin-bottom: 20px;
    box-shadow: 0 24px 48px rgba(0,0,0,0.1);
    flex: 1;
    position: relative;
    z-index: 10;
  }
  .question-category {
    display: inline-block;
    background: linear-gradient(135deg, #4F46E5, #7C3AED);
    color: white;
    padding: 8px 20px;
    border-radius: 20px;
    font-size: 14px;
    font-weight: 700;
    margin-bottom: 24px;
  }
  .question-text {
    font-size: 26px;
    font-weight: 800;
    color: #1F2937;
    line-height: 1.4;
    margin-bottom: 32px;
  }

  /* Likert Container */
  .likert-container {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .option-label {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 18px;
    border-radius: 14px;
    font-size: 15px;
    font-weight: 600;
    color: #374151;
    line-height: 1.4;
  }
  .option-a {
    background: linear-gradient(135deg, rgba(59,130,246,0.08), rgba(59,130,246,0.04));
    border: 1px solid rgba(59,130,246,0.15);
  }
  .option-b {
    background: linear-gradient(135deg, rgba(239,68,68,0.08), rgba(239,68,68,0.04));
    border: 1px solid rgba(239,68,68,0.15);
  }
  .option-badge {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    font-size: 14px;
    font-weight: 800;
    flex-shrink: 0;
  }
  .option-a .option-badge {
    background: #3B82F6;
    color: white;
  }
  .option-b .option-badge {
    background: #EF4444;
    color: white;
  }

  /* Likert Scale */
  .likert-scale {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 16px 8px;
    position: relative;
  }
  .likert-scale::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 15%;
    right: 15%;
    height: 3px;
    background: linear-gradient(90deg, #3B82F6, #9CA3AF, #EF4444);
    border-radius: 2px;
    transform: translateY(-8px);
    z-index: 0;
    opacity: 0.3;
  }
  .likert-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    background: none;
    border: none;
    cursor: pointer;
    position: relative;
    z-index: 1;
    padding: 4px;
    transition: transform 0.2s ease;
    flex: 1;
    max-width: 80px;
  }
  .likert-btn:hover {
    transform: scale(1.1);
  }
  .likert-dot {
    display: block;
    border-radius: 50%;
    border: 3px solid #D1D5DB;
    background: white;
    transition: all 0.2s ease;
    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  }
  .likert-lg .likert-dot { width: 44px; height: 44px; }
  .likert-md .likert-dot { width: 36px; height: 36px; }
  .likert-sm .likert-dot { width: 30px; height: 30px; }

  .side-a .likert-dot { border-color: rgba(59,130,246,0.4); }
  .side-b .likert-dot { border-color: rgba(239,68,68,0.4); }
  .side-n .likert-dot { border-color: rgba(156,163,175,0.5); }

  .likert-btn.selected .likert-dot {
    transform: scale(1.15);
  }
  .side-a.selected .likert-dot {
    background: #3B82F6;
    border-color: #2563EB;
    box-shadow: 0 0 0 4px rgba(59,130,246,0.2), 0 4px 12px rgba(59,130,246,0.3);
  }
  .side-b.selected .likert-dot {
    background: #EF4444;
    border-color: #DC2626;
    box-shadow: 0 0 0 4px rgba(239,68,68,0.2), 0 4px 12px rgba(239,68,68,0.3);
  }
  .side-n.selected .likert-dot {
    background: #6B7280;
    border-color: #4B5563;
    box-shadow: 0 0 0 4px rgba(107,114,128,0.2), 0 4px 12px rgba(107,114,128,0.3);
  }
  .likert-label {
    font-size: 11px;
    font-weight: 600;
    color: #9CA3AF;
    text-align: center;
    white-space: nowrap;
  }
  .likert-btn.selected .likert-label {
    color: #374151;
    font-weight: 700;
  }

  .question-hint {
    text-align: center;
    font-size: 13px;
    color: #9CA3AF;
    margin-top: 16px;
    font-weight: 500;
  }

  /* Navigation */
  .navigation-buttons {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    position: relative;
    z-index: 10;
  }
  .nav-button {
    flex: 1;
    padding: 18px 24px;
    border: none;
    border-radius: 16px;
    font-size: 17px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.3s ease;
  }
  .prev-button {
    background: rgba(255,255,255,0.9);
    color: #6B7280;
    border: 2px solid rgba(229,231,235,0.8);
  }
  .prev-button:hover:not(:disabled) {
    background: white;
    color: #374151;
    transform: translateY(-2px);
  }
  .prev-button:disabled { opacity: 0.5; cursor: not-allowed; }
  .next-button {
    background: linear-gradient(135deg, #4F46E5, #7C3AED);
    color: white;
    box-shadow: 0 8px 20px rgba(79,70,229,0.35);
  }
  .next-button:hover:not(:disabled) {
    background: linear-gradient(135deg, #4338CA, #6D28D9);
    transform: translateY(-3px);
    box-shadow: 0 12px 28px rgba(79,70,229,0.4);
  }
  .next-button:disabled { opacity: 0.5; cursor: not-allowed; }

  @media (max-width: 768px) {
    .survey-container { padding: 16px; }
    .progress-header { padding: 20px; margin-bottom: 16px; }
    .question-card { padding: 28px 20px; }
    .question-text { font-size: 22px; margin-bottom: 24px; }
    .likert-scale { gap: 4px; padding: 12px 0; }
    .likert-lg .likert-dot { width: 38px; height: 38px; }
    .likert-md .likert-dot { width: 30px; height: 30px; }
    .likert-sm .likert-dot { width: 26px; height: 26px; }
    .likert-label { font-size: 10px; }
    .option-label { font-size: 14px; padding: 12px 14px; }
    .navigation-buttons { gap: 12px; }
    .nav-button { font-size: 16px; padding: 16px 20px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .likert-btn, .nav-button, .progress-fill { transition: none; }
  }
`;
