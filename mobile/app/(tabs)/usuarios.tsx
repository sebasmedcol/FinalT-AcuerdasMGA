import React, { useMemo, useState } from 'react'
import { View, Text, TextInput, StyleSheet, FlatList, TouchableOpacity, Switch } from 'react-native'
import Animated, { FadeInDown, Layout } from 'react-native-reanimated'
import RequireRole from '@/src/components/RequireRole'

interface Usuario {
  id: string
  nombre: string
  email: string
  rol: 'admin' | 'profesor' | 'cajero' | 'servicios' | 'registro'
  activo?: boolean
}

const MOCK_DATA: Usuario[] = [
  { id: '1', nombre: 'Admin Master', email: 'admin@demo.com', rol: 'admin', activo: true },
  { id: '2', nombre: 'Profesor García', email: 'profe@demo.com', rol: 'profesor', activo: true },
  { id: '3', nombre: 'Cajero López', email: 'caja@demo.com', rol: 'cajero', activo: false },
  { id: '4', nombre: 'Servicios Martín', email: 'servicios@demo.com', rol: 'servicios', activo: true },
]

export default function UsuariosScreen() {
  const [query, setQuery] = useState('')

  const data = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return MOCK_DATA
    return MOCK_DATA.filter(
      b => b.nombre.toLowerCase().includes(q) || b.email.toLowerCase().includes(q) || b.rol.toLowerCase().includes(q)
    )
  }, [query])

  const renderItem = ({ item }: { item: Usuario }) => (
    <Animated.View
      entering={FadeInDown.springify().mass(0.6)}
      layout={Layout.springify()}
      style={styles.card}
    >
      <Text style={styles.name}>{item.nombre}</Text>
      <Text style={styles.meta}>{item.email} • Rol: {item.rol}</Text>
      <View style={[styles.row, { alignItems: 'center' }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={{ color: '#555' }}>Activo</Text>
          <Switch value={!!item.activo} onValueChange={() => {}} />
        </View>
        <View style={{ flex: 1 }} />
        <TouchableOpacity style={styles.btnSecondary}>
          <Text style={styles.btnText}>Editar</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  )

  return (
    <RequireRole role={["admin"]}>
      <View style={styles.container}>
        <Text style={styles.title}>Usuarios</Text>
        <TextInput
          placeholder="Buscar por nombre, email o rol"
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
  btnSecondary: { backgroundColor: '#3b82f6', padding: 10, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '600' },
})