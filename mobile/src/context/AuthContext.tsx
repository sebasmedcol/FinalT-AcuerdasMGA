import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'

// Tipos básicos
export type UserRole = 'admin' | 'beneficiario' | 'profesor' | 'cajero' | 'invitado'
export type Permission = string

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  permissions?: Permission[]
}

interface AuthState {
  user: User | null
  loading: boolean
}

type Action =
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'RESTORE'; payload: User | null }

const initialState: AuthState = { user: null, loading: true }

const AuthContext = createContext<{
  user: User | null
  loading: boolean
  login: (user: User) => Promise<void>
  logout: () => Promise<void>
  hasRole: (...roles: UserRole[]) => boolean
  hasPermission: (perm: Permission) => boolean
}>({
  user: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
  hasRole: () => false,
  hasPermission: () => false,
})

function reducer(state: AuthState, action: Action): AuthState {
  switch (action.type) {
    case 'LOGIN':
      return { user: action.payload, loading: false }
    case 'LOGOUT':
      return { user: null, loading: false }
    case 'RESTORE':
      return { user: action.payload, loading: false }
    default:
      return state
  }
}

export const AuthProvider: React.FC<React.PropsWithChildren<{}>> = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem('auth:user')
        if (raw) {
          const parsed: User = JSON.parse(raw)
          dispatch({ type: 'RESTORE', payload: parsed })
        } else {
          dispatch({ type: 'RESTORE', payload: null })
        }
      } catch (e) {
        dispatch({ type: 'RESTORE', payload: null })
      }
    })()
  }, [])

  const login = async (user: User) => {
    await AsyncStorage.setItem('auth:user', JSON.stringify(user))
    dispatch({ type: 'LOGIN', payload: user })
  }

  const logout = async () => {
    await AsyncStorage.removeItem('auth:user')
    dispatch({ type: 'LOGOUT' })
  }

  const hasRole = (...roles: UserRole[]) => {
    if (!state.user) return false
    return roles.includes(state.user.role)
  }

  const hasPermission = (perm: Permission) => {
    if (!state.user) return false
    return state.user.permissions?.includes(perm) ?? false
  }

  const value = useMemo(
    () => ({ user: state.user, loading: state.loading, login, logout, hasRole, hasPermission }),
    [state.user, state.loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)