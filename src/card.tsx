import { useEffect, useState } from 'react'
import { EXAMPLES, names, type Name } from './names'
import { Rich } from './ui'
import type { Card } from './cloud'

/** What a card says: the user's own card, then an example written for the app, then nothing (a card to write by hand). */
export type Said = { segula: string; insight: string; action: string; by: string }
const BY: Record<string, string> = { mine: 'כתבתי בעצמי', deck: 'מהחפיסה שלי', ai: 'הצעת בינה' }
export function said(no: number, cards: Record<number, Card>, draft?: Card | null): Said | null {
  const c = draft === undefined ? cards[no] : draft
  if (c) return { segula: c.segula, insight: c.insight, action: c.action, by: BY[c.origin] }
  const e = draft === undefined ? EXAMPLES[no] : undefined
  return e ? { ...e, by: 'דוגמה של האפליקציה' } : null
}

const VERSE = ['יט', 'כ', 'כא']
const clusters = (v: string) => v.match(/[\u05D0-\u05EA][\u0591-\u05C7]*/g) ?? [v]

/** A source word, with the one letter the name takes from it marked. */
export function Lit({ n, i, plain }: { n: Name; i: number; plain?: boolean }) {
  return <span className="heb w">{clusters(n.words[i].v).map((c, k) => (!plain && k === n.cells[i].at ? <b key={k}>{c}</b> : c))}</span>
}

/** Side A, the fact: the name, the three words it is woven from, and its place among the 72. */
export function FaceA({ n, hide }: { n: Name; hide?: boolean }) {
  return <div className={`kf a ${hide ? 'hide' : ''}`}>
    <header><b>{n.no}</b><span>עובדה · מן הכתוב</span></header>
    <div className="nm-big heb">{n.letters}</div>
    <ol className="threads">{n.cells.map((_, i) => <li key={i} className={i === 1 ? 'rev' : ''}>
      <i className="heb">{n.letters[i]}</i><Lit n={n} i={i} /><small>{VERSE[i]}{i === 1 ? ' · מהסוף' : ''}</small>
    </li>)}</ol>
    <footer><span>גימטריה {n.gematria}</span><span className="pos"><i style={{ insetInlineStart: `${((n.no - 1) / 71) * 100}%` }} /></span><span>{n.no} מתוך 72</span></footer>
  </div>
}

function Body({ s }: { s: Said | null }) {
  if (!s) return <>
    <div className="hand"><small>סגולה</small><u /></div>
    <div className="hand grow"><small>תובנה · מה אני קוראת בשלוש המילים</small><u /><u /><u /></div>
    <div className="hand"><small>פעולה · מעשה אחד קטן</small><u /><u /></div>
  </>
  return <>
    <h3 className="heb">{s.segula || 'סגולה'}</h3>
    <div className="ins"><small>תובנה</small><p><Rich text={s.insight} /></p></div>
    <div className="do"><i className="box" /><div><small>פעולה · לסמן כשנעשתה</small><p><Rich text={s.action} /></p></div></div>
  </>
}

/** Side B, the imagination: what someone reads into the name today. Empty cards carry lines for a pen. */
export function FaceB({ n, s }: { n: Name; s: Said | null }) {
  return <div className={`kf b ${s ? '' : 'blank'}`}>
    <header><b className="heb">{n.letters}</b><span>דמיון · נכתב היום</span></header>
    <Body s={s} />
    <footer><span>{s ? s.by : 'לכתיבה ביד'}</span><span>לא הבטחה</span><span>{n.no}</span></footer>
  </div>
}

/** Both sides on one face, for printing on one side of the paper. */
export function FaceAB({ n, s }: { n: Name; s: Said | null }) {
  return <div className={`kf ab ${s ? '' : 'blank'}`}>
    <header><b>{n.no}</b><span>{n.cells.map((_, i) => <Lit key={i} n={n} i={i} />)}</span></header>
    <div className="nm-big heb">{n.letters}</div>
    <Body s={s} />
    <footer><span>{s ? s.by : 'לכתיבה ביד'}</span><span>דמיון, לא הבטחה</span><span>{n.no}</span></footer>
  </div>
}

/** A card on the table: a click turns it over. */
export function Flip({ no, card, side = 'a', delay = 0, cards = {} }: { no: number; card?: Card | null; side?: 'a' | 'b'; delay?: number; cards?: Record<number, Card> }) {
  const n = names[no - 1]
  const [on, setOn] = useState(side === 'b')
  useEffect(() => setOn(side === 'b'), [no, side])
  const turn = () => setOn((v) => !v)
  return <div className={`flip ${on ? 'on' : ''}`} role="button" tabIndex={0} style={{ animationDelay: `${delay}ms` }}
    aria-label={`הקלף ${n.letters}, ${on ? 'צד הדמיון' : 'צד העובדה'}. לחיצה הופכת`} aria-pressed={on}
    onClick={turn} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn() } }}>
    <span><FaceA n={n} /><FaceB n={n} s={said(no, cards, card)} /></span>
  </div>
}
