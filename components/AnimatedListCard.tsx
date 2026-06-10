import { Platform, View } from 'react-native'
import Animated, { FadeInDown, FadeOutLeft } from 'react-native-reanimated'

type AnimatedListCardProps = {
  children: React.ReactNode
}

export function AnimatedListCard({ children }: AnimatedListCardProps) {
  if (Platform.OS === 'web') {
    return <View>{children}</View>
  }

  return (
    <Animated.View entering={FadeInDown.duration(280)} exiting={FadeOutLeft.duration(200)}>
      {children}
    </Animated.View>
  )
}
