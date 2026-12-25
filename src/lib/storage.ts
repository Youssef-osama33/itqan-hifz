import type { AppData, MemorizationEntry } from '../types'

const STORAGE_KEY = 'quran-companion-data-v1'

const initialData: AppData = {
  memorization: [],
  tajweedCompleted: [],
}

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialData
    const parsed = JSON.parse(raw) as Partial<AppData>
    return {
      memorization: Array.isArray(parsed.memorization) ? parsed.memorization : [],
      tajweedCompleted: Array.isArray(parsed.tajweedCompleted) ? parsed.tajweedCompleted : [],
    }
  } catch {
    return initialData
  }
}

export function saveAppData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function exportAppData(data: AppData): void {
  const blob = new Blob([JSON.stringify({ ...data, exportedAt: new Date().toISOString() }, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `quran-companion-backup-${new Date().toISOString().slice(0, 10)}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

export function createMemorizationEntry(input: Omit<MemorizationEntry, 'id' | 'createdAt' | 'nextReviewAt' | 'reviewStep' | 'reviewCount'>): MemorizationEntry {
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
  return entries.filter((entry) => entry.status !== 'mastered' && new Date(entry.nextReviewAt) <= now)
}

export function completeReview(entry: MemorizationEntry): MemorizationEntry {
  const intervalsInDays = [1, 3, 7, 14, 30]
  const nextStep = Math.min(entry.reviewStep + 1, intervalsInDays.length - 1)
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
