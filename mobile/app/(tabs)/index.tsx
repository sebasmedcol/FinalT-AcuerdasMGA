import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'
import { useAuth } from '@/src/context/AuthContext'

export default function HomeScreen() {
  const { user } = useAuth()
  return (
    <View style={styles.container}>
      <Animated.View entering={FadeInDown.springify().mass(0.5)}>
        <Text style={styles.title}>Bienvenido{user ? `, ${user.name}` : ''}</Text>
        <Text style={styles.subtitle}>Versión móvil</Text>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  title: { fontSize: 24, fontWeight: '600' },
  subtitle: { fontSize: 16, color: '#666', marginTop: 8 },
})
