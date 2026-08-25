import { prisma } from "../../lib/prisma";
import { enviarEmail } from "../../lib/mailer";
import { env } from "../../config/env";
import { CriarContatoInput } from "./schema";

export async function criarContato(input: CriarContatoInput) {
  const contato = await prisma.contatoMensagem.create({ data: input });

  await enviarEmail({
    to: env.SUPPORT_EMAIL,
    subject: `Nova mensagem de contato — ${input.nome}`,
    html: `<p><strong>Nome:</strong> ${input.nome}</p><p><strong>E-mail:</strong> ${input.email}</p><p><strong>Telefone:</strong> ${input.telefone ?? "-"}</p><p><strong>Mensagem:</strong><br/>${input.mensagem}</p>`,
  });

  return contato;
}

export function listarContatos(apenasNaoLidas?: boolean) {
  return prisma.contatoMensagem.findMany({
    where: apenasNaoLidas ? { lida: false } : undefined,
    orderBy: { createdAt: "desc" },
  });
}

export function marcarComoLida(id: string) {
  return prisma.contatoMensagem.update({ where: { id }, data: { lida: true } });
}
