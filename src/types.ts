export type PageKey =
  | 'dashboard'
  | 'quran'
  | 'memorization'
  | 'revision'
  | 'qiraat'
  | 'tajweed'
  | 'audio'
  | 'settings'

export type MemorizationStatus = 'learning' | 'review' | 'mastered'

export interface MemorizationEntry {
  id: string
  surahNumber: number
  startAyah: number
  endAyah: number
  riwaya: string
  status: MemorizationStatus
  notes: string
  createdAt: string
  nextReviewAt: string
  reviewStep: number
  reviewCount: number
}

export interface AppData {
  memorization: MemorizationEntry[]
  tajweedCompleted: string[]
}
