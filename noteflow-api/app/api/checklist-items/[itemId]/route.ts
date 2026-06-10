import { z } from 'zod'
import { getUserFromRequest, unauthorizedResponse } from '@/lib/auth'
import { query } from '@/lib/db'
import { emptyResponse, internalErrorResponse, jsonResponse } from '@/lib/http'

const patchSchema = z.object({
  text: z.string().min(1).optional(),
  is_completed: z.boolean().optional(),
})

async function getOwnedItem(itemId: string, userId: string) {
  const [row] = await query<{ id: string; note_id: string }>(
    `SELECT ci.id, ci.note_id
     FROM checklist_items ci
     INNER JOIN notes n ON n.id = ci.note_id
     WHERE ci.id = $1 AND n.user_id = $2`,
    [itemId, userId],
  )
  return row
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ itemId: string }> },
) {
  const user = getUserFromRequest(request)
  if (!user) return unauthorizedResponse()

  try {
    const { itemId } = await params
    const item = await getOwnedItem(itemId, user.userId)
    if (!item) {
      return jsonResponse({ error: 'Tarea no encontrada' }, 404)
    }

    const body = await request.json()
    const result = patchSchema.safeParse(body)
    if (!result.success) {
      return jsonResponse({ errors: result.error.issues }, 400)
    }

    const { text, is_completed } = result.data
    const [updated] = await query(
      `UPDATE checklist_items
       SET text = COALESCE($1, text),
           is_completed = COALESCE($2, is_completed)
       WHERE id = $3
       RETURNING *`,
      [text ?? null, is_completed ?? null, itemId],
    )

    await query('UPDATE notes SET updated_at = NOW() WHERE id = $1', [item.note_id])
    return jsonResponse(updated)
  } catch {
    return internalErrorResponse()
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ itemId: string }> },
) {
  const user = getUserFromRequest(request)
  if (!user) return unauthorizedResponse()

  try {
    const { itemId } = await params
    const item = await getOwnedItem(itemId, user.userId)
    if (!item) {
      return jsonResponse({ error: 'Tarea no encontrada' }, 404)
    }

    await query('DELETE FROM checklist_items WHERE id = $1', [itemId])
    await query('UPDATE notes SET updated_at = NOW() WHERE id = $1', [item.note_id])
    return emptyResponse(204)
  } catch {
    return internalErrorResponse()
  }
}
