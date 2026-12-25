import {
  COMPETITION_QUESTIONS,
  STATIONS,
  type CompetitionQuestion,
  type StationSlide,
} from "./lesson-data";
import { LESSON_IMAGES } from "./lesson-images";
import type { AppSettings } from "./settings";

/**
 * دمج تعديلات المعلم (customSlides) فوق محتوى الدرس الأصلي،
 * بحيث يظهر الدرس كاملاً حسب ما يعدّله المعلم من لوحة التحكم.
 */
export function mergeSlides(
  settings?:
    | { customSlides?: Record<string, unknown> | undefined }
    | null
): StationSlide[] {
  const custom = settings?.customSlides;
  if (!custom || typeof custom !== "object") return STATIONS;
  return STATIONS.map((s) => {
    const override = custom[s.key];
    return override && typeof override === "object"
      ? ({ ...s, ...(override as object) } as StationSlide)
      : s;
  });
}

/** الصور الفعلية: صور الدرس الأصلية + أي صورة استبدلها المعلم بالرفع */
export function getEffectiveImages(
  settings?:
    | { customImages?: Record<string, string> | undefined }
    | null
): Record<string, string> {
  return { ...LESSON_IMAGES, ...(settings?.customImages ?? {}) };
}

/** أسئلة المسابقة الفعلية: مخصصة إن وجدت وإلا أسئلة الدرس الأصلية */
export function mergeCompetitionQuestions(
  settings?:
    | { customCompetitionQuestions?: unknown[] | null | undefined }
    | null
): CompetitionQuestion[] {
  const custom = settings?.customCompetitionQuestions;
  if (Array.isArray(custom) && custom.length > 0) {
    const valid = custom.filter(
      (q): q is CompetitionQuestion =>
        Boolean(q) &&
        typeof q === "object" &&
        typeof (q as CompetitionQuestion).prompt === "string" &&
        Array.isArray((q as CompetitionQuestion).options) &&
        typeof (q as CompetitionQuestion).answer === "number"
    );
    if (valid.length > 0) return valid;
  }
  return COMPETITION_QUESTIONS;
}
