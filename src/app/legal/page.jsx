'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LegalPage() {
  const router = useRouter();

  return (
    <div className="legal-container">
      <div className="legal-content">
        <button className="back-button" onClick={() => router.back()}>
          ← 戻る
        </button>

        <h1 className="legal-title">特定商取引法に基づく表記</h1>

        <table className="legal-table">
          <tbody>
            <tr>
              <th>販売業者</th>
              <td>こどもMBTI運営事務局</td>
            </tr>
            <tr>
              <th>運営責任者</th>
              <td>カン・ドクホ (Kang DeokHo)</td>
            </tr>
            <tr>
              <th>所在地</th>
              <td>請求があった場合には遅滞なく開示いたします。</td>
            </tr>
            <tr>
              <th>電話番号</th>
              <td>請求があった場合には遅滞なく開示いたします。</td>
            </tr>
            <tr>
              <th>メールアドレス</th>
              <td>admin@childmbti.com</td>
            </tr>
            <tr>
              <th>URLサイト</th>
              <td>https://jp.childmbti.com</td>
            </tr>
            <tr>
              <th>販売価格</th>
              <td>
                各商品ページに記載しております。<br />
                ・ベーシックレポート: ¥980（税込）<br />
                ・プレミアムレポート: ¥1,480（税込）<br />
                ・ファミリーレポート: ¥2,980（税込）
              </td>
            </tr>
            <tr>
              <th>商品代金以外の必要料金</th>
              <td>なし（消費税込み価格表示）</td>
            </tr>
            <tr>
              <th>支払方法</th>
              <td>クレジットカード、PayPay、コンビニ決済</td>
            </tr>
            <tr>
              <th>支払時期</th>
              <td>クレジットカード：ご注文時に即時決済<br />PayPay：ご注文時に即時決済<br />コンビニ決済：ご注文後3日以内</td>
            </tr>
            <tr>
              <th>商品の引渡し時期</th>
              <td>決済完了後、マイページより即時ダウンロード可能</td>
            </tr>
            <tr>
              <th>返品・交換について</th>
              <td>
                デジタルコンテンツという商品の性質上、ダウンロード後の返品・返金はお受けできません。<br />
                ダウンロード前であれば、購入日から7日以内に限り返金を承ります。<br />
                admin@childmbti.com までご連絡ください。
              </td>
            </tr>
            <tr>
              <th>動作環境</th>
              <td>PDF閲覧が可能なデバイス（PC、スマートフォン、タブレット）</td>
            </tr>
          </tbody>
        </table>

        <h2 className="section-title">プライバシーポリシー</h2>

        <div className="policy-section">
          <h3>1. 個人情報の収集</h3>
          <p>当サービスでは、以下の情報を収集することがあります：</p>
          <ul>
            <li>メールアドレス（アカウント登録時）</li>
            <li>氏名またはニックネーム（Google認証時）</li>
            <li>テスト回答結果（サービス提供のため）</li>
            <li>決済に必要な情報（決済代行会社経由）</li>
          </ul>

          <h3>2. 個人情報の利用目的</h3>
          <ul>
            <li>サービスの提供およびサポート</li>
            <li>購入商品（PDFレポート）の生成と配信</li>
            <li>お問い合わせへの対応</li>
            <li>サービスの改善・開発</li>
          </ul>

          <h3>3. 個人情報の第三者提供</h3>
          <p>
            お客様の個人情報は、法令に基づく場合を除き、お客様の同意なく第三者に提供することはありません。
            ただし、決済処理に必要な範囲で決済代行会社（KOMOJU）に情報を提供します。
          </p>

          <h3>4. Cookieの使用</h3>
          <p>
            当サービスでは、ログイン状態の維持やサービス改善のためにCookieを使用しています。
            ブラウザの設定によりCookieを無効にすることも可能ですが、一部のサービスが利用できなくなる場合があります。
          </p>

          <h3>5. アクセス解析ツール</h3>
          <p>
            当サービスでは、Google Analytics及びGoogle Tag Managerを使用しています。
            これらのツールはCookieを使用してデータを収集しますが、個人を特定するものではありません。
          </p>

          <h3>6. お問い合わせ</h3>
          <p>
            個人情報の取り扱いに関するお問い合わせは、以下までご連絡ください。<br />
            メール: <a href="mailto:admin@childmbti.com">admin@childmbti.com</a>
          </p>
        </div>

        <div className="related-links">
          <a href="/tokusho" className="related-link">
            特定商取引法に基づく表記はこちら →
          </a>
          <Link href="/privacy" className="related-link">
            プライバシーポリシー（詳細版）→
          </Link>
        </div>

        <p className="legal-updated">最終更新日: 2026年3月20日</p>
      </div>

      <style jsx>{`
        .legal-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 40px 20px;
          font-family: 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', sans-serif;
        }

        .legal-content {
          max-width: 800px;
          margin: 0 auto;
          background: rgba(255, 255, 255, 0.95);
          border-radius: 20px;
          padding: 40px;
        }

        .back-button {
          background: #667eea;
          border: none;
          color: white;
          padding: 8px 20px;
          border-radius: 20px;
          cursor: pointer;
          font-size: 14px;
          margin-bottom: 24px;
          transition: all 0.2s;
        }

        .back-button:hover {
          background: #5a6fd6;
        }

        .legal-title {
          font-size: 24px;
          color: #1a1a2e;
          margin-bottom: 30px;
          padding-bottom: 12px;
          border-bottom: 2px solid #667eea;
        }

        .legal-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 40px;
        }

        .legal-table th,
        .legal-table td {
          border: 1px solid #e5e7eb;
          padding: 14px 16px;
          text-align: left;
          font-size: 14px;
          line-height: 1.7;
        }

        .legal-table th {
          background: #f8f9ff;
          color: #1a1a2e;
          font-weight: 600;
          width: 180px;
          white-space: nowrap;
        }

        .legal-table td {
          color: #555;
        }

        .section-title {
          font-size: 20px;
          color: #1a1a2e;
          margin: 40px 0 20px;
          padding-bottom: 8px;
          border-bottom: 2px solid #667eea;
        }

        .policy-section h3 {
          font-size: 16px;
          color: #1a1a2e;
          margin: 24px 0 10px;
        }

        .policy-section p {
          font-size: 14px;
          color: #555;
          line-height: 1.8;
          margin-bottom: 12px;
        }

        .policy-section ul {
          padding-left: 24px;
          margin-bottom: 16px;
        }

        .policy-section li {
          font-size: 14px;
          color: #555;
          line-height: 1.8;
          margin-bottom: 4px;
        }

        .policy-section a {
          color: #667eea;
        }

        .related-links {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          justify-content: flex-end;
          margin-top: 32px;
          margin-bottom: 16px;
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

        .legal-updated {
          text-align: right;
          font-size: 12px;
          color: #999;
          margin-top: 12px;
        }

        @media (max-width: 768px) {
          .legal-content {
            padding: 24px 16px;
          }

          .legal-table th {
            width: 100px;
            font-size: 12px;
          }

          .legal-table td {
            font-size: 12px;
          }
        }
      `}</style>
    </div>
  );
}
