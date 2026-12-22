import axios from 'axios'

const basePath = (typeof window !== 'undefined' && window.__BASE_PATH__ ? window.__BASE_PATH__ : '').replace(/\/$/, '')

const api = axios.create({
  baseURL: `${basePath}/api`,
  headers: { Accept: 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = `${basePath}/login`
    }
    return Promise.reject(error)
  },
)

export function apiError(error) {
  const data = error.response?.data
  if (data?.errors) return Object.values(data.errors).flat().join(' ')
  return data?.message || 'Terjadi kesalahan pada server.'
}

export default api
