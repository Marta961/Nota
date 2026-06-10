import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET ?? ''

export type AuthPayload = {
  userId: string
  email: string
}

export function signToken(payload: AuthPayload): string {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET no configurada')
  }
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

export function getUserFromRequest(request: Request): AuthPayload | null {
  if (!JWT_SECRET) return null
  const header = request.headers.get('Authorization')
  if (!header?.startsWith('Bearer ')) return null
  try {
    return jwt.verify(header.slice(7), JWT_SECRET) as AuthPayload
  } catch {
    return null
  }
}

export function unauthorizedResponse() {
  return Response.json({ error: 'No autorizado' }, { status: 401 })
}
