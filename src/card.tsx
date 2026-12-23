import { useEffect, useState } from 'react'
import { EXAMPLES, heb, names, type Name } from './names'
import { Rich } from './ui'
import { Ic, type IconKey } from './icons'
import type { Card } from './cloud'
import berg from './data/berg2003.json'

/** What a card says: the user's own card, then an example written for the app, then nothing (a card to write by hand). */
export type Said = { segula: string; insight: string; action: string; by: string }
const BY: Record<string, string> = { mine: 'כתבתי בעצמי', deck: 'מהחפיסה שלי', ai: 'הצעת בינה' }
export function said(no: number, cards: Record<number, Card>, draft?: Card | null): Said | null {
  const c = draft === undefined ? cards[no] : draft
  if (c) return { segula: c.segula, insight: c.insight, action: c.action, by: BY[c.origin] }
  const e = draft === undefined ? EXAMPLES[no] : undefined
  return e ? { ...e, by: 'דוגמה של האפליקציה' } : null
}

/** The 2003 viewpoint: a title a modern book gave the name. Shown to get to know it, never as a basis. */
export const view2003 = (no: number) => (berg.names as { no: number; en: string; he: string }[]).find((b) => b.no === no && b.he) ?? null

const VERSE = ['יט', 'כ', 'כא']
const ROW: IconKey[] = ['cloud', 'moon', 'wave']
const clusters = (v: string) => v.match(/[\u05D0-\u05EA][\u0591-\u05C7]*/g) ?? [v]

/** A source word, with the one letter the name takes from it marked. */
export function Lit({ n, i, plain }: { n: Name; i: number; plain?: boolean }) {
  return <span className="heb w">{clusters(n.words[i].v).map((c, k) => (!plain && k === n.cells[i].at ? <b key={k}>{c}</b> : c))}</span>
}

/** The corner index, as on a playing card: the serial number in letters on a tile, and in digits beside it. */
const Index = ({ n }: { n: Name }) => <><span className="ix heb">{heb(n.no)}</span><span className="no">{n.no}</span></>
const Foot = ({ n, children }: { n: Name; children: React.ReactNode }) => <footer>{children}<span className="ix mini heb" aria-hidden="true">{heb(n.no)}</span></footer>

/** Side A, the fact: the name, the three words it is woven from, and its place among the 72. */
export function FaceA({ n, hide }: { n: Name; hide?: boolean }) {
  return <div className={`kf a ${hide ? 'hide' : ''}`}>
    <header><Index n={n} /><span className="lv"><Ic k="count" />עובדה</span></header>
    <div className="nm-big heb">{n.letters}{n.kin.length > 0 && <small>אותן מילים: {[n.no, ...n.kin].sort((a, b) => a - b).map(heb).join(' · ')}</small>}</div>
    <ol className="threads">{n.cells.map((_, i) => <li key={i} className={i === 1 ? 'rev' : ''}>
      <i className="heb">{n.letters[i]}</i><Lit n={n} i={i} /><small>{n.places[i]} · {VERSE[i]}<Ic k={ROW[i]} /></small>
    </li>)}</ol>
    <Foot n={n}><span>גימטריה {n.gematria}</span><span className="pos"><i style={{ insetInlineStart: `${((n.no - 1) / 71) * 100}%` }} /></span></Foot>
  </div>
}

function Body({ s }: { s: Said | null }) {
  if (!s) return <>
    <div className="hand"><small><Ic k="spark" />סגולה</small><u /></div>
    <div className="hand grow"><small><Ic k="eye" />תובנה · מה אני קוראת בשלוש המילים</small><u /><u /><u /></div>
    <div className="hand"><small><Ic k="step" />פעולה · מעשה אחד קטן</small><u /><u /></div>
  </>
  return <>
    <h3 className="heb">{s.segula || 'סגולה'}</h3>
    <div className="ins"><small><Ic k="eye" />תובנה</small><p><Rich text={s.insight} /></p></div>
    <div className="do"><i className="box" /><div><small><Ic k="step" />פעולה · לסמן כשנעשתה</small><p><Rich text={s.action} /></p></div></div>
  </>
}

