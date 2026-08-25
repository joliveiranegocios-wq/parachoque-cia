"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Upload, X } from "lucide-react";
import { api } from "@/lib/api";
import { TipoServico } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea, FieldError } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

const schema = z.object({
  nome: z.string().min(2, "Informe o nome completo."),
  email: z.string().email("E-mail inválido.").optional().or(z.literal("")),
  telefone: z.string().min(8, "Informe um telefone válido."),
  marca: z.string().min(1, "Informe a marca."),
  modelo: z.string().min(1, "Informe o modelo."),
  ano: z.string().optional(),
  placa: z.string().min(4, "Informe a placa."),
  descricaoDano: z.string().min(5, "Descreva o dano com mais detalhes."),
  tipoServicoIds: z.array(z.string()).optional().default([]),
});

type FormValues = z.infer<typeof schema>;

const MAX_FOTOS = 5;

export function BudgetForm() {
  const [fotos, setFotos] = useState<File[]>([]);
  const [protocolo, setProtocolo] = useState<string | null>(null);

  const { data: servicos } = useQuery({
    queryKey: ["servicos"],
    queryFn: async () => (await api.get<TipoServico[]>("/servicos")).data,
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { tipoServicoIds: [] } });

  function adicionarFotos(novasFotos: FileList | null) {
    if (!novasFotos) return;
    setFotos((atual) => [...atual, ...Array.from(novasFotos)].slice(0, MAX_FOTOS));
  }

  function removerFoto(index: number) {
    setFotos((atual) => atual.filter((_, i) => i !== index));
  }

  async function onSubmit(values: FormValues) {
    const formData = new FormData();
    formData.append(
      "dados",
      JSON.stringify({
        cliente: { nome: values.nome, email: values.email || undefined, telefone: values.telefone },
        veiculo: { marca: values.marca, modelo: values.modelo, ano: values.ano, placa: values.placa },
        descricaoDano: values.descricaoDano,
        tipoServicoIds: values.tipoServicoIds,
      })
    );
    fotos.forEach((foto) => formData.append("fotos", foto));

    try {
      const res = await api.post("/orcamentos", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setProtocolo(res.data.protocolo);
    } catch {
      alert("Não foi possível enviar sua solicitação. Tente novamente em instantes.");
    }
  }

  if (protocolo) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <CardContent className="py-10">
          <CheckCircle2 className="mx-auto mb-4 h-14 w-14 text-emerald-500" />
          <h2 className="text-xl font-bold text-navy-900">Solicitação recebida!</h2>
          <p className="mt-2 text-navy-600">
            Anote o protocolo abaixo para acompanhar o andamento do seu orçamento.
          </p>
          <p className="mt-4 rounded-lg bg-navy-50 py-3 text-2xl font-mono font-bold tracking-wider text-navy-900">
            {protocolo}
          </p>
          <Link href={`/acompanhar/${protocolo}`}>
            <Button className="mt-6">Acompanhar este orçamento</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="col-span-full mb-1 text-lg font-semibold text-navy-900">Seus dados</legend>
        <div>
          <Label htmlFor="nome">Nome completo</Label>
          <Input id="nome" {...register("nome")} />
          <FieldError>{errors.nome?.message}</FieldError>
        </div>
        <div>
          <Label htmlFor="telefone">Telefone / WhatsApp</Label>
          <Input id="telefone" {...register("telefone")} />
          <FieldError>{errors.telefone?.message}</FieldError>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="email">E-mail (opcional, para receber o orçamento)</Label>
          <Input id="email" type="email" {...register("email")} />
          <FieldError>{errors.email?.message}</FieldError>
        </div>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="col-span-full mb-1 text-lg font-semibold text-navy-900">Dados do veículo</legend>
        <div>
          <Label htmlFor="marca">Marca</Label>
          <Input id="marca" {...register("marca")} />
          <FieldError>{errors.marca?.message}</FieldError>
        </div>
        <div>
          <Label htmlFor="modelo">Modelo</Label>
          <Input id="modelo" {...register("modelo")} />
          <FieldError>{errors.modelo?.message}</FieldError>
        </div>
        <div>
          <Label htmlFor="ano">Ano</Label>
          <Input id="ano" {...register("ano")} />
        </div>
        <div>
          <Label htmlFor="placa">Placa</Label>
          <Input id="placa" {...register("placa")} />
          <FieldError>{errors.placa?.message}</FieldError>
        </div>
      </fieldset>

      {servicos && servicos.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-lg font-semibold text-navy-900">Serviços de interesse (opcional)</legend>
          <Controller
            name="tipoServicoIds"
            control={control}
            render={({ field }) => (
              <div className="grid gap-2 sm:grid-cols-2">
                {servicos.map((servico) => (
                  <label key={servico.id} className="flex items-center gap-2 text-sm text-navy-700">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-navy-300 text-accent-500 focus:ring-accent-400"
                      checked={field.value?.includes(servico.id)}
                      onChange={(e) => {
                        const selecionados = field.value ?? [];
                        field.onChange(
                          e.target.checked
                            ? [...selecionados, servico.id]
                            : selecionados.filter((id) => id !== servico.id)
                        );
                      }}
                    />
                    {servico.nome}
                  </label>
                ))}
              </div>
            )}
          />
        </fieldset>
      )}

      <fieldset>
        <legend className="mb-2 text-lg font-semibold text-navy-900">Descrição do dano</legend>
        <Textarea placeholder="Descreva o que aconteceu e quais danos o veículo apresenta..." {...register("descricaoDano")} />
        <FieldError>{errors.descricaoDano?.message}</FieldError>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-lg font-semibold text-navy-900">
          Fotos do dano (até {MAX_FOTOS})
        </legend>
        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-navy-200 py-8 text-navy-500 hover:border-accent-300">
          <Upload className="h-8 w-8" />
          <span className="text-sm">Clique para selecionar fotos</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={(e) => adicionarFotos(e.target.files)}
          />
        </label>
        {fotos.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {fotos.map((foto, index) => (
              <li key={index} className="flex items-center gap-2 rounded-lg bg-navy-50 px-3 py-1 text-xs text-navy-700">
                {foto.name}
                <button type="button" onClick={() => removerFoto(index)} aria-label="Remover foto">
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </fieldset>

      <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting ? "Enviando..." : "Enviar solicitação de orçamento"}
      </Button>
    </form>
  );
}
