// Reduce la foto en el navegador antes de subirla: máx. 900 px y JPEG.
// Así pesa ~100 KB (en vez de varios MB), sube rápido desde el celular y ocupa poco en la base de datos.
// Además respeta la orientación de las fotos tomadas con el celular.
// Si algo falla, devuelve el archivo original (el servidor lo valida igualmente).
export async function comprimirImagen(archivo, maxLado = 900, calidad = 0.82) {
  let url
  try {
    url = URL.createObjectURL(archivo)
    const img = await new Promise((ok, fallo) => {
      const i = new Image()
      i.onload = () => ok(i)
      i.onerror = fallo
      i.src = url
    })
    const escala = Math.min(1, maxLado / Math.max(img.naturalWidth, img.naturalHeight))
    const w = Math.max(1, Math.round(img.naturalWidth * escala))
    const h = Math.max(1, Math.round(img.naturalHeight * escala))

    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff' // el JPEG no tiene transparencia
    ctx.fillRect(0, 0, w, h)
    ctx.drawImage(img, 0, 0, w, h)

    const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', calidad))
    if (!blob || blob.size >= archivo.size) return archivo
    const nombre = archivo.name.replace(/\.[^.]+$/, '') + '.jpg'
    return new File([blob], nombre, { type: 'image/jpeg' })
  } catch {
    return archivo
  } finally {
    if (url) URL.revokeObjectURL(url)
  }
}
