/** Create a Maker Quizzes draft from a reviewed JSON file.
 * Usage: npx tsx scripts/maker-quiz-create.ts teacher-id lesson-id questions.json
 * JSON: { "title": "...", "mode": "FREE", "questions": [{ "theme": "MECANICA", "prompt": "...", "type": "MULTIPLE", "options": ["A", "B", "C", "D"], "correctIndex": 0, "basePoints": 900, "speedPoints": 300, "durationSec": 20 }] }
 */
import { readFile } from "node:fs/promises";
import { z } from "zod";
import { prisma } from "../src/lib/db";
const question=z.object({theme:z.enum(["MECANICA","ELETRONICA","COMPUTACAO","ALGORITMO","ABSTRACAO","PADROES","DECOMPOSICAO","INDEFINIDO"]),prompt:z.string().min(4),type:z.enum(["MULTIPLE","BOOLEAN"]),options:z.array(z.string().min(1)),correctIndex:z.number().int().min(0),basePoints:z.number().int().min(0),speedPoints:z.number().int().min(0),durationSec:z.number().int().min(1).max(40)}).refine(q=>q.options.length===(q.type==="BOOLEAN"?2:4)&&q.correctIndex<q.options.length);
const schema=z.object({title:z.string().min(3),mode:z.enum(["FREE","ELIMINATION"]),questions:z.array(question).min(1)});
async function main(){const [teacherId,lessonId,path]=process.argv.slice(2);if(!teacherId||!lessonId||!path)throw new Error("Informe teacher-id, lesson-id e arquivo JSON");const data=schema.parse(JSON.parse(await readFile(path,"utf8")));const lesson=await prisma.lesson.findFirst({where:{id:lessonId,teacherId}});if(!lesson)throw new Error("Aula e professor não conferem");const quiz=await prisma.makerQuiz.create({data:{title:data.title,mode:data.mode,teacherId,lessonId,questions:{create:data.questions.map((q,position)=>({...q,position}))}},select:{id:true}});console.log(`Rascunho criado: /professor/maker-quizzes/${quiz.id}`);}
main().catch(e=>{console.error(e);process.exitCode=1});
