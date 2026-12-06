// Tipos de eleitores, candidatos, candidaturas e inscrições, iguais aos da API.

export interface Eleitor {
  id: string;
  nome: string;
  email: string;
  criadoEm: string;
}

export interface EleitorFormulario {
  nome: string;
  email: string;
  senha: string;
  /** 11 números, sem pontos ou traço. */
  cpf: string;
  /** 12 números. */
  titulo: string;
  telefone?: string;
}

export interface Candidato {
  id: string;
  nome: string;
  email: string;
  criadoEm: string;
}

export interface CandidatoFormulario {
  nome: string;
  /** 11 números, sem pontos ou traço. */
  cpf: string;
  email: string;
  senha: string;
  telefone?: string;
}

export interface Candidatura {
  id: string;
  candidatoId: string;
  eleicaoId: string;
  cargoId: string;
  partidoId: string;
  numeroEleitoral: string;
}

export interface CandidaturaFormulario {
  candidatoId: string;
  eleicaoId: string;
  cargoId: string;
  partidoId: string;
  numeroEleitoral: string;
}

export interface InscricaoEleitor {
  id: string;
  eleitorId: string;
  eleicaoId: string;
  inscritoEm: string;
}
