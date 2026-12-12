"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Activity, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const [senha, setSenha] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!senha.trim()) {
      setErrorMessage("Informe a senha de acesso ao monitor.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ senha }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        setErrorMessage(data?.error ?? "Senha inválida. Tente novamente.");
        setIsLoading(false);
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setErrorMessage("Não foi possível conectar ao servidor. Tente novamente.");
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-[#1e2633] bg-[#0f131a]/95 p-6 shadow-2xl shadow-black/60 backdrop-blur sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
          <Activity className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
            LG-ADM // TELEMETRIA
          </p>
          <h1 className="text-lg font-semibold text-slate-100">
            Monitor de Métricas LG
          </h1>
        </div>
      </div>

      <p className="mb-6 text-sm leading-relaxed text-slate-400">
        Acesso restrito ao painel operacional da LG Manutenção Industrial.
        Informe a senha do monitor para continuar.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="monitor-senha"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-300"
          >
            Senha de acesso
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-500">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </span>
            <input
              id="monitor-senha"
              name="senha"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              disabled={isLoading}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-xl border border-[#2d384b] bg-[#07090d] py-2.5 pl-10 pr-11 text-sm text-slate-100 placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              className="absolute inset-y-0 right-2 flex items-center rounded-lg px-2 text-slate-400 hover:text-slate-200"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200"
          >
            {errorMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          {isLoading ? "Validando acesso..." : "Entrar no monitor"}
        </button>
      </form>

      <div className="mt-6 border-t border-[#1e2633] pt-4 text-center">
        <p className="font-mono text-[11px] text-slate-500">
          Sessão protegida via cookie httpOnly
        </p>
      </div>
    </div>
  );
}
