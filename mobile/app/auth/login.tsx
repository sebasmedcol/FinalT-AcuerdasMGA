import React, { useState } from 'react'
import { View, StyleSheet, Alert } from 'react-native'
import { Text, Button, TextInput, Card } from 'react-native-paper'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useAuth } from '@/src/context/AuthContext'
import { router } from 'expo-router'
import { authApi } from '@/src/services/api'

const schema = yup.object({
  email: yup.string().email('Email inválido').required('Email requerido'),
  password: yup.string().min(6, 'Mínimo 6 caracteres').required('Contraseña requerida'),
})

export default function LoginScreen() {
  const { login } = useAuth()
  const [loading, setLoading] = useState(false)

  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { email: '', password: '' }
  })

  const onSubmit = async (data: { email: string; password: string }) => {
    setLoading(true)
    try {
      const res = await authApi.login(data.email, data.password)
      // El backend retorna { success, token, usuario }
      if (res?.success && res?.usuario) {
        const backendUser = res.usuario
        const role = (backendUser?.rol?.nombre?.toLowerCase?.() || 'beneficiario') as any
        await login({
          id: backendUser._id || backendUser.id || 'unknown',
          name: backendUser.nombre || backendUser.nombres || backendUser.username || 'Usuario',
          email: backendUser.correo || data.email,
          role,
          permissions: [],
        })
        router.replace('/(tabs)')
      } else {
        Alert.alert('Error', res?.message || 'Credenciales incorrectas')
      }
    } catch (error: any) {
      const msg = error?.error || error?.message || 'Error iniciando sesión'
      Alert.alert('Error', String(msg))
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="headlineMedium" style={styles.title}>
            Iniciar Sesión
          </Text>
          
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <TextInput
                label="Email"
                value={value}
                onChangeText={onChange}
                error={!!errors.email}
                style={styles.input}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            )}
          />
          {errors.email && <Text style={styles.error}>{errors.email.message}</Text>}

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <TextInput
                label="Contraseña"
                value={value}
                onChangeText={onChange}
                error={!!errors.password}
                style={styles.input}
                secureTextEntry
              />
            )}
          />
          {errors.password && <Text style={styles.error}>{errors.password.message}</Text>}

          <Button
            mode="contained"
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            style={styles.button}
          >
            Ingresar
          </Button>
        </Card.Content>
      </Card>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  card: {
    padding: 16,
  },
  title: {
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    marginBottom: 8,
  },
  error: {
    color: 'red',
    fontSize: 12,
    marginBottom: 8,
  },
  button: {
    marginTop: 16,
  },
})