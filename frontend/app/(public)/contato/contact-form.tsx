"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea, FieldError } from "@/components/ui/input";

const schema = z.object({
  nome: z.string().min(2, "Informe seu nome."),
  email: z.string().email("E-mail inválido."),
  telefone: z.string().optional(),
  mensagem: z.string().min(5, "Escreva sua mensagem."),
});

type FormValues = z.infer<typeof schema>;

export function ContactForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    try {
      await api.post("/contato", values);
      toast.success("Mensagem enviada! Em breve entraremos em contato.");
      reset();
    } catch {
      toast.error("Não foi possível enviar sua mensagem. Tente novamente.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="nome">Nome</Label>
        <Input id="nome" {...register("nome")} />
        <FieldError>{errors.nome?.message}</FieldError>
      </div>
      <div>
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" type="email" {...register("email")} />
        <FieldError>{errors.email?.message}</FieldError>
      </div>
      <div>
        <Label htmlFor="telefone">Telefone (opcional)</Label>
        <Input id="telefone" {...register("telefone")} />
      </div>
      <div>
        <Label htmlFor="mensagem">Mensagem</Label>
        <Textarea id="mensagem" {...register("mensagem")} />
        <FieldError>{errors.mensagem?.message}</FieldError>
      </div>
      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting ? "Enviando..." : "Enviar mensagem"}
      </Button>
    </form>
  );
}
