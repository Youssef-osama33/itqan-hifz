import { useEffect, useMemo, useState } from 'react'
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Search,
  Volume2,
  ExternalLink,
  AlertCircle,
} from 'lucide-react'
import { SectionHeader } from '../components/SectionHeader'

const API = 'https://api.alquran.cloud/v1'
const CACHE_PREFIX = 'itqan-quran-surah-v1-'

interface Surah {
  number: number
  name: string
  englishName: string
  englishNameTranslation: string
  numberOfAyahs: number
  revelationType: string
}

interface Ayah {
  number: number
  numberInSurah: number
  text: string
  audio?: string
  juz: number
  page: number
}

interface SurahData {
  number: number
  name: string
  englishName: string
  numberOfAyahs: number
  ayahs: Ayah[]
}

interface ApiResponse<T> {
  code: number
  status: string
  data: T
}

export function Quran() {
  const [surahs, setSurahs] = useState<Surah[]>([])
  const [selected, setSelected] = useState(18)
  const [surah, setSurah] = useState<SurahData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [fontSize, setFontSize] = useState(30)

  const [bookmarks, setBookmarks] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('itqan-quran-bookmarks-v1') || '[]')
    } catch {
      return []
    }
  })

  const [playing, setPlaying] = useState<number | null>(null)
  const [retryKey, setRetryKey] = useState(0)
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null)

  useEffect(() => {
    let active = true

    fetch(`${API}/surah`)
      .then((r) => {
        if (!r.ok) throw new Error('تعذر الاتصال بمصدر المصحف.')
        return r.json() as Promise<ApiResponse<Surah[]>>
      })
      .then((result) => {
        if (active && result.code === 200) {
          setSurahs(result.data)
        } else if (active) {
          throw new Error('استجابة غير متوقعة من مصدر المصحف.')
        }
      })
      .catch((e) => {
        if (active) {
          setError(e instanceof Error ? e.message : 'حدث خطأ أثناء تحميل فهرس السور.')
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true

    setLoading(true)
    setError('')
    setSurah(null)

    const cached = localStorage.getItem(`${CACHE_PREFIX}${selected}`)

    if (cached) {
      try {
        setSurah(JSON.parse(cached) as SurahData)
        setLoading(false)
      } catch {
        localStorage.removeItem(`${CACHE_PREFIX}${selected}`)
      }
    }

    fetch(`${API}/surah/${selected}/quran-uthmani`)
      .then((r) => {
        if (!r.ok) {
          throw new Error('تعذر تحميل نص السورة. تحقق من اتصال الإنترنت وحاول مجددًا.')
        }

        return r.json() as Promise<ApiResponse<SurahData>>
      })
      .then((result) => {
        if (!active) return

        if (result.code !== 200) {
          throw new Error('لم يصل نص السورة بصورة صحيحة.')
        }

        setSurah(result.data)

        try {
          localStorage.setItem(
            `${CACHE_PREFIX}${selected}`,
            JSON.stringify(result.data),
          )
        } catch {
          // عرض السورة يظل متاحًا حتى دون تخزين مؤقت.
        }
      })
      .catch((e) => {
        if (active && !cached) {
          setError(e instanceof Error ? e.message : 'حدث خطأ غير متوقع.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [selected, retryKey])

  useEffect(() => () => {
    audio?.pause()
  }, [audio])

  const visibleAyahs = useMemo(() => {
    if (!surah) return []

    const term = query.trim()

    if (!term) return surah.ayahs

    const number = Number(term)

    if (/^\d+$/.test(term)) {
      return surah.ayahs.filter((a) => a.numberInSurah === number)
    }

    return surah.ayahs.filter((a) => a.text.includes(term))
  }, [surah, query])

  function toggleBookmark(number: number) {
    const next = bookmarks.includes(number)
      ? bookmarks.filter((n) => n !== number)
      : [...bookmarks, number]

    setBookmarks(next)

    try {
      localStorage.setItem('itqan-quran-bookmarks-v1', JSON.stringify(next))
    } catch {
      setError('مساحة التخزين ممتلئة؛ تعذر حفظ العلامة المرجعية.')
    }
  }

  async function playAyah(ayah: Ayah) {
    audio?.pause()

    const player = new Audio(
      `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${ayah.number}.mp3`,
    )

    setAudio(player)
    setPlaying(ayah.number)

    player.onended = () => setPlaying(null)

    player.onerror = () => {
      setPlaying(null)
      setError('تعذر تشغيل التلاوة الصوتية.')
    }

    try {
      await player.play()
    } catch {
      setPlaying(null)
      setError('لم يسمح المتصفح بتشغيل الصوت. اضغط مرة أخرى.')
    }
  }

  const currentIndex = surahs.findIndex((s) => s.number === selected)

  return (
    <div className="page-stack">
      <SectionHeader
        eyebrow="مصحف برواية حفص — نص عثماني"
        title="المصحف الشريف"
        description="تصفّح السور والآيات، وابحث داخل السورة، واحفظ مواضعك للعودة إليها."
      />

      <section className="surface-card quran-controls">
        <label className="field">
          <span>اختر السورة</span>
          <select
            value={selected}
            onChange={(e) => {
              setSelected(Number(e.target.value))
              setQuery('')
            }}
            disabled={surahs.length === 0}
          >
            {surahs.map((s) => (
              <option key={s.number} value={s.number}>
                {s.number}. {s.name} — {s.numberOfAyahs} آية
              </option>
            ))}
          </select>
        </label>

        <label className="field quran-search">
          <span>بحث في السورة أو رقم الآية</span>
          <div className="input-with-icon">
            <Search size={17} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="اكتب كلمة أو رقم آية"
            />
          </div>
        </label>

        <label className="field font-control">
          <span>حجم الخط: {fontSize}</span>
          <input
            type="range"
            min="22"
            max="44"
            step="2"
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
          />
        </label>
      </section>

      {error && (
        <div className="form-error">
          <AlertCircle size={16} />
          {error}
          <button
            className="text-button"
            onClick={() => setRetryKey((value) => value + 1)}
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {loading && !surah && (
        <div className="empty-state">
          <LoaderCircle className="spin-icon" size={28} />
          <strong>جارٍ تحميل السورة</strong>
          <p>قد يستغرق التحميل لحظات حسب اتصالك.</p>
        </div>
      )}

      {surah && (
        <>
          <section className="surface-card quran-surah-heading">
            <div className="eyebrow">
              {surah.numberOfAyahs} آية ·{' '}
              {surahs.find((s) => s.number === selected)?.revelationType === 'Meccan'
                ? 'مكية'
                : 'مدنية'}
            </div>

            <h2>{surah.name}</h2>
            <p>{surah.englishName}</p>

            <div className="bismillah">
              {selected !== 1 && selected !== 9
                ? 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'
                : selected === 1
                  ? 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'
                  : ''}
            </div>
          </section>

          <section className="surface-card quran-text-panel">
            <div
              className="quran-text"
              dir="rtl"
              style={{ fontSize: `${fontSize}px` }}
            >
              {visibleAyahs.map((ayah) => (
                <span className="ayah-inline" key={ayah.number}>
                  <span>{ayah.text}</span>

                  <button
                    className={`ayah-marker ${bookmarks.includes(ayah.number) ? 'is-bookmarked' : ''}`}
                    title="حفظ علامة مرجعية"
                    onClick={() => toggleBookmark(ayah.number)}
                  >
                    {ayah.numberInSurah.toLocaleString('ar-EG')}
                  </button>

                  <button
                    className="ayah-audio"
                    title="استمع للآية"
                    onClick={() => playAyah(ayah)}
                  >
                    {playing === ayah.number
                      ? <Volume2 size={15} />
                      : <Volume2 size={15} />}
                  </button>
                </span>
              ))}
            </div>

            {visibleAyahs.length === 0 && (
              <div className="empty-state">
                <Search size={24} />
                <strong>لا توجد نتائج</strong>
                <p>جرّب كلمة أخرى أو رقم آية صحيحًا.</p>
              </div>
            )}

            <div className="quran-results-count">
              عرض {visibleAyahs.length} من {surah.numberOfAyahs} آية
            </div>
          </section>

          <div className="quran-pager">
            <button
              className="button button-secondary"
              disabled={currentIndex <= 0}
              onClick={() => setSelected(selected - 1)}
            >
              <ChevronRight size={17} /> السورة السابقة
            </button>

            <button
              className="button button-secondary"
              disabled={currentIndex < 0 || currentIndex >= surahs.length - 1}
              onClick={() => setSelected(selected + 1)}
            >
              السورة التالية <ChevronLeft size={17} />
            </button>
          </div>
        </>
      )}

      <div className="notice-card">
        <BookOpen size={19} />
        <div>
          <strong>مصدر النص وحدود الاستخدام</strong>
          <p>
            يُحمّل النص العثماني من واجهة AlQuran Cloud، ويُخزّن مؤقتًا في متصفحك.
            راجع النص مع مصحف معتمد، ولا تعتمد على التطبيق وحده في ضبط الرسم أو الروايات.
            العلامات المرجعية محفوظة على هذا الجهاز فقط.
          </p>
          <a href="https://alquran.cloud/" target="_blank" rel="noreferrer">
            موقع مصدر البيانات <ExternalLink size={13} />
          </a>
        </div>
      </div>
    </div>
  )
}
