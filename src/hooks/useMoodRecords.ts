import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { MoodRecord, MOOD_TYPES } from '../lib/supabase'
import { useAuth } from './useAuth.tsx'

export function useMoodRecords() {
  const [records, setRecords] = useState<MoodRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

  // 获取所有记录
  const fetchRecords = async () => {
    if (!user) return
    
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('mood_records')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setRecords(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取记录失败')
    } finally {
      setLoading(false)
    }
  }

  // 获取今日记录
  const getTodayRecords = () => {
    const today = new Date().toISOString().split('T')[0]
    return records.filter(record => 
      record.created_at.startsWith(today)
    )
  }

  // 获取指定日期的记录
  const getRecordsByDate = (date: string) => {
    return records.filter(record => 
      record.created_at.startsWith(date)
    )
  }

  // 创建新记录
  const createRecord = async (recordData: {
    mood_type: string
    mood_level: number
    content?: string
    tags?: string[]
    location?: string
  }) => {
    if (!user) throw new Error('用户未登录')
    
    try {
      const { data, error } = await supabase
        .from('mood_records')
        .insert({
          user_id: user.id,
          ...recordData,
        })
        .select()
        .single()
      
      if (error) throw error
      
      // 更新本地状态
      setRecords(prev => [data, ...prev])
      return data
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : '创建记录失败')
    }
  }

  // 更新记录
  const updateRecord = async (id: string, updates: Partial<MoodRecord>) => {
    try {
      const { data, error } = await supabase
        .from('mood_records')
        .update(updates)
        .eq('id', id)
        .eq('user_id', user?.id)
        .select()
        .single()
      
      if (error) throw error
      
      // 更新本地状态
      setRecords(prev => 
        prev.map(record => record.id === id ? data : record)
      )
      return data
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : '更新记录失败')
    }
  }

  // 删除记录
  const deleteRecord = async (id: string) => {
    try {
      const { error } = await supabase
        .from('mood_records')
        .delete()
        .eq('id', id)
        .eq('user_id', user?.id)
      
      if (error) throw error
      
      // 更新本地状态
      setRecords(prev => prev.filter(record => record.id !== id))
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : '删除记录失败')
    }
  }

  // 获取情绪统计
  const getMoodStats = () => {
    const stats = {
      total: records.length,
      thisWeek: 0,
      thisMonth: 0,
      averageMood: 0,
      moodDistribution: {} as Record<string, number>,
    }

    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    let totalMoodLevel = 0

    records.forEach(record => {
      const recordDate = new Date(record.created_at)
      
      if (recordDate >= weekAgo) stats.thisWeek++
      if (recordDate >= monthAgo) stats.thisMonth++
      
      totalMoodLevel += record.mood_level
      
      stats.moodDistribution[record.mood_type] = 
        (stats.moodDistribution[record.mood_type] || 0) + 1
    })

    stats.averageMood = records.length > 0 ? totalMoodLevel / records.length : 0

    return stats
  }

  // 获取情绪趋势数据
  const getMoodTrend = (days: number = 30) => {
    const trend: { date: string; mood: number; count: number }[] = []
    const now = new Date()
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
      const dateStr = date.toISOString().split('T')[0]
      
      const dayRecords = records.filter(record => 
        record.created_at.startsWith(dateStr)
      )
      
      const avgMood = dayRecords.length > 0 
        ? dayRecords.reduce((sum, record) => sum + record.mood_level, 0) / dayRecords.length
        : 0
      
      trend.push({
        date: dateStr,
        mood: avgMood,
        count: dayRecords.length
      })
    }
    
    return trend
  }

  useEffect(() => {
    fetchRecords()
  }, [user])

  return {
    records,
    loading,
    error,
    fetchRecords,
    getTodayRecords,
    getRecordsByDate,
    createRecord,
    updateRecord,
    deleteRecord,
    getMoodStats,
    getMoodTrend,
  }
}