import { useCallback } from 'react'
import { router } from 'expo-router'
import { TabListScreen } from '@/components/TabListScreen'
import { IdeaCard } from '@/components/items/IdeaCard'
import { IDEA_CARD_ESTIMATED_SIZE } from '@/constants/listSizes'
import { useNotesStore } from '@/store/notesStore'
import type { IdeaNote } from '@/types/idea'

const getSearchText = (item: IdeaNote) => `${item.content} ${item.tags.join(' ')}`

export default function IdeasListScreen() {
  const ideas = useNotesStore((state) => state.ideas)

  const renderCard = useCallback(
    (item: IdeaNote) => (
      <IdeaCard idea={item} onPress={() => router.push(`/ideas/${item.id}`)} />
    ),
    [],
  )

  return (
    <TabListScreen
      searchPlaceholder="Buscar ideas…"
      emptyMessage="No tienes ideas guardadas."
      noResultsMessage="Ninguna idea coincide con tu búsqueda."
      data={ideas}
      estimatedItemSize={IDEA_CARD_ESTIMATED_SIZE}
      keyExtractor={(item) => item.id}
      getSearchText={getSearchText}
      renderCard={renderCard}
    />
  )
}
