import { nameOf, Rich, Sources, Tag, useCards, Legend } from '../ui'
import { EXAMPLES, todayNo, type Level } from '../names'
import { view2003 } from '../card'

const ORIGIN = { mine: 'כתבתי בעצמי', deck: 'מהחפיסה שלי', ai: 'הצעת בינה' }

function Stop({ when, sub, title, level, children }: { when: string; sub: string; title: string; level: Level; children: React.ReactNode }) {
  return <li className={`stop lv-${level}`}>
    <div className="when"><b>{when}</b><span>{sub}</span></div><i className="node" />
    <div className="lb"><h2>{title} <Tag level={level} /></h2>{children}</div>
  </li>
}
const Gap = ({ text, k }: { text: string; k: number }) => <li className={`gap g${k}`}><span>{text}</span><i /></li>

export default function Shem({ arg }: { arg: string }) {
  const n = nameOf(arg, todayNo())
  const cards = useCards()
  const mine = cards[n.no]
  const ex = EXAMPLES[n.no]
  const year = new Date().getFullYear(), v = view2003(n.no)
  const prev = n.no === 1 ? 72 : n.no - 1, next = n.no === 72 ? 1 : n.no + 1
  return <div className="shem">
    <aside className="who">
      <p className="eyebrow">סרגל הזמן · שם {n.no} מתוך 72</p>
      <div className="big heb">{n.letters}</div>
      <h1>הסגולה בת {year - 2003} שנים, <mark>השיטה בת 900</mark></h1>
      <p className="sub">ככל שיורדים בסרגל, הוודאות עולה.</p>
      <div className="acts">
        <a className="btn ghost" href={`#/shem/${next}`} aria-label="השם הבא">הבא</a>
        <a className="btn ghost" href={`#/shem/${prev}`} aria-label="השם הקודם">הקודם</a>
        <a className="btn ghost" href={`#/arig/${n.no}`}>באריג</a>
      </div>
      <Legend />
    </aside>
    <ol className="tl" aria-label="סרגל זמן, מהיום ועד המקרא">
      <Stop when={String(year)} sub="היום" title="הכרטיס: סגולה, תובנה, פעולה" level="imagine">
        {mine ? <><p className="seg">{mine.segula}</p><p><Rich text={mine.insight} /></p><p className="by">{ORIGIN[mine.origin]} · <a href={`#/sadna/${n.no}`}>עריכה</a></p></>
          : ex ? <><p className="seg">{ex.segula}</p><p><Rich text={ex.insight} /></p><p className="by">דוגמה שנכתבה לאפליקציה · <a href={`#/sadna/${n.no}`}>לכתוב כרטיס משלי</a></p></>
          : <p>עוד לא נכתב כרטיס לשם הזה. <a href={`#/sadna/${n.no}`}>לכתוב אותו בסדנה</a></p>}
      </Stop>
      <Gap text={`${year - 2003} שנים`} k={1} />
      <Stop when="2003" sub="ספר מודרני" title="נקודת מבט אחת, להיכרות" level="guess">
        {v && <p className="seg">{v.he}</p>}
        <p>כך מכנה את השם מרכז הקבלה, בעקבות ספרו של יהודה ברג. לכותרת <b>אין מקור קדום</b>, ולכן היא דוגמה לפרשנות שניתנה, לא בסיס.<br />שווה להכיר אותה כדי לראות עוד נקודת מבט.</p>
      </Stop>
      <Gap text="כ-900 שנה" k={2} />
      <Stop when="1100" sub={'רש"י, ואחריו הבהיר והזוהר'} title="השיטה: ישר, הפוך, ישר" level="reading">
        <p>הקריאה מיוחסת לרש"י על סוכה מה ע"א, ומופיעה בספר הבהיר ובזוהר לפרשת בשלח.<br />המסורת רואה ב-72 הצירופים <b>שם אחד ארוך</b>, ולא 72 סגולות נפרדות.</p>
      </Stop>
      <Gap text="יותר מאלף שנה" k={3} />
      <Stop when="המקרא" sub="שמות יד, יט עד כא" title="שלוש אותיות, משלוש מילים" level="fact">
        <Sources n={n} />
        <p>גימטריה: <b>{n.gematria}</b>. העמודה ה-<b>{n.no}</b> באריג. נספר מהנוסח בכל בנייה.</p>
      </Stop>
    </ol>
  </div>
}
