import type { AnyNote } from '@/types/any-note'
import { selectActiveNotes, useNotesStore } from '@/store/notesStore'

/** Todos los contenidos activos como unión {@link AnyNote}. */
export const getAllAnyNotes = (): AnyNote[] => {
  const state = useNotesStore.getState()
  return [...selectActiveNotes(state), ...state.checklists, ...state.ideas]
}

export const getAnyNoteById = (id: string): AnyNote | undefined => {
  const state = useNotesStore.getState()
  return (
    selectActiveNotes(state).find((item) => item.id === id) ??
    state.checklists.find((item) => item.id === id) ??
    state.ideas.find((item) => item.id === id)
  )
}
