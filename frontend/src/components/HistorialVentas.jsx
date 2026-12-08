import { formatoPrecio } from '../constants'

const fmtFecha = (iso) => new Date(iso).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' })

function HistorialVentas({ ventas, onEliminar }) {
  const confirmar = (v) => {
    if (window.confirm(`¿Eliminar la venta de "${v.productoNombre}" (${v.cantidad} un.)?\nSe devolverá el stock al inventario.`)) {
      onEliminar(v)
    }
  }

  const totalGeneral = ventas.reduce((acc, v) => acc + Number(v.total), 0)

  return (
    <div className="card shadow-sm border-0">
      <div className="card-header bg-dark text-white fw-bold py-3 d-flex justify-content-between align-items-center">
        <span>Registro General de Ventas - SAEL</span>
        <span className="badge bg-success">Total: {formatoPrecio(totalGeneral)}</span>
      </div>
      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-striped align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Producto Vendido</th>
                <th>Cantidad</th>
                <th>Monto Total</th>
                <th>Fecha y Hora</th>
                <th style={{ width: '70px' }} className="text-center"></th>
              </tr>
            </thead>
            <tbody>
              {ventas.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-4 text-muted">
                    Aún no se registran movimientos de salida.
                  </td>
                </tr>
              ) : ventas.map((v) => (
                <tr key={v.id}>
                  <td className="fw-bold">{v.productoNombre}</td>
                  <td>{v.cantidad} {v.cantidad === 1 ? 'unidad' : 'unidades'}</td>
                  <td className="text-success fw-bold">{formatoPrecio(v.total)}</td>
                  <td className="text-muted small">{fmtFecha(v.fecha)}</td>
                  <td className="text-center">
                    <button type="button" className="btn btn-sm btn-outline-danger" title="Eliminar venta (devuelve el stock)"
                            aria-label={`Eliminar venta de ${v.productoNombre}`} onClick={() => confirmar(v)}>
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default HistorialVentas
