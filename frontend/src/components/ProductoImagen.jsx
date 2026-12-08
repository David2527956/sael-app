import { useEffect, useState } from 'react'
import { COLOR_CATEGORIA, EMOJI_CATEGORIA } from '../constants'
import { urlImagen } from '../api'

// Muestra la foto del producto; si no tiene (o falla la carga) muestra un icono según la categoría.
export default function ProductoImagen({ url, categoria, nombre }) {
  const [fallo, setFallo] = useState(false)
  const src = urlImagen(url)

  // Si cambia la imagen (nueva versión), se vuelve a intentar cargarla.
  useEffect(() => { setFallo(false) }, [src])

  if (src && !fallo) {
    return <img src={src} alt={nombre} className="thumb shadow-sm" loading="lazy" onError={() => setFallo(true)} />
  }
  return (
    <div className="thumb-placeholder shadow-sm" style={{ background: COLOR_CATEGORIA[categoria] || '#e9ecef' }} title="Sin imagen">
      {EMOJI_CATEGORIA[categoria] || '📦'}
    </div>
  )
}
