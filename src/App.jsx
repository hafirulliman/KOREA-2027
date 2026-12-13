import { useEffect, useState } from 'react'
import { Home as HomeIcon, CalendarDays, Wallet, ClipboardList } from 'lucide-react'
import { useTripStore } from './lib/useTripStore.js'
import { SyncGate, SyncStatus, SyncBanners } from './components/SyncScreens.jsx'
import Home from './pages/Home.jsx'
import Itinerary from './pages/Itinerary.jsx'
import Budget from './pages/Budget.jsx'
import Info from './pages/Info.jsx'
import PrintItinerary from './components/PrintItinerary.jsx'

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

  // All trip data. With Firebase configured it is the shared live trip
  // (both phones); otherwise it is saved on this phone only (localStorage).
  const store = useTripStore()
  const { itinerary, expenses, budgets, currency, checklist, info, travellers } = store.data
  const { setItinerary, setExpenses, setBudgets, setCurrency, setChecklist, setInfo, setTravellers } = store.setters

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

  // Not registered / first setup / connecting: show that screen instead.
  if (store.status !== 'ready') return <SyncGate store={store} />

  return (
    <>
      <div className="min-h-screen print:hidden">
        <header className="pt-safe sticky top-0 z-30 bg-navy-900 text-white">
          <div className="mx-auto flex max-w-xl items-center justify-between px-5 py-3">
            <h1 className="text-xl font-extrabold tracking-tight">
              KOREA <span className="text-emerald-400">2027</span>
            </h1>
            <div className="text-right">
              <span className="text-sm font-medium text-slate-300">{current.title}</span>
              <SyncStatus sync={store.sync} />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-xl px-4 pb-32 pt-4">
          <SyncBanners store={store} />
          {tab === 'home' && (
            <Home itinerary={itinerary} expenses={expenses} budgets={budgets} onOpenDay={openDay} onGo={go} />
          )}
          {tab === 'itinerary' && (
            <Itinerary
              itinerary={itinerary}
              setItinerary={setItinerary}
              selectedDay={selectedDay}
              setSelectedDay={setSelectedDay}
              info={info}
              travellers={travellers}
              setTravellers={setTravellers}
              onOpenInfo={() => go('info')}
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
          {tab === 'info' && <Info checklist={checklist} setChecklist={setChecklist} info={info} setInfo={setInfo} store={store} />}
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
      <PrintItinerary itinerary={itinerary} info={info} travellers={travellers} />
    </>
  )
}
