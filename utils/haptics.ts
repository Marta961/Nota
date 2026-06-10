import * as Haptics from 'expo-haptics'
import { Platform } from 'react-native'

const run = (fn: () => Promise<void>) => {
  if (Platform.OS === 'web') return
  void fn().catch(() => undefined)
}

export const hapticLight = () =>
  run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))

export const hapticSuccess = () =>
  run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))
