/** Tarea dentro de un checklist (pestaña Tareas / carpeta checklists). */
export interface ChecklistItem {
  id: string
  label: string
  done: boolean
}

/** Lista de tareas. */
export interface ChecklistNote {
  id: string
  title: string
  items: ChecklistItem[]
  updatedAt: string
}

/** Alias histórico; preferir {@link ChecklistNote}. */
export type Checklist = ChecklistNote
