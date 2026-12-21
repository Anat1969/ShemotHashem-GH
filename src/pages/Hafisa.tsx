import { useEffect, useMemo, useState } from 'react'
import { Rich, Tag, useCards } from '../ui'
import { names, todayNo } from '../names'
import { FaceA, FaceAB, FaceB, Flip, Lit, said } from '../card'

type Mode = 'day' | 'three' | 'quiz'
type Scope = 'all' | 'mine' | 'table'
const MODES: { id: Mode; label: string; how: string }[] = [
  { id: 'day', label: 'שם ליום', how: 'שם אחד ליום, לפי היום בשנה.\nקראי את שלוש המילים, נסחי קריאה משלך, ורק אז **הפכי את הקלף**.' },
  { id: 'three', label: 'שלושה פסוקים', how: 'שלושה קלפים, כסדר הסיפור: **מה מאחור, מה בין, מה נפתח**.\nהמקומות הם משחק דמיון על שלושת הפסוקים, לא ניבוי.' },
  { id: 'quiz', label: 'אימון', how: 'מאילו שלוש מילים נארג השם?\nכך **מפנימים את השיטה**: אות מכל פסוק, והאמצעית נספרת מהסוף.' },
]
const SPOTS = [
  { at: 'מאחור', verse: 'פסוק יט · וַיִּסַּע', ask: 'מה כבר זז מאחורייך?' },
  { at: 'בין', verse: 'פסוק כ · וַיָּבֹא בֵּין', ask: 'מה עומד בינך לבין הצעד?' },
  { at: 'נפתח', verse: 'פסוק כא · וַיִּבָּקְעוּ', ask: 'מה נפתח עכשיו?' },
]
const SIZES = { 9: { cols: 3, w: 63, h: 88, label: '9 בדף', note: '63 על 88 מ"מ, כמו קלף משחק' }, 16: { cols: 4, w: 49, h: 68.5, label: '16 בדף', note: '49 על 68 מ"מ, לכיס' } }
const pick = (k: number, not: number[] = []) => { const out: number[] = []; while (out.length < k) { const r = 1 + Math.floor(Math.random() * 72); if (!out.includes(r) && !not.includes(r)) out.push(r) } return out }
const key = (no: number) => names[no - 1].words.map((w) => w.c).join(' ')
function question(prev = 0) {
  const [no] = pick(1, [prev])
  const opts = [no]
  while (opts.length < 3) { const [o] = pick(1, opts); if (!opts.some((x) => key(x) === key(o))) opts.push(o) }
  return { no, opts: opts.sort(() => Math.random() - 0.5), got: 0 }
}

