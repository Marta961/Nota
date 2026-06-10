import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { signToken } from '@/lib/auth'
import { query } from '@/lib/db'
import { internalErrorResponse, jsonResponse } from '@/lib/http'

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const result = registerSchema.safeParse(body)
    if (!result.success) {
      return jsonResponse({ errors: result.error.issues }, 400)
    }

    const { email, password } = result.data
    const passwordHash = await bcrypt.hash(password, 10)

    const [user] = await query<{ id: string; email: string }>(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
      [email.toLowerCase(), passwordHash],
    )

    const token = signToken({ userId: user.id, email: user.email })
    return jsonResponse({ token, user: { id: user.id, email: user.email } }, 201)
  } catch (error) {
    if (error instanceof Error && error.message.includes('duplicate key')) {
      return jsonResponse({ error: 'El email ya está registrado' }, 400)
    }
    return internalErrorResponse()
  }
}
