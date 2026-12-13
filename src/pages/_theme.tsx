import getSystem from '@/utils/get-system'
const OS = getSystem()

// default theme setting
export const defaultTheme = {
  primary_color: '#2563EB',
  secondary_color: '#0EA5E9',
  primary_text: '#0F172A',
  secondary_text: '#64748B',
  info_color: '#0EA5E9',
  error_color: '#EF4444',
  warning_color: '#F59E0B',
  success_color: '#10B981',
  background_color: '#F6F7F9',
  font_family: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Inter", "PingFang SC", "Microsoft YaHei UI", "Helvetica Neue", Arial, sans-serif, "Apple Color Emoji"${
    OS === 'windows' ? ', twemoji mozilla' : ''
  }`,
}

// dark mode
export const defaultDarkTheme = {
  ...defaultTheme,
  primary_color: '#3B82F6',
  secondary_color: '#38BDF8',
  primary_text: '#F1F5F9',
  background_color: '#141518',
  secondary_text: '#94A3B8',
  info_color: '#38BDF8',
  error_color: '#F87171',
  warning_color: '#FBBF24',
  success_color: '#34D399',
}
