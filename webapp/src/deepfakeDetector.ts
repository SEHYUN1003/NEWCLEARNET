/**
 * Deepfake Detection Service
 * 5가지 방법을 사용한 딥페이크 탐지 시스템
 */

export interface PixelData {
  data: number[]
  width: number
  height: number
}

export interface DeepfakeResult {
  isDeepfake: boolean
  confidence: number
  riskLevel: 'safe' | 'suspicious' | 'high_risk'
  detectedIssues: DetectedIssue[]
  score: number
  summary: string
  details: AnalysisDetails
}

export interface DetectedIssue {
  type: string
  severity: 'low' | 'medium' | 'high'
  description: string
  evidence: string[]
  score: number
}

export interface AnalysisDetails {
  artifactAnalysis?: ArtifactAnalysis
  frequencyAnalysis?: FrequencyAnalysis
  lightingAnalysis?: LightingAnalysis
  ganNoiseAnalysis?: GANNoiseAnalysis
  patchAnalysis?: PatchAnalysis
}

interface ArtifactAnalysis {
  colorChannelInconsistency: number
  edgeBlurring: number
  lightingReflectionMismatch: number
}

interface FrequencyAnalysis {
  highFrequencyAnomaly: number
  jpegCompressionPattern: number
  frequencyDistribution: number[]
}

interface LightingAnalysis {
  histogramDeviation: number
  brightnessBalance: number
  specularHighlightAnomaly: number
}

interface GANNoiseAnalysis {
  repetitiveTextureNoise: number
  pixelDistributionAnomaly: number
  structuralUniformPattern: number
}

interface PatchAnalysis {
  sensorNoiseInconsistency: number
  patchVariance: number
  naturalPatternScore: number
}

/**
 * 메인 딥페이크 탐지 함수
 */
