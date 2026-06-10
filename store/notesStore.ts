import { isCloudSyncEnabled } from '@/constants/api'
import * as cloudStore from '@/store/notesStore.cloud'
import * as localStore from '@/store/notesStore.local'

export type { NotesStore } from '@/store/notesStore.local'

const activeStore = isCloudSyncEnabled ? cloudStore : localStore

export const useNotesStore = activeStore.useNotesStore
export const useActiveNotes = activeStore.useActiveNotes
export const selectActiveNotes = activeStore.selectActiveNotes
export const isChecklistFullyComplete = activeStore.isChecklistFullyComplete
