import type { AppData, MemorizationEntry } from '../types'

const STORAGE_KEY = 'quran-companion-data-v1'
const initialData: AppData = { memorization: [], tajweedCompleted: [] }

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialData

    const parsed = JSON.parse(raw) as Partial<AppData>

    return {
      memorization: Array.isArray(parsed.memorization)
        ? parsed.memorization.filter(isMemorizationEntry)
        : [],
      tajweedCompleted: Array.isArray(parsed.tajweedCompleted)
        ? parsed.tajweedCompleted.filter((v): v is string => typeof v === 'string')
        : [],
    }
  } catch {
    return initialData
  }
}

function isMemorizationEntry(value: unknown): value is MemorizationEntry {
  if (!value || typeof value !== 'object') return false

  const item = value as Partial<MemorizationEntry>

  return (
    typeof item.id === 'string' &&
    Number.isInteger(item.surahNumber) &&
    Number.isInteger(item.startAyah) &&
    Number.isInteger(item.endAyah) &&
    typeof item.riwaya === 'string' &&
    ['learning', 'review', 'mastered'].includes(item.status ?? '') &&
    typeof item.createdAt === 'string' &&
    typeof item.nextReviewAt === 'string' &&
    Number.isInteger(item.reviewStep) &&
    Number.isInteger(item.reviewCount) &&
    typeof item.notes === 'string'
  )
}

export function saveAppData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    console.warn('تعذر حفظ البيانات محليًا. قد تكون مساحة المتصفح ممتلئة.')
  }
}

export function exportAppData(data: AppData): void {
  const blob = new Blob(
    [
      JSON.stringify(
        {
          app: 'itqan-hifz',
          version: 1,
          ...data,
          exportedAt: new Date().toISOString(),
        },
        null,
        2,
      ),
    ],
    { type: 'application/json' },
  )

  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')

  anchor.href = url
  anchor.download = `itqan-hifz-backup-${new Date().toISOString().slice(0, 10)}.json`

  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()

  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function importAppData(file: File): Promise<AppData> {
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('حجم ملف النسخة الاحتياطية أكبر من 5 ميجابايت.')
  }

  const parsed: unknown = JSON.parse(await file.text())

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('ملف النسخة الاحتياطية غير صالح.')
  }

  const candidate = parsed as Partial<AppData>

  if (
    !Array.isArray(candidate.memorization) ||
    !Array.isArray(candidate.tajweedCompleted)
  ) {
    throw new Error('الملف لا يحتوي على بيانات إتقان الحفظ المطلوبة.')
  }

  const memorization = candidate.memorization.filter(isMemorizationEntry)
  const tajweedCompleted = candidate.tajweedCompleted.filter(
    (v): v is string => typeof v === 'string',
  )

  if (memorization.length !== candidate.memorization.length) {
    throw new Error('بعض سجلات الحفظ تالفة أو غير متوافقة. لم يتم استيراد الملف.')
  }

  return { memorization, tajweedCompleted }
}

export function createMemorizationEntry(
  input: Omit<
    MemorizationEntry,
    'id' | 'createdAt' | 'nextReviewAt' | 'reviewStep' | 'reviewCount'
  >,
): MemorizationEntry {
  const now = new Date()
  const tomorrow = new Date(now)

  tomorrow.setDate(tomorrow.getDate() + 1)

  return {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now.toISOString(),
    nextReviewAt: tomorrow.toISOString(),
    reviewStep: 0,
    reviewCount: 0,
  }
}

export function getDueEntries(entries: MemorizationEntry[]): MemorizationEntry[] {
  const now = new Date()

  return entries.filter(
    (entry) =>
      entry.status !== 'mastered' &&
      new Date(entry.nextReviewAt) <= now,
  )
}

export function completeReview(entry: MemorizationEntry): MemorizationEntry {
  const intervalsInDays = [1, 3, 7, 14, 30]
  const nextStep = Math.min(
    entry.reviewStep + 1,
    intervalsInDays.length - 1,
  )

  const nextDate = new Date()
  nextDate.setDate(nextDate.getDate() + intervalsInDays[nextStep])

  return {
    ...entry,
    reviewStep: nextStep,
    reviewCount: entry.reviewCount + 1,
    nextReviewAt: nextDate.toISOString(),
    status: entry.status === 'learning' ? 'review' : entry.status,
  }
}
