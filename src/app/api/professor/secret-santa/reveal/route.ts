import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, requireTeacher, verifyAdminActionPassword } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import { assertSameOrigin, consumeRateLimit } from "@/lib/request-security";

export async function POST(request: Request) {
  try {
    const teacher = await requireTeacher();
    assertSameOrigin(request);
    await consumeRateLimit(`secret-santa:reveal:${teacher.id}`, 5, 10 * 60_000);
    const body = z.object({ adminPassword: z.string() }).parse(await request.json());
    verifyAdminActionPassword(body.adminPassword);
    const draw = await prisma.secretSantaDraw.findUnique({
      where: { teacherId: teacher.id },
      select: { entries: { select: { giverId: true, giver: { select: { firstName: true, lastName: true } }, recipient: { select: { firstName: true, lastName: true } } } } },
    });
    return NextResponse.json({ pairs: draw?.entries ?? [] }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ message: "Informe a senha do sistema." }, { status: 400 });
    const [message, status] = apiError(error);
    return NextResponse.json({ message }, { status });
  }
}
