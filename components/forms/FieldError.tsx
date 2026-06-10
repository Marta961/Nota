import { StyleSheet, Text } from 'react-native'
import { useAppTheme } from '@/hooks/useAppTheme'

type FieldErrorProps = {
  message?: string
}

export function FieldError({ message }: FieldErrorProps) {
  const theme = useAppTheme()
  if (!message) return null
  return <Text style={[styles.error, { color: theme.danger }]}>{message}</Text>
}

const styles = StyleSheet.create({
  error: {
    marginTop: 4,
    fontSize: 12,
  },
})
