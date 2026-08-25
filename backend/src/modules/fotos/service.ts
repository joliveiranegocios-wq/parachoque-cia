import { prisma } from "../../lib/prisma";
import { storage } from "../../lib/storage";
import { AppError } from "../../utils/AppError";
import { gerarComparativoAntesDepois, processarEArmazenarImagem } from "../../lib/imageProcessor";
import { registrarAuditoria } from "../../lib/audit";
import { GerarComparativoInput, UploadFotoInput } from "./schema";

export async function listarPorOrcamento(orcamentoId: string) {
  return prisma.foto.findMany({ where: { orcamentoId }, orderBy: { createdAt: "asc" } });
}

export async function uploadFoto(input: UploadFotoInput, arquivo: Express.Multer.File, userId: string) {
  const orcamento = await prisma.orcamento.findUnique({ where: { id: input.orcamentoId } });
  if (!orcamento) throw AppError.notFound("Orçamento");

  const pasta = `orcamentos/${orcamento.id}/${input.tipo.toLowerCase()}`;
  const nomeBase = `${input.tipo.toLowerCase()}-${Date.now()}`;
  const imagem = await processarEArmazenarImagem(arquivo.buffer, pasta, nomeBase);

  const foto = await prisma.foto.create({
    data: {
      orcamentoId: orcamento.id,
      tipo: input.tipo,
      url: imagem.url,
      urlThumb: imagem.urlThumb,
      path: imagem.path,
      userId,
    },
  });

  await registrarAuditoria({
    userId,
    acao: "UPLOAD_FOTO",
    entidade: "Foto",
    entidadeId: foto.id,
    detalhes: `${input.tipo} — orçamento ${orcamento.protocolo}`,
  });

  return foto;
}

export async function removerFoto(id: string) {
  const foto = await prisma.foto.findUnique({ where: { id } });
  if (!foto) throw AppError.notFound("Foto");
  if (foto.path) await storage.remove(foto.path);
  await prisma.foto.delete({ where: { id } });
}

// Monta uma imagem lado a lado (antes | depois) para uso em redes sociais/site.
export async function gerarComparativo(input: GerarComparativoInput): Promise<Buffer> {
  const [fotoAntes, fotoDepois] = await Promise.all([
    prisma.foto.findUnique({ where: { id: input.fotoAntesId } }),
    prisma.foto.findUnique({ where: { id: input.fotoDepoisId } }),
  ]);

  if (!fotoAntes || fotoAntes.orcamentoId !== input.orcamentoId) throw AppError.notFound("Foto 'antes'");
  if (!fotoDepois || fotoDepois.orcamentoId !== input.orcamentoId) throw AppError.notFound("Foto 'depois'");

  const [bufferAntes, bufferDepois] = await Promise.all([
    storage.read(fotoAntes.path),
    storage.read(fotoDepois.path),
  ]);

  return gerarComparativoAntesDepois(bufferAntes, bufferDepois);
}
