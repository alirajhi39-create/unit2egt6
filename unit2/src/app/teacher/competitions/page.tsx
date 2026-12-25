"use client";

import {
  formatDateGregorianAr,
  formatDateHijriAr,
  formatDateTimeAr,
  GRADE_TITLE,
  LESSON_SHORT_TITLE,
  SUBJECT_TITLE,
  UNIT_LABEL,
} from "@/lib/lesson-data";
import type { AppSettings } from "@/lib/settings";
import { teacherFetch, UnauthorizedError } from "@/lib/teacher-token";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";

interface CompetitionListItem {
  id: number;
  code: string;
  classroom: string;
  status: string;
  questionIndex: number;
  createdAt: string;
  playersCount: number;
  winner: { name: string; score: number } | null;
}

interface CompetitionReport {
  competition: {
    id: number;
    code: string;
    classroom: string;
    status: string;
    createdAt: string;
    totalQuestions: number;
  };
  settings: AppSettings;
  players: Array<{
    id: number;
    name: string;
    score: number;
    answeredCount: number;
    correctCount: number;
    perQuestion: Array<{ index: number; correct: boolean | null; points: number | null }>;
  }>;
  questionsAnalysis: Array<{
    index: number;
    prompt: string;
    correctAnswer: string;
    page: string;
    answeredCount: number;
    correctCount: number;
    totalPlayers: number;
  }>;
}

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  finished: { label: "منتهية ✅", cls: "bg-emerald-100 text-emerald-800" },
  lobby: { label: "بانتظار البدء ⏳", cls: "bg-amber-100 text-amber-800" },
  question: { label: "جارية ▶️", cls: "bg-sky-100 text-sky-800" },
  reveal: { label: "جارية ▶️", cls: "bg-sky-100 text-sky-800" },
};

