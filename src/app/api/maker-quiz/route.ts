import { NextResponse } from "next/server";
import { z } from "zod";
import { requireTeacher } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import { assertSameOrigin } from "@/lib/request-security";
const schema=z.object({title:z.string().trim().min(3).max(120),mode:z.enum(["FREE","ELIMINATION"]),lessonId:z.string().uuid()});
export async function GET(){try{const teacher=await requireTeacher();return NextResponse.json(await prisma.makerQuiz.findMany({where:{teacherId:teacher.id},include:{_count:{select:{questions:true,teams:true}}},orderBy:{createdAt:"desc"}}));}catch{return NextResponse.json({message:"Acesso negado"},{status:401});}}
export async function POST(request:Request){try{assertSameOrigin(request);const teacher=await requireTeacher();const body=schema.parse(await request.json());const lesson=await prisma.lesson.findFirst({where:{id:body.lessonId,teacherId:teacher.id}});if(!lesson)return NextResponse.json({message:"Aula não encontrada"},{status:404});const quiz=await prisma.makerQuiz.create({data:{...body,teacherId:teacher.id}});return NextResponse.json(quiz);}catch{return NextResponse.json({message:"Dados inválidos"},{status:400});}}
