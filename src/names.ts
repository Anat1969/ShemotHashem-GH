import data from './data/verses.json'

export type Word = { v: string; c: string }
/** at: the place of the letter inside its word. */
export type Cell = { ch: string; word: number; verse: number; at: number }
export type Place = 'פותחת' | 'אמצעית' | 'סוגרת'
/** places: where each letter sits inside its word. kin: the other names woven from the same three words. */
export type Name = { no: number; letters: string; cells: Cell[]; words: Word[]; gematria: number; places: Place[]; kin: number[] }

export const verses = data.verses as { ref: string; words: Word[] }[]
export const sourceNote = `${data.source}, ${data.version}`

const rows: Cell[][] = verses.map((v, vi) => v.words.flatMap((w, wi) => [...w.c].map((ch, at) => ({ ch, word: wi, verse: vi, at }))))

const FINAL: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' }
const TO_FINAL: Record<string, string> = { כ: 'ך', מ: 'ם', נ: 'ן', פ: 'ף', צ: 'ץ' }
const VAL: Record<string, number> = { א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9, י: 10, כ: 20, ל: 30, מ: 40, נ: 50, ס: 60, ע: 70, פ: 80, צ: 90, ק: 100, ר: 200, ש: 300, ת: 400 }
const base = (ch: string) => FINAL[ch] ?? ch

/** The grid as it is woven: row 2 is laid out from its end, so that every column is one name. */
export const weave: Cell[][] = [rows[0], [...rows[1]].reverse(), rows[2]]

export const names: Name[] = Array.from({ length: 72 }, (_, i) => {
  const cells = weave.map((r) => r[i])
  const b = cells.map((c) => base(c.ch))
  const letters = b[0] + b[1] + (TO_FINAL[b[2]] ?? b[2])
  const words = cells.map((c) => verses[c.verse].words[c.word])
  const places = cells.map((c, k): Place => (c.at === 0 ? 'פותחת' : c.at === words[k].c.length - 1 ? 'סוגרת' : 'אמצעית'))
  return { no: i + 1, letters, cells, words, gematria: b.reduce((s, ch) => s + VAL[ch], 0), places, kin: [] }
})
const triple = (n: Name) => n.cells.map((c) => `${c.verse}.${c.word}`).join(' ')
for (const n of names) n.kin = names.filter((m) => m.no !== n.no && triple(m) === triple(n)).map((m) => m.no)
/** How many different word triples the 72 names rest on. Counted, not typed. */
export const TRIPLES = new Set(names.map(triple)).size

/** One name a day, by the day of the year. A rule for choosing, not a prediction. */
export const todayNo = () => {
  const d = new Date()
  const day = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5)
  return ((day - 1) % 72) + 1
}

export type Level = 'fact' | 'reading' | 'guess' | 'imagine'
export const LEVELS: Record<Level, { label: string; hint: string }> = {
  fact: { label: 'עובדה', hint: 'אפשר לספור ולבדוק' },
  reading: { label: 'פרשנות', hint: 'מסורת עם מקור' },
  guess: { label: 'השערה', hint: 'סביר, לא אומת' },
  imagine: { label: 'דמיון', hint: 'נכתב עכשיו, בידי אדם או בינה' },
}

/** Three example cards, written for this app from the source words. Imagination, marked as such. */
export const EXAMPLES: Record<number, { segula: string; insight: string; action: string }> = {
  1: { segula: 'יוצאים לדרך גם בלילה', insight: 'ה-ו פותחת את "ויסע" ואת "ויט", וה-ה סוגרת את "הלילה".\nאפשר לקרוא כאן **הרגע שלפני התנועה**: הלילה נגמר, והצעד עוד לא התחיל.', action: 'בחרי צעד אחד שדחית כי "עוד לא ברור".\nעשי היום רק את **עשר הדקות הראשונות** שלו.' },
  61: { segula: 'לעמוד בין המֵצר ליבשה', insight: 'האותיות באות מ"ויעמוד", מ"מצרים" ומ"לחרבה".\nאפשר לקרוא כאן **עצירה שהיא מעבר**: עומדים רגע, והמקום הצר מתייבש לדרך.', action: 'שטפי ידיים לאט, ושאלי: מה כבר אפשר **להניח** היום.\nכתבי דבר אחד, והשאירי אותו על הדף.' },
  72: { segula: 'הסוף חוזר אל ההתחלה', insight: 'האותיות באות מ"מאחריהם", מ"ויבוא" ומ"המים".\nהשם האחרון נקרא אותו דבר **משני הכיוונים**, כמו גל שחוזר.', action: 'בסוף היום כתבי שורה אחת: מה **חזר אליי** היום ממה שנתתי.' },
}

/** The serial number in Hebrew letters, as pages are numbered: 15 is טו and 16 is טז. */
export function heb(n: number) {
  const tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע'], ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט']
  const s = n === 15 ? 'טו' : n === 16 ? 'טז' : tens[Math.floor(n / 10)] + ones[n % 10]
  return s.length === 1 ? `${s}׳` : `${s[0]}״${s[1]}`
}

/** The question that leads the writing, built from where the letter sits in its word. Guidance, not content. */
export function question(n: Name) {
  const k = Math.max(0, n.places.findIndex((p) => p !== 'אמצעית')) || (n.places[0] === 'אמצעית' ? 1 : 0)
  const [ch, w] = [n.cells[k].ch, n.words[k].c] // the letter as it stands in its word, not as the name writes it
  return n.places[k] === 'פותחת' ? `ה-${ch} פותחת את "${w}". מה אצלך עומד רגע לפני ההתחלה?`
    : n.places[k] === 'סוגרת' ? `ה-${ch} סוגרת את "${w}". מה נשאר אצלך אחרי שמשהו נגמר?`
    : `ה-${ch} יושבת בלב "${w}". במה את כבר בדרך, ועוד לא הגעת?`
}
