"use client";

import {
  DEFAULT_SCHOOL_NAME,
  GRADE_TITLE,
  LESSON_TITLE,
  PAGES_RANGE,
  STATIONS,
  SUBJECT_TITLE,
  TEACHING_STRATEGIES,
  UNIT_LABEL,
} from "@/lib/lesson-data";
import { mergeSlides } from "@/lib/effective-lesson";
import { DEFAULT_SETTINGS, normalizeSettings } from "@/lib/settings";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function TeacherLessonPlanPage() {
  const [schoolName, setSchoolName] = useState(DEFAULT_SCHOOL_NAME);
  const [teacherName, setTeacherName] = useState(DEFAULT_SETTINGS.teacherName);
  const [stations, setStations] = useState(STATIONS);

  useEffect(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.settings) {
          const norm = normalizeSettings(d.settings);
          setSchoolName(norm.schoolName);
          setTeacherName(norm.teacherName);
          setStations(mergeSlides(norm));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen py-6 px-4">
      <div className="no-print mx-auto mb-6 flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <Link href="/teacher" className="btn-ghost text-sm">
          ↩ العودة إلى لوحة المعلم
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-primary px-6 py-2.5"
        >
          🖨️ طباعة خطة الوحدة / حفظ PDF
        </button>
      </div>

      <article className="card mx-auto max-w-5xl space-y-6 p-6 sm:p-10">
        <header className="border-b-2 border-mosque-teal pb-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-black text-mosque-teal">
                🏛️ المملكة العربية السعودية • وزارة التعليم • {schoolName}
              </p>
              <h1 className="mt-1 font-amiri text-3xl font-bold text-mosque-deep sm:text-4xl">
                خطة مراجعة تفاعلية: {UNIT_LABEL} — {LESSON_TITLE}
              </h1>
            </div>
            <div className="rounded-2xl bg-mosque-mint px-4 py-3 text-xs font-black text-mosque-deep">
              <p>المادة: {SUBJECT_TITLE}</p>
              <p>الصف: {GRADE_TITLE}</p>
              <p>
                {UNIT_LABEL} • الصفحات: ص {PAGES_RANGE}
              </p>
              <p>إعداد: {teacherName}</p>
            </div>
          </div>
        </header>

        {/* Behavioral Objectives */}
        <section className="print-break-inside-avoid space-y-2">
          <h2 className="text-xl font-black text-mosque-deep">
            🎯 أولاً: الأهداف السلوكية المتوقعة (أن يكون الطالب قادراً على أن):
          </h2>
          <ul className="grid gap-2 sm:grid-cols-2 text-sm font-bold text-slate-700">
            <li className="rounded-xl bg-emerald-50/70 p-3">
              ١. يصف أحوال شبه الجزيرة العربية (السياسية والاقتصادية والدينية)
              قبل قيام الدولة السعودية الأولى.
            </li>
            <li className="rounded-xl bg-emerald-50/70 p-3">
              ٢. يرتب الخط الزمني للدول السعودية من تأسيس الدرعية 850هـ حتى
              توحيد المملكة 1351هـ.
            </li>
            <li className="rounded-xl bg-emerald-50/70 p-3">
              ٣. يحدد مرحلة ما قبل التأسيس ودور مانع المريدي في تأسيس بلدة
              الدرعية وأبرز أمرائها.
            </li>
            <li className="rounded-xl bg-emerald-50/70 p-3">
              ٤. يستنتج جهود الإمام محمد بن سعود في تأسيس الدولة السعودية
              الأولى عام 1139هـ (سياسية واقتصادية واجتماعية).
            </li>
            <li className="rounded-xl bg-emerald-50/70 p-3">
              ٥. يقارن بين أدوار أئمة الدولة الأربعة وإنجازاتهم من المؤسس إلى
              الإمام عبدالله بن سعود.
            </li>
            <li className="rounded-xl bg-emerald-50/70 p-3">
              ٦. يعدد أبرز معارك الدفاع عن الدولة السعودية الأولى وأسباب
              انتهائها، ويقدّر أهمية يوم التأسيس والوحدة الوطنية.
            </li>
          </ul>
        </section>

        {/* Warm-up */}
        <section className="print-break-inside-avoid space-y-2">
          <h2 className="text-xl font-black text-mosque-deep">
            🌅 ثانياً: التمهيد والتهيئة الحافزة (٥ دقائق):
          </h2>
          <p className="rounded-2xl border border-emerald-100 bg-white p-4 text-sm font-bold leading-relaxed text-slate-700">
            يعرض المعلم صورة الدرعية (الطريف) في الشريحة الأولى، ويسأل الطلبة:
            ما أقدم بلدة تعرفونها في وطننا؟ وما قصة العلم الذي يرفرف فوقها؟ ثم
            يستنتج معهم عنوان الوحدة الثانية: «الدولة السعودية الأولى» ويستعرض
            أهدافها الأربعة من الكتاب.
          </p>
        </section>

        {/* Slides Breakdown */}
        <section className="space-y-3">
          <h2 className="text-xl font-black text-mosque-deep">
            🗺️ ثالثاً: سير المراجعة وتوزيع الشرائح الاثنتي عشرة (٣٥ دقيقة):
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm border border-emerald-200">
              <thead className="bg-mosque-mint text-xs font-black text-mosque-deep">
                <tr>
                  <th className="p-3 border-b border-emerald-200">الشريحة</th>
                  <th className="p-3 border-b border-emerald-200">الصفحة</th>
                  <th className="p-3 border-b border-emerald-200">العنوان</th>
                  <th className="p-3 border-b border-emerald-200">
                    النشاط التفاعلي والاستراتيجية
                  </th>
                  <th className="p-3 border-b border-emerald-200">الدرجة</th>
                </tr>
              </thead>
              <tbody>
                {stations.map((s, idx) => (
                  <tr
                    key={s.key}
                    className="border-b border-emerald-100 odd:bg-white even:bg-emerald-50/30"
                  >
                    <td className="p-2.5 font-black">
                      {idx + 1} {s.icon}
                    </td>
                    <td className="p-2.5 font-bold text-amber-800">{s.page}</td>
                    <td className="p-2.5 font-black text-mosque-deep">
                      {s.title}
                    </td>
                    <td className="p-2.5 font-bold text-slate-600">
                      {s.subtitle}
                    </td>
                    <td className="p-2.5 font-black text-emerald-700">
                      {s.maxPoints}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Strategies */}
        <section className="print-break-inside-avoid space-y-2">
          <h2 className="text-xl font-black text-mosque-deep">
            🛠️ رابعاً: استراتيجيات التدريس المستخدمة:
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {TEACHING_STRATEGIES.map((st) => (
              <div
                key={st.name}
                className="rounded-xl border border-emerald-100 p-3 text-xs font-bold"
              >
                <p className="text-sm font-black text-mosque-deep">
                  {st.icon} {st.name} ({st.stations})
                </p>
                <p className="mt-1 text-slate-600">{st.how}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Closure & Homework */}
        <section className="print-break-inside-avoid rounded-2xl bg-mosque-sand/60 p-4 text-sm font-bold text-mosque-deep space-y-1">
          <p className="font-black">🏁 خامساً: الغلق الختامي والواجب المنزلي (١٠ دقائق):</p>
          <p>
            • تنفيذ «مسابقة المجموعتين» أو «مسابقة الأجهزة» من لوحة المعلم لمراجعة
            أحداث الوحدة، وتكريم الطلبة المجتازين بشهادة «بطل تاريخ الدولة
            السعودية الأولى».
          </p>
          <p>
            • التطبيق العملي (نشاط ص ٥٠): يرجع الطلبة إلى موقع هيئة تطوير بوابة
            الدرعية (www.dgda.gov.sa) لتوضيح أهمية موقع الدرعية، وجمع صور تبين
            إرثها العريق وإعداد عرض تقديمي وإطلاع الطلبة عليه.
          </p>
        </section>
      </article>
    </div>
  );
}
