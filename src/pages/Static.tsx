import { useEffect, useState } from 'react'
import { Custom, Tag, useCards, usePrinted } from '../ui'
import { WRITINGS } from '../data/writings'
import { names, todayNo, weave, sourceNote, type Level, TRIPLES } from '../names'

/** The cover art: the weave itself, with one column lit at a time. Built from the data. */
function WeaveArt() {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const [i, setI] = useState(todayNo() - 1)
  useEffect(() => { if (still) return; const t = setInterval(() => setI((x) => (x + 7) % 72), 1800); return () => clearInterval(t) }, [still])
  const W = 720, H = 600, cx = (c: number) => W - 24 - c * ((W - 48) / 71)
  return <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={`האריג: שם ${i + 1}, ${names[i].letters}`}>
    <rect width={W} height={H} fill="#fff" />
    {weave.map((row, r) => row.map((c, k) => (
      <text key={`${r}-${k}`} x={cx(k)} y={400 + r * 36} textAnchor="middle" fontSize="13" fontFamily="Frank Ruhl Libre, serif" fill={k === i ? '#17191C' : r === 1 ? '#1F4E79' : '#17191C'} opacity={k === i ? 1 : 0.62}>{c.ch}</text>
    )))}
    <rect x={cx(i) - 7} y={380} width={14} height={104} fill="#FFE45C" opacity=".55" style={{ transition: 'x 1.1s cubic-bezier(.2,.7,.2,1)' }} />
    <line x1={cx(i)} y1={300} x2={cx(i)} y2={378} stroke="#B8860B" strokeWidth="1.5" style={{ transition: 'all 1.1s cubic-bezier(.2,.7,.2,1)' }} />
    <text x={W / 2} y={220} textAnchor="middle" fontSize="190" fontFamily="Frank Ruhl Libre, serif" fontWeight="500" fill="#17191C" key={i} className="art-name">{names[i].letters}</text>
    <text x={W / 2} y={272} textAnchor="middle" fontSize="15" fill="#6E7076" fontFamily="IBM Plex Sans Hebrew, sans-serif">שם {i + 1} מתוך 72</text>
    <text x={W / 2} y={540} textAnchor="middle" fontSize="13" fill="#6E7076" fontFamily="IBM Plex Sans Hebrew, sans-serif">שלושה פסוקים, 72 אותיות בכל אחד. כל עמודה היא שם.</text>
  </svg>
}

export function Cover() {
  return Custom('app-cover', { src: './cover.json' }, <div slot="art"><WeaveArt /></div>)
}

const MAP = [
  { href: '#/arig', name: 'האריג', to: 'לשכל', text: 'רואים איך שלושה פסוקים נארגים ל-72 שמות, אות אחר אות.' },
  { href: `#/shem/${todayNo()}`, name: 'סרגל הזמן', to: 'לשכל', text: 'שם אחד כחתך של שכבות: מהפסוק ועד הכרטיס של היום.' },
  { href: `#/sadna/${todayNo()}`, name: 'הסדנה', to: 'ליצר', text: 'כותבים כרטיס אישי בארבעה צעדים: שם, סגולה, תובנה, פעולה.' },
  { href: '#/hafisa', name: 'החפיסה', to: 'לאימון', text: 'שולפים קלף, קוראים לבד, הופכים. ומדפיסים 9 קלפים בדף.' },
  { href: '#/ktuvim', name: 'כתובים', to: 'ליצר', text: 'כתבות, מאמרים, מסות ויצירות, עם רמת ידע לכל פסקה.' },
  { href: '#/mekorot', name: 'מקורות', to: 'לאמון', text: 'מה נבדק, איך, וכמה אפשר לסמוך על כל טענה.' },
]

const LV: { l: Level; what: string; where: string }[] = [
  { l: 'fact', what: 'אפשר לספור ולבדוק', where: 'האריג, וצד א של כל קלף' },
  { l: 'reading', what: 'מסורת עם מקור', where: 'סרגל הזמן, התחנה של שנת 1100' },
  { l: 'guess', what: 'סביר, לא אומת', where: 'נקודת המבט מ-2003' },
  { l: 'imagine', what: 'נכתב עכשיו, בידי אדם או בינה', where: 'הסדנה, וצד ב של כל קלף' },
]