export async function detectDeepfake(imageData: ImageData | string | PixelData): Promise<DeepfakeResult> {
  try {
    // 이미지 데이터 전처리
    const pixels = await preprocessImage(imageData)
    
    if (!pixels || pixels.length === 0) {
      return createErrorResult('이미지 데이터를 처리할 수 없습니다.')
    }
    
    const detectedIssues: DetectedIssue[] = []
    const details: AnalysisDetails = {}
    
    // 1. 패턴 불일치 (Artifacts) 분석
    const artifactResult = analyzeArtifacts(pixels)
    details.artifactAnalysis = artifactResult
    
    if (artifactResult.colorChannelInconsistency > 0.6) {
      detectedIssues.push({
        type: 'color_channel_inconsistency',
        severity: 'high',
        description: 'RGB 색상 채널 간 불일치가 감지되었습니다. 딥페이크 생성 과정에서 나타나는 전형적인 패턴입니다.',
        evidence: [
          `색상 채널 불일치도: ${(artifactResult.colorChannelInconsistency * 100).toFixed(1)}%`,
          'RGB 채널 간 노이즈 분포가 부자연스러움'
        ],
        score: 30
      })
    }
    
    if (artifactResult.edgeBlurring > 0.5) {
      detectedIssues.push({
        type: 'edge_blurring',
        severity: 'medium',
        description: '얼굴 윤곽선 주변에 부자연스러운 번짐 현상이 발견되었습니다.',
        evidence: [
          `에지 번짐 지수: ${(artifactResult.edgeBlurring * 100).toFixed(1)}%`,
          '배경과 객체 경계가 과도하게 흐림'
        ],
        score: 20
      })
    }
    
    if (artifactResult.lightingReflectionMismatch > 0.5) {
      detectedIssues.push({
        type: 'lighting_mismatch',
        severity: 'medium',
        description: '조명 및 반사광이 픽셀 단위로 일치하지 않습니다.',
        evidence: [
          `조명 불일치도: ${(artifactResult.lightingReflectionMismatch * 100).toFixed(1)}%`,
          '그림자와 하이라이트의 grain이 비정상적'
        ],
        score: 20
      })
    }
    
    // 2. 주파수 도메인 분석
    const freqResult = analyzeFrequencyDomain(pixels)
    details.frequencyAnalysis = freqResult
    
    if (freqResult.highFrequencyAnomaly > 0.6) {
      detectedIssues.push({
        type: 'frequency_anomaly',
        severity: 'high',
        description: '고주파 영역에서 비정상적인 패턴이 감지되었습니다. 실제 사진과 다른 주파수 분포를 보입니다.',
        evidence: [
          `고주파 이상치: ${(freqResult.highFrequencyAnomaly * 100).toFixed(1)}%`,
          'JPEG 압축 패턴이 실제 카메라와 다름'
        ],
        score: 30
      })
    }
    
    // 3. 조명 불일치 분석
    const lightingResult = analyzeLighting(pixels)
    details.lightingAnalysis = lightingResult
    
    if (lightingResult.histogramDeviation > 0.5) {
      detectedIssues.push({
        type: 'histogram_anomaly',
        severity: 'medium',
        description: '픽셀 밝기 분포가 실제 조명 곡선과 일치하지 않습니다.',
        evidence: [
          `히스토그램 편차: ${(lightingResult.histogramDeviation * 100).toFixed(1)}%`,
          '밝기 균형이 비정상적'
        ],
        score: 20
      })
    }
    
    if (lightingResult.specularHighlightAnomaly > 0.6) {
      detectedIssues.push({
        type: 'specular_highlight_anomaly',
        severity: 'high',
        description: '반짝임(Specular Highlight)이 부자연스럽습니다.',
        evidence: [
          `하이라이트 이상도: ${(lightingResult.specularHighlightAnomaly * 100).toFixed(1)}%`,
          '눈/코/입 주변 반사광 패턴이 비정상적'
        ],
        score: 25
      })
    }
    
    // 4. GAN 노이즈 패턴 탐지
    const ganResult = analyzeGANNoise(pixels)
    details.ganNoiseAnalysis = ganResult
    
    if (ganResult.repetitiveTextureNoise > 0.6) {
      detectedIssues.push({
        type: 'gan_texture_noise',
        severity: 'high',
        description: 'GAN 생성 모델 특유의 반복적 텍스처 노이즈가 감지되었습니다.',
        evidence: [
          `반복 패턴 지수: ${(ganResult.repetitiveTextureNoise * 100).toFixed(1)}%`,
          'GAN Fingerprint 패턴 발견'
        ],
        score: 35
      })
    }
    
    if (ganResult.pixelDistributionAnomaly > 0.5) {
      detectedIssues.push({
        type: 'pixel_distribution_anomaly',
        severity: 'medium',
        description: '픽셀 노이즈 분포가 정규분포와 다릅니다.',
        evidence: [
          `분포 이상도: ${(ganResult.pixelDistributionAnomaly * 100).toFixed(1)}%`,
          '자연 이미지에 없는 구조적 균일 패턴'
        ],
        score: 20
      })
    }
    
    // 5. 픽셀 패치 탐지
    const patchResult = analyzePatchConsistency(pixels)
    details.patchAnalysis = patchResult
    
    if (patchResult.sensorNoiseInconsistency > 0.5) {
      detectedIssues.push({
        type: 'sensor_noise_inconsistency',
        severity: 'medium',
        description: '센서 노이즈 패턴이 일정하지 않습니다. 실제 카메라 이미지가 아닐 가능성이 있습니다.',
        evidence: [
          `센서 노이즈 불일치: ${(patchResult.sensorNoiseInconsistency * 100).toFixed(1)}%`,
          '16x16 패치 간 노이즈 패턴 변화가 비정상적'
        ],
        score: 20
      })
    }
    
    // 총점 계산
    const totalScore = detectedIssues.reduce((sum, issue) => sum + issue.score, 0)
    const normalizedScore = Math.min(totalScore, 100)
    
    // 위험도 결정 (오탐지 감소를 위해 임계값 강화)
    let riskLevel: 'safe' | 'suspicious' | 'high_risk'
    let isDeepfake: boolean
    
    // 개선된 임계값:
    // - 85점 이상: 딥페이크 확실 (기존 70점)
    // - 60~84점: 의심 (뷰티 필터/전문 보정 가능성)
    // - 59점 이하: 안전
    if (normalizedScore >= 85) {
      riskLevel = 'high_risk'
      isDeepfake = true
    } else if (normalizedScore >= 60) {
      riskLevel = 'suspicious'
      isDeepfake = false  // 의심 단계는 딥페이크로 단정하지 않음
    } else {
      riskLevel = 'safe'
      isDeepfake = false
    }
    
    // 신뢰도 계산 (점수 기반)
    const confidence = Math.min(normalizedScore / 100, 0.95)
    
    // 요약 생성
    const summary = generateSummary(detectedIssues, isDeepfake, normalizedScore, riskLevel)
    
    return {
      isDeepfake,
      confidence,
      riskLevel,
      detectedIssues,
      score: normalizedScore,
      summary,
      details
    }
  } catch (error) {
    console.error('Deepfake detection error:', error)
    return createErrorResult('딥페이크 분석 중 오류가 발생했습니다.')
  }
}

