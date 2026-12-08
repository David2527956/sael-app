// URL del backend. Vacío = mismo dominio (Docker + Nginx, o `npm run dev` con proxy de Vite).
// En Vercel se define la variable VITE_API_URL = https://tu-backend.onrender.com (sin "/" final).
const API = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')
const BASE = API + '/api'

// ---- Clave de acceso opcional (solo se pide si el backend tiene APP_CLAVE) ----
const CLAVE_KEY = 'sael_clave'
export const leerClave = () => {
  try { return localStorage.getItem(CLAVE_KEY) || '' } catch { return '' }
}
export const guardarClave = (clave) => {
  try { localStorage.setItem(CLAVE_KEY, clave) } catch { /* sin almacenamiento */ }
}

// Convierte la ruta que devuelve el backend (/api/productos/1/imagen?v=..) en URL completa.
export const urlImagen = (ruta) => {
  if (!ruta) return null
  return /^https?:\/\//.test(ruta) ? ruta : API + ruta
}

// El plan gratuito de Render duerme el servidor tras 15 min sin uso y tarda ~1 min en despertar.
// Las lecturas (GET) se reintentan; las escrituras no, para no duplicar ventas o productos.
const REINTENTOS_GET = 12
const ESPERA_MS = 5000
const ESTADOS_DORMIDO = [502, 503, 504]
const dormir = (ms) => new Promise((r) => setTimeout(r, ms))

async function request(path, options = {}) {
  const metodo = (options.method || 'GET').toUpperCase()
  const maxReintentos = metodo === 'GET' ? REINTENTOS_GET : 0
  const headers = { ...(options.headers || {}) }
  const clave = leerClave()
  if (clave) headers['X-Clave'] = clave

  let res
  for (let intento = 0; ; intento++) {
    try {
      res = await fetch(BASE + path, { ...options, headers })
      if (!ESTADOS_DORMIDO.includes(res.status) || intento >= maxReintentos) break
    } catch {
      if (intento >= maxReintentos) throw new Error('No se pudo conectar con el servidor')
    }
    await dormir(ESPERA_MS)
  }

  if (!res.ok) {
    let msg = `Error ${res.status}`
    try {
      const data = await res.json()
      if (data.error) msg = data.error
    } catch { /* respuesta sin JSON */ }
    const error = new Error(msg)
    error.status = res.status
    throw error
  }
  return res.status === 204 ? null : res.json()
}

export const api = {
  categorias: () => request('/categorias'),
  productos: () => request('/productos'),
  crearProducto: (formData) => request('/productos', { method: 'POST', body: formData }),
  actualizarProducto: (id, formData) => request(`/productos/${id}`, { method: 'PUT', body: formData }),
  eliminarProducto: (id) => request(`/productos/${id}`, { method: 'DELETE' }),
  vender: (id, cantidad = 1) => request(`/productos/${id}/vender?cantidad=${cantidad}`, { method: 'POST' }),
  ventas: () => request('/ventas'),
  eliminarVenta: (id) => request(`/ventas/${id}`, { method: 'DELETE' }),
}
