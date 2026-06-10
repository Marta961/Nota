import AsyncStorage from '@react-native-async-storage/async-storage'
import { Platform } from 'react-native'
import { createJSONStorage, type StateStorage } from 'zustand/middleware'

const noopStorage: StateStorage = {
  getItem: async () => null,
  setItem: async () => undefined,
  removeItem: async () => undefined,
}

/** Evita fallos si AsyncStorage se evalúa sin `window` (export web en CI). */
export const notesPersistStorage = createJSONStorage(() => {
  if (Platform.OS === 'web' && typeof window === 'undefined') {
    return noopStorage
  }
  return AsyncStorage
})