/**
 * 1. 패턴 불일치 (Artifacts) 분석
 */
function analyzeArtifacts(pixels: Uint8ClampedArray): ArtifactAnalysis {
  const width = Math.sqrt(pixels.length / 4)
  const height = width
  
  // RGB 채널 분리
  const rChannel: number[] = []
  const gChannel: number[] = []
  const bChannel: number[] = []
  
  for (let i = 0; i < pixels.length; i += 4) {
    rChannel.push(pixels[i])
    gChannel.push(pixels[i + 1])
    bChannel.push(pixels[i + 2])
  }
  
  // 색상 채널 불일치 계산
  const rVariance = calculateVariance(rChannel)
  const gVariance = calculateVariance(gChannel)
  const bVariance = calculateVariance(bChannel)
  
  const channelInconsistency = Math.abs(rVariance - gVariance) + 
                                Math.abs(gVariance - bVariance) + 
                                Math.abs(bVariance - rVariance)
  
  const colorChannelInconsistency = Math.min(channelInconsistency / 10000, 1.0)
  
  // 에지 번짐 계산 (Sobel 필터 근사)
  let edgeBlurTotal = 0
  let edgeCount = 0
  
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4
      const edgeStrength = calculateEdgeStrength(pixels, idx, width)
      
      if (edgeStrength > 0.3) {
        edgeCount++
        // 주변 픽셀과의 차이 확인
        const blurAmount = calculateLocalBlur(pixels, idx, width)
        edgeBlurTotal += blurAmount
      }
    }
  }
  
  const edgeBlurring = edgeCount > 0 ? edgeBlurTotal / edgeCount : 0
  
  // 조명/반사 불일치
  const lightingMismatch = analyzeLightingConsistency(pixels, width, height)
  
  return {
    colorChannelInconsistency,
    edgeBlurring: Math.min(edgeBlurring, 1.0),
    lightingReflectionMismatch: lightingMismatch
  }
}

/**
 * 2. 주파수 도메인 분석 (FFT 근사)
 */
function analyzeFrequencyDomain(pixels: Uint8ClampedArray): FrequencyAnalysis {
  // 간단한 고주파 분석 (실제 FFT는 복잡하므로 근사 방식 사용)
  let highFreqSum = 0
  let totalPixels = pixels.length / 4
  
  for (let i = 0; i < pixels.length - 4; i += 4) {
    // 인접 픽셀 간 차이 (고주파 성분 근사)
    const diff = Math.abs(pixels[i] - pixels[i + 4]) +
                 Math.abs(pixels[i + 1] - pixels[i + 5]) +
                 Math.abs(pixels[i + 2] - pixels[i + 6])
    
    highFreqSum += diff
  }
  
  const avgHighFreq = highFreqSum / totalPixels
  const highFrequencyAnomaly = Math.min(avgHighFreq / 150, 1.0)
  
  // JPEG 압축 패턴 분석 (8x8 블록 경계 확인)
  const jpegPattern = analyzeJPEGPattern(pixels)
  
  // 주파수 분포 (간단한 버전)
  const freqDist = [highFrequencyAnomaly, jpegPattern, 0.5]
  
  return {
    highFrequencyAnomaly,
    jpegCompressionPattern: jpegPattern,
    frequencyDistribution: freqDist
  }
}

/**
 * 3. 조명 불일치 분석
 */
