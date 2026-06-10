import { useMemo } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'
import type { AppTheme } from '@/constants/theme'
import { useAppTheme } from '@/hooks/useAppTheme'
import type { Note } from '@/types/note'
import { formatDateTime } from '@/utils/format'

type NoteCardProps = {
  note: Note
  onPress?: () => void
}

export function NoteCard({ note, onPress }: NoteCardProps) {
  const theme = useAppTheme()
  const styles = useMemo(() => createStyles(theme), [theme])
  const preview = note.body.trim() || 'Sin contenido'

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
    >
      <Text style={styles.title} numberOfLines={1}>
        {note.title}
      </Text>
      <Text style={styles.preview} numberOfLines={2}>
        {preview}
      </Text>
      <Text style={styles.date}>{formatDateTime(note.updatedAt)}</Text>
    </Pressable>
  )
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    card: {
      padding: 14,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.card,
    },
    pressed: {
      opacity: 0.85,
    },
    title: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.text,
    },
    preview: {
      marginTop: 4,
      fontSize: 14,
      lineHeight: 20,
      color: theme.textMuted,
    },
    date: {
      marginTop: 8,
      fontSize: 12,
      color: theme.textMuted,
    },
  })
