import { useCallback, useLayoutEffect, useMemo } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { router, useLocalSearchParams, useNavigation } from 'expo-router'
import type { AppTheme } from '@/constants/theme'
import { useAppTheme } from '@/hooks/useAppTheme'
import { isChecklistFullyComplete, useNotesStore } from '@/store/notesStore'
import { formatDateTime } from '@/utils/format'
import { resolveRouteId } from '@/utils/routeParams'
import { CONTENT_TYPES, EDIT_NOTE_PARAM, NEW_CONTENT_PARAM } from '@/constants/content'
import { confirmDestructive } from '@/utils/confirm'
import { hapticLight, hapticSuccess } from '@/utils/haptics'

export default function ChecklistDetailScreen() {
  const theme = useAppTheme()
  const styles = useMemo(() => createStyles(theme), [theme])
  const navigation = useNavigation()
  const { id: idParam } = useLocalSearchParams<{ id: string }>()
  const id = resolveRouteId(idParam)
  const checklist = useNotesStore((state) =>
    id ? state.checklists.find((item) => item.id === id) : undefined,
  )
  const toggleChecklistItem = useNotesStore((state) => state.toggleChecklistItem)
  const deleteChecklist = useNotesStore((state) => state.deleteChecklist)

  const handleToggle = async (itemId: string) => {
    if (!checklist || checklist.items.length === 0) return
    const wasFullyComplete = checklist.items.every((item) => item.done)
    try {
      await toggleChecklistItem(checklist.id, itemId)
      if (!wasFullyComplete && isChecklistFullyComplete(checklist.id)) {
        void hapticSuccess()
      }
    } catch {
      // El store guarda el error en `error`
    }
  }

  const handleEdit = useCallback(() => {
    if (!checklist) return
    router.push({
      pathname: '/nueva-note',
      params: {
        [NEW_CONTENT_PARAM]: CONTENT_TYPES.checklist,
        [EDIT_NOTE_PARAM]: checklist.id,
      },
    })
  }, [checklist])

  const handleDelete = useCallback(() => {
    if (!checklist) return
    void (async () => {
      const confirmed = await confirmDestructive(
        'Eliminar lista',
        '¿Eliminar esta lista de tareas?',
      )
      if (!confirmed) return
      deleteChecklist(checklist.id)
      void hapticLight()
      router.back()
    })()
  }, [checklist, deleteChecklist])

  useLayoutEffect(() => {
    if (!checklist) return
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerActions}>
          <Pressable onPress={handleEdit} hitSlop={8} accessibilityLabel="Editar lista">
            <Ionicons name="create-outline" size={22} color={theme.primary} />
          </Pressable>
          <Pressable onPress={handleDelete} hitSlop={8} accessibilityLabel="Eliminar lista">
            <Ionicons name="trash-outline" size={22} color={theme.danger} />
          </Pressable>
        </View>
      ),
    })
  }, [checklist, handleDelete, handleEdit, navigation, styles.headerActions, theme.danger, theme.primary])

  if (!checklist) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>No se encontró la lista de tareas solicitada.</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{checklist.title}</Text>
      <Text style={styles.meta}>Actualizada: {formatDateTime(checklist.updatedAt)}</Text>
      {checklist.items.length === 0 ? (
        <Text style={styles.empty}>Esta lista no tiene tareas todavía.</Text>
      ) : (
        <FlatList
          data={checklist.items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable style={styles.taskRow} onPress={() => handleToggle(item.id)}>
              <Text style={styles.taskIcon}>{item.done ? '☑' : '☐'}</Text>
              <Text style={[styles.taskLabel, item.done && styles.taskDone]}>{item.label}</Text>
            </Pressable>
          )}
        />
      )}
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
    empty: {
      marginTop: 16,
      fontSize: 14,
      color: theme.textMuted,
    },
    list: {
      marginTop: 12,
      gap: 8,
    },
    taskRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    taskIcon: {
      fontSize: 16,
      color: theme.primary,
    },
    taskLabel: {
      flex: 1,
      fontSize: 15,
      color: theme.text,
    },
    taskDone: {
      textDecorationLine: 'line-through',
      color: theme.textMuted,
    },
    error: {
      fontSize: 15,
      color: theme.danger,
    },
  })
