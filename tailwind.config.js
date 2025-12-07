/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 现代中医风格颜色主题
        'tcm-primary': '#2563eb',       // 现代蓝色 - 主色（更现代）
        'tcm-primary-dark': '#1e40af',  // 深蓝色
        'tcm-secondary': '#10b981',    // 翠绿色 - 次要色
        'tcm-accent': '#f59e0b',       // 琥珀色 - 强调色
        'tcm-light': '#fafafa',         // 浅灰背景
        'tcm-bg': '#f8fafc',           // 背景色
        'tcm-dark': '#1e293b',         // 深色文字
        'tcm-gold': '#fbbf24',         // 金色 - 高亮
        'tcm-green': '#059669',        // 深绿色
        'tcm-green-light': '#d1fae5',  // 浅绿色背景
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(0, 0, 0, 0.08)',
        'medium': '0 4px 12px rgba(0, 0, 0, 0.1)',
        'large': '0 8px 24px rgba(0, 0, 0, 0.12)',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
      },
    },
  },
  plugins: [],
}

