import { API_BASE_URL } from '@/constants/api'
import { DEFAULT_IDEA_COLOR } from '@/constants/ideaColors'
import { getAuthToken } from '@/lib/authStorage'
import type { ChecklistItem, ChecklistNote } from '@/types/checklist'
import type { IdeaNote } from '@/types/idea'
import type { Note } from '@/types/note'

const BASE_URL = API_BASE_URL || 'http://localhost:3000/api'

export type ApiChecklistItem = {
  id: string
  text: string
  is_completed: boolean
}

export type ApiNote = {
  id: string
  title: string
  content: string | null
  type: 'note' | 'checklist' | 'idea'
  color: string | null
  created_at: string
  updated_at: string
  items?: ApiChecklistItem[] | null
  tags?: string[] | null
}

export type CreateNoteInput = {
  id?: string
  title: string
  type: 'note' | 'checklist' | 'idea'
  content?: string
  color?: string
  tags?: string[]
  items?: Array<{ id?: string; text: string; is_completed?: boolean }>
}

export type UpdateNoteInput = {
  title?: string
  content?: string
  color?: string
  tags?: string[]
  items?: Array<{ id?: string; text: string; is_completed?: boolean }>
}

export type AuthResponse = {
  token: string
  user: { id: string; email: string }
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getAuthToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers })
  if (!res.ok) {
    const body = await res.text()
    throw new Error(body || `Error HTTP ${res.status}`)
  }
  if (res.status === 204) {
    return undefined as T
  }
  return res.json() as Promise<T>
}

export async function registerUser(email: string, password: string): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export async function getNotes(): Promise<ApiNote[]> {
  return apiFetch<ApiNote[]>('/notes')
}

export async function createNote(data: CreateNoteInput): Promise<ApiNote> {
  return apiFetch<ApiNote>('/notes', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function updateNote(id: string, data: UpdateNoteInput): Promise<ApiNote> {
  return apiFetch<ApiNote>(`/notes/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export async function deleteNote(id: string): Promise<void> {
  await apiFetch<void>(`/notes/${id}`, { method: 'DELETE' })
}

export async function patchChecklistItem(
  itemId: string,
  data: { text?: string; is_completed?: boolean },
): Promise<void> {
  await apiFetch(`/checklist-items/${itemId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export function mapApiNotesToStore(apiNotes: ApiNote[]): {
  notes: Note[]
  checklists: ChecklistNote[]
  ideas: IdeaNote[]
} {
  const notes: Note[] = []
  const checklists: ChecklistNote[] = []
  const ideas: IdeaNote[] = []

  for (const row of apiNotes) {
    if (row.type === 'note') {
      notes.push({
        id: row.id,
        title: row.title,
        body: row.content ?? '',
        updatedAt: row.updated_at,
      })
      continue
    }

    if (row.type === 'checklist') {
      const rawItems = Array.isArray(row.items) ? row.items : []
      const items: ChecklistItem[] = rawItems.map((item) => ({
        id: item.id,
        label: item.text,
        done: item.is_completed,
      }))
      checklists.push({
        id: row.id,
        title: row.title,
        items,
        updatedAt: row.updated_at,
      })
      continue
    }

    if (row.type === 'idea') {
      ideas.push({
        id: row.id,
        content: row.content ?? '',
        tags: Array.isArray(row.tags) ? row.tags.filter(Boolean) : [],
        backgroundColor: row.color ?? DEFAULT_IDEA_COLOR,
        createdAt: row.created_at,
      })
    }
  }

  return { notes, checklists, ideas }
}

export function ideaTitleFromContent(content: string): string {
  const trimmed = content.trim()
  if (trimmed.length >= 3) return trimmed.slice(0, 255)
  return 'Idea'
}
