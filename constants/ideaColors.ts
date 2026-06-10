export const IDEA_COLOR_OPTIONS = [
  '#eef2ff',
  '#fef3c7',
  '#dcfce7',
  '#fce7f3',
  '#e0f2fe',
] as const

export type IdeaColor = (typeof IDEA_COLOR_OPTIONS)[number]

export const DEFAULT_IDEA_COLOR: IdeaColor = IDEA_COLOR_OPTIONS[0]
