"use client";

import {
  calcStars,
  formatDateGregorianAr,
  formatDateHijriAr,
  formatDurationAr,
  getGradeLabel,
  GRADE_TITLE,
  UNIT_LABEL,
  LESSON_TITLE,
  STATIONS,
  SUBJECT_TITLE,
} from "@/lib/lesson-data";
import type { AppSettings } from "@/lib/settings";
import { mergeSlides } from "@/lib/effective-lesson";
import { teacherFetch, UnauthorizedError } from "@/lib/teacher-token";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

interface BulkReportStudent {
  student: { id: number; name: string; classroom: string };
  attemptsCount: number;
  attempt: {
    id: number;
    score: number;
    maxScore: number;
    percent: number;
    durationSec: number;
    completedAt: string | null;
  } | null;
  results: Array<{
    stationIndex: number;
    stationKey: string;
    stationTitle: string;
    icon: string;
    points: number;
    maxPoints: number;
    tries: number;
    correct: boolean;
  }>;
}

interface BulkReportsData {
  classroom: string;
  generatedAt: string;
  settings: AppSettings;
  summary: {
    totalStudents: number;
    completedStudents: number;
    avgPercent: number;
    stationAnalytics: Array<{
      index: number;
      key: string;
      page: string;
      icon: string;
      title: string;
      completedCount: number;
      avgPercent: number;
    }>;
  };
  reports: BulkReportStudent[];
}

