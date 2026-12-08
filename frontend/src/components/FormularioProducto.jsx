import { useEffect, useState } from 'react'
import { MAX_IMAGEN_MB, MONEDA } from '../constants'
import { comprimirImagen } from '../imagen'

const VACIO = { nombre: '', precio: '', stock: '', categoria: '' }

function FormularioProducto({ categorias, onAgregar }) {
  const [form, setForm] = useState(VACIO)
  const [archivo, setArchivo] = useState(null)
  const [preview, setPreview] = useState(null)
  const [claveInput, setClaveInput] = useState(0)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    if (!archivo) { setPreview(null); return }
    const url = URL.createObjectURL(archivo)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [archivo])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleArchivo = (e) => {
    const f = e.target.files[0]
    setError('')
    if (!f) { setArchivo(null); return }
    if (!f.type.startsWith('image/')) { setError('El archivo debe ser una imagen'); e.target.value = ''; return }
    if (f.size > MAX_IMAGEN_MB * 1024 * 1024) { setError(`La imagen supera ${MAX_IMAGEN_MB} MB`); e.target.value = ''; return }
    setArchivo(f)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.nombre.trim() || form.stock === '' || !form.categoria) {
      setError('Por favor, llena los campos esenciales')
      return
    }
    setEnviando(true)
    const fd = new FormData()
    fd.append('nombre', form.nombre.trim())
    fd.append('precio', form.precio || '0')
    fd.append('stock', form.stock)
    fd.append('categoria', form.categoria)
    if (archivo) fd.append('imagen', await comprimirImagen(archivo))

    const ok = await onAgregar(fd)
    setEnviando(false)
    if (ok) {
      setForm(VACIO)
      setArchivo(null)
      setClaveInput((k) => k + 1)
      setError('')
    }
  }

  return (
    <div className="card shadow-sm border-0">
      <div className="card-header bg-primary text-white fw-bold py-3">
        Añadir nuevo artículo a SAEL
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-bold">Nombre</label>
            <input type="text" name="nombre" value={form.nombre} onChange={handleChange}
                   className="form-control" placeholder="Ej: Navajas - DARCO" maxLength={150} required />
          </div>
          <div className="mb-3">
            <label className="form-label fw-bold">Precio Unitario ({MONEDA})</label>
            <input type="number" step="0.01" min="0" name="precio" value={form.precio} onChange={handleChange}
                   className="form-control" placeholder="0.00" />
          </div>
          <div className="mb-3">
            <label className="form-label fw-bold">Cantidad (Stock Inicial)</label>
            <input type="number" min="0" name="stock" value={form.stock} onChange={handleChange}
                   className="form-control" placeholder="0" required />
          </div>
          <div className="mb-3">
            <label className="form-label fw-bold">Categoría</label>
            <select name="categoria" value={form.categoria} onChange={handleChange} className="form-select" required>
              <option value="">Selecciona una...</option>
              {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="mb-3">
            <label className="form-label fw-bold">Imagen <span className="text-muted fw-normal">(opcional)</span></label>
            <input key={claveInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif"
                   onChange={handleArchivo} className="form-control" />
            {preview && <img src={preview} alt="Vista previa" className="preview-box mt-2" />}
          </div>

          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          <button type="submit" className="btn btn-success w-100 py-2 shadow-sm" disabled={enviando}>
            {enviando ? 'Guardando...' : 'Registrar en Stock'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default FormularioProducto
