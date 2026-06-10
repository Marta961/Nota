/** Tipos de contenido soportados en NoteFlow. */
export const CONTENT_TYPES = {
  note: 'note',
  checklist: 'checklist',
  idea: 'idea',
} as const

export type ContentType = (typeof CONTENT_TYPES)[keyof typeof CONTENT_TYPES]

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  note: 'Nota',
  checklist: 'Lista de tareas',
  idea: 'Idea',
}

/** Parámetro de query para app/nueva-note.tsx */
export const NEW_CONTENT_PARAM = 'type' as const

/** ID del contenido a editar en app/nueva-note.tsx (modo edición). */
export const EDIT_NOTE_PARAM = 'editId' as const
