/** Rutas de pestañas (carpetas en app/(tabs)/). */
export const TAB_ROUTES = {
  notas: 'notas',
  checklists: 'checklists',
  ideas: 'ideas',
} as const

export type TabRoute = (typeof TAB_ROUTES)[keyof typeof TAB_ROUTES]

export const TAB_LABELS: Record<TabRoute, string> = {
  notas: 'Notas',
  checklists: 'Tareas',
  ideas: 'Ideas',
}
