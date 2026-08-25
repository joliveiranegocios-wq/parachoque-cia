// Gera o número de protocolo público de acompanhamento de orçamento.
// Formato: PC-AAMMDD-XXXX (XXXX = sufixo aleatório alfanumérico).
export function gerarProtocolo(): string {
  const hoje = new Date();
  const aa = String(hoje.getFullYear()).slice(2);
  const mm = String(hoje.getMonth() + 1).padStart(2, "0");
  const dd = String(hoje.getDate()).padStart(2, "0");
  const sufixo = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `PC-${aa}${mm}${dd}-${sufixo}`;
}
