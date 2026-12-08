// Poste de barbería (rojo, blanco y azul) — identifica el negocio de un vistazo.
export default function LogoBarberia({ alto = 44 }) {
  return (
    <svg viewBox="0 0 32 64" height={alto} width={alto / 2} role="img" aria-label="Poste de barbería" style={{ flexShrink: 0 }}>
      <defs>
        <clipPath id="poste-clip"><rect x="7" y="9" width="18" height="46" rx="2" /></clipPath>
      </defs>
      <rect x="9" y="1" width="14" height="9" rx="4" fill="#c9a227" />
      <rect x="9" y="54" width="14" height="9" rx="4" fill="#c9a227" />
      <rect x="7" y="9" width="18" height="46" rx="2" fill="#fff" />
      <g clipPath="url(#poste-clip)">
        <path d="M-4 4 L36 24 L36 38 L-4 18Z" fill="#d62839" />
        <path d="M-4 32 L36 52 L36 66 L-4 46Z" fill="#d62839" />
        <path d="M-4 18 L36 38 L36 52 L-4 32Z" fill="#1d4e9e" />
        <path d="M-4 -10 L36 10 L36 24 L-4 4Z" fill="#1d4e9e" />
        <path d="M-4 46 L36 66 L36 80 L-4 60Z" fill="#1d4e9e" />
      </g>
      <rect x="7" y="9" width="18" height="46" rx="2" fill="none" stroke="#fff" strokeOpacity=".35" />
      <rect x="10" y="9" width="3" height="46" fill="#fff" fillOpacity=".35" />
    </svg>
  )
}
