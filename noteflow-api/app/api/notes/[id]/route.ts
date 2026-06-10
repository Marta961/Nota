import { z } from 'zod'
import { getUserFromRequest, unauthorizedResponse } from '@/lib/auth'
import { query } from '@/lib/db'
import { emptyResponse, internalErrorResponse, jsonResponse } from '@/lib/http'

const patchSchema = z.object({
  title: z.string().min(3).optional(),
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

type NoteRow = { id: string; user_id: string }

async function getOwnedNote(id: string, userId: string): Promise<NoteRow | undefined> {
  const [note] = await query<NoteRow>(
    'SELECT id, user_id FROM notes WHERE id = $1 AND user_id = $2',
    [id, userId],
  )
  return note
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = getUserFromRequest(request)
  if (!user) return unauthorizedResponse()

  try {
    const { id } = await params
    const [note] = await query(
      `SELECT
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
      WHERE n.id = $1 AND n.user_id = $2
      GROUP BY n.id`,
      [id, user.userId],
    )

    if (!note) {
      return jsonResponse({ error: 'Nota no encontrada' }, 404)
    }

    return jsonResponse(note)
  } catch {
    return internalErrorResponse()
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = getUserFromRequest(request)
  if (!user) return unauthorizedResponse()

  try {
    const { id } = await params
    const owned = await getOwnedNote(id, user.userId)
    if (!owned) {
      return jsonResponse({ error: 'Nota no encontrada' }, 404)
    }

    const body = await request.json()
    const result = patchSchema.safeParse(body)
    if (!result.success) {
      return jsonResponse({ errors: result.error.issues }, 400)
    }

    const { title, content, color, tags, items } = result.data
    const [note] = await query(
      `UPDATE notes
       SET title = COALESCE($1, title),
           content = COALESCE($2, content),
           color = COALESCE($3, color),
           updated_at = NOW()
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [title ?? null, content ?? null, color ?? null, id, user.userId],
    )

    if (tags !== undefined) {
      await query('DELETE FROM note_tags WHERE note_id = $1', [id])
      for (const tag of tags) {
        await query('INSERT INTO note_tags (note_id, tag) VALUES ($1, $2)', [id, tag])
      }
    }

    if (items !== undefined) {
      await query('DELETE FROM checklist_items WHERE note_id = $1', [id])
      for (const item of items) {
        if (item.id) {
          await query(
            `INSERT INTO checklist_items (id, note_id, text, is_completed)
             VALUES ($1, $2, $3, $4)`,
            [item.id, id, item.text, item.is_completed ?? false],
          )
        } else {
          await query(
            `INSERT INTO checklist_items (note_id, text, is_completed) VALUES ($1, $2, $3)`,
            [id, item.text, item.is_completed ?? false],
          )
        }
      }
    }

    return jsonResponse(note)
  } catch {
    return internalErrorResponse()
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = getUserFromRequest(request)
  if (!user) return unauthorizedResponse()

  try {
    const { id } = await params
    const owned = await getOwnedNote(id, user.userId)
    if (!owned) {
      return jsonResponse({ error: 'Nota no encontrada' }, 404)
    }

    await query('DELETE FROM notes WHERE id = $1 AND user_id = $2', [id, user.userId])
    return emptyResponse(204)
  } catch {
    return internalErrorResponse()
  }
}
