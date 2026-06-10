import { Stack } from 'expo-router'
import { AddContentButton } from '@/components/AddContentButton'
import { CONTENT_TYPES } from '@/constants/content'

export default function ChecklistsStackLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: 'Tareas',
          headerRight: () => <AddContentButton type={CONTENT_TYPES.checklist} />,
        }}
      />
      <Stack.Screen name="[id]" options={{ title: 'Detalle de tareas' }} />
    </Stack>
  )
}
