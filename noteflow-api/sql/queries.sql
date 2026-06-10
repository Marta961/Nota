-- Notas del usuario con items de checklist y tags agregados en JSON
-- LEFT JOIN: incluye notas aunque no tengan items ni tags (NULL en el lado derecho)
SELECT
  n.*,
  json_agg(DISTINCT ci.*) FILTER (WHERE ci.id IS NOT NULL) AS items,
  json_agg(DISTINCT nt.tag) FILTER (WHERE nt.id IS NOT NULL) AS tags
FROM notes n
LEFT JOIN checklist_items ci ON n.id = ci.note_id
LEFT JOIN note_tags nt ON n.id = nt.note_id
WHERE n.user_id = $1
GROUP BY n.id
ORDER BY n.created_at DESC;

-- INNER JOIN (alternativa): solo filas con coincidencia en ambas tablas.
-- Útil si quisieras listar solo notas que tengan al menos un checklist item:
-- SELECT n.*, ci.*
-- FROM notes n
-- INNER JOIN checklist_items ci ON n.id = ci.note_id
-- WHERE n.user_id = $1;
