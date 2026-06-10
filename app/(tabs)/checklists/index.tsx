import { useCallback } from 'react'
import { router } from 'expo-router'
import { TabListScreen } from '@/components/TabListScreen'
import { ChecklistCard } from '@/components/items/ChecklistCard'
import { CHECKLIST_CARD_ESTIMATED_SIZE } from '@/constants/listSizes'
import { useNotesStore } from '@/store/notesStore'
import type { ChecklistNote } from '@/types/checklist'

const getSearchText = (item: ChecklistNote) =>
  `${item.title} ${item.items.map((task) => task.label).join(' ')}`

export default function ChecklistsListScreen() {
  const checklists = useNotesStore((state) => state.checklists)

  const renderCard = useCallback(
    (item: ChecklistNote) => (
      <ChecklistCard
        checklist={item}
        onPress={() => router.push(`/checklists/${item.id}`)}
      />
    ),
    [],
  )

  return (
    <TabListScreen
      searchPlaceholder="Buscar listas…"
      emptyMessage="No tienes listas de tareas."
      noResultsMessage="Ninguna lista coincide con tu búsqueda."
      data={checklists}
      estimatedItemSize={CHECKLIST_CARD_ESTIMATED_SIZE}
      keyExtractor={(item) => item.id}
      getSearchText={getSearchText}
      renderCard={renderCard}
    />
  )
}
