import { CalendarCheck2, CheckCircle2, Clock3, RotateCcw } from 'lucide-react'
import type { MemorizationEntry } from '../types'
import { SectionHeader } from '../components/SectionHeader'
import { getDueEntries } from '../lib/storage'
import { getSurahName } from '../data/surahs'

interface RevisionProps {
  entries: MemorizationEntry[]
  onReview: (id: string) => void
}

export function Revision({ entries, onReview }: RevisionProps) {
  const due = getDueEntries(entries)

  const upcoming = entries
    .filter((entry) => entry.status !== 'mastered' && new Date(entry.nextReviewAt) > new Date())
    .sort((a, b) => a.nextReviewAt.localeCompare(b.nextReviewAt))

  const dateLabel = (date: string) =>
    new Date(date).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' })

  return (
    <div className="page-stack">
      <SectionHeader
        eyebrow="التثبيت قبل الزيادة"
        title="مركز المراجعة"
        description="يعرض الموقع المقاطع التي حان موعد مراجعتها وفق جدول مبسط قابل للتطوير."
      />

      <div className="stats-grid two-stats">
        <article className="stat-card accent-blue">
          <div className="stat-card-top">
            <span className="stat-icon"><Clock3 size={19} /></span>
            <span className="stat-hint">اليوم</span>
          </div>
          <div className="stat-value">{due.length}</div>
          <div className="stat-title">مقاطع مستحقة</div>
        </article>

        <article className="stat-card accent-green">
          <div className="stat-card-top">
            <span className="stat-icon"><CalendarCheck2 size={19} /></span>
            <span className="stat-hint">لاحقًا</span>
          </div>
          <div className="stat-value">{upcoming.length}</div>
          <div className="stat-title">مقاطع بموعد قادم</div>
        </article>
      </div>

      <section className="surface-card">
        <SectionHeader
          title="مطلوب مراجعتها الآن"
          description="بعد إتمام المراجعة اضغط على تسجيل المراجعة لتحديد الموعد التالي."
        />

        {due.length ? (
          <div className="review-list">
            {due.map((entry) => (
              <article className="review-card" key={entry.id}>
                <div className="review-symbol"><RotateCcw size={19} /></div>

                <div className="review-info">
                  <strong>
                    سورة {getSurahName(entry.surahNumber)} · الآيات {entry.startAyah}–{entry.endAyah}
                  </strong>
                  <span>{entry.riwaya} · تمت مراجعتها {entry.reviewCount} مرة</span>
                  {entry.notes && <small>{entry.notes}</small>}
                </div>

                <button className="button button-primary" onClick={() => onReview(entry.id)}>
                  <CheckCircle2 size={16} /> أتممت المراجعة
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon"><CalendarCheck2 size={25} /></span>
            <strong>أحسنت، لا توجد مراجعات مستحقة</strong>
            <p>أضف مقاطع محفوظة من صفحة الحفظ، وستظهر هنا عند حلول موعدها.</p>
          </div>
        )}
      </section>

      <section className="surface-card">
        <SectionHeader
          title="المواعيد القادمة"
          description="هذه المواعيد محسوبة محليًا من آخر مراجعة مسجلة."
        />

        {upcoming.length ? (
          <div className="entry-list">
            {upcoming.map((entry) => (
              <div className="entry-row" key={entry.id}>
                <div className="entry-leading"><CalendarCheck2 size={17} /></div>
                <div className="entry-main">
                  <strong>
                    سورة {getSurahName(entry.surahNumber)} · الآيات {entry.startAyah}–{entry.endAyah}
                  </strong>
                  <span>{entry.riwaya}</span>
                </div>
                <span className="date-chip">{dateLabel(entry.nextReviewAt)}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state compact-empty">
            <p>لا توجد مواعيد قادمة مسجلة.</p>
          </div>
        )}
      </section>

      <div className="note-strip">
        <Clock3 size={17} />
        <span>
          الجدول الحالي تجريبي وبسيط: يوم، ثم 3 أيام، ثم أسبوع، ثم أسبوعان، ثم شهر.
          عدّله بما يناسب توجيه الشيخ ومستوى ثبات كل مقطع.
        </span>
      </div>
    </div>
  )
}
