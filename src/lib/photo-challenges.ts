export type ChallengeTask = {
  id: string
  category: string
  text: string
}

export const PHOTO_CHALLENGES: ChallengeTask[] = [
  { id: "c01", category: "Menschen", text: "Der jüngste und der älteste Gast auf einem Bild." },
  { id: "c02", category: "Menschen", text: "Drei Generationen nebeneinander." },
  { id: "c03", category: "Menschen", text: "Ein Selfie mit jemandem, den du heute zum ersten Mal siehst." },
  { id: "c04", category: "Menschen", text: "Trauzeuginnen oder Trauzeugen zusammen, so wie sie gerade stehen." },
  { id: "c05", category: "Menschen", text: "Der Gast mit der weitesten Anreise." },
  { id: "c06", category: "Menschen", text: "Jemand mit demselben Vornamen wie du." },
  { id: "c07", category: "Menschen", text: "Eine Person, die das Paar länger kennt als du." },
  { id: "c08", category: "Menschen", text: "Euer ganzer Tisch, alle Gesichter im Bild." },
  { id: "c09", category: "Menschen", text: "Je ein Gast von beiden Seiten der Familie." },
  { id: "c10", category: "Menschen", text: "Die Großeltern, ohne sie dafür in Pose zu bitten." },
  { id: "c11", category: "Stimmung", text: "Ein Prost, bei dem die Gläser wirklich voll sind." },
  { id: "c12", category: "Stimmung", text: "Das lauteste Lachen an deinem Tisch." },
  { id: "c13", category: "Stimmung", text: "Jemand, der gerade nicht in die Kamera schaut." },
  { id: "c14", category: "Stimmung", text: "Der Moment in einer Rede, in dem alle still werden." },
  { id: "c15", category: "Stimmung", text: "Eine Umarmung, die etwas zu lange dauert." },
  { id: "c16", category: "Stimmung", text: "Tränen, mit denen niemand gerechnet hat." },
  { id: "c17", category: "Stimmung", text: "Der erste Bissen vom Nachtisch." },
  { id: "c18", category: "Stimmung", text: "Zwei Leute, die sich über den Tisch hinweg zuprosten." },
  { id: "c19", category: "Tanz", text: "Die verrückteste Bewegung auf der Tanzfläche." },
  { id: "c20", category: "Tanz", text: "Ein Paar, das die Schritte ernst nimmt." },
  { id: "c21", category: "Tanz", text: "Schuhe, die unterm Tisch stehen, weil getanzt wird." },
  { id: "c22", category: "Tanz", text: "Die Person, die als Letzte die Fläche verlässt." },
  { id: "c23", category: "Tanz", text: "Eine Polonaise oder etwas, das so aussieht." },
  { id: "c24", category: "Tanz", text: "Zwei linke Füße, freundlich dokumentiert." },
  { id: "c25", category: "Details", text: "Die Ringe, bevor sie an der Hand sind." },
  { id: "c26", category: "Details", text: "Die Torte, bevor das erste Stück fehlt." },
  { id: "c27", category: "Details", text: "Ein Blumenstrauß aus der Nähe." },
  { id: "c28", category: "Details", text: "Die Menükarte, gerne mit einem kleinen Fleck." },
  { id: "c29", category: "Details", text: "Ein Platzkärtchen in einer Hand." },
  { id: "c30", category: "Details", text: "Zwei Paar Schuhe nebeneinander." },
  { id: "c31", category: "Details", text: "Das Buffet, solange es noch voll ist." },
  { id: "c32", category: "Details", text: "Eine Kerze, die schon weit heruntergebrannt ist." },
  { id: "c33", category: "Fest", text: "Das Geburtstagskind mit jemandem aus jedem Lebensjahrzehnt." },
  { id: "c34", category: "Fest", text: "Die Überraschung in dem Moment, in dem sie aufgedeckt wird." },
  { id: "c35", category: "Fest", text: "Alle, die heute ungefähr gleich alt werden." },
  { id: "c36", category: "Fest", text: "Das Geschenk, mit dem niemand gerechnet hat." },
  { id: "c37", category: "Fest", text: "Die Person, die den Abend heimlich zusammenhält." },
  { id: "c38", category: "Fest", text: "Ein Kind, das die Feier ernster nimmt als die Erwachsenen." },
  { id: "c39", category: "Fest", text: "Die Küche, in der noch gearbeitet wird." },
  { id: "c40", category: "Fest", text: "Der Ausblick aus dem Fenster der Location." },
  { id: "c41", category: "Spiel", text: "Alle Brillen auf einem Foto." },
  { id: "c42", category: "Spiel", text: "Die größte und die kleinste Schuhgröße. Nur die Schuhe zählen." },
  { id: "c43", category: "Spiel", text: "Jemand mit demselben Sternzeichen, wenn ihr es herausfindet." },
  { id: "c44", category: "Spiel", text: "Ein Stillleben aus drei Gläsern." },
  { id: "c45", category: "Spiel", text: "Zwei Hände ineinander, sonst nichts im Bild." },
  { id: "c46", category: "Spiel", text: "Ein Foto auf Höhe der Tischkante." },
  { id: "c47", category: "Spiel", text: "Der Gast, der heute jeden zu kennen scheint." },
  { id: "c48", category: "Spiel", text: "Nur Rücken. Trotzdem soll klar sein, dass hier gefeiert wird." },
]

export const DEFAULT_CHALLENGE_IDS = [
  "c01",
  "c03",
  "c08",
  "c11",
  "c12",
  "c19",
  "c25",
  "c27",
  "c33",
  "c34",
  "c38",
  "c41",
  "c45",
  "c05",
  "c20",
  "c15",
]

const byId = new Map(PHOTO_CHALLENGES.map((task) => [task.id, task]))

export function parseStringList(raw: string) {
  try {
    const value = JSON.parse(raw) as unknown
    if (!Array.isArray(value)) return []
    return value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean)
  } catch {
    return []
  }
}

export function resolveChallengeTexts(selectedIdsRaw: string, customRaw: string) {
  const selected = parseStringList(selectedIdsRaw)
  const ids = selected.length > 0 ? selected : DEFAULT_CHALLENGE_IDS
  const fromLibrary = ids.flatMap((id) => {
    const task = byId.get(id)
    return task ? [task.text] : []
  })
  const custom = parseStringList(customRaw).map((line) => line.slice(0, 160))
  return [...fromLibrary, ...custom]
}

export function categories() {
  const names: string[] = []
  for (const task of PHOTO_CHALLENGES) {
    if (!names.includes(task.category)) names.push(task.category)
  }
  return names
}
