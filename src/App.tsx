import { useEffect } from 'react'
import { Custom, Lead, useRoute } from './ui'
import { pull } from './cloud'
import { todayNo } from './names'
import { Cover, Open, Sources_ } from './pages/Static'
import Arig from './pages/Arig'
import Shem from './pages/Shem'
import Sadna from './pages/Sadna'
import Ktuvim from './pages/Ktuvim'
import Hafisa from './pages/Hafisa'

const TABS = [
  { id: 'open', label: 'פתיחה' },
  { id: 'arig', label: 'האריג' },
  { id: 'shem', label: 'סרגל הזמן' },
  { id: 'sadna', label: 'הסדנה' },
  { id: 'hafisa', label: 'החפיסה' },
  { id: 'ktuvim', label: 'כתובים' },
  { id: 'mekorot', label: 'מקורות' },
]

export default function App() {
  const { page, arg } = useRoute()
  useEffect(() => { pull() }, [])
  const body =
    page === 'open' ? <Open /> :
    page === 'arig' ? <Arig arg={arg} /> :
    page === 'shem' ? <Shem arg={arg} /> :
    page === 'sadna' ? <Sadna arg={arg} /> :
    page === 'hafisa' ? <Hafisa arg={arg} /> :
    page === 'ktuvim' ? <Ktuvim arg={arg} /> :
    page === 'mekorot' ? <Sources_ /> : <Cover />
  return <>
    <header className="top">
      <a className="brand" href="#/"><svg viewBox="0 0 96 96" aria-hidden="true"><g fill="none" strokeWidth="7" strokeLinecap="round"><path d="M10 28h76M10 66h76" stroke="currentColor" /><path d="M10 47h76" stroke="var(--reading)" /><path d="M62 16v64" stroke="var(--gold)" strokeWidth="11" /></g></svg>שמות השם</a>
      <nav>{TABS.map((t) => <a key={t.id} href={`#/${t.id}${t.id === 'shem' || t.id === 'sadna' ? `/${/^\d+$/.test(arg) ? arg : todayNo()}` : ''}`} className={page === t.id ? 'on' : ''}>{t.label}</a>)}</nav>
      {Custom('ai-menu', { chat: 'https://claude.ai/code/session_018qeN19sqR4smY5ZWyjqiLW' })}
    </header>
    <Lead page={page} arg={arg} />
    <main className={`page p-${page || 'cover'}`}>{body}</main>
  </>
}
