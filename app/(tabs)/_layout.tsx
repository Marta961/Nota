import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useColorScheme } from 'react-native'
import type { ComponentProps } from 'react'
import { darkTheme, lightTheme } from '@/constants/theme'
import { TAB_LABELS, TAB_ROUTES } from '@/constants/tabs'

type IoniconName = ComponentProps<typeof Ionicons>['name']

const TAB_ICONS: Record<
  (typeof TAB_ROUTES)[keyof typeof TAB_ROUTES],
  { focused: IoniconName; default: IoniconName }
> = {
  notas: { focused: 'reader', default: 'reader-outline' },
  checklists: { focused: 'checkbox', default: 'checkbox-outline' },
  ideas: { focused: 'sparkles', default: 'sparkles-outline' },
}

export default function TabsLayout() {
  const scheme = useColorScheme()
  const theme = scheme === 'dark' ? darkTheme : lightTheme

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarPosition: 'top',
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.tabInactive,
        tabBarStyle: {
          backgroundColor: theme.tabBar,
          borderBottomColor: theme.tabBarBorder,
          borderBottomWidth: 1,
          borderTopWidth: 0,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.text,
        headerTitleStyle: { color: theme.text },
      }}
    >
      <Tabs.Screen name="index" options={{ href: null }} />

      <Tabs.Screen
        name={TAB_ROUTES.notas}
        options={{
          title: TAB_LABELS.notas,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? TAB_ICONS.notas.focused : TAB_ICONS.notas.default}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name={TAB_ROUTES.checklists}
        options={{
          headerShown: false,
          title: TAB_LABELS.checklists,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? TAB_ICONS.checklists.focused : TAB_ICONS.checklists.default}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name={TAB_ROUTES.ideas}
        options={{
          headerShown: false,
          title: TAB_LABELS.ideas,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? TAB_ICONS.ideas.focused : TAB_ICONS.ideas.default}
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  )
}
