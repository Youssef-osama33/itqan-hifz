import { Download, HardDrive, LockKeyhole, RotateCcw, ShieldCheck } from 'lucide-react'
import type { AppData } from '../types'
import { exportAppData } from '../lib/storage'
import { SectionHeader } from '../components/SectionHeader'

interface SettingsProps { data: AppData; onReset: () => void }

export function Settings({ data, onReset }: SettingsProps) {
  const bytes = new Blob([JSON.stringify(data)]).size
  return (
    <div className="page-stack">
      <SectionHeader eyebrow="بياناتك تحت سيطرتك" title="الإعدادات والخصوصية" description="هذا الإصدار يحفظ بيانات التقدم محليًا في متصفحك، دون حساب أو خادم خارجي." />
      <div className="settings-grid">
        <section className="surface-card settings-card"><span className="settings-icon"><HardDrive size={21}/></span><h3>التخزين المحلي</h3><p>يحفظ المتصفح مقاطع الحفظ وحالة موضوعات التجويد على هذا الجهاز.</p><div className="setting-meta"><span>حجم بيانات التطبيق التقريبي</span><strong>{bytes} بايت</strong></div></section>
        <section className="surface-card settings-card"><span className="settings-icon"><LockKeyhole size={21}/></span><h3>الخصوصية</h3><p>لا يوجد تسجيل دخول أو مزامنة سحابية في هذه النسخة. لا تشارك ملف النسخة الاحتياطية مع الآخرين.</p><div className="setting-meta"><span>مكان البيانات</span><strong>هذا المتصفح</strong></div></section>
      </div>
      <section className="surface-card"><SectionHeader title="النسخ الاحتياطي" description="نزّل ملف JSON للاحتفاظ بنسخة من بياناتك المسجلة." /><div className="backup-row"><div><strong>تصدير بيانات Quran Companion</strong><p>يشمل سجل الحفظ ومتابعة موضوعات التجويد.</p></div><button className="button button-primary" onClick={() => exportAppData(data)}><Download size={17}/> تنزيل نسخة احتياطية</button></div></section>
      <section className="surface-card danger-zone"><div className="danger-heading"><RotateCcw size={19}/><h3>إعادة ضبط البيانات</h3></div><p>يحذف هذا الإجراء سجل الحفظ وتقدم التجويد من هذا المتصفح. نزّل نسخة احتياطية أولًا إن كنت تحتاج إليها.</p><button className="button button-danger-outline" onClick={() => { if (window.confirm('هل أنت متأكد؟ سيتم حذف بيانات الحفظ والتجويد من هذا المتصفح.')) onReset() }}>مسح بيانات الموقع</button></section>
      <div className="note-strip"><ShieldCheck size={17}/><span>ملاحظة: مسح بيانات المتصفح أو استخدام جهاز آخر قد يؤدي إلى فقدان سجلك. احتفظ بنسخة احتياطية بشكل دوري.</span></div>
    </div>
  )
}
