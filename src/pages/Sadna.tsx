import { useEffect, useState } from 'react'
import { Field, go, nameOf, Rich, Sources, Tag, useCards } from '../ui'
import { EXAMPLES, names, todayNo } from '../names'
import { askAI, removeCard, saveCard, type Card, type Origin, type SaveState } from '../cloud'

const ORIGINS: { id: Origin; label: string }[] = [{ id: 'mine', label: 'כתבתי בעצמי' }, { id: 'deck', label: 'מהחפיסה שלי' }, { id: 'ai', label: 'הצעת בינה' }]
const STATE: Record<SaveState, string> = { idle: '', saving: 'שומר', saved: 'נשמר בענן', waiting: 'נשמר במכשיר, יישלח לענן' }

export default function Sadna({ arg }: { arg: string }) {
  const n = nameOf(arg, todayNo())
  const cards = useCards()
  const blank: Card = { name_no: n.no, segula: '', insight: '', action: '', origin: 'mine' }
  const [c, setC] = useState<Card>(cards[n.no] ?? blank)
  const [state, setState] = useState<SaveState>('idle')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  useEffect(() => { setC(cards[n.no] ?? blank); setState('idle'); setErr('') }, [n.no]) // eslint-disable-line
  useEffect(() => { if (state === 'idle' && cards[n.no]) setC(cards[n.no]) }, [cards]) // eslint-disable-line

  const set = (patch: Partial<Card>) => { const next = { ...c, ...patch }; setC(next); saveCard(next, setState) }
  const suggest = async () => {
    setBusy(true); setErr('')
    try { const o = await askAI({ letters: n.letters, words: n.words.map((w) => w.v), draft: [c.segula, c.insight].filter(Boolean).join(' ') })
      const lines = (t: string) => t.replace(/([.?])\s+/g, '$1\n').trim()
      set({ segula: o.segula.replace(/\*\*/g, ''), insight: lines(o.insight), action: lines(o.action), origin: 'ai' }) }
    catch (e) { setErr((e as Error).message) }
    setBusy(false)
  }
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
        <li><b>2 · סגולה</b><input value={c.segula} maxLength={120} onChange={(e) => set({ segula: e.target.value })} placeholder="כותרת של כמה מילים, בלי הבטחה" aria-label="סגולה" /></li>
        <li><b>3 · תובנה</b><Field label="מה אפשר לקרוא בשלוש המילים יחד" value={c.insight} onChange={(v) => set({ insight: v })} max={1500} /></li>
        <li><b>4 · פעולה</b><Field label="מעשה אחד קטן להיום" value={c.action} onChange={(v) => set({ action: v })} max={1500} /></li>
      </ol>
      <div className="bar">
        <div className="seg3" role="group" aria-label="מאיפה הכרטיס">{ORIGINS.map((o) => <button key={o.id} className={c.origin === o.id ? 'on' : ''} aria-pressed={c.origin === o.id} onClick={() => set({ origin: o.id })}>{o.label}</button>)}</div>
        <button className="btn" onClick={suggest} disabled={busy}>{busy ? 'הבינה כותבת' : 'הצעה מהבינה'}</button>
        {EXAMPLES[n.no] && !cards[n.no] && <button className="btn ghost" onClick={example}>למלא מהדוגמה</button>}
        <span className="state" role="status">{err ? <span className="bad">{err}</span> : STATE[state]}</span>
      </div>
    </section>
    <aside className="out">
      <article className="card" aria-label="הכרטיס">
        <small>שם {n.no} מתוך 72</small>
        <div className="big heb">{n.letters}</div>
        <h2>{c.segula || 'הסגולה תופיע כאן'}</h2>
        {c.insight && <p><Rich text={c.insight} /></p>}
        {c.action && <p className="do"><Rich text={c.action} /></p>}
        <footer>{ORIGINS.find((o) => o.id === c.origin)?.label} · דמיון, לא הבטחה</footer>
      </article>
      <div className="acts">
        <button className="btn ghost" onClick={() => print()}>הדפסה או שמירה כקובץ</button>
        {cards[n.no] && <button className="btn ghost" onClick={() => { removeCard(n.no); setC(blank); setState('idle') }}>מחיקה</button>}
      </div>
      <nav className="mine" aria-label="הכרטיסים שנכתבו">
        <small>{written.length ? `${written.length} כרטיסים נכתבו` : 'שלוש דוגמאות להתחלה'}</small>
        <div>{(written.length ? written : Object.keys(EXAMPLES).map(Number)).map((no) => <button key={no} className={`nm heb ${no === n.no ? 'sel' : ''}`} onClick={() => go(`/sadna/${no}`)}>{names[no - 1].letters}</button>)}</div>
      </nav>
    </aside>
  </div>
}
