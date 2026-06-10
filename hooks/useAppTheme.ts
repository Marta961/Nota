import { useColorScheme } from 'react-native'
import { darkTheme, lightTheme, type AppTheme } from '@/constants/theme'

export const useAppTheme = (): AppTheme => {
  const scheme = useColorScheme()
  return scheme === 'dark' ? darkTheme : lightTheme
}
