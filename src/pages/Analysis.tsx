import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts'
import ReactWordcloud from 'react-wordcloud'
import { 
  TrendingUp, 
  Calendar, 
  BarChart3, 
  PieChart as PieChartIcon,
  Cloud,
  Filter,
  Download
} from 'lucide-react'
import { useMoodRecords } from '../hooks/useMoodRecords'
import { MOOD_TYPES, MOOD_TYPES_ARRAY } from '../lib/supabase'

type TimeRange = '7d' | '30d' | '90d' | '1y'

const COLORS = {
  happy: '#10B981',
  sad: '#3B82F6', 
  angry: '#EF4444',
  anxious: '#F59E0B',
  calm: '#8B5CF6',
  excited: '#EC4899'
}

export default function Analysis() {
  const { records, loading, getMoodTrend, getMoodStats } = useMoodRecords()
  const [timeRange, setTimeRange] = useState<TimeRange>('30d')
  const [selectedChart, setSelectedChart] = useState<'trend' | 'distribution' | 'wordcloud'>('trend')

  // 计算时间范围
  const getDateRange = (range: TimeRange) => {
    const end = new Date()
    const start = new Date()
    
    switch (range) {
      case '7d':
        start.setDate(start.getDate() - 7)
        break
      case '30d':
        start.setDate(start.getDate() - 30)
        break
      case '90d':
        start.setDate(start.getDate() - 90)
        break
      case '1y':
        start.setFullYear(start.getFullYear() - 1)
        break
    }
    
    return { start, end }
  }

  // 过滤指定时间范围的记录
  const filteredRecords = useMemo(() => {
    const { start } = getDateRange(timeRange)
    return records.filter(record => new Date(record.created_at) >= start)
  }, [records, timeRange])

  // 生成趋势数据
  const trendData = useMemo(() => {
    const { start, end } = getDateRange(timeRange)
    const days = []
    const current = new Date(start)
    
    while (current <= end) {
      const dayRecords = filteredRecords.filter(record => {
        const recordDate = new Date(record.created_at)
        return recordDate.toDateString() === current.toDateString()
      })
      
      const avgMood = dayRecords.length > 0 
        ? dayRecords.reduce((sum, record) => sum + record.mood_level, 0) / dayRecords.length
        : 0
      
      days.push({
        date: current.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }),
        mood: Number(avgMood.toFixed(1)),
        count: dayRecords.length
      })
      
      current.setDate(current.getDate() + 1)
    }
    
    return days
  }, [filteredRecords, timeRange])

  // 生成情绪分布数据
  const distributionData = useMemo(() => {
    const moodCounts = MOOD_TYPES_ARRAY.map(mood => {
      const count = filteredRecords.filter(record => record.mood_type === mood.key).length
      return {
        name: mood.label,
        value: count,
        color: COLORS[mood.key as keyof typeof COLORS],
        emoji: mood.emoji
      }
    }).filter(item => item.value > 0)
    
    return moodCounts
  }, [filteredRecords])

  // 生成词云数据
  const wordCloudData = useMemo(() => {
    const words: { [key: string]: number } = {}
    
    filteredRecords.forEach(record => {
      // 从内容中提取关键词（简单的中文分词）
      const content = record.content
      const commonWords = ['的', '了', '是', '在', '我', '有', '和', '就', '不', '人', '都', '一', '个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没', '看', '好', '自己', '时候', '过', '下', '来', '他', '比', '她']
      
      // 简单的词语提取（2-4个字符的词组）
      for (let i = 0; i < content.length - 1; i++) {
        for (let len = 2; len <= Math.min(4, content.length - i); len++) {
          const word = content.substr(i, len)
          if (!commonWords.includes(word) && /^[\u4e00-\u9fa5]+$/.test(word)) {
            words[word] = (words[word] || 0) + 1
          }
        }
      }
      
      // 添加标签
      if (record.tags) {
        record.tags.forEach(tag => {
          words[tag] = (words[tag] || 0) + 2 // 标签权重更高
        })
      }
    })
    
    return Object.entries(words)
      .filter(([_, count]) => count >= 2)
      .map(([text, value]) => ({ text, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 50)
  }, [filteredRecords])

  // 计算统计数据
  const stats = useMemo(() => {
    const totalRecords = filteredRecords.length
    const avgMood = totalRecords > 0 
      ? filteredRecords.reduce((sum, record) => sum + record.mood_level, 0) / totalRecords
      : 0
    
    const moodCounts = MOOD_TYPES_ARRAY.reduce((acc, mood) => {
      acc[mood.key] = filteredRecords.filter(record => record.mood_type === mood.key).length
      return acc
    }, {} as { [key: string]: number })
    
    const mostFrequentMood = Object.entries(moodCounts).reduce((a, b) => 
      moodCounts[a[0]] > moodCounts[b[0]] ? a : b
    )[0]
    
    return {
      totalRecords,
      avgMood: Number(avgMood.toFixed(1)),
      mostFrequentMood: MOOD_TYPES_ARRAY.find(m => m.key === mostFrequentMood)?.label || '无'
    }
  }, [filteredRecords])

  const timeRangeLabels = {
    '7d': '最近7天',
    '30d': '最近30天', 
    '90d': '最近90天',
    '1y': '最近1年'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* 头部 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-3xl font-bold text-gray-800 mb-4">趋势分析</h1>
          
          {/* 时间范围选择 */}
          <div className="flex flex-wrap gap-4 mb-6">
            <div className="flex bg-white/80 backdrop-blur-sm border border-gray-200 rounded-2xl p-1">
              {Object.entries(timeRangeLabels).map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setTimeRange(value as TimeRange)}
                  className={`px-4 py-2 rounded-xl transition-colors ${
                    timeRange === value
                      ? 'bg-purple-500 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            
            {/* 图表类型选择 */}
            <div className="flex bg-white/80 backdrop-blur-sm border border-gray-200 rounded-2xl p-1">
              <button
                onClick={() => setSelectedChart('trend')}
                className={`px-4 py-2 rounded-xl transition-colors flex items-center ${
                  selectedChart === 'trend'
                    ? 'bg-purple-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <TrendingUp className="w-4 h-4 mr-2" />
                趋势
              </button>
              <button
                onClick={() => setSelectedChart('distribution')}
                className={`px-4 py-2 rounded-xl transition-colors flex items-center ${
                  selectedChart === 'distribution'
                    ? 'bg-purple-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <PieChartIcon className="w-4 h-4 mr-2" />
                分布
              </button>
              <button
                onClick={() => setSelectedChart('wordcloud')}
                className={`px-4 py-2 rounded-xl transition-colors flex items-center ${
                  selectedChart === 'wordcloud'
                    ? 'bg-purple-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Cloud className="w-4 h-4 mr-2" />
                词云
              </button>
            </div>
          </div>
        </motion.div>

        {/* 统计卡片 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">记录总数</p>
                <p className="text-2xl font-bold text-gray-800">{stats.totalRecords}</p>
              </div>
              <BarChart3 className="w-8 h-8 text-purple-500" />
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">平均情绪</p>
                <p className="text-2xl font-bold text-gray-800">{stats.avgMood}/5</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-500" />
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">主要情绪</p>
                <p className="text-2xl font-bold text-gray-800">{stats.mostFrequentMood}</p>
              </div>
              <PieChartIcon className="w-8 h-8 text-blue-500" />
            </div>
          </div>
        </motion.div>

        {/* 图表区域 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
        >
          {loading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-600">加载中...</p>
            </div>
          ) : (
            <>
              {/* 情绪趋势图 */}
              {selectedChart === 'trend' && (
                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-6">情绪趋势</h2>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis 
                          dataKey="date" 
                          stroke="#6b7280"
                          fontSize={12}
                        />
                        <YAxis 
                          domain={[0, 5]}
                          stroke="#6b7280"
                          fontSize={12}
                        />
                        <Tooltip 
                          contentStyle={{
                            backgroundColor: 'rgba(255, 255, 255, 0.95)',
                            border: 'none',
                            borderRadius: '12px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                          }}
                          formatter={(value: any, name: string) => [
                            `${value}分`,
                            name === 'mood' ? '平均情绪' : name
                          ]}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="mood" 
                          stroke="#8b5cf6" 
                          strokeWidth={3}
                          dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
                          activeDot={{ r: 6, stroke: '#8b5cf6', strokeWidth: 2 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* 情绪分布图 */}
              {selectedChart === 'distribution' && (
                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-6">情绪分布</h2>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* 饼图 */}
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={distributionData}
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          >
                            {distributionData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{
                              backgroundColor: 'rgba(255, 255, 255, 0.95)',
                              border: 'none',
                              borderRadius: '12px',
                              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    
                    {/* 柱状图 */}
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={distributionData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis 
                            dataKey="name" 
                            stroke="#6b7280"
                            fontSize={12}
                          />
                          <YAxis 
                            stroke="#6b7280"
                            fontSize={12}
                          />
                          <Tooltip 
                            contentStyle={{
                              backgroundColor: 'rgba(255, 255, 255, 0.95)',
                              border: 'none',
                              borderRadius: '12px',
                              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                            }}
                          />
                          <Bar 
                            dataKey="value" 
                            fill="#8b5cf6"
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}

              {/* 词云图 */}
              {selectedChart === 'wordcloud' && (
                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-6">情绪词云</h2>
                  <div className="h-96 flex items-center justify-center">
                    {wordCloudData.length > 0 ? (
                      <ReactWordcloud
                        words={wordCloudData}
                        options={{
                          colors: ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'],
                          enableTooltip: true,
                          deterministic: false,
                          fontFamily: 'system-ui, -apple-system, sans-serif',
                          fontSizes: [16, 60],
                          fontStyle: 'normal',
                          fontWeight: 'normal',
                          padding: 4,
                          rotations: 3,
                          rotationAngles: [0, 90],
                          scale: 'sqrt',
                          spiral: 'archimedean',
                          transitionDuration: 1000
                        }}
                      />
                    ) : (
                      <div className="text-center text-gray-500">
                        <Cloud className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                        <p>暂无足够数据生成词云</p>
                        <p className="text-sm">多记录一些心情日记吧</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>
      </div>
    </div>
  )
}