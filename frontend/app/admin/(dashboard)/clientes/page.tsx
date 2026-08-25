"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Plus, Search, X } from "lucide-react";
import { api } from "@/lib/api";
import { Cliente } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingState } from "@/components/ui/spinner";

export default function ClientesPage() {
  const [busca, setBusca] = useState("");
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: clientes, isLoading } = useQuery({
    queryKey: ["clientes", busca],
    queryFn: async () => (await api.get<Cliente[]>("/admin/clientes", { params: { busca } })).data,
  });

  async function criarCliente(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Captura o elemento do form antes do await: o React zera e.currentTarget
    // assim que o evento termina de despachar, então usá-lo depois do await
    // (ex: no .reset()) lançaria um erro mesmo com o cadastro já salvo.
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    try {
      await api.post("/admin/clientes", {
        nome: form.get("nome"),
        email: form.get("email") || undefined,
        telefone: form.get("telefone"),
      });
      toast.success("Cliente cadastrado.");
      setMostrarForm(false);
      formEl.reset();
      queryClient.invalidateQueries({ queryKey: ["clientes"] });
    } catch {
      toast.error("Não foi possível cadastrar o cliente.");
    }
  }

  async function salvarEdicao(e: React.FormEvent<HTMLFormElement>, clienteId: string) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    try {
      await api.put(`/admin/clientes/${clienteId}`, {
        nome: form.get("nome"),
        email: form.get("email") || undefined,
        telefone: form.get("telefone"),
      });
      toast.success("Cliente atualizado.");
      setEditandoId(null);
      queryClient.invalidateQueries({ queryKey: ["clientes"] });
    } catch {
      toast.error("Não foi possível atualizar o cliente.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-navy-900">Clientes</h1>
        <Button
          onClick={() => {
            setMostrarForm((v) => !v);
            setEditandoId(null);
          }}
        >
          <Plus className="h-4 w-4" /> Novo cliente
        </Button>
      </div>

      {mostrarForm && (
        <Card>
          <CardHeader>
            <CardTitle>Cadastrar cliente</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={criarCliente} className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="nome">Nome</Label>
                <Input id="nome" name="nome" required />
              </div>
              <div>
                <Label htmlFor="telefone">Telefone</Label>
                <Input id="telefone" name="telefone" required />
              </div>
              <div>
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" name="email" type="email" />
              </div>
              <div className="sm:col-span-3">
                <Button type="submit">Salvar</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
        <Input placeholder="Buscar por nome, telefone ou e-mail" className="pl-9" value={busca} onChange={(e) => setBusca(e.target.value)} />
      </div>

      {isLoading ? (
        <LoadingState />
      ) : (
        <Card>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead className="border-b border-navy-100 text-left text-navy-500">
                <tr>
                  <th className="px-4 py-3">Nome</th>
                  <th className="px-4 py-3">Telefone</th>
                  <th className="px-4 py-3">E-mail</th>
                  <th className="px-4 py-3">Veículos</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {clientes?.map((cliente) =>
                  editandoId === cliente.id ? (
                    <tr key={cliente.id} className="border-b border-navy-50 bg-navy-50 last:border-0">
                      <td colSpan={5} className="px-4 py-3">
                        <form
                          onSubmit={(e) => salvarEdicao(e, cliente.id)}
                          className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto_auto] sm:items-end"
                        >
                          <div>
                            <Label htmlFor={`nome-${cliente.id}`}>Nome</Label>
                            <Input id={`nome-${cliente.id}`} name="nome" defaultValue={cliente.nome} required />
                          </div>
                          <div>
                            <Label htmlFor={`telefone-${cliente.id}`}>Telefone</Label>
                            <Input id={`telefone-${cliente.id}`} name="telefone" defaultValue={cliente.telefone} required />
                          </div>
                          <div>
                            <Label htmlFor={`email-${cliente.id}`}>E-mail</Label>
                            <Input id={`email-${cliente.id}`} name="email" type="email" defaultValue={cliente.email ?? ""} />
                          </div>
                          <Button type="submit" size="sm">
                            Salvar
                          </Button>
                          <Button type="button" size="sm" variant="outline" onClick={() => setEditandoId(null)}>
                            <X className="h-4 w-4" />
                          </Button>
                        </form>
                      </td>
                    </tr>
                  ) : (
                    <tr key={cliente.id} className="border-b border-navy-50 last:border-0 hover:bg-navy-50">
                      <td className="px-4 py-3 font-medium text-navy-900">{cliente.nome}</td>
                      <td className="px-4 py-3">{cliente.telefone}</td>
                      <td className="px-4 py-3">{cliente.email ?? "-"}</td>
                      <td className="px-4 py-3">{cliente.veiculos?.map((v) => v.placa).join(", ") || "-"}</td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditandoId(cliente.id);
                            setMostrarForm(false);
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" /> Editar
                        </Button>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
            {clientes?.length === 0 && <p className="p-6 text-center text-navy-500">Nenhum cliente encontrado.</p>}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
