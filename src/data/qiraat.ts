export interface Qari {
  name: string
  region: string
  narrators: [string, string]
}

// أسماء القراء والرواة للتعريف والتنظيم فقط؛
// لا تمثل هذه القائمة طرق الأداء أو أوجه القراءة.
export const qiraat: Qari[] = [
  { name: 'نافع المدني', region: 'المدينة المنورة', narrators: ['قالون', 'ورش'] },
  { name: 'ابن كثير المكي', region: 'مكة المكرمة', narrators: ['البزي', 'قنبل'] },
  { name: 'أبو عمرو البصري', region: 'البصرة', narrators: ['الدوري', 'السوسي'] },
  { name: 'ابن عامر الشامي', region: 'الشام', narrators: ['هشام', 'ابن ذكوان'] },
  { name: 'عاصم الكوفي', region: 'الكوفة', narrators: ['شعبة', 'حفص'] },
  { name: 'حمزة الكوفي', region: 'الكوفة', narrators: ['خلف', 'خلاد'] },
  { name: 'الكسائي الكوفي', region: 'الكوفة', narrators: ['أبو الحارث', 'الدوري'] },
  { name: 'أبو جعفر المدني', region: 'المدينة المنورة', narrators: ['ابن وردان', 'ابن جماز'] },
  { name: 'يعقوب الحضرمي', region: 'البصرة', narrators: ['رويس', 'روح'] },
  { name: 'خلف العاشر', region: 'بغداد', narrators: ['إسحاق', 'إدريس'] },
]
