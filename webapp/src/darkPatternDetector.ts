// Dark Pattern Detection Engine
// 다크패턴 탐지 엔진 - 규칙 기반 분석

export interface DarkPatternResult {
  riskLevel: 'safe' | 'suspicious' | 'high_risk'
  confidence: number
  detectedPatterns: DetectedPattern[]
  score: number
  summary: string
}

export interface DetectedPattern {
  type: string
  severity: 'low' | 'medium' | 'high'
  description: string
  evidence: string[]
}

// 1. 숨겨진 비용 패턴 (Hidden Costs)
const hiddenCostsPatterns = {
  baitPrices: [
    /단\s*\d+원/gi,
    /오직\s*\d+원/gi,
    /\d+원으로/gi,
    /\d+원\s*특가/gi,
    /파격\s*\d+원/gi,
    /최저가\s*\d+원/gi,
    /\d+%\s*초특가/gi,
    /\d+%\s*대폭\s*할인/gi,
    /\d+%\s*파격/gi,
  ],
  hiddenFees: [
    /별도\s*결제/gi,
    /추가\s*비용/gi,
    /배송비\s*별도/gi,
    /옵션\s*추가\s*시/gi,
    /\+\s*배송비/gi,
    /부가\s*서비스/gi,
    /수수료\s*발생/gi,
    /별도\s*구매/gi,
  ],
  disclaimers: [
    /\*\s*별도/gi,
    /※\s*추가/gi,
    /\(별도\)/gi,
    /\[별도\s*비용\]/gi,
  ]
}

// 2. 긴급성 조작 패턴 (Forced Urgency)
const urgencyPatterns = {
  timeLimit: [
    /\d+분\s*(남음|이내|안에)/gi,
    /\d+시간\s*남았/gi,
    /지금\s*주문/gi,
    /서둘러/gi,
    /마감\s*임박/gi,
    /곧\s*종료/gi,
    /오늘만/gi,
    /한정\s*시간/gi,
    /(오직|단독|유일)\s*여기서만/gi,
    /비밀\s*링크/gi,
    /특별\s*할인\s*링크/gi,
  ],
  scarcity: [
    /(단|오직)?\s*\d+개\s*남음/gi,
    /(일|하루)?\s*\d+명\s*선착순/gi,
    /\d+명\s*한정/gi,
    /재고\s*부족/gi,
    /품절\s*임박/gi,
    /한정\s*수량/gi,
    /\d+명이\s*보는\s*중/gi,
    /\d+명\s*구매\s*중/gi,
  ],
  leavePressure: [
    /나가면.*(못|불가|없|안|불가능|수\s*없)/gi,
    /나가시면.*(혜택|할인|특가|가격).*(없|종료|불가)/gi,
    /페이지.*나가면.*(다시|재|못|불가)/gi,
    /떠나면.*(할인|특가).*(종료|없)/gi,
    /창.*닫으면.*(기회|혜택).*(사라|없|종료)/gi,
    /지금.*아니면.*(다시|재|영원).*(없|불가|못)/gi,
    /이\s*가격.*(마지막|최종|다시.*없)/gi,
  ]
}

// 3. 구독 함정 패턴 (Roach Motel)
const subscriptionTrapPatterns = {
  easySignup: [
    /무료\s*체험/gi,
    /첫\s*달\s*무료/gi,
    /\d+일\s*무료/gi,
    /평생\s*무료/gi,
  ],
  hardCancel: [
    /자동\s*갱신/gi,
    /자동\s*결제/gi,
    /해지\s*불가/gi,
    /환불\s*불가/gi,
    /취소\s*수수료/gi,
    /위약금/gi,
  ],
  hiddenSubscription: [
    /정기\s*구독/gi,
    /월\s*자동\s*결제/gi,
    /매월\s*청구/gi,
  ]
}

// 4. 속임수 문구 패턴 (Trick Questions)
const trickQuestionPatterns = {
  doubleNegative: [
    /받지\s*않으시겠습니까/gi,
    /거부하지\s*않으시겠습니까/gi,
    /원하지\s*않으십니까/gi,
    /하지\s*않으시겠어요/gi,
  ],
  confusingOptions: [
    /아니오.*예/gi,
    /거부.*동의/gi,
    /비활성화.*활성화/gi,
  ]
}

// 5. 미끼 상품 패턴 (Bait and Switch)
const baitSwitchPatterns = {
  misleadingAds: [
    /무료.*유료/gi,
    /\d+원.*실제/gi,
    /광고.*다른\s*상품/gi,
  ],
  redirects: [
    /클릭.*다른/gi,
    /예상.*다른/gi,
  ]
}

