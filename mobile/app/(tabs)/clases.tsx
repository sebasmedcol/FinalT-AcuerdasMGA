import React, { useMemo, useState } from 'react'
import { View, Text, TextInput, StyleSheet, FlatList, TouchableOpacity } from 'react-native'
import Animated, { FadeInDown, Layout } from 'react-native-reanimated'
import RequireRole from '@/src/components/RequireRole'

interface Clase {
  id: string
  profesor: string
  curso: string
  fecha: string // ISO o legible
}

const MOCK_DATA: Clase[] = [
  { id: '1', profesor: 'Carlos Ruiz', curso: 'Guitarra Básica', fecha: '2025-08-20 10:00' },
  { id: '2', profesor: 'Elena Mora', curso: 'Piano Intermedio', fecha: '2025-08-21 14:00' },
  { id: '3', profesor: 'Miguel Soto', curso: 'Batería para principiantes', fecha: '2025-08-22 09:00' },
]

export default function ClasesScreen() {
  const [query, setQuery] = useState('')

  const data = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return MOCK_DATA
    return MOCK_DATA.filter(
      b => b.profesor.toLowerCase().includes(q) || b.curso.toLowerCase().includes(q)
    )
  }, [query])

  const renderItem = ({ item }: { item: Clase }) => (
    <Animated.View
      entering={FadeInDown.springify().mass(0.6)}
      layout={Layout.springify()}
      style={styles.card}
    >
      <Text style={styles.name}>{item.curso}</Text>
      <Text style={styles.meta}>Profesor: {item.profesor}</Text>
      <Text style={styles.meta}>Fecha: {item.fecha}</Text>
      <View style={styles.row}>
        <TouchableOpacity style={styles.btnPrimary}>
          <Text style={styles.btnText}>Tomar asistencia</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnSecondary}>
          <Text style={styles.btnText}>Reprogramar</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  )

  return (
    <RequireRole role={["admin", "profesor", "servicios"]}>
      <View style={styles.container}>
        <Text style={styles.title}>Clases</Text>
        <TextInput
          placeholder="Buscar por profesor o curso"
          placeholderTextColor="#999"
          value={query}
          onChangeText={setQuery}
          style={styles.input}
        />
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      </View>
    </RequireRole>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  name: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  meta: { fontSize: 13, color: '#666' },
  row: { flexDirection: 'row', gap: 8, marginTop: 12 },
  btnPrimary: { flex: 1, backgroundColor: '#10b981', padding: 10, borderRadius: 8, alignItems: 'center' },
  btnSecondary: { flex: 1, backgroundColor: '#3b82f6', padding: 10, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '600' },
})