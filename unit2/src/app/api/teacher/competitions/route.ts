import { db, ensureSchema } from "@/db";
import { competitionPlayers, competitions } from "@/db/schema";
import { isTeacherAuthorized } from "@/lib/teacher-auth";
import { desc, eq, inArray } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!(await isTeacherAuthorized(req))) {
    return Response.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const comps = await db
      .select()
      .from(competitions)
      .orderBy(desc(competitions.createdAt));

    const ids = comps.map((c) => c.id);
    const players =
      ids.length > 0
        ? await db
            .select()
            .from(competitionPlayers)
            .where(inArray(competitionPlayers.competitionId, ids))
        : [];

    const byComp = new Map<number, typeof players>();
    for (const p of players) {
      const arr = byComp.get(p.competitionId) ?? [];
      arr.push(p);
      byComp.set(p.competitionId, arr);
    }

    const list = comps.map((c) => {
      const ps = (byComp.get(c.id) ?? []).sort((a, b) => b.score - a.score);
      const winner = ps[0] ?? null;
      return {
        id: c.id,
        code: c.code,
        classroom: c.classroom,
        status: c.status,
        questionIndex: c.questionIndex,
        createdAt: c.createdAt.toISOString(),
        playersCount: ps.length,
        winner: winner ? { name: winner.name, score: winner.score } : null,
      };
    });

    return Response.json({ ok: true, competitions: list });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر جلب الأرشيف",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!(await isTeacherAuthorized(req))) {
    return Response.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!Number.isFinite(id) || id <= 0) {
      return Response.json({ ok: false, error: "معرف غير صالح" }, { status: 400 });
    }
    await db.delete(competitions).where(eq(competitions.id, id));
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
