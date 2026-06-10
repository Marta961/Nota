import { z } from 'zod'
import { IDEA_COLOR_OPTIONS } from '@/constants/ideaColors'

export const noteSchema = z.object({
  title: z.string().min(3, 'El título debe tener al menos 3 caracteres'),
  content: z.string().min(1, 'El contenido no puede estar vacío'),
})

export const checklistItemSchema = z.object({
  label: z.string().min(1, 'La tarea no puede estar vacía'),
})

export const checklistSchema = z.object({
  title: z.string().min(3, 'El título debe tener al menos 3 caracteres'),
  items: z
    .array(checklistItemSchema)
    .min(1, 'Añade al menos una tarea'),
})

export const ideaSchema = z.object({
  content: z.string().min(1, 'El contenido no puede estar vacío'),
  backgroundColor: z.enum(IDEA_COLOR_OPTIONS, {
    message: 'Selecciona un color de fondo',
  }),
  tags: z.string().optional(),
})

export type NoteFormValues = z.infer<typeof noteSchema>
export type ChecklistFormValues = z.infer<typeof checklistSchema>
export type IdeaFormValues = z.infer<typeof ideaSchema>

/** Convierte errores de Zod en un mapa campo → mensaje. */
export const zodFieldErrors = (error: z.ZodError): Record<string, string> => {
  const out: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join('.') : 'form'
    if (!out[key]) {
      out[key] = issue.message
    }
  }
  return out
}
