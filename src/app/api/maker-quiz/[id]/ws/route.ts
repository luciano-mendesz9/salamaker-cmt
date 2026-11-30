import { experimental_upgradeWebSocket } from "@vercel/functions";
import { cookies } from "next/headers";
import { requireTeacher } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import { QUIZ_COOKIE,readPass,quizSubscribe } from "@/lib/maker-quiz";
import { assertSameOrigin } from "@/lib/request-security";
export const maxDuration=300;
export async function GET(request:Request,{params}:{params:Promise<{id:string}>}){assertSameOrigin(request);const {id}=await params;const teacher=await requireTeacher().catch(()=>null);const student=await readPass((await cookies()).get(QUIZ_COOKIE)?.value,id);if(!student&&!teacher) return new Response("Acesso negado",{status:401});const quiz=await prisma.makerQuiz.findUnique({where:{id},select:{teacherId:true}});if(!quiz||teacher&&!student&&teacher.id!==quiz.teacherId)return new Response("Acesso negado",{status:403});return experimental_upgradeWebSocket(async ws=>{const close=await quizSubscribe(id,value=>{if(ws.readyState===ws.OPEN)ws.send(value)});ws.on("close",()=>{void close?.()});ws.send(JSON.stringify({type:"refresh",at:Date.now()}));});}
