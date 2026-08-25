"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { FileText, CheckCircle2, DollarSign, MessageSquare } from "lucide-react";
import { api } from "@/lib/api";
import { ResumoDashboard } from "@/lib/types";
import { StatCard } from "@/components/admin/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/ui/spinner";
import { formatarData, formatoMoeda, STATUS_ORCAMENTO_COR, STATUS_ORCAMENTO_LABEL } from "@/lib/utils";

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => (await api.get<ResumoDashboard>("/admin/dashboard")).data,
  });

  if (isLoading || !data) return <LoadingState label="Carregando dashboard..." />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard titulo="Total de orçamentos" valor={data.totalOrcamentos} icone={FileText} />
        <StatCard
          titulo="Serviços concluídos"
          valor={data.servicosConcluidos}
          icone={CheckCircle2}
          cor="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          titulo="Faturamento (finalizados)"
          valor={formatoMoeda.format(data.faturamento)}
          icone={DollarSign}
          cor="bg-navy-50 text-navy-700"
        />
        <StatCard
          titulo="Mensagens não lidas"
          valor={data.mensagensNaoLidas}
          icone={MessageSquare}
          cor="bg-blue-50 text-blue-600"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Últimas solicitações</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-navy-100 text-left text-navy-500">
              <tr>
                <th className="px-4 py-3">Protocolo</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Veículo</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Data</th>
              </tr>
            </thead>
            <tbody>
              {data.ultimosOrcamentos.map((orcamento) => (
                <tr key={orcamento.id} className="border-b border-navy-50 last:border-0 hover:bg-navy-50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/orcamentos/${orcamento.id}`} className="font-mono text-accent-600 hover:underline">
                      {orcamento.protocolo}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{orcamento.cliente.nome}</td>
                  <td className="px-4 py-3">
                    {orcamento.veiculo.marca} {orcamento.veiculo.modelo}
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={STATUS_ORCAMENTO_COR[orcamento.status]}>
                      {STATUS_ORCAMENTO_LABEL[orcamento.status] ?? orcamento.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-navy-500">{formatarData(orcamento.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.ultimosOrcamentos.length === 0 && (
            <p className="p-6 text-center text-navy-500">Nenhum orçamento ainda.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
