import { useMemo } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import type { AppTheme } from '@/constants/theme'
import { useAppTheme } from '@/hooks/useAppTheme'
import type { IdeaNote } from '@/types/idea'
import { formatDateTime } from '@/utils/format'
import { getIdeaBackgroundColor } from '@/utils/ideaColor'

type IdeaCardProps = {
  idea: IdeaNote
  onPress?: () => void
}

const ideaTitle = (content: string): string => {
  const line = content.trim().split('\n')[0] ?? ''
  return line.length > 72 ? `${line.slice(0, 72)}…` : line || 'Idea sin título'
}

export function IdeaCard({ idea, onPress }: IdeaCardProps) {
  const theme = useAppTheme()
  const styles = useMemo(() => createStyles(theme), [theme])
  const backgroundColor = getIdeaBackgroundColor(idea.id, idea.backgroundColor)

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { backgroundColor },
        pressed && styles.pressed,
      ]}
      onPress={onPress}
    >
      <Text style={styles.title} numberOfLines={2}>
        {ideaTitle(idea.content)}
      </Text>
      {idea.tags.length > 0 ? (
        <View style={styles.tags}>
          {idea.tags.map((tag, index) => (
            <View key={`${idea.id}-${tag}-${index}`} style={styles.chip}>
              <Text style={styles.chipText}>#{tag}</Text>
            </View>
          ))}
        </View>
      ) : (
        <Text style={styles.noTags}>Sin etiquetas</Text>
      )}
      <Text style={styles.date}>{formatDateTime(idea.createdAt)}</Text>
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
    },
    pressed: {
      opacity: 0.88,
    },
    title: {
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 22,
      color: theme.text,
    },
    tags: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginTop: 8,
    },
    chip: {
      backgroundColor: theme.background,
      opacity: 0.9,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
    },
    chipText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.primary,
    },
    noTags: {
      marginTop: 8,
      fontSize: 12,
      color: theme.textMuted,
    },
    date: {
      marginTop: 8,
      fontSize: 12,
      color: theme.textMuted,
    },
  })
