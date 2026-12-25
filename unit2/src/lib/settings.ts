import {
  DEFAULT_CLASSROOMS,
  DEFAULT_SCHOOL_NAME,
  GRADE_TITLE,
  HERO_TITLE_BADGE,
  LESSON_SHORT_TITLE,
  LESSON_TITLE,
  PAGES_RANGE,
  STATIONS,
  SUBJECT_TITLE,
  UNIT_LABEL,
} from "./lesson-data";

export interface AppSettings {
  schoolName: string;
  teacherName: string;
  /** هوية الدرس القابلة للتخصيص من لوحة المعلم */
  lessonTitle: string;
  lessonShortTitle: string;
  subjectTitle: string;
  gradeTitle: string;
  unitLabel: string;
  pagesRange: string;
  heroTitleBadge: string;
  classrooms: string[];
  enabledSlideKeys: string[];
  /** تعديلات المعلم على محتوى الشرائح (تُدمج فوق محتوى الدرس الأصلي) */
  customSlides: Record<string, unknown>;
  /** صور مخصصة مرفوعة من المعلم لكل مشهد (Data URI) */
  customImages: Record<string, string>;
  /** أسئلة مسابقة مخصصة (null = أسئلة الدرس الأصلية) */
  customCompetitionQuestions: unknown[] | null;
  sound: {
    effects: boolean;
    tts: boolean;
    volume: number;
    rate: number;
  };
  competition: {
    seconds: number;
  };
}

export const DEFAULT_SETTINGS: AppSettings = {
  schoolName: DEFAULT_SCHOOL_NAME,
  teacherName: "معلم الدراسات الاجتماعية",
  lessonTitle: LESSON_TITLE,
  lessonShortTitle: LESSON_SHORT_TITLE,
  subjectTitle: SUBJECT_TITLE,
  gradeTitle: GRADE_TITLE,
  unitLabel: UNIT_LABEL,
  pagesRange: PAGES_RANGE,
  heroTitleBadge: HERO_TITLE_BADGE,
  classrooms: DEFAULT_CLASSROOMS,
  enabledSlideKeys: STATIONS.map((s) => s.key),
  customSlides: {},
  customImages: {},
  customCompetitionQuestions: null,
  sound: {
    effects: true,
    tts: true,
    volume: 0.8,
    rate: 0.92,
  },
  competition: {
    seconds: 20,
  },
};

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function textOf(v: unknown, fallback: string, max = 100): string {
  return typeof v === "string" && v.trim().length > 0
    ? v.trim().slice(0, max)
    : fallback;
}

export function normalizeSettings(raw: unknown): AppSettings {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const soundObj =
    obj.sound && typeof obj.sound === "object"
      ? (obj.sound as Record<string, unknown>)
      : {};
  const compObj =
    obj.competition && typeof obj.competition === "object"
      ? (obj.competition as Record<string, unknown>)
      : {};

  const validKeys = new Set(STATIONS.map((s) => s.key));
  const rawSlideKeys = Array.isArray(obj.enabledSlideKeys)
    ? obj.enabledSlideKeys.filter(
        (k): k is string => typeof k === "string" && validKeys.has(k)
      )
    : [];

  const orderedSlideKeys = STATIONS.map((s) => s.key).filter((k) =>
    rawSlideKeys.includes(k)
  );

  // تعديلات محتوى الشرائح
  const rawCustomSlides =
    obj.customSlides && typeof obj.customSlides === "object"
      ? (obj.customSlides as Record<string, unknown>)
      : {};
  const customSlides: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(rawCustomSlides)) {
    if (validKeys.has(k) && v && typeof v === "object") {
      customSlides[k] = v;
    }
  }

  // الصور المخصصة
  const rawCustomImages =
    obj.customImages && typeof obj.customImages === "object"
      ? (obj.customImages as Record<string, unknown>)
      : {};
  const customImages: Record<string, string> = {};
  for (const [k, v] of Object.entries(rawCustomImages)) {
    if (typeof v === "string" && v.startsWith("data:image")) {
      customImages[k] = v;
    }
  }

  // أسئلة المسابقة المخصصة
  const customCompetitionQuestions = Array.isArray(obj.customCompetitionQuestions)
    ? (obj.customCompetitionQuestions.filter(
        (q) =>
          q &&
          typeof q === "object" &&
          typeof (q as { prompt?: unknown }).prompt === "string" &&
          Array.isArray((q as { options?: unknown }).options)
      ) as unknown[])
    : null;

  return {
    schoolName: textOf(obj.schoolName, DEFAULT_SETTINGS.schoolName),
    teacherName: textOf(obj.teacherName, DEFAULT_SETTINGS.teacherName),
    lessonTitle: textOf(obj.lessonTitle, DEFAULT_SETTINGS.lessonTitle, 120),
    lessonShortTitle: textOf(
      obj.lessonShortTitle,
      DEFAULT_SETTINGS.lessonShortTitle,
      80
    ),
    subjectTitle: textOf(obj.subjectTitle, DEFAULT_SETTINGS.subjectTitle, 80),
    gradeTitle: textOf(obj.gradeTitle, DEFAULT_SETTINGS.gradeTitle, 50),
    unitLabel: textOf(obj.unitLabel, DEFAULT_SETTINGS.unitLabel, 40),
    pagesRange: textOf(obj.pagesRange, DEFAULT_SETTINGS.pagesRange, 20),
    heroTitleBadge: textOf(
      obj.heroTitleBadge,
      DEFAULT_SETTINGS.heroTitleBadge,
      90
    ),
    classrooms:
      Array.isArray(obj.classrooms) && obj.classrooms.length > 0
        ? obj.classrooms.filter((c): c is string => typeof c === "string")
        : DEFAULT_CLASSROOMS,
    enabledSlideKeys:
      orderedSlideKeys.length > 0
        ? orderedSlideKeys
        : DEFAULT_SETTINGS.enabledSlideKeys,
    customSlides,
    customImages,
    customCompetitionQuestions:
      customCompetitionQuestions && customCompetitionQuestions.length > 0
        ? customCompetitionQuestions
        : null,
    sound: {
      effects:
        typeof soundObj.effects === "boolean"
          ? soundObj.effects
          : DEFAULT_SETTINGS.sound.effects,
      tts:
        typeof soundObj.tts === "boolean"
          ? soundObj.tts
          : DEFAULT_SETTINGS.sound.tts,
      volume:
        typeof soundObj.volume === "number" && Number.isFinite(soundObj.volume)
          ? clamp(soundObj.volume, 0, 1)
          : DEFAULT_SETTINGS.sound.volume,
      rate:
        typeof soundObj.rate === "number" && Number.isFinite(soundObj.rate)
          ? clamp(soundObj.rate, 0.6, 1.3)
          : DEFAULT_SETTINGS.sound.rate,
    },
    competition: {
      seconds:
        typeof compObj.seconds === "number" && Number.isFinite(compObj.seconds)
          ? clamp(Math.round(compObj.seconds), 10, 90)
          : DEFAULT_SETTINGS.competition.seconds,
    },
  };
}
