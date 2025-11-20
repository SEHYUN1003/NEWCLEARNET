-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT DEFAULT 'user', -- 'user', 'admin', 'enterprise'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Analysis Results table (다크패턴/딥페이크 분석 결과)
CREATE TABLE IF NOT EXISTS analysis_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  analysis_type TEXT NOT NULL, -- 'dark_pattern', 'deepfake', 'fake_ad'
  target_url TEXT,
  image_url TEXT,
  risk_level TEXT, -- 'safe', 'suspicious', 'high_risk'
  confidence_score REAL,
  detected_patterns TEXT, -- JSON 형식으로 저장
  report_data TEXT, -- JSON 형식의 상세 리포트
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Reports table (사용자 신고 내역)
CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  analysis_id INTEGER,
  report_type TEXT NOT NULL, -- 'dark_pattern', 'deepfake', 'fake_ad', 'other'
  target_url TEXT,
  description TEXT,
  evidence_urls TEXT, -- JSON 배열로 저장
  status TEXT DEFAULT 'pending', -- 'pending', 'in_progress', 'resolved', 'rejected'
  priority TEXT DEFAULT 'medium', -- 'low', 'medium', 'high', 'urgent'
  assigned_to TEXT,
  resolution_notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  resolved_at DATETIME,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (analysis_id) REFERENCES analysis_results(id)
);

-- Statistics table (플랫폼 통계)
CREATE TABLE IF NOT EXISTS statistics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  stat_type TEXT NOT NULL, -- 'daily_analysis', 'monthly_reports', 'threat_trends'
  stat_date DATE NOT NULL,
  data TEXT NOT NULL, -- JSON 형식의 통계 데이터
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- API Keys table (기업용 API 키)
CREATE TABLE IF NOT EXISTS api_keys (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  api_key TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  permissions TEXT, -- JSON 배열로 권한 저장
  rate_limit INTEGER DEFAULT 1000,
  is_active INTEGER DEFAULT 1,
  expires_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_used_at DATETIME,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_analysis_user_id ON analysis_results(user_id);
CREATE INDEX IF NOT EXISTS idx_analysis_type ON analysis_results(analysis_type);
CREATE INDEX IF NOT EXISTS idx_analysis_created ON analysis_results(created_at);
CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_created ON reports(created_at);
CREATE INDEX IF NOT EXISTS idx_api_keys_key ON api_keys(api_key);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
