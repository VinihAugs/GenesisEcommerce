import Link from "next/link"
export function Brand() {
  return (
    <Link href="/" className="brand">
      <svg viewBox="0 0 48 48" width="44" height="44" fill="currentColor" aria-hidden="true">
        <path d="M43 7 37 15H20L12 25l4 8 10 4-5 8-12-5L2 26 15 6l10-3z" />
        <path d="M23 20h23L34 38 23 45l9-17H18z" />
      </svg>
      <span>
        GENESIS <small>Ecommerce</small>
      </span>
    </Link>
  )
}