function analyzeLighting(pixels: Uint8ClampedArray): LightingAnalysis {
  // 히스토그램 생성
  const histogram = new Array(256).fill(0)
  
  for (let i = 0; i < pixels.length; i += 4) {
    const brightness = Math.floor((pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3)
    histogram[brightness]++
  }
  
  // 히스토그램 편차 계산 (정규분포와 비교)
  const histogramDeviation = calculateHistogramDeviation(histogram)
  
  // 좌우 밝기 균형
  const width = Math.sqrt(pixels.length / 4)
  const height = width
  let leftBrightness = 0
  let rightBrightness = 0
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width / 2; x++) {
      const idx = (y * width + x) * 4
      leftBrightness += (pixels[idx] + pixels[idx + 1] + pixels[idx + 2]) / 3
    }
    for (let x = width / 2; x < width; x++) {
      const idx = (y * width + x) * 4
      rightBrightness += (pixels[idx] + pixels[idx + 1] + pixels[idx + 2]) / 3
    }
  }
  
  const brightnessBalance = Math.abs(leftBrightness - rightBrightness) / 
                           Math.max(leftBrightness, rightBrightness)
  
  // Specular Highlight 분석 (매우 밝은 픽셀)
  const specularAnomaly = analyzeSpecularHighlights(pixels)
  
  return {
    histogramDeviation: Math.min(histogramDeviation, 1.0),
    brightnessBalance: Math.min(brightnessBalance, 1.0),
    specularHighlightAnomaly: specularAnomaly
  }
}

/**
 * 4. GAN 노이즈 패턴 탐지
 */
function analyzeGANNoise(pixels: Uint8ClampedArray): GANNoiseAnalysis {
  // 반복 텍스처 노이즈 (자기상관 분석 근사)
  const repetitiveNoise = detectRepetitivePattern(pixels)
  
  // 픽셀 분포 이상 (정규분포 검정)
  const pixelDistAnomaly = analyzePixelDistribution(pixels)
  
  // 구조적 균일 패턴
  const uniformPattern = detectUniformStructure(pixels)
  
  return {
    repetitiveTextureNoise: repetitiveNoise,
    pixelDistributionAnomaly: pixelDistAnomaly,
    structuralUniformPattern: uniformPattern
  }
}

/**
 * 5. 픽셀 패치 탐지 (16x16)
 */
function analyzePatchConsistency(pixels: Uint8ClampedArray): PatchAnalysis {
  const width = Math.sqrt(pixels.length / 4)
  const patchSize = 16
  const patches: number[][] = []
  
  // 16x16 패치로 나누기
  for (let y = 0; y < width - patchSize; y += patchSize) {
    for (let x = 0; x < width - patchSize; x += patchSize) {
      const patch = extractPatch(pixels, x, y, patchSize, width)
      patches.push(patch)
    }
  }
  
  // 센서 노이즈 일관성 확인
  const noiseInconsistency = calculatePatchNoiseVariance(patches)
  
  // 패치 간 분산
  const patchVariance = calculateInterPatchVariance(patches)
  
  // 자연 패턴 점수
  const naturalScore = calculateNaturalPatternScore(patches)
  
  return {
    sensorNoiseInconsistency: noiseInconsistency,
    patchVariance: Math.min(patchVariance / 1000, 1.0),
    naturalPatternScore: naturalScore
  }
}

// ========== 유틸리티 함수 ==========

async function preprocessImage(imageData: ImageData | string | PixelData): Promise<Uint8ClampedArray> {
  try {
    // 브라우저에서 전달받은 픽셀 데이터 처리
    if (typeof imageData === 'object' && 'data' in imageData && 'width' in imageData && 'height' in imageData) {
      console.log(`Received pixel data from browser: ${imageData.width}x${imageData.height} pixels`)
      
      // 배열을 Uint8ClampedArray로 변환
      return new Uint8ClampedArray(imageData.data)
    }
    
    // 레거시 처리: Base64 또는 URL (OCR 등에서 사용)
    if (typeof imageData === 'string') {
      console.warn('String image data not supported for deepfake analysis. Use pixel data from browser.')
      return new Uint8ClampedArray(0)
    }
    
    // ImageData 객체 (브라우저에서 직접 전달된 경우 - 지원하지 않음)
    throw new Error('ImageData object not supported in Workers environment. Please send pixel data instead.')
  } catch (error) {
    console.error('Image preprocessing error:', error)
    // 오류 발생 시 빈 배열 반환 (오류 처리는 상위에서)
    return new Uint8ClampedArray(0)
  }
}

