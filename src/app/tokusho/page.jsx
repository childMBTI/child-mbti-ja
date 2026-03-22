'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function TokushoPage() {
  const router = useRouter();

  return (
    <div className="tokusho-container">
      <div className="tokusho-content">
        <button className="back-button" onClick={() => router.back()}>
          ← 戻る
        </button>

        <h1 className="page-title">特定商取引法に基づく表記</h1>
        <p className="page-subtitle">
          特定商取引に関する法律第11条に基づく表示
        </p>

        <table className="disclosure-table">
          <tbody>
            <tr>
              <th>販売業者</th>
              <td>Child MBTI（childmbti.com）</td>
            </tr>
            <tr>
              <th>運営者</th>
              <td>代表者（個人事業者）</td>
            </tr>
            <tr>
              <th>所在地</th>
              <td>お問い合わせにて開示いたします</td>
            </tr>
            <tr>
              <th>電話番号</th>
              <td>お問い合わせにて開示いたします</td>
            </tr>
            <tr>
              <th>メールアドレス</th>
              <td>
                <a href="mailto:admin@childmbti.com" className="mail-link">
                  admin@childmbti.com
                </a>
              </td>
            </tr>
            <tr>
              <th>販売URL</th>
              <td>
                <a
                  href="https://jp.childmbti.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mail-link"
                >
                  https://jp.childmbti.com
                </a>
              </td>
            </tr>
            <tr>
              <th>販売価格</th>
              <td>
                ・ベーシックレポート：¥980（税込）<br />
                ・プレミアムレポート：¥1,480（税込）<br />
                ・ファミリーパッケージ：¥2,980（税込）
              </td>
            </tr>
            <tr>
              <th>お支払い方法</th>
              <td>クレジットカード / PayPay / コンビニ払い（KOMOJU決済）</td>
            </tr>
            <tr>
              <th>お支払い時期</th>
              <td>ご注文時にお支払い</td>
            </tr>
            <tr>
              <th>商品の引き渡し時期</th>
              <td>
                決済完了後、マイページよりPDFを即時ダウンロード可能
              </td>
            </tr>
            <tr>
              <th>返品・交換について</th>
              <td>
                デジタルコンテンツのため、ダウンロード開始後の返品・返金はいたしかねます。<br />
                ダウンロード前であれば、
                <a href="mailto:admin@childmbti.com" className="mail-link">
                  admin@childmbti.com
                </a>{' '}
                までご連絡いただければ返金対応いたします。
              </td>
            </tr>
            <tr>
              <th>動作環境</th>
              <td>
                PDFリーダーが利用可能なPC・スマートフォン・タブレット
              </td>
            </tr>
          </tbody>
        </table>

        <div className="notice-box">
          <p>
            ご不明な点がございましたら、
            <a href="mailto:admin@childmbti.com" className="mail-link">
              admin@childmbti.com
            </a>{' '}
            までお気軽にお問い合わせください。通常2営業日以内にご返信いたします。
          </p>
        </div>

        <div className="related-links">
          <Link href="/legal" className="related-link">
            プライバシーポリシーはこちら →
          </Link>
        </div>

        <p className="page-updated">最終更新日: 2026年3月21日</p>
      </div>

      <style jsx>{`
        .tokusho-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
          padding: 40px 20px;
          font-family: 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', sans-serif;
        }

        .tokusho-content {
          max-width: 820px;
          margin: 0 auto;
          background: rgba(255, 255, 255, 0.96);
          border-radius: 20px;
          padding: 48px 48px 40px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
        }

        .back-button {
          background: linear-gradient(135deg, #667eea, #764ba2);
          border: none;
          color: white;
          padding: 10px 22px;
          border-radius: 24px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 32px;
          display: inline-block;
          transition: opacity 0.2s, transform 0.2s;
        }

        .back-button:hover {
          opacity: 0.85;
          transform: translateX(-2px);
        }

        .page-title {
          font-size: 26px;
          font-weight: 700;
          color: #1a1a2e;
          margin: 0 0 8px;
          padding-bottom: 14px;
          border-bottom: 3px solid #667eea;
        }

        .page-subtitle {
          font-size: 13px;
          color: #888;
          margin: 0 0 32px;
        }

        .disclosure-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 32px;
          font-size: 14px;
        }

        .disclosure-table th,
        .disclosure-table td {
          border: 1px solid #e2e4f0;
          padding: 14px 18px;
          text-align: left;
          line-height: 1.8;
          vertical-align: top;
        }

        .disclosure-table tr:nth-child(odd) .disclosure-table th,
        .disclosure-table tr:nth-child(odd) td {
          background: #fafbff;
        }

        .disclosure-table th {
          background: linear-gradient(135deg, #f0f2ff, #f5f0ff);
          color: #2d2d5e;
          font-weight: 700;
          width: 200px;
          white-space: nowrap;
        }

        .disclosure-table td {
          color: #444;
        }

        .disclosure-table tr:hover td {
          background: #f8f9ff;
        }

        .mail-link {
          color: #667eea;
          text-decoration: none;
          font-weight: 500;
        }

        .mail-link:hover {
          text-decoration: underline;
          color: #764ba2;
        }

        .notice-box {
          background: linear-gradient(135deg, #f0f2ff, #f5f0ff);
          border-left: 4px solid #667eea;
          border-radius: 0 10px 10px 0;
          padding: 18px 22px;
          margin-bottom: 32px;
        }

        .notice-box p {
          font-size: 14px;
          color: #555;
          line-height: 1.7;
          margin: 0;
        }

        .related-links {
          display: flex;
          justify-content: flex-end;
          margin-bottom: 24px;
        }

        .related-link {
          color: #667eea;
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          padding: 10px 20px;
          border: 2px solid #667eea;
          border-radius: 24px;
          transition: all 0.2s;
        }

        .related-link:hover {
          background: #667eea;
          color: white;
        }

        .page-updated {
          text-align: right;
          font-size: 12px;
          color: #aaa;
          margin: 0;
        }

        @media (max-width: 768px) {
          .tokusho-content {
            padding: 28px 18px 28px;
          }

          .page-title {
            font-size: 20px;
          }

          .disclosure-table th {
            width: 110px;
            font-size: 12px;
            padding: 12px 10px;
            white-space: normal;
          }

          .disclosure-table td {
            font-size: 12px;
            padding: 12px 10px;
          }

          .related-links {
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
}
