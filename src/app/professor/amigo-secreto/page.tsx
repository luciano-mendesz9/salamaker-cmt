import { ProfessorShell } from "@/components/professor-shell";
import { SecretSantaManager } from "@/components/secret-santa-manager";
import { requireTeacher } from "@/lib/authorization";

export default async function SecretSantaPage() {
  const teacher = await requireTeacher();
  return <ProfessorShell title="Amigo secreto"><SecretSantaManager teacherId={teacher.id} teacherName={`${teacher.firstName} ${teacher.lastName}`}/></ProfessorShell>;
}
