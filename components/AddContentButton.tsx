import { Pressable, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import { NEW_CONTENT_PARAM, type ContentType } from '@/constants/content'
import { useAppTheme } from '@/hooks/useAppTheme'

interface AddContentButtonProps {
  type: ContentType
}

export const AddContentButton = ({ type }: AddContentButtonProps) => {
  const theme = useAppTheme()

  return (
    <Pressable
      accessibilityLabel="Crear nuevo contenido"
      onPress={() =>
        router.push({
          pathname: '/nueva-note',
          params: { [NEW_CONTENT_PARAM]: type },
        })
      }
      style={styles.button}
    >
      <Ionicons name="add-circle" size={32} color={theme.primary} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    marginRight: 4,
    padding: 4,
  },
})