/** Side B, the imagination: what someone reads into the name today. Empty cards carry lines for a pen. */
export function FaceB({ n, s }: { n: Name; s: Said | null }) {
  return <div className={`kf b ${s ? '' : 'blank'}`}>
    <header><Index n={n} /><b className="kn heb">{n.letters}</b><span className="lv"><Ic k="spark" />דמיון</span></header>
    <Body s={s} />
    <Foot n={n}><span>{s ? s.by : 'לכתיבה ביד'}</span><span>לא הבטחה</span></Foot>
  </div>
}

/** The same side B, lent to another voice: what a 2003 book called this name. */
export function Face2003({ n }: { n: Name }) {
  const v = view2003(n.no)
  return <div className="kf b v03">
    <header><Index n={n} /><b className="kn heb">{n.letters}</b><span className="lv"><Ic k="ask" />נקודת מבט</span></header>
    <h3 className="heb">{v ? v.he : 'לא נמצאה כותרת מאומתת'}</h3>
    <div className="ins"><small><Ic k="book" />כך מכנה אותו מרכז הקבלה, מאז 2003</small>
      <p><Rich text={'זו כותרת של זרם אחד, לא של המסורת.\n**אין לה מקור קדום**, ולכן היא כאן להיכרות, לא לשימוש.'} /></p></div>
    <div className="do"><i className="box round" /><div><small><Ic k="eye" />שאלה</small><p>מה בכותרת הזו מדבר אלייך, ומה לא?</p></div></div>
    <Foot n={n}><span>מרכז הקבלה</span><span>{v ? v.en : ''}</span></Foot>
  </div>
}

/** Both sides on one face, for printing on one side of the paper. */
export function FaceAB({ n, s }: { n: Name; s: Said | null }) {
  return <div className={`kf ab ${s ? '' : 'blank'}`}>
    <header><Index n={n} /><span className="ws">{n.cells.map((_, i) => <Lit key={i} n={n} i={i} />)}</span></header>
    <div className="nm-big heb">{n.letters}</div>
    <Body s={s} />
    <Foot n={n}><span>{s ? s.by : 'לכתיבה ביד'}</span><span>דמיון, לא הבטחה</span></Foot>
  </div>
}

