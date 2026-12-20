import { nameOf, Rich, Sources, Tag, useCards, Legend } from '../ui'
import { EXAMPLES, todayNo, type Level } from '../names'

const ORIGIN = { mine: 'כתבתי בעצמי', deck: 'מהחפיסה שלי', ai: 'הצעת בינה' }

function Layer({ n, when, title, level, children }: { n: number; when: string; title: string; level: Level; children: React.ReactNode }) {
  return <section className={`layer lv-${level}`}>
    <div className="lh"><b>{n}</b><span>{when}</span></div>
    <div className="lb"><h2>{title} <Tag level={level} /></h2>{children}</div>
  </section>
}

export default function Shem({ arg }: { arg: string }) {
  const n = nameOf(arg, todayNo())
  const cards = useCards()
  const mine = cards[n.no]
  const ex = EXAMPLES[n.no]
  const prev = n.no === 1 ? 72 : n.no - 1, next = n.no === 72 ? 1 : n.no + 1
  return <div className="shem">
    <aside className="who">
      <p className="eyebrow">החתך · שם {n.no} מתוך 72</p>
      <div className="big heb">{n.letters}</div>
      <h1>ככל שיורדים בשכבות, <mark>הוודאות עולה</mark></h1>
      <div className="acts">
        <a className="btn ghost" href={`#/shem/${next}`} aria-label="השם הבא">הבא</a>
        <a className="btn ghost" href={`#/shem/${prev}`} aria-label="השם הקודם">הקודם</a>
        <a className="btn ghost" href={`#/arig/${n.no}`}>באריג</a>
      </div>
      <Legend />
    </aside>
    <div className="strata">
      <Layer n={4} when="היום" title="הכרטיס: סגולה, תובנה, פעולה" level="imagine">
        {mine ? <><p className="seg">{mine.segula}</p><p><Rich text={mine.insight} /></p><p><Rich text={mine.action} /></p><p className="by">{ORIGIN[mine.origin]} · <a href={`#/sadna/${n.no}`}>עריכה</a></p></>
          : ex ? <><p className="seg">{ex.segula}</p><p><Rich text={ex.insight} /></p><p><Rich text={ex.action} /></p><p className="by">דוגמה שנכתבה לאפליקציה · <a href={`#/sadna/${n.no}`}>לכתוב כרטיס משלי</a></p></>
          : <p>עוד לא נכתב כרטיס לשם הזה. <a href={`#/sadna/${n.no}`}>לכתוב אותו בסדנה</a></p>}
      </Layer>
      <Layer n={3} when="2003 ואילך" title="סגולה אחת לכל שם" level="guess">
        <p>רשימות של "מה השם עושה" התפשטו מספר מודרני, ומשם לחפיסות קלפים.<br />ההנחה שהחפיסה שלך נשענת עליו <b>לא נבדקה</b>. המקור של הסגולה אינו הפסוק.</p>
      </Layer>
      <Layer n={2} when="ימי הביניים" title="השיטה: ישר, הפוך, ישר" level="reading">
        <p>הקריאה מיוחסת לרש"י על סוכה מה ע"א, ומופיעה בספר הבהיר ובזוהר לפרשת בשלח.<br />המסורת רואה ב-72 הצירופים <b>שם אחד ארוך</b>, ולא 72 סגולות נפרדות.</p>
      </Layer>
      <Layer n={1} when="המקרא" title="שלוש אותיות, משלוש מילים" level="fact">
        <Sources n={n} />
        <p>גימטריה: <b>{n.gematria}</b>. העמודה ה-<b>{n.no}</b> באריג. נספר מהנוסח בכל בנייה.</p>
      </Layer>
    </div>
  </div>
}
