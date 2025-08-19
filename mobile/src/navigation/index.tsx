import React from 'react'
import { View, ActivityIndicator } from 'react-native'
import { useAuth } from '@/src/context/AuthContext'
import { Tabs } from 'expo-router'

export default function RootNavigator() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator />
      </View>
    )
  }

  // Si no hay usuario autenticado, mostramos el stack/pantallas de auth (en este template usaremos una ruta auth)
  // En expo-router, esto se gestionará por segmentos. Aquí dejamos un placeholder si se decide usarlo.
  return <Tabs />
}