function CompetitionsArchiveInner() {
  const searchParams = useSearchParams();
  const selectedId = Number(searchParams.get("id") ?? "0");

  const [state, setState] = useState<"loading" | "ready" | "unauth" | "error">(
    "loading"
  );
  const [list, setList] = useState<CompetitionListItem[]>([]);
  const [report, setReport] = useState<CompetitionReport | null>(null);
  const [editingPlayer, setEditingPlayer] = useState<{
    id: number;
    name: string;
    score: number;
  } | null>(null);

  const loadList = useCallback(async () => {
    setState("loading");
    try {
      const res = await teacherFetch("/api/teacher/competitions");
      const json = await res.json().catch(() => ({}));
      if (res.ok && json?.ok) {
        setList(json.competitions);
        setState("ready");
      } else {
        setState("error");
      }
    } catch (err) {
      if (err instanceof UnauthorizedError) setState("unauth");
      else setState("error");
    }
  }, []);

  const loadReport = useCallback(async (id: number) => {
    setState("loading");
    try {
      const res = await teacherFetch(`/api/teacher/competitions/${id}`);
      const json = await res.json().catch(() => ({}));
      if (res.ok && json?.ok) {
        setReport(json.report);
        setState("ready");
      } else {
        setState("error");
      }
    } catch (err) {
      if (err instanceof UnauthorizedError) setState("unauth");
      else setState("error");
    }
  }, []);

  useEffect(() => {
    if (selectedId > 0) {
      void loadReport(selectedId);
    } else {
      void loadList();
    }
  }, [selectedId, loadList, loadReport]);

  async function handleDelete(id: number, code: string) {
    if (!window.confirm(`حذف المسابقة رقم ${code} من الأرشيف نهائياً؟`)) return;
    try {
      const res = await teacherFetch(`/api/teacher/competitions?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) void loadList();
    } catch {}
  }

  // تعديل اسم/نقاط متسابق داخل تقرير المسابقة المحفوظة
  async function handleSavePlayerEdit() {
    if (!editingPlayer || !report) return;
    const cleaned = editingPlayer.name.trim().replace(/\s+/g, " ");
    if (cleaned.length < 2) {
      window.alert("اكتب اسماً صحيحاً (حرفان على الأقل)");
      return;
    }
    try {
      const res = await teacherFetch(
        `/api/competitions/${report.competition.code}/players/${editingPlayer.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: cleaned,
            score: editingPlayer.score,
          }),
        }
      );
      if (res.ok) {
        setEditingPlayer(null);
        await loadReport(report.competition.id);
      } else {
        window.alert("تعذر حفظ التعديل");
      }
    } catch {
      window.alert("تأكد من تسجيل الدخول كمعلم");
    }
  }

  // حذف متسابق من التقرير (مثلاً دخل الغرفة مرتين بنفس الاسم)
  async function handleDeletePlayer(playerId: number, playerName: string) {
    if (!report) return;
    if (
      !window.confirm(
        `حذف المتسابق «${playerName}» من نتائج هذه المسابقة؟ (مناسب لحذف الدخول المكرر بنفس الاسم)`
      )
    ) {
      return;
    }
    try {
      const res = await teacherFetch(
        `/api/competitions/${report.competition.code}/players/${playerId}`,
        { method: "DELETE" }
      );
      if (res.ok) await loadReport(report.competition.id);
      else window.alert("تعذر الحذف");
    } catch {
      window.alert("تأكد من تسجيل الدخول كمعلم");
    }
  }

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

  if (state === "loading") {
    return (
      <main className="grid min-h-screen place-items-center px-4">
        <div className="card flex items-center gap-4 px-8 py-6">
          <span className="animate-float text-4xl">🏆</span>
          <p className="text-lg font-black text-mosque-deep">
            جارٍ تحميل أرشيف المسابقات...
          </p>
        </div>
      </main>
    );
  }

  /* ═══════ وضع التقرير القابل للطباعة ═══════ */
  if (selectedId > 0 && report) {
    const { competition, settings, players, questionsAnalysis } = report;
    const genDate = new Date(competition.createdAt);

    return (
      <div className="min-h-screen py-6">
        <style>{`
          @media print {
            @page { size: A4 portrait; margin: 10mm; }
          }
        `}</style>

        <div className="no-print mx-auto mb-6 flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4">
          <Link href="/teacher/competitions" className="btn-ghost text-sm">
            ↩ أرشيف المسابقات
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-primary px-6 py-2.5"
          >
            🖨️ طباعة تقرير المسابقة (PDF)
          </button>
        </div>

        <article className="card mx-auto max-w-5xl space-y-6 p-6 sm:p-10">
          <header className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-mosque-teal pb-4">
            <div>
              <p className="text-sm font-black text-mosque-teal">
                🕌 {settings.schoolName}
              </p>
              <h1 className="mt-1 font-amiri text-3xl font-bold text-mosque-deep">
                تقرير نتائج المسابقة — {LESSON_SHORT_TITLE}
              </h1>
              <p className="mt-1 text-xs font-bold text-slate-500">
                {SUBJECT_TITLE} • {GRADE_TITLE} • {UNIT_LABEL} • كود المسابقة:{" "}
                {competition.code}
                {competition.classroom ? ` • ${competition.classroom}` : ""}
              </p>
            </div>
            <div className="rounded-2xl bg-mosque-mint px-4 py-3 text-center text-xs font-black text-mosque-deep">
              <p>📅 {formatDateHijriAr(genDate)}</p>
              <p>🗓️ {formatDateGregorianAr(genDate)}</p>
              <p>⏰ {formatDateTimeAr(competition.createdAt)}</p>
            </div>
          </header>

          {/* منصة التتويج */}
          <section className="text-center space-y-4">
            <h2 className="text-xl font-black text-mosque-deep">
              🏆 منصة التتويج — الثلاثة الأوائل
            </h2>
            <div className="mx-auto flex max-w-xl items-end justify-center gap-4">
              {players[1] && (
                <div className="flex flex-1 flex-col items-center">
                  <span className="text-3xl">🥈</span>
                  <p className="line-clamp-1 text-sm font-black text-slate-800">
                    {players[1].name}
                  </p>
                  <p className="text-xs font-black text-slate-500">
                    {players[1].score} نقطة
                  </p>
                  <div className="mt-2 flex h-16 w-full items-center justify-center rounded-t-2xl bg-gradient-to-b from-slate-200 to-slate-400 text-2xl font-black text-white">
                    2
                  </div>
                </div>
              )}
              {players[0] && (
                <div className="flex flex-1 flex-col items-center">
                  <span className="text-4xl">🥇</span>
                  <p className="line-clamp-1 text-base font-black text-mosque-deep">
                    {players[0].name}
                  </p>
                  <p className="text-sm font-black text-amber-600">
                    {players[0].score} نقطة
                  </p>
                  <div className="mt-2 flex h-24 w-full items-center justify-center rounded-t-2xl bg-gradient-to-b from-amber-300 to-amber-600 text-3xl font-black text-white">
                    1
                  </div>
                </div>
              )}
              {players[2] && (
                <div className="flex flex-1 flex-col items-center">
                  <span className="text-3xl">🥉</span>
                  <p className="line-clamp-1 text-sm font-black text-slate-800">
                    {players[2].name}
                  </p>
                  <p className="text-xs font-black text-slate-500">
                    {players[2].score} نقطة
                  </p>
                  <div className="mt-2 flex h-12 w-full items-center justify-center rounded-t-2xl bg-gradient-to-b from-amber-700 to-amber-900 text-2xl font-black text-white">
                    3
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* جدول الترتيب الكامل */}
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-black text-mosque-deep">
                📋 الترتيب الكامل للمتسابقين ({players.length})
              </h2>
              <span className="no-print text-xs font-bold text-slate-400">
                يمكنك ✏️ تعديل الاسم/النقاط أو 🗑️ حذف الدخول المكرر قبل الطباعة
              </span>
            </div>
            <table className="mt-3 w-full text-right text-sm border border-emerald-200">
              <thead className="bg-mosque-mint text-xs font-black text-mosque-deep">
                <tr>
                  <th className="p-2.5 border-b border-emerald-200">الترتيب</th>
                  <th className="p-2.5 border-b border-emerald-200">الاسم</th>
                  <th className="p-2.5 border-b border-emerald-200">النقاط</th>
                  <th className="p-2.5 border-b border-emerald-200">
                    إجابات صحيحة
                  </th>
                  <th className="p-2.5 border-b border-emerald-200">
                    أجاب عن
                  </th>
                  <th className="no-print p-2.5 border-b border-emerald-200">
                    إجراءات
                  </th>
                </tr>
              </thead>
              <tbody>
                {players.map((p, idx) => (
                  <tr
                    key={p.id}
                    className="border-b border-emerald-100 odd:bg-white even:bg-emerald-50/30"
                  >
                    <td className="p-2.5 font-black">
                      {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `${idx + 1}.`}
                    </td>
                    <td className="p-2.5 font-black text-slate-800">{p.name}</td>
                    <td className="p-2.5 font-black text-mosque-teal">
                      {p.score}
                    </td>
                    <td className="p-2.5 font-bold text-emerald-700">
                      {p.correctCount}
                    </td>
                    <td className="p-2.5 font-bold text-slate-500">
                      {p.answeredCount} / {competition.totalQuestions}
                    </td>
                    <td className="no-print p-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingPlayer({
                              id: p.id,
                              name: p.name,
                              score: p.score,
                            })
                          }
                          className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-xs font-black text-mosque-deep hover:bg-mosque-mint cursor-pointer"
                          title="تعديل الاسم والنقاط"
                        >
                          ✏️ تعديل
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeletePlayer(p.id, p.name)}
                          className="rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-black text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="حذف من التقرير (مناسب للدخول المكرر)"
                        >
                          🗑️ حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* تحليل الأسئلة */}
          <section>
            <h2 className="text-lg font-black text-mosque-deep">
              📊 تحليل الأسئلة ({questionsAnalysis.length} سؤالاً)
            </h2>
            <table className="mt-3 w-full text-right text-sm border border-emerald-200">
              <thead className="bg-mosque-mint text-xs font-black text-mosque-deep">
                <tr>
                  <th className="p-2.5 border-b border-emerald-200">#</th>
                  <th className="p-2.5 border-b border-emerald-200">السؤال</th>
                  <th className="p-2.5 border-b border-emerald-200">
                    الإجابة الصحيحة
                  </th>
                  <th className="p-2.5 border-b border-emerald-200">
                    أصابوا
                  </th>
                </tr>
              </thead>
              <tbody>
                {questionsAnalysis.map((q) => (
                  <tr
                    key={q.index}
                    className="border-b border-emerald-100 odd:bg-white even:bg-emerald-50/30"
                  >
                    <td className="p-2.5 font-black text-mosque-deep">
                      {q.index}
                    </td>
                    <td className="p-2.5 font-bold text-slate-700">
                      {q.prompt}{" "}
                      <span className="text-xs text-slate-400">({q.page})</span>
                    </td>
                    <td className="p-2.5 font-bold text-emerald-800">
                      {q.correctAnswer}
                    </td>
                    <td className="p-2.5 font-black text-slate-700">
                      {q.correctCount} / {q.totalPlayers}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* التوقيع */}
          <div className="flex items-end justify-between pt-4 text-xs font-black text-slate-600">
            <div className="text-center">
              <p>معلم المادة</p>
              <p className="mt-1 text-mosque-teal">{settings.teacherName}</p>
              <p className="mt-6 border-t border-slate-300 pt-1 px-8">التوقيع</p>
            </div>
            <div className="text-center">
              <p>وكيل الشؤون التعليمية</p>
              <p className="mt-7 border-t border-slate-300 pt-1 px-8">التوقيع</p>
            </div>
          </div>
        </article>

        {/* نافذة تعديل اسم المتسابق ونقاطه في التقرير */}
        {editingPlayer && (
          <div className="no-print fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSavePlayerEdit();
              }}
              className="card w-full max-w-md animate-pop p-6 space-y-4"
            >
              <h3 className="text-xl font-black text-mosque-deep">
                ✏️ تعديل بيانات المتسابق في التقرير
              </h3>
              <div>
                <label className="mb-1 block text-sm font-black text-slate-700">
                  الاسم
                </label>
                <input
                  value={editingPlayer.name}
                  onChange={(e) =>
                    setEditingPlayer({ ...editingPlayer, name: e.target.value })
                  }
                  required
                  autoFocus
                  className="w-full rounded-xl border-2 border-emerald-200 px-3.5 py-2.5 font-bold outline-none focus:border-mosque-teal"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-black text-slate-700">
                  النقاط
                </label>
                <input
                  type="number"
                  min={0}
                  value={editingPlayer.score}
                  onChange={(e) =>
                    setEditingPlayer({
                      ...editingPlayer,
                      score: Math.max(0, Math.round(Number(e.target.value))),
                    })
                  }
                  className="w-full rounded-xl border-2 border-emerald-200 px-3.5 py-2.5 font-bold outline-none focus:border-mosque-teal"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPlayer(null)}
                  className="btn-ghost px-4 py-2 text-sm"
                >
                  إلغاء
                </button>
                <button type="submit" className="btn-primary px-5 py-2 text-sm">
                  حفظ التعديلات
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  /* ═══════ وضع قائمة الأرشيف ═══════ */
  return (
    <div className="min-h-screen pb-12">
      <header className="pattern-bg text-white shadow">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5">
          <div>
            <h1 className="text-2xl font-black sm:text-3xl">
              🏆 أرشيف المسابقات المحفوظة
            </h1>
            <p className="mt-1 text-sm font-bold text-emerald-100">
              {SUBJECT_TITLE} • {UNIT_LABEL}: {LESSON_SHORT_TITLE} — كل مسابقة
              تُحفظ تلقائياً ويمكن طباعة تقريرها
            </p>
          </div>
          <Link
            href="/teacher"
            className="rounded-xl bg-white px-4 py-2 text-sm font-black text-mosque-deep"
          >
            ↩ لوحة المعلم
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6">
        {list.length === 0 ? (
          <section className="card p-10 text-center">
            <div className="text-5xl">🏆</div>
            <p className="mt-3 text-lg font-black text-slate-600">
              لا توجد مسابقات محفوظة بعد
            </p>
            <p className="mt-1 text-sm font-bold text-slate-400">
              أنشئ مسابقة بالأجهزة من لوحة المعلم وستُحفظ هنا تلقائياً بعد
              انتهائها.
            </p>
          </section>
        ) : (
          <section className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-right text-sm">
                <thead className="bg-mosque-mint text-xs font-black text-mosque-deep">
                  <tr>
                    <th className="px-4 py-3">الكود</th>
                    <th className="px-4 py-3">التاريخ</th>
                    <th className="px-4 py-3">الشعبة</th>
                    <th className="px-4 py-3">المتسابقون</th>
                    <th className="px-4 py-3">الفائز الأول</th>
                    <th className="px-4 py-3">الحالة</th>
                    <th className="px-4 py-3">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((c) => {
                    const st = STATUS_LABELS[c.status] ?? STATUS_LABELS.finished;
                    return (
                      <tr
                        key={c.id}
                        className="border-t border-emerald-50 odd:bg-white even:bg-emerald-50/25"
                      >
                        <td className="px-4 py-3 font-black text-mosque-deep">
                          #{c.code}
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-600">
                          {formatDateTimeAr(c.createdAt)}
                        </td>
                        <td className="px-4 py-3 font-bold">
                          {c.classroom || "—"}
                        </td>
                        <td className="px-4 py-3 font-bold">
                          {c.playersCount} متسابق
                        </td>
                        <td className="px-4 py-3 font-black text-mosque-deep">
                          {c.winner
                            ? `🥇 ${c.winner.name} (${c.winner.score})`
                            : "—"}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-black ${st.cls}`}
                          >
                            {st.label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            <Link
                              href={`/teacher/competitions?id=${c.id}`}
                              className="rounded-xl bg-mosque-teal px-3 py-1.5 text-xs font-black text-white hover:bg-mosque-deep"
                            >
                              📄 عرض وطباعة
                            </Link>
                            <button
                              type="button"
                              onClick={() => void handleDelete(c.id, c.code)}
                              className="rounded-xl border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-black text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              🗑️ حذف
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default function CompetitionsArchivePage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center px-4">
          <div className="card flex items-center gap-4 px-8 py-6">
            <span className="animate-float text-4xl">🏆</span>
            <p className="text-lg font-black text-mosque-deep">
              جارٍ التحميل...
            </p>
          </div>
        </main>
      }
    >
      <CompetitionsArchiveInner />
    </Suspense>
  );
}
