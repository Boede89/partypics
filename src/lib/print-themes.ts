export const PRINT_THEMES = [
  {
    id: "raster",
    name: "Raster",
    blurb: "Schwarzer Rahmen, gelbe Kante. Für Abende und Tanz.",
  },
  {
    id: "bogen",
    name: "Bogen",
    blurb: "Viel Weiß, eine schwarze Linie. Für Dinner und Trauung.",
  },
  {
    id: "konfetti",
    name: "Konfetti",
    blurb: "Koralle als Balken. Für Geburtstage und runde Feste.",
  },
  {
    id: "fluss",
    name: "Fluss",
    blurb: "Geteilte Fläche in Tinte und Minze. Für Sommer und Garten.",
  },
] as const

export type PrintThemeId = (typeof PRINT_THEMES)[number]["id"]

export function isPrintTheme(value: string): value is PrintThemeId {
  return PRINT_THEMES.some((theme) => theme.id === value)
}
