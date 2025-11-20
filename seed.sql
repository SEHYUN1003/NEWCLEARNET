-- Seed data for development

-- Insert test users
INSERT OR IGNORE INTO users (email, password_hash, name, role) VALUES 
  ('admin@clearnet.com', 'hashed_password_123', 'Admin User', 'admin'),
  ('user@clearnet.com', 'hashed_password_456', 'Test User', 'user'),
  ('enterprise@clearnet.com', 'hashed_password_789', 'Enterprise User', 'enterprise');

-- Insert sample analysis results
INSERT OR IGNORE INTO analysis_results (user_id, analysis_type, target_url, risk_level, confidence_score, detected_patterns) VALUES 
  (2, 'dark_pattern', 'https://example.com/shop', 'high_risk', 0.85, '{"patterns": ["hidden_costs", "forced_continuity"]}'),
  (2, 'deepfake', 'https://example.com/video', 'suspicious', 0.65, '{"indicators": ["facial_inconsistency", "audio_mismatch"]}'),
  (2, 'fake_ad', 'https://example.com/ad', 'safe', 0.15, '{"issues": []}');

-- Insert sample reports
INSERT OR IGNORE INTO reports (user_id, analysis_id, report_type, target_url, description, status) VALUES 
  (2, 1, 'dark_pattern', 'https://example.com/shop', '결제 페이지에서 숨겨진 추가 요금 발견', 'pending'),
  (2, 2, 'deepfake', 'https://example.com/video', '의심스러운 영상 콘텐츠', 'in_progress');

-- Insert sample statistics
INSERT OR IGNORE INTO statistics (stat_type, stat_date, data) VALUES 
  ('daily_analysis', DATE('now'), '{"total": 150, "dark_pattern": 80, "deepfake": 50, "fake_ad": 20}'),
  ('threat_trends', DATE('now'), '{"trending": ["hidden_costs", "fake_urgency", "deepfake_celebrity"]}');
