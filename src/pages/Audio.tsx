import { useState } from 'react'
import {
  Activity,
  AudioLines,
  CheckCircle2,
  CircleAlert,
  ExternalLink,
  Info,
  LoaderCircle,
  Mic,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react'
import { SectionHeader } from '../components/SectionHeader'

const MODEL_URL = 'https://huggingface.co/Quran-Lab/tajweedformer-v4'
const SDK_GUIDE_URL = 'https://sdk.quranlab.ai/docs/quickstart/web'

type ListenStatus = 'idle' | 'loading' | 'listening' | 'done' | 'error'

interface TajweedToken {
  id: number
  name: string
  firstMs: number
  peakMs: number
  lastMs: number
  confidence: number
}

interface DecodedOutput {
  text?: string
  tokens?: TajweedToken[]
  settled?: number
  isFinal?: boolean
}

interface TajweedChunk {
  decoded: DecodedOutput
}

export function Audio() {
  const [status, setStatus] = useState<ListenStatus>('idle')
  const [heardText, setHeardText] = useState('')
  const [tokens, setTokens] = useState<TajweedToken[]>([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [targetAyah, setTargetAyah] = useState('')
  const [copied, setCopied] = useState(false)

  const key = import.meta.env.VITE_QURANLAB_KEY?.trim() ?? ''
  const isSecureContext = typeof window !== 'undefined' && window.isSecureContext

  async function startListening() {
    setError('')
    setNotice('')
    setHeardText('')
    setTokens([])
    setCopied(false)

    if (!key) {
      setError('مفتاح Quran Lab غير مضبوط بعد. اتبع خطوات التفعيل أدناه، ثم أعد تشغيل الموقع.')
      setStatus('error')
      return
    }

    if (!isSecureContext) {
      setError('يلزم تشغيل الموقع على localhost أو HTTPS حتى يسمح المتصفح باستخدام الميكروفون.')
      setStatus('error')
      return
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('المتصفح الحالي لا يدعم الوصول إلى الميكروفون. استخدم إصدارًا حديثًا من Chrome أو Edge.')
      setStatus('error')
      return
    }

    try {
      setStatus('loading')
      setNotice('جارٍ تهيئة المحرك. في أول مرة قد يُنزّل النموذج نحو 57 ميجابايت، ثم يُخزَّن في المتصفح.')

      const { TajweedClient } = await import('@quran-lab/tajweedformer')
      const client = await TajweedClient.create({ key })
      const model = await client.model()

      setStatus('listening')
      setNotice('الميكروفون يعمل. ابدأ التلاوة، ثم اصمت قليلًا لإنهاء المقطع تلقائيًا.')

      const session = await model.listen({ endOnSilenceMs: 1600 })

      for await (const rawChunk of session.chunks) {
        const chunk = rawChunk as TajweedChunk
        const decoded = chunk.decoded

        if (typeof decoded.text === 'string') setHeardText(decoded.text)
        if (Array.isArray(decoded.tokens)) setTokens(decoded.tokens)
        if (decoded.isFinal) break
      }

      setStatus('done')
      setNotice('انتهى التحليل. راجع المخرجات مع المصحف وشيخك؛ هذه إشارات آلية مساعدة وليست حكمًا على صحة التلاوة.')
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'حدث خطأ غير معروف.'
      setError(`تعذر تشغيل TajweedFormer: ${message}`)
      setStatus('error')
    }
  }

  async function copyOutput() {
    const output = [
      heardText,
      ...tokens.map((token) =>
        `${token.name} — ${token.firstMs}ms — ${(token.confidence * 100).toFixed(1)}%`
      ),
    ].filter(Boolean).join('\n')

    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
    } catch {
      setError('تعذر النسخ تلقائيًا. حدّد النص وانسخه يدويًا.')
    }
  }

  const averageConfidence = tokens.length
    ? Math.round(tokens.reduce((sum, token) => sum + token.confidence, 0) / tokens.length * 100)
    : 0

  return (
    <div className="page-stack">
      <SectionHeader
        eyebrow="تحليل صوتي مساعد — رواية حفص"
        title="استوديو التسميع"
        description="استمع إلى تلاوتك عبر TajweedFormer V4، واعرض الأصوات التي تعرّف عليها النموذج مع توقيتها ودرجة ثقته."
      />

      <div className={`asr-status ${status === 'done' ? 'asr-online' : status === 'error' ? 'asr-offline' : ''}`}>
        <span className="asr-status-dot" />
        <div>
          <strong>
            {status === 'listening'
              ? 'الميكروفون يعمل الآن'
              : status === 'loading'
                ? 'جارٍ تجهيز النموذج'
                : status === 'done'
                  ? 'انتهى تحليل المقطع'
                  : status === 'error'
                    ? 'يحتاج إلى إعداد أو مراجعة'
                    : 'المحرك جاهز بعد إضافة مفتاحك'}
          </strong>
          <p>
            {status === 'listening'
              ? 'تحدث بوضوح، ثم توقف لنحو ثانية ونصف حتى ينهي النموذج المقطع.'
              : status === 'loading'
                ? 'قد يستغرق أول تحميل وقتًا أطول؛ التحميلات اللاحقة تستفيد من التخزين المؤقت.'
                : 'النموذج يعمل على جهازك من خلال SDK الرسمي لـ Quran Lab.'}
          </p>
        </div>
        <span className="asr-model-tag">TajweedFormer V4 · 4.0</span>
      </div>

      <section className="surface-card recorder-card tajweedformer-recorder">
        <div className={`record-orb ${status === 'listening' ? 'is-recording' : ''}`}>
          {status === 'loading'
            ? <LoaderCircle size={38} className="spin-icon" />
            : status === 'done'
              ? <CheckCircle2 size={38} />
              : <AudioLines size={38} />}
        </div>

        <div className="record-status tajweedformer-status">
          {status === 'listening'
            ? 'جارٍ الاستماع إلى التلاوة'
            : status === 'loading'
              ? 'تهيئة المحرك وتحميل النموذج'
              : status === 'done'
                ? 'اكتمل تحليل المقطع'
                : 'التسميع متاح عند طلبك'}
        </div>

        <button
          className="button button-primary"
          onClick={startListening}
          disabled={status === 'loading' || status === 'listening'}
        >
          {status === 'loading' ? <LoaderCircle size={17} className="spin-icon" /> : <Mic size={17} />}
          {status === 'loading'
            ? 'جارٍ التحميل...'
            : status === 'listening'
              ? 'استمع الآن...'
              : 'ابدأ التسميع'}
        </button>

        {notice && <p className="audio-feedback">{notice}</p>}
        {error && <div className="form-error recorder-error"><CircleAlert size={16} />{error}</div>}
      </section>

      <section className="surface-card audio-upload-card">
        <div className="card-heading">
          <span className="heading-icon"><Activity size={19} /></span>
          <div>
            <h3>سياق المقطع</h3>
            <p>اكتب الموضع الذي تقرأه لتوثيق الجلسة. النموذج لا يستنتج رقم الآية ولا يقارنها تلقائيًا بهذا الحقل.</p>
          </div>
        </div>

        <label className="field">
          <span>السورة والآيات (اختياري)</span>
          <input
            value={targetAyah}
            onChange={(event) => setTargetAyah(event.target.value)}
            placeholder="مثال: الفاتحة، الآيات 1–7"
          />
        </label>
      </section>

      {(heardText || tokens.length > 0) && (
        <section className="surface-card audio-upload-card">
          <div className="transcript-heading">
            <div>
              <div className="eyebrow">مخرجات النموذج</div>
              <h3>ما الذي سمعه النموذج؟</h3>
            </div>
            <button className="text-button" onClick={copyOutput}>
              {copied ? 'تم النسخ' : 'نسخ المخرجات'}
            </button>
          </div>

          {targetAyah && (
            <div className="target-reference">
              <span>الموضع المسجل</span>
              <strong>{targetAyah}</strong>
            </div>
          )}

          {heardText && (
            <div className="transcript-panel">
              <div className="transcript-heading">
                <strong><Sparkles size={16} /> النص الصوتي المفكوك</strong>
              </div>
              <p dir="rtl">{heardText}</p>
            </div>
          )}

          {tokens.length > 0 && (
            <>
              <div className="audio-metrics">
                <div><span>الأصوات المرصودة</span><strong>{tokens.length}</strong></div>
                <div><span>متوسط الثقة</span><strong>{averageConfidence}%</strong></div>
                <div><span>آخر صوت مستقر</span><strong>{tokens[tokens.length - 1]?.name ?? '—'}</strong></div>
              </div>

              <div className="token-list">
                {tokens.map((token, index) => (
                  <div className="token-chip" key={`${token.id}-${token.firstMs}-${index}`}>
                    <strong>{token.name}</strong>
                    <span>{token.firstMs} ms</span>
                    <small>{Math.round(token.confidence * 100)}%</small>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      <section className="surface-card setup-card">
        <div className="card-heading">
          <span className="heading-icon"><ShieldCheck size={19} /></span>
          <div>
            <h3>تفعيل TajweedFormer V4</h3>
            <p>التكامل يحتاج إلى مفتاح Web خاص بموقعك من Quran Lab.</p>
          </div>
        </div>

        <ol className="setup-steps">
          <li>افتح <a href="https://sdk.quranlab.ai/" target="_blank" rel="noreferrer">بوابة Quran Lab</a> وسجّل الدخول بحساب Hugging Face.</li>
          <li>اطلب الوصول إلى TajweedFormer V4، واقرأ واقبل <a href="https://sdk.quranlab.ai/licence" target="_blank" rel="noreferrer">رخصة NPL-1.3</a>، ثم أنشئ Web Key.</li>
          <li>انسخ ملف <code>.env.example</code> إلى <code>.env.local</code>، وضع المفتاح في <code>VITE_QURANLAB_KEY</code>.</li>
          <li>أعد تشغيل الموقع. أثناء التطوير أضف الأصل <code>http://localhost:5173</code> إلى إعدادات المفتاح.</li>
        </ol>

        <div className="setup-links">
          <a className="button button-secondary" href={SDK_GUIDE_URL} target="_blank" rel="noreferrer">
            دليل إعداد الويب <ExternalLink size={15} />
          </a>
          <a className="button button-secondary" href={MODEL_URL} target="_blank" rel="noreferrer">
            بطاقة النموذج <ExternalLink size={15} />
          </a>
        </div>
      </section>

      <div className="notice-card">
        <Info size={19} />
        <div>
          <strong>حدود النموذج والقراءات</strong>
          <p>
            هذا الإصدار مخصص لرواية حفص عن عاصم، ولا يجوز استخدام مخرجاته لتقييم ورش أو قالون أو بقية الروايات.
            النموذج يعرض ما سمعه ومؤشرات صوتية؛ لا يصدر حكمًا دينيًا ولا يثبت صحة التلاوة.
            بعض مؤشرات الشدة والقلقلة والغنة غير مفعّلة أو تجريبية وفق بطاقة النموذج.
            اعرض ملاحظاتك على شيخ متقن.
          </p>
        </div>
      </div>

      <div className="note-strip">
        <Volume2 size={17} />
        <span>
          وفق وثائق Quran Lab، يجري الاستدلال على الجهاز بعد تحميل المحرك، ولا تُشارك التسجيلات مع Quran Lab إلا بموافقة المستخدم من خلال آلية المشاركة في SDK.
          رخصة NPL-1.3 تقيد تشغيله كخدمة مستضافة للآخرين وتمنع بيع الميزة؛ راجعها قبل نشر الموقع للعامة.
        </span>
      </div>
    </div>
  )
}
