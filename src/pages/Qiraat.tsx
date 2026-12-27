import { BookOpenCheck, Info, Library, Route } from 'lucide-react'
import { SectionHeader } from '../components/SectionHeader'
import { qiraat } from '../data/qiraat'

export function Qiraat() {
  return (
    <div className="page-stack">
      <SectionHeader
        eyebrow="علم يُتلقى ولا يُختزل في جدول"
        title="مكتبة القراءات"
        description="بطاقة تعريفية بالقراء العشرة ورواتهم، تمهيدًا لبناء قاعدة علمية موثقة."
      />

      <div className="notice-card">
        <Info size={19} />
        <div>
          <strong>تنبيه علمي مهم</strong>
          <p>
            هذه الصفحة تعرض أسماء القراء والرواة للتعريف والتنظيم فقط.
            لم نضف أوجه قراءة أو أمثلة نصية غير موثقة.
            دراسة الأداء والطرق والتحريرات تكون من مصادر معتمدة وعلى يد شيخ متخصص.
          </p>
        </div>
      </div>

      <div className="qiraat-grid">
        {qiraat.map((qari, index) => (
          <article className="qari-card" key={qari.name}>
            <div className="qari-card-top">
              <span className="qari-number">{String(index + 1).padStart(2, '0')}</span>
              <span className="qari-region">{qari.region}</span>
            </div>

            <h3>{qari.name}</h3>

            <div className="narrator-label">الراويان</div>

            <div className="narrator-pills">
              <span>{qari.narrators[0]}</span>
              <span>{qari.narrators[1]}</span>
            </div>
          </article>
        ))}
      </div>

      <section className="surface-card">
        <SectionHeader
          title="خريطة الدراسة المقترحة"
          description="ترتيب تدريجي للدراسة، وليس جدولًا زمنيًا ملزمًا."
        />

        <div className="study-route">
          <div className="route-item">
            <span className="route-icon"><BookOpenCheck size={18} /></span>
            <div>
              <strong>القراءات العشر الصغرى</strong>
              <small>الشاطبية والدرة، مع التلقي والتحرير على الشيخ.</small>
            </div>
          </div>

          <div className="route-item">
            <span className="route-icon"><Library size={18} /></span>
            <div>
              <strong>القراءات العشر الكبرى</strong>
              <small>طيبة النشر والطرق المنقولة وأوجه الأداء.</small>
            </div>
          </div>

          <div className="route-item">
            <span className="route-icon"><Route size={18} /></span>
            <div>
              <strong>الجمع والإفراد والتحريرات</strong>
              <small>تطبيق عملي منضبط وفق الطريق الذي تتلقاه.</small>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
