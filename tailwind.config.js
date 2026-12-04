/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        duo: {
          green: '#58CC02',
          greenDark: '#46A302',
          blue: '#1CB0F6',
          blueDark: '#1899D6',
          orange: '#FF9600',
          orangeDark: '#E58600',
          red: '#FF4B4B',
          purple: '#CE82FF',
          yellow: '#FFC800',
        },
      },
      fontFamily: {
        sans: [
          'Nunito',
          'PingFang SC',
          'Microsoft YaHei',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
      boxShadow: {
        duo: '0 4px 0 0 rgba(0,0,0,0.12)',
        'duo-green': '0 4px 0 0 #46A302',
        'duo-blue': '0 4px 0 0 #1899D6',
        'duo-orange': '0 4px 0 0 #E58600',
      },
    },
  },
  plugins: [],
}
