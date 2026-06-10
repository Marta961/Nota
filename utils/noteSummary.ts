import type { AnyNote } from '@/types/any-note'
import { isChecklistNote, isIdeaNote, isTextNote } from '@/types/any-note'
import { formatDateTime } from '@/utils/format'

export type NoteSummary = {
  title: string
  subtitle: string
  kind: 'text' | 'checklist' | 'idea'
}

/** Resume cualquier nota usando type guards en tiempo de ejecución. */
export const summarizeAnyNote = (note: AnyNote): NoteSummary => {
  if (isChecklistNote(note)) {
    const done = note.items.filter((item) => item.done).length
    const total = note.items.length
    return {
      title: note.title,
      subtitle: `${done}/${total} tareas · ${formatDateTime(note.updatedAt)}`,
      kind: 'checklist',
    }
  }

  if (isIdeaNote(note)) {
    const tags = note.tags.length > 0 ? note.tags.map((tag) => `#${tag}`).join(' ') : 'Sin etiquetas'
    return {
      title: note.content,
      subtitle: `${tags} · ${formatDateTime(note.createdAt)}`,
      kind: 'idea',
    }
  }

  if (isTextNote(note)) {
    return {
      title: note.title,
      subtitle: `${note.body || 'Sin contenido'} · ${formatDateTime(note.updatedAt)}`,
      kind: 'text',
    }
  }

  return {
    title: 'Contenido desconocido',
    subtitle: '',
    kind: 'text',
  }
}
