import { create } from 'zustand'
import { loginUser, registerUser } from '@/lib/api'
import { clearAuthToken, getAuthToken, setAuthToken } from '@/lib/authStorage'

interface AuthStore {
  token: string | null
  email: string | null
  isReady: boolean
  error: string | null
  initialize: () => Promise<void>
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  clearError: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  token: null,
  email: null,
  isReady: false,
  error: null,

  initialize: async () => {
    const token = await getAuthToken()
    set({ token, isReady: true })
  },

  login: async (email, password) => {
    set({ error: null })
    const { token, user } = await loginUser(email, password)
    await setAuthToken(token)
    set({ token, email: user.email })
  },

  register: async (email, password) => {
    set({ error: null })
    const { token, user } = await registerUser(email, password)
    await setAuthToken(token)
    set({ token, email: user.email })
  },

  logout: async () => {
    await clearAuthToken()
    set({ token: null, email: null })
  },

  clearError: () => set({ error: null }),
}))

export const useIsAuthenticated = (): boolean => {
  return useAuthStore((state) => Boolean(state.token))
}
