"use client";

import { useState } from "react";
import Image from "next/image";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Camera, ImageUp, Trash2, Wand2 } from "lucide-react";
import { api } from "@/lib/api";
import { Foto, Orcamento } from "@/lib/types";
import { Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingState } from "@/components/ui/spinner";

export default function FotosPage() {
  const [orcamentoId, setOrcamentoId] = useState("");
  const [tipoUpload, setTipoUpload] = useState<"ANTES" | "DEPOIS">("ANTES");
  const [fotoAntesId, setFotoAntesId] = useState("");
  const [fotoDepoisId, setFotoDepoisId] = useState("");
  const [comparativoUrl, setComparativoUrl] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: orcamentos } = useQuery({
    queryKey: ["orcamentos-para-fotos"],
    queryFn: async () => (await api.get<Orcamento[]>("/admin/orcamentos")).data,
  });

  const { data: fotos, isLoading: carregandoFotos } = useQuery({
    queryKey: ["fotos", orcamentoId],
    queryFn: async () => (await api.get<Foto[]>("/admin/fotos", { params: { orcamentoId } })).data,
    enabled: !!orcamentoId,
  });

  async function enviarFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    if (!arquivo || !orcamentoId) return;

    const formData = new FormData();
    formData.append("foto", arquivo);
    formData.append("orcamentoId", orcamentoId);
    formData.append("tipo", tipoUpload);

    try {
      await api.post("/admin/fotos", formData, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success("Foto enviada.");
      queryClient.invalidateQueries({ queryKey: ["fotos", orcamentoId] });
    } catch {
      toast.error("Não foi possível enviar a foto.");
    } finally {
      e.target.value = "";
    }
  }

  async function removerFoto(id: string) {
    try {
      await api.delete(`/admin/fotos/${id}`);
      queryClient.invalidateQueries({ queryKey: ["fotos", orcamentoId] });
    } catch {
      toast.error("Não foi possível remover a foto.");
    }
  }

  async function gerarComparativo() {
    if (!fotoAntesId || !fotoDepoisId) {
      toast.error("Selecione uma foto de antes e uma de depois.");
      return;
    }
    try {
      const res = await api.post(
        "/admin/fotos/comparativo",
        { orcamentoId, fotoAntesId, fotoDepoisId },
        { responseType: "blob" }
      );
      setComparativoUrl(URL.createObjectURL(res.data));
    } catch {
      toast.error("Não foi possível gerar o comparativo.");
    }
  }

  const fotosAntes = fotos?.filter((f) => f.tipo === "ANTES") ?? [];
  const fotosDepois = fotos?.filter((f) => f.tipo === "DEPOIS") ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Fotos antes/depois</h1>

      <Card>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-navy-800">Orçamento / serviço</label>
            <Select value={orcamentoId} onChange={(e) => setOrcamentoId(e.target.value)}>
              <option value="">Selecione um orçamento</option>
              {orcamentos?.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.protocolo} — {o.cliente.nome} ({o.veiculo.placa})
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-navy-800">Tipo da foto a enviar</label>
            <Select value={tipoUpload} onChange={(e) => setTipoUpload(e.target.value as "ANTES" | "DEPOIS")}>
              <option value="ANTES">Antes</option>
              <option value="DEPOIS">Depois</option>
            </Select>
          </div>

          {orcamentoId && (
            <div className="sm:col-span-2 grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-navy-200 py-6 text-navy-500 hover:border-accent-300">
                <Camera className="h-6 w-6" />
                <span className="text-sm text-center">
                  Tirar foto agora &ldquo;{tipoUpload === "ANTES" ? "Antes" : "Depois"}&rdquo;
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  capture="environment"
                  className="hidden"
                  onChange={enviarFoto}
                />
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-navy-200 py-6 text-navy-500 hover:border-accent-300">
                <ImageUp className="h-6 w-6" />
                <span className="text-sm text-center">
                  Enviar da galeria &ldquo;{tipoUpload === "ANTES" ? "Antes" : "Depois"}&rdquo;
                </span>
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={enviarFoto} />
              </label>
            </div>
          )}
        </CardContent>
      </Card>

      {orcamentoId && (
        <>
          {carregandoFotos ? (
            <LoadingState />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Antes</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-3 gap-2">
                  {fotosAntes.map((foto) => (
                    <FotoThumb key={foto.id} foto={foto} onRemover={() => removerFoto(foto.id)} />
                  ))}
                  {fotosAntes.length === 0 && <p className="text-sm text-navy-500">Nenhuma foto ainda.</p>}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Depois</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-3 gap-2">
                  {fotosDepois.map((foto) => (
                    <FotoThumb key={foto.id} foto={foto} onRemover={() => removerFoto(foto.id)} />
                  ))}
                  {fotosDepois.length === 0 && <p className="text-sm text-navy-500">Nenhuma foto ainda.</p>}
                </CardContent>
              </Card>
            </div>
          )}

          {fotosAntes.length > 0 && fotosDepois.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Gerar imagem comparativa</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Select value={fotoAntesId} onChange={(e) => setFotoAntesId(e.target.value)}>
                    <option value="">Foto "antes"</option>
                    {fotosAntes.map((f) => (
                      <option key={f.id} value={f.id}>
                        {new Date(f.createdAt).toLocaleString("pt-BR")}
                      </option>
                    ))}
                  </Select>
                  <Select value={fotoDepoisId} onChange={(e) => setFotoDepoisId(e.target.value)}>
                    <option value="">Foto "depois"</option>
                    {fotosDepois.map((f) => (
                      <option key={f.id} value={f.id}>
                        {new Date(f.createdAt).toLocaleString("pt-BR")}
                      </option>
                    ))}
                  </Select>
                </div>
                <Button onClick={gerarComparativo}>
                  <Wand2 className="h-4 w-4" /> Gerar comparativo
                </Button>
                {comparativoUrl && (
                  <div className="relative aspect-[2/1] w-full max-w-2xl overflow-hidden rounded-lg border border-navy-100">
                    <Image src={comparativoUrl} alt="Comparativo antes e depois" fill className="object-contain" unoptimized />
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

function FotoThumb({ foto, onRemover }: { foto: Foto; onRemover: () => void }) {
  return (
    <div className="group relative aspect-square overflow-hidden rounded-lg">
      <Image src={foto.urlThumb} alt={foto.tipo} fill className="object-cover" />
      <button
        onClick={onRemover}
        className="absolute right-1 top-1 hidden rounded bg-red-600 p-1 text-white group-hover:block"
        aria-label="Remover foto"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
