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
