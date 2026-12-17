import Link from "next/link"
import { ChallengeForm } from "@/components/challenge-form"
import { PrintForm } from "@/components/print-form"
import { DEFAULT_CHALLENGE_IDS, parseStringList } from "@/lib/photo-challenges"
import { isPrintTheme } from "@/lib/print-themes"
import { secondaryButton } from "@/lib/ui"

export function PrintStudio({
  album,
  backHref,
  cardsHref,
  tasksHref,
}: {
  album: {
    id: string
    title: string
    printThemeId: string
    cardHeadline: string
    tableCardText: string
    challengeEnabled: boolean
    challengeIntro: string
    selectedChallengeIds: string
    customChallenges: string
  }
  backHref: string
  cardsHref: string
  tasksHref: string
}) {
  const storedSelection = parseStringList(album.selectedChallengeIds)
  const selected = storedSelection.length > 0 ? storedSelection : DEFAULT_CHALLENGE_IDS
  const custom = parseStringList(album.customChallenges)

  return (
    <div className="space-y-8">
      <div>
        <Link href={backHref} className="text-sm text-muted hover:text-ink">
          Zurück zum Album
        </Link>
        <h1 className="mt-3 font-serif text-5xl tracking-tight">{album.title}</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Der Albumname steht auf jeder Karte. Überschrift und Aufgaben lassen sich an die Feier anpassen.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={cardsHref} className={secondaryButton}>
            Tischkarten ansehen
          </Link>
          <Link href={tasksHref} className={secondaryButton}>
            Aufgabenkarten ansehen
          </Link>
        </div>
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <PrintForm
          albumId={album.id}
          themeId={isPrintTheme(album.printThemeId) ? album.printThemeId : "raster"}
          headline={album.cardHeadline}
          text={album.tableCardText}
        />
        <ChallengeForm
          albumId={album.id}
          enabled={album.challengeEnabled}
          intro={album.challengeIntro}
          selected={selected}
          customText={custom.join("\n")}
        />
      </div>
    </div>
  )
}