export function Open() {
  const t = names[todayNo() - 1]
  const w = Object.keys(useCards()).length, pr = usePrinted().length
  const have: Record<string, string> = { 'האריג': '72 שמות', 'סרגל הזמן': '4 תחנות', 'הסדנה': `${w} מתוך 72 נכתבו`, 'החפיסה': `${pr} מתוך 72 הודפסו`, 'כתובים': `${WRITINGS.length} כתובים`, 'מקורות': `${CLAIMS.length} טענות` }
  return <div className="open">
    <section className="lead">
      <p className="eyebrow">למה ואיך</p>
      <h1>השם עתיק, <mark>הסגולה שלו חדשה</mark></h1>
      <p className="sub">בכרטיסי ע"ב השמות יש ארבע שכבות: שם, סגולה, תובנה ופעולה.<br />רק הראשונה אפשר לספור ולבדוק. כאן רואים את ההבדל.</p>
      <div className="nums">
        <div><b>3</b><span>פסוקים רצופים</span></div>
        <div><b>72</b><span>אותיות בכל פסוק</span></div>
        <div><b>72</b><span>שמות של שלוש אותיות</span></div>
        <div><b>216</b><span>אותיות בסך הכול</span></div>
      </div>
      <ol className="method">
        <li><b>ישר</b><span>פסוק יט נקרא מההתחלה.</span></li>
        <li className="rev"><b>הפוך</b><span>פסוק כ נקרא מהסוף.</span></li>
        <li><b>ישר</b><span>פסוק כא נקרא מההתחלה.</span></li>
      </ol>
      <table className="levels">
        <thead><tr><th>רמת ידע</th><th>מה זה</th><th>איפה כאן</th></tr></thead>
        <tbody>{LV.map((r) => <tr key={r.l} className={`lv-${r.l}`}><td><Tag level={r.l} /></td><td>{r.what}</td><td>{r.where}</td></tr>)}</tbody>
      </table>
    </section>
    <section className="map">
      <a className="today" href={`#/shem/${t.no}`}><small>השם של היום, לפי היום בשנה</small><b className="heb">{t.letters}</b><span>שם {t.no}</span></a>
      {MAP.map((m) => <a key={m.name} href={m.href} className="room"><b>{m.name}</b><small>{m.to}</small><span>{m.text}</span><em>{have[m.name]}</em></a>)}
    </section>
  </div>
}

const CLAIMS: { level: Level; claim: string; how: string; trust: number; href?: string; src?: string }[] = [
  { level: 'fact', claim: 'בשמות יד, יט עד כא, יש 72 אותיות בכל פסוק.', how: `האפליקציה סופרת בכל בנייה, ונכשלת אם המספר שונה. הנוסח: ${sourceNote}.`, trust: 5, href: 'https://www.sefaria.org.il/Exodus.14.19-21', src: 'ספריא' },
  { level: 'fact', claim: 'קריאה ישר, הפוך, ישר נותנת 72 צירופים, והצירוף ה-61 הוא ומב.', how: 'מחושב כאן מהנוסח, ולא מועתק מרשימה.', trust: 5 },
  { level: 'fact', claim: `ל-72 השמות יש רק ${TRIPLES} שלישיות מילים. כמה שמות יושבים על אותן שלוש מילים.`, how: 'נספר כאן מהנוסח. לכן המילים לבדן לא מבחינות בין שם לשם, ורק מקום האות במילה מבחין.', trust: 5 },
  { level: 'reading', claim: 'השיטה מיוחסת לרש"י על סוכה מה ע"א, ומופיעה בספר הבהיר ובזוהר לפרשת בשלח.', how: 'נשען על מקורות משניים. את נוסח רש"י עצמו לא שלפנו.', trust: 4, href: 'https://en.wikipedia.org/wiki/Shem_HaMephorash', src: 'ויקיפדיה, השם המפורש' },
  { level: 'reading', claim: 'רשימה של סגולה אחת לכל שם התפשטה מספרו של יהודה ברג, 72 השמות (2003).', how: 'קיום הספר אומת. 72 הכותרות נשלפו מאתר מרכז הקבלה, והאותיות שלהן תואמות לשמות המחושבים כאן. את נוסח הספר עצמו לא שלפנו.', trust: 3, href: 'https://www.publishersweekly.com/9781571891358', src: 'ביקורת על הספר' },
  { level: 'guess', claim: 'רוב חפיסות הקלפים בעברית נשענות על הרשימה הזו, עם תוספות של המחברת.', how: 'הנחה שלנו. לא נבדק מול החפיסות.', trust: 2 },
  { level: 'imagine', claim: 'הכרטיסים שבסדנה, כולל שלוש הדוגמאות וההצעות של הבינה.', how: 'נכתבו עכשיו, מתוך שלוש מילות המקור ומקום האות בכל מילה. אין להם מקור קדום, והם לא מבטיחים דבר.', trust: 1 },
]

export function Sources_() {
  return <div className="mek">
    <header><p className="eyebrow">איך זה נבדק</p><h1>שלוש טענות נספרות, <mark>ארבע נשענות על אחרים</mark></h1></header>
    <table>
      <thead><tr><th>רמה</th><th>הטענה</th><th>איך נבדק</th><th>כמה לסמוך</th></tr></thead>
      <tbody>{CLAIMS.map((c, i) => <tr key={i}>
        <td><Tag level={c.level} /></td>
        <td>{c.claim}{c.href && <> <a href={c.href} target="_blank" rel="noreferrer">{c.src}</a></>}</td>
        <td>{c.how}</td>
        <td><span className="meter" aria-label={`${c.trust} מתוך 5`}>{[1, 2, 3, 4, 5].map((k) => <i key={k} className={k <= c.trust ? `on lv-${c.level}` : ''} />)}</span></td>
      </tr>)}</tbody>
    </table>
    <p className="note">אין ראיה לכך שסגולה פועלת. הערך שאפשר לעמוד מאחוריו הוא <mark>טקס התבוננות</mark>: עוגן חזותי, שאלה אחת ומעשה קטן.<br />
      הטקסטים בחפיסות מסחריות שייכים למחבריהן, ולכן הם לא מועתקים לכאן. את הכרטיס מהחפיסה שלך אפשר להקליד בסדנה, לשימושך.</p>
  </div>
}
