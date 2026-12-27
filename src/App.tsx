
import { useEffect, useMemo, useState } from 'react'
import { BookOpen, ChevronLeft, Menu, Moon, Sun, Sparkles, X } from 'lucide-react'
import { navigation, pageDescriptions, pageTitles } from './data/navigation'
import type { AppData, MemorizationEntry, PageKey } from './types'
import { loadAppData, saveAppData, createMemorizationEntry, completeReview } from './lib/storage'
import { Dashboard } from './pages/Dashboard'
import { Memorization } from './pages/Memorization'
import { Revision } from './pages/Revision'
import { Quran } from './pages/Quran'
import { Qiraat } from './pages/Qiraat'
import { Tajweed } from './pages/Tajweed'
import { Audio } from './pages/Audio'
import { Settings } from './pages/Settings'

type Theme = 'dark' | 'light'

function getPageFromHash(): PageKey {
  const value = window.location.hash.replace('#', '') as PageKey
  return navigation.some((item) => item.key === value) ? value : 'dashboard'
}

function getSavedTheme(): Theme {
  try {
    return localStorage.getItem('itqan-hifz-theme') === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

export default function App() {
  const [page, setPage] = useState<PageKey>(getPageFromHash)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [data, setData] = useState<AppData>(loadAppData)
  const [theme, setTheme] = useState<Theme>(getSavedTheme)

  useEffect(() => {
    saveAppData(data)
  }, [data])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme

    try {
      localStorage.setItem('itqan-hifz-theme', theme)
    } catch {
      // يعمل التطبيق حتى لو كان التخزين المحلي غير متاح.
    }
  }, [theme])

  useEffect(() => {
    const onHashChange = () => setPage(getPageFromHash())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const todayLabel = useMemo(
    () => new Date().toLocaleDateString('ar-EG', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }),
    [],
  )

  function navigate(nextPage: PageKey) {
    setPage(nextPage)
    window.location.hash = nextPage
    setSidebarOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function addMemorization(
    input: Omit<MemorizationEntry, 'id' | 'createdAt' | 'nextReviewAt' | 'reviewStep' | 'reviewCount'>,
  ) {
    const entry = createMemorizationEntry(input)
    setData((current) => ({
      ...current,
      memorization: [entry, ...current.memorization],
    }))
  }

  function updateMemorization(id: string, patch: Partial<MemorizationEntry>) {
    setData((current) => ({
      ...current,
      memorization: current.memorization.map((entry) =>
        entry.id === id ? { ...entry, ...patch } : entry,
      ),
    }))
  }

  function deleteMemorization(id: string) {
    setData((current) => ({
      ...current,
      memorization: current.memorization.filter((entry) => entry.id !== id),
    }))
  }

  function reviewMemorization(id: string) {
    setData((current) => ({
      ...current,
      memorization: current.memorization.map((entry) =>
        entry.id === id ? completeReview(entry) : entry,
      ),
    }))
  }

  function toggleTajweed(id: string) {
    setData((current) => ({
      ...current,
      tajweedCompleted: current.tajweedCompleted.includes(id)
        ? current.tajweedCompleted.filter((item) => item !== id)
        : [...current.tajweedCompleted, id],
    }))
  }

  function resetData() {
    setData({ memorization: [], tajweedCompleted: [] })
  }

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <button
          className="mobile-backdrop"
          aria-label="إغلاق القائمة"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><BookOpen size={23} /></div>
          <div className="brand-copy">
            <strong>رفيق القرآن</strong>
            <span>QURAN COMPANION</span>
          </div>
          <button
            className="sidebar-close icon-button"
            aria-label="إغلاق القائمة"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="profile-mini">
          <div className="profile-avatar">ي</div>
          <div>
            <strong>رحلتي الشخصية</strong>
            <span>مساحة خاصة للحفظ والإتقان</span>
          </div>
        </div>

        <div className="nav-label">القائمة الرئيسية</div>
        <nav className="side-nav" aria-label="التنقل الرئيسي">
          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.key}
                className={`nav-item ${page === item.key ? 'active' : ''}`}
                onClick={() => navigate(item.key)}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.label}</span>
                {page === item.key && <ChevronLeft className="nav-chevron" size={16} />}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-quote">
            <Sparkles size={16} />
            <p>«خيركم من تعلم القرآن وعلمه»</p>
            <small>اجعل القليل الدائم صاحبك.</small>
          </div>
          <div className="sidebar-version">
            <span className="online-dot" />
            نسخة شخصية · إصدار 0.2
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-start">
            <button
              className="mobile-menu icon-button"
              aria-label="فتح القائمة"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={21} />
            </button>
            <div>
              <div className="breadcrumb">
                رفيق القرآن <ChevronLeft size={13} /> <span>{pageTitles[page]}</span>
              </div>
              <h1>{pageTitles[page]}</h1>
            </div>
          </div>

          <div className="topbar-end">
            <div className="today-chip">
              <span className="today-dot" />
              {todayLabel}
            </div>
            <span className="topbar-divider" />

            <button
              type="button"
              className="mode-chip mode-toggle"
              onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? 'تفعيل الوضع الصباحي' : 'تفعيل الوضع الليلي'}
              title={theme === 'dark' ? 'تفعيل الوضع الصباحي' : 'تفعيل الوضع الليلي'}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              <span>{theme === 'dark' ? 'الوضع الصباحي' : 'الوضع الليلي'}</span>
            </button>
          </div>
        </header>

        <div className="page-intro">
          <p>{pageDescriptions[page]}</p>
          <span className="private-chip"><span /> مساحة خاصة</span>
        </div>

        <div className="content-area">
          {page === 'dashboard' && <Dashboard entries={data.memorization} onNavigate={navigate} />}
          {page === 'quran' && <Quran />}
          {page === 'memorization' && (
            <Memorization
              entries={data.memorization}
              onAdd={addMemorization}
              onUpdate={updateMemorization}
              onDelete={deleteMemorization}
            />
          )}
          {page === 'revision' && (
            <Revision entries={data.memorization} onReview={reviewMemorization} />
          )}
          {page === 'qiraat' && <Qiraat />}
          {page === 'tajweed' && (
            <Tajweed completed={data.tajweedCompleted} onToggle={toggleTajweed} />
          )}
          {page === 'audio' && <Audio />}
          {page === 'settings' && (
            <Settings data={data} onReset={resetData} onImport={setData} />
          )}
        </div>

        <footer className="app-footer">
          <span>رفيق القرآن © {new Date().getFullYear()}</span>
          <span>بُني ليكون معينًا على الحفظ والإتقان</span>
        </footer>
      </main>
    </div>
  )
}
