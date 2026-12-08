import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { api, guardarClave, leerClave } from './api'
import FormularioProducto from './components/FormularioProducto'
import TablaInventario from './components/TablaInventario'
import HistorialVentas from './components/HistorialVentas'
import LogoBarberia from './components/LogoBarberia'
import PantallaClave from './components/PantallaClave'

function App() {
  const [productos, setProductos] = useState([])
  const [ventas, setVentas] = useState([])
  const [categorias, setCategorias] = useState([])
  const [vistaActual, setVistaActual] = useState('inventario')
  const [cargando, setCargando] = useState(true)
  const [aviso, setAviso] = useState(null) // { tipo: 'success' | 'danger', texto }
  const [lento, setLento] = useState(false) // la carga inicial tarda (servidor gratuito dormido)
  const [pedirClave, setPedirClave] = useState(false)
  const [errorClave, setErrorClave] = useState('')

  const avisar = (tipo, texto) => setAviso({ tipo, texto })

  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 4000)
    return () => clearTimeout(t)
  }, [aviso])

  const cargarProductos = useCallback(async () => {
    try {
      setProductos(await api.productos())
    } catch (e) {
      avisar('danger', e.message)
    }
  }, [])

  const cargarTodo = useCallback(async () => {
    setCargando(true)
    try {
      const [prods, cats] = await Promise.all([api.productos(), api.categorias()])
      setProductos(prods)
      setCategorias(cats)
      setPedirClave(false)
      setErrorClave('')
    } catch (e) {
      if (e.status === 401) {
        setPedirClave(true)
        if (leerClave()) setErrorClave('Clave incorrecta')
      } else {
        avisar('danger', e.message)
      }
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => { cargarTodo() }, [cargarTodo])

  useEffect(() => {
    if (!cargando) { setLento(false); return }
    const t = setTimeout(() => setLento(true), 6000)
    return () => clearTimeout(t)
  }, [cargando])

  const enviarClave = (clave) => {
    guardarClave(clave)
    setErrorClave('')
    cargarTodo()
  }

  useEffect(() => {
    if (vistaActual !== 'ventas') return
    api.ventas().then(setVentas).catch((e) => avisar('danger', e.message))
  }, [vistaActual])

  const agregarProducto = async (formData) => {
    try {
      const nuevo = await api.crearProducto(formData)
      setProductos((prev) => [...prev, nuevo])
      avisar('success', `"${nuevo.nombre}" registrado en stock`)
      return true
    } catch (e) {
      avisar('danger', e.message)
      return false
    }
  }

  const actualizarProducto = async (id, formData) => {
    try {
      const actualizado = await api.actualizarProducto(id, formData)
      setProductos((prev) => prev.map((p) => (p.id === id ? actualizado : p)))
      avisar('success', 'Producto actualizado')
      return true
    } catch (e) {
      avisar('danger', e.message)
      return false
    }
  }

  const eliminarProducto = async (id) => {
    try {
      await api.eliminarProducto(id)
      setProductos((prev) => prev.filter((p) => p.id !== id))
      avisar('success', 'Producto eliminado')
      return true
    } catch (e) {
      avisar('danger', e.message)
      return false
    }
  }

  const registrarVenta = async (producto) => {
    try {
      const venta = await api.vender(producto.id, 1)
      setProductos((prev) => prev.map((p) => (p.id === producto.id ? { ...p, stock: p.stock - venta.cantidad } : p)))
    } catch (e) {
      avisar('danger', e.message)
      cargarProductos() // re-sincroniza el stock por si cambió en otro dispositivo
    }
  }

  const eliminarVenta = async (venta) => {
    try {
      await api.eliminarVenta(venta.id)
      setVentas((prev) => prev.filter((v) => v.id !== venta.id))
      cargarProductos() // el stock del producto se repone en el servidor
      avisar('success', `Venta de "${venta.productoNombre}" eliminada y stock devuelto`)
    } catch (e) {
      avisar('danger', e.message)
    }
  }

  const navBtn = (vista, texto) => (
    <button
      onClick={() => setVistaActual(vista)}
      className={`nav-link btn btn-link px-3 mx-1 text-decoration-none ${vistaActual === vista ? 'active bg-primary text-white rounded' : 'text-light'}`}
    >
      {texto}
    </button>
  )

  if (pedirClave) {
    return <PantallaClave onEnviar={enviarClave} error={errorClave} cargando={cargando} />
  }

  return (
    <div className="bg-light min-vh-100 pb-5">
      <nav className="navbar navbar-expand navbar-dark bg-dark sticky-top shadow-sm">
        <div className="container flex-wrap gap-2">
          <span className="navbar-brand d-flex align-items-center gap-2 mb-0">
            <LogoBarberia />
            <span>
              <span className="fw-bold" style={{ letterSpacing: '1.5px' }}>SAEL</span>
              <span className="text-secondary fw-normal"> - Sistema de control</span>
            </span>
          </span>
          <div className="navbar-nav ms-auto flex-row flex-wrap justify-content-end">
            {navBtn('inventario', '📦 Inventario & Stock')}
            {navBtn('ventas', '📊 Historial Ventas')}
          </div>
        </div>
      </nav>

      <div className="toast-area">
        {aviso && (
          <div className={`alert alert-${aviso.tipo} shadow d-flex justify-content-between align-items-start py-2`} role="alert">
            <span>{aviso.texto}</span>
            <button type="button" className="btn-close ms-3" aria-label="Cerrar" onClick={() => setAviso(null)} />
          </div>
        )}
      </div>

      <div className="container mt-4">
        {cargando ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status" />
            <div className="text-muted mt-2">Cargando inventario...</div>
            {lento && (
              <div className="text-muted small mt-2">
                El servidor gratuito estaba dormido y está despertando. La primera carga puede tardar hasta 1 minuto.
              </div>
            )}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {vistaActual === 'inventario' ? (
              <motion.div key="inventario" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.25 }} className="row g-4">
                <div className="col-12 col-xl-4">
                  <FormularioProducto categorias={categorias} onAgregar={agregarProducto} />
                </div>
                <div className="col-12 col-xl-8">
                  <TablaInventario productos={productos} onVender={registrarVenta}
                                   onActualizar={actualizarProducto} onEliminar={eliminarProducto} />
                </div>
              </motion.div>
            ) : (
              <motion.div key="ventas" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.25 }}>
                <HistorialVentas ventas={ventas} onEliminar={eliminarVenta} />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

export default App
