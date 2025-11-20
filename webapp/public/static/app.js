// Clear Net - Frontend JavaScript

// Extract pixel data from image file using Canvas
async function extractPixelData(imageFile) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    
    reader.onload = (e) => {
      img.onload = () => {
        // Create canvas
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // 성능 최적화: 이미지를 512x512 이하로 리사이징
        // 딥페이크 분석에는 고해상도가 필요하지 않으며, 작은 이미지로도 충분히 정확함
        const MAX_SIZE = 512;
        let width = img.width;
        let height = img.height;
        
        // 비율 유지하며 리사이징
        if (width > MAX_SIZE || height > MAX_SIZE) {
          if (width > height) {
            height = Math.round((height * MAX_SIZE) / width);
            width = MAX_SIZE;
          } else {
            width = Math.round((width * MAX_SIZE) / height);
            height = MAX_SIZE;
          }
        }
        
        // Set canvas size to resized dimensions
        canvas.width = width;
        canvas.height = height;
        
        // Draw resized image on canvas
        ctx.drawImage(img, 0, 0, width, height);
        
        // Extract pixel data
        try {
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          console.log(`이미지 리사이징 완료: 원본(${img.width}x${img.height}) → 분석용(${width}x${height})`);
          resolve(imageData);
        } catch (error) {
          reject(new Error('Failed to extract pixel data: ' + error.message));
        }
      };
      
      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };
      
      img.src = e.target.result;
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsDataURL(imageFile);
  });
}

// Load statistics on homepage
async function loadStats() {
  const statsContainer = document.getElementById('stats-container');
  if (!statsContainer) return;
  
  try {
    const response = await fetch('/api/stats');
    const data = await response.json();
    
    document.getElementById('stat-analyses').textContent = data.totalAnalyses.toLocaleString();
    document.getElementById('stat-reports').textContent = data.totalReports.toLocaleString();
    document.getElementById('stat-users').textContent = data.totalUsers.toLocaleString();
  } catch (error) {
    console.error('Failed to load statistics:', error);
  }
}

// Analyze content
async function analyzeContent() {
  const type = document.getElementById('analysis-type').value;
  const textInput = document.getElementById('text-input').value.trim();
  const url = document.getElementById('target-url').value;
  const imageFile = document.getElementById('image-upload').files[0];
  
  if (!textInput && !url && !imageFile) {
    alert('텍스트, URL 또는 이미지 중 하나를 입력해주세요.');
    return;
  }
  
  const resultDiv = document.getElementById('analysis-result');
  const resultContent = document.getElementById('result-content');
  
  // Show loading
  resultDiv.classList.remove('hidden');
  resultContent.innerHTML = '<div class="loading-message"><i class="fas fa-spinner fa-spin"></i> 분석 중...</div>';
  
  try {
    // If image file, convert to base64
    let imageUrl = null;
    let pixelData = null;
    
    if (imageFile) {
      // 딥페이크 분석인 경우
      if (type === 'deepfake') {
        resultContent.innerHTML = '<div class="loading-message"><i class="fas fa-spinner fa-spin"></i> 이미지 처리 중...</div>';
        
        // Canvas를 사용하여 픽셀 데이터 추출
        const imageData = await extractPixelData(imageFile);
        pixelData = {
          data: Array.from(imageData.data), // Uint8ClampedArray를 배열로 변환
          width: imageData.width,
          height: imageData.height
        };
        
        resultContent.innerHTML = '<div class="loading-message"><i class="fas fa-spinner fa-spin"></i> 딥페이크 분석 중...</div>';
      } else {
        // 다크패턴 분석 (OCR)
        resultContent.innerHTML = '<div class="loading-message"><i class="fas fa-spinner fa-spin"></i> 이미지에서 텍스트 추출 중...</div>';
        
        // Convert file to base64
        imageUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target.result);
          reader.onerror = reject;
          reader.readAsDataURL(imageFile);
        });
        
        resultContent.innerHTML = '<div class="loading-message"><i class="fas fa-spinner fa-spin"></i> 다크패턴 분석 중...</div>';
      }
    }
    
    const response = await fetch('/api/analysis', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        type,
        text: textInput || undefined,
        url,
        imageUrl,
        pixelData, // 새로운 필드: 딥페이크 분석용 픽셀 데이터
        userId: null // Would be from auth in production
      })
    });
    
    const result = await response.json();
    
    if (result.success) {
      displayAnalysisResult(result);
    } else {
      resultContent.innerHTML = `<div class="alert alert-error">분석 실패: ${result.error}</div>`;
    }
  } catch (error) {
    console.error('Analysis error:', error);
    resultContent.innerHTML = '<div class="alert alert-error">분석 중 오류가 발생했습니다.</div>';
  }
}

