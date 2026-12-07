"use client";

import { useCallback, useEffect, useState } from "react";
import { Gift, LockKeyhole, RefreshCcw, Send } from "lucide-react";
import { toast } from "sonner";

type Student = { id: string; firstName: string; lastName: string; originSchoolClass: string | null };
type Draw = { status: "DRAFT" | "PUBLISHED"; generation: number; publishedAt: string | null; entries: { giverId: string; code: string }[] } | null;
type Snapshot = { students: Student[]; draw: Draw };
type Pair = { giverId: string; giver: { firstName: string; lastName: string }; recipient: { firstName: string; lastName: string } };

const classLabels: Record<string, string> = { GRADE_6_A: "6º A", GRADE_6_B: "6º B", GRADE_6_C: "6º C", GRADE_7_A: "7º A", GRADE_7_B: "7º B", GRADE_7_C: "7º C" };
const fullName = (person: { firstName: string; lastName: string }) => `${person.firstName} ${person.lastName}`;

export function SecretSantaManager({ teacherId, teacherName }: { teacherId: string; teacherName: string }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [draw, setDraw] = useState<Draw>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [choice, setChoice] = useState("");
  const [password, setPassword] = useState("");
  const [pairs, setPairs] = useState<Pair[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [redrawPrompt, setRedrawPrompt] = useState(false);

  const load = useCallback(async (): Promise<Snapshot> => {
    const response = await fetch("/api/professor/secret-santa", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message);
    return data;
  }, []);

  const applySnapshot = useCallback((data: Snapshot) => {
    setStudents(data.students);
    setDraw(data.draw);
    setSelected(data.draw?.entries.filter(entry => entry.giverId !== teacherId && data.students.some(student => student.id === entry.giverId)).map(entry => entry.giverId) ?? []);
  }, [teacherId]);

  useEffect(() => { load().then(applySnapshot).catch(error => toast.error(error.message)).finally(() => setLoading(false)); }, [load, applySnapshot]);

  async function manage(action: "DRAW" | "PUBLISH", changeCodes = true) {
    if (action === "DRAW") {
      if (selected.length < 2) { toast.error("Selecione pelo menos dois alunos."); return; }
    }
    setRedrawPrompt(false);
    setBusy(true);
    try {
      const response = await fetch("/api/professor/secret-santa", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify(action === "DRAW" ? { action, studentIds: selected, expectedGeneration: draw?.generation ?? null, changeCodes } : { action, expectedGeneration: draw?.generation }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setPairs(null);
      setPassword("");
      applySnapshot(await load());
      toast.success(action === "PUBLISH" ? "Resultado publicado para os alunos." : !draw ? "Sorteio salvo como rascunho. Publique para liberar os códigos." : changeCodes ? "Novos códigos gerados. Publique o sorteio para liberá-los." : "Códigos mantidos. Publique o novo sorteio para liberá-los.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Não foi possível concluir."); }
    finally { setBusy(false); }
  }

  async function reveal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch("/api/professor/secret-santa/reveal", {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ adminPassword: password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setPairs(data.pairs);
      setPassword("");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Não foi possível conferir os pares."); }
    finally { setBusy(false); }
  }

  const selectedStudents = selected.map(id => students.find(student => student.id === id)).filter((student): student is Student => Boolean(student)).sort((a, b) => fullName(a).localeCompare(fullName(b), "pt-BR"));
  const drawnStudents = draw?.entries.map(entry => students.find(student => student.id === entry.giverId)).filter((student): student is Student => Boolean(student)).sort((a, b) => fullName(a).localeCompare(fullName(b), "pt-BR")) ?? [];
  const codeByStudent = new Map(draw?.entries.map(entry => [entry.giverId, entry.code]) ?? []);
  const selectionChanged = Boolean(draw && (selected.length !== draw.entries.length - 1 || selected.some(id => !codeByStudent.has(id))));

  if (loading) return <p className="text-sm text-slate-400">Carregando sorteio…</p>;
  return <div className="space-y-6">
    <section className="glass rounded-3xl p-6 sm:p-8">
      <div className="flex items-start gap-4"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-pink-400/10 text-pink-300"><Gift/></span><div><p className="eyebrow">Sorteio da turma</p><h2 className="mt-2 font-display text-2xl font-bold">Escolha os participantes</h2><p className="mt-2 text-sm text-slate-400">O professor participa automaticamente. Cada pessoa tira uma pessoa diferente e só aparece para os alunos após a publicação.</p></div></div>
      <p className="mt-6 rounded-2xl border border-blue-400/20 bg-blue-400/5 p-4 text-sm text-blue-200">Professor incluído: <strong>{teacherName}</strong></p>
      <label className="mt-6 block text-sm font-bold" htmlFor="secret-santa-student">Adicionar aluno</label>
      <div className="mt-2 flex flex-wrap gap-2"><select id="secret-santa-student" className="input min-w-56 flex-1" value={choice} onChange={event => setChoice(event.target.value)}><option value="">Selecione um aluno</option>{students.filter(student => !selected.includes(student.id)).map(student => <option key={student.id} value={student.id}>{fullName(student)}{student.originSchoolClass ? ` · ${classLabels[student.originSchoolClass] ?? student.originSchoolClass}` : ""}</option>)}</select><button type="button" className="button-primary" disabled={!choice || busy} onClick={() => { if (choice) setSelected(current => [...current, choice]); setChoice(""); }}>Adicionar</button></div>
      <div className="mt-5"><h3 className="text-sm font-bold">Alunos selecionados ({selectedStudents.length})</h3>{selectedStudents.length ? <div className="mt-3 flex flex-wrap gap-2">{selectedStudents.map(student => <span key={student.id} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm">{fullName(student)}<button type="button" className="rounded px-1 text-rose-300 hover:text-rose-200" aria-label={`Remover ${fullName(student)}`} onClick={() => setSelected(current => current.filter(id => id !== student.id))} disabled={busy}>×</button></span>)}</div> : <p className="mt-2 text-sm text-slate-400">Selecione pelo menos dois alunos.</p>}</div>
      <div className="mt-7 flex flex-wrap items-center gap-3"><button type="button" className="button-primary" disabled={busy || selected.length < 2} onClick={() => draw ? setRedrawPrompt(true) : manage("DRAW")}>{draw ? <RefreshCcw size={17}/> : <Gift size={17}/>} {draw ? "Refazer o sorteio" : "Confirmar participantes e sortear"}</button>{draw && <span className={`rounded-full px-3 py-1 text-xs font-bold ${draw.status === "PUBLISHED" ? "bg-emerald-400/10 text-emerald-300" : "bg-amber-400/10 text-amber-300"}`}>{draw.status === "PUBLISHED" ? "Publicado" : "Rascunho"} · sorteio {draw.generation}</span>}</div>{selectionChanged && <p className="mt-3 text-sm text-amber-300">A seleção mudou. Clique em Refazer o sorteio para aplicar os participantes antes de publicar.</p>}
    </section>

    {draw && <section className="glass rounded-3xl p-6 sm:p-8"><h2 className="font-display text-xl font-bold">Códigos para entregar aos alunos</h2>{draw.status === "DRAFT" && <p role="status" className="mt-4 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 text-sm font-bold text-amber-200">O sorteio está em rascunho. Os códigos só funcionarão para os alunos depois que você clicar em Publicar resultado.</p>}<p className="mt-2 text-sm text-slate-400">Entregue cada código de quatro dígitos somente ao aluno indicado. Ao refazer o sorteio, você escolhe se esses códigos mudam.</p><div className="mt-5 grid gap-3 sm:grid-cols-2">{drawnStudents.map(student => <div key={student.id} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-4"><span className="text-sm font-semibold">{fullName(student)}</span><code className="rounded-lg bg-slate-950 px-3 py-2 text-lg font-black tracking-[.2em] text-amber-300">{codeByStudent.get(student.id)}</code></div>)}</div>{draw.status === "DRAFT" && <div className="mt-6 flex flex-wrap items-center gap-3"><button type="button" className="button-primary" disabled={busy || selectionChanged} onClick={() => manage("PUBLISH")}><Send size={17}/> Publicar resultado</button><p className="text-sm text-slate-400">Até publicar, nenhum aluno consegue consultar seu amigo secreto.</p></div>}</section>}

    {draw && <section className="glass rounded-3xl p-6 sm:p-8"><div className="flex items-start gap-3"><LockKeyhole className="mt-1 text-blue-300"/><div><h2 className="font-display text-xl font-bold">Conferir quem tirou quem</h2><p className="mt-1 text-sm text-slate-400">Informe a senha administrativa do sistema para ver os pares, inclusive quem tirou o professor.</p></div></div><form onSubmit={reveal} className="mt-5 flex flex-wrap gap-2"><input className="input min-w-52 flex-1" type="password" autoComplete="off" placeholder="Senha do sistema" aria-label="Senha do sistema" required value={password} onChange={event => setPassword(event.target.value)}/><button className="button-primary" disabled={busy}>Ver pares</button></form>{pairs && <div className="mt-5 space-y-2">{pairs.map(pair => <div key={pair.giverId} className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm"><strong>{fullName(pair.giver)}</strong><span className="text-slate-400">tirou</span><strong className="text-emerald-300">{fullName(pair.recipient)}</strong></div>)}<button type="button" className="mt-2 text-sm font-bold text-blue-300" onClick={() => setPairs(null)}>Ocultar pares</button></div>}</section>}
    {redrawPrompt && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4" role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="redraw-title" aria-describedby="redraw-description" onKeyDown={event => { if (event.key === "Escape") setRedrawPrompt(false); }} className="glass w-full max-w-lg rounded-3xl p-6 shadow-2xl sm:p-8"><h2 id="redraw-title" className="font-display text-2xl font-bold">Alterar os códigos dos alunos?</h2><p id="redraw-description" className="mt-3 text-sm leading-6 text-slate-300">Os pares serão sorteados novamente e o resultado voltará a rascunho. Você pode gerar novos códigos ou manter os códigos de quem continuar participando.</p><div className="mt-7 flex flex-wrap gap-3"><button type="button" className="button-primary" autoFocus onClick={() => manage("DRAW", true)}>Sim, gerar novos códigos</button><button type="button" className="rounded-xl border border-white/20 px-4 py-3 text-sm font-bold text-white hover:bg-white/10" onClick={() => manage("DRAW", false)}>Não, manter códigos</button><button type="button" className="rounded-xl px-4 py-3 text-sm font-bold text-slate-400 hover:text-white" onClick={() => setRedrawPrompt(false)}>Cancelar</button></div></section></div>}
  </div>;
}
