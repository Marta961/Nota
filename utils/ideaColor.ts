import {
  DEFAULT_IDEA_COLOR,
  IDEA_COLOR_OPTIONS,
  type IdeaColor,
} from '@/constants/ideaColors'

export { IDEA_COLOR_OPTIONS, DEFAULT_IDEA_COLOR, type IdeaColor }

/** Color guardado en la idea o, si falta, derivado del id (ideas antiguas). */
export const getIdeaBackgroundColor = (
  id: string,
  backgroundColor?: string,
): string => {
  if (backgroundColor && IDEA_COLOR_OPTIONS.includes(backgroundColor as IdeaColor)) {
    return backgroundColor
  }
  const index =
    [...id].reduce((acc, char) => acc + char.charCodeAt(0), 0) % IDEA_COLOR_OPTIONS.length
  return IDEA_COLOR_OPTIONS[index]
}
