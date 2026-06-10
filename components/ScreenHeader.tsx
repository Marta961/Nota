import { StyleSheet, Text, TextInput, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import type { AppTheme } from '@/constants/theme'
import { useAppTheme } from '@/hooks/useAppTheme'

interface ScreenHeaderProps {
  title?: string
  subtitle?: string
  searchValue?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
}

export const ScreenHeader = ({
  title,
  subtitle,
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Buscar…',
}: ScreenHeaderProps) => {
  const theme = useAppTheme()
  const styles = createStyles(theme)

  return (
    <View style={styles.wrap}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {subtitle ? (
        <Text style={[styles.subtitle, !title && styles.subtitleOnly]}>{subtitle}</Text>
      ) : null}
      {onSearchChange ? (
        <View
          style={[
            styles.searchWrap,
            !title && !subtitle && styles.searchWrapCompact,
          ]}
        >
          <Ionicons name="search" size={18} color={theme.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            value={searchValue}
            onChangeText={onSearchChange}
            placeholder={searchPlaceholder}
            placeholderTextColor={theme.textMuted}
            autoCorrect={false}
            clearButtonMode="while-editing"
          />
        </View>
      ) : null}
    </View>
  )
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    wrap: {
      marginBottom: 12,
    },
    title: {
      fontSize: 24,
      fontWeight: '700',
      color: theme.text,
    },
    subtitleOnly: {
      marginTop: 0,
    },
    subtitle: {
      marginTop: 6,
      fontSize: 14,
      color: theme.textMuted,
      lineHeight: 20,
    },
    searchWrapCompact: {
      marginTop: 0,
    },
    searchWrap: {
      marginTop: 12,
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.searchBg,
      paddingHorizontal: 10,
    },
    searchIcon: {
      marginRight: 6,
    },
    searchInput: {
      flex: 1,
      paddingVertical: 10,
      fontSize: 15,
      color: theme.text,
    },
  })
