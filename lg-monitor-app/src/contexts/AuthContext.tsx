import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  checkSessionRequest,
  loginRequest,
  logoutRequest,
} from "../services/api";

type AuthContextValue = {
  authenticated: boolean;
  checking: boolean;
  login: (senha: string) => Promise<void>;
  logout: () => Promise<void>;
  markUnauthenticated: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    checkSessionRequest()
      .then(() => {
        if (!active) return;
        setAuthenticated(true);
      })
      .catch(() => {
        if (!active) return;
        setAuthenticated(false);
      })
      .finally(() => {
        if (!active) return;
        setChecking(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (senha: string) => {
    await loginRequest(senha);
    setAuthenticated(true);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      setAuthenticated(false);
    }
  }, []);

  const markUnauthenticated = useCallback(() => {
    setAuthenticated(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{ authenticated, checking, login, logout, markUnauthenticated }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth deve ser utilizado dentro de AuthProvider.");
  }
  return ctx;
}
