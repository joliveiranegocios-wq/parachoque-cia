import { prisma } from "../../lib/prisma";
import { AtualizarConfiguracaoInput } from "./schema";

const SINGLETON_ID = "default";

export async function obterConfiguracao() {
  const configuracao = await prisma.configuracaoEmpresa.findUnique({ where: { id: SINGLETON_ID } });
  if (configuracao) return configuracao;
  return prisma.configuracaoEmpresa.create({ data: { id: SINGLETON_ID } });
}

export async function atualizarConfiguracao(input: AtualizarConfiguracaoInput) {
  await obterConfiguracao();
  return prisma.configuracaoEmpresa.update({ where: { id: SINGLETON_ID }, data: input });
}
