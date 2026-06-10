import { useMemo } from 'react'
import { create } from 'zustand'
import {
  createNote,
  deleteNote,
  getNotes,
  ideaTitleFromContent,
  mapApiNotesToStore,
  patchChecklistItem,
  updateNote as updateNoteApi,
} from '@/lib/api'
import type { ChecklistNote } from '@/types/checklist'
import type { IdeaNote } from '@/types/idea'
import type { Note } from '@/types/note'

type NotesState = {
  notes: Note[]
  checklists: ChecklistNote[]
  ideas: IdeaNote[]
  isLoading: boolean
  error: string | null
}

interface NotesStore extends NotesState {
  fetchNotes: () => Promise<void>
  clearError: () => void
  addNote: (note: Note) => Promise<void>
  updateNote: (id: string, data: Pick<Note, 'title' | 'body'>) => Promise<void>
  addChecklist: (checklist: ChecklistNote) => Promise<void>
  updateChecklist: (id: string, data: Pick<ChecklistNote, 'title' | 'items'>) => Promise<void>
  addIdea: (idea: IdeaNote) => Promise<void>
  deleteNotePermanently: (id: string) => Promise<void>
  deleteChecklist: (id: string) => Promise<void>
  deleteIdea: (id: string) => Promise<void>
  toggleChecklistItem: (checklistId: string, itemId: string) => Promise<void>
}

const initialState: NotesState = {
  notes: [],
  checklists: [],
  ideas: [],
  isLoading: false,
  error: null,
}

export const selectActiveNotes = (state: NotesStore): Note[] => state.notes

export const useNotesStore = create<NotesStore>((set, get) => ({
  ...initialState,

  clearError: () => set({ error: null }),

  fetchNotes: async () => {
    set({ isLoading: true, error: null })
    try {
      const apiNotes = await getNotes()
      const mapped = mapApiNotesToStore(apiNotes)
      set({ ...mapped, isLoading: false })
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Error al cargar notas',
      })
    }
  },

  addNote: async (note) => {
    set({ error: null })
    try {
      await createNote({
        id: note.id,
        title: note.title,
        type: 'note',
        content: note.body,
      })
      set((state) => ({ notes: [note, ...state.notes] }))
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Error al crear nota' })
      throw error
    }
  },

  updateNote: async (id, { title, body }) => {
    set({ error: null })
    try {
      await updateNoteApi(id, { title, content: body })
      set((state) => ({
        notes: state.notes.map((note) =>
          note.id === id
            ? { ...note, title, body, updatedAt: new Date().toISOString() }
            : note,
        ),
      }))
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Error al actualizar nota' })
      throw error
    }
  },

  addChecklist: async (checklist) => {
    set({ error: null })
    try {
      await createNote({
        id: checklist.id,
        title: checklist.title,
        type: 'checklist',
        items: checklist.items.map((item) => ({
          id: item.id,
          text: item.label,
          is_completed: item.done,
        })),
      })
      set((state) => ({ checklists: [checklist, ...state.checklists] }))
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Error al crear lista' })
      throw error
    }
  },

  updateChecklist: async (id, { title, items }) => {
    set({ error: null })
    try {
      await updateNoteApi(id, {
        title,
        items: items.map((item) => ({
          id: item.id,
          text: item.label,
          is_completed: item.done,
        })),
      })
      set((state) => ({
        checklists: state.checklists.map((checklist) =>
          checklist.id === id
            ? { ...checklist, title, items, updatedAt: new Date().toISOString() }
            : checklist,
        ),
      }))
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Error al actualizar lista' })
      throw error
    }
  },

  addIdea: async (idea) => {
    set({ error: null })
    try {
      await createNote({
        id: idea.id,
        title: ideaTitleFromContent(idea.content),
        type: 'idea',
        content: idea.content,
        color: idea.backgroundColor,
        tags: idea.tags,
      })
      set((state) => ({ ideas: [idea, ...state.ideas] }))
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Error al crear idea' })
      throw error
    }
  },

  deleteNotePermanently: async (id) => {
    set({ error: null })
    try {
      await deleteNote(id)
      set((state) => ({ notes: state.notes.filter((note) => note.id !== id) }))
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Error al eliminar nota' })
      throw error
    }
  },

  deleteChecklist: async (id) => {
    set({ error: null })
    try {
      await deleteNote(id)
      set((state) => ({ checklists: state.checklists.filter((item) => item.id !== id) }))
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Error al eliminar lista' })
      throw error
    }
  },

  deleteIdea: async (id) => {
    set({ error: null })
    try {
      await deleteNote(id)
      set((state) => ({ ideas: state.ideas.filter((item) => item.id !== id) }))
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Error al eliminar idea' })
      throw error
    }
  },

  toggleChecklistItem: async (checklistId, itemId) => {
    const checklist = get().checklists.find((item) => item.id === checklistId)
    const target = checklist?.items.find((item) => item.id === itemId)
    if (!checklist || !target) return

    const nextDone = !target.done
    set({ error: null })
    try {
      await patchChecklistItem(itemId, { is_completed: nextDone })
      set((state) => ({
        checklists: state.checklists.map((c) =>
          c.id !== checklistId
            ? c
            : {
                ...c,
                updatedAt: new Date().toISOString(),
                items: c.items.map((i) =>
                  i.id === itemId ? { ...i, done: nextDone } : i,
                ),
              },
        ),
      }))
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Error al actualizar tarea' })
      throw error
    }
  },
}))

export const useActiveNotes = (): Note[] => {
  const notes = useNotesStore((state) => state.notes)
  return useMemo(() => notes, [notes])
}

export const isChecklistFullyComplete = (checklistId: string): boolean => {
  const checklist = useNotesStore.getState().checklists.find((item) => item.id === checklistId)
  if (!checklist || checklist.items.length === 0) return false
  return checklist.items.every((item) => item.done)
}
