import { useCallback, useLayoutEffect, useMemo } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { router, useLocalSearchParams, useNavigation } from 'expo-router'
import type { AppTheme } from '@/constants/theme'
import { useAppTheme } from '@/hooks/useAppTheme'
import { useNotesStore } from '@/store/notesStore'
import { formatDateTime } from '@/utils/format'
import { resolveRouteId } from '@/utils/routeParams'
import { CONTENT_TYPES, EDIT_NOTE_PARAM, NEW_CONTENT_PARAM } from '@/constants/content'
import { confirmDestructive } from '@/utils/confirm'
import { hapticLight } from '@/utils/haptics'

export default function NotaDetailScreen() {
  const theme = useAppTheme()
  const styles = useMemo(() => createStyles(theme), [theme])
  const navigation = useNavigation()
  const { id: idParam } = useLocalSearchParams<{ id: string }>()
  const id = resolveRouteId(idParam)
  const note = useNotesStore((state) =>
    id ? state.notes.find((item) => item.id === id) : undefined,
  )
  const deleteNotePermanently = useNotesStore((state) => state.deleteNotePermanently)

  const handleEdit = useCallback(() => {
    if (!note) return
    router.push({
      pathname: '/nueva-note',
      params: { [NEW_CONTENT_PARAM]: CONTENT_TYPES.note, [EDIT_NOTE_PARAM]: note.id },
    })
  }, [note])

  const handleDelete = useCallback(() => {
    if (!note) return
    void (async () => {
      const confirmed = await confirmDestructive(
        'Eliminar nota',
        '¿Eliminar esta nota? Esta acción no se puede deshacer.',
      )
      if (!confirmed) return
      deleteNotePermanently(note.id)
      void hapticLight()
      router.back()
    })()
  }, [deleteNotePermanently, note])

  useLayoutEffect(() => {
    if (!note) return
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerActions}>
          <Pressable onPress={handleEdit} hitSlop={8} accessibilityLabel="Editar nota">
            <Ionicons name="create-outline" size={22} color={theme.primary} />
          </Pressable>
          <Pressable onPress={handleDelete} hitSlop={8} accessibilityLabel="Eliminar nota">
            <Ionicons name="trash-outline" size={22} color={theme.danger} />
          </Pressable>
        </View>
      ),
    })
  }, [handleDelete, handleEdit, navigation, note, styles.headerActions, theme.danger, theme.primary])

  if (!note) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>No se encontró la nota solicitada.</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{note.title}</Text>
      <Text style={styles.meta}>Actualizada: {formatDateTime(note.updatedAt)}</Text>
      <Text style={styles.body}>{note.body}</Text>
    </View>
  )
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      padding: 16,
      backgroundColor: theme.background,
    },
    headerActions: {
      flexDirection: 'row',
      gap: 16,
      marginRight: 8,
    },
    title: {
      fontSize: 22,
      fontWeight: '700',
      color: theme.text,
    },
    meta: {
      marginTop: 6,
      fontSize: 13,
      color: theme.textMuted,
    },
    body: {
      marginTop: 16,
      fontSize: 16,
      lineHeight: 24,
      color: theme.textSecondary,
    },
    error: {
      fontSize: 15,
      color: theme.danger,
    },
  })
