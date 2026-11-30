import { randomInt } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { createClient } from "redis";
import { prisma } from "@/lib/db";
export { suggestedSeconds, earnedPoints, quizXp } from "./maker-quiz-rules";

export const QUIZ_COOKIE = "maker-quiz-pass";
const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET!);
export async function makePass(studentId: string, quizId: string) { return new SignJWT({ studentId, quizId }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("8h").sign(secret()); }
export async function readPass(raw: string | undefined, quizId: string) { if (!raw) return null; try { const { payload } = await jwtVerify(raw, secret()); return payload.quizId === quizId && typeof payload.studentId === "string" ? payload.studentId : null; } catch { return null; } }
export async function newQuizCode() { for (let i=0;i<10;i++) { const code=String(randomInt(100000,1000000)); if (!await prisma.makerQuiz.findUnique({where:{code},select:{id:true}})) return code; } throw new Error("CODE_UNAVAILABLE"); }
const url = process.env.REDIS_URL ?? process.env.KV_URL;
let pub: ReturnType<typeof createClient> | null = null;
export async function quizPublish(id: string) { if (!url) return; pub ??= createClient({url}); if (!pub.isOpen) await pub.connect(); await pub.publish(`maker-quiz:${id}`, JSON.stringify({type:"refresh",at:Date.now()})); }
export async function quizSubscribe(id: string, onMessage: (value:string)=>void) { if (!url) return null; const client=createClient({url}); await client.connect(); await client.subscribe(`maker-quiz:${id}`,onMessage); return () => client.quit(); }
