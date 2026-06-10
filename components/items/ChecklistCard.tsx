import { useMemo } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import type { AppTheme } from '@/constants/theme'
import { useAppTheme } from '@/hooks/useAppTheme'
import type { ChecklistNote } from '@/types/checklist'

type ChecklistCardProps = {
  checklist: ChecklistNote
  onPress?: () => void
}

export function ChecklistCard({ checklist, onPress }: ChecklistCardProps) {
  const theme = useAppTheme()
  const styles = useMemo(() => createStyles(theme), [theme])
  const done = checklist.items.filter((item) => item.done).length
  const total = checklist.items.length
  const progress = total === 0 ? 0 : done / total

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
    >
      <Text style={styles.title} numberOfLines={1}>
        {checklist.title}
      </Text>
      <Text style={styles.meta}>
        {done}/{total} tareas completadas
      </Text>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>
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
    meta: {
      marginTop: 4,
      fontSize: 13,
      color: theme.textMuted,
    },
    progressTrack: {
      marginTop: 10,
      height: 6,
      borderRadius: 999,
      backgroundColor: theme.border,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 999,
      backgroundColor: theme.primary,
    },
  })
