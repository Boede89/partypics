import Link from "next/link"

export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 font-serif text-xl tracking-tight text-ink">
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="#1c1915" />
        <circle cx="16" cy="16" r="7" fill="none" stroke="#f4efe6" strokeWidth="1.7" />
        <circle cx="16" cy="16" r="2.5" fill="#7c2f3b" />
      </svg>
      Partypics
    </Link>
  )
}
