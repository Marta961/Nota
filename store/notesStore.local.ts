import { useMemo } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { notesPersistStorage } from '@/store/persistStorage'
import { DEFAULT_IDEA_COLOR } from '@/constants/ideaColors'
import type { ChecklistNote } from '@/types/checklist'
import type { IdeaNote } from '@/types/idea'
import type { Note } from '@/types/note'

type PersistedNotesState = {
  notes: Note[]
  checklists: ChecklistNote[]
  ideas: IdeaNote[]
}

export interface NotesStore {
  notes: Note[]
  checklists: ChecklistNote[]
  ideas: IdeaNote[]
  isLoading: boolean
  error: string | null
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

const initialState: PersistedNotesState = {
  notes: [],
  checklists: [],
  ideas: [],
}

export const selectActiveNotes = (state: NotesStore): Note[] => state.notes

export const useNotesStore = create<NotesStore>()(
  persist(
    (set) => ({
      ...initialState,
      isLoading: false,
      error: null,

      fetchNotes: async () => undefined,
      clearError: () => set({ error: null }),

      addNote: async (note) => {
        set((state) => ({ notes: [note, ...state.notes] }))
      },

      updateNote: async (id, { title, body }) => {
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id
              ? { ...note, title, body, updatedAt: new Date().toISOString() }
              : note,
          ),
        }))
      },

      addChecklist: async (checklist) => {
        set((state) => ({ checklists: [checklist, ...state.checklists] }))
      },

      updateChecklist: async (id, { title, items }) => {
        set((state) => ({
          checklists: state.checklists.map((checklist) =>
            checklist.id === id
              ? { ...checklist, title, items, updatedAt: new Date().toISOString() }
              : checklist,
          ),
        }))
      },

      addIdea: async (idea) => {
        set((state) => ({ ideas: [idea, ...state.ideas] }))
      },

      deleteNotePermanently: async (id) => {
        set((state) => ({ notes: state.notes.filter((note) => note.id !== id) }))
      },

      deleteChecklist: async (id) => {
        set((state) => ({ checklists: state.checklists.filter((item) => item.id !== id) }))
      },

      deleteIdea: async (id) => {
        set((state) => ({ ideas: state.ideas.filter((item) => item.id !== id) }))
      },

      toggleChecklistItem: async (checklistId, itemId) => {
        set((state) => ({
          checklists: state.checklists.map((c) =>
            c.id !== checklistId
              ? c
              : {
                  ...c,
                  updatedAt: new Date().toISOString(),
                  items: c.items.map((i) =>
                    i.id === itemId ? { ...i, done: !i.done } : i,
                  ),
                },
          ),
        }))
      },
    }),
    {
      name: 'noteflow-storage',
      skipHydration: true,
      storage: notesPersistStorage,
      partialize: (state) => ({
        notes: state.notes,
        checklists: state.checklists,
        ideas: state.ideas,
      }),
      version: 3,
      migrate: (persisted) => {
        if (!persisted) return initialState
        const state = persisted as PersistedNotesState & {
          notes?: Array<Note & { archived?: boolean }>
        }
        return {
          ...initialState,
          ...state,
          notes: (state.notes ?? []).map((note) => {
            const { archived: _archived, ...rest } = note as Note & { archived?: boolean }
            return rest
          }),
          ideas: (state.ideas ?? []).map((idea) => ({
            ...idea,
            backgroundColor: idea.backgroundColor ?? DEFAULT_IDEA_COLOR,
          })),
        }
      },
    },
  ),
)

export const useActiveNotes = (): Note[] => {
  const notes = useNotesStore((state) => state.notes)
  return useMemo(() => notes, [notes])
}

export const isChecklistFullyComplete = (checklistId: string): boolean => {
  const checklist = useNotesStore.getState().checklists.find((item) => item.id === checklistId)
  if (!checklist || checklist.items.length === 0) return false
  return checklist.items.every((item) => item.done)
}
