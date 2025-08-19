import React, { useMemo, useState } from 'react'
import { View, Text, TextInput, StyleSheet, FlatList, TouchableOpacity } from 'react-native'
import Animated, { FadeInDown, Layout } from 'react-native-reanimated'
import RequireRole from '@/src/components/RequireRole'

interface Beneficiario {
  id: string
  documento: string
  nombre: string
  telefono?: string
}

const MOCK_DATA: Beneficiario[] = [
  { id: '1', documento: '12345678', nombre: 'Juan Pérez', telefono: '3001234567' },
  { id: '2', documento: '87654321', nombre: 'María López', telefono: '3019876543' },
  { id: '3', documento: '11223344', nombre: 'Carlos Gómez' },
]

export default function BeneficiariosScreen() {
  const [query, setQuery] = useState('')

  const data = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return MOCK_DATA
    return MOCK_DATA.filter(
      b => b.nombre.toLowerCase().includes(q) || b.documento.includes(q)
    )
  }, [query])

  const renderItem = ({ item }: { item: Beneficiario }) => (
    <Animated.View
      entering={FadeInDown.springify().mass(0.6)}
      layout={Layout.springify()}
      style={styles.card}
    >
      <Text style={styles.name}>{item.nombre}</Text>
      <Text style={styles.meta}>Documento: {item.documento}</Text>
      {item.telefono ? <Text style={styles.meta}>Tel: {item.telefono}</Text> : null}
      <View style={styles.row}>
        <TouchableOpacity style={styles.btnPrimary}>
          <Text style={styles.btnText}>Ver</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnSecondary}>
          <Text style={styles.btnText}>Editar</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  )

  return (
    <RequireRole role={["admin", "profesor", "cajero", "servicios", "registro"]}>
      <View style={styles.container}>
        <Text style={styles.title}>Beneficiarios</Text>
        <TextInput
          placeholder="Buscar por nombre o documento"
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