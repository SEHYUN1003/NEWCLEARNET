import { jsxRenderer } from 'hono/jsx-renderer'

export const renderer = jsxRenderer(({ children }) => {
  return (
    <html lang="ko">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>클리어넷 (Clear Net) - AI 기반 온라인 신뢰 보호 플랫폼</title>
        <meta name="description" content="다크패턴, 딥페이크, 허위광고를 실시간으로 탐지하고 신고하는 AI 기반 플랫폼" />
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet" />
        <link href="/static/style.css" rel="stylesheet" />
      </head>
      <body>
        <nav class="navbar">
          <div class="container">
            <div class="nav-brand">
              <a href="/">
                <i class="fas fa-shield-alt"></i>
                <span>클리어넷</span>
              </a>
            </div>
            <div class="nav-menu">
              <a href="/" class="nav-link">홈</a>
              <a href="/analyze" class="nav-link">분석</a>
              <a href="/report" class="nav-link">신고</a>
              <a href="/api/stats" class="nav-link">통계</a>
            </div>
          </div>
        </nav>
        
        <main class="container main-content">
          {children}
        </main>
        
        <footer class="footer">
          <div class="container">
            <div class="footer-content">
              <div class="footer-section">
                <h4><i class="fas fa-shield-alt"></i> 클리어넷</h4>
                <p>투명하고 안전한 디지털 환경을 만듭니다.</p>
              </div>
              <div class="footer-section">
                <h4>서비스</h4>
                <ul>
                  <li><a href="/analyze">다크패턴 탐지</a></li>
                  <li><a href="/analyze">딥페이크 식별</a></li>
                  <li><a href="/analyze">허위광고 검증</a></li>
                </ul>
              </div>
              <div class="footer-section">
                <h4>지원</h4>
                <ul>
                  <li><a href="/report">피해 신고</a></li>
                  <li><a href="#">사용 가이드</a></li>
                  <li><a href="#">FAQ</a></li>
                </ul>
              </div>
              <div class="footer-section">
                <h4>연락처</h4>
                <p><i class="fas fa-envelope"></i> support@clearnet.com</p>
                <p><i class="fas fa-phone"></i> 1588-XXXX</p>
              </div>
            </div>
            <div class="footer-bottom">
              <p>&copy; 2025 클리어넷 (Clear Net). All rights reserved.</p>
            </div>
          </div>
        </footer>
        
        <script src="/static/app.js"></script>
      </body>
    </html>
  )
})
