import { ArrowUpLeft, BookOpen, CalendarDays, CheckCircle2, Clock3, Sparkles } from 'lucide-react'
import type { MemorizationEntry, PageKey } from '../types'
import { StatCard } from '../components/StatCard'
import { SectionHeader } from '../components/SectionHeader'
import { getDueEntries } from '../lib/storage'
import { getSurahName } from '../data/surahs'

interface DashboardProps {
  entries: MemorizationEntry[]
  onNavigate: (page: PageKey) => void
}

function surahLabel(number: number) {
  return `سورة ${getSurahName(number)}`
}

export function Dashboard({ entries, onNavigate }: DashboardProps) {
  const dueEntries = getDueEntries(entries)
  const recordedAyahs = entries.reduce((sum, item) => sum + (item.endAyah - item.startAyah + 1), 0)
  const mastered = entries.filter((entry) => entry.status === 'mastered').length
  const recent = [...entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4)

  return (
    <div className="page-stack">
      <section className="welcome-panel">
        <div className="welcome-copy">
          <div className="eyebrow"><Sparkles size={14} /> رحلتك مع كتاب الله</div>
          <h2>خطوة ثابتة، وأثرٌ يبقى.</h2>
          <p>ابدأ يومك بوردك، وسجّل ما أنجزته. الاستمرار أهم من كثرة البداية.</p>
          <button className="button button-gold" onClick={() => onNavigate('memorization')}>
            <BookOpen size={17} /> تسجيل حفظ جديد <ArrowUpLeft size={16} />
          </button>
        </div>
        <div className="welcome-mark" aria-hidden="true">
          <div className="ornament-ring"><BookOpen size={54} strokeWidth={1.1} /></div>
          <span className="ornament-caption">وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا</span>
        </div>
      </section>

      <section>
        <SectionHeader eyebrow="ملخص التقدم" title="نظرة على رحلتك" description="الأرقام هنا مبنية على المقاطع التي تسجلها بنفسك داخل الموقع." />
        <div className="stats-grid">
          <StatCard title="مقطع محفوظ مسجل" value={entries.length} hint="في سجلك" icon={BookOpen} accent="gold" />
          <StatCard title="آية ضمن المقاطع المسجلة" value={recordedAyahs} hint="قد تتداخل المقاطع" icon={Sparkles} accent="green" />
          <StatCard title="مراجعة مستحقة" value={dueEntries.length} hint="بحسب الجدول" icon={CalendarDays} accent="blue" />
          <StatCard title="مقاطع متقنة" value={mastered} hint="علّمتها كمتقنة" icon={CheckCircle2} accent="gold" />
        </div>
      </section>

      <div className="dashboard-grid">
        <section className="surface-card">
          <SectionHeader title="مراجعات اليوم" description="المقاطع التي حان موعد مراجعتها." action={<button className="text-button" onClick={() => onNavigate('revision')}>عرض الكل <ArrowUpLeft size={14} /></button>} />
          {dueEntries.length > 0 ? (
            <div className="entry-list">
              {dueEntries.slice(0, 4).map((entry) => (
                <div className="entry-row" key={entry.id}>
                  <div className="entry-leading"><Clock3 size={17} /></div>
                  <div className="entry-main"><strong>{surahLabel(entry.surahNumber)}</strong><span>الآيات {entry.startAyah}–{entry.endAyah} · {entry.riwaya}</span></div>
                  <span className="status-pill status-review">مستحقة</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state compact-empty">
              <span className="empty-icon"><CalendarDays size={23} /></span>
              <strong>لا توجد مراجعات مستحقة الآن</strong>
              <p>عند تسجيل مقطع جديد، سيظهر هنا موعد مراجعته.</p>
            </div>
          )}
        </section>

        <section className="surface-card journey-card">
          <SectionHeader title="محطات رحلتك" description="ابدأ بالأساس، ثم وسّع دراستك بالتدرج." />
          <div className="journey-step active-step"><span className="step-number">١</span><div><strong>التأسيس والحفظ برواية حفص</strong><small>المرحلة الحالية</small></div><span className="step-indicator" /></div>
          <div className="journey-step"><span className="step-number">٢</span><div><strong>إتقان التجويد والتلقي</strong><small>بعد تثبيت الأساس</small></div></div>
          <div className="journey-step"><span className="step-number">٣</span><div><strong>القراءات العشر الصغرى</strong><small>بالسند والتلقي</small></div></div>
          <div className="journey-step"><span className="step-number">٤</span><div><strong>القراءات العشر الكبرى</strong><small>مرحلة تخصصية لاحقة</small></div></div>
        </section>
      </div>

      <section className="surface-card">
        <SectionHeader title="آخر ما سجلته" description="آخر المقاطع التي أضفتها إلى سجل الحفظ." action={<button className="text-button" onClick={() => onNavigate('memorization')}>إدارة الحفظ <ArrowUpLeft size={14} /></button>} />
        {recent.length > 0 ? (
          <div className="table-wrap"><table className="data-table"><thead><tr><th>الموضع</th><th>الرواية</th><th>الحالة</th><th>موعد المراجعة</th></tr></thead><tbody>
            {recent.map((entry) => <tr key={entry.id}><td>{surahLabel(entry.surahNumber)} · {entry.startAyah}–{entry.endAyah}</td><td>{entry.riwaya}</td><td><span className={`status-pill status-${entry.status}`}>{entry.status === 'learning' ? 'قيد الحفظ' : entry.status === 'review' ? 'مراجعة' : 'متقن'}</span></td><td>{new Date(entry.nextReviewAt).toLocaleDateString('ar-EG')}</td></tr>)}
          </tbody></table></div>
        ) : (
          <div className="empty-state compact-empty"><span className="empty-icon"><BookOpen size={23} /></span><strong>سجلك ما زال فارغًا</strong><p>أضف أول مقطع تحفظه ليبدأ الموقع في تنظيم مراجعاتك.</p><button className="button button-secondary" onClick={() => onNavigate('memorization')}>إضافة أول مقطع</button></div>
        )}
      </section>
      <div className="note-strip"><Sparkles size={17} /><span>تذكير: الموقع أداة لتنظيم رحلتك، أما ضبط التلاوة وأوجه القراءات فيكون بالتلقي على شيخ متقن.</span></div>
    </div>
  )
}
