import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { ApiError } from "../services/api";
import "./Login.css";

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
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
      await login(senha);
      navigate("/", { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Não foi possível conectar ao servidor. Tente novamente.");
      }
      setIsLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-card">
        <div className="login-card__brand">
          <div className="login-card__icon">
            <img
              src="/lg-icon.png"
              alt="LG Manutenção Industrial"
              width={32}
              height={32}
              style={{ objectFit: "contain" }}
            />
          </div>
          <div>
            <p className="login-card__eyebrow mono-num">LG-ADM // TELEMETRIA</p>
            <h1 className="login-card__title">Monitor de Métricas LG</h1>
          </div>
        </div>

        <p className="login-card__desc">
          Acesso restrito ao painel operacional da LG Manutenção Industrial.
          Informe a senha do monitor para continuar.
        </p>

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          <div className="login-field">
            <label htmlFor="monitor-senha" className="login-field__label">
              Senha de acesso
            </label>
            <div className="login-field__input-wrap">
              <span className="login-field__lock" aria-hidden="true">
                <Lock size={16} />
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
                className="login-field__input"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                className="login-field__toggle"
              >
                {showPassword ? (
                  <EyeOff size={16} aria-hidden="true" />
                ) : (
                  <Eye size={16} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {errorMessage && (
            <div role="alert" className="login-alert">
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary login-submit"
          >
            <ShieldCheck size={17} aria-hidden="true" />
            {isLoading ? "Validando acesso..." : "Entrar no monitor"}
          </button>
        </form>

        <div className="login-card__footer">
          <p className="mono-num">Sessão protegida via cookie httpOnly</p>
        </div>
      </div>
    </main>
  );
}
