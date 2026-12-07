"use client";

import { useState } from "react";
import { Gift } from "lucide-react";

export function SecretSantaResult() {
  const [code, setCode] = useState("");
  const [recipient, setRecipient] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function reveal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRecipient(null);
    setMessage("");
    setBusy(true);
    try {
      const response = await fetch("/api/student/secret-santa", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setRecipient(`${data.recipient.firstName} ${data.recipient.lastName}`);
      setCode("");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Não foi possível consultar o sorteio."); }
    finally { setBusy(false); }
  }

  return <section className="student-card rounded-3xl p-6 sm:p-8"><span className="grid size-14 place-items-center rounded-2xl bg-pink-400/10 text-pink-300"><Gift size={29}/></span><p className="eyebrow mt-6">Amigo secreto</p><h1 className="mt-2 font-display text-3xl font-black">Descubra quem você tirou</h1><p className="mt-3 text-sm leading-6 text-slate-400">Quando o professor publicar o sorteio, digite o código de quatro dígitos entregue a você. Guarde o resultado em segredo.</p><form onSubmit={reveal} className="mt-7 flex flex-wrap gap-3"><input className="input w-40 text-center text-2xl font-bold tracking-[.25em]" type="text" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="off" aria-label="Código de quatro dígitos" placeholder="0000" required value={code} onChange={event => { setCode(event.target.value.replace(/\D/g, "").slice(0, 4)); setRecipient(null); setMessage(""); }}/><button className="button-primary" disabled={busy || code.length !== 4}>{busy ? "Consultando…" : "Ver meu amigo secreto"}</button></form>{message && <p role="alert" className="mt-4 text-sm text-rose-300">{message}</p>}{recipient && <div className="mt-7 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-6" role="status"><p className="text-sm text-emerald-200">Você tirou</p><p className="mt-2 font-display text-3xl font-black text-emerald-100">{recipient}</p></div>}</section>;
}
