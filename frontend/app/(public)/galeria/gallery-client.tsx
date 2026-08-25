"use client";

import { useState } from "react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ItemGaleria, TipoServico } from "@/lib/types";
import { LoadingState } from "@/components/ui/spinner";
import { Select } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export function GalleryClient() {
  const [servicoSlug, setServicoSlug] = useState("");

  const { data: servicos } = useQuery({
    queryKey: ["servicos"],
    queryFn: async () => (await api.get<TipoServico[]>("/servicos")).data,
  });

  const { data: galeria, isLoading } = useQuery({
    queryKey: ["galeria", servicoSlug],
    queryFn: async () =>
      (await api.get<ItemGaleria[]>("/galeria", { params: servicoSlug ? { servico: servicoSlug } : {} })).data,
  });

  return (
    <div>
      <div className="mb-8 max-w-xs">
        <Select value={servicoSlug} onChange={(e) => setServicoSlug(e.target.value)}>
          <option value="">Todos os serviços</option>
          {servicos?.map((s) => (
            <option key={s.id} value={s.slug}>
              {s.nome}
            </option>
          ))}
        </Select>
      </div>

      {isLoading && <LoadingState label="Carregando galeria..." />}

      {galeria && galeria.length === 0 && (
        <p className="py-10 text-center text-navy-500">Nenhum trabalho encontrado para este filtro ainda.</p>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {galeria?.map((item) => (
          <Card key={item.id} className="overflow-hidden">
            <div className="grid grid-cols-2">
              <div className="relative aspect-square">
                <Image src={item.fotoAntes} alt="Antes" fill className="object-cover" />
                <span className="absolute left-2 top-2 rounded bg-navy-900/80 px-2 py-0.5 text-xs text-white">Antes</span>
              </div>
              <div className="relative aspect-square">
                <Image src={item.fotoDepois} alt="Depois" fill className="object-cover" />
                <span className="absolute left-2 top-2 rounded bg-accent-500/90 px-2 py-0.5 text-xs text-white">Depois</span>
              </div>
            </div>
            <div className="p-3">
              <p className="text-sm font-medium text-navy-900">
                {item.veiculo.marca} {item.veiculo.modelo}
              </p>
              <p className="text-xs text-navy-500">{item.servicos.join(", ")}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
