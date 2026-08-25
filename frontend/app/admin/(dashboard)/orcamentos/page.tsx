"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { api } from "@/lib/api";
import { Cliente, Orcamento, TipoServico } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/ui/spinner";
import { formatarData, formatoMoeda, STATUS_ORCAMENTO_COR, STATUS_ORCAMENTO_LABEL } from "@/lib/utils";

export default function OrcamentosPage() {
  const [status, setStatus] = useState("");
  const [mostrarForm, setMostrarForm] = useState(false);
  const [tipoServicoIds, setTipoServicoIds] = useState<string[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [modoCliente, setModoCliente] = useState<"novo" | "cadastrado">("cadastrado");
  const [clienteSelecionadoId, setClienteSelecionadoId] = useState("");
  const [modoVeiculo, setModoVeiculo] = useState<"existente" | "novo">("existente");
  const [veiculoSelecionadoId, setVeiculoSelecionadoId] = useState("");
  const queryClient = useQueryClient();
  const router = useRouter();

  const { data: orcamentos, isLoading } = useQuery({
    queryKey: ["orcamentos", status],
    queryFn: async () =>
      (await api.get<Orcamento[]>("/admin/orcamentos", { params: status ? { status } : {} })).data,
  });

  const { data: servicos } = useQuery({
    queryKey: ["servicos-para-orcamento"],
    queryFn: async () => (await api.get<TipoServico[]>("/admin/servicos")).data,
    enabled: mostrarForm,
  });

  const { data: clientes } = useQuery({
    queryKey: ["clientes-para-orcamento"],
    queryFn: async () => (await api.get<Cliente[]>("/admin/clientes")).data,
    enabled: mostrarForm,
  });

  const clienteSelecionado = clientes?.find((c) => c.id === clienteSelecionadoId);

  function alternarServico(id: string) {
    setTipoServicoIds((atual) => (atual.includes(id) ? atual.filter((s) => s !== id) : [...atual, id]));
  }

  function selecionarCliente(id: string) {
    setClienteSelecionadoId(id);
    const cliente = clientes?.find((c) => c.id === id);
    if (cliente?.veiculos && cliente.veiculos.length > 0) {
      setModoVeiculo("existente");
      setVeiculoSelecionadoId(cliente.veiculos[0].id);
    } else {
      setModoVeiculo("novo");
      setVeiculoSelecionadoId("");
    }
  }

  async function criarOrcamento(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Captura o elemento do form antes do await: e.currentTarget é zerado
    // pelo React assim que o evento termina de despachar.
    const formEl = e.currentTarget;
    const form = new FormData(formEl);

    if (modoCliente === "cadastrado" && !clienteSelecionadoId) {
      toast.error("Selecione um cliente cadastrado.");
      return;
    }
    if (modoCliente === "cadastrado" && modoVeiculo === "existente" && !veiculoSelecionadoId) {
      toast.error("Selecione um veículo cadastrado.");
      return;
    }

    setSalvando(true);
    try {
      const res = await api.post<Orcamento>("/admin/orcamentos", {
        ...(modoCliente === "cadastrado"
          ? { clienteId: clienteSelecionadoId }
          : {
              cliente: {
                nome: form.get("nome"),
                telefone: form.get("telefone"),
                email: form.get("email") || undefined,
              },
            }),
        ...(modoCliente === "cadastrado" && modoVeiculo === "existente"
          ? { veiculoId: veiculoSelecionadoId }
          : {
              veiculo: {
                marca: form.get("marca"),
                modelo: form.get("modelo"),
                ano: form.get("ano") || undefined,
                placa: form.get("placa"),
              },
            }),
        descricaoDano: form.get("descricaoDano"),
        tipoServicoIds,
      });
      toast.success(`Orçamento ${res.data.protocolo} criado.`);
      formEl.reset();
      setTipoServicoIds([]);
      setClienteSelecionadoId("");
      setVeiculoSelecionadoId("");
      setModoCliente("cadastrado");
      setModoVeiculo("existente");
      setMostrarForm(false);
      queryClient.invalidateQueries({ queryKey: ["orcamentos"] });
      router.push(`/admin/orcamentos/${res.data.id}`);
    } catch {
      toast.error("Não foi possível criar o orçamento. Confira os dados informados.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-navy-900">Orçamentos</h1>
        <div className="flex flex-wrap items-center gap-3">
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="max-w-xs">
            <option value="">Todos os status</option>
            {Object.entries(STATUS_ORCAMENTO_LABEL).map(([valor, label]) => (
              <option key={valor} value={valor}>
                {label}
              </option>
            ))}
          </Select>
          <Button onClick={() => setMostrarForm((v) => !v)}>
            <Plus className="h-4 w-4" /> Novo orçamento
          </Button>
        </div>
      </div>

      {mostrarForm && (
        <Card>
          <CardHeader>
            <CardTitle>Cadastrar orçamento</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={criarOrcamento} className="space-y-6">
              <fieldset>
                <legend className="mb-2 text-sm font-semibold text-navy-800">Cliente</legend>
                <div className="mb-3 flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={modoCliente === "cadastrado" ? "secondary" : "outline"}
                    onClick={() => setModoCliente("cadastrado")}
                  >
                    Cliente já cadastrado
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={modoCliente === "novo" ? "secondary" : "outline"}
                    onClick={() => setModoCliente("novo")}
                  >
                    Cliente novo
                  </Button>
                </div>

                {modoCliente === "cadastrado" ? (
                  <div>
                    <Label htmlFor="clienteId">Selecione o cliente</Label>
                    <Select
                      id="clienteId"
                      value={clienteSelecionadoId}
                      onChange={(e) => selecionarCliente(e.target.value)}
                    >
                      <option value="">Selecione...</option>
                      {clientes?.map((cliente) => (
                        <option key={cliente.id} value={cliente.id}>
                          {cliente.nome} — {cliente.telefone}
                        </option>
                      ))}
                    </Select>
                    {clientes?.length === 0 && (
                      <p className="mt-1 text-xs text-navy-500">Nenhum cliente cadastrado ainda.</p>
                    )}
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="nome">Nome completo</Label>
                      <Input id="nome" name="nome" required />
                    </div>
                    <div>
                      <Label htmlFor="telefone">Telefone</Label>
                      <Input id="telefone" name="telefone" required />
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor="email">E-mail (opcional)</Label>
                      <Input id="email" name="email" type="email" />
                    </div>
                  </div>
                )}
              </fieldset>

              <fieldset>
                <legend className="mb-2 text-sm font-semibold text-navy-800">Veículo</legend>

                {modoCliente === "cadastrado" && clienteSelecionado && clienteSelecionado.veiculos && clienteSelecionado.veiculos.length > 0 && (
                  <div className="mb-3 flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant={modoVeiculo === "existente" ? "secondary" : "outline"}
                      onClick={() => setModoVeiculo("existente")}
                    >
                      Veículo já cadastrado
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={modoVeiculo === "novo" ? "secondary" : "outline"}
                      onClick={() => setModoVeiculo("novo")}
                    >
                      Novo veículo
                    </Button>
                  </div>
                )}

                {modoCliente === "cadastrado" &&
                modoVeiculo === "existente" &&
                clienteSelecionado?.veiculos &&
                clienteSelecionado.veiculos.length > 0 ? (
                  <div>
                    <Label htmlFor="veiculoId">Selecione o veículo</Label>
                    <Select
                      id="veiculoId"
                      value={veiculoSelecionadoId}
                      onChange={(e) => setVeiculoSelecionadoId(e.target.value)}
                    >
                      {clienteSelecionado.veiculos.map((veiculo) => (
                        <option key={veiculo.id} value={veiculo.id}>
                          {veiculo.marca} {veiculo.modelo} — {veiculo.placa}
                        </option>
                      ))}
                    </Select>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="marca">Marca</Label>
                      <Input id="marca" name="marca" required />
                    </div>
                    <div>
                      <Label htmlFor="modelo">Modelo</Label>
                      <Input id="modelo" name="modelo" required />
                    </div>
                    <div>
                      <Label htmlFor="ano">Ano</Label>
                      <Input id="ano" name="ano" />
                    </div>
                    <div>
                      <Label htmlFor="placa">Placa</Label>
                      <Input id="placa" name="placa" required />
                    </div>
                  </div>
                )}
              </fieldset>

              {servicos && servicos.length > 0 && (
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold text-navy-800">Serviços de interesse (opcional)</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {servicos.map((servico) => (
                      <label key={servico.id} className="flex items-center gap-2 text-sm text-navy-700">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-navy-300 text-accent-500 focus:ring-accent-400"
                          checked={tipoServicoIds.includes(servico.id)}
                          onChange={() => alternarServico(servico.id)}
                        />
                        {servico.nome}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              <div>
                <Label htmlFor="descricaoDano">Descrição do dano</Label>
                <Textarea id="descricaoDano" name="descricaoDano" required />
              </div>

              <Button type="submit" disabled={salvando}>
                {salvando ? "Salvando..." : "Criar orçamento"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <LoadingState />
      ) : (
        <Card>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead className="border-b border-navy-100 text-left text-navy-500">
                <tr>
                  <th className="px-4 py-3">Protocolo</th>
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">Veículo</th>
                  <th className="px-4 py-3">Valor</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Data</th>
                </tr>
              </thead>
              <tbody>
                {orcamentos?.map((orcamento) => (
                  <tr key={orcamento.id} className="border-b border-navy-50 last:border-0 hover:bg-navy-50">
                    <td className="px-4 py-3">
                      <Link href={`/admin/orcamentos/${orcamento.id}`} className="font-mono text-accent-600 hover:underline">
                        {orcamento.protocolo}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{orcamento.cliente.nome}</td>
                    <td className="px-4 py-3">
                      {orcamento.veiculo.marca} {orcamento.veiculo.modelo} — {orcamento.veiculo.placa}
                    </td>
                    <td className="px-4 py-3">{formatoMoeda.format(orcamento.valorPecas + orcamento.valorMaoDeObra)}</td>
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
            {orcamentos?.length === 0 && <p className="p-6 text-center text-navy-500">Nenhum orçamento encontrado.</p>}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
