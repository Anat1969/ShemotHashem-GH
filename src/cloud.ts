// Cloud first, no login. The local copy only shows at once and resends what did not arrive.
const URL_ = 'https://ktqmwpbzcnzkhjskqisy.supabase.co'
const KEY = 'sb_publishable_IkreG7naPa1h-d4kGp1gpA_sLU4tg5q'
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }

export type Origin = 'mine' | 'deck' | 'ai'
export type Card = { name_no: number; segula: string; insight: string; action: string; origin: Origin; updated_at?: string }
export type SaveState = 'idle' | 'saving' | 'saved' | 'waiting'

const LS = 'shem.cards', PEND = 'shem.pending', PR = 'shem.printed'
const read = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) || '') as T } catch { return d } }
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* private mode */ } }

let cards: Record<number, Card> = read(LS, {})
const subs = new Set<() => void>()
let printed: number[] = read(PR, [])
const emit = () => { write(LS, cards); write(PR, printed); subs.forEach((f) => f()) }
export const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const getCards = () => cards
export const getPrinted = () => printed

/** Which cards are already on paper, so that a second print run brings only new ones. */
export async function markPrinted(nos: number[], on = true) {
  printed = on ? [...new Set([...printed, ...nos])].sort((a, b) => a - b) : printed.filter((x) => !nos.includes(x))
  emit()
  try { await fetch(`${URL_}/rest/v1/rpc/shem_mark_printed`, { method: 'POST', headers: H, body: JSON.stringify({ p_nos: nos, p_on: on }) }) } catch { /* kept on this device */ }
}

async function push(c: Card) {
  const r = await fetch(`${URL_}/rest/v1/rpc/shem_save_card`, { method: 'POST', headers: H,
    body: JSON.stringify({ p_no: c.name_no, p_segula: c.segula, p_insight: c.insight, p_action: c.action, p_origin: c.origin }) })
  if (!r.ok) throw new Error(String(r.status))
}

/** One request at a time, in order, so that a delete can never be overtaken by an older save. */
let chain: Promise<unknown> = Promise.resolve()
const inOrder = <T,>(f: () => Promise<T>): Promise<T> => { const p = chain.then(f, f); chain = p.catch(() => {}); return p }

const flush = () => inOrder(async () => {
  const pend = read<number[]>(PEND, [])
  const left: number[] = []
  for (const no of pend) { try { if (cards[no]) await push(cards[no]) } catch { left.push(no) } }
  write(PEND, left.filter((no) => cards[no]))
  return left.length === 0
})

export async function pull() {
  await flush()
  try {
    const r = await fetch(`${URL_}/rest/v1/shem_cards?select=name_no,segula,insight,action,origin,updated_at`, { headers: H })
    if (!r.ok) return
    const rows = (await r.json()) as Card[]
    const pend = new Set(read<number[]>(PEND, []))
    const next: Record<number, Card> = {}
    for (const c of rows) next[c.name_no] = c
    for (const no of pend) if (cards[no]) next[no] = cards[no]
    cards = next
    const pr = await fetch(`${URL_}/rest/v1/shem_printed?select=name_no`, { headers: H })
    if (pr.ok) printed = [...new Set([...((await pr.json()) as { name_no: number }[]).map((x) => x.name_no), ...printed])].sort((a, b) => a - b)
    emit()
  } catch { /* offline: keep the local copy */ }
}

const timers: Record<number, number> = {}
export function saveCard(c: Card, onState: (s: SaveState) => void) {
  cards = { ...cards, [c.name_no]: c }
  emit()
  write(PEND, [...new Set([...read<number[]>(PEND, []), c.name_no])])
  onState('saving')
  clearTimeout(timers[c.name_no])
  timers[c.name_no] = window.setTimeout(async () => onState((await flush()) ? 'saved' : 'waiting'), 700)
}

export async function removeCard(no: number) {
  clearTimeout(timers[no])
  const { [no]: _gone, ...rest } = cards
  cards = rest
  write(PEND, read<number[]>(PEND, []).filter((x) => x !== no))
  emit()
  await inOrder(async () => { try { await fetch(`${URL_}/rest/v1/rpc/shem_delete_card`, { method: 'POST', headers: H, body: JSON.stringify({ p_no: no }) }) } catch { /* offline */ } })
}

export async function askQuestion(body: { letters: string; words: string[]; places: string[]; avoid?: string }) {
  const r = await fetch(`${URL_}/functions/v1/shem-ai`, { method: 'POST', headers: H, body: JSON.stringify({ ...body, mode: 'ask' }) })
  const j = await r.json().catch(() => ({}))
  if (!r.ok || !j.question) throw new Error(j.error || 'הבינה לא זמינה כרגע')
  return String(j.question)
}

export async function askAI(body: { letters: string; words: string[]; places: string[]; draft?: string }) {
  const r = await fetch(`${URL_}/functions/v1/shem-ai`, { method: 'POST', headers: H, body: JSON.stringify(body) })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error || 'הבינה לא זמינה כרגע')
  return j as { segula: string; insight: string; action: string }
}
