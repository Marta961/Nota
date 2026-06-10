import { Redirect } from 'expo-router'

/** Pestaña inicial al abrir la app. */
export default function TabsIndex() {
  return <Redirect href="/notas" />
}
