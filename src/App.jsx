import { useEffect, useState } from 'react'
import { Home as HomeIcon, CalendarDays, Wallet, ClipboardList } from 'lucide-react'
import { useLocalStorage } from './lib/storage.js'
import { SEED_ITINERARY, SEED_CHECKLIST, SEED_INFO } from './data/trip.js'
import Home from './pages/Home.jsx'
import Itinerary from './pages/Itinerary.jsx'
import Budget from './pages/Budget.jsx'
import Info from './pages/Info.jsx'

const TABS = [
  { id: 'home', label: 'Home', title: 'Dashboard', icon: HomeIcon },
  { id: 'itinerary', label: 'Itinerary', title: 'Itinerary', icon: CalendarDays },
  { id: 'budget', label: 'Budget', title: 'Budget', icon: Wallet },
  { id: 'info', label: 'Info', title: 'Checklist & Info', icon: ClipboardList },
]

function tabFromHash() {
  const id = window.location.hash.replace('#', '')
  return TABS.some((t) => t.id === id) ? id : 'home'
}

export default function App() {
  // The current tab lives in the URL hash so refresh/back button keep the page.
  const [tab, setTab] = useState(tabFromHash)
  const [selectedDay, setSelectedDay] = useState(1)

  // All saved data (auto-saved to localStorage)
  const [itinerary, setItinerary] = useLocalStorage('itinerary', SEED_ITINERARY)
  const [expenses, setExpenses] = useLocalStorage('expenses', [])
  const [budgets, setBudgets] = useLocalStorage('budgets', { KRW: 0, MYR: 0 })
  const [currency, setCurrency] = useLocalStorage('currency', 'KRW')
  const [checklist, setChecklist] = useLocalStorage('checklist', SEED_CHECKLIST)
  const [info, setInfo] = useLocalStorage('info', SEED_INFO)

  // One-time update: the Description field was removed. Move any old
  // description text into Notes so nothing is lost.
  useEffect(() => {
    setItinerary((prev) =>
      prev.some((d) => d.items.some((i) => 'description' in i))
        ? prev.map((d) => ({
            ...d,
            items: d.items.map(({ description, ...item }) =>
              description ? { ...item, notes: [description, item.notes].filter(Boolean).join('\n') } : item,
            ),
          }))
        : prev,
    )
  }, [setItinerary])

  useEffect(() => {
    const onHash = () => setTab(tabFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = (id) => {
    if (id !== tab) window.location.hash = id
    window.scrollTo(0, 0)
  }

  const openDay = (day) => {
    setSelectedDay(day)
    go('itinerary')
  }

  const current = TABS.find((t) => t.id === tab)

  return (
    <div className="min-h-screen">
      <header className="pt-safe sticky top-0 z-30 bg-navy-900 text-white">
        <div className="mx-auto flex max-w-xl items-baseline justify-between px-5 py-3.5">
          <h1 className="text-xl font-extrabold tracking-tight">
            KOREA <span className="text-emerald-400">2027</span>
          </h1>
          <span className="text-sm font-medium text-slate-300">{current.title}</span>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 pb-32 pt-4">
        {tab === 'home' && (
          <Home itinerary={itinerary} expenses={expenses} budgets={budgets} onOpenDay={openDay} onGo={go} />
        )}
        {tab === 'itinerary' && (
          <Itinerary
            itinerary={itinerary}
            setItinerary={setItinerary}
            selectedDay={selectedDay}
            setSelectedDay={setSelectedDay}
          />
        )}
        {tab === 'budget' && (
          <Budget
            expenses={expenses}
            setExpenses={setExpenses}
            itinerary={itinerary}
            onOpenDay={openDay}
            budgets={budgets}
            setBudgets={setBudgets}
            currency={currency}
            setCurrency={setCurrency}
          />
        )}
        {tab === 'info' && <Info checklist={checklist} setChecklist={setChecklist} info={info} setInfo={setInfo} />}
      </main>

      <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur" aria-label="Main">
        <div className="mx-auto grid max-w-xl grid-cols-4">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = id === tab
            return (
              <button
                key={id}
                type="button"
                onClick={() => go(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-w-0 flex-col items-center gap-1 py-2.5 text-[10px] font-semibold min-[360px]:text-[11px] transition-colors ${
                  active ? 'text-emerald-600' : 'text-slate-500 hover:text-navy-900'
                }`}
              >
                <Icon size={22} strokeWidth={active ? 2.4 : 1.9} />
                <span className="max-w-full truncate px-0.5">{label}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
