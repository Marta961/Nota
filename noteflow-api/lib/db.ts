import { Pool } from '@neondatabase/serverless'

const connectionString = process.env.DATABASE_URL

const pool = connectionString ? new Pool({ connectionString }) : null

export async function query<T = unknown>(text: string, params: unknown[] = []): Promise<T[]> {
  if (!pool) {
    throw new Error('DATABASE_URL no configurada')
  }
  const result = await pool.query(text, params)
  return result.rows as T[]
}
