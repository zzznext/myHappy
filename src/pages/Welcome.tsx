import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function Welcome() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-8 w-full max-w-2xl text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
          className="w-24 h-24 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full mx-auto mb-6 flex items-center justify-center"
        >
          <span className="text-4xl text-white">🌸</span>
        </motion.div>
        
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-4xl font-bold text-gray-800 mb-4"
        >
          欢迎来到情绪花园
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-lg text-gray-600 mb-8 leading-relaxed"
        >
          在这里，您可以记录每一天的心情变化，
          <br />
          用文字和图片记录生活的点点滴滴，
          <br />
          让我们一起呵护您的心灵花园。
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <div className="bg-purple-50 rounded-2xl p-6">
            <div className="text-3xl mb-3">📝</div>
            <h3 className="font-semibold text-gray-800 mb-2">记录心情</h3>
            <p className="text-sm text-gray-600">每日记录您的情绪状态和生活感悟</p>
          </div>
          
          <div className="bg-blue-50 rounded-2xl p-6">
            <div className="text-3xl mb-3">📊</div>
            <h3 className="font-semibold text-gray-800 mb-2">趋势分析</h3>
            <p className="text-sm text-gray-600">通过图表了解您的情绪变化趋势</p>
          </div>
          
          <div className="bg-indigo-50 rounded-2xl p-6">
            <div className="text-3xl mb-3">🌱</div>
            <h3 className="font-semibold text-gray-800 mb-2">心灵成长</h3>
            <p className="text-sm text-gray-600">在记录中发现自己，获得内心平静</p>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
          className="space-y-4"
        >
          <Link
            to="/register"
            className="inline-block w-full md:w-auto"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full md:w-auto bg-gradient-to-r from-purple-400 to-blue-400 text-white px-8 py-4 rounded-xl font-medium text-lg hover:from-purple-500 hover:to-blue-500 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 transition-all duration-200 shadow-lg"
            >
              开始您的情绪记录之旅
            </motion.button>
          </Link>
          
          <p className="text-gray-500 text-sm">
            已有账户？{' '}
            <Link
              to="/login"
              className="text-purple-600 hover:text-purple-700 font-medium transition-colors duration-200"
            >
              立即登录
            </Link>
          </p>
        </motion.div>
      </motion.div>
    </div>
  )
}