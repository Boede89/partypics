import { logout } from "@/app/actions/admin"
import { Wordmark } from "@/components/wordmark"
import { quietButton } from "@/lib/ui"

export function AdminHeader() {
  return (
    <header className="no-print mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
      <Wordmark href="/admin" />
      <form action={logout}>
        <button type="submit" className={quietButton}>
          Abmelden
        </button>
      </form>
    </header>
  )
}