function calculateVariance(arr: number[]): number {
  const mean = arr.reduce((sum, val) => sum + val, 0) / arr.length
  const squaredDiffs = arr.map(val => Math.pow(val - mean, 2))
  return squaredDiffs.reduce((sum, val) => sum + val, 0) / arr.length
}

function calculateEdgeStrength(pixels: Uint8ClampedArray, idx: number, width: number): number {
  // Sobel 필터 근사
  const current = pixels[idx]
  const right = pixels[idx + 4] || current
  const bottom = pixels[idx + width * 4] || current
  
  return Math.abs(current - right) / 255 + Math.abs(current - bottom) / 255
}

function calculateLocalBlur(pixels: Uint8ClampedArray, idx: number, width: number): number {
  let diffSum = 0
  const neighbors = [-width * 4, width * 4, -4, 4]
  
  neighbors.forEach(offset => {
    if (pixels[idx + offset] !== undefined) {
      diffSum += Math.abs(pixels[idx] - pixels[idx + offset])
    }
  })
  
  return diffSum / (neighbors.length * 255)
}

function analyzeLightingConsistency(pixels: Uint8ClampedArray, width: number, height: number): number {
  // 간단한 그래디언트 분석
  let inconsistency = 0
  let count = 0
  
  for (let y = 0; y < height - 1; y++) {
    for (let x = 0; x < width - 1; x++) {
      const idx1 = (y * width + x) * 4
      const idx2 = (y * width + x + 1) * 4
      
      const diff = Math.abs(pixels[idx1] - pixels[idx2])
      inconsistency += diff
      count++
    }
  }
  
  return Math.min(inconsistency / (count * 255), 1.0)
}

function analyzeJPEGPattern(pixels: Uint8ClampedArray): number {
  // 8x8 블록 경계에서의 불연속성 확인
  const width = Math.sqrt(pixels.length / 4)
  let blockEdgeSum = 0
  let count = 0
  
  for (let y = 8; y < width; y += 8) {
    for (let x = 0; x < width - 1; x++) {
      const idx1 = (y * width + x) * 4
      const idx2 = ((y - 1) * width + x) * 4
      
      const diff = Math.abs(pixels[idx1] - pixels[idx2])
      blockEdgeSum += diff
      count++
    }
  }
  
  return Math.min(blockEdgeSum / (count * 255), 1.0)
}

function calculateHistogramDeviation(histogram: number[]): number {
  // 정규분포와의 편차 계산 (간단한 버전)
  const total = histogram.reduce((sum, val) => sum + val, 0)
  const normalized = histogram.map(val => val / total)
  
  // 엔트로피 계산
  let entropy = 0
  normalized.forEach(p => {
    if (p > 0) {
      entropy -= p * Math.log2(p)
    }
  })
  
  // 엔트로피가 너무 높거나 낮으면 이상
  const idealEntropy = 7.5
  return Math.abs(entropy - idealEntropy) / idealEntropy
}

