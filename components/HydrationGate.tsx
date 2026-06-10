import { useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'
import { router, usePathname } from 'expo-router'
import type { AppTheme } from '@/constants/theme'
import { useAppTheme } from '@/hooks/useAppTheme'
import { useAuthStore, useIsAuthenticated } from '@/store/authStore'
import { useNotesStore } from '@/store/notesStore'

type HydrationGateProps = {
  children: React.ReactNode
}

/**
 * Inicializa auth, carga notas desde la API y redirige a login si no hay token.
 */
export function HydrationGate({ children }: HydrationGateProps) {
  const theme = useAppTheme()
  const styles = useMemo(() => createStyles(theme), [theme])
  const pathname = usePathname()
  const isAuthenticated = useIsAuthenticated()
  const authReady = useAuthStore((state) => state.isReady)
  const initializeAuth = useAuthStore((state) => state.initialize)
  const fetchNotes = useNotesStore((state) => state.fetchNotes)
  const isLoading = useNotesStore((state) => state.isLoading)
  const [dataReady, setDataReady] = useState(false)

  useEffect(() => {
    void initializeAuth()
  }, [initializeAuth])

  useEffect(() => {
    if (!authReady) return

    if (!isAuthenticated) {
      setDataReady(true)
      if (pathname !== '/login') {
        router.replace('/login' as never)
      }
      return
    }

    setDataReady(false)
    void fetchNotes().finally(() => {
      setDataReady(true)
      if (pathname === '/login') {
        router.replace('/notas' as never)
      }
    })
  }, [authReady, fetchNotes, isAuthenticated])

  const showLoader = !authReady || !dataReady || (isAuthenticated && isLoading)

  if (showLoader) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={styles.label}>Cargando tus notas…</Text>
      </View>
    )
  }

  return <>{children}</>
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.background,
      gap: 12,
    },
    label: {
      fontSize: 14,
      color: theme.textMuted,
    },
  })
