import { NextResponse } from "next/server";
import { requireStudent } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import { makePass, QUIZ_COOKIE } from "@/lib/maker-quiz";
import { assertSameOrigin } from "@/lib/request-security";
export async function POST(request: Request) { try { assertSameOrigin(request); const {student}=await requireStudent(); const {code}=await request.json(); const quiz=await prisma.makerQuiz.findUnique({where:{code:String(code)},select:{id:true,status:true}}); if(!quiz||quiz.status!=="OPEN") return NextResponse.json({message:"Código inválido ou quiz indisponível."},{status:404}); const response=NextResponse.json({id:quiz.id}); response.cookies.set(QUIZ_COOKIE,await makePass(student.id,quiz.id),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:8*3600}); return response; } catch {return NextResponse.json({message:"Entre pela área do aluno."},{status:401});} }
