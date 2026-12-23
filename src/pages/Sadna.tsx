import { useEffect, useState } from 'react'
import { Field, go, nameOf, Sources, Tag, useCards } from '../ui'
import { Ic } from '../icons'
import { Flip } from '../card'
import { EXAMPLES, names, question, todayNo } from '../names'
import { askAI, askQuestion, removeCard, saveCard, type Card, type SaveState } from '../cloud'

const STATE: Record<SaveState, string> = { idle: '', saving: 'שומר', saved: 'נשמר בענן', waiting: 'נשמר במכשיר, יישלח לענן' }

export default function Sadna({ arg }: { arg: string }) {
  const n = nameOf(arg, todayNo())
  const cards = useCards()
  const blank: Card = { name_no: n.no, segula: '', insight: '', action: '', origin: 'mine' }
  const [c, setC] = useState<Card>(cards[n.no] ?? blank)
  const [state, setState] = useState<SaveState>('idle')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [flash, setFlash] = useState(false)
  const [q, setQ] = useState<string | null>(null)
  const [qBusy, setQBusy] = useState(false)
  useEffect(() => { setC(cards[n.no] ?? blank); setState('idle'); setErr(''); setQ(null) }, [n.no]) // eslint-disable-line
  useEffect(() => { if (state === 'idle' && cards[n.no]) setC(cards[n.no]) }, [cards]) // eslint-disable-line

  const set = (patch: Partial<Card>) => { const next = { ...c, ...patch }; setC(next); saveCard(next, setState) }
  const suggest = async () => {
    setBusy(true); setErr('')
    try { const o = await askAI({ letters: n.letters, words: n.words.map((w) => w.v), places: n.places, draft: [c.segula, c.insight].filter(Boolean).join(' ') })
      const lines = (t: string) => t.replace(/([.?])\s+/g, '$1\n').trim()
      // Her own insight is never overwritten: the AI then only completes what is still empty.
      const hers = c.origin !== 'ai' && c.insight.trim() !== ''
      set(hers ? { segula: c.segula.trim() ? c.segula : o.segula.replace(/\*\*/g, ''), action: c.action.trim() ? c.action : lines(o.action) }
        : { segula: o.segula.replace(/\*\*/g, ''), insight: lines(o.insight), action: lines(o.action), origin: 'ai' }); setFlash(true); setTimeout(() => setFlash(false), 1600) }
    catch (e) { setErr((e as Error).message) }
    setBusy(false)
  }
  const another = async () => {
    setQBusy(true); setErr('')
    try { setQ(await askQuestion({ letters: n.letters, words: n.words.map((w) => w.v), places: n.places, avoid: q ?? question(n) })) } catch (e) { setErr((e as Error).message) }
    setQBusy(false)
  }
  const mineFirst = c.origin !== 'ai' && c.insight.trim() !== ''
  const example = () => { const e = EXAMPLES[n.no]; if (e) set({ ...e, origin: 'mine' }) }
  const written = Object.keys(cards).map(Number).sort((a, b) => a - b)

  return <div className="sadna">
    <section className="form">
      <header>
        <p className="eyebrow">הסדנה · ארבעה צעדים</p>
        <h1>השם נתון, <mark>השאר נכתב עכשיו</mark> <Tag level="imagine" /></h1>
      </header>
      <ol className="steps">
        <li><b>1 · שם</b><div className="given"><span className="big heb">{n.letters}</span><Sources n={n} /></div></li>
        <li><b>2 · סגולה</b><Field label="כותרת של כמה מילים, בלי הבטחה" rows={1} value={c.segula} onChange={(v) => set({ segula: v.slice(0, 120), origin: c.origin === 'ai' ? 'mine' : c.origin })} max={120} /></li>
        <li><b>3 · תובנה</b><div><p className="askq"><Ic k="ask" /><span>{q ?? question(n)}</span><button onClick={another} disabled={qBusy}>{qBusy ? 'רגע' : 'שאלה אחרת מהבינה'}</button></p><Field label="עני בקולך, בכתב או בהקלטה" value={c.insight} onChange={(v) => set({ insight: v, origin: c.origin === 'ai' ? 'mine' : c.origin })} max={1500} /></div></li>
        <li><b>4 · פעולה</b><Field label="מעשה אחד קטן להיום" value={c.action} onChange={(v) => set({ action: v, origin: c.origin === 'ai' ? 'mine' : c.origin })} max={1500} /></li>
      </ol>
      <div className="bar">
        <button className="btn ai" onClick={suggest} disabled={busy}><Ic k="spark" />{busy ? 'הבינה כותבת, כמה שניות' : mineFirst ? 'שהבינה תשלים את החסר' : 'שהבינה תציע, ואני אערוך'}</button>
        <button className={`btn ghost ${c.origin === 'deck' ? 'on' : ''}`} aria-pressed={c.origin === 'deck'} onClick={() => set({ origin: c.origin === 'deck' ? 'mine' : 'deck' })}>הקלדתי מהחפיסה שלי</button>
        {EXAMPLES[n.no] && !cards[n.no] && <button className="btn ghost" onClick={example}>למלא מהדוגמה</button>}
        <span className="state" role="status">{err ? <span className="bad">{err}</span> : STATE[state]}</span>
      </div>
    </section>
    <aside className="out">
      <p className="hint">{busy ? 'הקלף מתמלא עוד רגע' : 'הקלף מתמלא תוך כדי כתיבה, הקלטה או הצעה'}</p>
      <div className={busy ? 'wait' : flash ? 'flash' : ''}><Flip no={n.no} card={c.segula || c.insight || c.action ? c : null} side="b" still /></div>
      <div className="acts">
        <a className="btn" href={`#/hafisa/${n.no}`}>לשחק ולהדפיס בחפיסה</a>
        {cards[n.no] && <button className="btn ghost" onClick={() => { removeCard(n.no); setC(blank); setState('idle') }}>מחיקה</button>}
      </div>
      <nav className="mine" aria-label="הכרטיסים שנכתבו">
        <small>{written.length ? `${written.length} כרטיסים נכתבו` : 'שלוש דוגמאות להתחלה'}</small>
        <div>{(written.length ? written : Object.keys(EXAMPLES).map(Number)).map((no) => <button key={no} className={`nm heb ${no === n.no ? 'sel' : ''}`} onClick={() => go(`/sadna/${no}`)}>{names[no - 1].letters}</button>)}</div>
      </nav>
    </aside>
  </div>
}
