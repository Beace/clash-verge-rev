import getSystem from '@/utils/get-system'
const OS = getSystem()

// default theme setting (macOS HIG Light)
export const defaultTheme = {
  primary_color: '#007AFF',
  secondary_color: '#30B0C7',
  primary_text: 'rgba(0, 0, 0, 0.88)',
  secondary_text: 'rgba(60, 60, 67, 0.62)',
  info_color: '#007AFF',
  error_color: '#FF3B30',
  warning_color: '#FF9500',
  success_color: '#34C759',
  background_color: '#F2F2F7',
  font_family: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "PingFang SC", "Helvetica Neue", "Microsoft YaHei UI", Arial, sans-serif, "Apple Color Emoji"${
    OS === 'windows' ? ', twemoji mozilla' : ''
  }`,
}

// dark mode (macOS HIG Dark)
export const defaultDarkTheme = {
  ...defaultTheme,
  primary_color: '#0A84FF',
  secondary_color: '#40C8E0',
  primary_text: 'rgba(255, 255, 255, 0.92)',
  background_color: '#161618',
  secondary_text: 'rgba(235, 235, 245, 0.6)',
  info_color: '#0A84FF',
  error_color: '#FF453A',
  warning_color: '#FF9F0A',
  success_color: '#30D158',
}
