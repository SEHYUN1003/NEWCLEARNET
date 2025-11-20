import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import { renderer } from './renderer'
import { detectDarkPatterns } from './darkPatternDetector'
import { extractTextFromImage } from './ocrService'
import { extractTextFromUrl } from './webCrawler'
import { detectDeepfake } from './deepfakeDetector'

type Bindings = {
  DB: D1Database
}

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS for API routes
app.use('/api/*', cors())

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

// API Routes

// Health check
app.get('/api/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Get statistics
app.get('/api/stats', async (c) => {
  const { DB } = c.env
  
  try {
    // Get total counts
    const analysisCount = await DB.prepare('SELECT COUNT(*) as count FROM analysis_results').first()
    const reportsCount = await DB.prepare('SELECT COUNT(*) as count FROM reports').first()
    const usersCount = await DB.prepare('SELECT COUNT(*) as count FROM users').first()
    
    // Get recent stats
    const recentStats = await DB.prepare(
      'SELECT * FROM statistics ORDER BY created_at DESC LIMIT 5'
    ).all()
    
    return c.json({
      totalAnalyses: analysisCount?.count || 0,
      totalReports: reportsCount?.count || 0,
      totalUsers: usersCount?.count || 0,
      recentStats: recentStats.results
    })
  } catch (error) {
    return c.json({ error: 'Failed to fetch statistics' }, 500)
  }
})

// Submit analysis request
app.post('/api/analysis', async (c) => {
  const { DB } = c.env
  const body = await c.req.json()
  const { type, url, imageUrl, userId, text, pixelData } = body
  
  if (!type) {
    return c.json({ error: 'Analysis type is required' }, 400)
  }
  
  try {
    let analysisResult
    
    // 다크패턴 분석 - 실제 탐지 엔진 사용
    if (type === 'dark_pattern') {
      let contentToAnalyze = text || ''
      let ocrUsed = false
      
      // 이미지가 제공된 경우 OCR 처리
      if (!contentToAnalyze && imageUrl) {
        console.log('이미지에서 텍스트 추출 시작:', imageUrl)
        const ocrResult = await extractTextFromImage(imageUrl)
        
        if (ocrResult.success) {
          contentToAnalyze = ocrResult.text
          ocrUsed = true
          console.log('OCR 성공:', contentToAnalyze.substring(0, 100))
        } else {
          return c.json({ 
            error: `이미지에서 텍스트를 추출할 수 없습니다: ${ocrResult.error}`,
            ocrError: true
          }, 400)
        }
      }
      
      // URL이 제공된 경우 웹 크롤링
      if (!contentToAnalyze && url) {
        console.log('웹페이지 크롤링 시작:', url)
        const crawlResult = await extractTextFromUrl(url)
        
        if (crawlResult.success) {
          contentToAnalyze = crawlResult.text
          console.log('크롤링 성공:', contentToAnalyze.substring(0, 200) + '...')
        } else {
          console.warn('크롤링 실패:', crawlResult.error)
          // 크롤링 실패해도 분석 시도 (제한적)
          contentToAnalyze = `분석 대상 URL: ${url}\n(웹페이지 내용을 가져올 수 없어 제한적 분석만 가능합니다)`
        }
      }
      
      // 텍스트, 이미지, URL 중 하나는 필수
      if (!contentToAnalyze) {
        return c.json({ 
          error: '텍스트, 이미지 또는 URL 중 하나를 입력해주세요.' 
        }, 400)
      }
      
      const darkPatternResult = detectDarkPatterns(contentToAnalyze, url)
      
      analysisResult = {
        riskLevel: darkPatternResult.riskLevel,
        confidence: darkPatternResult.confidence,
        patterns: JSON.stringify({
          detectedPatterns: darkPatternResult.detectedPatterns,
          score: darkPatternResult.score,
          summary: darkPatternResult.summary,
          ocrUsed,
          extractedText: ocrUsed ? contentToAnalyze : undefined
        })
      }
    } 
    // 딥페이크 분석 - 5가지 방법 기반 분석
    else if (type === 'deepfake') {
      if (!pixelData && !imageUrl && !url) {
        return c.json({ error: 'Pixel data, image URL or video URL is required for deepfake analysis' }, 400)
      }
      
      console.log('딥페이크 분석 시작:', pixelData ? `픽셀 데이터 (${pixelData.width}x${pixelData.height})` : (imageUrl || url))
      
      // 실제 딥페이크 탐지 실행 (우선순위: pixelData > imageUrl > url)
      const deepfakeResult = await detectDeepfake(pixelData || imageUrl || url)
      
      analysisResult = {
        riskLevel: deepfakeResult.riskLevel,
        confidence: deepfakeResult.confidence,
        patterns: JSON.stringify({
          isDeepfake: deepfakeResult.isDeepfake,
          detectedIssues: deepfakeResult.detectedIssues,
          score: deepfakeResult.score,
          summary: deepfakeResult.summary,
          details: deepfakeResult.details,
          methods: [
            '1. 패턴 불일치 (Artifacts) 분석',
            '2. 주파수 도메인 분석 (FFT)',
            '3. 조명 불일치 분석',
            '4. GAN 노이즈 패턴 탐지',
            '5. 픽셀 패치 (16x16) 탐지'
          ]
        })
      }
    }
    // 허위광고 분석 - Mock (추후 GPT API 연동)
    else if (type === 'fake_ad') {
      if (!text && !url) {
        return c.json({ error: 'Text or URL is required for fake ad analysis' }, 400)
      }
      
      // TODO: GPT-4o-mini API로 과장 광고 탐지
      const mockConfidence = Math.random() * 0.4 + 0.4
      analysisResult = {
        riskLevel: mockConfidence > 0.7 ? 'high_risk' : (mockConfidence > 0.5 ? 'suspicious' : 'safe'),
        confidence: mockConfidence,
        patterns: JSON.stringify({
          detectedPatterns: [{
            type: 'fake_ad_analysis',
            description: 'Mock 허위광고 분석 - 추후 GPT API 연동 예정',
            evidence: ['자연어 처리 분석 대기 중']
          }],
          message: 'OpenAI GPT-4o-mini API 연동 필요'
        })
      }
    } else {
      return c.json({ error: 'Invalid analysis type' }, 400)
    }
    
    // 데이터베이스에 결과 저장
    // 주의: pixelData는 너무 커서 데이터베이스에 저장하지 않음
    // imageUrl도 큰 Base64 데이터일 수 있으므로 저장하지 않음 (딥페이크 분석 시)
    const imageUrlToStore = (type === 'deepfake' && pixelData) ? '픽셀 데이터로 분석됨' : (imageUrl || null)
    
    const result = await DB.prepare(
      'INSERT INTO analysis_results (user_id, analysis_type, target_url, image_url, risk_level, confidence_score, detected_patterns) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).bind(
      userId || null,
      type,
      url || null,
      imageUrlToStore,
      analysisResult.riskLevel,
      analysisResult.confidence,
      analysisResult.patterns
    ).run()
    
    return c.json({
      success: true,
      analysisId: result.meta.last_row_id,
      ...analysisResult
    })
  } catch (error) {
    console.error('Analysis error:', error)
    return c.json({ error: 'Analysis failed', details: String(error) }, 500)
  }
})

// Get analysis history
app.get('/api/analysis/history', async (c) => {
  const { DB } = c.env
  const userId = c.req.query('userId')
  const limit = parseInt(c.req.query('limit') || '10')
  
  try {
    let query = 'SELECT * FROM analysis_results'
    let params: any[] = []
    
    if (userId) {
      query += ' WHERE user_id = ?'
      params.push(userId)
    }
    
    query += ' ORDER BY created_at DESC LIMIT ?'
    params.push(limit)
    
    const results = await DB.prepare(query).bind(...params).all()
    
    return c.json({
      success: true,
      results: results.results
    })
  } catch (error) {
    return c.json({ error: 'Failed to fetch history' }, 500)
  }
})

// Submit report
app.post('/api/reports', async (c) => {
  const { DB } = c.env
  const body = await c.req.json()
  const { userId, analysisId, type, url, description, evidenceUrls } = body
  
  if (!type || !description) {
    return c.json({ error: 'Missing required fields' }, 400)
  }
  
  try {
    const result = await DB.prepare(
      'INSERT INTO reports (user_id, analysis_id, report_type, target_url, description, evidence_urls, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).bind(
      userId || null,
      analysisId || null,
      type,
      url || null,
      description,
      JSON.stringify(evidenceUrls || []),
      'pending'
    ).run()
    
    return c.json({
      success: true,
      reportId: result.meta.last_row_id,
      message: '신고가 접수되었습니다. 검토 후 처리하겠습니다.'
    })
  } catch (error) {
    return c.json({ error: 'Failed to submit report' }, 500)
  }
})

// Get reports
app.get('/api/reports', async (c) => {
  const { DB } = c.env
  const userId = c.req.query('userId')
  const status = c.req.query('status')
  const limit = parseInt(c.req.query('limit') || '20')
  
  try {
    let query = 'SELECT * FROM reports WHERE 1=1'
    let params: any[] = []
    
    if (userId) {
      query += ' AND user_id = ?'
      params.push(userId)
    }
    
    if (status) {
      query += ' AND status = ?'
      params.push(status)
    }
    
    query += ' ORDER BY created_at DESC LIMIT ?'
    params.push(limit)
    
    const results = await DB.prepare(query).bind(...params).all()
    
    return c.json({
      success: true,
      reports: results.results
    })
  } catch (error) {
    return c.json({ error: 'Failed to fetch reports' }, 500)
  }
})

// Frontend Routes
app.use(renderer)

app.get('/', (c) => {
  return c.render(
    <div>
      <div class="hero">
        <h1>클리어넷 (Clear Net)</h1>
        <p class="tagline">AI 기반 온라인 신뢰 보호 플랫폼</p>
        <p class="description">
          다크패턴, 딥페이크, 허위광고를 실시간으로 탐지하고 신고하세요.
        </p>
      </div>
      
      <div class="features">
        <div class="feature-card">
          <div class="icon">🛡️</div>
          <h3>다크패턴 탐지</h3>
          <p>웹사이트의 숨겨진 패턴과 기만적 UI를 자동으로 식별합니다.</p>
        </div>
        
        <div class="feature-card">
          <div class="icon">🎭</div>
          <h3>딥페이크 식별</h3>
          <p>AI 기술로 영상과 이미지의 조작 여부를 분석합니다.</p>
        </div>
        
        <div class="feature-card">
          <div class="icon">📢</div>
          <h3>허위광고 검증</h3>
          <p>과장되거나 거짓된 광고 문구를 자동으로 탐지합니다.</p>
        </div>
        
        <div class="feature-card">
          <div class="icon">📊</div>
          <h3>실시간 리포트</h3>
          <p>분석 결과를 시각화된 리포트로 즉시 확인하세요.</p>
        </div>
      </div>
      
      <div class="cta-section">
        <h2>지금 바로 시작하세요</h2>
        <div class="button-group">
          <a href="/analyze" class="btn btn-primary">분석 시작하기</a>
          <a href="/report" class="btn btn-secondary">피해 신고하기</a>
        </div>
      </div>
      
      <div class="stats-section">
        <h2>실시간 통계</h2>
        <div class="stats-grid" id="stats-container">
          <div class="stat-item">
            <div class="stat-number" id="stat-analyses">-</div>
            <div class="stat-label">총 분석 건수</div>
          </div>
          <div class="stat-item">
            <div class="stat-number" id="stat-reports">-</div>
            <div class="stat-label">처리된 신고</div>
          </div>
          <div class="stat-item">
            <div class="stat-number" id="stat-users">-</div>
            <div class="stat-label">사용자</div>
          </div>
        </div>
      </div>
    </div>
  )
})

app.get('/analyze', (c) => {
  return c.render(
    <div>
      <div class="page-header">
        <h1>콘텐츠 분석</h1>
        <p>URL 또는 이미지를 업로드하여 다크패턴, 딥페이크, 허위광고를 분석하세요.</p>
      </div>
      
      <div class="analyze-form">
        <div class="form-group">
          <label>분석 유형</label>
          <select id="analysis-type" class="form-control">
            <option value="dark_pattern">다크패턴 탐지</option>
            <option value="deepfake">딥페이크 식별</option>
            <option value="fake_ad">허위광고 검증</option>
          </select>
        </div>
        
        <div class="form-group">
          <label>텍스트 직접 입력</label>
          <textarea id="text-input" class="form-control" rows="4" placeholder="분석할 텍스트를 입력하세요 (예: 광고 문구, 상품 설명 등)&#10;예시: 오직 100원 특가! 지금 바로 주문하세요! *배송비 별도"></textarea>
          <small style="color: #666; display: block; margin-top: 5px;">다크패턴/허위광고 탐지에 사용됩니다</small>
        </div>
        
        <div class="form-group">
          <label>또는 URL 입력</label>
          <input type="url" id="target-url" class="form-control" placeholder="https://example.com" />
        </div>
        
        <div class="form-group">
          <label>또는 이미지 업로드</label>
          <input type="file" id="image-upload" class="form-control" accept="image/*" />
          <small style="color: #666; display: block; margin-top: 5px;">딥페이크 탐지에 사용됩니다</small>
        </div>
        
        <button onclick="analyzeContent()" class="btn btn-primary btn-large">분석 시작</button>
      </div>
      
      <div id="analysis-result" class="analysis-result hidden">
        <h2>분석 결과</h2>
        <div id="result-content"></div>
      </div>
    </div>
  )
})

app.get('/report', (c) => {
  return c.render(
    <div>
      <div class="page-header">
        <h1>피해 신고</h1>
        <p>다크패턴, 딥페이크, 허위광고 피해를 신고하세요.</p>
      </div>
      
      <div class="report-form">
        <div class="form-group">
          <label>신고 유형 *</label>
          <select id="report-type" class="form-control" required>
            <option value="">선택하세요</option>
            <option value="dark_pattern">다크패턴</option>
            <option value="deepfake">딥페이크</option>
            <option value="fake_ad">허위광고</option>
            <option value="other">기타</option>
          </select>
        </div>
        
        <div class="form-group">
          <label>문제 URL</label>
          <input type="url" id="report-url" class="form-control" placeholder="https://example.com" />
        </div>
        
        <div class="form-group">
          <label>상세 설명 *</label>
          <textarea id="report-description" class="form-control" rows="5" placeholder="피해 내용을 자세히 설명해주세요..." required></textarea>
        </div>
        
        <div class="form-group">
          <label>이메일 (선택)</label>
          <input type="email" id="report-email" class="form-control" placeholder="처리 결과를 받을 이메일" />
        </div>
        
        <button onclick="submitReport()" class="btn btn-primary btn-large">신고 제출</button>
      </div>
      
      <div id="report-result" class="report-result hidden"></div>
    </div>
  )
})

export default app
