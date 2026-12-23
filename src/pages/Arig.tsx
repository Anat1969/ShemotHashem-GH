import { useState } from 'react'
import { go, nameOf, Sources, useCards, useWidth } from '../ui'
import { names, todayNo, weave } from '../names'

const ROWS = [{ ref: 'יט', dir: 'ישר' }, { ref: 'כ', dir: 'הפוך' }, { ref: 'כא', dir: 'ישר' }]

export default function Arig({ arg }: { arg: string }) {
  const sel = nameOf(arg, todayNo())
  const [hover, setHover] = useState<number | null>(null)
  const cards = useCards()
  const w = useWidth()
  const per = w >= 1150 ? 72 : w >= 620 ? 36 : 18
  const lit = hover ?? sel.no
  const chunks = Array.from({ length: 72 / per }, (_, k) => Array.from({ length: per }, (_, j) => k * per + j))
  return <div className="arig">
    <header>
      <p className="eyebrow">האריג</p>
      <h1>כל עמודה היא שם: <mark className="heb">{names[lit - 1].letters}</mark> הוא העמודה ה-{lit}</h1>
    </header>
    <section className="loom" onMouseLeave={() => setHover(null)}>
      {chunks.map((cols, k) => <div className="seg" key={k} style={{ gridTemplateColumns: `4.2em repeat(${per}, minmax(0, 1fr))` }}>
        {ROWS.map((r, ri) => [
          <span className={`rl ${ri === 1 ? 'rev' : ''}`} key={`l${ri}`}>{r.ref} <small>{r.dir}</small></span>,
          ...cols.map((c) => <button key={`${ri}-${c}`} className={`cell heb ${c + 1 === sel.no ? 'sel' : ''} ${c + 1 === lit ? 'lit' : ''} ${ri === 1 ? 'rev' : ''}`}
            onMouseEnter={() => setHover(c + 1)} onFocus={() => setHover(c + 1)} onClick={() => go(`/arig/${c + 1}`)} aria-label={`שם ${c + 1}, ${names[c].letters}`}>{weave[ri][c].ch}</button>),
        ])}
      </div>)}
    </section>
    <div className="under">
      <section className="all" aria-label="72 השמות">
        {names.map((n) => <button key={n.no} className={`nm heb ${n.no === sel.no ? 'sel' : ''} ${n.no === lit ? 'lit' : ''} ${cards[n.no] ? 'has' : ''} ${sel.kin.includes(n.no) ? 'kin' : ''}`}
          onMouseEnter={() => setHover(n.no)} onMouseLeave={() => setHover(null)} onClick={() => go(`/arig/${n.no}`)} title={`שם ${n.no}`}>{n.letters}</button>)}
      </section>
      <aside className="pick">
        <div className="big heb">{sel.letters}</div>
        <p className="meta">שם <b>{sel.no}</b> מתוך 72 · גימטריה <b>{sel.gematria}</b>{sel.no === todayNo() && <> · <mark>השם של היום</mark></>}</p>
        <Sources n={sel} />
        <p className="meta kinline">{sel.kin.length ? <>אותן שלוש מילים גם ב: {sel.kin.map((k) => <a key={k} className="heb" href={`#/arig/${k}`}>{names[k - 1].letters}</a>)} · <b>ההבדל הוא מקום האות</b></> : 'השם היחיד על שלוש המילים האלה'}</p>
        <div className="acts">
          <a className="btn" href={`#/shem/${sel.no}`}>סרגל הזמן של השם</a>
          <a className="btn ghost" href={`#/sadna/${sel.no}`}>{cards[sel.no] ? 'הכרטיס שלי' : 'לכתוב כרטיס'}</a>
        </div>
      </aside>
    </div>
  </div>
}
