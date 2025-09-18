/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // FF14 风格配色
        ff14: {
          gold: '#C89B3C',
          darkGold: '#9A7324',
          lightGold: '#E4C47D',
          bronze: '#8B6914',
          silver: '#A8A8A8',

          // 背景色
          bgDark: '#0A0A0B',
          bgMedium: '#1A1A1D',
          bgLight: '#2C2C34',
          bgCard: '#1E1E23',

          // 边框色
          borderGold: '#C89B3C',
          borderLight: '#3A3A44',
          borderDark: '#232328',

          // 文字色
          textPrimary: '#E0D7C9',
          textSecondary: '#A8A8A8',
          textMuted: '#6B6B76',

          // 状态色
          success: '#52C41A',
          warning: '#FAAD14',
          error: '#F5222D',
          info: '#1890FF',
        },
      },
      fontFamily: {
        ff14: ['Cinzel', 'Georgia', 'serif'],
        'ff14-body': ['Crimson Text', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'ff14-gradient': 'linear-gradient(135deg, #1A1A1D 0%, #0A0A0B 100%)',
        'ff14-card': 'linear-gradient(145deg, #1E1E23 0%, #1A1A1D 100%)',
        'ff14-gold': 'linear-gradient(135deg, #C89B3C 0%, #9A7324 100%)',
        'ff14-pattern': `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23C89B3C' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
      },
      boxShadow: {
        ff14: '0 0 20px rgba(200, 155, 60, 0.1)',
        'ff14-glow': '0 0 30px rgba(200, 155, 60, 0.2)',
        'ff14-strong': '0 10px 40px rgba(0, 0, 0, 0.8)',
      },
      animation: {
        'ff14-pulse': 'ff14-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'ff14-glow': 'ff14-glow 3s ease-in-out infinite alternate',
        'ff14-float': 'ff14-float 6s ease-in-out infinite',
      },
      keyframes: {
        'ff14-pulse': {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.8 },
        },
        'ff14-glow': {
          '0%': { boxShadow: '0 0 20px rgba(200, 155, 60, 0.2)' },
          '100%': { boxShadow: '0 0 40px rgba(200, 155, 60, 0.4)' },
        },
        'ff14-float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};
