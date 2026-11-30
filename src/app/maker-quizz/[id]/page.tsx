import { MakerQuizArena } from "@/components/maker-quiz-arena";
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;return <MakerQuizArena id={id}/>;}
