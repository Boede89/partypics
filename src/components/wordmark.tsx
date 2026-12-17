import Link from "next/link"

export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 font-serif text-xl tracking-tight text-ink">
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="4" fill="#d6f25c" />
        <circle cx="16" cy="16" r="7" fill="none" stroke="#14180a" strokeWidth="1.7" />
        <circle cx="16" cy="16" r="2.4" fill="#14180a" />
      </svg>
      Partypics
    </Link>
  )
}
