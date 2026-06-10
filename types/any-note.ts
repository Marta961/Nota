import type { ChecklistNote } from './checklist'
import type { IdeaNote } from './idea'
import type { TextNote } from './note'

/** Unión de todos los tipos de contenido en NoteFlow. */
export type AnyNote = TextNote | ChecklistNote | IdeaNote

/** `'items' in note` es true solo para {@link ChecklistNote}. */
export function isChecklistNote(note: AnyNote): note is ChecklistNote {
  return 'items' in note
}

/** `'tags' in note` es true solo para {@link IdeaNote}. */
export function isIdeaNote(note: AnyNote): note is IdeaNote {
  return 'tags' in note
}

/** `'body' in note` es true solo para {@link TextNote}. */
export function isTextNote(note: AnyNote): note is TextNote {
  return 'body' in note
}
