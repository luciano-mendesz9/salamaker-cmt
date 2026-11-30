import { requireTeacher } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import { MakerQuizManager } from "@/components/maker-quiz-manager";
import { ProfessorShell } from "@/components/professor-shell";
export default async function Page(){const teacher=await requireTeacher();const [lessons,quizzes]=await Promise.all([prisma.lesson.findMany({where:{teacherId:teacher.id},orderBy:{openedAt:"desc"},take:30,select:{id:true,title:true,status:true}}),prisma.makerQuiz.findMany({where:{teacherId:teacher.id},orderBy:{createdAt:"desc"},include:{_count:{select:{questions:true,teams:true}}}})]);return <ProfessorShell title="Maker Quizzes"><MakerQuizManager lessons={lessons} quizzes={quizzes.map(q=>({...q,createdAt:q.createdAt.toISOString()}))}/></ProfessorShell>;}
