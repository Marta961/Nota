import { useCallback } from 'react'
import { router } from 'expo-router'
import { TabListScreen } from '@/components/TabListScreen'
import { NoteCard } from '@/components/items/NoteCard'
import { NOTE_CARD_ESTIMATED_SIZE } from '@/constants/listSizes'
import { useActiveNotes } from '@/store/notesStore'
import type { Note } from '@/types/note'

const getSearchText = (item: Note) => `${item.title} ${item.body}`

export default function NotasListScreen() {
  const notes = useActiveNotes()

  const renderCard = useCallback(
    (item: Note) => (
      <NoteCard note={item} onPress={() => router.push(`/notas/${item.id}`)} />
    ),
    [],
  )

  return (
    <TabListScreen
      searchPlaceholder="Buscar notas…"
      emptyMessage="No tienes notas todavía."
      noResultsMessage="Ninguna nota coincide con tu búsqueda."
      data={notes}
      estimatedItemSize={NOTE_CARD_ESTIMATED_SIZE}
      keyExtractor={(item) => item.id}
      getSearchText={getSearchText}
      renderCard={renderCard}
    />
  )
}
