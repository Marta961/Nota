/** Normaliza parámetros de ruta de Expo Router (web puede devolver string[]). */
export const resolveRouteId = (id: string | string[] | undefined): string | undefined => {
  if (typeof id === 'string' && id.length > 0) return id
  if (Array.isArray(id) && typeof id[0] === 'string' && id[0].length > 0) return id[0]
  return undefined
}
