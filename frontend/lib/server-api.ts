const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333";

// Helper simples para Server Components buscarem dados públicos da API sem
// depender do axios/react-query (que são para o lado do cliente).
export async function fetchPublico<T>(caminho: string, revalidateSegundos = 60): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}/api${caminho}`, { next: { revalidate: revalidateSegundos } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
