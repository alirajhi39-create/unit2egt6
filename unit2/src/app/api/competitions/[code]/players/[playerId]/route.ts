import { db, ensureSchema } from "@/db";
import { competitionPlayers, competitions } from "@/db/schema";
import { isTeacherAuthorized } from "@/lib/teacher-auth";
import { and, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

async function getCompetition(code: string) {
  const rows = await db
    .select()
    .from(competitions)
    .where(eq(competitions.code, code))
    .limit(1);
  return rows[0] ?? null;
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ code: string; playerId: string }> }
) {
  if (!(await isTeacherAuthorized(req))) {
    return Response.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const { code, playerId } = await context.params;
    const comp = await getCompetition(code);
    if (!comp) {
      return Response.json(
        { ok: false, error: "المسابقة غير موجودة" },
        { status: 404 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      name?: string;
      score?: number;
    };
    const name = (body.name ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
    const pid = Number(playerId);

    const playerRows = await db
      .select()
      .from(competitionPlayers)
      .where(
        and(
          eq(competitionPlayers.id, pid),
          eq(competitionPlayers.competitionId, comp.id)
        )
      )
      .limit(1);

    if (!playerRows[0]) {
      return Response.json(
        { ok: false, error: "اللاعب غير موجود" },
        { status: 404 }
      );
    }

    const updates: { name?: string; score?: number } = {};
    if (name.length >= 2) updates.name = name;
    if (
      typeof body.score === "number" &&
      Number.isFinite(body.score) &&
      body.score >= 0
    ) {
      updates.score = Math.round(body.score);
    }

    if (Object.keys(updates).length === 0) {
      return Response.json(
        { ok: false, error: "لا توجد تعديلات صالحة" },
        { status: 400 }
      );
    }

    await db
      .update(competitionPlayers)
      .set(updates)
      .where(eq(competitionPlayers.id, pid));

    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر التعديل",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ code: string; playerId: string }> }
) {
  if (!(await isTeacherAuthorized(req))) {
    return Response.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const { code, playerId } = await context.params;
    const comp = await getCompetition(code);
    if (!comp) {
      return Response.json(
        { ok: false, error: "المسابقة غير موجودة" },
        { status: 404 }
      );
    }

    const pid = Number(playerId);
    await db
      .delete(competitionPlayers)
      .where(
        and(
          eq(competitionPlayers.id, pid),
          eq(competitionPlayers.competitionId, comp.id)
        )
      );

    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر الحذف",
      },
      { status: 500 }
    );
  }
}
