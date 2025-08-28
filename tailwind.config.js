/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        // 疗愈风格主色调
        healing: {
          // 奶白色系
          cream: {
            50: '#fefdfb',
            100: '#fdf9f3',
            200: '#fbf2e6',
            300: '#f8ebd9',
            400: '#f5e4cc',
            500: '#f2ddbf',
            600: '#efd6b2',
            700: '#eccfa5',
            800: '#e9c898',
            900: '#e6c18b'
          },
          // 雾紫色系
          lavender: {
            50: '#faf9fc',
            100: '#f5f2f9',
            200: '#ebe5f3',
            300: '#e1d8ed',
            400: '#d7cbe7',
            500: '#cdbee1',
            600: '#c3b1db',
            700: '#b9a4d5',
            800: '#af97cf',
            900: '#a58ac9'
          },
          // 淡蓝色系
          sky: {
            50: '#f8fbfd',
            100: '#f1f7fb',
            200: '#e3eff7',
            300: '#d5e7f3',
            400: '#c7dfef',
            500: '#b9d7eb',
            600: '#abcfe7',
            700: '#9dc7e3',
            800: '#8fbfdf',
            900: '#81b7db'
          },
          // 柔和粉色系
          rose: {
            50: '#fdf9fb',
            100: '#fbf3f7',
            200: '#f7e7ef',
            300: '#f3dbe7',
            400: '#efcfdf',
            500: '#ebc3d7',
            600: '#e7b7cf',
            700: '#e3abc7',
            800: '#df9fbf',
            900: '#db93b7'
          },
          // 薄荷绿色系
          mint: {
            50: '#f9fcfb',
            100: '#f3f9f7',
            200: '#e7f3ef',
            300: '#dbede7',
            400: '#cfe7df',
            500: '#c3e1d7',
            600: '#b7dbcf',
            700: '#abd5c7',
            800: '#9fcfbf',
            900: '#93c9b7'
          }
        },
        // 情绪色彩映射
        mood: {
          happy: '#f59e0b',      // 温暖橙黄
          sad: '#6366f1',        // 柔和蓝紫
          angry: '#ef4444',      // 温和红色
          anxious: '#8b5cf6',    // 淡紫色
          calm: '#10b981',       // 宁静绿
          excited: '#f97316',    // 活力橙
          tired: '#6b7280',      // 灰蓝色
          confused: '#84cc16',   // 柠檬绿
          grateful: '#ec4899',   // 感恩粉
          hopeful: '#06b6d4'     // 希望青
        }
      },
      fontFamily: {
        'sans': ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'display': ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'bounce-gentle': 'bounceGentle 0.6s ease-in-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        },
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' }
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' }
        }
      },
      backdropBlur: {
        'xs': '2px'
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'gentle': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        'dreamy': '0 8px 32px 0 rgba(31, 38, 135, 0.37)'
      }
    },
  },
  plugins: [],
};
