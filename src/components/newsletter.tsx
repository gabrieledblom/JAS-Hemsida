"use client";

/*
  Nyhetsbrevsformulär med fullständig tillståndscykel: tomt, fel, skickar, klart.

  OBS: ingen e-postleverantör är inkopplad ännu. Se TODO i handleSubmit —
  där kopplar du in Mailchimp, Klaviyo, Resend eller vad ni väljer.
*/

import { useState, type FormEvent } from "react";
import { ArrowRight, Check } from "@phosphor-icons/react";

type Status = "idle" | "sending" | "done" | "error";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const value = email.trim();

    if (!value) {
      setError("Fyll i din e-postadress.");
      setStatus("error");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setError("Det där ser inte ut som en e-postadress.");
      setStatus("error");
      return;
    }

    setError(null);
    setStatus("sending");

    // TODO: koppla in e-postleverantören här, t.ex.
    //   await fetch("/api/newsletter", { method: "POST", body: JSON.stringify({ email: value }) })
    // Tills dess simuleras svaret så att gränssnittet går att testa.
    await new Promise((r) => setTimeout(r, 700));

    setStatus("done");
    setEmail("");
  }

  if (status === "done") {
    return (
      <p className="flex items-center gap-2.5 text-sm" role="status">
        <Check size={18} weight="bold" className="text-[#FFFFFF]" aria-hidden />
        Tack. Du är med på listan.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full max-w-sm">
      <label htmlFor="nyhetsbrev" className="label-wide block opacity-70">
        Nyheter och släpp
      </label>

      <div className="mt-2.5 flex gap-2">
        <input
          id="nyhetsbrev"
          type="email"
          name="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") {
              setStatus("idle");
              setError(null);
            }
          }}
          placeholder="din@epost.se"
          aria-invalid={status === "error"}
          aria-describedby={error ? "nyhetsbrev-fel" : undefined}
          className={`min-w-0 flex-1 rounded-field border bg-transparent px-4 py-3 text-sm placeholder:opacity-45 ${
            status === "error" ? "border-red-600" : "hairline"
          }`}
        />
        <button
          type="submit"
          disabled={status === "sending"}
          aria-label="Prenumerera på nyhetsbrevet"
          className="shrink-0 rounded-field bg-primary px-5 text-surface transition-opacity hover:opacity-85 disabled:opacity-50"
        >
          <ArrowRight size={18} weight="bold" aria-hidden />
        </button>
      </div>

      {error && (
        <p id="nyhetsbrev-fel" role="alert" className="mt-2 text-xs text-red-700 dark:text-red-300">
          {error}
        </p>
      )}
      <p className="mt-2.5 text-[11px] opacity-50">Ett par utskick om året. Avregistrera när du vill.</p>
    </form>
  );
}
