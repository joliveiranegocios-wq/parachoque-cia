import Image from "next/image";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatarDataHora, STATUS_ORCAMENTO_COR, STATUS_ORCAMENTO_LABEL } from "@/lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333";

interface OrcamentoPublico {
  protocolo: string;
  status: string;
  descricaoDano: string;
  createdAt: string;
  cliente: { nome: string };
  veiculo: { marca: string; modelo: string; ano: string | null; placa: string };
  servicos: { tipoServico: { nome: string } }[];
  historico: { statusNovo: string; observacao: string | null; createdAt: string }[];
  fotos: { tipo: string; urlThumb: string }[];
}

async function buscarOrcamento(protocolo: string): Promise<OrcamentoPublico | null> {
  const res = await fetch(`${API_URL}/api/orcamentos/acompanhar/${encodeURIComponent(protocolo)}`, {
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
}

export default async function AcompanharProtocoloPage({ params }: { params: Promise<{ protocolo: string }> }) {
  const { protocolo } = await params;
  const orcamento = await buscarOrcamento(protocolo);
  if (!orcamento) notFound();

  return (
    <section className="container-site py-16">
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <p className="text-sm text-navy-500">Protocolo</p>
          <h1 className="font-mono text-2xl font-bold text-navy-900">{orcamento.protocolo}</h1>
        </div>

        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-navy-500">Status atual</p>
              <Badge className={STATUS_ORCAMENTO_COR[orcamento.status]}>
                {STATUS_ORCAMENTO_LABEL[orcamento.status] ?? orcamento.status}
              </Badge>
            </div>
            <div className="text-right text-sm text-navy-600">
              <p>
                {orcamento.veiculo.marca} {orcamento.veiculo.modelo} {orcamento.veiculo.ano ?? ""}
              </p>
              <p>Placa {orcamento.veiculo.placa}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="mb-3 font-semibold text-navy-900">Descrição do dano</h2>
            <p className="text-sm text-navy-700">{orcamento.descricaoDano}</p>
            {orcamento.servicos.length > 0 && (
              <p className="mt-3 text-sm text-navy-500">
                Serviços: {orcamento.servicos.map((s) => s.tipoServico.nome).join(", ")}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="mb-4 font-semibold text-navy-900">Linha do tempo</h2>
            <ol className="space-y-4 border-l-2 border-navy-100 pl-4">
              {orcamento.historico.map((evento, index) => (
                <li key={index} className="relative">
                  <span className="absolute -left-[21px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent-500">
                    <CheckCircle2 className="h-3 w-3 text-white" />
                  </span>
                  <p className="text-sm font-medium text-navy-900">
                    {STATUS_ORCAMENTO_LABEL[evento.statusNovo] ?? evento.statusNovo}
                  </p>
                  {evento.observacao && <p className="text-sm text-navy-600">{evento.observacao}</p>}
                  <p className="text-xs text-navy-400">{formatarDataHora(evento.createdAt)}</p>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        {orcamento.fotos.length > 0 && (
          <Card>
            <CardContent>
              <h2 className="mb-3 font-semibold text-navy-900">Fotos do serviço</h2>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {orcamento.fotos.map((foto, index) => (
                  <div key={index} className="relative aspect-square overflow-hidden rounded-lg">
                    <Image src={foto.urlThumb} alt={foto.tipo} fill className="object-cover" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </section>
  );
}
