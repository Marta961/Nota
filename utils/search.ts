/** Filtra una colección por texto en tiempo real (insensible a mayúsculas). */
export const filterByQuery = <T>(
  items: T[],
  query: string,
  getSearchText: (item: T) => string,
): T[] => {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return items
  return items.filter((item) => getSearchText(item).toLowerCase().includes(normalized))
}
