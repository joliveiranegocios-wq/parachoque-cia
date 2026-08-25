"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { ConfiguracaoEmpresa } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingState } from "@/components/ui/spinner";

export default function ConfiguracoesPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["configuracao-admin"],
    queryFn: async () => (await api.get<ConfiguracaoEmpresa>("/configuracao")).data,
  });

  const [form, setForm] = useState<ConfiguracaoEmpresa | null>(null);

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    try {
      await api.put("/admin/configuracao", form);
      toast.success("Configurações salvas.");
      queryClient.invalidateQueries({ queryKey: ["configuracao-admin"] });
      queryClient.invalidateQueries({ queryKey: ["configuracao"] });
    } catch {
      toast.error("Não foi possível salvar.");
    }
  }

  if (isLoading || !form) return <LoadingState />;

  const campo = (chave: keyof ConfiguracaoEmpresa, label: string) => (
    <div>
      <Label htmlFor={chave}>{label}</Label>
      <Input
        id={chave}
        value={form[chave] ?? ""}
        onChange={(e) => setForm({ ...form, [chave]: e.target.value })}
      />
    </div>
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Configurações da empresa</h1>
      <Card>
        <CardHeader>
          <CardTitle>Dados institucionais</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={salvar} className="grid gap-4 sm:grid-cols-2">
            {campo("nome", "Nome da empresa")}
            {campo("telefone", "Telefone")}
            {campo("whatsapp", "WhatsApp (só números, com DDI)")}
            {campo("email", "E-mail")}
            <div className="sm:col-span-2">{campo("endereco", "Endereço")}</div>
            <div className="sm:col-span-2">{campo("horarioFuncionamento", "Horário de funcionamento")}</div>
            {campo("facebookUrl", "URL do Facebook")}
            {campo("instagramUrl", "URL do Instagram")}
            <div className="sm:col-span-2">
              <Button type="submit">Salvar</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
