import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  Save, 
  Camera, 
  Image as ImageIcon, 
  Mic, 
  MapPin, 
  Calendar,
  ArrowLeft,
  X,
  Upload
} from 'lucide-react'
import { useMoodRecords } from '../hooks/useMoodRecords'
import { MOOD_TYPES, MOOD_TYPES_ARRAY } from '../lib/supabase'

interface RecordForm {
  mood_type: string
  mood_level: number
  content: string
  location?: string
  tags?: string[]
}

export default function Record() {
  const navigate = useNavigate()
  const { createRecord } = useMoodRecords()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [form, setForm] = useState<RecordForm>({
    mood_type: '',
    mood_level: 3,
    content: '',
    location: '',
    tags: []
  })
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedImages, setSelectedImages] = useState<File[]>([])
  const [newTag, setNewTag] = useState('')
  const [showTagInput, setShowTagInput] = useState(false)

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    const imageFiles = files.filter(file => file.type.startsWith('image/'))
    setSelectedImages(prev => [...prev, ...imageFiles].slice(0, 5)) // 最多5张图片
  }

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index))
  }

  const addTag = () => {
    if (newTag.trim() && !form.tags?.includes(newTag.trim())) {
      setForm(prev => ({
        ...prev,
        tags: [...(prev.tags || []), newTag.trim()]
      }))
      setNewTag('')
      setShowTagInput(false)
    }
  }

  const removeTag = (tagToRemove: string) => {
    setForm(prev => ({
      ...prev,
      tags: prev.tags?.filter(tag => tag !== tagToRemove) || []
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!form.mood_type || !form.content.trim()) {
      alert('请选择心情并填写内容')
      return
    }

    try {
      setIsSubmitting(true)
      
      // 创建记录
      await createRecord({
        mood_type: form.mood_type,
        mood_level: form.mood_level,
        content: form.content,
        location: form.location || undefined,
        tags: form.tags?.length ? form.tags : undefined
      })

      // 成功后跳转到首页
      navigate('/', { replace: true })
    } catch (error) {
      console.error('保存记录失败:', error)
      alert('保存失败，请重试')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getMoodLevelText = (level: number) => {
    const texts = ['很轻微', '轻微', '一般', '强烈', '非常强烈']
    return texts[level - 1] || '一般'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* 头部 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6"
        >
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full bg-white/80 backdrop-blur-sm shadow-lg hover:bg-white transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          
          <h1 className="text-2xl font-bold text-gray-800">记录心情</h1>
          
          <div className="w-10" /> {/* 占位符保持居中 */}
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 情绪选择 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-purple-500" />
              现在的心情
            </h2>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
              {MOOD_TYPES_ARRAY.map((mood) => (
                <motion.button
                  key={mood.key}
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setForm(prev => ({ ...prev, mood_type: mood.key }))}
                  className={`p-4 rounded-2xl border-2 transition-all duration-200 ${
                    form.mood_type === mood.key
                      ? 'border-purple-400 bg-purple-50'
                      : 'border-gray-200 bg-white/50 hover:border-purple-300 hover:bg-purple-50'
                  }`}
                >
                  <div className="text-center">
                    <div className="text-3xl mb-2">{mood.emoji}</div>
                    <div className="text-sm font-medium text-gray-700">{mood.label}</div>
                  </div>
                </motion.button>
              ))}
            </div>

            {/* 情绪强度 */}
            {form.mood_type && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  情绪强度: {getMoodLevelText(form.mood_level)}
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={form.mood_level}
                  onChange={(e) => setForm(prev => ({ ...prev, mood_level: parseInt(e.target.value) }))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>很轻微</span>
                  <span>轻微</span>
                  <span>一般</span>
                  <span>强烈</span>
                  <span>非常强烈</span>
                </div>
              </div>
            )}
          </motion.div>

          {/* 内容编辑 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-4">记录想法</h2>
            
            <textarea
              value={form.content}
              onChange={(e) => setForm(prev => ({ ...prev, content: e.target.value }))}
              placeholder="今天发生了什么？你的感受如何？\n\n可以记录：\n• 具体的事件或情况\n• 你的感受和想法\n• 对未来的期望\n• 感恩的事情"
              className="w-full h-40 p-4 border border-gray-200 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent bg-white/50 placeholder-gray-500"
              required
            />
          </motion.div>

          {/* 媒体上传 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-4">添加图片</h2>
            
            {/* 图片预览 */}
            {selectedImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                {selectedImages.map((file, index) => (
                  <div key={index} className="relative">
                    <img
                      src={URL.createObjectURL(file)}
                      alt={`预览 ${index + 1}`}
                      className="w-full h-24 object-cover rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            {/* 上传按钮 */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-2xl hover:border-purple-400 hover:bg-purple-50 transition-colors"
              >
                <ImageIcon className="w-6 h-6 mr-2 text-gray-500" />
                <span className="text-gray-600">选择图片</span>
              </button>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageSelect}
                className="hidden"
              />
            </div>
            
            <p className="text-xs text-gray-500 mt-2">最多可上传5张图片</p>
          </motion.div>

          {/* 位置和标签 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-4">其他信息</h2>
            
            {/* 位置 */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                位置（可选）
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm(prev => ({ ...prev, location: e.target.value }))}
                placeholder="在哪里发生的？"
                className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent bg-white/50"
              />
            </div>

            {/* 标签 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                标签
              </label>
              
              {/* 已添加的标签 */}
              {form.tags && form.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {form.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-purple-100 text-purple-700"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="ml-2 text-purple-500 hover:text-purple-700"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              
              {/* 添加标签 */}
              {showTagInput ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                    placeholder="输入标签"
                    className="flex-1 p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent bg-white/50"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
                  >
                    添加
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowTagInput(false)
                      setNewTag('')
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                  >
                    取消
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowTagInput(true)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-600"
                >
                  + 添加标签
                </button>
              )}
            </div>
          </motion.div>

          {/* 提交按钮 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="sticky bottom-4"
          >
            <button
              type="submit"
              disabled={isSubmitting || !form.mood_type || !form.content.trim()}
              className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white py-4 rounded-2xl font-semibold text-lg shadow-lg hover:from-purple-600 hover:to-blue-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isSubmitting ? (
                <div className="flex items-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  保存中...
                </div>
              ) : (
                <>
                  <Save className="w-5 h-5 mr-2" />
                  保存记录
                </>
              )}
            </button>
          </motion.div>
        </form>
      </div>
    </div>
  )
}

// 自定义样式
const styles = `
.slider::-webkit-slider-thumb {
  appearance: none;
  height: 20px;
  width: 20px;
  border-radius: 50%;
  background: #8b5cf6;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);
}

.slider::-moz-range-thumb {
  height: 20px;
  width: 20px;
  border-radius: 50%;
  background: #8b5cf6;
  cursor: pointer;
  border: none;
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);
}
`

// 注入样式
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style')
  styleSheet.textContent = styles
  document.head.appendChild(styleSheet)
}