import { z } from 'zod'
import { getUserFromRequest, unauthorizedResponse } from '@/lib/auth'
import { query } from '@/lib/db'
import { internalErrorResponse, jsonResponse } from '@/lib/http'

const noteSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(3),
  type: z.enum(['note', 'checklist', 'idea']),
  content: z.string().optional(),
  color: z.string().optional(),
  tags: z.array(z.string().min(1)).optional(),
  items: z
    .array(
      z.object({
        id: z.string().uuid().optional(),
        text: z.string().min(1),
        is_completed: z.boolean().optional(),
      }),
    )
    .optional(),
})

const NOTES_WITH_RELATIONS = `
  SELECT
    n.*,
    COALESCE(
      json_agg(DISTINCT jsonb_build_object(
        'id', ci.id,
        'text', ci.text,
        'is_completed', ci.is_completed
      )) FILTER (WHERE ci.id IS NOT NULL),
      '[]'::json
    ) AS items,
    COALESCE(
      json_agg(DISTINCT nt.tag) FILTER (WHERE nt.id IS NOT NULL),
      '[]'::json
    ) AS tags
  FROM notes n
  LEFT JOIN checklist_items ci ON n.id = ci.note_id
  LEFT JOIN note_tags nt ON n.id = nt.note_id
  WHERE n.user_id = $1
  GROUP BY n.id
  ORDER BY n.created_at DESC
`

export async function GET(request: Request) {
  const user = getUserFromRequest(request)
  if (!user) return unauthorizedResponse()

  try {
    const notes = await query(NOTES_WITH_RELATIONS, [user.userId])
    return jsonResponse(notes)
  } catch {
    return internalErrorResponse()
  }
}

export async function POST(request: Request) {
  const user = getUserFromRequest(request)
  if (!user) return unauthorizedResponse()

  try {
    const body = await request.json()
    const result = noteSchema.safeParse(body)
    if (!result.success) {
      return jsonResponse({ errors: result.error.issues }, 400)
    }

    const { id, title, type, content, color, tags, items } = result.data
    const [note] = id
      ? await query(
          `INSERT INTO notes (id, user_id, title, type, content, color)
           VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
          [id, user.userId, title, type, content ?? null, color ?? null],
        )
      : await query(
          `INSERT INTO notes (user_id, title, type, content, color)
           VALUES ($1, $2, $3, $4, $5) RETURNING *`,
          [user.userId, title, type, content ?? null, color ?? null],
        )

    const noteId = (note as { id: string }).id

    if (tags?.length) {
      for (const tag of tags) {
        await query('INSERT INTO note_tags (note_id, tag) VALUES ($1, $2)', [noteId, tag])
      }
    }

    if (items?.length) {
      for (const item of items) {
        if (item.id) {
          await query(
            `INSERT INTO checklist_items (id, note_id, text, is_completed)
             VALUES ($1, $2, $3, $4)`,
            [item.id, noteId, item.text, item.is_completed ?? false],
          )
        } else {
          await query(
            `INSERT INTO checklist_items (note_id, text, is_completed) VALUES ($1, $2, $3)`,
            [noteId, item.text, item.is_completed ?? false],
          )
        }
      }
    }

    return jsonResponse(note, 201)
  } catch {
    return internalErrorResponse()
  }
}
