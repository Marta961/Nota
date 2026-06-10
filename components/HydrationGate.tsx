import { useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native'
import { usePathname, router } from 'expo-router'
import type { AppTheme } from '@/constants/theme'
import { isCloudSyncEnabled } from '@/constants/api'
import { useAppTheme } from '@/hooks/useAppTheme'
import { useAuthStore, useIsAuthenticated } from '@/store/authStore'
import { useNotesStore as useLocalNotesStore } from '@/store/notesStore.local'
import { useNotesStore } from '@/store/notesStore'

type HydrationGateProps = {
  children: React.ReactNode
}

function LocalHydrationGate({ children }: HydrationGateProps) {
  const theme = useAppTheme()
  const styles = useMemo(() => createStyles(theme), [theme])
  const [hydrated, setHydrated] = useState(Platform.OS === 'web')

  useEffect(() => {
    if (Platform.OS === 'web') {
      void useLocalNotesStore.persist.rehydrate()
      return
    }

    if (useLocalNotesStore.persist.hasHydrated()) {
      setHydrated(true)
      return
    }

    void useLocalNotesStore.persist.rehydrate()

    return useLocalNotesStore.persist.onFinishHydration(() => {
      setHydrated(true)
    })
  }, [])

  if (!hydrated) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={styles.label}>Cargando tus notas…</Text>
      </View>
    )
  }

  return <>{children}</>
}

function CloudHydrationGate({ children }: HydrationGateProps) {
  const theme = useAppTheme()
  const styles = useMemo(() => createStyles(theme), [theme])
  const pathname = usePathname()
  const isAuthenticated = useIsAuthenticated()
  const authReady = useAuthStore((state) => state.isReady)
  const initializeAuth = useAuthStore((state) => state.initialize)
  const fetchNotes = useNotesStore((state) => state.fetchNotes)
  const isLoading = useNotesStore((state) => state.isLoading)
  const [bootstrapped, setBootstrapped] = useState(false)

  useEffect(() => {
    void initializeAuth()
  }, [initializeAuth])

  useEffect(() => {
    if (!authReady) return

    if (!isAuthenticated) {
      setBootstrapped(true)
      return
    }

    setBootstrapped(false)
    void fetchNotes().finally(() => {
      setBootstrapped(true)
    })
  }, [authReady, fetchNotes, isAuthenticated])

  useEffect(() => {
    if (!authReady) return

    if (!isAuthenticated && pathname !== '/login') {
      router.replace('/login' as never)
      return
    }

    if (isAuthenticated && pathname === '/login') {
      router.replace('/notas' as never)
    }
  }, [authReady, isAuthenticated, pathname])

  const showOverlay = !authReady || !bootstrapped || (isAuthenticated && isLoading)

  return (
    <>
      {children}
      {showOverlay ? (
        <View style={[styles.container, styles.overlay]}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={styles.label}>Cargando tus notas…</Text>
        </View>
      ) : null}
    </>
  )
}

export function HydrationGate({ children }: HydrationGateProps) {
  if (isCloudSyncEnabled) {
    return <CloudHydrationGate>{children}</CloudHydrationGate>
  }
  return <LocalHydrationGate>{children}</LocalHydrationGate>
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
    overlay: {
      ...StyleSheet.absoluteFillObject,
      zIndex: 999,
    },
    label: {
      fontSize: 14,
      color: theme.textMuted,
    },
  })
