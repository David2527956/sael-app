import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import ProductoImagen from './ProductoImagen'
import { MAX_IMAGEN_MB, formatoPrecio } from '../constants'
import { comprimirImagen } from '../imagen'

function TablaInventario({ productos, onVender, onActualizar, onEliminar }) {
  const [idEditando, setIdEditando] = useState(null)
  const [valores, setValores] = useState({ precio: '', stock: '' })
  const [nuevaImagen, setNuevaImagen] = useState(null)
  const [previewNueva, setPreviewNueva] = useState(null)
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    if (!nuevaImagen) { setPreviewNueva(null); return }
    const url = URL.createObjectURL(nuevaImagen)
    setPreviewNueva(url)
    return () => URL.revokeObjectURL(url)
  }, [nuevaImagen])

  const activarEdicion = (p) => {
    setIdEditando(p.id)
    setValores({ precio: p.precio, stock: p.stock })
    setNuevaImagen(null)
  }

  const cancelar = () => { setIdEditando(null); setNuevaImagen(null) }

  const handleChange = (e) => setValores({ ...valores, [e.target.name]: e.target.value })

  const elegirImagen = (e) => {
    const f = e.target.files[0]
    if (!f) return
    if (!f.type.startsWith('image/') || f.size > MAX_IMAGEN_MB * 1024 * 1024) {
      alert(`Elige una imagen válida de máximo ${MAX_IMAGEN_MB} MB`)
      e.target.value = ''
      return
    }
    setNuevaImagen(f)
  }

  const guardar = async (id) => {
    const fd = new FormData()
    fd.append('precio', parseFloat(valores.precio) || 0)
    fd.append('stock', parseInt(valores.stock) || 0)
    if (nuevaImagen) fd.append('imagen', await comprimirImagen(nuevaImagen))
    const ok = await onActualizar(id, fd)
    if (ok) cancelar()
  }

  const eliminar = async (p) => {
    if (!window.confirm(`¿Eliminar "${p.nombre}" del inventario? Esta acción no se puede deshacer.`)) return
    const ok = await onEliminar(p.id)
    if (ok) cancelar()
  }

  const termino = busqueda.toLowerCase().trim()
  const filtrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(termino) || String(p.id) === termino)

  return (
    <div className="card shadow-sm border-0">
      <div className="card-header bg-dark text-white fw-bold py-3 d-flex justify-content-between align-items-center">
        <span>Productos Disponibles</span>
        <span className="badge bg-secondary">{filtrados.length} Filtrados</span>
      </div>

      <div className="p-3 bg-light border-bottom">
        <div className="input-group">
          <span className="input-group-text bg-white border-end-0 text-muted">🔍</span>
          <input type="text" className="form-control border-start-0 ps-0 shadow-none"
                 placeholder="Buscar por nombre de producto o ID..."
                 value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          {busqueda && (
            <button className="btn btn-outline-secondary border-start-0" type="button" onClick={() => setBusqueda('')}>
              Borrar
            </button>
          )}
        </div>
      </div>

      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th style={{ width: '80px' }} className="text-center">Imagen</th>
                <th>ID</th>
                <th>Producto</th>
                <th>Categoría</th>
                <th style={{ width: '110px' }}>Precio</th>
                <th style={{ width: '110px' }}>Stock</th>
                <th style={{ width: '200px' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-muted">
                    {productos.length === 0 ? 'Aún no hay productos en el inventario.' : `No se encontraron productos que coincidan con "${busqueda}"`}
                  </td>
                </tr>
              ) : filtrados.map((p) => {
                const editando = idEditando === p.id
                return (
                  <tr key={p.id}>
                    <td>
                      {editando ? (
                        <label className="thumb-edit" title="Cambiar imagen">
                          {previewNueva
                            ? <img src={previewNueva} alt="Nueva" className="thumb shadow-sm" />
                            : <ProductoImagen url={p.imagenUrl} categoria={p.categoria} nombre={p.nombre} />}
                          <span className="thumb-badge">📷</span>
                          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={elegirImagen} />
                        </label>
                      ) : (
                        <ProductoImagen url={p.imagenUrl} categoria={p.categoria} nombre={p.nombre} />
                      )}
                    </td>
                    <td><span className="text-muted small">#{p.id}</span></td>
                    <td><span className="fw-bold text-dark">{p.nombre}</span></td>
                    <td><span className="badge bg-light text-dark border">{p.categoria}</span></td>

                    <td>
                      {editando ? (
                        <input type="number" step="0.01" min="0" name="precio" value={valores.precio}
                               onChange={handleChange} className="form-control form-control-sm" />
                      ) : formatoPrecio(p.precio)}
                    </td>

                    <td>
                      {editando ? (
                        <input type="number" min="0" name="stock" value={valores.stock}
                               onChange={handleChange} className="form-control form-control-sm" />
                      ) : (
                        <span className={`badge px-2 py-1 ${p.stock > 10 ? 'bg-success' : p.stock > 0 ? 'bg-warning text-dark' : 'bg-danger'}`}>
                          {p.stock} un.
                        </span>
                      )}
                    </td>

                    <td>
                      {editando ? (
                        <div className="btn-group btn-group-sm w-100">
                          <button onClick={() => guardar(p.id)} className="btn btn-success fw-bold">💾 Guardar</button>
                          <button onClick={cancelar} className="btn btn-light border text-dark" title="Cancelar">❌</button>
                          <button onClick={() => eliminar(p)} className="btn btn-outline-danger" title="Eliminar producto">🗑️</button>
                        </div>
                      ) : (
                        <div className="d-flex gap-1">
                          <motion.button whileTap={{ scale: 0.92 }} onClick={() => onVender(p)}
                                         disabled={p.stock <= 0}
                                         className="btn btn-sm btn-outline-danger flex-grow-1 fw-bold shadow-sm">
                            🛒 Vender
                          </motion.button>
                          <motion.button whileTap={{ scale: 0.9 }} onClick={() => activarEdicion(p)}
                                         className="btn btn-sm btn-outline-secondary shadow-sm" title="Editar">
                            ✏️
                          </motion.button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default TablaInventario
