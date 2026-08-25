import path from "path";
import PDFDocument from "pdfkit";
import { env } from "../config/env";

export interface OrcamentoParaPdf {
  protocolo: string;
  createdAt: Date;
  descricaoDano: string;
  status: string;
  prazoEstimadoDias: number | null;
  valorPecas: number;
  valorMaoDeObra: number;
  cliente: { nome: string; telefone: string; email: string | null };
  veiculo: { marca: string; modelo: string; ano: string | null; placa: string };
  itens: { descricao: string; valor: number; tipo: string }[];
  empresa?: { telefone: string; whatsapp: string; endereco: string };
}

const formatoMoeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const LOGO_PATH = path.resolve(__dirname, "..", "..", "assets", "logo.png");

// Paleta alinhada ao site (ver frontend/tailwind.config.ts).
const COR = {
  navy900: "#0c1626",
  navy800: "#14253c",
  navy700: "#1c3454",
  navy500: "#345a8c",
  navy300: "#7f9dc9",
  navy100: "#d7e0ee",
  navy50: "#eef2f9",
  cinza: "#5b6b82",
  branco: "#ffffff",
  accent500: "#f5610f",
  accent100: "#ffe4d1",
  sucesso: "#059669",
  alerta: "#dc2626",
};

const STATUS_LABEL: Record<string, string> = {
  PENDENTE: "Pendente",
  EM_ANALISE: "Em análise",
  APROVADO: "Aprovado",
  RECUSADO: "Recusado",
  EM_EXECUCAO: "Em execução",
  FINALIZADO: "Finalizado",
};

const STATUS_COR: Record<string, string> = {
  PENDENTE: COR.cinza,
  EM_ANALISE: COR.navy500,
  APROVADO: COR.sucesso,
  RECUSADO: COR.alerta,
  EM_EXECUCAO: COR.accent500,
  FINALIZADO: COR.navy800,
};

const MARGEM = 40;

// Gera o PDF do orçamento formal enviado ao cliente por e-mail/WhatsApp.
// Layout desenhado manualmente (sem depender do fluxo automático do
// pdfkit) para ter controle visual: faixa de cabeçalho com a marca,
// cartões de cliente/veículo, tabela de itens e resumo de valores.
export function gerarPdfOrcamento(orcamento: OrcamentoParaPdf): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 0 });
    const chunks: Buffer[] = [];
    const larguraPagina = doc.page.width;
    const larguraUtil = larguraPagina - MARGEM * 2;

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    let y = desenharCabecalho(doc, orcamento, larguraPagina);
    y = desenharClienteVeiculo(doc, orcamento, y, larguraUtil);
    y = desenharDescricao(doc, orcamento, y, larguraUtil);
    y = garantirEspaco(doc, y, 80);
    y = desenharTabelaItens(doc, orcamento, y, larguraUtil);
    y = garantirEspaco(doc, y, 110);
    y = desenharResumoValores(doc, orcamento, y, larguraUtil);
    desenharRodape(doc, orcamento);

    doc.end();
  });
}

function garantirEspaco(doc: PDFKit.PDFDocument, y: number, alturaNecessaria: number): number {
  const limite = doc.page.height - 70;
  if (y + alturaNecessaria > limite) {
    doc.addPage();
    return MARGEM;
  }
  return y;
}

function desenharCabecalho(doc: PDFKit.PDFDocument, orcamento: OrcamentoParaPdf, larguraPagina: number): number {
  const alturaFaixa = 100;
  doc.rect(0, 0, larguraPagina, alturaFaixa).fill(COR.navy900);

  try {
    doc.image(LOGO_PATH, MARGEM, 26, { width: 48, height: 48 });
  } catch {
    // Segue sem logo se o arquivo não existir (não deve impedir a geração do PDF).
  }

  doc
    .fillColor(COR.branco)
    .font("Helvetica-Bold")
    .fontSize(18)
    .text(env.APP_NAME, MARGEM + 60, 34);
  doc
    .fillColor(COR.navy300)
    .font("Helvetica")
    .fontSize(9)
    .text("Funilaria, pintura e recuperação de para-choques", MARGEM + 60, 56, { width: 210 });

  const larguraDireita = 220;
  const xDireita = larguraPagina - MARGEM - larguraDireita;
  doc
    .fillColor(COR.navy300)
    .font("Helvetica")
    .fontSize(9)
    .text("ORÇAMENTO", xDireita, 30, { width: larguraDireita, align: "right" });
  doc
    .fillColor(COR.branco)
    .font("Helvetica-Bold")
    .fontSize(15)
    .text(orcamento.protocolo, xDireita, 42, { width: larguraDireita, align: "right" });
  doc
    .fillColor(COR.navy300)
    .font("Helvetica")
    .fontSize(9)
    .text(orcamento.createdAt.toLocaleDateString("pt-BR"), xDireita, 64, { width: larguraDireita, align: "right" });

  // Selo de status, alinhado à direita logo abaixo da faixa.
  const statusTexto = STATUS_LABEL[orcamento.status] ?? orcamento.status;
  doc.font("Helvetica-Bold").fontSize(9);
  const larguraSelo = doc.widthOfString(statusTexto) + 20;
  const xSelo = larguraPagina - MARGEM - larguraSelo;
  const ySelo = alturaFaixa + 16;
  doc
    .roundedRect(xSelo, ySelo, larguraSelo, 20, 10)
    .fill(STATUS_COR[orcamento.status] ?? COR.cinza);
  doc.fillColor(COR.branco).text(statusTexto, xSelo, ySelo + 5, { width: larguraSelo, align: "center" });

  return alturaFaixa + 50;
}

