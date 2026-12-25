import { BookOpen, Database, ShieldCheck } from 'lucide-react'
import { SectionHeader } from '../components/SectionHeader'

export function Quran() {
  return (
    <div className="page-stack">
      <SectionHeader eyebrow="قراءة منظمة" title="المصحف الشريف" description="هذه المساحة مخصصة لعرض النص القرآني والتنقل بين السور والآيات." />
      <div className="quran-placeholder surface-card">
        <div className="quran-emblem"><BookOpen size={35}/></div>
        <div className="eyebrow">QURAN READER</div>
        <h3>نجهّز ربط المصحف بمصدر موثوق</h3>
        <p>لم نضع نصًا قرآنيًا تجريبيًا أو مولّدًا داخل الموقع. سنضيف النص بعد تحديد مصدر موثوق، وإصدار الرواية، وضوابط النقل والترخيص، ثم نختبر مطابقته للمصحف المعتمد.</p>
        <div className="source-checks"><div><ShieldCheck size={17}/><span>مطابقة النص مع مصدر معتمد</span></div><div><Database size={17}/><span>فصل بيانات كل رواية وإصدارها</span></div><div><BookOpen size={17}/><span>عرض مضبوط واتجاه كتابة صحيح</span></div></div>
      </div>
      <div className="notice-card"><Database size={19}/><div><strong>لماذا لم نملأ الصفحة بنص تجريبي؟</strong><p>لأن سلامة النص القرآني أولوية. لن نستخدم نصوصًا عشوائية أو نستنتج فروق القراءات آليًا. الخطوة التالية هي اعتماد مصدر النص وإسناد كل نسخة إلى روايتها بوضوح.</p></div></div>
    </div>
  )
}
