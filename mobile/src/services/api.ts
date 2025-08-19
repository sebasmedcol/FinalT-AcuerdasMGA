import axios from 'axios'

const API_BASE_URL = 'http://localhost:3000/api'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 10000,
})

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      data: error.response?.data,
    })
    return Promise.reject(error.response?.data || error)
  }
)

// Usuarios
export const usuariosApi = {
  list: () => api.get('/usuarios'),
  get: (id: string) => api.get(`/usuarios/${id}`),
  create: (data: any) => api.post('/usuarios', data),
  update: (id: string, data: any) => api.put(`/usuarios/${id}`, data),
  remove: (id: string) => api.delete(`/usuarios/${id}`),
}

// Roles
export const rolesApi = {
  list: () => api.get('/roles'),
  get: (id: string) => api.get(`/roles/${id}`),
}

// Beneficiarios
export const beneficiariosApi = {
  list: () => api.get('/beneficiarios'),
  get: (id: string) => api.get(`/beneficiarios/${id}`),
  create: (data: any) => api.post('/beneficiarios', data),
  update: (id: string, data: any) => api.put(`/beneficiarios/${id}`, data),
  remove: (id: string) => api.delete(`/beneficiarios/${id}`),
}

// Profesores
export const profesoresApi = {
  list: () => api.get('/profesores'),
  get: (id: string) => api.get(`/profesores/${id}`),
}

// Cursos / Matriculas
export const cursosApi = {
  list: () => api.get('/cursos'),
}

export const matriculasApi = {
  list: () => api.get('/matriculas'),
}

// Clases
export const clasesApi = {
  list: () => api.get('/clases'),
}

// Auth básico (si hay endpoint)
export const authApi = {
  login: (correo: string, contrasena: string) => api.post('/login', { correo, contrasena }),
}