function desenharCartao(
  doc: PDFKit.PDFDocument,
  titulo: string,
  linhas: string[],
  x: number,
  y: number,
  largura: number
): number {
  const alturaLinha = 15;
  const altura = 26 + linhas.length * alturaLinha;

  doc.roundedRect(x, y, largura, altura, 6).fill(COR.navy50);
  doc
    .fillColor(COR.navy500)
    .font("Helvetica-Bold")
    .fontSize(9)
    .text(titulo.toUpperCase(), x + 14, y + 12, { characterSpacing: 0.5 });

  let linhaY = y + 28;
  for (const [index, linha] of linhas.entries()) {
    doc
      .fillColor(index === 0 ? COR.navy900 : COR.cinza)
      .font(index === 0 ? "Helvetica-Bold" : "Helvetica")
      .fontSize(index === 0 ? 12 : 10)
      .text(linha, x + 14, linhaY, { width: largura - 28 });
    linhaY += alturaLinha;
  }

  return altura;
}

function desenharClienteVeiculo(
  doc: PDFKit.PDFDocument,
  orcamento: OrcamentoParaPdf,
  y: number,
  larguraUtil: number
): number {
  const gap = 16;
  const larguraCartao = (larguraUtil - gap) / 2;

  const linhasCliente = [orcamento.cliente.nome, orcamento.cliente.telefone];
  if (orcamento.cliente.email) linhasCliente.push(orcamento.cliente.email);

  const veiculoNome = `${orcamento.veiculo.marca} ${orcamento.veiculo.modelo} ${orcamento.veiculo.ano ?? ""}`.trim();
  const linhasVeiculo = [veiculoNome, `Placa ${orcamento.veiculo.placa}`];

  const alturaCliente = desenharCartao(doc, "Cliente", linhasCliente, MARGEM, y, larguraCartao);
  const alturaVeiculo = desenharCartao(doc, "Veículo", linhasVeiculo, MARGEM + larguraCartao + gap, y, larguraCartao);

  return y + Math.max(alturaCliente, alturaVeiculo) + 20;
}

function desenharDescricao(doc: PDFKit.PDFDocument, orcamento: OrcamentoParaPdf, y: number, larguraUtil: number): number {
  doc
    .fillColor(COR.navy500)
    .font("Helvetica-Bold")
    .fontSize(9)
    .text("DESCRIÇÃO DO DANO", MARGEM, y, { characterSpacing: 0.5 });

  const yTexto = y + 16;
  doc.font("Helvetica").fontSize(10.5).fillColor(COR.navy800);
  const altura = doc.heightOfString(orcamento.descricaoDano, { width: larguraUtil });
  doc.text(orcamento.descricaoDano, MARGEM, yTexto, { width: larguraUtil });

  return yTexto + altura + 24;
}

