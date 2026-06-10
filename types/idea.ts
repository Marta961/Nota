/** Nota rápida con etiquetas (pestaña Ideas / carpeta ideas). */
export interface IdeaNote {
  id: string
  content: string
  tags: string[]
  backgroundColor: string
  createdAt: string
}

/** Alias histórico; preferir {@link IdeaNote}. */
export type Idea = IdeaNote