// 6. 강제 동의 패턴 (Forced Consent)
const forcedConsentPatterns = {
  preChecked: [
    /자동\s*체크/gi,
    /기본\s*동의/gi,
    /모두\s*동의/gi,
  ],
  bundledConsent: [
    /전체\s*동의/gi,
    /일괄\s*동의/gi,
    /한\s*번에\s*동의/gi,
  ]
}

// 7. UI 기반 다크패턴 (Choice Manipulation & Obstruction)
const uiDarkPatterns = {
  // 버튼 디자인 조작
  buttonManipulation: [
    /동의.*크고.*선명/gi,
    /거부.*작게|거부.*회색|거부.*연하게/gi,
    /닫기.*작은.*X/gi,
    /버튼.*거의.*보이지.*않/gi,
    /강한.*시각.*대비/gi,
    /확인.*취소.*반대/gi,
  ],
  
  // 선택 방해 (복잡한 해지/탈퇴)
  obstruction: [
    /해지.*\d+단계|해지.*복잡/gi,
    /탈퇴.*숨어|탈퇴.*어려/gi,
    /취소.*깊숙|취소.*숨김/gi,
    /해지.*어렵|해지.*방법.*복잡/gi,
    /구독.*해지.*어려|구독.*탈퇴.*어려/gi,
  ],
  
  // 자동 전환 & 강제 동작
  forcedAction: [
    /이미.*체크/gi,
    /자동.*결제.*활성/gi,
    /기본값.*활성/gi,
    /팝업.*닫기.*자동/gi,
    /X.*누르면.*예/gi,
    /동의.*없이.*다음/gi,
    /사전.*체크/gi,
  ],
  
  // 시각적 혼란
  visualConfusion: [
    /버튼.*위치.*반대/gi,
    /색상.*유사/gi,
    /가짜.*버튼/gi,
    /광고.*같은.*버튼/gi,
    /작은.*글씨.*숨김/gi,
    /주요.*정보.*숨김/gi,
  ],
  
  // 가짜 긴급성 UI
  fakeUrgencyUI: [
    /카운트다운.*타이머/gi,
    /타이머.*근거.*없/gi,
    /\d+개.*남음.*거짓/gi,
    /빨간색.*경고.*디자인/gi,
    /시간.*압박.*표시/gi,
  ],
  
  // 스크롤 트랩
  scrollTrap: [
    /버튼.*페이지.*끝/gi,
    /모달.*스크롤.*여러.*번/gi,
    /스크롤.*끝까지.*버튼/gi,
    /스크롤.*해야.*활성/gi,
  ],
  
  // 광고로 위장
  disguisedAds: [
    /다운로드.*버튼.*광고/gi,
    /광고.*구분.*모호/gi,
    /닫기.*버튼.*다른.*페이지/gi,
    /버튼.*실제.*광고/gi,
  ],
  
  // 정보 숨기기
  hiddenInfo: [
    /가격.*더보기.*뒤/gi,
    /조건.*숨김/gi,
    /자동.*결제.*더보기/gi,
    /해지.*레이어.*뒤/gi,
    /필수.*정보.*작은.*글씨/gi,
  ],
  
  // 중복 팝업 / Confirmshaming
  confirmshaming: [
    /진짜.*해지/gi,
    /정말.*정말.*해지/gi,
    /팝업.*여러.*번/gi,
    /거부.*반복/gi,
    /팝업.*닫기.*어려/gi,
  ],
  
  // 다층 팝업
  multiLayerPopup: [
    /하나.*닫으면.*또/gi,
    /\d+중.*팝업/gi,
    /뒤.*배경.*클릭.*불가/gi,
    /팝업마다.*행동.*요구/gi,
    /레이어.*팝업/gi,
  ]
}

// 점수 계산 함수
function calculatePatternScore(patterns: DetectedPattern[]): number {
  let score = 0
  
  patterns.forEach(pattern => {
    switch (pattern.severity) {
      case 'high':
        score += 30
        break
      case 'medium':
        score += 20
        break
      case 'low':
        score += 10
        break
    }
  })
  
  return Math.min(score, 100)
}

// 위험도 결정 함수
function determineRiskLevel(score: number): 'safe' | 'suspicious' | 'high_risk' {
  if (score >= 60) return 'high_risk'
  if (score >= 30) return 'suspicious'
  return 'safe'
}

