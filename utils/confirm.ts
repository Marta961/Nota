import { Alert, Platform } from 'react-native'

/** Confirmación destructiva; en web usa `window.confirm` (Alert.alert no es fiable). */
export const confirmDestructive = (title: string, message: string): Promise<boolean> => {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return Promise.resolve(false)
    return Promise.resolve(window.confirm(`${title}\n\n${message}`))
  }

  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
      { text: 'Eliminar', style: 'destructive', onPress: () => resolve(true) },
    ])
  })
}
