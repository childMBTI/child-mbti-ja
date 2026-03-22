'use client';

import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <div className="privacy-container">
      <head>
        <title>プライバシーポリシー | こどもMBTI</title>
        <meta name="description" content="こどもMBTI（jp.childmbti.com）のプライバシーポリシーです。お子様の個人情報の取り扱い、収集する情報、利用目的、第三者提供、Cookie使用についてご説明します。" />
      </head>
      <div className="privacy-content">
        <Link href="/" className="back-button">
          ← ホームに戻る
        </Link>

        <div className="header-block">
          <h1 className="page-title">プライバシーポリシー</h1>
          <p className="page-subtitle">
            個人情報の保護に関する方針（Privacy Policy）
          </p>
        </div>

        <div className="intro-box">
          <p>
            こどもMBTI（以下「当サービス」）は、6歳〜16歳のお子様を対象とした性格タイプ診断サービスです。
            当サービスでは、お子様およびその保護者の皆様の個人情報を大切に扱うことを最優先に考えています。
            本プライバシーポリシーは、当サービスにおける個人情報の取り扱いについて説明するものです。
          </p>
        </div>

        {/* Section 1 */}
        <section className="policy-section">
          <h2 className="section-title">
            <span className="section-num">1</span>
            個人情報の取り扱いについて
          </h2>
          <p>
            当サービスは、個人情報の保護に関する法律（個人情報保護法）を遵守し、
            お客様の個人情報を適切に管理・保護します。収集した個人情報は、
            本ポリシーに定める目的の範囲内でのみ利用します。
          </p>
        </section>

        {/* Section 2 */}
        <section className="policy-section">
          <h2 className="section-title">
            <span className="section-num">2</span>
            収集する情報
          </h2>
          <p>当サービスでは、以下の情報を収集することがあります。</p>

          <h3 className="subsection-title">アカウント情報</h3>
          <ul>
            <li>
              <strong>お名前またはニックネーム</strong>
              ：Google アカウント認証（Google OAuth）でのログイン時にGoogle アカウントから取得します
            </li>
            <li>
              <strong>メールアドレス</strong>
              ：アカウント登録・ログイン時にGoogle OAuth経由で取得します
            </li>
            <li>
              <strong>プロフィール写真URL</strong>
              ：Googleアカウントに設定された写真（任意）
            </li>
          </ul>

          <h3 className="subsection-title">テスト・診断情報</h3>
          <ul>
            <li>MBTIテストの回答内容および診断結果（性格タイプ）</li>
            <li>テスト実施日時・回数</li>
            <li>保存されたレポートデータ</li>
          </ul>

          <h3 className="subsection-title">決済情報</h3>
          <ul>
            <li>
              クレジットカード情報・PayPay・コンビニ支払い情報は、
              <strong>決済代行会社（KOMOJU）が直接管理</strong>
              し、当サービスのサーバーには保存されません
            </li>
            <li>購入履歴・注文番号・決済ステータス</li>
          </ul>

          <h3 className="subsection-title">利用状況情報</h3>
          <ul>
            <li>IPアドレス、ブラウザの種類・バージョン</li>
            <li>アクセス日時、閲覧ページ</li>
            <li>端末情報（PC・スマートフォン・タブレットの区別）</li>
            <li>Cookie・セッション情報</li>
          </ul>
        </section>

        {/* Section 3 */}
        <section className="policy-section">
          <h2 className="section-title">
            <span className="section-num">3</span>
            情報の利用目的
          </h2>
          <p>収集した情報は、以下の目的のために利用します。</p>
          <ul>
            <li>
              <strong>アカウント管理</strong>
              ：ログイン認証、マイページへのアクセス管理
            </li>
            <li>
              <strong>サービス提供</strong>
              ：MBTIテストの実施、診断結果・PDFレポートの生成と配信
            </li>
            <li>
              <strong>決済処理</strong>
              ：ご購入商品の決済確認、購入履歴の管理
            </li>
            <li>
              <strong>カスタマーサポート</strong>
              ：お問い合わせへの対応
            </li>
            <li>
              <strong>サービスの改善・開発</strong>
              ：利用状況の分析、新機能・コンテンツの開発
            </li>
            <li>
              <strong>セキュリティの確保</strong>
              ：不正アクセスの検知・防止
            </li>
            <li>
              <strong>法令上の義務履行</strong>
              ：法的要請への対応
            </li>
          </ul>
        </section>

        {/* Section 4 */}
        <section className="policy-section">
          <h2 className="section-title">
            <span className="section-num">4</span>
            第三者への情報提供
          </h2>
          <p>
            当サービスは、以下の場合を除き、お客様の個人情報を第三者に提供・開示しません。
          </p>
          <ul>
            <li>お客様ご本人の同意がある場合</li>
            <li>法令に基づき開示が必要な場合</li>
            <li>人の生命・身体・財産の保護のために必要な場合</li>
          </ul>

          <p>当サービスが利用する主要な外部サービスプロバイダーは以下のとおりです。</p>

          <div className="provider-table-wrap">
            <table className="provider-table">
              <thead>
                <tr>
                  <th>サービス</th>
                  <th>提供会社</th>
                  <th>用途</th>
                  <th>プライバシーポリシー</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Supabase</td>
                  <td>Supabase Inc.</td>
                  <td>データベース・認証基盤</td>
                  <td>
                    <a
                      href="https://supabase.com/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ext-link"
                    >
                      supabase.com/privacy
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>KOMOJU</td>
                  <td>Degica Co., Ltd.</td>
                  <td>決済処理</td>
                  <td>
                    <a
                      href="https://komoju.com/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ext-link"
                    >
                      komoju.com/privacy
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>Google OAuth</td>
                  <td>Google LLC</td>
                  <td>ログイン認証</td>
                  <td>
                    <a
                      href="https://policies.google.com/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ext-link"
                    >
                      policies.google.com/privacy
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>Google Analytics (GA4)</td>
                  <td>Google LLC</td>
                  <td>アクセス解析</td>
                  <td>
                    <a
                      href="https://policies.google.com/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ext-link"
                    >
                      policies.google.com/privacy
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>Google Tag Manager</td>
                  <td>Google LLC</td>
                  <td>タグ管理</td>
                  <td>
                    <a
                      href="https://policies.google.com/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ext-link"
                    >
                      policies.google.com/privacy
                    </a>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 5 */}
        <section className="policy-section">
          <h2 className="section-title">
            <span className="section-num">5</span>
            Cookie（クッキー）の使用について
          </h2>
          <p>
            当サービスでは、より良いサービス体験を提供するためにCookieを使用しています。
          </p>

          <h3 className="subsection-title">使用するCookieの種類</h3>
          <ul>
            <li>
              <strong>認証・セッションCookie</strong>
              ：ログイン状態の維持（Supabaseによる管理）。このCookieがないとマイページへのアクセスができません。
            </li>
            <li>
              <strong>アナリティクスCookie</strong>
              ：Google Analytics（GA4）によるアクセス状況の把握。個人を特定するものではありません。
            </li>
            <li>
              <strong>設定Cookie</strong>
              ：言語設定など、ご利用の好みを記憶するためのCookie。
            </li>
          </ul>

          <div className="info-box">
            <p>
              ブラウザの設定からCookieを無効にすることができます。ただし、
              認証Cookieを無効にした場合はログインが必要な機能（マイページ、購入済みレポートの閲覧など）
              が利用できなくなる場合があります。
            </p>
          </div>
        </section>

        {/* Section 6 */}
        <section className="policy-section">
          <h2 className="section-title">
            <span className="section-num">6</span>
            お子様の個人情報の取り扱い
          </h2>

          <div className="highlight-box">
            <p>
              当サービスは6歳〜16歳のお子様を対象としています。
              お子様の個人情報は特に慎重に取り扱います。
            </p>
          </div>

          <h3 className="subsection-title">保護者の皆様へ</h3>
          <ul>
            <li>
              13歳未満のお子様がサービスを利用する場合は、
              <strong>保護者の方による同意・管理のもと</strong>
              でご利用ください。
            </li>
            <li>
              アカウント登録（Google OAuth）を行う際は、保護者のGoogleアカウントの使用を推奨します。
            </li>
            <li>
              お子様が誤って個人情報を入力してしまった場合は、
              <a href="mailto:childmbti@gmail.com" className="mail-link">
                childmbti@gmail.com
              </a>
              までご連絡ください。速やかに対応いたします。
            </li>
          </ul>

          <h3 className="subsection-title">個人情報保護法への対応</h3>
          <p>
            当サービスは、個人情報の保護に関する法律（個人情報保護法）および
            関連するガイドラインに従い、お子様の個人情報を適切に管理します。
            お子様のMBTIテスト結果・診断データは、保護者またはご本人からの削除依頼があった場合、
            速やかに削除対応いたします。
          </p>

          <h3 className="subsection-title">収集しない情報</h3>
          <ul>
            <li>学校名・クラス・学年などの詳細な学籍情報</li>
            <li>住所・電話番号などの連絡先</li>
            <li>マイナンバーなどの公的識別番号</li>
            <li>お子様の写真・動画</li>
          </ul>
        </section>

        {/* Section 7 */}
        <section className="policy-section">
          <h2 className="section-title">
            <span className="section-num">7</span>
            データの保管・保存期間
          </h2>
          <p>
            収集した個人情報は、利用目的を達成するために必要な期間のみ保存します。
          </p>
          <ul>
            <li>
              <strong>アカウント情報・テスト結果</strong>
              ：アカウントが有効な期間中。退会・削除依頼から30日以内に削除します。
            </li>
            <li>
              <strong>購入履歴・決済記録</strong>
              ：電子商取引法・税法に基づき、最大7年間保存します。
            </li>
            <li>
              <strong>アクセスログ</strong>
              ：セキュリティ確保のため、最大12ヶ月間保存します。
            </li>
            <li>
              <strong>カスタマーサポート記録</strong>
              ：問い合わせ解決から3年間保存します。
            </li>
          </ul>
          <p>
            保存期間経過後は、安全な方法でデータを削除または匿名化します。
          </p>
        </section>

        {/* Section 8 */}
        <section className="policy-section">
          <h2 className="section-title">
            <span className="section-num">8</span>
            ユーザーの権利
          </h2>
          <p>
            お客様（および保護者の方）は、個人情報に関して以下の権利を持っています。
          </p>
          <ul>
            <li>
              <strong>開示請求</strong>
              ：当サービスが保有するご自身の個人情報の内容を確認する権利
            </li>
            <li>
              <strong>訂正・追加・削除</strong>
              ：不正確な情報の訂正、不要な情報の削除を求める権利
            </li>
            <li>
              <strong>利用停止</strong>
              ：個人情報の利用や第三者への提供を停止するよう求める権利
            </li>
            <li>
              <strong>データポータビリティ</strong>
              ：ご自身のデータを機械読み取り可能な形式で受け取る権利
            </li>
          </ul>
          <p>
            これらの権利を行使する場合は、
            <a href="mailto:childmbti@gmail.com" className="mail-link">
              childmbti@gmail.com
            </a>
            までお問い合わせください。本人確認を行ったうえで、
            合理的な期間内（原則30日以内）にご対応いたします。
          </p>
        </section>

        {/* Section 9 */}
        <section className="policy-section">
          <h2 className="section-title">
            <span className="section-num">9</span>
            セキュリティ対策
          </h2>
          <p>
            当サービスは、個人情報の紛失・破壊・改ざん・漏洩を防ぐため、
            以下のセキュリティ対策を実施しています。
          </p>
          <ul>
            <li>
              <strong>SSL/TLS暗号化通信</strong>
              ：すべての通信をHTTPSで暗号化
            </li>
            <li>
              <strong>Supabase行レベルセキュリティ（RLS）</strong>
              ：データベースへのアクセスをユーザーごとに制限
            </li>
            <li>
              <strong>Google OAuth認証</strong>
              ：パスワードを当サービスで保管しない安全なログイン方式
            </li>
            <li>
              <strong>決済情報の非保管</strong>
              ：カード情報等は全てKOMOJUが管理し、当サービスのサーバーには保存しません
            </li>
            <li>
              <strong>定期的なセキュリティ監査</strong>
              ：脆弱性の確認と対策の継続的な実施
            </li>
            <li>
              <strong>アクセス制限</strong>
              ：個人情報にアクセスできる担当者を必要最小限に限定
            </li>
          </ul>
        </section>

        {/* Section 10 */}
        <section className="policy-section">
          <h2 className="section-title">
            <span className="section-num">10</span>
            プライバシーポリシーの変更
          </h2>
          <p>
            当サービスは、法令の変更やサービス内容の変化に応じて、
            本プライバシーポリシーを改定することがあります。
          </p>
          <ul>
            <li>
              重要な変更がある場合は、サービス内またはメールにてお知らせします。
            </li>
            <li>
              変更後のポリシーは、本ページに掲載した時点から効力を生じます。
            </li>
            <li>
              定期的に本ページをご確認いただくことをお勧めします。
            </li>
          </ul>
        </section>

        {/* Section 11 */}
        <section className="policy-section">
          <h2 className="section-title">
            <span className="section-num">11</span>
            お問い合わせ
          </h2>
          <p>
            個人情報の取り扱いに関するご質問・ご要望・苦情については、
            以下の窓口までお問い合わせください。
          </p>
          <div className="contact-box">
            <p className="contact-label">個人情報に関するお問い合わせ窓口</p>
            <p className="contact-service">こどもMBTI 個人情報管理担当</p>
            <p>
              メール：
              <a href="mailto:childmbti@gmail.com" className="mail-link">
                childmbti@gmail.com
              </a>
            </p>
            <p className="contact-note">
              ※ お問い合わせいただいた内容には、通常2営業日以内にご返信いたします。
            </p>
          </div>
        </section>

        {/* Related links */}
        <div className="related-links">
          <Link href="/legal" className="related-link">
            特定商取引法に基づく表記 →
          </Link>
          <Link href="/tokusho" className="related-link">
            販売業者情報 →
          </Link>
        </div>

        <div className="footer-home">
          <Link href="/" className="home-link">
            ← こどもMBTI トップページへ
          </Link>
        </div>

        <p className="page-updated">最終更新日: 2026年3月21日</p>
      </div>

      <style jsx>{`
        .privacy-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
          padding: 40px 20px;
          font-family: 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', sans-serif;
        }

        .privacy-content {
          max-width: 820px;
          margin: 0 auto;
          background: rgba(255, 255, 255, 0.97);
          border-radius: 20px;
          padding: 48px 48px 40px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.45);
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

        .header-block {
          margin-bottom: 28px;
          padding-bottom: 14px;
          border-bottom: 3px solid #667eea;
        }

        .page-title {
          font-size: 26px;
          font-weight: 700;
          color: #1a1a2e;
          margin: 0 0 6px;
        }

        .page-subtitle {
          font-size: 13px;
          color: #888;
          margin: 0;
        }

        .intro-box {
          background: linear-gradient(135deg, #f0f2ff, #f5f0ff);
          border-left: 4px solid #667eea;
          border-radius: 0 10px 10px 0;
          padding: 18px 22px;
          margin-bottom: 32px;
        }

        .intro-box p {
          font-size: 14px;
          color: #555;
          line-height: 1.8;
          margin: 0;
        }

        .policy-section {
          margin-bottom: 36px;
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 18px;
          font-weight: 700;
          color: #1a1a2e;
          margin: 0 0 16px;
          padding-bottom: 10px;
          border-bottom: 2px solid #e8eaf6;
        }

        .section-num {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 30px;
          height: 30px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          border-radius: 50%;
          font-size: 14px;
          font-weight: 700;
          flex-shrink: 0;
        }

        .subsection-title {
          font-size: 15px;
          font-weight: 700;
          color: #2d2d5e;
          margin: 20px 0 10px;
          padding-left: 12px;
          border-left: 3px solid #667eea;
        }

        .policy-section p {
          font-size: 14px;
          color: #555;
          line-height: 1.85;
          margin-bottom: 12px;
        }

        .policy-section ul {
          padding-left: 22px;
          margin-bottom: 16px;
        }

        .policy-section li {
          font-size: 14px;
          color: #555;
          line-height: 1.85;
          margin-bottom: 6px;
        }

        .policy-section strong {
          color: #2d2d5e;
        }

        .provider-table-wrap {
          overflow-x: auto;
          margin: 16px 0;
          border-radius: 10px;
          border: 1px solid #e2e4f0;
        }

        .provider-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
          min-width: 560px;
        }

        .provider-table thead tr {
          background: linear-gradient(135deg, #667eea, #764ba2);
        }

        .provider-table th {
          color: white;
          padding: 12px 16px;
          text-align: left;
          font-weight: 700;
        }

        .provider-table td {
          padding: 12px 16px;
          border-bottom: 1px solid #e2e4f0;
          color: #444;
          vertical-align: middle;
        }

        .provider-table tbody tr:last-child td {
          border-bottom: none;
        }

        .provider-table tbody tr:nth-child(even) td {
          background: #fafbff;
        }

        .provider-table tbody tr:hover td {
          background: #f0f2ff;
        }

        .ext-link {
          color: #667eea;
          text-decoration: none;
          font-size: 12px;
          word-break: break-all;
        }

        .ext-link:hover {
          text-decoration: underline;
          color: #764ba2;
        }

        .info-box {
          background: #f8f9ff;
          border: 1px solid #e2e4f0;
          border-radius: 10px;
          padding: 14px 18px;
          margin-top: 12px;
        }

        .info-box p {
          font-size: 13px;
          color: #666;
          line-height: 1.75;
          margin: 0;
        }

        .highlight-box {
          background: linear-gradient(135deg, #fff3f0, #fff0f8);
          border-left: 4px solid #f093a0;
          border-radius: 0 10px 10px 0;
          padding: 16px 20px;
          margin-bottom: 20px;
        }

        .highlight-box p {
          font-size: 14px;
          color: #555;
          line-height: 1.8;
          margin: 0;
          font-weight: 600;
        }

        .mail-link {
          color: #667eea;
          text-decoration: none;
          font-weight: 600;
        }

        .mail-link:hover {
          text-decoration: underline;
          color: #764ba2;
        }

        .contact-box {
          background: linear-gradient(135deg, #f0f2ff, #f5f0ff);
          border-radius: 12px;
          padding: 22px 26px;
          margin-top: 16px;
        }

        .contact-label {
          font-size: 12px;
          font-weight: 700;
          color: #764ba2;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin: 0 0 6px;
        }

        .contact-service {
          font-size: 16px;
          font-weight: 700;
          color: #1a1a2e;
          margin: 0 0 10px;
        }

        .contact-box p {
          font-size: 14px;
          color: #555;
          line-height: 1.7;
          margin: 0 0 6px;
        }

        .contact-note {
          font-size: 12px !important;
          color: #888 !important;
          margin-top: 10px !important;
        }

        .related-links {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          flex-wrap: wrap;
          margin: 36px 0 16px;
        }

        .related-link {
          color: #667eea;
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          padding: 9px 18px;
          border: 2px solid #667eea;
          border-radius: 24px;
          transition: all 0.2s;
        }

        .related-link:hover {
          background: #667eea;
          color: white;
        }

        .footer-home {
          text-align: center;
          margin-bottom: 20px;
        }

        .home-link {
          color: #888;
          text-decoration: none;
          font-size: 13px;
          transition: color 0.2s;
        }

        .home-link:hover {
          color: #667eea;
        }

        .page-updated {
          text-align: right;
          font-size: 12px;
          color: #aaa;
          margin: 0;
        }

        @media (max-width: 768px) {
          .privacy-content {
            padding: 28px 18px 28px;
          }

          .page-title {
            font-size: 20px;
          }

          .section-title {
            font-size: 16px;
          }

          .provider-table-wrap {
            margin-left: -2px;
            margin-right: -2px;
          }

          .related-links {
            justify-content: center;
          }

          .related-link {
            font-size: 12px;
            padding: 8px 14px;
          }
        }
      `}</style>
    </div>
  );
}
