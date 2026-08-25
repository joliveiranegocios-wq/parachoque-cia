import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatoMoeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatarData(data: string | Date) {
  return new Date(data).toLocaleDateString("pt-BR");
}

export function formatarDataHora(data: string | Date) {
  return new Date(data).toLocaleString("pt-BR");
}

export const STATUS_ORCAMENTO_LABEL: Record<string, string> = {
  PENDENTE: "Pendente",
  EM_ANALISE: "Em análise",
  APROVADO: "Aprovado",
  RECUSADO: "Recusado",
  EM_EXECUCAO: "Em execução",
  FINALIZADO: "Finalizado",
};

export const STATUS_ORCAMENTO_COR: Record<string, string> = {
  PENDENTE: "bg-gray-100 text-gray-700",
  EM_ANALISE: "bg-blue-100 text-blue-700",
  APROVADO: "bg-emerald-100 text-emerald-700",
  RECUSADO: "bg-red-100 text-red-700",
  EM_EXECUCAO: "bg-accent-100 text-accent-700",
  FINALIZADO: "bg-navy-100 text-navy-700",
};
