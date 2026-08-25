import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const SERVICOS_INICIAIS = [
  {
    nome: "Recuperação de Para-choques",
    slug: "recuperacao-de-para-choques",
    ordem: 1,
    descricao: "Reparo e recuperação de para-choques trincados, amassados ou arranhados, com acabamento de fábrica.",
  },
  { nome: "Funilaria", slug: "funilaria", ordem: 2, descricao: "Reparo de amassados, para-choques e lataria." },
  { nome: "Pintura Automotiva", slug: "pintura-automotiva", ordem: 3, descricao: "Pintura completa ou de retoque com acabamento de fábrica." },
  { nome: "Polimento", slug: "polimento", ordem: 4, descricao: "Remoção de riscos e recuperação do brilho da pintura." },
  { nome: "Vitrificação", slug: "vitrificacao", ordem: 5, descricao: "Proteção de pintura com vitrificação cerâmica." },
];

async function main() {
  console.log("Aplicando seed...");

  for (const servico of SERVICOS_INICIAIS) {
    await prisma.tipoServico.upsert({
      where: { slug: servico.slug },
      update: {},
      create: servico,
    });
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@parachoqueecia.com.br";
  const adminSenha = process.env.SEED_ADMIN_SENHA ?? "mude-esta-senha";
  const adminNome = process.env.SEED_ADMIN_NOME ?? "Administrador";

  const senhaHash = await bcrypt.hash(adminSenha, 12);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: { nome: adminNome, email: adminEmail, senhaHash, role: "ADMIN" },
  });

  await prisma.configuracaoEmpresa.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      nome: "Parachoque & Cia",
      telefone: "(19) 0000-0000",
      whatsapp: "5519999999999",
      email: adminEmail,
      endereco: "Campinas/SP",
      horarioFuncionamento: "Segunda a sexta, 8h às 18h | Sábado, 8h às 12h",
    },
  });

  console.log(`Seed concluído. Usuário admin: ${adminEmail} (troque a senha após o primeiro login).`);
}

main()
  .catch((erro) => {
    console.error(erro);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
