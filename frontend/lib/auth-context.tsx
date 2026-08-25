"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api, setAccessToken } from "./api";
import { Usuario } from "./types";

interface AuthContextValue {
  usuario: Usuario | null;
  carregando: boolean;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);
  const router = useRouter();
  // Se um login manual começar antes da checagem silenciosa de sessão (abaixo)
  // terminar, essa checagem não pode mais sobrescrever o estado — senão ela
  // resolveria depois com um 401 "antigo" e derrubaria o usuário recém-logado.
  const sessaoManualRef = useRef(false);

  useEffect(() => {
    // Ao carregar a aplicação, tenta renovar a sessão usando o cookie
    // httpOnly de refresh token (o access token vive só em memória).
    api
      .post("/auth/refresh")
      .then((res) => {
        if (sessaoManualRef.current) return;
        setAccessToken(res.data.accessToken);
        setUsuario(res.data.usuario);
      })
      .catch(() => {
        if (sessaoManualRef.current) return;
        setAccessToken(null);
        setUsuario(null);
      })
      .finally(() => setCarregando(false));
  }, []);

  const login = useCallback(async (email: string, senha: string) => {
    sessaoManualRef.current = true;
    const res = await api.post("/auth/login", { email, senha });
    setAccessToken(res.data.accessToken);
    setUsuario(res.data.usuario);
  }, []);

  const logout = useCallback(async () => {
    sessaoManualRef.current = true;
    await api.post("/auth/logout").catch(() => undefined);
    setAccessToken(null);
    setUsuario(null);
    router.push("/admin/login");
  }, [router]);

  return (
    <AuthContext.Provider value={{ usuario, carregando, login, logout }}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  return context;
}
