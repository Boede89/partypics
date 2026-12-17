import { logoutUser } from "@/app/actions/account"
import { Wordmark } from "@/components/wordmark"
import { quietButton } from "@/lib/ui"

export function KontoHeader() {
  return (
    <header className="no-print mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
      <Wordmark href="/konto" />
      <form action={logoutUser}>
        <button type="submit" className={quietButton}>
          Abmelden
        </button>
      </form>
    </header>
  )
}
