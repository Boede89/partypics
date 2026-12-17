"use client"

import { useState } from "react"
import { secondaryButton } from "@/lib/ui"

export function GuestChallenge({
  title,
  intro,
  tasks,
}: {
  title: string
  intro: string
  tasks: string[]
}) {
  const [step, setStep] = useState(0)
  const [start] = useState(() => (tasks.length === 0 ? 0 : Math.floor(Math.random() * tasks.length)))

  if (tasks.length === 0) return null
  const task = tasks[(start + step) % tasks.length] ?? tasks[0]

  return (
    <section className="rounded-[1.6rem] border border-line bg-paper p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-wine">Fotospiel · {title}</p>
      <p className="mt-4 font-serif text-3xl leading-snug tracking-tight">{task}</p>
      <p className="mt-3 max-w-xl text-sm leading-6 text-muted">{intro}</p>
      <button type="button" className={`${secondaryButton} mt-5`} onClick={() => setStep((current) => current + 1)}>
        Andere Aufgabe
      </button>
    </section>
  )
}
