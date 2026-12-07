import { SecretSantaResult } from "@/components/secret-santa-result";
import { requireStudent } from "@/lib/authorization";

export default async function SecretSantaStudentPage() {
  await requireStudent();
  return <main className="student-page mx-auto max-w-2xl"><SecretSantaResult/></main>;
}
