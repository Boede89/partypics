"use client"

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-full bg-[#14180a] px-5 py-3 text-sm font-semibold text-white"
    >
      Drucken
    </button>
  )
}
