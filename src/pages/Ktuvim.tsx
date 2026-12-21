import { Legend, Rich, Tag } from '../ui'
import { EXAMPLES, names } from '../names'
import { KINDS, WRITINGS, sourcesOf, type Kind, type Writing } from '../data/writings'

const ORDER: Kind[] = ['katava', 'maamar', 'masa']
const minutes = (w: Writing) => Math.max(1, Math.round((w.blocks.map((b) => b.t).join(' ') + w.end.t).split(/\s+/).length / 130))
const byId = (id?: string) => WRITINGS.find((w) => w.id === id)

function Reader({ w }: { w: Writing }) {
  const from = byId(w.from), next = byId(w.next), src = sourcesOf(w)
  return <div className="read">
    <article>
      <p className="eyebrow">{KINDS[w.kind].label} · {KINDS[w.kind].how} · {minutes(w)} דקות קריאה</p>
      <h1>{w.title}</h1>
      <p className="sub">{w.lead}</p>
      {w.blocks.map((b, i) => <section key={i} className={`para lv-${b.l}`}>
        <div className="ph">{b.h && <h2>{b.h}</h2>}<Tag level={b.l} /></div>
        <p><Rich text={b.t} /></p>
      </section>)}
      <section className="end"><small>{w.end.label}</small><p><Rich text={w.end.t} /></p></section>
    </article>
    <aside>
      <a className="btn ghost" href="#/ktuvim">כל הכתובים</a>
      {w.trust && <div className="side"><small>מד ודאות של ההכרעה</small><span className="meter" aria-label={`${w.trust} מתוך 5`}>{[1, 2, 3, 4, 5].map((k) => <i key={k} className={k <= w.trust! ? 'on lv-fact' : ''} />)}</span></div>}
      {from && <div className="side"><small>התפתח מתוך</small><a href={`#/ktuvim/${from.id}`}>{KINDS[from.kind].label}: {from.title}</a></div>}
      {next && <div className="side"><small>ממשיך אל</small><a href={`#/ktuvim/${next.id}`}>{KINDS[next.kind].label}: {next.title}</a></div>}
      <div className="side"><small>מקורות</small>{src.length ? <ul>{src.map((s) => <li key={s.u}><a href={s.u} target="_blank" rel="noreferrer">{s.t}</a></li>)}</ul> : <span>מסה בלי מקור חיצוני.</span>}</div>
      <Legend />
      <button className="btn ghost" onClick={() => print()}>הדפסה או שמירה כקובץ</button>
    </aside>
  </div>
}

export default function Ktuvim({ arg }: { arg: string }) {
  const w = byId(arg)
  if (w) return <Reader w={w} />
  return <div className="ktuvim">
    <header><p className="eyebrow">כתובים · ארבעה מנגנוני חשיבה</p><h1>אותו ידע, <mark>ארבע דרכים לחשוב עליו</mark></h1></header>
    <div className="cols">
      {ORDER.map((k) => <section key={k}>
        <h2>{KINDS[k].label} <small>{KINDS[k].verb}</small></h2>
        <p className="how">{KINDS[k].how}</p>
        {WRITINGS.filter((x) => x.kind === k).map((x) => <a key={x.id} href={`#/ktuvim/${x.id}`} className="piece"><b>{x.title}</b><span>{x.lead}</span><small>{minutes(x)} דקות{x.from ? ` · מתוך ${KINDS[byId(x.from)!.kind].label}` : ''}</small></a>)}
      </section>)}
      <section>
        <h2>{KINDS.yetzira.label} <small>{KINDS.yetzira.verb}</small></h2>
        <p className="how">{KINDS.yetzira.how}</p>
        {Object.entries(EXAMPLES).map(([no, e]) => <a key={no} href={`#/shem/${no}`} className="piece im"><b><span className="heb">{names[+no - 1].letters}</span> · {e.segula}</b><span>כרטיס לשם {no}, מתוך שלוש מילות המקור.</span><small>מבט אחד</small></a>)}
      </section>
    </div>
  </div>
}
