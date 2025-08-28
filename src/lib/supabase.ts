import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://oparrpcarfectqtyolkq.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9wYXJycGNhcmZlY3RxdHlvbGtxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzODUwNzgsImV4cCI6MjA3MTk2MTA3OH0.wCQqYxdXOiVUQcK5u1Vd2rbIZYWZ2h3q2SWfTaIzxBs'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// 数据库类型定义
export interface User {
  id: string
  email: string
  nickname?: string
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface MoodRecord {
  id: string
  user_id: string
  mood_type: 'happy' | 'sad' | 'anxious' | 'calm' | 'angry' | 'excited' | 'neutral'
  mood_intensity: number
  mood_level: number
  diary_content?: string
  content?: string
  location?: string
  tags?: string[]
  created_at: string
  updated_at: string
}

export interface MediaFile {
  id: string
  record_id: string
  file_type: 'image' | 'audio'
  file_url: string
  file_name: string
  file_size?: number
  created_at: string
}

// 情绪类型配置
export const MOOD_TYPES = {
  happy: { label: '开心', color: '#FFE4E1', emoji: '😊' },
  sad: { label: '难过', color: '#E6E6FA', emoji: '😢' },
  anxious: { label: '焦虑', color: '#F0E68C', emoji: '😰' },
  calm: { label: '平静', color: '#E0F6FF', emoji: '😌' },
  angry: { label: '愤怒', color: '#FFB6C1', emoji: '😠' },
  excited: { label: '兴奋', color: '#FFE4B5', emoji: '🤩' },
  neutral: { label: '平常', color: '#F5F5F5', emoji: '😐' }
} as const

// 情绪类型数组（用于遍历）
export const MOOD_TYPES_ARRAY = Object.entries(MOOD_TYPES).map(([key, value]) => ({
  key: key as keyof typeof MOOD_TYPES,
  ...value
}))