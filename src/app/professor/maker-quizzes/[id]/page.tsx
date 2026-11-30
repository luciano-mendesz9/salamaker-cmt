import { MakerQuizArena } from "@/components/maker-quiz-arena";
import Link from "next/link";
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;return <><Link href="/professor/maker-quizzes" className="fixed bottom-4 left-4 z-50 rounded-xl bg-violet-950 px-4 py-3 font-bold text-white shadow-lg">← Histórico de quizzes</Link><MakerQuizArena id={id} teacher/></>;}
