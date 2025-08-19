import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import RequireRole from '@/src/components/RequireRole'

export default function ExploreScreen() {
  return (
    <RequireRole role={["admin", "profesor", "cajero"]}>
      <View style={styles.container}>
        <Animated.Text entering={FadeIn.duration(300)} style={styles.title}>
          Área de gestión
        </Animated.Text>
        <Text style={styles.subtitle}>Sección protegida por rol</Text>
      </View>
    </RequireRole>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  title: { fontSize: 22, fontWeight: '600' },
  subtitle: { fontSize: 14, color: '#666', marginTop: 8 },
})
