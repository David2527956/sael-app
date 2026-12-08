// Símbolo de moneda que se muestra en precios y totales.
export const MONEDA = '$'

export const EMOJI_CATEGORIA = {
  'Ceras': '🕯️',
  'Fijación': '💈',
  'Barbería': '✂️',
  'Afeitado': '🪒',
  'Cuidado Facial': '🧖',
  'Cuidado Capilar': '💧',
}

export const COLOR_CATEGORIA = {
  'Ceras': '#fff3cd',
  'Fijación': '#e2d9f3',
  'Barbería': '#d1e7dd',
  'Afeitado': '#cfe2ff',
  'Cuidado Facial': '#f8d7da',
  'Cuidado Capilar': '#d2f4ea',
}

export const MAX_IMAGEN_MB = 10
export const formatoPrecio = (n) => `${MONEDA}${Number(n).toFixed(2)}`
