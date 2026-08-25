export interface Usuario {
  id: string;
  nome: string;
  email: string;
  role: "ADMIN" | "GERENTE" | "FUNCIONARIO";
  ativo?: boolean;
}

export interface TipoServico {
  id: string;
  nome: string;
  slug: string;
  descricao: string | null;
  ativo: boolean;
  ordem: number;
}

export interface Cliente {
  id: string;
  nome: string;
  email: string | null;
  telefone: string;
  veiculos?: Veiculo[];
  orcamentos?: Orcamento[];
}

export interface Veiculo {
  id: string;
  clienteId: string;
  marca: string;
  modelo: string;
  ano: string | null;
  placa: string;
  cliente?: Cliente;
}

export type StatusOrcamento = "PENDENTE" | "EM_ANALISE" | "APROVADO" | "RECUSADO" | "EM_EXECUCAO" | "FINALIZADO";

export interface OrcamentoItem {
  id: string;
  descricao: string;
  valor: number;
  tipo: "PECA" | "MAO_DE_OBRA";
}

export interface OrcamentoHistorico {
  id: string;
  statusAnterior: string | null;
  statusNovo: string;
  observacao: string | null;
  createdAt: string;
}

export interface Foto {
  id: string;
  orcamentoId: string;
  tipo: "ANTES" | "DEPOIS";
  url: string;
  urlThumb: string;
  createdAt: string;
}

export interface Orcamento {
  id: string;
  protocolo: string;
  status: StatusOrcamento;
  descricaoDano: string;
  valorPecas: number;
  valorMaoDeObra: number;
  prazoEstimadoDias: number | null;
  observacoesInternas: string | null;
  createdAt: string;
  updatedAt: string;
  cliente: Cliente;
  veiculo: Veiculo;
  itens: OrcamentoItem[];
  anexos: { id: string; url: string }[];
  fotos: Foto[];
  historico: OrcamentoHistorico[];
  servicos: { tipoServico: TipoServico }[];
}

export interface Depoimento {
  id: string;
  nomeCliente: string;
  fotoUrl: string | null;
  texto: string;
  nota: number;
  aprovado: boolean;
  createdAt: string;
}

export interface ConfiguracaoEmpresa {
  nome: string;
  telefone: string;
  whatsapp: string;
  email: string;
  endereco: string;
  horarioFuncionamento: string;
  facebookUrl: string;
  instagramUrl: string;
}

export interface ItemGaleria {
  id: string;
  veiculo: { marca: string; modelo: string };
  servicos: string[];
  fotoAntes: string;
  fotoDepois: string;
}

export interface SocialAccount {
  id: string;
  plataforma: "FACEBOOK" | "INSTAGRAM";
  nomeConta: string;
  ativo: boolean;
}

export type StatusPublicacao = "RASCUNHO" | "AGENDADO" | "PUBLICANDO" | "PUBLICADO" | "ERRO";

export interface Publicacao {
  id: string;
  legenda: string;
  hashtags: string;
  localizacao: string;
  agendadoPara: string | null;
  status: StatusPublicacao;
  createdAt: string;
  fotos: { foto: Foto; ordem: number }[];
  plataformas: { socialAccount: SocialAccount; publicadoEm: string | null }[];
  logs: { plataforma: string; sucesso: boolean; mensagem: string; createdAt: string }[];
}

export interface ResumoDashboard {
  totalOrcamentos: number;
  porStatus: Record<string, number>;
  servicosConcluidos: number;
  faturamento: number;
  ultimosOrcamentos: (Orcamento & { cliente: Cliente; veiculo: Veiculo })[];
  mensagensNaoLidas: number;
}

export interface ContatoMensagem {
  id: string;
  nome: string;
  email: string;
  telefone: string | null;
  mensagem: string;
  lida: boolean;
  createdAt: string;
}