function BulkReportsInner() {
  const searchParams = useSearchParams();
  const classroomFilter = searchParams.get("classroom") ?? "";

  const [state, setState] = useState<"loading" | "ready" | "unauth" | "error">(
    "loading"
  );
  const [data, setData] = useState<BulkReportsData | null>(null);

  useEffect(() => {
    setState("loading");
    teacherFetch(
      `/api/teacher/reports?classroom=${encodeURIComponent(classroomFilter)}`
    )
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.data) {
          setData(d.data);
          setState("ready");
        } else {
          setState("error");
        }
      })
      .catch((err) => {
        if (err instanceof UnauthorizedError) setState("unauth");
        else setState("error");
      });
  }, [classroomFilter]);

  if (state === "unauth") {
    return (
      <main className="grid min-h-screen place-items-center px-4">
        <section className="card max-w-md p-8 text-center space-y-4">
          <div className="text-5xl">🔒</div>
          <h1 className="text-2xl font-black text-mosque-deep">
            يلزم تسجيل دخول المعلم
          </h1>
          <Link href="/teacher" className="btn-primary">
            👨‍🏫 الذهاب إلى لوحة المعلم
          </Link>
        </section>
      </main>
    );
  }

  if (state === "loading" || !data) {
    return (
      <main className="grid min-h-screen place-items-center px-4">
        <div className="card flex items-center gap-4 px-8 py-6">
          <span className="animate-float text-4xl">🕌</span>
          <p className="text-lg font-black text-mosque-deep">
            {state === "error"
              ? "تعذر جلب التقارير، حاول تحديث الصفحة"
              : "جارٍ تجهيز التقارير الجماعية..."}
          </p>
        </div>
      </main>
    );
  }

  const { summary, settings } = data;
  const stations = mergeSlides(settings);
  const generatedDate = new Date(data.generatedAt);

  return (
    <div className="min-h-screen py-6">
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 9mm; }
          .bulk-report-page { break-after: page; page-break-after: always; }
          .bulk-report-page:last-child { break-after: auto; page-break-after: auto; }
        }
      `}</style>

      {/* شريط الأدوات (لا يُطبع) */}
      <div className="no-print mx-auto mb-6 flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4">
        <Link
          href={`/teacher${classroomFilter ? `?classroom=${encodeURIComponent(classroomFilter)}` : ""}`}
          className="btn-ghost text-sm"
        >
          ↩ العودة إلى لوحة المعلم
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/teacher/reports"
            className={`rounded-full px-4 py-1.5 text-sm font-black ${
              !classroomFilter
                ? "bg-mosque-teal text-white"
                : "bg-white text-slate-700 border border-emerald-200"
            }`}
          >
            الكل
          </Link>
          {settings.classrooms.map((cls) => (
            <Link
              key={cls}
              href={`/teacher/reports?classroom=${encodeURIComponent(cls)}`}
              className={`rounded-full px-4 py-1.5 text-sm font-black ${
                classroomFilter === cls
                  ? "bg-mosque-teal text-white"
                  : "bg-white text-slate-700 border border-emerald-200"
              }`}
            >
              {cls}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-primary px-6 py-2.5"
          >
            🖨️ طباعة التقارير الجماعية (PDF)
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-5xl space-y-8 px-4">
        {/* ═══════ صفحة الملخص الشامل للشعبة ═══════ */}
        <section className="bulk-report-page card p-6 sm:p-8">
          <header className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-mosque-teal pb-4">
            <div>
              <p className="text-sm font-black text-mosque-teal">
                🕌 {settings.schoolName}
              </p>
              <h1 className="mt-1 font-amiri text-3xl font-bold text-mosque-deep">
                التقرير الجماعي — {LESSON_TITLE}
              </h1>
              <p className="mt-1 text-xs font-bold text-slate-500">
                {SUBJECT_TITLE} • {GRADE_TITLE} • {UNIT_LABEL} •{" "}
                {classroomFilter || "جميع الشعب"}
              </p>
            </div>
            <div className="rounded-2xl bg-mosque-mint px-4 py-3 text-center text-xs font-black text-mosque-deep">
              <p>📅 {formatDateHijriAr(generatedDate)}</p>
              <p>🗓️ {formatDateGregorianAr(generatedDate)}</p>
            </div>
          </header>

          {/* مؤشرات الشعبة */}
          <div className="mt-5 grid grid-cols-3 gap-3 text-center">
            {[
              { icon: "👥", label: "عدد الطلاب", value: summary.totalStudents },
              {
                icon: "✅",
                label: "أكملوا الدرس",
                value: summary.completedStudents,
              },
              {
                icon: "📊",
                label: "متوسط الإتقان",
                value: `${summary.avgPercent}%`,
              },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl bg-mosque-mint p-4">
                <div className="text-2xl">{kpi.icon}</div>
                <p className="mt-1 text-2xl font-black text-mosque-deep">
                  {kpi.value}
                </p>
                <p className="text-xs font-bold text-slate-500">{kpi.label}</p>
              </div>
            ))}
          </div>

          {/* تحليل الشرائح */}
          <h2 className="mt-6 text-lg font-black text-mosque-deep">
            📈 تحليل أداء الشعبة في الشرائح العشر:
          </h2>
          <table className="mt-3 w-full text-right text-sm border border-emerald-200">
            <thead className="bg-mosque-mint text-xs font-black text-mosque-deep">
              <tr>
                <th className="p-2.5 border-b border-emerald-200">الشريحة</th>
                <th className="p-2.5 border-b border-emerald-200">الصفحة</th>
                <th className="p-2.5 border-b border-emerald-200">العنوان</th>
                <th className="p-2.5 border-b border-emerald-200">أنجزها</th>
                <th className="p-2.5 border-b border-emerald-200">
                  متوسط الإتقان
                </th>
              </tr>
            </thead>
            <tbody>
              {summary.stationAnalytics.map((st) => (
                <tr
                  key={st.key}
                  className="border-b border-emerald-100 odd:bg-white even:bg-emerald-50/30"
                >
                  <td className="p-2 font-black">
                    {st.index}. {st.icon}
                  </td>
                  <td className="p-2 font-bold text-amber-800">{st.page}</td>
                  <td className="p-2 font-bold text-slate-700">{st.title}</td>
                  <td className="p-2 font-black text-slate-700">
                    {st.completedCount} / {summary.totalStudents}
                  </td>
                  <td className="p-2">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-mosque-teal"
                          style={{ width: `${st.avgPercent}%` }}
                        />
                      </div>
                      <span className="text-xs font-black text-mosque-deep">
                        {st.avgPercent}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="mt-4 text-center text-xs font-bold text-slate-400">
            يلي هذا الملخص صفحة مستقلة لكل طالب ({summary.totalStudents} صفحة)
          </p>
        </section>

        {/* ═══════ صفحة A4 مستقلة لكل طالب ═══════ */}
        {data.reports.map((rep) => {
          const byKey = new Map(rep.results.map((r) => [r.stationKey, r]));
          const att = rep.attempt;
          const stars = att ? calcStars(att.score, att.maxScore) : 0;

          return (
            <section
              key={rep.student.id}
              className="bulk-report-page card p-6 sm:p-8"
            >
              <header className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-mosque-teal pb-4">
                <div>
                  <p className="text-sm font-black text-mosque-teal">
                    🕌 {settings.schoolName}
                  </p>
                  <h2 className="mt-1 font-amiri text-2xl font-bold text-mosque-deep">
                    تقرير أداء الطالب — {LESSON_TITLE}
                  </h2>
                  <p className="mt-1 text-xs font-bold text-slate-500">
                    {SUBJECT_TITLE} • {GRADE_TITLE} • {UNIT_LABEL}
                  </p>
                </div>
                <div className="rounded-2xl bg-mosque-mint px-4 py-3 text-center text-xs font-black text-mosque-deep">
                  <p>📅 {formatDateHijriAr(generatedDate)}</p>
                  <p>🗓️ {formatDateGregorianAr(generatedDate)}</p>
                </div>
              </header>

              {/* بيانات الطالب والنتيجة */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4">
                <div>
                  <p className="text-xl font-black text-mosque-deep">
                    🧑 {rep.student.name}
                  </p>
                  <p className="text-sm font-bold text-slate-500">
                    {rep.student.classroom} • عدد المحاولات:{" "}
                    {rep.attemptsCount}
                  </p>
                </div>
                {att ? (
                  <div className="text-left">
                    <p className="text-2xl font-black text-mosque-deep">
                      {att.score} / {att.maxScore}{" "}
                      <span className="text-sm text-slate-500">
                        ({att.percent}%)
                      </span>
                    </p>
                    <p className="text-sm font-black text-amber-600">
                      {getGradeLabel(att.percent)} {"⭐".repeat(stars)}
                    </p>
                    <p className="text-xs font-bold text-slate-500">
                      ⏱️ {formatDurationAr(att.durationSec)}
                    </p>
                  </div>
                ) : (
                  <span className="rounded-full bg-slate-100 px-4 py-1.5 text-sm font-black text-slate-500">
                    لم يبدأ الدرس بعد
                  </span>
                )}
              </div>

              {/* جدول الشرائح */}
              <table className="mt-4 w-full text-right text-sm border border-emerald-200">
                <thead className="bg-mosque-mint text-xs font-black text-mosque-deep">
                  <tr>
                    <th className="p-2 border-b border-emerald-200">
                      الشريحة
                    </th>
                    <th className="p-2 border-b border-emerald-200">الصفحة</th>
                    <th className="p-2 border-b border-emerald-200">النقاط</th>
                    <th className="p-2 border-b border-emerald-200">
                      المحاولات
                    </th>
                    <th className="p-2 border-b border-emerald-200">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {stations.map((s, idx) => {
                    const r = byKey.get(s.key);
                    return (
                      <tr
                        key={s.key}
                        className="border-b border-emerald-100 odd:bg-white even:bg-emerald-50/30"
                      >
                        <td className="p-2 font-bold text-slate-800">
                          {idx + 1}. {s.icon} {s.title}
                        </td>
                        <td className="p-2 font-bold text-amber-800">
                          {s.page}
                        </td>
                        <td className="p-2 font-black text-mosque-deep">
                          {r ? `${r.points}/${r.maxPoints}` : "—"}
                        </td>
                        <td className="p-2 font-bold text-slate-600">
                          {r
                            ? r.tries === 1
                              ? "من أول مرة 🌟"
                              : `${r.tries} محاولات`
                            : "—"}
                        </td>
                        <td className="p-2">
                          {r ? (
                            <span
                              className={`rounded-full px-2 py-0.5 text-xs font-black ${
                                r.correct
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {r.correct ? "متقن ✅" : "يحتاج مراجعة"}
                            </span>
                          ) : (
                            <span className="text-xs font-bold text-slate-400">
                              لم تُنجز
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* التواقيع */}
              <div className="mt-8 flex items-end justify-between text-xs font-black text-slate-600">
                <div className="text-center">
                  <p>معلم المادة</p>
                  <p className="mt-1 text-mosque-teal">{settings.teacherName}</p>
                  <p className="mt-6 border-t border-slate-300 pt-1 px-8">
                    التوقيع
                  </p>
                </div>
                <div className="text-center">
                  <p>ولي الأمر</p>
                  <p className="mt-7 border-t border-slate-300 pt-1 px-8">
                    التوقيع
                  </p>
                </div>
              </div>
            </section>
          );
        })}

        {data.reports.length === 0 && (
          <section className="card p-10 text-center">
            <div className="text-5xl">🕌</div>
            <p className="mt-3 text-lg font-black text-slate-600">
              لا يوجد طلاب مسجلون{classroomFilter ? ` في ${classroomFilter}` : ""}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

export default function TeacherBulkReportsPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center px-4">
          <div className="card flex items-center gap-4 px-8 py-6">
            <span className="animate-float text-4xl">🕌</span>
            <p className="text-lg font-black text-mosque-deep">
              جارٍ التحميل...
            </p>
          </div>
        </main>
      }
    >
      <BulkReportsInner />
    </Suspense>
  );
}
