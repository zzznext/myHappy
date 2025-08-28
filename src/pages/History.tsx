import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Calendar as CalendarIcon, 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  Grid,
  List,
  X
} from 'lucide-react'
import { useMoodRecords } from '../hooks/useMoodRecords'
import { MOOD_TYPES, MOOD_TYPES_ARRAY } from '../lib/supabase'
import type { MoodRecord } from '../lib/supabase'

type ViewMode = 'calendar' | 'list'
type FilterType = 'all' | 'happy' | 'sad' | 'angry' | 'anxious' | 'calm' | 'excited'

export default function History() {
  const { records, loading, getRecordsByDate } = useMoodRecords()
  const [viewMode, setViewMode] = useState<ViewMode>('calendar')
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<FilterType>('all')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState<MoodRecord | null>(null)

  // 获取当前月份的记录
  const currentMonth = selectedDate.getMonth()
  const currentYear = selectedDate.getFullYear()
  
  // 过滤记录
  const filteredRecords = records.filter(record => {
    const matchesSearch = record.content.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterType === 'all' || record.mood_type === filterType
    return matchesSearch && matchesFilter
  })

  // 获取日历数据
  const getCalendarDays = () => {
    const firstDay = new Date(currentYear, currentMonth, 1)
    const lastDay = new Date(currentYear, currentMonth + 1, 0)
    const startDate = new Date(firstDay)
    startDate.setDate(startDate.getDate() - firstDay.getDay())
    
    const days = []
    const current = new Date(startDate)
    
    for (let i = 0; i < 42; i++) {
      const dayRecords = records.filter(record => {
        const recordDate = new Date(record.created_at)
        return recordDate.toDateString() === current.toDateString()
      })
      
      days.push({
        date: new Date(current),
        isCurrentMonth: current.getMonth() === currentMonth,
        records: dayRecords,
        isToday: current.toDateString() === new Date().toDateString()
      })
      
      current.setDate(current.getDate() + 1)
    }
    
    return days
  }

  const calendarDays = getCalendarDays()

  const navigateMonth = (direction: 'prev' | 'next') => {
    setSelectedDate(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1)
      } else {
        newDate.setMonth(newDate.getMonth() + 1)
      }
      return newDate
    })
  }

  const getMoodEmoji = (moodType: string) => {
    const mood = MOOD_TYPES[moodType]
    return mood?.emoji || '😊'
  }

  const getMoodColor = (moodType: string) => {
    const colors = {
      happy: 'bg-green-100 border-green-300',
      sad: 'bg-blue-100 border-blue-300',
      angry: 'bg-red-100 border-red-300',
      anxious: 'bg-yellow-100 border-yellow-300',
      calm: 'bg-purple-100 border-purple-300',
      excited: 'bg-pink-100 border-pink-300'
    }
    return colors[moodType as keyof typeof colors] || 'bg-gray-100 border-gray-300'
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* 头部 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-3xl font-bold text-gray-800 mb-4">历史记录</h1>
          
          {/* 搜索和筛选 */}
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            {/* 搜索框 */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索记录内容..."
                className="w-full pl-10 pr-4 py-3 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
              />
            </div>
            
            {/* 筛选按钮 */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-6 py-3 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-2xl hover:bg-white transition-colors flex items-center"
            >
              <Filter className="w-5 h-5 mr-2" />
              筛选
            </button>
            
            {/* 视图切换 */}
            <div className="flex bg-white/80 backdrop-blur-sm border border-gray-200 rounded-2xl p-1">
              <button
                onClick={() => setViewMode('calendar')}
                className={`px-4 py-2 rounded-xl transition-colors flex items-center ${
                  viewMode === 'calendar'
                    ? 'bg-purple-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Grid className="w-4 h-4 mr-2" />
                日历
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 rounded-xl transition-colors flex items-center ${
                  viewMode === 'list'
                    ? 'bg-purple-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <List className="w-4 h-4 mr-2" />
                列表
              </button>
            </div>
          </div>
          
          {/* 筛选选项 */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-gray-200"
            >
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilterType('all')}
                  className={`px-4 py-2 rounded-xl transition-colors ${
                    filterType === 'all'
                      ? 'bg-purple-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  全部
                </button>
                {MOOD_TYPES_ARRAY.map((mood) => (
                  <button
                    key={mood.key}
                    onClick={() => setFilterType(mood.key as FilterType)}
                    className={`px-4 py-2 rounded-xl transition-colors flex items-center ${
                      filterType === mood.key
                        ? 'bg-purple-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <span className="mr-2">{mood.emoji}</span>
                    {mood.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* 日历视图 */}
        {viewMode === 'calendar' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
          >
            {/* 月份导航 */}
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={() => navigateMonth('prev')}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <ChevronLeft className="w-6 h-6 text-gray-600" />
              </button>
              
              <h2 className="text-2xl font-bold text-gray-800">
                {selectedDate.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' })}
              </h2>
              
              <button
                onClick={() => navigateMonth('next')}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <ChevronRight className="w-6 h-6 text-gray-600" />
              </button>
            </div>
            
            {/* 星期标题 */}
            <div className="grid grid-cols-7 gap-2 mb-4">
              {['日', '一', '二', '三', '四', '五', '六'].map((day) => (
                <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                  {day}
                </div>
              ))}
            </div>
            
            {/* 日历格子 */}
            <div className="grid grid-cols-7 gap-2">
              {calendarDays.map((day, index) => (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.05 }}
                  className={`aspect-square p-2 rounded-xl border-2 transition-all cursor-pointer ${
                    day.isCurrentMonth
                      ? 'border-gray-200 bg-white/50'
                      : 'border-gray-100 bg-gray-50/50'
                  } ${
                    day.isToday ? 'ring-2 ring-purple-400' : ''
                  }`}
                  onClick={() => {
                    if (day.records.length > 0) {
                      setSelectedRecord(day.records[0])
                    }
                  }}
                >
                  <div className={`text-sm font-medium mb-1 ${
                    day.isCurrentMonth ? 'text-gray-800' : 'text-gray-400'
                  }`}>
                    {day.date.getDate()}
                  </div>
                  
                  {/* 情绪指示器 */}
                  <div className="flex flex-wrap gap-1">
                    {day.records.slice(0, 3).map((record, recordIndex) => (
                      <div
                        key={recordIndex}
                        className="text-xs"
                        title={`${MOOD_TYPES[record.mood_type]?.label} - ${record.mood_level}/5`}
                      >
                        {getMoodEmoji(record.mood_type)}
                      </div>
                    ))}
                    {day.records.length > 3 && (
                      <div className="text-xs text-gray-500">+{day.records.length - 3}</div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* 列表视图 */}
        {viewMode === 'list' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {loading ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-gray-600">加载中...</p>
              </div>
            ) : filteredRecords.length === 0 ? (
              <div className="text-center py-12 bg-white/80 backdrop-blur-sm rounded-3xl">
                <CalendarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">暂无记录</p>
                <p className="text-gray-400">开始记录你的心情吧</p>
              </div>
            ) : (
              filteredRecords.map((record) => (
                <motion.div
                  key={record.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setSelectedRecord(record)}
                  className={`bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg cursor-pointer border-l-4 ${
                    getMoodColor(record.mood_type)
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center">
                      <span className="text-2xl mr-3">{getMoodEmoji(record.mood_type)}</span>
                      <div>
                        <h3 className="font-semibold text-gray-800">
                          {MOOD_TYPES[record.mood_type]?.label}
                        </h3>
                        <p className="text-sm text-gray-500">{formatDate(record.created_at)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-500">强度</div>
                      <div className="font-bold text-purple-600">{record.mood_level}/5</div>
                    </div>
                  </div>
                  
                  <p className="text-gray-700 line-clamp-3">{record.content}</p>
                  
                  {record.location && (
                    <p className="text-sm text-gray-500 mt-2">📍 {record.location}</p>
                  )}
                  
                  {record.tags && record.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {record.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))
            )}
          </motion.div>
        )}

        {/* 记录详情弹窗 */}
        {selectedRecord && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedRecord(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <span className="text-3xl mr-3">{getMoodEmoji(selectedRecord.mood_type)}</span>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      {MOOD_TYPES[selectedRecord.mood_type]?.label}
                    </h2>
                    <p className="text-gray-500">{formatDate(selectedRecord.created_at)}</p>
                  </div>
                </div>
                
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>
              
              <div className="mb-4">
                <div className="text-sm text-gray-500 mb-1">情绪强度</div>
                <div className="flex items-center">
                  <div className="flex-1 bg-gray-200 rounded-full h-2 mr-3">
                    <div 
                      className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(selectedRecord.mood_level / 5) * 100}%` }}
                    />
                  </div>
                  <span className="font-bold text-purple-600">{selectedRecord.mood_level}/5</span>
                </div>
              </div>
              
              <div className="mb-4">
                <h3 className="font-semibold text-gray-800 mb-2">记录内容</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{selectedRecord.content}</p>
              </div>
              
              {selectedRecord.location && (
                <div className="mb-4">
                  <h3 className="font-semibold text-gray-800 mb-2">位置</h3>
                  <p className="text-gray-600">📍 {selectedRecord.location}</p>
                </div>
              )}
              
              {selectedRecord.tags && selectedRecord.tags.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">标签</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedRecord.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  )
}