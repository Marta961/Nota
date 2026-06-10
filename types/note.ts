/** Nota de texto (pestaña Notas / carpeta notas). */
export interface TextNote {
  id: string
  title: string
  body: string
  updatedAt: string
}

/** Alias histórico; preferir {@link TextNote}. */
export type Note = TextNote
