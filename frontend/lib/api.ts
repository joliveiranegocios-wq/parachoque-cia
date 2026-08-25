import axios from "axios";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333";

// Mantém o access token apenas em memória (não em localStorage) para reduzir
// exposição a XSS. Ao recarregar a página, o AuthProvider chama /auth/refresh
// usando o cookie httpOnly de refresh token para obter um novo access token.
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

let refrescandoPromise: Promise<string | null> | null = null;

async function tentarRenovarToken(): Promise<string | null> {
  if (!refrescandoPromise) {
    refrescandoPromise = api
      .post("/auth/refresh")
      .then((res) => {
        const novoToken = res.data.accessToken as string;
        setAccessToken(novoToken);
        return novoToken;
      })
      .catch(() => {
        setAccessToken(null);
        return null;
      })
      .finally(() => {
        refrescandoPromise = null;
      });
  }
  return refrescandoPromise;
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry && !original.url?.includes("/auth/")) {
      original._retry = true;
      const novoToken = await tentarRenovarToken();
      if (novoToken) {
        original.headers.Authorization = `Bearer ${novoToken}`;
        return api(original);
      }
    }
    return Promise.reject(error);
  }
);
