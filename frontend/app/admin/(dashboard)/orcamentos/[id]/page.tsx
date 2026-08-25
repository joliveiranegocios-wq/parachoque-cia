"use client";

import { useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Download, Mail, Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { Orcamento } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/ui/spinner";
import { formatarData, formatarDataHora, formatoMoeda, STATUS_ORCAMENTO_COR, STATUS_ORCAMENTO_LABEL } from "@/lib/utils";

export default function OrcamentoDetalhePage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [observacaoStatus, setObservacaoStatus] = useState("");

  const { data: orcamento, isLoading } = useQuery({
    queryKey: ["orcamento", id],
    queryFn: async () => (await api.get<Orcamento>(`/admin/orcamentos/${id}`)).data,
  });

  function invalidar() {
    queryClient.invalidateQueries({ queryKey: ["orcamento", id] });
    queryClient.invalidateQueries({ queryKey: ["orcamentos"] });
  }

  async function mudarStatus(novoStatus: string) {
    try {
      await api.patch(`/admin/orcamentos/${id}/status`, { status: novoStatus, observacao: observacaoStatus || undefined });
      toast.success("Status atualizado.");
      setObservacaoStatus("");
      invalidar();
    } catch {
      toast.error("Não foi possível atualizar o status.");
    }
  }

  async function salvarValores(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      await api.patch(`/admin/orcamentos/${id}/valores`, {
        valorPecas: Number(form.get("valorPecas")) || 0,
        valorMaoDeObra: Number(form.get("valorMaoDeObra")) || 0,
        prazoEstimadoDias: form.get("prazoEstimadoDias") ? Number(form.get("prazoEstimadoDias")) : undefined,
        observacoesInternas: form.get("observacoesInternas") || undefined,
      });
      toast.success("Valores atualizados.");
      invalidar();
    } catch {
      toast.error("Não foi possível salvar os valores.");
    }
  }

  async function adicionarItem(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Captura o elemento do form antes do await (ver clientes/page.tsx).
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    try {
      await api.post(`/admin/orcamentos/${id}/itens`, {
        descricao: form.get("descricao"),
        valor: Number(form.get("valor")),
        tipo: form.get("tipo"),
      });
      formEl.reset();
      invalidar();
    } catch {
      toast.error("Não foi possível adicionar o item.");
    }
  }

  async function removerItem(itemId: string) {
    try {
      await api.delete(`/admin/orcamentos/${id}/itens/${itemId}`);
      invalidar();
    } catch {
      toast.error("Não foi possível remover o item.");
    }
  }

  async function baixarPdf() {
    try {
      // O link de download precisa do access token (que vive só em memória,
      // nunca em cookie), então não dá pra usar um <a href> simples — ele
      // não carrega o header Authorization. Buscamos o PDF autenticado via
      // axios e disparamos o download a partir do blob recebido.
      const res = await api.get(`/admin/orcamentos/${id}/pdf`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = `orcamento-${orcamento?.protocolo ?? id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Não foi possível baixar o PDF.");
    }
  }

  async function enviarEmail() {
    try {
      await api.post(`/admin/orcamentos/${id}/enviar-email`);
      toast.success("Orçamento enviado por e-mail.");
    } catch {
      toast.error("Não foi possível enviar o e-mail (verifique se o cliente possui e-mail cadastrado).");
    }
  }

  if (isLoading || !orcamento) return <LoadingState label="Carregando orçamento..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-navy-500">Protocolo</p>
          <h1 className="font-mono text-2xl font-bold text-navy-900">{orcamento.protocolo}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={baixarPdf}>
            <Download className="h-4 w-4" /> Baixar PDF
          </Button>
          <Button variant="outline" onClick={enviarEmail}>
            <Mail className="h-4 w-4" /> Enviar por e-mail
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Cliente e veículo</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 text-sm">
              <div>
                <p className="text-navy-500">Cliente</p>
                <p className="font-medium text-navy-900">{orcamento.cliente.nome}</p>
                <p className="text-navy-600">{orcamento.cliente.telefone}</p>
                {orcamento.cliente.email && <p className="text-navy-600">{orcamento.cliente.email}</p>}
              </div>
              <div>
                <p className="text-navy-500">Veículo</p>
                <p className="font-medium text-navy-900">
                  {orcamento.veiculo.marca} {orcamento.veiculo.modelo} {orcamento.veiculo.ano ?? ""}
                </p>
                <p className="text-navy-600">Placa {orcamento.veiculo.placa}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-navy-500">Descrição do dano</p>
                <p className="text-navy-800">{orcamento.descricaoDano}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Itens do orçamento</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="divide-y divide-navy-100">
                {orcamento.itens.map((item) => (
                  <li key={item.id} className="flex items-center justify-between py-2 text-sm">
                    <span>
                      <Badge className="mr-2 bg-navy-100 text-navy-700">
                        {item.tipo === "PECA" ? "Peça" : "Mão de obra"}
                      </Badge>
                      {item.descricao}
                    </span>
                    <span className="flex items-center gap-3">
                      {formatoMoeda.format(item.valor)}
                      <button onClick={() => removerItem(item.id)} aria-label="Remover item">
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </button>
                    </span>
                  </li>
                ))}
                {orcamento.itens.length === 0 && <p className="py-2 text-sm text-navy-500">Nenhum item adicionado.</p>}
              </ul>

              <form onSubmit={adicionarItem} className="grid gap-2 sm:grid-cols-4">
                <Input name="descricao" placeholder="Descrição" required className="sm:col-span-2" />
                <Input name="valor" type="number" step="0.01" min="0" placeholder="Valor" required />
                <Select name="tipo" defaultValue="PECA">
                  <option value="PECA">Peça</option>
                  <option value="MAO_DE_OBRA">Mão de obra</option>
                </Select>
                <Button type="submit" size="sm" className="sm:col-span-4 sm:w-fit">
                  <Plus className="h-4 w-4" /> Adicionar item
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Valores e prazo</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={salvarValores} className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="valorPecas">Peças (R$)</Label>
                  <Input id="valorPecas" name="valorPecas" type="number" step="0.01" defaultValue={orcamento.valorPecas} />
                </div>
                <div>
                  <Label htmlFor="valorMaoDeObra">Mão de obra (R$)</Label>
                  <Input id="valorMaoDeObra" name="valorMaoDeObra" type="number" step="0.01" defaultValue={orcamento.valorMaoDeObra} />
                </div>
                <div>
                  <Label htmlFor="prazoEstimadoDias">Prazo estimado (dias)</Label>
                  <Input id="prazoEstimadoDias" name="prazoEstimadoDias" type="number" defaultValue={orcamento.prazoEstimadoDias ?? ""} />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="observacoesInternas">Observações internas</Label>
                  <Textarea id="observacoesInternas" name="observacoesInternas" defaultValue={orcamento.observacoesInternas ?? ""} />
                </div>
                <Button type="submit" className="sm:w-fit">Salvar valores</Button>
              </form>
            </CardContent>
          </Card>

          {orcamento.anexos.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Fotos enviadas pelo cliente</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {orcamento.anexos.map((anexo) => (
                  <a key={anexo.id} href={anexo.url} target="_blank" rel="noopener noreferrer" className="relative aspect-square overflow-hidden rounded-lg">
                    <Image src={anexo.url} alt="Anexo" fill className="object-cover" />
                  </a>
                ))}
              </CardContent>
            </Card>
          )}

          {orcamento.fotos.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Fotos antes/depois</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {orcamento.fotos.map((foto) => (
                  <div key={foto.id} className="relative aspect-square overflow-hidden rounded-lg">
                    <Image src={foto.urlThumb} alt={foto.tipo} fill className="object-cover" />
                    <span className="absolute left-1 top-1 rounded bg-navy-900/80 px-1.5 py-0.5 text-[10px] text-white">
                      {foto.tipo}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Badge className={STATUS_ORCAMENTO_COR[orcamento.status]}>
                {STATUS_ORCAMENTO_LABEL[orcamento.status] ?? orcamento.status}
              </Badge>
              <Textarea
                placeholder="Observação (opcional)"
                value={observacaoStatus}
                onChange={(e) => setObservacaoStatus(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(STATUS_ORCAMENTO_LABEL).map(([valor, label]) => (
                  <Button
                    key={valor}
                    variant={valor === orcamento.status ? "secondary" : "outline"}
                    size="sm"
                    onClick={() => mudarStatus(valor)}
                    disabled={valor === orcamento.status}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Histórico</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3 border-l-2 border-navy-100 pl-4 text-sm">
                {orcamento.historico.map((evento) => (
                  <li key={evento.id}>
                    <p className="font-medium text-navy-900">{STATUS_ORCAMENTO_LABEL[evento.statusNovo] ?? evento.statusNovo}</p>
                    {evento.observacao && <p className="text-navy-600">{evento.observacao}</p>}
                    <p className="text-xs text-navy-400">{formatarDataHora(evento.createdAt)}</p>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <p className="text-xs text-navy-400">Solicitado em {formatarData(orcamento.createdAt)}</p>
        </div>
      </div>
    </div>
  );
}
