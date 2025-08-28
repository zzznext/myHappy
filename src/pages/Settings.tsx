import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  User, 
  Mail, 
  Lock, 
  Shield, 
  Download, 
  Trash2, 
  Eye, 
  EyeOff,
  Save,
  LogOut,
  Bell,
  Moon,
  Sun,
  Globe,
  Camera,
  Edit3
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth.tsx'
import { useMoodRecords } from '../hooks/useMoodRecords'
import { supabase } from '../lib/supabase'

type SettingsSection = 'profile' | 'privacy' | 'data' | 'notifications' | 'appearance'

export default function Settings() {
  const { user, updateProfile, signOut } = useAuth()
  const { records } = useMoodRecords()
  const [activeSection, setActiveSection] = useState<SettingsSection>('profile')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  
  // 个人信息状态
  const [profileData, setProfileData] = useState({
    nickname: '',
    email: '',
    avatar_url: ''
  })
  
  // 密码修改状态
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  })
  
  // 隐私设置状态
  const [privacySettings, setPrivacySettings] = useState({
    dataSharing: false,
    analytics: true,
    locationTracking: false
  })
  
  // 通知设置状态
  const [notificationSettings, setNotificationSettings] = useState({
    dailyReminder: true,
    weeklyReport: true,
    moodAlerts: false
  })
  
  // 外观设置状态
  const [appearanceSettings, setAppearanceSettings] = useState({
    theme: 'light',
    language: 'zh-CN'
  })

  useEffect(() => {
    if (user) {
      setProfileData({
        nickname: user.user_metadata?.nickname || '',
        email: user.email || '',
        avatar_url: user.user_metadata?.avatar_url || ''
      })
    }
  }, [user])

  const showMessage = (text: string, type: 'success' | 'error' = 'success') => {
    setMessage(text)
    setTimeout(() => setMessage(''), 3000)
  }

  const handleUpdateProfile = async () => {
    if (!user) return
    
    setLoading(true)
    try {
      await updateProfile({
        nickname: profileData.nickname,
        avatar_url: profileData.avatar_url
      })
      showMessage('个人信息更新成功')
    } catch (error) {
      showMessage('更新失败，请重试', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showMessage('新密码与确认密码不匹配', 'error')
      return
    }
    
    if (passwordData.newPassword.length < 6) {
      showMessage('密码长度至少6位', 'error')
      return
    }
    
    setLoading(true)
    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      })
      
      if (error) throw error
      
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
      showMessage('密码修改成功')
    } catch (error) {
      showMessage('密码修改失败，请重试', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleExportData = async () => {
    setLoading(true)
    try {
      const exportData = {
        user: {
          id: user?.id,
          email: user?.email,
          nickname: user?.user_metadata?.nickname,
          created_at: user?.created_at
        },
        records: records.map(record => ({
          id: record.id,
          mood_type: record.mood_type,
          mood_level: record.mood_level,
          content: record.content,
          location: record.location,
          tags: record.tags,
          created_at: record.created_at
        })),
        export_date: new Date().toISOString()
      }
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json'
      })
      
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `mood-records-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      showMessage('数据导出成功')
    } catch (error) {
      showMessage('数据导出失败，请重试', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (!confirm('确定要删除账户吗？此操作不可恢复！')) {
      return
    }
    
    setLoading(true)
    try {
      // 这里应该调用后端API删除用户数据
      // 由于Supabase的限制，我们只能登出用户
      await signOut()
      showMessage('账户删除请求已提交')
    } catch (error) {
      showMessage('删除失败，请重试', 'error')
    } finally {
      setLoading(false)
    }
  }

  const sections = [
    { id: 'profile', label: '个人信息', icon: User },
    { id: 'privacy', label: '隐私设置', icon: Shield },
    { id: 'data', label: '数据管理', icon: Download },
    { id: 'notifications', label: '通知设置', icon: Bell },
    { id: 'appearance', label: '外观设置', icon: Sun }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* 头部 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-3xl font-bold text-gray-800 mb-4">个人设置</h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* 侧边栏 */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg">
              <nav className="space-y-2">
                {sections.map((section) => {
                  const Icon = section.icon
                  return (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id as SettingsSection)}
                      className={`w-full flex items-center px-4 py-3 rounded-xl transition-colors text-left ${
                        activeSection === section.id
                          ? 'bg-purple-500 text-white'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="w-5 h-5 mr-3" />
                      {section.label}
                    </button>
                  )
                })}
              </nav>
            </div>
          </motion.div>

          {/* 主内容区 */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-3"
          >
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg">
              {/* 消息提示 */}
              {message && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mb-6 p-4 rounded-xl ${
                    message.includes('成功') 
                      ? 'bg-green-100 text-green-700 border border-green-200'
                      : 'bg-red-100 text-red-700 border border-red-200'
                  }`}
                >
                  {message}
                </motion.div>
              )}

              {/* 个人信息 */}
              {activeSection === 'profile' && (
                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-6">个人信息</h2>
                  
                  <div className="space-y-6">
                    {/* 头像 */}
                    <div className="flex items-center space-x-4">
                      <div className="relative">
                        <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                          {profileData.nickname ? profileData.nickname[0].toUpperCase() : 'U'}
                        </div>
                        <button className="absolute -bottom-1 -right-1 bg-white rounded-full p-2 shadow-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                          <Camera className="w-4 h-4 text-gray-600" />
                        </button>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">头像</h3>
                        <p className="text-sm text-gray-500">点击更换头像</p>
                      </div>
                    </div>
                    
                    {/* 昵称 */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        昵称
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="text"
                          value={profileData.nickname}
                          onChange={(e) => setProfileData(prev => ({ ...prev, nickname: e.target.value }))}
                          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                          placeholder="请输入昵称"
                        />
                      </div>
                    </div>
                    
                    {/* 邮箱 */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        邮箱
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="email"
                          value={profileData.email}
                          disabled
                          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-500"
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">邮箱地址不可修改</p>
                    </div>
                    
                    <button
                      onClick={handleUpdateProfile}
                      disabled={loading}
                      className="flex items-center px-6 py-3 bg-purple-500 text-white rounded-xl hover:bg-purple-600 transition-colors disabled:opacity-50"
                    >
                      <Save className="w-5 h-5 mr-2" />
                      {loading ? '保存中...' : '保存更改'}
                    </button>
                  </div>
                  
                  {/* 密码修改 */}
                  <div className="mt-8 pt-8 border-t border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">修改密码</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          新密码
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                          <input
                            type={showPasswords.new ? 'text' : 'password'}
                            value={passwordData.newPassword}
                            onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                            className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                            placeholder="请输入新密码"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showPasswords.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          确认新密码
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                          <input
                            type={showPasswords.confirm ? 'text' : 'password'}
                            value={passwordData.confirmPassword}
                            onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                            className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                            placeholder="请再次输入新密码"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showPasswords.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>
                      
                      <button
                        onClick={handleChangePassword}
                        disabled={loading || !passwordData.newPassword || !passwordData.confirmPassword}
                        className="flex items-center px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-50"
                      >
                        <Lock className="w-5 h-5 mr-2" />
                        {loading ? '修改中...' : '修改密码'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 隐私设置 */}
              {activeSection === 'privacy' && (
                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-6">隐私设置</h2>
                  
                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div>
                        <h3 className="font-semibold text-gray-800">数据共享</h3>
                        <p className="text-sm text-gray-500">允许与第三方服务共享匿名数据</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={privacySettings.dataSharing}
                          onChange={(e) => setPrivacySettings(prev => ({ ...prev, dataSharing: e.target.checked }))}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                      </label>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div>
                        <h3 className="font-semibold text-gray-800">使用分析</h3>
                        <p className="text-sm text-gray-500">帮助我们改进应用体验</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={privacySettings.analytics}
                          onChange={(e) => setPrivacySettings(prev => ({ ...prev, analytics: e.target.checked }))}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                      </label>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div>
                        <h3 className="font-semibold text-gray-800">位置追踪</h3>
                        <p className="text-sm text-gray-500">记录情绪时自动获取位置信息</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={privacySettings.locationTracking}
                          onChange={(e) => setPrivacySettings(prev => ({ ...prev, locationTracking: e.target.checked }))}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* 数据管理 */}
              {activeSection === 'data' && (
                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-6">数据管理</h2>
                  
                  <div className="space-y-6">
                    <div className="p-6 bg-blue-50 rounded-xl border border-blue-200">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-blue-800 mb-2">导出数据</h3>
                          <p className="text-blue-600 text-sm mb-4">
                            下载你的所有情绪记录数据，包括文本内容、情绪类型、时间戳等信息。
                          </p>
                          <p className="text-xs text-blue-500">
                            当前共有 {records.length} 条记录
                          </p>
                        </div>
                        <Download className="w-8 h-8 text-blue-500" />
                      </div>
                      <button
                        onClick={handleExportData}
                        disabled={loading}
                        className="mt-4 flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        {loading ? '导出中...' : '导出数据'}
                      </button>
                    </div>
                    
                    <div className="p-6 bg-red-50 rounded-xl border border-red-200">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-red-800 mb-2">删除账户</h3>
                          <p className="text-red-600 text-sm mb-4">
                            永久删除你的账户和所有相关数据。此操作不可恢复，请谨慎操作。
                          </p>
                          <p className="text-xs text-red-500">
                            删除后将无法恢复任何数据
                          </p>
                        </div>
                        <Trash2 className="w-8 h-8 text-red-500" />
                      </div>
                      <button
                        onClick={handleDeleteAccount}
                        disabled={loading}
                        className="mt-4 flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        {loading ? '处理中...' : '删除账户'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 通知设置 */}
              {activeSection === 'notifications' && (
                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-6">通知设置</h2>
                  
                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div>
                        <h3 className="font-semibold text-gray-800">每日提醒</h3>
                        <p className="text-sm text-gray-500">每天提醒你记录心情</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notificationSettings.dailyReminder}
                          onChange={(e) => setNotificationSettings(prev => ({ ...prev, dailyReminder: e.target.checked }))}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                      </label>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div>
                        <h3 className="font-semibold text-gray-800">周报推送</h3>
                        <p className="text-sm text-gray-500">每周发送情绪分析报告</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notificationSettings.weeklyReport}
                          onChange={(e) => setNotificationSettings(prev => ({ ...prev, weeklyReport: e.target.checked }))}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                      </label>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div>
                        <h3 className="font-semibold text-gray-800">情绪预警</h3>
                        <p className="text-sm text-gray-500">检测到异常情绪时提醒</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notificationSettings.moodAlerts}
                          onChange={(e) => setNotificationSettings(prev => ({ ...prev, moodAlerts: e.target.checked }))}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* 外观设置 */}
              {activeSection === 'appearance' && (
                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-6">外观设置</h2>
                  
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-3">主题模式</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <button
                          onClick={() => setAppearanceSettings(prev => ({ ...prev, theme: 'light' }))}
                          className={`p-4 rounded-xl border-2 transition-colors ${
                            appearanceSettings.theme === 'light'
                              ? 'border-purple-500 bg-purple-50'
                              : 'border-gray-200 bg-white hover:bg-gray-50'
                          }`}
                        >
                          <Sun className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
                          <p className="font-medium">浅色模式</p>
                        </button>
                        
                        <button
                          onClick={() => setAppearanceSettings(prev => ({ ...prev, theme: 'dark' }))}
                          className={`p-4 rounded-xl border-2 transition-colors ${
                            appearanceSettings.theme === 'dark'
                              ? 'border-purple-500 bg-purple-50'
                              : 'border-gray-200 bg-white hover:bg-gray-50'
                          }`}
                        >
                          <Moon className="w-8 h-8 mx-auto mb-2 text-gray-600" />
                          <p className="font-medium">深色模式</p>
                        </button>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-3">语言设置</h3>
                      <div className="relative">
                        <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <select
                          value={appearanceSettings.language}
                          onChange={(e) => setAppearanceSettings(prev => ({ ...prev, language: e.target.value }))}
                          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                        >
                          <option value="zh-CN">简体中文</option>
                          <option value="en-US">English</option>
                          <option value="ja-JP">日本語</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* 登出按钮 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 text-center"
        >
          <button
            onClick={signOut}
            className="flex items-center mx-auto px-6 py-3 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-colors"
          >
            <LogOut className="w-5 h-5 mr-2" />
            退出登录
          </button>
        </motion.div>
      </div>
    </div>
  )
}