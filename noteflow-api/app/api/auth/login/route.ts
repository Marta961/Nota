import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { signToken } from '@/lib/auth'
import { query } from '@/lib/db'
import { internalErrorResponse, jsonResponse } from '@/lib/http'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const result = loginSchema.safeParse(body)
    if (!result.success) {
      return jsonResponse({ errors: result.error.issues }, 400)
    }

    const { email, password } = result.data
    const [user] = await query<{ id: string; email: string; password_hash: string }>(
      'SELECT id, email, password_hash FROM users WHERE email = $1',
      [email.toLowerCase()],
    )

    if (!user) {
      return jsonResponse({ error: 'Credenciales inválidas' }, 401)
    }

    const valid = await bcrypt.compare(password, user.password_hash)
    if (!valid) {
      return jsonResponse({ error: 'Credenciales inválidas' }, 401)
    }

    const token = signToken({ userId: user.id, email: user.email })
    return jsonResponse({ token, user: { id: user.id, email: user.email } })
  } catch {
    return internalErrorResponse()
  }
}
