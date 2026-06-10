import { z } from 'zod'
import { getUserFromRequest, unauthorizedResponse } from '@/lib/auth'
import { query } from '@/lib/db'
import { internalErrorResponse, jsonResponse } from '@/lib/http'

const itemSchema = z.object({
  id: z.string().uuid().optional(),
  text: z.string().min(1),
  is_completed: z.boolean().optional(),
})

async function getOwnedChecklistNote(noteId: string, userId: string) {
  const [note] = await query<{ id: string; type: string }>(
    `SELECT id, type FROM notes WHERE id = $1 AND user_id = $2`,
    [noteId, userId],
  )
  return note?.type === 'checklist' ? note : undefined
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = getUserFromRequest(request)
  if (!user) return unauthorizedResponse()

  try {
    const { id } = await params
    const note = await getOwnedChecklistNote(id, user.userId)
    if (!note) {
      return jsonResponse({ error: 'Lista no encontrada' }, 404)
    }

    const items = await query(
      'SELECT id, text, is_completed FROM checklist_items WHERE note_id = $1 ORDER BY id',
      [id],
    )
    return jsonResponse(items)
  } catch {
    return internalErrorResponse()
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = getUserFromRequest(request)
  if (!user) return unauthorizedResponse()

  try {
    const { id } = await params
    const note = await getOwnedChecklistNote(id, user.userId)
    if (!note) {
      return jsonResponse({ error: 'Lista no encontrada' }, 404)
    }

    const body = await request.json()
    const result = itemSchema.safeParse(body)
    if (!result.success) {
      return jsonResponse({ errors: result.error.issues }, 400)
    }

    const { id: itemId, text, is_completed } = result.data
    const [item] = itemId
      ? await query(
          `INSERT INTO checklist_items (id, note_id, text, is_completed)
           VALUES ($1, $2, $3, $4) RETURNING *`,
          [itemId, id, text, is_completed ?? false],
        )
      : await query(
          `INSERT INTO checklist_items (note_id, text, is_completed)
           VALUES ($1, $2, $3) RETURNING *`,
          [id, text, is_completed ?? false],
        )

    await query('UPDATE notes SET updated_at = NOW() WHERE id = $1', [id])
    return jsonResponse(item, 201)
  } catch {
    return internalErrorResponse()
  }
}