/** The rules of play, each on a card of its own, in the same language as the deck. */
export type GuideKey = 'method' | 'day' | 'three' | 'quiz' | 'legend'
export const GUIDES: GuideKey[] = ['method', 'day', 'three', 'quiz', 'legend']
const G: Record<Exclude<GuideKey, 'legend'>, { icon: IconKey; title: string; steps: string[]; note: string }> = {
  method: { icon: 'thread', title: 'כך נארג שם', steps: ['שלושה פסוקים רצופים, ובכל אחד **72 אותיות**.', 'אות מהראשון, אות מהשני **מהסוף**, אות מהשלישי.', 'שלוש האותיות, זו מעל זו, הן **השם**.'], note: 'הספירה היא עובדה. הקריאה מהסוף היא השיטה.' },
  day: { icon: 'day', title: 'שם ליום', steps: ['שלפי קלף אחד, **צד העובדה** למעלה.', 'קראי את שלוש המילים, ואמרי בקול מה את קוראת.', 'הפכי, השווי לכתוב, ועשי את **הפעולה**.'], note: 'סמני את המשבצת כשהפעולה נעשתה.' },
  three: { icon: 'three', title: 'שלושה פסוקים', steps: ['**מאחור:** מה כבר זז.', '**בין:** מה עומד בינך לבין הצעד.', '**נפתח:** מה אפשרי עכשיו.'], note: 'שלושה קלפים, מימין לשמאל. משחק דמיון, לא ניבוי.' },
  quiz: { icon: 'target', title: 'אימון', steps: ['כסי את שלוש המילים, והביטי רק בשם.', 'נחשי מאילו מילים הוא נארג, וגלי.', 'סדרי את החפיסה לפי המספר: **הקצוות יקראו את הפסוקים**.'], note: 'כך מפנימים את השיטה, ולא רק את התוצאה.' },
}
export function Guide({ k }: { k: GuideKey }) {
  if (k === 'legend') return <div className="kf g">
    <header><span className="ix"><Ic k="book" /></span><b className="gt">מקרא</b></header>
    <ul className="leg">
      <li className="lv-fact"><Ic k="count" /><b>עובדה</b><span>אפשר לספור ולבדוק</span></li>
      <li className="lv-reading"><Ic k="book" /><b>פרשנות</b><span>מסורת עם מקור</span></li>
      <li className="lv-guess"><Ic k="ask" /><b>השערה</b><span>סביר, לא אומת</span></li>
      <li className="lv-imagine"><Ic k="spark" /><b>דמיון</b><span>נכתב היום</span></li>
    </ul>
    <ul className="leg rows">
      <li><Ic k="cloud" /><b>פסוק יט</b><span>הענן נוסע</span></li>
      <li><Ic k="moon" /><b>פסוק כ</b><span>הלילה מואר</span></li>
      <li><Ic k="wave" /><b>פסוק כא</b><span>הים נבקע</span></li>
    </ul>
    <footer><span>המספר באותיות ובספרות, 1 עד 72</span></footer>
  </div>
  const g = G[k]
  return <div className="kf g">
    <header><span className="ix"><Ic k={g.icon} /></span><b className="gt">{g.title}</b></header>
    <ol className="gs">{g.steps.map((s, i) => <li key={i}><b>{i + 1}</b><p><Rich text={s} /></p></li>)}</ol>
    <p className="gn">{g.note}</p>
    <footer><span>שמות השם · קלף הוראות</span></footer>
  </div>
}
/** The back of a rules card: the three threads and the column, nothing else. */
export const GuideBack = () => <div className="kf g gb"><svg viewBox="0 0 96 96" aria-hidden="true"><g fill="none" strokeWidth="5" strokeLinecap="round"><path d="M10 28h76M10 66h76" stroke="currentColor" /><path d="M10 47h76" stroke="var(--reading)" /><path d="M62 16v64" stroke="var(--gold)" strokeWidth="8" /></g></svg><small>שמות השם</small></div>

/** A card on the table: a click turns it over, and a button under it lends side B to the 2003 viewpoint. */
export function Flip({ no, card, side = 'a', delay = 0, cards = {}, still }: { no: number; card?: Card | null; side?: 'a' | 'b'; delay?: number; cards?: Record<number, Card>; still?: boolean }) {
  const n = names[no - 1]
  const [on, setOn] = useState(side === 'b')
  const [alt, setAlt] = useState(false)
  useEffect(() => { setOn(side === 'b'); setAlt(false) }, [no, side])
  const turn = () => { if (!still) setOn((v) => !v) }
  return <div className="seat" style={{ animationDelay: `${delay}ms` }}>
    <div className={`flip ${on ? 'on' : ''} ${still ? 'still' : ''}`} role={still ? undefined : 'button'} tabIndex={still ? undefined : 0}
      aria-label={still ? undefined : `הקלף ${n.letters}, ${on ? 'צד הדמיון' : 'צד העובדה'}. לחיצה הופכת`} aria-pressed={still ? undefined : on}
      onClick={turn} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn() } }}>
      <span><FaceA n={n} />{alt ? <Face2003 n={n} /> : <FaceB n={n} s={said(no, cards, card)} />}</span>
    </div>
    <div className="under">
      {!still && <button onClick={turn}><Ic k="flip" />להפוך</button>}
      {view2003(no) && <button className={alt ? 'on' : ''} aria-pressed={alt} onClick={() => { setAlt(!alt); setOn(true) }}><Ic k="ask" />{alt ? 'חזרה לקלף' : 'נקודת מבט מ-2003'}</button>}
    </div>
  </div>
}
