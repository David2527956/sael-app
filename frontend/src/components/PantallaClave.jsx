import { useState } from 'react'
import LogoBarberia from './LogoBarberia'

// Se muestra solo si el backend tiene configurada una clave de acceso (APP_CLAVE).
export default function PantallaClave({ onEnviar, error, cargando }) {
  const [valor, setValor] = useState('')

  const enviar = (e) => {
    e.preventDefault()
    if (valor.trim()) onEnviar(valor.trim())
  }

  return (
    <div className="bg-light min-vh-100 d-flex align-items-center justify-content-center p-3">
      <form onSubmit={enviar} className="card shadow-sm border-0" style={{ maxWidth: 380, width: '100%' }}>
        <div className="card-body p-4 text-center">
          <div className="mb-2"><LogoBarberia /></div>
          <h5 className="fw-bold mb-1">SAEL</h5>
          <p className="text-muted small">Ingresa la clave de acceso para continuar</p>
          <input
            type="password"
            className={`form-control mb-2 ${error ? 'is-invalid' : ''}`}
            placeholder="Clave"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            autoFocus
          />
          {error && <div className="text-danger small mb-2">{error}</div>}
          <button type="submit" className="btn btn-primary w-100" disabled={cargando || !valor.trim()}>
            {cargando ? 'Verificando...' : 'Entrar'}
          </button>
        </div>
      </form>
    </div>
  )
}
