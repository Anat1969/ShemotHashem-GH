import { createElement, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { LEVELS, names, type Level, type Name } from './names'
import { getCards, getPrinted, subscribe } from './cloud'
import { Ic, type IconKey } from './icons'
import { attachVoice } from './voice.js'

export const go = (path: string) => { location.hash = path }

export function useRoute() {
  const [h, setH] = useState(location.hash)
  useEffect(() => { const f = () => { setH(location.hash); window.scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const [page = '', arg = ''] = h.replace(/^#\/?/, '').split('/')
  return { page, arg }
}

export const useCards = () => useSyncExternalStore(subscribe, getCards)
export const usePrinted = () => useSyncExternalStore(subscribe, getPrinted)
export const LV_ICON: Record<Level, IconKey> = { fact: 'count', reading: 'book', guess: 'ask', imagine: 'spark' }

export function useWidth() {
  const [w, setW] = useState(innerWidth)
  useEffect(() => { const f = () => setW(innerWidth); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  return w
}

/** **text** is shown as a marker, and every line break starts a new line. */
export function Rich({ text }: { text: string }) {
  return <>{text.split('\n').map((line, i) => (
    <span className="line" key={i}>{line.split(/\*\*(.+?)\*\*/g).map((p, j) => (j % 2 ? <mark key={j}>{p}</mark> : p))}</span>
  ))}</>
}

export const Tag = ({ level }: { level: Level }) => <span className={`tag lv-${level}`} title={LEVELS[level].hint}><Ic k={LV_ICON[level]} />{LEVELS[level].label}</span>

export function Legend() {
  return <div className="legend" aria-label="מקרא רמות הידע">{(Object.keys(LEVELS) as Level[]).map((l) => (
    <span key={l} className={`lv-${l}`}><Ic k={LV_ICON[l]} />{LEVELS[l].label}<small>{LEVELS[l].hint}</small></span>
  ))}</div>
}

export const nameOf = (arg: string, fallback: number): Name => names[Math.min(72, Math.max(1, Number(arg) || fallback)) - 1]

/** The three source words of a name, one row per verse. */
export function Sources({ n }: { n: Name }) {
  return <ol className="src">{n.cells.map((c, i) => (
    <li key={i}>
      <b className="heb">{n.letters[i]}</b>
      <span className="heb w">{(n.words[i].v.match(/[\u05D0-\u05EA][\u0591-\u05C7]*/g) ?? [n.words[i].v]).map((ch, k) => (k === c.at ? <b key={k} className="took">{ch}</b> : ch))}</span>
      <small>פסוק {['יט', 'כ', 'כא'][i]}, האות ה-{n.no} {i === 1 ? 'מסוף הפסוק' : 'בפסוק'} · <b>{n.places[i]}</b> במילה</small>
    </li>
  ))}</ol>
}

/** A textarea with a recording button under it. */
export function Field({ label, value, onChange, rows = 2, max }: { label: string; value: string; onChange: (v: string) => void; rows?: number; max: number }) {
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => { if (ref.current) attachVoice(ref.current) }, [])
  return <label className="field"><span>{label}</span>
    <textarea ref={ref} rows={rows} maxLength={max} value={value} onChange={(e) => onChange(e.target.value)} onInput={(e) => onChange((e.target as HTMLTextAreaElement).value)} />
  </label>
}

export const Custom = (tag: string, props: Record<string, unknown>, children?: ReactNode) => createElement(tag, props, children)

/** The guide strip. Bordeaux is kept for guidance only: where am I, what is there, what is missing, what now. */
const PATH = [{ id: 'see', label: 'להבין', href: '#/arig' }, { id: 'write', label: 'לכתוב', href: '#/sadna' }, { id: 'play', label: 'לשחק', href: '#/hafisa' }, { id: 'print', label: 'להדפיס', href: '#/hafisa' }]
export function Lead({ page, arg }: { page: string; arg: string }) {
  const cards = useCards(), printed = usePrinted()
  if (!page) return null
  const done = Object.keys(cards).map(Number)
  const next = names.find((n) => !cards[n.no]) ?? names[0]
  const n = nameOf(arg, next.no), c = cards[n.no]
  const toPrint = done.filter((no) => !printed.includes(no)).length
  const writeNext = { t: `לכתוב את ${next.letters}`, href: `#/sadna/${next.no}` }
  const forName = c ? writeNext : { t: `לכתוב כרטיס ל-${n.letters}`, href: `#/sadna/${n.no}` }
  const FIELDS = [['segula', 'סגולה'], ['insight', 'תובנה'], ['action', 'פעולה']] as const
  const got = FIELDS.filter(([k]) => c?.[k]?.trim()).map(([, l]) => l), lack = FIELDS.filter(([k]) => !c?.[k]?.trim()).map(([, l]) => l)
  const v: { at: number; has: string; miss: string; now: { t: string; href?: string } } =
    page === 'open' ? { at: 0, has: `72 שמות · ${done.length} כרטיסים`, miss: `${72 - done.length} כרטיסים`, now: done.length ? writeNext : { t: 'לראות איך נבנה שם', href: '#/arig' } } :
    page === 'arig' ? { at: 0, has: `שם ${n.no}, ומקום כל אות`, miss: c ? 'כלום' : 'כרטיס לשם הזה', now: forName } :
    page === 'shem' ? { at: 0, has: 'ארבע תחנות בזמן', miss: c ? 'כלום' : 'התחנה של היום: הכרטיס שלך', now: forName } :
    page === 'sadna' ? { at: 1, has: ['שם', ...got].join(', '), miss: lack.join(', ') || 'כלום, הכרטיס מלא', now: lack.includes('תובנה') ? { t: 'לענות לשאלה שבצעד 3' } : lack.length ? { t: `להשלים ${lack[0]}` } : { t: 'לשחק בקלף', href: `#/hafisa/${n.no}` } } :
    page === 'hafisa' ? { at: toPrint ? 3 : 2, has: `${done.length} כתובים · ${printed.length} הודפסו`, miss: `${72 - done.length} לכתיבה · ${toPrint} להדפסה`, now: toPrint ? { t: 'לבחור "הכתובים" ולהדפיס' } : writeNext } :
    page === 'ktuvim' ? { at: 0, has: 'כתבות, מאמרים, מסות, יצירות', miss: 'כלום', now: { t: 'לבדוק במקורות', href: '#/mekorot' } } :
    { at: 0, has: 'שלוש טענות נספרות', miss: 'נוסח הספר מ-2003 לא נבדק', now: writeNext }
  return <aside className="leadbar" aria-label="הנחיה: איפה אני ומה עכשיו">
    <ol>{PATH.map((p, i) => <li key={p.id} className={i === v.at ? 'on' : i < v.at ? 'was' : ''}><a href={p.href}><i>{i + 1}</i>{p.label}</a></li>)}</ol>
    <span><b>יש</b>{v.has}</span><span><b>חסר</b>{v.miss}</span>
    {v.now.href ? <a className="now" href={v.now.href}><b>עכשיו</b>{v.now.t}<Ic k="step" /></a> : <span className="now"><b>עכשיו</b>{v.now.t}</span>}
  </aside>
}
