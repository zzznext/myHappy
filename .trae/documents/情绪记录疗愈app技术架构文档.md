# 情绪记录疗愈 App 技术架构文档

## 1. Architecture design

```mermaid
graph TD
  A[用户浏览器] --> B[React 前端应用]
  B --> C[Supabase SDK]
  C --> D[Supabase 服务]
  
  subgraph "前端层"
    B
  end
  
  subgraph "服务层 (Supabase 提供)"
    D --> E[PostgreSQL 数据库]
    D --> F[用户认证]
    D --> G[文件存储]
    D --> H[实时订阅]
  end
```

## 2. Technology Description

* **前端**: React\@18 + TypeScript + Vite + TailwindCSS + Framer Motion

* **后端**: Supabase (提供数据库、认证、存储、API)

* **图表库**: Chart.js / Recharts (情绪折线图、饼图)

* **词云库**: wordcloud2.js 或 react-wordcloud

* **UI组件**: Headless UI + 自定义组件

* **状态管理**: React Context + useState/useReducer

* **路由**: React Router v6

## 3. Route definitions

| Route      | Purpose          |
| ---------- | ---------------- |
| /          | 首页，显示情绪选择器和今日总结  |
| /record    | 记录页面，情绪记录和日记编写   |
| /history   | 历史页面，日历视图和记录列表   |
| /analytics | 趋势分析页面，数据可视化图表   |
| /settings  | 个人设置页面，用户信息和隐私设置 |
| /login     | 登录页面，用户认证        |
| /register  | 注册页面，新用户注册       |

## 4. API definitions

### 4.1 Core API (通过 Supabase SDK)

**用户认证相关**

```typescript
// 注册
supabase.auth.signUp({
  email: string,
  password: string
})

// 登录
supabase.auth.signInWithPassword({
  email: string,
  password: string
})

// 登出
supabase.auth.signOut()
```

**情绪记录相关**

```typescript
// 创建记录
supabase.from('mood_records').insert({
  user_id: string,
  mood_type: string,
  mood_intensity: number,
  diary_content: string,
  created_at: string
})

// 获取用户记录
supabase.from('mood_records')
  .select('*')
  .eq('user_id', userId)
  .order('created_at', { ascending: false })

// 更新记录
supabase.from('mood_records')
  .update({ diary_content: string })
  .eq('id', recordId)
```

**媒体文件相关**

```typescript
// 上传文件
supabase.storage
  .from('mood-media')
  .upload(`${userId}/${fileName}`, file)

// 获取文件URL
supabase.storage
  .from('mood-media')
  .getPublicUrl(filePath)
```

## 5. Data model

### 5.1 Data model definition

```mermaid
erDiagram
  USERS ||--o{ MOOD_RECORDS : creates
  MOOD_RECORDS ||--o{ MEDIA_FILES : contains
  
  USERS {
    uuid id PK
    string email
    string nickname
    string avatar_url
    timestamp created_at
    timestamp updated_at
  }
  
  MOOD_RECORDS {
    uuid id PK
    uuid user_id FK
    string mood_type
    integer mood_intensity
    text diary_content
    timestamp created_at
    timestamp updated_at
  }
  
  MEDIA_FILES {
    uuid id PK
    uuid record_id FK
    string file_type
    string file_url
    string file_name
    integer file_size
    timestamp created_at
  }
```

### 5.2 Data Definition Language

**用户表 (users)**

```sql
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

-- 设置权限
GRANT SELECT ON users TO anon;
GRANT ALL PRIVILEGES ON users TO authenticated;
```

**情绪记录表 (mood\_records)**

```sql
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

-- 设置权限
GRANT SELECT ON mood_records TO anon;
GRANT ALL PRIVILEGES ON mood_records TO authenticated;

-- 初始化示例数据
INSERT INTO mood_records (user_id, mood_type, mood_intensity, diary_content, created_at) VALUES
('00000000-0000-0000-0000-000000000001', 'happy', 8, '今天天气很好，和朋友一起去公园散步，心情特别愉快。看到樱花盛开，感觉生活充满了美好。', NOW() - INTERVAL '1 day'),
('00000000-0000-0000-0000-000000000001', 'calm', 6, '晚上在家读书，泡了一壶茶，感觉内心很平静。这种简单的快乐让我觉得很满足。', NOW() - INTERVAL '2 days'),
('00000000-0000-0000-0000-000000000001', 'anxious', 4, '明天要面试，有点紧张。虽然准备得很充分，但还是忍不住担心。希望一切顺利。', NOW() - INTERVAL '3 days'),
('00000000-0000-0000-0000-000000000001', 'excited', 9, '收到了心仪公司的面试邀请！感觉所有的努力都有了回报，对未来充满期待。', NOW() - INTERVAL '4 days'),
('00000000-0000-0000-0000-000000000001', 'sad', 3, '今天下雨了，莫名感到有些忧伤。可能是天气的原因，也可能是想起了一些往事。', NOW() - INTERVAL '5 days');
```

**媒体文件表 (media\_files)**

```sql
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

-- 设置权限
GRANT SELECT ON media_files TO anon;
GRANT ALL PRIVILEGES ON media_files TO authenticated;
```

**创建更新时间触发器**

```sql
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
```

