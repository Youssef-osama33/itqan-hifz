import { useState, type FormEvent } from 'react'
import { BookPlus, Check, Trash2 } from 'lucide-react'
import type { MemorizationEntry, MemorizationStatus } from '../types'
import { SectionHeader } from '../components/SectionHeader'
import { getSurahName, surahAyahCounts, surahNames } from '../data/surahs'

interface MemorizationProps {
  entries: MemorizationEntry[]
  onAdd: (entry: Omit<MemorizationEntry, 'id' | 'createdAt' | 'nextReviewAt' | 'reviewStep' | 'reviewCount'>) => void
  onUpdate: (id: string, patch: Partial<MemorizationEntry>) => void
  onDelete: (id: string) => void
}

const statusLabels: Record<MemorizationStatus, string> = {
  learning: 'قيد الحفظ',
  review: 'مراجعة',
  mastered: 'متقن',
}

export function Memorization({ entries, onAdd, onUpdate, onDelete }: MemorizationProps) {
  const [surahNumber, setSurahNumber] = useState('18')
  const [startAyah, setStartAyah] = useState('1')
  const [endAyah, setEndAyah] = useState('5')
  const [riwaya, setRiwaya] = useState('حفص عن عاصم')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const surah = Number(surahNumber)
    const start = Number(startAyah)
    const end = Number(endAyah)

    if (
      !Number.isInteger(surah) ||
      surah < 1 ||
      surah > 114 ||
      !Number.isInteger(start) ||
      start < 1 ||
      !Number.isInteger(end) ||
      end < start ||
      end > (surahAyahCounts[surah - 1] ?? 0)
    ) {
      setError(`راجع نطاق الآيات. سورة ${getSurahName(surah)} عدد آياتها ${surahAyahCounts[surah - 1] ?? 'غير معروف'} آية.`)
      return
    }

    onAdd({
      surahNumber: surah,
      startAyah: start,
      endAyah: end,
      riwaya,
      status: 'learning',
      notes: notes.trim(),
    })

    setError('')
    setNotes('')
  }

  return (
    <div className="page-stack">
      <SectionHeader
        eyebrow="حفظك خطوة بخطوة"
        title="إدارة الحفظ"
        description="سجّل المقطع الذي تعمل عليه، وحدد الرواية، ثم تابع مراجعته وإتقانه."
      />

      <div className="form-layout">
        <section className="surface-card form-card">
          <div className="card-heading">
            <span className="heading-icon"><BookPlus size={19} /></span>
            <div>
              <h3>إضافة مقطع جديد</h3>
              <p>أدخل بيانات المقطع كما تلقيته من شيخك.</p>
            </div>
          </div>

          <form onSubmit={submit} className="form-grid">
            <label className="field">
              <span>السورة</span>
              <select
                value={surahNumber}
                onChange={(e) => {
                  setSurahNumber(e.target.value)
                  setEndAyah(String(Math.min(Number(endAyah), surahAyahCounts[Number(e.target.value) - 1])))
                }}
              >
                {surahNames.map((name, index) => (
                  <option key={name} value={index + 1}>{index + 1}. {name}</option>
                ))}
              </select>
              <small>{surahAyahCounts[Number(surahNumber) - 1]} آية</small>
            </label>

            <label className="field">
              <span>الرواية</span>
              <select value={riwaya} onChange={(e) => setRiwaya(e.target.value)}>
                <option>حفص عن عاصم</option>
                <option>ورش عن نافع</option>
                <option>قالون عن نافع</option>
                <option>رواية أخرى — حدّدها في الملاحظات</option>
              </select>
            </label>

            <label className="field">
              <span>من الآية</span>
              <input
                type="number"
                min="1"
                value={startAyah}
                onChange={(e) => setStartAyah(e.target.value)}
                required
              />
            </label>

            <label className="field">
              <span>إلى الآية</span>
              <input
                type="number"
                min="1"
                value={endAyah}
                onChange={(e) => setEndAyah(e.target.value)}
                required
              />
            </label>

            <label className="field full-field">
              <span>ملاحظات (اختياري)</span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="موضع يحتاج إلى تثبيت، تنبيه من الشيخ..."
              />
            </label>

            {error && <div className="form-error full-field">{error}</div>}

            <button className="button button-primary full-field" type="submit">
              <BookPlus size={17} /> حفظ المقطع في سجلي
            </button>
          </form>
        </section>

        <aside className="surface-card guidance-card">
          <div className="eyebrow">طريقة الاستخدام</div>
          <h3>سجّل ما أتممته، لا ما تنوي فعله فقط.</h3>
          <p>أضف المقطع بعد حفظه أو بعد عرضه على الشيخ، ثم استخدم الحالة لتوضيح مدى ثباته.</p>

          <div className="status-guide">
            <span className="status-dot dot-learning" />
            <div><strong>قيد الحفظ</strong><small>مقطع جديد يحتاج إلى تثبيت.</small></div>
          </div>

          <div className="status-guide">
            <span className="status-dot dot-review" />
            <div><strong>مراجعة</strong><small>المقطع دخل جدول المراجعة.</small></div>
          </div>

          <div className="status-guide">
            <span className="status-dot dot-mastered" />
            <div><strong>متقن</strong><small>تحددها بنفسك بعد تحقق الإتقان.</small></div>
          </div>

          <div className="small-caution">
            الموقع لا يتحقق من صحة الحفظ أو صحة الرواية؛ سجّل الحالة وفق تقييمك ومراجعة الشيخ.
          </div>
        </aside>
      </div>

      <section className="surface-card">
        <SectionHeader title="سجل المقاطع" description={`إجمالي المقاطع المسجلة: ${entries.length}`} />

        {entries.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>الموضع</th><th>الرواية</th><th>الحالة</th><th>المراجعات</th><th>الإجراء</th></tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id}>
                    <td>
                      <strong>سورة {getSurahName(entry.surahNumber)}</strong>
                      <small className="table-sub">الآيات {entry.startAyah}–{entry.endAyah}</small>
                    </td>
                    <td>{entry.riwaya}</td>
                    <td>
                      <select
                        className="table-select"
                        value={entry.status}
                        onChange={(e) => onUpdate(entry.id, { status: e.target.value as MemorizationStatus })}
                      >
                        {Object.entries(statusLabels).map(([value, label]) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                    </td>
                    <td>{entry.reviewCount}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="icon-button"
                          title="تحديد كمتقن"
                          onClick={() => onUpdate(entry.id, { status: 'mastered' })}
                        >
                          <Check size={16} />
                        </button>
                        <button
                          className="icon-button danger-icon"
                          title="حذف المقطع"
                          onClick={() => {
                            if (window.confirm('هل تريد حذف هذا المقطع من سجلك؟')) onDelete(entry.id)
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon"><BookPlus size={25} /></span>
            <strong>لم تسجل أي مقاطع بعد</strong>
            <p>ابدأ بإضافة أول مقطع حفظته.</p>
          </div>
        )}
      </section>
    </div>
  )
}
