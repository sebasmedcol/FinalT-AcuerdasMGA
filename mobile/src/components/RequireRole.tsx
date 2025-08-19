import React from 'react'
import { View, Text } from 'react-native'
import { useAuth, UserRole } from '@/src/context/AuthContext'

interface Props {
  role?: UserRole | UserRole[]
  fallback?: React.ReactNode
  children: React.ReactNode
}

export default function RequireRole({ role, fallback, children }: Props) {
  const { hasRole } = useAuth()

  if (!role) return <>{children}</>

  const roles = Array.isArray(role) ? role : [role]

  if (!hasRole(...roles)) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
        {fallback ?? <Text>No autorizado</Text>}
      </View>
    )
  }

  return <>{children}</>
}