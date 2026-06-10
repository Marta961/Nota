import { Stack } from 'expo-router'
import { AddContentButton } from '@/components/AddContentButton'
import { CONTENT_TYPES } from '@/constants/content'

export default function IdeasStackLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: 'Ideas',
          headerRight: () => <AddContentButton type={CONTENT_TYPES.idea} />,
        }}
      />
      <Stack.Screen name="[id]" options={{ title: 'Detalle de idea' }} />
    </Stack>
  )
}
