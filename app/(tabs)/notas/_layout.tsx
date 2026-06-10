import { Stack } from 'expo-router'
import { AddContentButton } from '@/components/AddContentButton'
import { CONTENT_TYPES } from '@/constants/content'

export default function NotasStackLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: 'Notas',
          headerRight: () => <AddContentButton type={CONTENT_TYPES.note} />,
        }}
      />
      <Stack.Screen name="[id]" options={{ title: 'Detalle de nota' }} />
    </Stack>
  )
}
