import {
  AudioLines,
  BookMarked,
  BookOpen,
  Brain,
  ChartNoAxesCombined,
  GraduationCap,
  LayoutDashboard,
  Repeat2,
  Settings2,
  type LucideIcon,
} from 'lucide-react'
import type { PageKey } from '../types'

export interface NavigationItem {
  key: PageKey
  label: string
  description: string
  icon: LucideIcon
}

export const navigation: NavigationItem[] = [
  { key: 'dashboard', label: 'الرئيسية', description: 'ملخص رحلتك', icon: LayoutDashboard },
  { key: 'quran', label: 'المصحف', description: 'القراءة والتنقل', icon: BookOpen },
  { key: 'memorization', label: 'الحفظ', description: 'تسجيل المحفوظ', icon: Brain },
  { key: 'revision', label: 'المراجعة', description: 'ما حان موعده', icon: Repeat2 },
  { key: 'qiraat', label: 'القراءات', description: 'القراء والروايات', icon: BookMarked },
  { key: 'tajweed', label: 'التجويد', description: 'خطة الدراسة', icon: GraduationCap },
  { key: 'audio', label: 'التسميع الصوتي', description: 'تسجيلاتك الشخصية', icon: AudioLines },
  { key: 'settings', label: 'الإعدادات', description: 'البيانات والنسخ الاحتياطي', icon: Settings2 },
]

export const pageTitles: Record<PageKey, string> = {
  dashboard: 'لوحة رحلتك',
  quran: 'المصحف الشريف',
  memorization: 'إدارة الحفظ',
  revision: 'مركز المراجعة',
  qiraat: 'مكتبة القراءات',
  tajweed: 'مسار التجويد',
  audio: 'استوديو التسميع',
  settings: 'الإعدادات',
}

export const pageDescriptions: Record<PageKey, string> = {
  dashboard: 'نظرة هادئة وواضحة على تقدمك اليومي.',
  quran: 'مساحة المصحف — سنربط النص بمصدر موثوق في المرحلة التالية.',
  memorization: 'أضف المقاطع التي حفظتها وتابع حالة تثبيتها.',
  revision: 'راجع المقاطع التي حان موعد مراجعتها وسجّل إنجازك.',
  qiraat: 'مرجع تعريفي منظم للقراء والرواة، دون اختلاق أوجه قراءة.',
  tajweed: 'نظّم دراستك لأبواب التجويد وتابع ما أنجزته.',
  audio: 'استمع إلى تلاوتك واعرض المخرجات الصوتية المساعدة.',
  settings: 'تحكم في بياناتك المحلية وأنشئ نسخة احتياطية.',
}
