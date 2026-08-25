"use client";

import { useState } from "react";
import Image from "next/image";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Facebook, Instagram, Send, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { Foto, Orcamento, Publicacao, SocialAccount } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/ui/spinner";
import { formatarDataHora } from "@/lib/utils";

const STATUS_PUBLICACAO_COR: Record<string, string> = {
  RASCUNHO: "bg-gray-100 text-gray-700",
  AGENDADO: "bg-blue-100 text-blue-700",
  PUBLICANDO: "bg-accent-100 text-accent-700",
  PUBLICADO: "bg-emerald-100 text-emerald-700",
  ERRO: "bg-red-100 text-red-700",
};

export default function RedesSociaisPage() {
  const queryClient = useQueryClient();
  const [orcamentoId, setOrcamentoId] = useState("");
  const [fotoIds, setFotoIds] = useState<string[]>([]);
  const [contaIds, setContaIds] = useState<string[]>([]);
  const [legenda, setLegenda] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [localizacao, setLocalizacao] = useState("");
  const [agendadoPara, setAgendadoPara] = useState("");

  const { data: contas } = useQuery({
    queryKey: ["social-contas"],
    queryFn: async () => (await api.get<SocialAccount[]>("/admin/social/contas")).data,
  });

  const { data: orcamentos } = useQuery({
    queryKey: ["orcamentos-para-social"],
    queryFn: async () => (await api.get<Orcamento[]>("/admin/orcamentos")).data,
  });

  const { data: fotos } = useQuery({
    queryKey: ["fotos-social", orcamentoId],
    queryFn: async () => (await api.get<Foto[]>("/admin/fotos", { params: { orcamentoId } })).data,
    enabled: !!orcamentoId,
  });

  const { data: publicacoes, isLoading: carregandoPublicacoes } = useQuery({
    queryKey: ["publicacoes"],
    queryFn: async () => (await api.get<Publicacao[]>("/admin/social/publicacoes")).data,
  });

  async function conectarFacebook() {
    try {
      const res = await api.get<{ url: string }>("/admin/social/facebook/connect");
      window.location.href = res.data.url;
    } catch {
      toast.error("Configure FACEBOOK_APP_ID/SECRET no .env do backend antes de conectar.");
    }
  }

  function alternarFoto(id: string) {
    setFotoIds((atual) => (atual.includes(id) ? atual.filter((f) => f !== id) : [...atual, id]));
  }

  function alternarConta(id: string) {
    setContaIds((atual) => (atual.includes(id) ? atual.filter((c) => c !== id) : [...atual, id]));
  }

  async function salvarPublicacao(salvarComoRascunho: boolean) {
    if (fotoIds.length === 0 || contaIds.length === 0 || !legenda) {
      toast.error("Selecione ao menos uma foto, uma conta e escreva a legenda.");
      return;
    }
    try {
      await api.post("/admin/social/publicacoes", {
        legenda,
        hashtags,
        localizacao,
        agendadoPara: agendadoPara ? new Date(agendadoPara).toISOString() : undefined,
        fotoIds,
        socialAccountIds: contaIds,
        salvarComoRascunho,
      });
      toast.success(salvarComoRascunho ? "Rascunho salvo." : "Publicação agendada/criada.");
      setLegenda("");
      setHashtags("");
      setLocalizacao("");
      setAgendadoPara("");
      setFotoIds([]);
      setContaIds([]);
      queryClient.invalidateQueries({ queryKey: ["publicacoes"] });
    } catch {
      toast.error("Não foi possível salvar a publicação.");
    }
  }

  async function publicarAgora(id: string) {
    try {
      await api.post(`/admin/social/publicacoes/${id}/publicar`);
      toast.success("Publicação enviada.");
      queryClient.invalidateQueries({ queryKey: ["publicacoes"] });
    } catch {
      toast.error("Falha ao publicar — verifique os logs da publicação.");
      queryClient.invalidateQueries({ queryKey: ["publicacoes"] });
    }
  }

  async function removerPublicacao(id: string) {
    try {
      await api.delete(`/admin/social/publicacoes/${id}`);
      queryClient.invalidateQueries({ queryKey: ["publicacoes"] });
    } catch {
      toast.error("Não foi possível remover.");
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Redes sociais</h1>

      <Card>
        <CardHeader>
          <CardTitle>Contas conectadas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {contas?.map((conta) => (
              <Badge key={conta.id} className="flex items-center gap-1.5 bg-navy-100 px-3 py-1.5 text-navy-800">
                {conta.plataforma === "FACEBOOK" ? <Facebook className="h-3.5 w-3.5" /> : <Instagram className="h-3.5 w-3.5" />}
                {conta.nomeConta}
              </Badge>
            ))}
            {contas?.length === 0 && <p className="text-sm text-navy-500">Nenhuma conta conectada ainda.</p>}
          </div>
          <Button variant="outline" onClick={conectarFacebook}>
            <Facebook className="h-4 w-4" /> Conectar Facebook / Instagram
          </Button>
          <p className="text-xs text-navy-400">
            Requer um Facebook App configurado (FACEBOOK_APP_ID/FACEBOOK_APP_SECRET) no .env do backend. Veja o README.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Nova publicação</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Orçamento / serviço (para escolher as fotos)</Label>
            <Select
              value={orcamentoId}
              onChange={(e) => {
                setOrcamentoId(e.target.value);
                setFotoIds([]);
              }}
            >
              <option value="">Selecione um orçamento</option>
              {orcamentos?.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.protocolo} — {o.cliente.nome} ({o.veiculo.placa})
                </option>
              ))}
            </Select>
          </div>

          {fotos && fotos.length > 0 && (
            <div>
              <Label>Fotos</Label>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {fotos.map((foto) => (
                  <button
                    key={foto.id}
                    type="button"
                    onClick={() => alternarFoto(foto.id)}
                    className={`relative aspect-square overflow-hidden rounded-lg ring-2 ${
                      fotoIds.includes(foto.id) ? "ring-accent-500" : "ring-transparent"
                    }`}
                  >
                    <Image src={foto.urlThumb} alt={foto.tipo} fill className="object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <Label>Contas de destino</Label>
            <div className="flex flex-wrap gap-2">
              {contas?.map((conta) => (
                <label key={conta.id} className="flex items-center gap-2 rounded-lg border border-navy-200 px-3 py-1.5 text-sm">
                  <input type="checkbox" checked={contaIds.includes(conta.id)} onChange={() => alternarConta(conta.id)} />
                  {conta.nomeConta}
                </label>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="legenda">Legenda</Label>
            <Textarea id="legenda" value={legenda} onChange={(e) => setLegenda(e.target.value)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="hashtags">Hashtags</Label>
              <Input id="hashtags" placeholder="#funilaria #campinas" value={hashtags} onChange={(e) => setHashtags(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="localizacao">Localização</Label>
              <Input id="localizacao" value={localizacao} onChange={(e) => setLocalizacao(e.target.value)} />
            </div>
          </div>
          <div>
            <Label htmlFor="agendadoPara">Agendar para (opcional — deixe em branco para publicar manualmente depois)</Label>
            <Input id="agendadoPara" type="datetime-local" value={agendadoPara} onChange={(e) => setAgendadoPara(e.target.value)} />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => salvarPublicacao(true)}>
              Salvar rascunho
            </Button>
            <Button onClick={() => salvarPublicacao(false)}>
              <Send className="h-4 w-4" /> {agendadoPara ? "Agendar publicação" : "Salvar para publicar"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Histórico de publicações</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {carregandoPublicacoes && <LoadingState />}
          {publicacoes?.map((publicacao) => (
            <div key={publicacao.id} className="rounded-lg border border-navy-100 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge className={STATUS_PUBLICACAO_COR[publicacao.status]}>{publicacao.status}</Badge>
                <div className="flex gap-2">
                  {(publicacao.status === "RASCUNHO" || publicacao.status === "ERRO") && (
                    <Button size="sm" onClick={() => publicarAgora(publicacao.id)}>
                      Publicar agora
                    </Button>
                  )}
                  {publicacao.status !== "PUBLICADO" && (
                    <Button size="sm" variant="danger" onClick={() => removerPublicacao(publicacao.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
              <p className="mt-2 text-sm text-navy-800">{publicacao.legenda}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {publicacao.plataformas.map((p, i) => (
                  <Badge key={i} className="bg-navy-100 text-navy-700">
                    {p.socialAccount.nomeConta}
                  </Badge>
                ))}
              </div>
              {publicacao.logs.length > 0 && (
                <ul className="mt-2 space-y-1 text-xs text-navy-500">
                  {publicacao.logs.map((log, i) => (
                    <li key={i} className={log.sucesso ? "text-emerald-600" : "text-red-600"}>
                      [{log.plataforma}] {log.mensagem} — {formatarDataHora(log.createdAt)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          {publicacoes?.length === 0 && <p className="text-sm text-navy-500">Nenhuma publicação ainda.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
