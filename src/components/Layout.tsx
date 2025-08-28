import { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.tsx'
import { motion } from 'framer-motion'
import { Home, PlusCircle, Calendar, BarChart3, Settings, LogOut } from 'lucide-react'

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const { user, signOut } = useAuth()
  const location = useLocation()

  const navigation = [
    { name: '首页', href: '/', icon: Home },
    { name: '记录', href: '/record', icon: PlusCircle },
    { name: '历史', href: '/history', icon: Calendar },
    { name: '分析', href: '/analysis', icon: BarChart3 },
    { name: '设置', href: '/settings', icon: Settings },
  ]

  const handleSignOut = async () => {
    await signOut()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
      {/* 顶部导航栏 */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-8 h-8 bg-gradient-to-r from-purple-400 to-blue-400 rounded-lg flex items-center justify-center mr-3"
              >
                <span className="text-white text-sm font-bold">🌸</span>
              </motion.div>
              <h1 className="text-xl font-bold text-gray-800">情绪记录</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="hidden sm:block">
                <span className="text-sm text-gray-600">
                  欢迎，{user?.user_metadata?.nickname || user?.email}
                </span>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSignOut}
                className="p-2 text-gray-600 hover:text-gray-800 hover:bg-white/50 rounded-lg transition-all duration-200"
                title="退出登录"
              >
                <LogOut className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      {/* 主要内容区域 */}
      <main className="flex-1 pb-20 sm:pb-0">
        {children}
      </main>

      {/* 底部导航栏（移动端） */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm border-t border-white/20 sm:hidden">
        <div className="flex justify-around items-center py-2">
          {navigation.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.href
            
            return (
              <Link
                key={item.name}
                to={item.href}
                className="flex flex-col items-center py-2 px-3 min-w-0 flex-1"
              >
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className={`p-2 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-400 to-blue-400 text-white'
                      : 'text-gray-600 hover:bg-white/50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </motion.div>
                <span
                  className={`text-xs mt-1 transition-colors duration-200 ${
                    isActive ? 'text-purple-600 font-medium' : 'text-gray-600'
                  }`}
                >
                  {item.name}
                </span>
              </Link>
            )
          })}
        </div>
      </nav>

      {/* 侧边导航栏（桌面端） */}
      <nav className="hidden sm:block fixed left-0 top-16 bottom-0 w-64 bg-white/80 backdrop-blur-sm border-r border-white/20 overflow-y-auto">
        <div className="p-6">
          <div className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.href
              
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-400 to-blue-400 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-white/50 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  <span className="font-medium">{item.name}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </nav>

      {/* 桌面端主内容区域偏移 */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @media (min-width: 640px) {
            main {
              margin-left: 16rem;
            }
          }
        `
      }} />
    </div>
  )
}