// 메인 탐지 함수
export function detectDarkPatterns(text: string, url?: string): DarkPatternResult {
  const detectedPatterns: DetectedPattern[] = []
  
  if (!text || text.trim().length === 0) {
    return {
      riskLevel: 'safe',
      confidence: 0,
      detectedPatterns: [],
      score: 0,
      summary: '분석할 텍스트가 없습니다.'
    }
  }
  
  // 1. 숨겨진 비용 탐지
  const hiddenCostEvidence: string[] = []
  let hasBaitPrice = false
  let hasHiddenFees = false
  
  hiddenCostsPatterns.baitPrices.forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) {
      hasBaitPrice = true
      hiddenCostEvidence.push(...matches)
    }
  })
  
  hiddenCostsPatterns.hiddenFees.forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) {
      hasHiddenFees = true
      hiddenCostEvidence.push(...matches)
    }
  })
  
  if (hasBaitPrice && hasHiddenFees) {
    detectedPatterns.push({
      type: 'hidden_costs',
      severity: 'high',
      description: '숨겨진 비용 패턴: 저렴한 가격을 광고하지만 실제로는 추가 비용이 발생합니다.',
      evidence: hiddenCostEvidence
    })
  } else if (hasHiddenFees) {
    detectedPatterns.push({
      type: 'hidden_fees',
      severity: 'medium',
      description: '추가 비용 안내: 별도의 추가 비용이 발생할 수 있습니다.',
      evidence: hiddenCostEvidence
    })
  }
  
  // 2. 긴급성 조작 탐지
  const urgencyEvidence: string[] = []
  let urgencyCount = 0
  
  Object.values(urgencyPatterns).flat().forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) {
      urgencyCount++
      urgencyEvidence.push(...matches)
    }
  })
  
  // 이탈 압박 패턴은 더 위험하므로 별도 체크
  const leavePressureMatches = urgencyPatterns.leavePressure.some(pattern => pattern.test(text))
  
  if (urgencyCount >= 3 || leavePressureMatches) {
    detectedPatterns.push({
      type: 'forced_urgency',
      severity: 'high',
      description: leavePressureMatches 
        ? '이탈 압박 패턴: 페이지를 떠나면 혜택을 잃는다고 압박하여 즉각적인 구매를 강요합니다.'
        : '과도한 긴급성 조작: 인위적으로 서두르게 만들어 충동 구매를 유도합니다.',
      evidence: urgencyEvidence
    })
  } else if (urgencyCount >= 1) {
    detectedPatterns.push({
      type: 'urgency_tactics',
      severity: 'medium',
      description: '긴급성 강조: 시간 제한이나 수량 제한을 강조하고 있습니다.',
      evidence: urgencyEvidence
    })
  }
  
  // 3. 구독 함정 탐지
  const subscriptionEvidence: string[] = []
  let hasEasySignup = false
  let hasHardCancel = false
  
  subscriptionTrapPatterns.easySignup.forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) {
      hasEasySignup = true
      subscriptionEvidence.push(...matches)
    }
  })
  
  subscriptionTrapPatterns.hardCancel.forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) {
      hasHardCancel = true
      subscriptionEvidence.push(...matches)
    }
  })
  
  if (hasEasySignup && hasHardCancel) {
    detectedPatterns.push({
      type: 'roach_motel',
      severity: 'high',
      description: '구독 함정: 가입은 쉽지만 해지가 어렵거나 자동 결제가 발생합니다.',
      evidence: subscriptionEvidence
    })
  } else if (hasHardCancel) {
    detectedPatterns.push({
      type: 'difficult_cancellation',
      severity: 'medium',
      description: '해지 제한: 해지나 환불이 제한적이거나 불가능합니다.',
      evidence: subscriptionEvidence
    })
  }
  
  // 4. 속임수 문구 탐지
  const trickEvidence: string[] = []
  
  Object.values(trickQuestionPatterns).flat().forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) {
      trickEvidence.push(...matches)
    }
  })
  
  if (trickEvidence.length > 0) {
    detectedPatterns.push({
      type: 'trick_questions',
      severity: 'high',
      description: '혼란스러운 문구: 이중 부정이나 헷갈리는 표현으로 잘못된 선택을 유도합니다.',
      evidence: trickEvidence
    })
  }
  
  // 5. 미끼 상품 탐지
  const baitSwitchEvidence: string[] = []
  
  Object.values(baitSwitchPatterns).flat().forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) {
      baitSwitchEvidence.push(...matches)
    }
  })
  
  if (baitSwitchEvidence.length > 0) {
    detectedPatterns.push({
      type: 'bait_and_switch',
      severity: 'high',
      description: '미끼 상품: 광고와 다른 상품이나 조건으로 유도합니다.',
      evidence: baitSwitchEvidence
    })
  }
  
  // 6. 강제 동의 탐지
  const consentEvidence: string[] = []
  
  Object.values(forcedConsentPatterns).flat().forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) {
      consentEvidence.push(...matches)
    }
  })
  
  if (consentEvidence.length > 0) {
    detectedPatterns.push({
      type: 'forced_consent',
      severity: 'medium',
      description: '강제 동의: 모든 항목을 한 번에 동의하도록 유도합니다.',
      evidence: consentEvidence
    })
  }
  
  // 7. UI 기반 다크패턴 탐지 (버튼 조작, 선택 방해 등)
  
  // 7-1. 버튼 디자인 조작
  const buttonManipulationEvidence: string[] = []
  uiDarkPatterns.buttonManipulation.forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) buttonManipulationEvidence.push(...matches)
  })
  if (buttonManipulationEvidence.length > 0) {
    detectedPatterns.push({
      type: 'button_manipulation',
      severity: 'high',
      description: '🔴 버튼 디자인 조작: 동의 버튼을 크고 선명하게, 거부 버튼을 작고 회색으로 만들어 사용자의 선택을 유도합니다.',
      evidence: buttonManipulationEvidence
    })
  }
  
  // 7-2. 선택 방해 (복잡한 해지)
  const obstructionEvidence: string[] = []
  uiDarkPatterns.obstruction.forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) obstructionEvidence.push(...matches)
  })
  if (obstructionEvidence.length > 0) {
    detectedPatterns.push({
      type: 'obstruction',
      severity: 'high',
      description: '🚫 선택 방해: 해지/탈퇴 과정을 여러 단계로 복잡하게 만들거나 깊은 메뉴에 숨겨 사용자의 불리한 선택을 어렵게 합니다.',
      evidence: obstructionEvidence
    })
  }
  
  // 7-3. 자동 전환 & 강제 동작
  const forcedActionEvidence: string[] = []
  uiDarkPatterns.forcedAction.forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) forcedActionEvidence.push(...matches)
  })
  if (forcedActionEvidence.length > 0) {
    detectedPatterns.push({
      type: 'forced_action',
      severity: 'high',
      description: '⚠️ 자동 전환/강제 동작: 사전 체크된 옵션, 팝업 닫기 시 자동 "예" 처리 등 사용자 의지와 상관없는 행동을 강요합니다.',
      evidence: forcedActionEvidence
    })
  }
  
  // 7-4. 시각적 혼란
  const visualConfusionEvidence: string[] = []
  uiDarkPatterns.visualConfusion.forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) visualConfusionEvidence.push(...matches)
  })
  if (visualConfusionEvidence.length > 0) {
    detectedPatterns.push({
      type: 'visual_confusion',
      severity: 'medium',
      description: '🎨 시각적 혼란: 버튼 위치를 반대로 배치하거나 가짜 버튼을 만들어 사용자를 혼란시키고 잘못된 클릭을 유도합니다.',
      evidence: visualConfusionEvidence
    })
  }
  
  // 7-5. 가짜 긴급성 UI
  const fakeUrgencyUIEvidence: string[] = []
  uiDarkPatterns.fakeUrgencyUI.forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) fakeUrgencyUIEvidence.push(...matches)
  })
  if (fakeUrgencyUIEvidence.length > 0) {
    detectedPatterns.push({
      type: 'fake_urgency_ui',
      severity: 'high',
      description: '⏰ 가짜 긴급성 UI: 카운트다운 타이머나 "단 1개 남음" 같은 근거 없는 표시로 압박감을 조성합니다.',
      evidence: fakeUrgencyUIEvidence
    })
  }
  
  // 7-6. 스크롤 트랩
  const scrollTrapEvidence: string[] = []
  uiDarkPatterns.scrollTrap.forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) scrollTrapEvidence.push(...matches)
  })
  if (scrollTrapEvidence.length > 0) {
    detectedPatterns.push({
      type: 'scroll_trap',
      severity: 'medium',
      description: '📜 스크롤 트랩: 중요한 버튼(거절/탈퇴)을 페이지 끝에 숨기거나 스크롤을 강제하여 사용자를 지치게 만듭니다.',
      evidence: scrollTrapEvidence
    })
  }
  
  // 7-7. 광고로 위장
  const disguisedAdsEvidence: string[] = []
  uiDarkPatterns.disguisedAds.forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) disguisedAdsEvidence.push(...matches)
  })
  if (disguisedAdsEvidence.length > 0) {
    detectedPatterns.push({
      type: 'disguised_ads',
      severity: 'high',
      description: '🎭 광고 위장: 다운로드 버튼처럼 보이는 광고나 닫기 버튼을 눌러도 다른 페이지로 이동하는 악성 패턴입니다.',
      evidence: disguisedAdsEvidence
    })
  }
  
  // 7-8. 정보 숨기기
  const hiddenInfoEvidence: string[] = []
  uiDarkPatterns.hiddenInfo.forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) hiddenInfoEvidence.push(...matches)
  })
  if (hiddenInfoEvidence.length > 0) {
    detectedPatterns.push({
      type: 'hidden_information',
      severity: 'high',
      description: '🔒 정보 숨기기: 가격, 조건, 자동결제 정보를 "더보기" 뒤에 숨기거나 비정상적으로 작은 글씨로 표시합니다.',
      evidence: hiddenInfoEvidence
    })
  }
  
  // 7-9. 중복 팝업 / Confirmshaming
  const confirmshamingEvidence: string[] = []
  uiDarkPatterns.confirmshaming.forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) confirmshamingEvidence.push(...matches)
  })
  if (confirmshamingEvidence.length > 0) {
    detectedPatterns.push({
      type: 'confirmshaming',
      severity: 'high',
      description: '😓 중복 팝업/Confirmshaming: "진짜 해지할 건가요?" 같은 반복 팝업으로 심리적 피로감을 유발하여 해지를 포기하게 만듭니다.',
      evidence: confirmshamingEvidence
    })
  }
  
  // 7-10. 다층 팝업
  const multiLayerPopupEvidence: string[] = []
  uiDarkPatterns.multiLayerPopup.forEach(pattern => {
    const matches = text.match(pattern)
    if (matches) multiLayerPopupEvidence.push(...matches)
  })
  if (multiLayerPopupEvidence.length > 0) {
    detectedPatterns.push({
      type: 'multi_layer_popup',
      severity: 'high',
      description: '🔁 다층 팝업: 하나 닫으면 또 다른 팝업이 나타나고 배경 클릭을 막아 사용자를 갇히게 만들어 선택을 강요합니다.',
      evidence: multiLayerPopupEvidence
    })
  }
  
  // URL 기반 추가 분석
  if (url) {
    const urlLower = url.toLowerCase()
    const suspiciousUrlPatterns = ['fake', 'scam', 'free-trial', 'limited-time']
    
    suspiciousUrlPatterns.forEach(pattern => {
      if (urlLower.includes(pattern)) {
        detectedPatterns.push({
          type: 'suspicious_url',
          severity: 'low',
          description: 'URL에 의심스러운 패턴이 포함되어 있습니다.',
          evidence: [pattern]
        })
      }
    })
  }
  
  // 최종 점수 및 위험도 계산
  const score = calculatePatternScore(detectedPatterns)
  const riskLevel = determineRiskLevel(score)
  const confidence = Math.min(0.5 + (detectedPatterns.length * 0.1), 0.95)
  
  // 요약 생성
  let summary = ''
  if (detectedPatterns.length === 0) {
    summary = '다크패턴이 탐지되지 않았습니다. 안전한 콘텐츠로 보입니다.'
  } else {
    const patternTypes = detectedPatterns.map(p => p.type).join(', ')
    summary = `${detectedPatterns.length}개의 다크패턴이 탐지되었습니다: ${patternTypes}`
  }
  
  return {
    riskLevel,
    confidence,
    detectedPatterns,
    score,
    summary
  }
}

// 테스트용 샘플 텍스트
export const sampleTexts = {
  hiddenCosts: '오직 100원 특가! 지금 바로 주문하세요! *배송비 별도, 옵션 추가 시 추가 비용 발생',
  urgency: '단 3분 남음! 오늘만 특가! 서둘러 주문하세요! 3개 남음!',
  subscription: '첫 달 무료 체험! 자동 갱신, 해지 불가, 환불 불가',
  trickQuestion: '혜택을 받지 않으시겠습니까? 스팸 메일을 거부하지 않으시겠습니까?',
  safe: '정상 가격으로 판매합니다. 배송비 포함 가격입니다. 언제든 해지 가능합니다.'
}
