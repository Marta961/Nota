export type AppTheme = {
  background: string
  surface: string
  card: string
  border: string
  text: string
  textSecondary: string
  textMuted: string
  primary: string
  primarySoft: string
  danger: string
  searchBg: string
  tabBar: string
  tabBarBorder: string
  tabInactive: string
}

export const lightTheme: AppTheme = {
  background: '#ffffff',
  surface: '#f8fafc',
  card: '#f8fafc',
  border: '#e2e8f0',
  text: '#0f172a',
  textSecondary: '#334155',
  textMuted: '#64748b',
  primary: '#4f46e5',
  primarySoft: '#eef2ff',
  danger: '#b91c1c',
  searchBg: '#f1f5f9',
  tabBar: '#ffffff',
  tabBarBorder: '#e2e8f0',
  tabInactive: '#94a3b8',
}

export const darkTheme: AppTheme = {
  background: '#0f172a',
  surface: '#1e293b',
  card: '#1e293b',
  border: '#334155',
  text: '#f8fafc',
  textSecondary: '#cbd5e1',
  textMuted: '#94a3b8',
  primary: '#818cf8',
  primarySoft: '#312e81',
  danger: '#f87171',
  searchBg: '#1e293b',
  tabBar: '#0f172a',
  tabBarBorder: '#334155',
  tabInactive: '#64748b',
}
