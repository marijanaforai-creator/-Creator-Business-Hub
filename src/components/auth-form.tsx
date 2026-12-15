"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type AuthFormProps = { mode: "login" | "signup" };

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const isSignup = mode === "signup";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) throw error;
        setMessage(data.session
          ? "Nalog je napravljen. Preusmeravam te u radni prostor…"
          : "Proveri e-mail i potvrdi adresu da bi aktivirala nalog.");
        if (data.session) router.push("/app");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/app");
        router.refresh();
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Došlo je do greške. Pokušaj ponovo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <Link className="back-link" href="/">← Creator Business Hub</Link>
        <p className="eyebrow">Tvoj digitalni biznis</p>
        <h1>{isSignup ? "Napravi svoj nalog" : "Dobro došla nazad"}</h1>
        <p className="muted">{isSignup ? "Otvori svoj privatni radni prostor." : "Prijavi se i nastavi tamo gde si stala."}</p>
        <form onSubmit={handleSubmit}>
          {isSignup && <label>Ime ili naziv brenda<input autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} required /></label>}
          <label>E-mail<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <label>Lozinka<input type="password" autoComplete={isSignup ? "new-password" : "current-password"} minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
          <button className="primary-button" disabled={busy}>{busy ? "Sačekaj…" : isSignup ? "Napravi nalog" : "Prijavi se"}</button>
        </form>
        {message && <p className="form-message" role="status">{message}</p>}
        <p className="switch-auth">{isSignup ? "Već imaš nalog?" : "Još nemaš nalog?"} <Link href={isSignup ? "/login" : "/signup"}>{isSignup ? "Prijavi se" : "Registruj se"}</Link></p>
      </section>
    </main>
  );
}