function desenharTabelaItens(doc: PDFKit.PDFDocument, orcamento: OrcamentoParaPdf, y: number, larguraUtil: number): number {
  doc
    .fillColor(COR.navy500)
    .font("Helvetica-Bold")
    .fontSize(9)
    .text("ITENS DO ORÇAMENTO", MARGEM, y, { characterSpacing: 0.5 });

  let linhaY = y + 18;
  const colDescricao = MARGEM + 12;
  const colTipo = MARGEM + larguraUtil - 190;
  const colValor = MARGEM + larguraUtil - 100;
  const larguraValor = 100 - 12;

  // Cabeçalho da tabela
  doc.rect(MARGEM, linhaY, larguraUtil, 24).fill(COR.navy800);
  doc.fillColor(COR.branco).font("Helvetica-Bold").fontSize(9);
  doc.text("DESCRIÇÃO", colDescricao, linhaY + 8);
  doc.text("TIPO", colTipo, linhaY + 8);
  doc.text("VALOR", colValor, linhaY + 8, { width: larguraValor, align: "right" });
  linhaY += 24;

  if (orcamento.itens.length === 0) {
    doc.rect(MARGEM, linhaY, larguraUtil, 26).fill(COR.navy50);
    doc
      .fillColor(COR.cinza)
      .font("Helvetica-Oblique")
      .fontSize(10)
      .text("Nenhum item detalhado — valores informados no resumo abaixo.", colDescricao, linhaY + 8);
    linhaY += 26;
    return linhaY + 16;
  }

  for (const [index, item] of orcamento.itens.entries()) {
    const alturaLinha = 24;
    if (index % 2 === 1) {
      doc.rect(MARGEM, linhaY, larguraUtil, alturaLinha).fill(COR.navy50);
    }
    doc
      .fillColor(COR.navy800)
      .font("Helvetica")
      .fontSize(10)
      .text(item.descricao, colDescricao, linhaY + 7, { width: colTipo - colDescricao - 8 });
    doc
      .fillColor(COR.cinza)
      .text(item.tipo === "PECA" ? "Peça" : "Mão de obra", colTipo, linhaY + 7);
    doc
      .fillColor(COR.navy800)
      .font("Helvetica-Bold")
      .text(formatoMoeda.format(item.valor), colValor, linhaY + 7, { width: larguraValor, align: "right" });
    linhaY += alturaLinha;
  }

  doc.moveTo(MARGEM, linhaY).lineTo(MARGEM + larguraUtil, linhaY).strokeColor(COR.navy100).lineWidth(1).stroke();

  return linhaY + 20;
}

function desenharResumoValores(doc: PDFKit.PDFDocument, orcamento: OrcamentoParaPdf, y: number, larguraUtil: number): number {
  // Quando a equipe detalhou itens, o resumo soma os itens (mais preciso e
  // sempre consistente com a tabela acima); sem itens, usa os valores
  // gerais informados manualmente no orçamento.
  const somaPecas = orcamento.itens.filter((i) => i.tipo === "PECA").reduce((soma, i) => soma + i.valor, 0);
  const somaMaoDeObra = orcamento.itens.filter((i) => i.tipo === "MAO_DE_OBRA").reduce((soma, i) => soma + i.valor, 0);
  const valorPecas = orcamento.itens.length > 0 ? somaPecas : orcamento.valorPecas;
  const valorMaoDeObra = orcamento.itens.length > 0 ? somaMaoDeObra : orcamento.valorMaoDeObra;
  const total = valorPecas + valorMaoDeObra;
  const larguraBox = 240;
  const xBox = MARGEM + larguraUtil - larguraBox;
  let linhaY = y + 14;

  doc.font("Helvetica").fontSize(10.5).fillColor(COR.navy700);
  doc.text("Peças", xBox, linhaY, { width: larguraBox - 100 });
  doc.text(formatoMoeda.format(valorPecas), xBox + larguraBox - 100, linhaY, { width: 100, align: "right" });
  linhaY += 20;

  doc.text("Mão de obra", xBox, linhaY, { width: larguraBox - 100 });
  doc.text(formatoMoeda.format(valorMaoDeObra), xBox + larguraBox - 100, linhaY, { width: 100, align: "right" });
  linhaY += 20;

  doc.moveTo(xBox, linhaY).lineTo(xBox + larguraBox, linhaY).strokeColor(COR.navy100).lineWidth(1).stroke();
  linhaY += 10;

  doc.font("Helvetica-Bold").fontSize(14).fillColor(COR.navy900);
  doc.text("Total", xBox, linhaY, { width: larguraBox - 110 });
  doc.fillColor(COR.accent500).text(formatoMoeda.format(total), xBox + larguraBox - 110, linhaY, { width: 110, align: "right" });
  linhaY += 28;

  if (orcamento.prazoEstimadoDias) {
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor(COR.cinza)
      .text(`Prazo estimado: ${orcamento.prazoEstimadoDias} dia(s) útil(eis)`, MARGEM, linhaY - 28 + 4);
  }

  return linhaY;
}

function desenharRodape(doc: PDFKit.PDFDocument, orcamento: OrcamentoParaPdf): void {
  const larguraPagina = doc.page.width;
  const y = doc.page.height - 55;

  doc.moveTo(MARGEM, y).lineTo(larguraPagina - MARGEM, y).strokeColor(COR.navy100).lineWidth(1).stroke();

  const contato = [env.SUPPORT_EMAIL, orcamento.empresa?.telefone, orcamento.empresa?.endereco]
    .filter(Boolean)
    .join("  •  ");

  doc
    .font("Helvetica")
    .fontSize(8.5)
    .fillColor(COR.cinza)
    .text(`${env.APP_NAME}  •  ${contato}`, MARGEM, y + 12, {
      width: larguraPagina - MARGEM * 2,
      align: "center",
    });
  doc
    .fontSize(8)
    .fillColor(COR.navy300)
    .text("Este documento é uma estimativa de valores e pode sofrer alterações após avaliação técnica.", MARGEM, y + 26, {
      width: larguraPagina - MARGEM * 2,
      align: "center",
    });
}