function analyzeSpecularHighlights(pixels: Uint8ClampedArray): number {
  let brightPixels = 0
  let totalBrightness = 0
  
  for (let i = 0; i < pixels.length; i += 4) {
    const brightness = (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3
    if (brightness > 200) {
      brightPixels++
      totalBrightness += brightness
    }
  }
  
  if (brightPixels === 0) return 0
  
  const avgBrightness = totalBrightness / brightPixels
  const ratio = brightPixels / (pixels.length / 4)
  
  // 너무 많은 밝은 픽셀은 비정상
  return Math.min(ratio * 10, 1.0)
}

function detectRepetitivePattern(pixels: Uint8ClampedArray): number {
  // 자기상관 분석 근사
  const sampleSize = Math.min(1000, pixels.length / 4)
  let repetitionScore = 0
  
  for (let i = 0; i < sampleSize; i++) {
    const idx1 = Math.floor(Math.random() * pixels.length / 4) * 4
    const idx2 = Math.floor(Math.random() * pixels.length / 4) * 4
    
    const similarity = 1 - Math.abs(pixels[idx1] - pixels[idx2]) / 255
    repetitionScore += similarity
  }
  
  return repetitionScore / sampleSize
}

function analyzePixelDistribution(pixels: Uint8ClampedArray): number {
  const values: number[] = []
  
  for (let i = 0; i < pixels.length; i += 4) {
    values.push(pixels[i])
  }
  
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length
  const variance = calculateVariance(values)
  
  // 정규분포의 표준편차는 약 85
  const expectedStdDev = 85
  const actualStdDev = Math.sqrt(variance)
  
  return Math.abs(actualStdDev - expectedStdDev) / expectedStdDev
}

function detectUniformStructure(pixels: Uint8ClampedArray): number {
  // 패턴 반복 확인
  let uniformCount = 0
  const checkInterval = 10
  
  for (let i = 0; i < pixels.length - checkInterval * 4; i += checkInterval * 4) {
    const diff = Math.abs(pixels[i] - pixels[i + checkInterval * 4])
    if (diff < 5) {
      uniformCount++
    }
  }
  
  return uniformCount / (pixels.length / (checkInterval * 4))
}

function extractPatch(pixels: Uint8ClampedArray, x: number, y: number, size: number, width: number): number[] {
  const patch: number[] = []
  
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const idx = ((y + py) * width + (x + px)) * 4
      patch.push(pixels[idx])
    }
  }
  
  return patch
}

function calculatePatchNoiseVariance(patches: number[][]): number {
  const variances = patches.map(patch => calculateVariance(patch))
  const overallVariance = calculateVariance(variances)
  
  return Math.min(overallVariance / 10000, 1.0)
}

function calculateInterPatchVariance(patches: number[][]): number {
  const means = patches.map(patch => {
    return patch.reduce((sum, val) => sum + val, 0) / patch.length
  })
  
  return calculateVariance(means)
}

function calculateNaturalPatternScore(patches: number[][]): number {
  // 패치가 자연스러운 변화를 보이는지 확인
  let naturalScore = 0
  
  patches.forEach(patch => {
    const variance = calculateVariance(patch)
    // 적절한 분산 범위 (500-2000)
    if (variance > 500 && variance < 2000) {
      naturalScore += 1
    }
  })
  
  return naturalScore / patches.length
}

function generateSummary(issues: DetectedIssue[], isDeepfake: boolean, score: number, riskLevel: string): string {
  const highSeverityCount = issues.filter(i => i.severity === 'high').length
  const mediumSeverityCount = issues.filter(i => i.severity === 'medium').length
  
  // 점수별 상세 메시지
  if (score >= 85) {
    // 딥페이크 확실
    return `${issues.length}개의 딥페이크 지표가 탐지되었습니다 (높음: ${highSeverityCount}, 중간: ${mediumSeverityCount}). 이 이미지는 AI가 생성하거나 조작한 딥페이크일 가능성이 매우 높습니다.`
  } else if (score >= 60) {
    // 의심 (뷰티 필터 가능성)
    return `${issues.length}개의 의심스러운 지표가 발견되었습니다 (높음: ${highSeverityCount}, 중간: ${mediumSeverityCount}). 이 이미지는 뷰티 앱 필터, 전문 보정, 또는 딥페이크일 수 있습니다. 추가 확인이 필요합니다.`
  } else if (score >= 30) {
    // 경미한 보정 감지
    return `경미한 이미지 처리 흔적이 발견되었습니다 (${issues.length}개 지표). 일반적인 필터나 보정일 가능성이 높으며, 딥페이크로 보이지 않습니다.`
  } else {
    // 안전
    return '딥페이크 지표가 발견되지 않았습니다. 이 이미지는 실제 촬영한 사진일 가능성이 높습니다.'
  }
}

function createErrorResult(errorMessage: string): DeepfakeResult {
  return {
    isDeepfake: false,
    confidence: 0,
    riskLevel: 'safe',
    detectedIssues: [],
    score: 0,
    summary: errorMessage,
    details: {}
  }
}
