"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { api } from "@/lib/api";
import { Usuario } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/ui/spinner";

export default function UsuariosPage() {
  const queryClient = useQueryClient();
  const { data: usuarios, isLoading } = useQuery({
    queryKey: ["usuarios"],
    queryFn: async () => (await api.get<Usuario[]>("/admin/usuarios")).data,
  });

  async function criarUsuario(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Captura o elemento do form antes do await (ver clientes/page.tsx).
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    try {
      await api.post("/admin/usuarios", {
        nome: form.get("nome"),
        email: form.get("email"),
        senha: form.get("senha"),
        role: form.get("role"),
      });
      toast.success("Usuário criado.");
      formEl.reset();
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
    } catch {
      toast.error("Não foi possível criar o usuário.");
    }
  }

  async function alternarAtivo(usuario: Usuario) {
    try {
      await api.put(`/admin/usuarios/${usuario.id}`, { ativo: !usuario.ativo });
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
    } catch {
      toast.error("Não foi possível atualizar o usuário.");
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Usuários da equipe</h1>

      <Card>
        <CardHeader>
          <CardTitle>Novo usuário</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={criarUsuario} className="grid gap-4 sm:grid-cols-4">
            <div>
              <Label htmlFor="nome">Nome</Label>
              <Input id="nome" name="nome" required />
            </div>
            <div>
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" name="email" type="email" required />
            </div>
            <div>
              <Label htmlFor="senha">Senha</Label>
              <Input id="senha" name="senha" type="password" minLength={6} required />
            </div>
            <div>
              <Label htmlFor="role">Nível de acesso</Label>
              <Select id="role" name="role" defaultValue="FUNCIONARIO">
                <option value="ADMIN">Administrador</option>
                <option value="GERENTE">Gerente</option>
                <option value="FUNCIONARIO">Funcionário</option>
              </Select>
            </div>
            <div className="sm:col-span-4">
              <Button type="submit">
                <Plus className="h-4 w-4" /> Criar usuário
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
                  <th className="px-4 py-3">E-mail</th>
                  <th className="px-4 py-3">Nível</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {usuarios?.map((usuario) => (
                  <tr key={usuario.id} className="border-b border-navy-50 last:border-0">
                    <td className="px-4 py-3 font-medium text-navy-900">{usuario.nome}</td>
                    <td className="px-4 py-3">{usuario.email}</td>
                    <td className="px-4 py-3">{usuario.role}</td>
                    <td className="px-4 py-3">
                      <Badge className={usuario.ativo === false ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}>
                        {usuario.ativo === false ? "Inativo" : "Ativo"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button size="sm" variant="outline" onClick={() => alternarAtivo(usuario)}>
                        {usuario.ativo === false ? "Reativar" : "Desativar"}
                      </Button>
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
