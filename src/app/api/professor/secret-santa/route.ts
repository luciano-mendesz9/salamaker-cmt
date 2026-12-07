import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, requireTeacher } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import { assertSameOrigin, consumeRateLimit } from "@/lib/request-security";
import { buildSecretSantaAssignments } from "@/lib/secret-santa";

const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("DRAW"), studentIds: z.array(z.uuid()).min(2).max(499), expectedGeneration: z.number().int().positive().nullable(), changeCodes: z.boolean() }),
  z.object({ action: z.literal("PUBLISH"), expectedGeneration: z.number().int().positive() }),
]);

export async function GET() {
  try {
    const teacher = await requireTeacher();
    const [students, draw] = await Promise.all([
      prisma.user.findMany({ where: { role: "STUDENT", status: "ACTIVE" }, orderBy: [{ firstName: "asc" }, { lastName: "asc" }], select: { id: true, firstName: true, lastName: true, originSchoolClass: true } }),
      prisma.secretSantaDraw.findUnique({ where: { teacherId: teacher.id }, select: { status: true, generation: true, publishedAt: true, entries: { select: { giverId: true, code: true } } } }),
    ]);
    return NextResponse.json({ students, draw }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const [message, status] = apiError(error);
    return NextResponse.json({ message }, { status });
  }
}

export async function POST(request: Request) {
  try {
    const teacher = await requireTeacher();
    assertSameOrigin(request);
    await consumeRateLimit(`secret-santa:manage:${teacher.id}`, 30, 60 * 60_000);
    const body = actionSchema.parse(await request.json());

    if (body.action === "DRAW" && new Set(body.studentIds).size !== body.studentIds.length) {
      return NextResponse.json({ message: "Selecione cada aluno apenas uma vez." }, { status: 400 });
    }

    const result = await prisma.$transaction(async tx => {
      await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${teacher.id}::uuid FOR UPDATE`;
      const current = await tx.secretSantaDraw.findUnique({ where: { teacherId: teacher.id }, select: { id: true, generation: true, status: true } });
      if ((current?.generation ?? null) !== body.expectedGeneration) throw new Error("SECRET_SANTA_CHANGED");

      if (body.action === "PUBLISH") {
        if (!current || current.status !== "DRAFT") throw new Error("SECRET_SANTA_CHANGED");
        const draw = await tx.secretSantaDraw.update({ where: { id: current.id }, data: { status: "PUBLISHED", publishedAt: new Date() }, select: { generation: true } });
        await tx.auditLog.create({ data: { actorId: teacher.id, event: "SECRET_SANTA_PUBLISHED", details: { generation: draw.generation } } });
        return { generation: draw.generation };
      }

      const participants = await tx.user.findMany({ where: { id: { in: body.studentIds }, role: "STUDENT", status: "ACTIVE" }, select: { id: true } });
      if (participants.length !== body.studentIds.length) throw new Error("INVALID_SECRET_SANTA_PARTICIPANTS");
      const previousEntries = current ? await tx.secretSantaEntry.findMany({ where: { drawId: current.id }, select: { giverId: true, code: true } }) : [];
      const entries = buildSecretSantaAssignments(
        [teacher.id, ...body.studentIds],
        new Set(previousEntries.map(entry => entry.code)),
        body.changeCodes ? new Map() : new Map(previousEntries.map(entry => [entry.giverId, entry.code])),
      );
      const draw = current
        ? await tx.secretSantaDraw.update({ where: { id: current.id }, data: { generation: { increment: 1 }, status: "DRAFT", publishedAt: null }, select: { id: true, generation: true } })
        : await tx.secretSantaDraw.create({ data: { teacherId: teacher.id }, select: { id: true, generation: true } });
      if (current) await tx.secretSantaEntry.deleteMany({ where: { drawId: draw.id } });
      await tx.secretSantaEntry.createMany({ data: entries.map(entry => ({ drawId: draw.id, ...entry })) });
      await tx.auditLog.create({ data: { actorId: teacher.id, event: "SECRET_SANTA_DRAWN", details: { generation: draw.generation, studentCount: body.studentIds.length, changeCodes: body.changeCodes } } });
      return { generation: draw.generation };
    }, { isolationLevel: "Serializable" });

    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof z.ZodError || error instanceof Error && error.message === "INVALID_SECRET_SANTA_PARTICIPANTS") {
      return NextResponse.json({ message: "Selecione pelo menos dois alunos ativos para o sorteio." }, { status: 400 });
    }
    if (error instanceof Error && error.message === "SECRET_SANTA_CHANGED") {
      return NextResponse.json({ message: "O sorteio mudou. Atualize a página e tente novamente." }, { status: 409 });
    }
    const [message, status] = apiError(error);
    return NextResponse.json({ message }, { status });
  }
}
