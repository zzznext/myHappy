-- 创建用户表
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  nickname VARCHAR(100),
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_users_email ON users(email);

-- 创建情绪记录表
CREATE TABLE mood_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  mood_type VARCHAR(50) NOT NULL CHECK (mood_type IN ('happy', 'sad', 'anxious', 'calm', 'angry', 'excited', 'neutral')),
  mood_intensity INTEGER NOT NULL CHECK (mood_intensity >= 1 AND mood_intensity <= 10),
  diary_content TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_mood_records_user_id ON mood_records(user_id);
CREATE INDEX idx_mood_records_created_at ON mood_records(created_at DESC);
CREATE INDEX idx_mood_records_mood_type ON mood_records(mood_type);

-- 创建媒体文件表
CREATE TABLE media_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  record_id UUID NOT NULL,
  file_type VARCHAR(20) NOT NULL CHECK (file_type IN ('image', 'audio')),
  file_url TEXT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_size INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_media_files_record_id ON media_files(record_id);
CREATE INDEX idx_media_files_file_type ON media_files(file_type);

-- 创建更新时间函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- 为相关表创建触发器
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_mood_records_updated_at BEFORE UPDATE ON mood_records
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 启用行级安全策略
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE mood_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_files ENABLE ROW LEVEL SECURITY;

-- 设置权限
GRANT SELECT ON users TO anon;
GRANT ALL PRIVILEGES ON users TO authenticated;

GRANT SELECT ON mood_records TO anon;
GRANT ALL PRIVILEGES ON mood_records TO authenticated;

GRANT SELECT ON media_files TO anon;
GRANT ALL PRIVILEGES ON media_files TO authenticated;

-- 创建RLS策略
-- 用户只能查看和修改自己的数据
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view own mood records" ON mood_records
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own mood records" ON mood_records
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own mood records" ON mood_records
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own mood records" ON mood_records
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own media files" ON media_files
  FOR SELECT USING (auth.uid() IN (
    SELECT user_id FROM mood_records WHERE id = media_files.record_id
  ));

CREATE POLICY "Users can insert own media files" ON media_files
  FOR INSERT WITH CHECK (auth.uid() IN (
    SELECT user_id FROM mood_records WHERE id = media_files.record_id
  ));

CREATE POLICY "Users can delete own media files" ON media_files
  FOR DELETE USING (auth.uid() IN (
    SELECT user_id FROM mood_records WHERE id = media_files.record_id
  ));