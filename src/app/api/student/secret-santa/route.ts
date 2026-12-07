import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, requireStudent } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import { assertSameOrigin, consumeRateLimit } from "@/lib/request-security";

export async function POST(request: Request) {
  try {
    const { student } = await requireStudent();
    assertSameOrigin(request);
    const { code } = z.object({ code: z.string().regex(/^\d{4}$/) }).parse(await request.json());
    const entry = await prisma.secretSantaEntry.findFirst({
      where: { giverId: student.id },
      orderBy: { draw: { updatedAt: "desc" } },
      select: { code: true, draw: { select: { id: true, generation: true, status: true } }, recipient: { select: { firstName: true, lastName: true } } },
    });
    if (!entry) return NextResponse.json({ message: "Você ainda não participa de um sorteio publicado." }, { status: 404 });
    if (entry.draw.status !== "PUBLISHED") return NextResponse.json({ message: "O novo sorteio ainda está em rascunho. Aguarde o professor publicar o resultado antes de usar o código." }, { status: 409 });
    await consumeRateLimit(`secret-santa:student:${entry.draw.id}:${entry.draw.generation}:${student.id}`, 10, 24 * 60 * 60_000);
    if (entry.code !== code) return NextResponse.json({ message: "Código incorreto. Confira os quatro dígitos entregues pelo professor." }, { status: 404 });
    return NextResponse.json({ recipient: entry.recipient }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ message: "Digite o código de quatro dígitos." }, { status: 400 });
    const [message, status] = apiError(error);
    return NextResponse.json({ message }, { status });
  }
}
