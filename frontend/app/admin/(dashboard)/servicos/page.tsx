"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { TipoServico } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/ui/spinner";

export default function ServicosAdminPage() {
  const queryClient = useQueryClient();
  const { data: servicos, isLoading } = useQuery({
    queryKey: ["servicos-admin"],
    queryFn: async () => (await api.get<TipoServico[]>("/admin/servicos")).data,
  });

  function invalidar() {
    queryClient.invalidateQueries({ queryKey: ["servicos-admin"] });
  }

  async function criar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Captura o elemento do form antes do await (ver clientes/page.tsx).
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    try {
      await api.post("/admin/servicos", { nome: form.get("nome"), descricao: form.get("descricao") });
      formEl.reset();
      toast.success("Serviço cadastrado.");
      invalidar();
    } catch {
      toast.error("Não foi possível cadastrar (nome já existe?).");
    }
  }

  async function alternarAtivo(servico: TipoServico) {
    await api.put(`/admin/servicos/${servico.id}`, { ativo: !servico.ativo });
    invalidar();
  }

  async function remover(id: string) {
    try {
      await api.delete(`/admin/servicos/${id}`);
      invalidar();
    } catch {
      toast.error("Não foi possível remover este serviço.");
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Catálogo de serviços</h1>

      <Card>
        <CardHeader>
          <CardTitle>Novo serviço</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={criar} className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="nome">Nome</Label>
              <Input id="nome" name="nome" required />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="descricao">Descrição</Label>
              <Textarea id="descricao" name="descricao" />
            </div>
            <div className="sm:col-span-3">
              <Button type="submit">
                <Plus className="h-4 w-4" /> Cadastrar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {isLoading ? (
        <LoadingState />
      ) : (
        <Card>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead className="border-b border-navy-100 text-left text-navy-500">
                <tr>
                  <th className="px-4 py-3">Nome</th>
                  <th className="px-4 py-3">Descrição</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {servicos?.map((servico) => (
                  <tr key={servico.id} className="border-b border-navy-50 last:border-0">
                    <td className="px-4 py-3 font-medium text-navy-900">{servico.nome}</td>
                    <td className="px-4 py-3 text-navy-600">{servico.descricao}</td>
                    <td className="px-4 py-3">
                      <Badge className={servico.ativo ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-700"}>
                        {servico.ativo ? "Ativo" : "Inativo"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => alternarAtivo(servico)}>
                          {servico.ativo ? "Desativar" : "Ativar"}
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => remover(servico.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
