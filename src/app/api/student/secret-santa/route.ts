import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, requireStudent } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import { assertSameOrigin, consumeRateLimit } from "@/lib/request-security";

export async function POST(request: Request) {
  try {
    const { student } = await requireStudent();
    assertSameOrigin(request);
    await consumeRateLimit(`secret-santa:student:${student.id}`, 10, 24 * 60 * 60_000);
    const { code } = z.object({ code: z.string().regex(/^\d{4}$/) }).parse(await request.json());
    const entry = await prisma.secretSantaEntry.findFirst({
      where: { giverId: student.id, code, draw: { status: "PUBLISHED" } },
      orderBy: { draw: { publishedAt: "desc" } },
      select: { recipient: { select: { firstName: true, lastName: true } } },
    });
    if (!entry) return NextResponse.json({ message: "Código inválido ou sorteio ainda não publicado." }, { status: 404 });
    return NextResponse.json({ recipient: entry.recipient }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ message: "Digite o código de quatro dígitos." }, { status: 400 });
    const [message, status] = apiError(error);
    return NextResponse.json({ message }, { status });
  }
}