export default function Hafisa({ arg }: { arg: string }) {
  const cards = useCards()
  const start = /^\d+$/.test(arg) ? Math.min(72, Math.max(1, Number(arg))) : todayNo()
  const [mode, setMode] = useState<Mode>('day')
  const [one, setOne] = useState(start)
  const [three, setThree] = useState(() => pick(3))
  const [q, setQ] = useState(() => question())
  const [score, setScore] = useState({ ok: 0, n: 0 })
  const [scope, setScope] = useState<Scope>('all')
  const [size, setSize] = useState<9 | 16>(9)
  const [two, setTwo] = useState(true)
  useEffect(() => setOne(start), [start])

  const written = Object.keys(cards).map(Number).sort((a, b) => a - b)
  const table = mode === 'day' ? [one] : mode === 'three' ? three : [q.no]
  const list = scope === 'all' ? names.map((n) => n.no) : scope === 'mine' ? written : table
  const S = SIZES[size]
  const per = size
  const pages = useMemo(() => Array.from({ length: Math.ceil(list.length / per) }, (_, i) => list.slice(i * per, i * per + per)), [list.join(','), per]) // eslint-disable-line
  const answer = (o: number) => { if (q.got) return; setQ({ ...q, got: o }); setScore({ ok: score.ok + (o === q.no ? 1 : 0), n: score.n + 1 }) }

  const sheet = (nos: number[], i: number, back: boolean) => <section className={`sheet ${back ? 'back' : ''}`} key={`${i}${back}`}>
    <small>שמות השם · דף {i + 1} מתוך {pages.length} · {two ? (back ? 'צד הדמיון' : 'צד העובדה') : 'צד אחד'} · גוזרים על הקו המקווקו</small>
    <div className="cut" style={{ gridTemplateColumns: `repeat(${S.cols}, ${S.w}mm)`, ['--w' as string]: `${S.w}mm`, ['--h' as string]: `${S.h}mm` }}>
      {nos.map((no) => { const n = names[no - 1]; const s = said(no, cards); return two ? (back ? <FaceB key={no} n={n} s={s} /> : <FaceA key={no} n={n} />) : <FaceAB key={no} n={n} s={s} /> })}
    </div>
  </section>

  return <div className="hafisa">
    <section className="table">
      <header>
        <p className="eyebrow">החפיסה · {written.length} מתוך 72 כתובים, השאר ריקים לכתיבה ביד</p>
        <h1>שולפים שם, <mark>קוראים לבד</mark>, ורק אז הופכים</h1>
      </header>
      <div className="bar">
        <div className="seg3" role="group" aria-label="צורת המשחק">{MODES.map((m) => <button key={m.id} className={mode === m.id ? 'on' : ''} aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>{m.label}</button>)}</div>
        {mode === 'day' && <><button className="btn" onClick={() => setOne(pick(1, [one])[0])}>לשלוף שם אחר</button>{one !== todayNo() && <button className="btn ghost" onClick={() => setOne(todayNo())}>חזרה לשם של היום</button>}</>}
        {mode === 'three' && <button className="btn" onClick={() => setThree(pick(3))}>לשלוף שלושה</button>}
        {mode === 'quiz' && <><button className="btn" onClick={() => setQ(question(q.no))}>{q.got ? 'השם הבא' : 'לדלג'}</button><span className="state" role="status">{score.n ? `${score.ok} מתוך ${score.n} נכונים` : 'עוד לא ענית'}</span></>}
      </div>
      <p className="how"><Rich text={MODES.find((m) => m.id === mode)!.how} /> {mode === 'three' && <Tag level="imagine" />}</p>

      {mode === 'day' && <div className="felt one">
        <Flip key={one} no={one} cards={cards} />
        <div className="by-card">
          <p><b>1.</b> קראי את השם ואת שלוש המילים.</p>
          <p><b>2.</b> אמרי בקול: מה את קוראת כאן.</p>
          <p><b>3.</b> הפכי, והשווי לכתוב.</p>
          <div className="acts"><a className="btn ghost" href={`#/sadna/${one}`}>{cards[one] ? 'לערוך בסדנה' : 'לכתוב בסדנה'}</a><a className="btn ghost" href={`#/shem/${one}`}>ארבע השכבות</a></div>
        </div>
      </div>}
      {mode === 'three' && <div className="felt">{three.map((no, i) => <figure key={`${no}${i}`}>
        <figcaption><b>{SPOTS[i].at}</b><small className="heb">{SPOTS[i].verse}</small></figcaption>
        <Flip no={no} cards={cards} delay={i * 110} />
        <p>{SPOTS[i].ask}</p>
      </figure>)}</div>}
      {mode === 'quiz' && <div className="felt one">
        <div className="flip still" key={q.no}><span><FaceA n={names[q.no - 1]} hide={!q.got} /></span></div>
        <div className={`opts ${q.got ? 'done' : ''}`} role="group" aria-label="שלוש אפשרויות">{q.opts.map((o) => <button key={o} disabled={!!q.got} className={q.got ? (o === q.no ? 'ok' : o === q.got ? 'no' : '') : ''} onClick={() => answer(o)}>
          {names[o - 1].cells.map((_, i) => <Lit key={i} n={names[o - 1]} i={i} plain={!q.got || o !== q.no} />)}
        </button>)}
          <p className="state" role="status">{q.got ? (q.got === q.no ? 'נכון. האותיות המסומנות הן השם.' : 'לא הפעם. האותיות המסומנות הן השם.') : 'בקלף המילים מוסתרות. בחרי שלישייה.'}</p>
        </div>
      </div>}
    </section>

    <aside className="press">
      <h2>מהמסך לשולחן</h2>
      <div className="pr"><div className="os">
      <div className="opt"><small>מה מדפיסים</small><div className="seg3" role="group" aria-label="מה מדפיסים">
        <button className={scope === 'all' ? 'on' : ''} onClick={() => setScope('all')}>כל 72</button>
        <button className={scope === 'mine' ? 'on' : ''} disabled={!written.length} onClick={() => setScope('mine')}>הכתובים ({written.length})</button>
        <button className={scope === 'table' ? 'on' : ''} onClick={() => setScope('table')}>מה שעל השולחן</button></div></div>
      <div className="opt"><small>גודל · {S.note}</small><div className="seg3" role="group" aria-label="גודל">
        {([9, 16] as const).map((k) => <button key={k} className={size === k ? 'on' : ''} onClick={() => setSize(k)}>{SIZES[k].label}</button>)}</div></div>
      <div className="opt"><small>צדדים · {two ? 'עובדה מלפנים, דמיון מאחור' : 'הכול על פנים אחד'}</small><div className="seg3" role="group" aria-label="צדדים">
        <button className={two ? 'on' : ''} onClick={() => setTwo(true)}>שני צדדים</button>
        <button className={!two ? 'on' : ''} onClick={() => setTwo(false)}>צד אחד</button></div></div>
      </div>
      <div className="pv" aria-hidden="true">{pages[0] && sheet(pages[0], 0, false)}</div></div>
      <p className="sum"><b>{list.length}</b> קלפים · <b>{pages.length}</b> דפי נייר · <b>{(S.cols + 1) * 2}</b> חיתוכים ישרים בדף</p>
      <div className="acts"><button className="btn" disabled={!list.length} onClick={() => print()}>להדפיס או לשמור כקובץ</button></div>
      <p className="tip">{two ? 'בהדפסה דו צדדית: היפוך על הצלע הארוכה.' : 'צד אחד: בלי יישור בין פנים לגב.'} בלי שוליים ובגודל 100%. נייר 200 גרם ומעלה.</p>
    </aside>

    <div className="sheets">{pages.flatMap((nos, i) => (two ? [sheet(nos, i, false), sheet(nos, i, true)] : [sheet(nos, i, false)]))}</div>
  </div>
}
