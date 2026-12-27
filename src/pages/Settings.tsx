import { useRef, useState } from 'react'
import { Download, HardDrive, LockKeyhole, RotateCcw, ShieldCheck, Upload, AlertCircle, CheckCircle2 } from 'lucide-react'
import type { AppData } from '../types'
import { exportAppData, importAppData } from '../lib/storage'
import { SectionHeader } from '../components/SectionHeader'

interface SettingsProps {
  data: AppData
  onReset: () => void
  onImport: (data: AppData) => void
}

export function Settings({ data, onReset, onImport }: SettingsProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const bytes = new Blob([JSON.stringify(data)]).size

  async function handleImport(file?: File) {
    if (!file) return
    setError('')
    setMessage('')

    try {
      const imported = await importAppData(file)

      if (!window.confirm(`سيتم استبدال بيانات هذا المتصفح بـ ${imported.memorization.length} مقطع حفظ و${imported.tajweedCompleted.length} موضوع تجويد من النسخة الاحتياطية. هل تريد المتابعة؟`)) {
        return
      }

      onImport(imported)
      setMessage('تم استيراد النسخة الاحتياطية بنجاح.')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'تعذر قراءة ملف النسخة الاحتياطية.')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div className="page-stack">
      <SectionHeader
        eyebrow="بياناتك تحت سيطرتك"
        title="الإعدادات والخصوصية"
        description="يحفظ التطبيق تقدمك محليًا في هذا المتصفح، دون حساب أو خادم خارجي."
      />

      <div className="settings-grid">
        <section className="surface-card settings-card">
          <span className="settings-icon"><HardDrive size={21} /></span>
          <h3>التخزين المحلي</h3>
          <p>يحفظ المتصفح مقاطع الحفظ وحالة موضوعات التجويد والعلامات المرجعية.</p>
          <div className="setting-meta">
            <span>حجم بيانات التقدم التقريبي</span>
            <strong>{bytes.toLocaleString('ar-EG')} بايت</strong>
          </div>
        </section>

        <section className="surface-card settings-card">
          <span className="settings-icon"><LockKeyhole size={21} /></span>
          <h3>الخصوصية</h3>
          <p>لا يوجد تسجيل دخول أو مزامنة سحابية. بياناتك منفصلة لكل متصفح وجهاز.</p>
          <div className="setting-meta">
            <span>مكان البيانات</span>
            <strong>هذا المتصفح</strong>
          </div>
        </section>
      </div>

      <section className="surface-card">
        <SectionHeader
          title="النسخ الاحتياطي والاستعادة"
          description="احتفظ بملف JSON، واستعد بياناتك عند تغيير الجهاز أو المتصفح."
        />

        <div className="backup-row">
          <div>
            <strong>تصدير بيانات إتقان الحفظ</strong>
            <p>يشمل سجل الحفظ وتقدم التجويد.</p>
          </div>
          <button className="button button-primary" onClick={() => exportAppData(data)}>
            <Download size={17} /> تنزيل نسخة احتياطية
          </button>
        </div>

        <div className="backup-row import-row">
          <div>
            <strong>استيراد نسخة احتياطية</strong>
            <p>سيؤدي الاستيراد إلى استبدال البيانات الحالية.</p>
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={e => void handleImport(e.target.files?.[0])}
          />

          <button className="button button-secondary" onClick={() => fileRef.current?.click()}>
            <Upload size={17} /> اختيار ملف النسخة
          </button>
        </div>

        {message && (
          <div className="success-message">
            <CheckCircle2 size={17} />
            {message}
          </div>
        )}

        {error && (
          <div className="form-error">
            <AlertCircle size={17} />
            {error}
          </div>
        )}
      </section>

      <section className="surface-card danger-zone">
        <div className="danger-heading">
          <RotateCcw size={19} />
          <h3>إعادة ضبط البيانات</h3>
        </div>

        <p>
          يحذف هذا الإجراء سجل الحفظ وتقدم التجويد من هذا المتصفح.
          نزّل نسخة احتياطية أولًا إن كنت تحتاج إليها.
        </p>

        <button
          className="button button-danger-outline"
          onClick={() => {
            if (window.confirm('هل أنت متأكد؟ سيتم حذف بيانات الحفظ والتجويد من هذا المتصفح.')) {
              onReset()
            }
          }}
        >
          مسح بيانات الموقع
        </button>
      </section>

      <div className="note-strip">
        <ShieldCheck size={17} />
        <span>لا ترفع ملف النسخة الاحتياطية إلى مستودع GitHub العام؛ فقد يحتوي على ملاحظاتك الشخصية وسجل حفظك.</span>
      </div>
    </div>
  )
}
