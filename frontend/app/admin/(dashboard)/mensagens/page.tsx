"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ContatoMensagem } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/spinner";
import { formatarDataHora } from "@/lib/utils";

export default function MensagensPage() {
  const queryClient = useQueryClient();
  const { data: mensagens, isLoading } = useQuery({
    queryKey: ["mensagens-contato"],
    queryFn: async () => (await api.get<ContatoMensagem[]>("/admin/contato")).data,
  });

  async function marcarComoLida(id: string) {
    await api.patch(`/admin/contato/${id}/lida`);
    queryClient.invalidateQueries({ queryKey: ["mensagens-contato"] });
  }

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Mensagens de contato</h1>
      <div className="space-y-3">
        {mensagens?.map((mensagem) => (
          <Card key={mensagem.id}>
            <CardContent className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-navy-900">{mensagem.nome}</p>
                  {!mensagem.lida && <Badge className="bg-accent-100 text-accent-700">Nova</Badge>}
                </div>
                <p className="text-sm text-navy-500">
                  {mensagem.email} {mensagem.telefone && `· ${mensagem.telefone}`}
                </p>
                <p className="mt-2 text-sm text-navy-800">{mensagem.mensagem}</p>
                <p className="mt-1 text-xs text-navy-400">{formatarDataHora(mensagem.createdAt)}</p>
              </div>
              {!mensagem.lida && (
                <Button size="sm" variant="outline" onClick={() => marcarComoLida(mensagem.id)}>
                  Marcar como lida
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
        {mensagens?.length === 0 && <p className="text-sm text-navy-500">Nenhuma mensagem recebida ainda.</p>}
      </div>
    </div>
  );
}
