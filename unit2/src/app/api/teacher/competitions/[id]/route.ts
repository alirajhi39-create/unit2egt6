import { db, ensureSchema } from "@/db";
import { appSettings, competitionPlayers, competitions } from "@/db/schema";
import { COMPETITION_QUESTIONS } from "@/lib/lesson-data";
import { DEFAULT_SETTINGS, normalizeSettings } from "@/lib/settings";
import { isTeacherAuthorized } from "@/lib/teacher-auth";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isTeacherAuthorized(req))) {
    return Response.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const { id } = await context.params;
    const compId = Number(id);
    if (!Number.isFinite(compId) || compId <= 0) {
      return Response.json({ ok: false, error: "معرف غير صالح" }, { status: 400 });
    }

    const compRows = await db
      .select()
      .from(competitions)
      .where(eq(competitions.id, compId))
      .limit(1);

    if (!compRows[0]) {
      return Response.json(
        { ok: false, error: "المسابقة غير موجودة" },
        { status: 404 }
      );
    }
    const comp = compRows[0];

    const players = await db
      .select()
      .from(competitionPlayers)
      .where(eq(competitionPlayers.competitionId, comp.id))
      .orderBy(desc(competitionPlayers.score));

    const settingsRow = await db
      .select()
      .from(appSettings)
      .where(eq(appSettings.key, "lesson_settings"))
      .limit(1);
    const settings = settingsRow[0]
      ? normalizeSettings(settingsRow[0].value)
      : DEFAULT_SETTINGS;

    // تحليل كل سؤال: عدد المجيبين والمصيبين
    const questionsAnalysis = COMPETITION_QUESTIONS.map((q, idx) => {
      const key = String(idx);
      const answered = players.filter(
        (p) => p.answers && p.answers[key] !== undefined
      );
      const correctCount = players.filter(
        (p) => p.answers && p.answers[key]?.correct
      ).length;
      return {
        index: idx + 1,
        prompt: q.prompt,
        correctAnswer: q.options[q.answer],
        page: q.page,
        answeredCount: answered.length,
        correctCount,
        totalPlayers: players.length,
      };
    });

    return Response.json({
      ok: true,
      report: {
        competition: {
          id: comp.id,
          code: comp.code,
          classroom: comp.classroom,
          status: comp.status,
          createdAt: comp.createdAt.toISOString(),
          totalQuestions: COMPETITION_QUESTIONS.length,
        },
        settings,
        players: players.map((p) => {
          const answersMap = p.answers ?? {};
          const answeredKeys = Object.keys(answersMap);
          const correctKeys = answeredKeys.filter(
            (k) => answersMap[k]?.correct
          );
          return {
            id: p.id,
            name: p.name,
            score: p.score,
            answeredCount: answeredKeys.length,
            correctCount: correctKeys.length,
            perQuestion: COMPETITION_QUESTIONS.map((q, idx) => {
              const a = answersMap[String(idx)];
              return {
                index: idx + 1,
                correct: a ? a.correct : null,
                points: a ? a.points : null,
              };
            }),
          };
        }),
        questionsAnalysis,
      },
    });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر جلب التقرير",
      },
      { status: 500 }
    );
  }
}
