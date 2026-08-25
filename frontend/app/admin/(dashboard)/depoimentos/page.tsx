"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Star, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { Depoimento } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/ui/spinner";

export default function DepoimentosPage() {
  const queryClient = useQueryClient();
  const { data: depoimentos, isLoading } = useQuery({
    queryKey: ["depoimentos-admin"],
    queryFn: async () => (await api.get<Depoimento[]>("/admin/depoimentos")).data,
  });

  function invalidar() {
    queryClient.invalidateQueries({ queryKey: ["depoimentos-admin"] });
  }

  async function criar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Captura o elemento do form antes do await (ver clientes/page.tsx).
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    try {
      await api.post("/admin/depoimentos", {
        nomeCliente: form.get("nomeCliente"),
        texto: form.get("texto"),
        nota: Number(form.get("nota")),
      });
      formEl.reset();
      toast.success("Depoimento cadastrado.");
      invalidar();
    } catch {
      toast.error("Não foi possível cadastrar.");
    }
  }

  async function alternarAprovado(depoimento: Depoimento) {
    await api.put(`/admin/depoimentos/${depoimento.id}`, { aprovado: !depoimento.aprovado });
    invalidar();
  }

  async function remover(id: string) {
    await api.delete(`/admin/depoimentos/${id}`);
    invalidar();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Depoimentos</h1>

      <Card>
        <CardHeader>
          <CardTitle>Novo depoimento</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={criar} className="grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <Label htmlFor="nomeCliente">Nome do cliente</Label>
              <Input id="nomeCliente" name="nomeCliente" required />
            </div>
            <div>
              <Label htmlFor="nota">Nota</Label>
              <Select id="nota" name="nota" defaultValue="5">
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} estrela{n > 1 ? "s" : ""}
                  </option>
                ))}
              </Select>
            </div>
            <div className="sm:col-span-4">
              <Label htmlFor="texto">Depoimento</Label>
              <Textarea id="texto" name="texto" required />
            </div>
            <div className="sm:col-span-4">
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
        <div className="grid gap-4 sm:grid-cols-2">
          {depoimentos?.map((depoimento) => (
            <Card key={depoimento.id}>
              <CardContent>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-navy-900">{depoimento.nomeCliente}</p>
                    <div className="flex gap-0.5">
                      {Array.from({ length: depoimento.nota }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-accent-400 text-accent-400" />
                      ))}
                    </div>
                  </div>
                  <Badge className={depoimento.aprovado ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-700"}>
                    {depoimento.aprovado ? "Publicado" : "Pendente"}
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-navy-700">{depoimento.texto}</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => alternarAprovado(depoimento)}>
                    {depoimento.aprovado ? "Despublicar" : "Aprovar e publicar"}
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => remover(depoimento.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
