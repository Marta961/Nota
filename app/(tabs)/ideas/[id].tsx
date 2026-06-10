import { useCallback, useLayoutEffect, useMemo } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { router, useLocalSearchParams, useNavigation } from 'expo-router'
import type { AppTheme } from '@/constants/theme'
import { useAppTheme } from '@/hooks/useAppTheme'
import { useNotesStore } from '@/store/notesStore'
import { formatDateTime } from '@/utils/format'
import { getIdeaBackgroundColor } from '@/utils/ideaColor'
import { confirmDestructive } from '@/utils/confirm'
import { hapticLight } from '@/utils/haptics'
import { resolveRouteId } from '@/utils/routeParams'

export default function IdeaDetailScreen() {
  const theme = useAppTheme()
  const styles = useMemo(() => createStyles(theme), [theme])
  const navigation = useNavigation()
  const { id: idParam } = useLocalSearchParams<{ id: string }>()
  const id = resolveRouteId(idParam)
  const idea = useNotesStore((state) =>
    id ? state.ideas.find((item) => item.id === id) : undefined,
  )
  const deleteIdea = useNotesStore((state) => state.deleteIdea)
  const backgroundColor = idea ? getIdeaBackgroundColor(idea.id, idea.backgroundColor) : theme.background

  const handleDelete = useCallback(() => {
    if (!idea) return
    void (async () => {
      const confirmed = await confirmDestructive('Eliminar idea', '¿Eliminar esta idea?')
      if (!confirmed) return
      deleteIdea(idea.id)
      void hapticLight()
      router.back()
    })()
  }, [deleteIdea, idea])

  useLayoutEffect(() => {
    if (!idea) return
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={handleDelete} hitSlop={8} accessibilityLabel="Eliminar idea">
          <Ionicons name="trash-outline" size={22} color={theme.danger} />
        </Pressable>
      ),
    })
  }, [handleDelete, idea, navigation, theme.danger])

  if (!idea) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>No se encontró la idea solicitada.</Text>
      </View>
    )
  }

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Text style={styles.meta}>Creada: {formatDateTime(idea.createdAt)}</Text>
      <Text style={styles.body}>{idea.content}</Text>
      {idea.tags.length > 0 ? (
        <View style={styles.tags}>
          {idea.tags.map((tag, index) => (
            <Text key={`${idea.id}-${tag}-${index}`} style={styles.tag}>
              #{tag}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  )
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      padding: 16,
    },
    meta: {
      fontSize: 13,
      color: theme.textMuted,
    },
    body: {
      marginTop: 12,
      fontSize: 17,
      lineHeight: 26,
      color: theme.text,
    },
    tags: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 16,
    },
    tag: {
      fontSize: 13,
      color: theme.primary,
      backgroundColor: theme.background,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      overflow: 'hidden',
    },
    error: {
      fontSize: 15,
      color: theme.danger,
    },
  })
