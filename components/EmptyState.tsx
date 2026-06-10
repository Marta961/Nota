import { StyleSheet, Text, View } from 'react-native'
import type { AppTheme } from '@/constants/theme'
import { useAppTheme } from '@/hooks/useAppTheme'

interface EmptyStateProps {
  message: string
}

export const EmptyState = ({ message }: EmptyStateProps) => {
  const theme = useAppTheme()
  const styles = createStyles(theme)

  return (
    <View style={styles.wrap}>
      <Text style={styles.text}>{message}</Text>
    </View>
  )
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    wrap: {
      padding: 20,
      borderRadius: 12,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: theme.border,
      backgroundColor: theme.surface,
    },
    text: {
      textAlign: 'center',
      fontSize: 14,
      color: theme.textMuted,
    },
  })
