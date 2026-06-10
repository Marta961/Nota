import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { AppTheme } from '@/constants/theme'
import { useAppTheme } from '@/hooks/useAppTheme'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { router, useLocalSearchParams, useNavigation } from 'expo-router'
import { FieldError } from '@/components/forms/FieldError'
import {
  CONTENT_TYPE_LABELS,
  CONTENT_TYPES,
  EDIT_NOTE_PARAM,
  NEW_CONTENT_PARAM,
  type ContentType,
} from '@/constants/content'
import { DEFAULT_IDEA_COLOR, IDEA_COLOR_OPTIONS, type IdeaColor } from '@/constants/ideaColors'
import {
  checklistSchema,
  ideaSchema,
  noteSchema,
  zodFieldErrors,
} from '@/schemas/content'
import { useNotesStore } from '@/store/notesStore'
import { createId } from '@/utils/id'
import { resolveRouteId } from '@/utils/routeParams'

const isContentType = (value: string | string[] | undefined): value is ContentType =>
  value === CONTENT_TYPES.note ||
  value === CONTENT_TYPES.checklist ||
  value === CONTENT_TYPES.idea

const parseTags = (raw: string): string[] =>
  raw
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)

export default function NuevaNoteScreen() {
  const theme = useAppTheme()
  const styles = useMemo(() => createStyles(theme), [theme])
  const navigation = useNavigation()
  const addNote = useNotesStore((state) => state.addNote)
  const updateNote = useNotesStore((state) => state.updateNote)
  const addChecklist = useNotesStore((state) => state.addChecklist)
  const updateChecklist = useNotesStore((state) => state.updateChecklist)
  const addIdea = useNotesStore((state) => state.addIdea)

  const params = useLocalSearchParams<{
    [NEW_CONTENT_PARAM]?: string
    [EDIT_NOTE_PARAM]?: string
  }>()
  const typeParam = params[NEW_CONTENT_PARAM]
  const type: ContentType = isContentType(typeParam) ? typeParam : CONTENT_TYPES.note
  const editId = resolveRouteId(params[EDIT_NOTE_PARAM])
  const isEditingNote = type === CONTENT_TYPES.note && Boolean(editId)
  const isEditingChecklist = type === CONTENT_TYPES.checklist && Boolean(editId)
  const isEditing = isEditingNote || isEditingChecklist
  const noteToEdit = useNotesStore((state) =>
    editId ? state.notes.find((item) => item.id === editId) : undefined,
  )
  const checklistToEdit = useNotesStore((state) =>
    editId ? state.checklists.find((item) => item.id === editId) : undefined,
  )

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [checklistItems, setChecklistItems] = useState<string[]>([''])
  const [checklistItemIds, setChecklistItemIds] = useState<string[]>([])
  const [tagsInput, setTagsInput] = useState('')
  const [selectedColor, setSelectedColor] = useState<IdeaColor>(DEFAULT_IDEA_COLOR)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [editFormReady, setEditFormReady] = useState(!isEditing)
  const [pendingTaskFocusIndex, setPendingTaskFocusIndex] = useState<number | null>(null)
  const taskInputRefs = useRef<(TextInput | null)[]>([])

  useLayoutEffect(() => {
    const screenTitle = isEditingNote
      ? 'Editar nota'
      : isEditingChecklist
        ? 'Editar lista'
        : 'Nuevo contenido'
    navigation.setOptions({ title: screenTitle })
  }, [isEditingChecklist, isEditingNote, navigation])

  useEffect(() => {
    if (!isEditingNote || !noteToEdit) return
    setTitle(noteToEdit.title)
    setContent(noteToEdit.body)
    setEditFormReady(true)
  }, [isEditingNote, noteToEdit])

  useEffect(() => {
    if (!isEditingChecklist || !checklistToEdit) return
    setTitle(checklistToEdit.title)
    if (checklistToEdit.items.length === 0) {
      setChecklistItems([''])
      setChecklistItemIds([])
    } else {
      setChecklistItems(checklistToEdit.items.map((item) => item.label))
      setChecklistItemIds(checklistToEdit.items.map((item) => item.id))
    }
    setEditFormReady(true)
  }, [checklistToEdit, isEditingChecklist])

  const keyboardBehavior = Platform.OS === 'ios' ? 'padding' : 'height'

  const clearFieldError = useCallback((key: string) => {
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }, [])

  const addChecklistRow = useCallback(() => {
    setChecklistItems((prev) => [...prev, ''])
    if (isEditingChecklist) {
      setChecklistItemIds((prev) => [...prev, createId()])
    }
  }, [isEditingChecklist])

  const focusTaskInput = useCallback((index: number) => {
    requestAnimationFrame(() => {
      taskInputRefs.current[index]?.focus()
    })
  }, [])

  useEffect(() => {
    if (pendingTaskFocusIndex === null) return
    focusTaskInput(pendingTaskFocusIndex)
    setPendingTaskFocusIndex(null)
  }, [checklistItems.length, focusTaskInput, pendingTaskFocusIndex])

  const handleChecklistTaskSubmit = useCallback(
    (index: number) => {
      const isLast = index === checklistItems.length - 1
      const hasText = (checklistItems[index] ?? '').trim().length > 0

      if (!isLast) {
        focusTaskInput(index + 1)
        return
      }
      if (!hasText) return

      addChecklistRow()
      setPendingTaskFocusIndex(index + 1)
    },
    [addChecklistRow, checklistItems, focusTaskInput],
  )

  const handleChecklistTaskKeyPress = useCallback(
    (index: number, key: string) => {
      if (Platform.OS === 'web' && key === 'Enter') {
        handleChecklistTaskSubmit(index)
      }
    },
    [handleChecklistTaskSubmit],
  )

  const updateChecklistRow = useCallback(
    (index: number, value: string) => {
      setChecklistItems((prev) => prev.map((item, i) => (i === index ? value : item)))
      clearFieldError(`items.${index}.label`)
      clearFieldError('items')
    },
    [clearFieldError],
  )

  const removeChecklistRow = (index: number) => {
    setChecklistItems((prev) => {
      if (prev.length <= 1) return ['']
      return prev.filter((_, i) => i !== index)
    })
    if (isEditingChecklist) {
      setChecklistItemIds((prev) => {
        if (prev.length <= 1) return []
        return prev.filter((_, i) => i !== index)
      })
    }
    setErrors((prev) => {
      const next: Record<string, string> = {}
      for (const [key, message] of Object.entries(prev)) {
        if (!key.startsWith('items.')) {
          next[key] = message
        }
      }
      return next
    })
  }

  const handleSave = async () => {
    const now = new Date().toISOString()
    setErrors({})
    setSaving(true)

    try {
      if (type === CONTENT_TYPES.note) {
        const result = noteSchema.safeParse({
          title: title.trim(),
          content: content.trim(),
        })
        if (!result.success) {
          setErrors(zodFieldErrors(result.error))
          return
        }
        if (isEditingNote && editId) {
          await updateNote(editId, {
            title: result.data.title,
            body: result.data.content,
          })
          router.back()
          return
        }
        const id = createId()
        await addNote({
          id,
          title: result.data.title,
          body: result.data.content,
          updatedAt: now,
        })
        router.replace(`/notas/${id}`)
        return
      }

      if (type === CONTENT_TYPES.checklist) {
        const result = checklistSchema.safeParse({
          title: title.trim(),
          items: checklistItems.map((label) => ({ label: label.trim() })),
        })
        if (!result.success) {
          setErrors(zodFieldErrors(result.error))
          return
        }
        if (isEditingChecklist && editId && checklistToEdit) {
          const items = result.data.items.map((item, index) => {
            const existingId = checklistItemIds[index]
            const existing = existingId
              ? checklistToEdit.items.find((row) => row.id === existingId)
              : undefined
            return {
              id: existingId ?? createId(),
              label: item.label,
              done: existing?.done ?? false,
            }
          })
          await updateChecklist(editId, {
            title: result.data.title,
            items,
          })
          router.back()
          return
        }
        const id = createId()
        await addChecklist({
          id,
          title: result.data.title,
          items: result.data.items.map((item) => ({
            id: createId(),
            label: item.label,
            done: false,
          })),
          updatedAt: now,
        })
        router.replace(`/checklists/${id}`)
        return
      }

      const result = ideaSchema.safeParse({
        content: content.trim(),
        backgroundColor: selectedColor,
        tags: tagsInput,
      })
      if (!result.success) {
        setErrors(zodFieldErrors(result.error))
        return
      }
      const id = createId()
      await addIdea({
        id,
        content: result.data.content,
        tags: parseTags(result.data.tags ?? ''),
        backgroundColor: result.data.backgroundColor,
        createdAt: now,
      })
      router.replace(`/ideas/${id}`)
    } catch {
      setErrors({ form: 'No se pudo guardar. Comprueba la conexión con la API.' })
    } finally {
      setSaving(false)
    }
  }

  const noteForm = useMemo(
    () => (
      <>
        <Text style={styles.label}>Título</Text>
        <TextInput
          style={[styles.input, errors.title && styles.inputError]}
          value={title}
          onChangeText={(value) => {
            setTitle(value)
            clearFieldError('title')
          }}
          placeholder="Título de la nota"
          placeholderTextColor={theme.textMuted}
        />
        <FieldError message={errors.title} />

        <Text style={styles.label}>Contenido</Text>
        <TextInput
          style={[styles.input, styles.multiline, errors.content && styles.inputError]}
          value={content}
          onChangeText={(value) => {
            setContent(value)
            clearFieldError('content')
          }}
          placeholder="Escribe el contenido de la nota"
          placeholderTextColor={theme.textMuted}
          multiline
        />
        <FieldError message={errors.content} />
      </>
    ),
    [clearFieldError, content, errors.content, errors.title, styles, theme.textMuted, title],
  )

  const checklistForm = useMemo(
    () => (
      <>
        <Text style={styles.label}>Título de la lista</Text>
        <TextInput
          style={[styles.input, errors.title && styles.inputError]}
          value={title}
          onChangeText={(value) => {
            setTitle(value)
            clearFieldError('title')
          }}
          placeholder="Ej: Compras semanales"
          placeholderTextColor={theme.textMuted}
        />
        <FieldError message={errors.title} />

        <Text style={styles.label}>Tareas</Text>
        {checklistItems.map((item, index) => (
          <View key={`task-${index}`} style={styles.taskRow}>
            <TextInput
              ref={(ref) => {
                taskInputRefs.current[index] = ref
              }}
              style={[
                styles.input,
                styles.taskInput,
                errors[`items.${index}.label`] && styles.inputError,
              ]}
              value={item}
              onChangeText={(value) => updateChecklistRow(index, value)}
              placeholder={`Tarea ${index + 1}`}
              placeholderTextColor={theme.textMuted}
              returnKeyType={index === checklistItems.length - 1 ? 'next' : 'next'}
              enterKeyHint="next"
              blurOnSubmit={false}
              onSubmitEditing={() => {
                if (Platform.OS !== 'web') {
                  handleChecklistTaskSubmit(index)
                }
              }}
              onKeyPress={(event) =>
                handleChecklistTaskKeyPress(index, event.nativeEvent.key)
              }
            />
            <Pressable
              style={styles.removeTaskButton}
              onPress={() => removeChecklistRow(index)}
              accessibilityLabel="Eliminar tarea"
            >
              <Text style={styles.removeTaskText}>✕</Text>
            </Pressable>
          </View>
        ))}
        <FieldError message={errors.items ?? errors['items.0.label']} />
        {checklistItems.map(
          (_, index) =>
            errors[`items.${index}.label`] ? (
              <FieldError key={`err-${index}`} message={errors[`items.${index}.label`]} />
            ) : null,
        )}

        <Pressable style={styles.addTaskButton} onPress={addChecklistRow}>
          <Text style={styles.addTaskText}>+ Añadir tarea</Text>
        </Pressable>
      </>
    ),
    [
      checklistItems,
      clearFieldError,
      errors,
      handleChecklistTaskKeyPress,
      handleChecklistTaskSubmit,
      styles,
      theme.textMuted,
      title,
      updateChecklistRow,
    ],
  )

  const ideaForm = useMemo(
    () => (
      <>
        <Text style={styles.label}>Contenido</Text>
        <TextInput
          style={[styles.input, styles.multiline, errors.content && styles.inputError]}
          value={content}
          onChangeText={(value) => {
            setContent(value)
            clearFieldError('content')
          }}
          placeholder="Describe tu idea"
          placeholderTextColor={theme.textMuted}
          multiline
        />
        <FieldError message={errors.content} />

        <Text style={styles.label}>Color de fondo</Text>
        <View style={styles.colorRow}>
          {IDEA_COLOR_OPTIONS.map((color) => {
            const selected = selectedColor === color
            return (
              <Pressable
                key={color}
                style={[
                  styles.colorSwatch,
                  { backgroundColor: color },
                  selected && styles.colorSwatchSelected,
                ]}
                onPress={() => {
                  setSelectedColor(color)
                  clearFieldError('backgroundColor')
                }}
                accessibilityLabel={`Color ${color}`}
              />
            )
          })}
        </View>
        <FieldError message={errors.backgroundColor} />

        <Text style={styles.label}>Etiquetas</Text>
        <TextInput
          style={[styles.input, errors.tags && styles.inputError]}
          value={tagsInput}
          onChangeText={(value) => {
            setTagsInput(value)
            clearFieldError('tags')
          }}
          placeholder="ej: trabajo, urgente"
          placeholderTextColor={theme.textMuted}
        />
        <FieldError message={errors.tags} />
      </>
    ),
    [clearFieldError, content, errors, selectedColor, styles, tagsInput, theme.textMuted],
  )

  if (isEditingNote && !noteToEdit) {
    return (
      <View style={styles.flex}>
        <Text style={styles.notFound}>No se encontró la nota a editar.</Text>
      </View>
    )
  }

  if (isEditingChecklist && !checklistToEdit) {
    return (
      <View style={styles.flex}>
        <Text style={styles.notFound}>No se encontró la lista a editar.</Text>
      </View>
    )
  }

  if (isEditing && !editFormReady) {
    return <View style={styles.flex} />
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={keyboardBehavior}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {!isEditing ? (
          <Text style={styles.badge}>{CONTENT_TYPE_LABELS[type]}</Text>
        ) : null}

        {type === CONTENT_TYPES.note && noteForm}
        {type === CONTENT_TYPES.checklist && checklistForm}
        {type === CONTENT_TYPES.idea && ideaForm}

        <View style={styles.actions}>
          <Pressable style={[styles.button, styles.cancel]} onPress={() => router.back()}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </Pressable>
          <Pressable
            style={[styles.button, styles.save, saving && styles.buttonDisabled]}
            onPress={() => void handleSave()}
            disabled={saving}
          >
            <Text style={styles.saveText}>
              {saving ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Guardar'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: theme.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 32,
  },
  badge: {
    alignSelf: 'flex-start',
    marginBottom: 12,
    fontSize: 12,
    fontWeight: '700',
    color: theme.primary,
    backgroundColor: theme.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  label: {
    marginTop: 8,
    marginBottom: 6,
    fontSize: 13,
    fontWeight: '600',
    color: theme.textSecondary,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: theme.text,
    backgroundColor: theme.surface,
  },
  inputError: {
    borderColor: theme.danger,
  },
  multiline: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  taskInput: {
    flex: 1,
  },
  removeTaskButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: theme.searchBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeTaskText: {
    fontSize: 16,
    color: theme.textMuted,
    fontWeight: '700',
  },
  addTaskButton: {
    marginTop: 4,
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: theme.primarySoft,
  },
  addTaskText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.primary,
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  colorSwatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorSwatchSelected: {
    borderColor: theme.primary,
  },
  actions: {
    marginTop: 24,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  button: {
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  cancel: {
    backgroundColor: theme.searchBg,
  },
  save: {
    backgroundColor: theme.primary,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  cancelText: {
    color: theme.textSecondary,
    fontWeight: '600',
  },
  saveText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  notFound: {
    padding: 16,
    fontSize: 15,
    color: theme.danger,
  },
  })
