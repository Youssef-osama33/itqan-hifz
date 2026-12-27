export interface TajweedTopic {
  id: string
  title: string
  group: string
  detail: string
}

export const tajweedTopics: TajweedTopic[] = [
  {
    id: 'makharij',
    title: 'مخارج الحروف',
    group: 'التأسيس',
    detail: 'مواضع خروج الحروف وكيفية التمييز بينها بالمشافهة.',
  },
  {
    id: 'sifat',
    title: 'صفات الحروف',
    group: 'التأسيس',
    detail: 'الصفات اللازمة والعارضة للحروف.',
  },
  {
    id: 'noon',
    title: 'أحكام النون الساكنة والتنوين',
    group: 'الأحكام',
    detail: 'الإظهار والإدغام والإقلاب والإخفاء.',
  },
  {
    id: 'meem',
    title: 'أحكام الميم الساكنة',
    group: 'الأحكام',
    detail: 'الإخفاء الشفوي والإدغام الشفوي والإظهار الشفوي.',
  },
  {
    id: 'madd',
    title: 'المدود',
    group: 'الأحكام',
    detail: 'أقسام المد ومقاديره وفق الرواية والطريق المتلقى.',
  },
  {
    id: 'tafkhim',
    title: 'التفخيم والترقيق',
    group: 'الأحكام',
    detail: 'أحكام الراء ولام لفظ الجلالة والحروف المستعلية.',
  },
  {
    id: 'waqf',
    title: 'الوقف والابتداء',
    group: 'الأداء',
    detail: 'مواضع الوقف والابتداء وضوابطهما.',
  },
  {
    id: 'hamzat',
    title: 'الهمزات',
    group: 'الأداء',
    detail: 'أحكام الهمز بحسب الرواية والطريق.',
  },
]
