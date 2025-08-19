import React, { useMemo, useState } from 'react'
import { View, Text, TextInput, StyleSheet, FlatList, TouchableOpacity } from 'react-native'
import Animated, { FadeInDown, Layout } from 'react-native-reanimated'
import RequireRole from '@/src/components/RequireRole'

interface Profesor {
  id: string
  nombre: string
  instrumento: string
  disponible?: boolean
}

const MOCK_DATA: Profesor[] = [
  { id: '1', nombre: 'Carlos Ruiz', instrumento: 'Guitarra', disponible: true },
  { id: '2', nombre: 'Elena Mora', instrumento: 'Piano', disponible: false },
  { id: '3', nombre: 'Miguel Soto', instrumento: 'Batería', disponible: true },
]

export default function ProfesoresScreen() {
  const [query, setQuery] = useState('')

  const data = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return MOCK_DATA
    return MOCK_DATA.filter(
      b => b.nombre.toLowerCase().includes(q) || b.instrumento.toLowerCase().includes(q)
    )
  }, [query])

  const renderItem = ({ item }: { item: Profesor }) => (
    <Animated.View
      entering={FadeInDown.springify().mass(0.6)}
      layout={Layout.springify()}
      style={styles.card}
    >
      <Text style={styles.name}>{item.nombre}</Text>
      <Text style={styles.meta}>Instrumento: {item.instrumento}</Text>
      <Text style={[styles.badge, { backgroundColor: item.disponible ? '#10b981' : '#ef4444' }]}>
        {item.disponible ? 'Disponible' : 'No disponible'}
      </Text>
      <View style={styles.row}>
        <TouchableOpacity style={styles.btnPrimary}>
          <Text style={styles.btnText}>Ver agenda</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnSecondary}>
          <Text style={styles.btnText}>Asignar</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  )

  return (
    <RequireRole role={["admin", "profesor", "servicios"]}>
      <View style={styles.container}>
        <Text style={styles.title}>Profesores</Text>
        <TextInput
          placeholder="Buscar por nombre o instrumento"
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
  badge: { color: '#fff', paddingVertical: 4, paddingHorizontal: 8, borderRadius: 999, alignSelf: 'flex-start', marginTop: 6, overflow: 'hidden' },
  btnPrimary: { flex: 1, backgroundColor: '#10b981', padding: 10, borderRadius: 8, alignItems: 'center' },
  btnSecondary: { flex: 1, backgroundColor: '#3b82f6', padding: 10, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '600' },
})