import type { Lang, TestConfig } from './types'
import { ROW_CODES } from './layouts'

export interface Lesson {
  id: string
  level: 1 | 2 | 3 | 4
  ar: string
  en: string
  dAr: string
  dEn: string
  wpm: number
  acc: number
  build: (lang: Lang) => Omit<TestConfig, 'lang' | 'lessonId' | 'source' | 'targetWpm' | 'targetAccuracy' | 'title'>
}

const { home, top, bottom } = ROW_CODES

export const LESSONS: Lesson[] = [
  // ───────── Level 1 – Beginner ─────────
  {
    id: 'l1-home', level: 1, wpm: 8, acc: 90,
    ar: 'الصف الأوسط', en: 'Home row',
    dAr: 'تعلّم موضع الأصابع الأساسي على الصف الأوسط.', dEn: 'Learn the base finger position on the home row.',
    build: () => ({ mode: 'words', duration: 0, drill: { kind: 'letters', keys: home, count: 36 } }),
  },
  {
    id: 'l1-top', level: 1, wpm: 8, acc: 90,
    ar: 'الصف العلوي', en: 'Top row',
    dAr: 'أحرف الصف العلوي مع الصف الأوسط.', dEn: 'Top-row letters mixed with the home row.',
    build: () => ({ mode: 'words', duration: 0, drill: { kind: 'letters', keys: [...top, ...home], count: 36 } }),
  },
  {
    id: 'l1-bottom', level: 1, wpm: 8, acc: 90,
    ar: 'الصف السفلي', en: 'Bottom row',
    dAr: 'أحرف الصف السفلي مع الصف الأوسط.', dEn: 'Bottom-row letters mixed with the home row.',
    build: () => ({ mode: 'words', duration: 0, drill: { kind: 'letters', keys: [...bottom, ...home], count: 36 } }),
  },
  {
    id: 'l1-short', level: 1, wpm: 15, acc: 92,
    ar: 'الكلمات القصيرة', en: 'Short words',
    dAr: 'كلمات من 2 إلى 4 أحرف لبناء الإيقاع.', dEn: 'Words of 2–4 letters to build rhythm.',
    build: () => ({ mode: 'words', duration: 0, drill: { kind: 'words', maxLen: 4, count: 40 } }),
  },
  {
    id: 'l1-accuracy', level: 1, wpm: 12, acc: 97,
    ar: 'تحدي الدقة', en: 'Accuracy challenge',
    dAr: 'اكتب ببطء وبدقة عالية: الهدف 97% على الأقل.', dEn: 'Type slowly and cleanly: at least 97% accuracy.',
    build: () => ({ mode: 'words', duration: 0, drill: { kind: 'words', maxLen: 6, count: 40 } }),
  },
  // ───────── Level 2 – Intermediate ─────────
  {
    id: 'l2-sentences', level: 2, wpm: 25, acc: 93,
    ar: 'الجمل', en: 'Sentences',
    dAr: 'جمل قصيرة كاملة بعلامات ترقيم.', dEn: 'Complete short sentences with punctuation.',
    build: () => ({ mode: 'sentences', duration: 0, pool: { cats: ['ar-short', 'en-short', 'daily'], diffs: [1, 2] } }),
  },
  {
    id: 'l2-paragraph', level: 2, wpm: 30, acc: 93,
    ar: 'الفقرات', en: 'Paragraphs',
    dAr: 'فقرات متوسطة الطول لتحسين الاستمرارية.', dEn: 'Medium paragraphs to build consistency.',
    build: () => ({ mode: 'paragraphs', duration: 0, pool: { cats: ['ar-medium', 'en-medium'], diffs: [2] } }),
  },
  {
    id: 'l2-speed', level: 2, wpm: 30, acc: 92,
    ar: 'سباق 60 ثانية', en: '60-second sprint',
    dAr: 'اكتب أكبر عدد من الكلمات خلال دقيقة.', dEn: 'Type as many words as you can in a minute.',
    build: () => ({ mode: 'words', duration: 60 }),
  },
  {
    id: 'l2-clean', level: 2, wpm: 25, acc: 96,
    ar: 'تقليل الأخطاء', en: 'Fewer mistakes',
    dAr: 'نصوص من الحياة اليومية بدقة 96%.', dEn: 'Daily-life texts at 96% accuracy.',
    build: () => ({ mode: 'sentences', duration: 0, pool: { cats: ['daily', 'science'], diffs: [1, 2] } }),
  },
  // ───────── Level 3 – Advanced ─────────
  {
    id: 'l3-long', level: 3, wpm: 40, acc: 94,
    ar: 'النصوص الطويلة', en: 'Long texts',
    dAr: 'نصوص طويلة تختبر التركيز والثبات.', dEn: 'Long texts that test focus and stamina.',
    build: () => ({ mode: 'paragraphs', duration: 0, pool: { cats: ['ar-long', 'en-long'], diffs: [3] } }),
  },
  {
    id: 'l3-blind', level: 3, wpm: 35, acc: 93,
    ar: 'الكتابة دون النظر', en: 'Blind typing',
    dAr: 'لوحة المفاتيح مخفية: اعتمد على ذاكرة أصابعك.', dEn: 'Keyboard hidden: rely on finger memory.',
    build: () => ({ mode: 'paragraphs', duration: 0, blind: true, pool: { cats: ['ar-medium', 'en-medium', 'science'], diffs: [2, 3] } }),
  },
  {
    id: 'l3-timed2', level: 3, wpm: 45, acc: 94,
    ar: 'اختبار دقيقتين', en: '2-minute test',
    dAr: 'اختبار محدد بدقيقتين على جمل متنوعة.', dEn: 'A timed 2-minute test on mixed sentences.',
    build: () => ({ mode: 'sentences', duration: 120 }),
  },
  {
    id: 'l3-timed5', level: 3, wpm: 40, acc: 94,
    ar: 'ماراثون 5 دقائق', en: '5-minute endurance',
    dAr: 'اختبار تحمل لخمس دقائق متواصلة.', dEn: 'A five-minute endurance run.',
    build: () => ({ mode: 'paragraphs', duration: 300 }),
  },
  // ───────── Level 4 – Professional ─────────
  {
    id: 'l4-tech', level: 4, wpm: 50, acc: 95,
    ar: 'نصوص تقنية معقدة', en: 'Complex technical texts',
    dAr: 'مصطلحات الشبكات والأمن والحوسبة.', dEn: 'Networking, security and computing terms.',
    build: () => ({ mode: 'paragraphs', duration: 0, pool: { cats: ['technical', 'telecom', 'cyber'], diffs: [3, 4] } }),
  },
  {
    id: 'l4-code', level: 4, wpm: 40, acc: 95,
    ar: 'نصوص برمجية', en: 'Code snippets',
    dAr: 'أقواس ورموز وأسطر برمجية حقيقية.', dEn: 'Real code with brackets, symbols and operators.',
    build: () => ({ mode: 'paragraphs', duration: 0, pool: { cats: ['programming'], diffs: [3, 4] } }),
  },
  {
    id: 'l4-symbols', level: 4, wpm: 30, acc: 93,
    ar: 'رموز وأرقام', en: 'Symbols & numbers',
    dAr: 'دقيقة كاملة من الرموز والأرقام.', dEn: 'A full minute of symbols and numbers.',
    build: () => ({ mode: 'symbols', duration: 60 }),
  },
  {
    id: 'l4-pro', level: 4, wpm: 60, acc: 96,
    ar: 'اختبار احترافي', en: 'Professional benchmark',
    dAr: 'نصوص رسمية وأدبية متقدمة، 120 ثانية.', dEn: 'Advanced formal and literary text, 120 seconds.',
    build: () => ({ mode: 'paragraphs', duration: 120, pool: { cats: ['advanced'], diffs: [4] } }),
  },
]

export function lessonConfig(lesson: Lesson, lang: Lang): TestConfig {
  return {
    ...lesson.build(lang),
    lang,
    title: lang === 'ar' ? lesson.ar : lesson.en,
    lessonId: lesson.id,
    source: 'lesson',
    targetWpm: lesson.wpm,
    targetAccuracy: lesson.acc,
  }
}