function displayAnalysisResult(result) {
  const resultContent = document.getElementById('result-content');
  
  const riskClass = result.riskLevel === 'safe' ? 'risk-safe' : 
                    result.riskLevel === 'suspicious' ? 'risk-suspicious' : 'risk-high';
  
  const riskText = result.riskLevel === 'safe' ? '안전' : 
                   result.riskLevel === 'suspicious' ? '의심' : '고위험';
  
  const riskIcon = result.riskLevel === 'safe' ? 'fa-check-circle' : 
                   result.riskLevel === 'suspicious' ? 'fa-exclamation-triangle' : 'fa-times-circle';
  
  const patterns = JSON.parse(result.patterns);
  
  // OCR 사용 여부 표시
  let ocrInfo = '';
  if (patterns.ocrUsed) {
    ocrInfo = `
      <div class="ocr-info" style="background: #e3f2fd; padding: 12px; border-radius: 8px; margin-bottom: 20px;">
        <h4 style="margin: 0 0 8px 0; color: #1976d2;">
          <i class="fas fa-image"></i> 이미지 텍스트 추출 완료
        </h4>
        <p style="margin: 0; color: #555; font-size: 14px;">추출된 텍스트:</p>
        <div style="background: white; padding: 10px; border-radius: 4px; margin-top: 8px; max-height: 150px; overflow-y: auto; font-family: monospace; font-size: 13px; white-space: pre-wrap; color: #333;">${escapeHtml(patterns.extractedText || '')}</div>
      </div>
    `;
  }
  
  // 딥페이크 분석 결과 표시
  if (patterns.isDeepfake !== undefined) {
    // 딥페이크 전용 UI
    displayDeepfakeResult(resultContent, result, patterns);
    return;
  }
  
  // 탐지된 패턴을 카드 형식으로 표시 (다크패턴용)
  let patternsHtml = '';
  if (patterns.detectedPatterns && patterns.detectedPatterns.length > 0) {
    patternsHtml = patterns.detectedPatterns.map(pattern => {
      const severityClass = pattern.severity === 'high' ? 'severity-high' : 
                           pattern.severity === 'medium' ? 'severity-medium' : 'severity-low';
      const severityText = pattern.severity === 'high' ? '높음' : 
                          pattern.severity === 'medium' ? '중간' : '낮음';
      const severityIcon = pattern.severity === 'high' ? 'fa-exclamation-circle' : 
                          pattern.severity === 'medium' ? 'fa-exclamation-triangle' : 'fa-info-circle';
      
      const typeNames = {
        'hidden_costs': '숨겨진 비용',
        'forced_urgency': '긴급성 조작',
        'urgency_tactics': '긴급성 전술',
        'roach_motel': '구독 함정',
        'trick_questions': '속임수 문구',
        'bait_and_switch': '미끼 상품',
        'forced_consent': '강제 동의'
      };
      
      return `
        <div class="pattern-card" style="border: 2px solid #e0e0e0; border-radius: 12px; padding: 16px; margin-bottom: 16px; background: white;">
          <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 12px;">
            <h4 style="margin: 0; color: #333; font-size: 16px;">
              <i class="fas fa-shield-alt" style="color: #f44336;"></i> 
              ${typeNames[pattern.type] || pattern.type}
            </h4>
            <span class="severity-badge ${severityClass}" style="padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold;">
              <i class="fas ${severityIcon}"></i> 심각도: ${severityText}
            </span>
          </div>
          
          <div style="background: #fff3e0; padding: 12px; border-radius: 8px; margin-bottom: 12px; border-left: 4px solid #ff9800;">
            <p style="margin: 0; color: #555; font-size: 14px; line-height: 1.6;">
              <strong>🔍 위험 이유:</strong><br/>
              ${pattern.description}
            </p>
          </div>
          
          ${pattern.evidence && pattern.evidence.length > 0 ? `
            <div style="margin-top: 12px;">
              <p style="margin: 0 0 8px 0; font-weight: bold; color: #666; font-size: 13px;">
                <i class="fas fa-search"></i> 탐지된 증거:
              </p>
              <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                ${pattern.evidence.map(evidence => `
                  <span style="background: #ffebee; color: #c62828; padding: 6px 12px; border-radius: 16px; font-size: 13px; border: 1px solid #ef9a9a;">
                    "${evidence}"
                  </span>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  } else {
    patternsHtml = `
      <div style="background: #e8f5e9; padding: 20px; border-radius: 12px; text-align: center; border: 2px solid #4caf50;">
        <i class="fas fa-check-circle" style="color: #4caf50; font-size: 48px; margin-bottom: 12px;"></i>
        <h4 style="color: #2e7d32; margin: 0 0 8px 0;">다크패턴이 발견되지 않았습니다</h4>
        <p style="color: #555; margin: 0;">이 콘텐츠는 안전한 것으로 판단됩니다.</p>
      </div>
    `;
  }
  
  resultContent.innerHTML = `
    <div class="result-header">
      <h3><i class="fas ${riskIcon}"></i> 분석 완료</h3>
    </div>
    
    ${ocrInfo}
    
    <div class="risk-indicator">
      <div class="risk-level ${riskClass}">
        위험도: ${riskText}
      </div>
      <div class="confidence">
        신뢰도: ${(result.confidence * 100).toFixed(1)}%
      </div>
      <div class="risk-score" style="background: #f5f5f5; padding: 12px; border-radius: 8px; text-align: center;">
        <div style="font-size: 32px; font-weight: bold; color: ${result.riskLevel === 'safe' ? '#4caf50' : result.riskLevel === 'suspicious' ? '#ff9800' : '#f44336'};">
          ${patterns.score || 0}점
        </div>
        <div style="font-size: 13px; color: #666; margin-top: 4px;">
          위험도 점수 (100점 만점)
        </div>
        <div style="margin-top: 8px; font-size: 12px; color: #999;">
          • 안전: 0-29점 • 의심: 30-59점 • 고위험: 60-100점
        </div>
      </div>
    </div>
    
    <div class="analysis-details">
      <h4 style="margin-bottom: 16px; color: #333;">
        <i class="fas fa-list-ul"></i> 
        ${patterns.summary || '분석 요약'}
      </h4>
      ${patternsHtml}
    </div>
    
    <div class="actions">
      <button onclick="location.href='/report?analysisId=${result.analysisId}'" class="btn btn-secondary">
        <i class="fas fa-flag"></i> 이 결과 신고하기
      </button>
    </div>
  `;
}

// 딥페이크 전용 결과 표시 함수
function displayDeepfakeResult(resultContent, result, patterns) {
  const riskClass = result.riskLevel === 'safe' ? 'risk-safe' : 
                    result.riskLevel === 'suspicious' ? 'risk-suspicious' : 'risk-high';
  
  const riskText = result.riskLevel === 'safe' ? '진짜 (Real)' : 
                   result.riskLevel === 'suspicious' ? '의심 (Suspicious)' : '딥페이크 (Fake)';
  
  const riskIcon = result.riskLevel === 'safe' ? 'fa-check-circle' : 
                   result.riskLevel === 'suspicious' ? 'fa-exclamation-triangle' : 'fa-times-circle';
  
  // 딥페이크 이슈 카드
  let issuesHtml = '';
  if (patterns.detectedIssues && patterns.detectedIssues.length > 0) {
    issuesHtml = patterns.detectedIssues.map(issue => {
      const severityClass = issue.severity === 'high' ? 'severity-high' : 
                           issue.severity === 'medium' ? 'severity-medium' : 'severity-low';
      const severityText = issue.severity === 'high' ? '높음' : 
                          issue.severity === 'medium' ? '중간' : '낮음';
      const severityIcon = issue.severity === 'high' ? 'fa-exclamation-circle' : 
                          issue.severity === 'medium' ? 'fa-exclamation-triangle' : 'fa-info-circle';
      
      const issueTypeNames = {
        'color_channel_inconsistency': '🎨 RGB 색상 채널 불일치',
        'edge_blurring': '🌊 에지 번짐',
        'lighting_mismatch': '💡 조명/반사광 불일치',
        'frequency_anomaly': '📊 주파수 도메인 이상',
        'histogram_anomaly': '📈 히스토그램 편차',
        'specular_highlight_anomaly': '✨ Specular Highlight 이상',
        'gan_texture_noise': '🤖 GAN 텍스처 노이즈',
        'pixel_distribution_anomaly': '📉 픽셀 분포 이상',
        'sensor_noise_inconsistency': '📷 센서 노이즈 불일치'
      };
      
      return `
        <div class="pattern-card" style="border: 2px solid #e0e0e0; border-radius: 12px; padding: 16px; margin-bottom: 16px; background: white;">
          <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 12px;">
            <h4 style="margin: 0; color: #333; font-size: 16px;">
              ${issueTypeNames[issue.type] || issue.type}
            </h4>
            <span class="severity-badge ${severityClass}" style="padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold;">
              <i class="fas ${severityIcon}"></i> 심각도: ${severityText} (+${issue.score}점)
            </span>
          </div>
          
          <div style="background: #fff3e0; padding: 12px; border-radius: 8px; margin-bottom: 12px; border-left: 4px solid #ff9800;">
            <p style="margin: 0; color: #555; font-size: 14px; line-height: 1.6;">
              <strong>🔍 탐지 이유:</strong><br/>
              ${issue.description}
            </p>
          </div>
          
          ${issue.evidence && issue.evidence.length > 0 ? `
            <div style="margin-top: 12px;">
              <p style="margin: 0 0 8px 0; font-weight: bold; color: #666; font-size: 13px;">
                <i class="fas fa-search"></i> 측정 값:
              </p>
              <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                ${issue.evidence.map(evidence => `
                  <span style="background: #e3f2fd; color: #1565c0; padding: 6px 12px; border-radius: 16px; font-size: 13px; border: 1px solid #90caf9;">
                    ${evidence}
                  </span>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  } else {
    issuesHtml = `
      <div style="background: #e8f5e9; padding: 20px; border-radius: 12px; text-align: center; border: 2px solid #4caf50;">
        <i class="fas fa-check-circle" style="color: #4caf50; font-size: 48px; margin-bottom: 12px;"></i>
        <h4 style="color: #2e7d32; margin: 0 0 8px 0;">딥페이크 지표가 발견되지 않았습니다</h4>
        <p style="color: #555; margin: 0;">이 이미지는 진짜일 가능성이 높습니다.</p>
      </div>
    `;
  }
  
  // 분석 방법 표시
  let methodsHtml = '';
  if (patterns.methods && patterns.methods.length > 0) {
    methodsHtml = `
      <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; margin-top: 20px;">
        <h4 style="margin: 0 0 12px 0; color: #333;">
          <i class="fas fa-microscope"></i> 사용된 분석 방법:
        </h4>
        <ul style="margin: 0; padding-left: 20px; color: #666;">
          ${patterns.methods.map(method => `<li style="margin-bottom: 8px;">${method}</li>`).join('')}
        </ul>
      </div>
    `;
  }
  
  // 사용자 안내 메시지 (점수별로 다르게)
  let disclaimerHtml = '';
  const score = patterns.score || 0;
  
  if (score >= 85) {
    // 딥페이크 확실
    disclaimerHtml = `
      <div style="background: #ffebee; border-left: 4px solid #f44336; padding: 16px; border-radius: 8px; margin-bottom: 20px;">
        <div style="display: flex; align-items: start;">
          <i class="fas fa-exclamation-triangle" style="color: #f44336; font-size: 24px; margin-right: 12px; margin-top: 2px;"></i>
          <div>
            <h4 style="margin: 0 0 8px 0; color: #c62828; font-size: 16px;">⚠️ 딥페이크 가능성 매우 높음</h4>
            <p style="margin: 0; color: #666; font-size: 14px; line-height: 1.6;">
              이 이미지는 AI가 생성하거나 조작한 딥페이크일 가능성이 매우 높습니다. 
              <strong>85점 이상의 점수는 매우 심각한 수준</strong>입니다.
            </p>
          </div>
        </div>
      </div>
    `;
  } else if (score >= 60) {
    // 의심 (뷰티 필터 가능성)
    disclaimerHtml = `
      <div style="background: #fff3e0; border-left: 4px solid #ff9800; padding: 16px; border-radius: 8px; margin-bottom: 20px;">
        <div style="display: flex; align-items: start;">
          <i class="fas fa-info-circle" style="color: #ff9800; font-size: 24px; margin-right: 12px; margin-top: 2px;"></i>
          <div>
            <h4 style="margin: 0 0 8px 0; color: #e65100; font-size: 16px;">📌 주의사항</h4>
            <p style="margin: 0 0 12px 0; color: #666; font-size: 14px; line-height: 1.6;">
              이 점수 범위(60-84점)는 <strong>딥페이크뿐만 아니라</strong> 다음 경우에도 나타날 수 있습니다:
            </p>
            <ul style="margin: 0; padding-left: 20px; color: #666; font-size: 14px; line-height: 1.8;">
              <li><strong>뷰티 앱 필터</strong> (스노우, SODA, BeautyPlus 등)</li>
              <li><strong>포토샵 전문 보정</strong> (미백, 주름 제거, 체형 보정)</li>
              <li><strong>연예인 화보/잡지 사진</strong> (전문 리터칭)</li>
              <li><strong>Instagram/TikTok 필터</strong></li>
            </ul>
            <p style="margin: 12px 0 0 0; color: #e65100; font-size: 13px; font-weight: bold;">
              ⚠️ <strong>85점 이상</strong>만 확실한 딥페이크로 판단하세요.
            </p>
          </div>
        </div>
      </div>
    `;
  } else if (score >= 30) {
    // 경미한 보정
    disclaimerHtml = `
      <div style="background: #e8f5e9; border-left: 4px solid #4caf50; padding: 16px; border-radius: 8px; margin-bottom: 20px;">
        <div style="display: flex; align-items: start;">
          <i class="fas fa-check-circle" style="color: #4caf50; font-size: 24px; margin-right: 12px; margin-top: 2px;"></i>
          <div>
            <h4 style="margin: 0 0 8px 0; color: #2e7d32; font-size: 16px;">✅ 경미한 보정 감지</h4>
            <p style="margin: 0; color: #666; font-size: 14px; line-height: 1.6;">
              일반적인 필터나 보정일 가능성이 높으며, 딥페이크로 보이지 않습니다.
            </p>
          </div>
        </div>
      </div>
    `;
  }
  
  resultContent.innerHTML = `
    <div class="result-header">
      <h3><i class="fas ${riskIcon}"></i> 딥페이크 분석 완료</h3>
    </div>
    
    ${disclaimerHtml}
    
    <div class="risk-indicator">
      <div class="risk-level ${riskClass}">
        판정: ${riskText}
      </div>
      <div class="confidence">
        신뢰도: ${(result.confidence * 100).toFixed(1)}%
      </div>
      <div class="risk-score" style="background: #f5f5f5; padding: 12px; border-radius: 8px; text-align: center;">
        <div style="font-size: 32px; font-weight: bold; color: ${result.riskLevel === 'safe' ? '#4caf50' : result.riskLevel === 'suspicious' ? '#ff9800' : '#f44336'};">
          ${patterns.score || 0}점
        </div>
        <div style="font-size: 13px; color: #666; margin-top: 4px;">
          딥페이크 점수 (100점 만점)
        </div>
        <div style="margin-top: 8px; font-size: 12px; color: #999;">
          • 진짜: 0-59점 • 의심: 60-84점 • 딥페이크 확실: 85-100점
        </div>
      </div>
    </div>
    
    <div class="analysis-details">
      <h4 style="margin-bottom: 16px; color: #333;">
        <i class="fas fa-list-ul"></i> 
        ${patterns.summary || '분석 요약'}
      </h4>
      ${issuesHtml}
    </div>
    
    ${methodsHtml}
    
    <div class="actions">
      <button onclick="location.href='/report?analysisId=${result.analysisId}'" class="btn btn-secondary">
        <i class="fas fa-flag"></i> 이 결과 신고하기
      </button>
    </div>
  `;
}

// HTML 이스케이프 함수
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Submit report
async function submitReport() {
  const type = document.getElementById('report-type').value;
  const url = document.getElementById('report-url').value;
  const description = document.getElementById('report-description').value;
  const email = document.getElementById('report-email').value;
  
  if (!type) {
    alert('신고 유형을 선택해주세요.');
    return;
  }
  
  if (!description) {
    alert('상세 설명을 입력해주세요.');
    return;
  }
  
  const resultDiv = document.getElementById('report-result');
  resultDiv.classList.remove('hidden');
  resultDiv.innerHTML = '<div class="loading-message"><i class="fas fa-spinner fa-spin"></i> 신고 접수 중...</div>';
  
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const analysisId = urlParams.get('analysisId');
    
    const response = await fetch('/api/reports', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId: null, // Would be from auth in production
        analysisId: analysisId ? parseInt(analysisId) : null,
        type,
        url,
        description,
        evidenceUrls: []
      })
    });
    
    const result = await response.json();
    
    if (result.success) {
      resultDiv.innerHTML = `
        <div class="alert alert-success">
          <h3><i class="fas fa-check-circle"></i> 신고가 접수되었습니다</h3>
          <p>${result.message}</p>
          <p>신고 번호: #${result.reportId}</p>
          ${email ? `<p>처리 결과는 ${email}로 전송됩니다.</p>` : ''}
        </div>
      `;
      
      // Clear form
      document.getElementById('report-type').value = '';
      document.getElementById('report-url').value = '';
      document.getElementById('report-description').value = '';
      document.getElementById('report-email').value = '';
    } else {
      resultDiv.innerHTML = `<div class="alert alert-error">신고 접수 실패: ${result.error}</div>`;
    }
  } catch (error) {
    console.error('Report submission error:', error);
    resultDiv.innerHTML = '<div class="alert alert-error">신고 접수 중 오류가 발생했습니다.</div>';
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
  // Load stats on homepage
  loadStats();
  
  // Add smooth scrolling
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
});
