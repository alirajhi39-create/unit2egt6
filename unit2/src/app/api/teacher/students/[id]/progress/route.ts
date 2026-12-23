import { db, ensureSchema } from "@/db";
import { attempts, stationResults, students } from "@/db/schema";
import { isTeacherAuthorized } from "@/lib/teacher-auth";
import { and, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

type ProgressAction =
  | {
      action: "edit-result";
      attemptId: number;
      stationKey: string;
      points: number;
      tries: number;
      correct: boolean;
    }
  | { action: "delete-result"; attemptId: number; stationKey: string }
  | { action: "delete-attempt"; attemptId: number }
  | { action: "reset-student" };

async function recalcAttemptScore(attemptId: number) {
  const rows = await db
    .select()
    .from(stationResults)
    .where(eq(stationResults.attemptId, attemptId));
  const total = rows.reduce((sum, r) => sum + r.points, 0);
  await db
    .update(attempts)
    .set({ score: total })
    .where(eq(attempts.id, attemptId));
  return total;
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isTeacherAuthorized(req))) {
    return Response.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const { id } = await context.params;
    const studentId = Number(id);
    if (!Number.isFinite(studentId) || studentId <= 0) {
      return Response.json({ ok: false, error: "معرف غير صالح" }, { status: 400 });
    }

    const body = (await req.json().catch(() => ({}))) as ProgressAction;

    if (body.action === "reset-student") {
      await db.delete(attempts).where(eq(attempts.studentId, studentId));
      await db
        .update(students)
        .set({ updatedAt: new Date() })
        .where(eq(students.id, studentId));
      return Response.json({ ok: true });
    }

    const attemptId = Number((body as { attemptId?: number }).attemptId);
    if (!Number.isFinite(attemptId) || attemptId <= 0) {
      return Response.json(
        { ok: false, error: "محاولة غير صالحة" },
        { status: 400 }
      );
    }

    // التأكد أن المحاولة تخص الطالب نفسه
    const attRows = await db
      .select()
      .from(attempts)
      .where(eq(attempts.id, attemptId))
      .limit(1);
    if (!attRows[0] || attRows[0].studentId !== studentId) {
      return Response.json(
        { ok: false, error: "المحاولة غير موجودة" },
        { status: 404 }
      );
    }

    if (body.action === "delete-attempt") {
      await db.delete(attempts).where(eq(attempts.id, attemptId));
    } else if (body.action === "delete-result") {
      await db
        .delete(stationResults)
        .where(
          and(
            eq(stationResults.attemptId, attemptId),
            eq(stationResults.stationKey, body.stationKey)
          )
        );
      await recalcAttemptScore(attemptId);
    } else if (body.action === "edit-result") {
      const existing = await db
        .select()
        .from(stationResults)
        .where(
          and(
            eq(stationResults.attemptId, attemptId),
            eq(stationResults.stationKey, body.stationKey)
          )
        )
        .limit(1);

      if (!existing[0]) {
        return Response.json(
          { ok: false, error: "النتيجة غير موجودة" },
          { status: 404 }
        );
      }

      const maxPoints = existing[0].maxPoints;
      const points = Math.min(
        Math.max(0, Math.round(Number(body.points))),
        maxPoints
      );
      const tries = Math.max(1, Math.round(Number(body.tries)) || 1);

      await db
        .update(stationResults)
        .set({ points, tries, correct: Boolean(body.correct) })
        .where(
          and(
            eq(stationResults.attemptId, attemptId),
            eq(stationResults.stationKey, body.stationKey)
          )
        );
      await recalcAttemptScore(attemptId);
    } else {
      return Response.json(
        { ok: false, error: "إجراء غير معروف" },
        { status: 400 }
      );
    }

    await db
      .update(students)
      .set({ updatedAt: new Date() })
      .where(eq(students.id, studentId));

    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر تنفيذ التعديل",
      },
      { status: 500 }
    );
  }
}
