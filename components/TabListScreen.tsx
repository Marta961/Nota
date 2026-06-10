import { useMemo, useState, useCallback } from 'react'
import { FlatList, Platform, StyleSheet, View } from 'react-native'
import { FlashList } from '@shopify/flash-list'
import { AnimatedListCard } from '@/components/AnimatedListCard'
import { EmptyState } from '@/components/EmptyState'
import { ListSeparator } from '@/components/items/ListSeparator'
import { ScreenHeader } from '@/components/ScreenHeader'
import type { AppTheme } from '@/constants/theme'
import { useAppTheme } from '@/hooks/useAppTheme'
import { filterByQuery } from '@/utils/search'

type TabListScreenProps<T> = {
  title?: string
  subtitle?: string
  searchPlaceholder: string
  emptyMessage: string
  noResultsMessage: string
  data: T[]
  estimatedItemSize: number
  keyExtractor: (item: T) => string
  getSearchText: (item: T) => string
  renderCard: (item: T) => React.ReactNode
}

export function TabListScreen<T>({
  title,
  subtitle,
  searchPlaceholder,
  emptyMessage,
  noResultsMessage,
  data,
  estimatedItemSize,
  keyExtractor,
  getSearchText,
  renderCard,
}: TabListScreenProps<T>) {
  const theme = useAppTheme()
  const styles = useMemo(() => createStyles(theme), [theme])
  const [query, setQuery] = useState('')

  const filtered = useMemo(
    () => filterByQuery(data, query, getSearchText),
    [data, query, getSearchText],
  )

  const renderItem = useCallback(
    ({ item }: { item: T }) => <AnimatedListCard>{renderCard(item)}</AnimatedListCard>,
    [renderCard],
  )

  const isEmptySource = data.length === 0
  const isEmptySearch = !isEmptySource && filtered.length === 0

  return (
    <View style={styles.container}>
      <ScreenHeader
        title={title}
        subtitle={subtitle}
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder={searchPlaceholder}
      />
      {isEmptySource ? (
        <EmptyState message={emptyMessage} />
      ) : isEmptySearch ? (
        <EmptyState message={noResultsMessage} />
      ) : Platform.OS === 'web' ? (
        <FlatList
          style={styles.list}
          data={filtered}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          ItemSeparatorComponent={ListSeparator}
          contentContainerStyle={styles.listContent}
          extraData={query}
        />
      ) : (
        <FlashList
          style={styles.list}
          data={filtered}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          estimatedItemSize={estimatedItemSize}
          ItemSeparatorComponent={ListSeparator}
          contentContainerStyle={styles.listContent}
          extraData={query}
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
    list: {
      flex: 1,
    },
    listContent: {
      paddingBottom: 16,
    },
  })
