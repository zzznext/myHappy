import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, Calendar, TrendingUp, Heart, Smile, Meh, Frown, Angry } from 'lucide-react'
import { useMoodRecords } from '../hooks/useMoodRecords'
import { useAuth } from '../hooks/useAuth.tsx'
import { MOOD_TYPES, MOOD_TYPES_ARRAY } from '../lib/supabase'

const moodIcons = {
  happy: { icon: Smile, color: 'text-green-500', bg: 'bg-green-100' },
  sad: { icon: Frown, color: 'text-blue-500', bg: 'bg-blue-100' },
  angry: { icon: Angry, color: 'text-red-500', bg: 'bg-red-100' },
  anxious: { icon: Heart, color: 'text-yellow-500', bg: 'bg-yellow-100' },
  calm: { icon: Meh, color: 'text-purple-500', bg: 'bg-purple-100' },
  excited: { icon: Smile, color: 'text-pink-500', bg: 'bg-pink-100' },
}

export default function Home() {
  const { user } = useAuth()
  const { records, loading, getTodayRecords, getMoodStats, createRecord } = useMoodRecords()
  const [selectedMood, setSelectedMood] = useState<string | null>(null)
  const [quickRecording, setQuickRecording] = useState(false)

  const todayRecords = getTodayRecords()
  const stats = getMoodStats()

  const handleQuickRecord = async (moodType: string, moodLevel: number) => {
    if (quickRecording) return
    
    try {
      setQuickRecording(true)
      await createRecord({
        mood_type: moodType,
        mood_level: moodLevel,
        content: `快速记录 - ${MOOD_TYPES[moodType]?.label}`,
      })
      setSelectedMood(null)
    } catch (error) {
      console.error('快速记录失败:', error)
    } finally {
      setQuickRecording(false)
    }
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 6) return '夜深了'
    if (hour < 12) return '早上好'
    if (hour < 18) return '下午好'
    return '晚上好'
  }

  const getLastMoodEmoji = () => {
    if (todayRecords.length === 0) return '😊'
    const lastRecord = todayRecords[0]
    const moodConfig = MOOD_TYPES[lastRecord.mood_type]
    return moodConfig?.emoji || '😊'
  }

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* 问候语 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-8"
        >
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {getGreeting()}，{user?.user_metadata?.nickname || '朋友'} {getLastMoodEmoji()}
          </h1>
          <p className="text-gray-600">
            今天是 {new Date().toLocaleDateString('zh-CN', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric',
              weekday: 'long'
            })}
          </p>
        </motion.div>

        {/* 今日总结卡片 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-purple-500" />
            今日概览
          </h2>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{todayRecords.length}</div>
              <div className="text-sm text-gray-600">今日记录</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.thisWeek}</div>
              <div className="text-sm text-gray-600">本周记录</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {stats.averageMood > 0 ? stats.averageMood.toFixed(1) : '--'}
              </div>
              <div className="text-sm text-gray-600">平均心情</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-pink-600">{stats.total}</div>
              <div className="text-sm text-gray-600">总记录数</div>
            </div>
          </div>
        </motion.div>

        {/* 快速情绪选择器 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <Heart className="w-5 h-5 mr-2 text-pink-500" />
            现在的心情如何？
          </h2>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {MOOD_TYPES_ARRAY.map((mood) => {
              const IconComponent = moodIcons[mood.key as keyof typeof moodIcons]?.icon || Smile
              const isSelected = selectedMood === mood.key
              
              return (
                <motion.button
                  key={mood.key}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setSelectedMood(mood.key)
                    // 自动选择中等强度进行快速记录
                    handleQuickRecord(mood.key, 3)
                  }}
                  disabled={quickRecording}
                  className={`p-4 rounded-2xl border-2 transition-all duration-200 ${
                    isSelected
                      ? 'border-purple-400 bg-purple-50'
                      : 'border-gray-200 bg-white/50 hover:border-purple-300 hover:bg-purple-50'
                  } ${quickRecording ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div className="text-center">
                    <div className="text-3xl mb-2">{mood.emoji}</div>
                    <div className="text-sm font-medium text-gray-700">{mood.label}</div>
                  </div>
                </motion.button>
              )
            })}
          </div>
          
          {quickRecording && (
            <div className="mt-4 text-center text-sm text-gray-600">
              正在记录中...
            </div>
          )}
        </motion.div>

        {/* 快速操作 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <Link to="/record">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="bg-gradient-to-r from-purple-400 to-blue-400 text-white p-6 rounded-2xl shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold mb-1">详细记录</h3>
                  <p className="text-sm opacity-90">记录心情和想法</p>
                </div>
                <Plus className="w-8 h-8" />
              </div>
            </motion.div>
          </Link>
          
          <Link to="/history">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="bg-gradient-to-r from-blue-400 to-indigo-400 text-white p-6 rounded-2xl shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold mb-1">历史记录</h3>
                  <p className="text-sm opacity-90">查看过往心情</p>
                </div>
                <Calendar className="w-8 h-8" />
              </div>
            </motion.div>
          </Link>
          
          <Link to="/analytics">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="bg-gradient-to-r from-indigo-400 to-purple-400 text-white p-6 rounded-2xl shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold mb-1">趋势分析</h3>
                  <p className="text-sm opacity-90">了解心情变化</p>
                </div>
                <TrendingUp className="w-8 h-8" />
              </div>
            </motion.div>
          </Link>
        </motion.div>

        {/* 最近记录 */}
        {todayRecords.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
          >
            <h2 className="text-xl font-semibold text-gray-800 mb-4">今日记录</h2>
            <div className="space-y-3">
              {todayRecords.slice(0, 3).map((record) => {
                const moodConfig = MOOD_TYPES[record.mood_type]
                return (
                  <div key={record.id} className="flex items-center p-3 bg-white/50 rounded-xl">
                    <div className="text-2xl mr-3">{moodConfig?.emoji}</div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-800">{moodConfig?.label}</div>
                      <div className="text-sm text-gray-600">
                        {new Date(record.created_at).toLocaleTimeString('zh-CN', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-500">强度</div>
                      <div className="font-medium text-purple-600">{record.mood_level}/5</div>
                    </div>
                  </div>
                )
              })}
            </div>
            {todayRecords.length > 3 && (
              <div className="mt-4 text-center">
                <Link 
                  to="/history" 
                  className="text-purple-600 hover:text-purple-700 text-sm font-medium"
                >
                  查看更多记录
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  )
}