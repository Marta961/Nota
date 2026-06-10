import 'react-native-reanimated'
import { Stack } from 'expo-router'
import { useColorScheme } from 'react-native'
import { darkTheme, lightTheme } from '@/constants/theme'
import { StatusBar } from 'expo-status-bar'
import { HydrationGate } from '@/components/HydrationGate'

export default function RootLayout() {
  const scheme = useColorScheme()
  const theme = scheme === 'dark' ? darkTheme : lightTheme

  return (
    <HydrationGate>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.background },
          headerTintColor: theme.text,
          contentStyle: { backgroundColor: theme.background },
        }}
      >
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="nueva-note"
          options={{
            presentation: 'modal',
            title: 'Nuevo contenido',
            headerShown: true,
          }}
        />
      </Stack>
    </HydrationGate>
  )
}
