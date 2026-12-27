
import type { AppData, MemorizationEntry } from '../types'

const STORAGE_KEY = 'quran-companion-data-v1'
const BACKUP_APP = 'itqan-hifz'
const BACKUP_VERSION = 1
const MAX_BACKUP_BYTES = 5 * 1024 * 1024

function emptyAppData(): AppData {
  return { memorization: [], tajweedCompleted: [] }
}

function isValidDate(value: unknown): value is string {
  return typeof value === 'string' &&
    value.trim().length > 0 &&
    Number.isFinite(Date.parse(value))
}

export function isMemorizationEntry(value: unknown): value is MemorizationEntry {
  if (!value || typeof value !== 'object') return false

  const item = value as Partial<MemorizationEntry>

  return (
    typeof item.id === 'string' &&
    item.id.trim().length > 0 &&
    Number.isInteger(item.surahNumber) &&
    Number(item.surahNumber) >= 1 &&
    Number(item.surahNumber) <= 114 &&
    Number.isInteger(item.startAyah) &&
    Number(item.startAyah) >= 1 &&
    Number.isInteger(item.endAyah) &&
    Number(item.endAyah) >= Number(item.startAyah) &&
    Number(item.endAyah) <= 286 &&
    typeof item.riwaya === 'string' &&
    item.riwaya.trim().length > 0 &&
    ['learning', 'review', 'mastered'].includes(item.status ?? '') &&
    isValidDate(item.createdAt) &&
    isValidDate(item.nextReviewAt) &&
    Number.isInteger(item.reviewStep) &&
    Number(item.reviewStep) >= 0 &&
    Number(item.reviewStep) <= 4 &&
    Number.isInteger(item.reviewCount) &&
    Number(item.reviewCount) >= 0 &&
    typeof item.notes === 'string'
  )
}

function normalizeAppData(value: unknown): AppData {
  if (!value || typeof value !== 'object') return emptyAppData()

  const candidate = value as Partial<AppData>

  const memorization = Array.isArray(candidate.memorization)
    ? candidate.memorization.filter(isMemorizationEntry)
    : []

  const tajweedCompleted = Array.isArray(candidate.tajweedCompleted)
    ? candidate.tajweedCompleted.filter(
        (item): item is string => typeof item === 'string'
      )
    : []

  return {
    memorization,
    tajweedCompleted: [...new Set(tajweedCompleted)],
  }
}

/**
 * نحتفظ بمفتاح التخزين القديم حتى تظل بياناتك السابقة متاحة.
 */
export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)

    if (!raw) return emptyAppData()

    return normalizeAppData(JSON.parse(raw) as unknown)
  } catch {
    return emptyAppData()
  }
}

export function saveAppData(data: AppData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch (error) {
    console.error('تعذر حفظ بيانات إتقان الحفظ محليًا:', error)
    return false
  }
}

export function exportAppData(data: AppData): void {
  const backup = {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    memorization: data.memorization,
    tajweedCompleted: data.tajweedCompleted,
    exportedAt: new Date().toISOString(),
  }

  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: 'application/json' }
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
  if (file.size > MAX_BACKUP_BYTES) {
    throw new Error('حجم ملف النسخة الاحتياطية أكبر من 5 ميجابايت.')
  }

  let parsed: unknown

  try {
    parsed = JSON.parse(await file.text()) as unknown
  } catch {
    throw new Error('الملف ليس JSON صالحًا أو أنه تالف.')
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('ملف النسخة الاحتياطية غير صالح.')
  }

  const candidate = parsed as Record<string, unknown>

  if (
    candidate.app !== BACKUP_APP ||
    candidate.version !== BACKUP_VERSION ||
    !Array.isArray(candidate.memorization) ||
    !Array.isArray(candidate.tajweedCompleted)
  ) {
    throw new Error('صيغة النسخة الاحتياطية غير متوافقة مع إتقان الحفظ.')
  }

  if (!candidate.memorization.every(isMemorizationEntry)) {
    throw new Error(
      'تحتوي النسخة على سجل حفظ غير صالح. لم يتم تغيير بياناتك الحالية.'
    )
  }

  if (!candidate.tajweedCompleted.every(
    (item) => typeof item === 'string'
  )) {
    throw new Error(
      'تحتوي النسخة على بيانات تجويد غير صالحة. لم يتم تغيير بياناتك الحالية.'
    )
  }

  return normalizeAppData(candidate)
}

export function createMemorizationEntry(
  input: Omit<
    MemorizationEntry,
    'id' | 'createdAt' | 'nextReviewAt' | 'reviewStep' | 'reviewCount'
  >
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

export function getDueEntries(
  entries: MemorizationEntry[]
): MemorizationEntry[] {
  const now = Date.now()

  return entries.filter(
    (entry) =>
      entry.status !== 'mastered' &&
      Date.parse(entry.nextReviewAt) <= now
  )
}

export function completeReview(
  entry: MemorizationEntry
): MemorizationEntry {
  const intervalsInDays = [1, 3, 7, 14, 30]

  const nextStep = Math.min(
    entry.reviewStep + 1,
    intervalsInDays.length - 1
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
