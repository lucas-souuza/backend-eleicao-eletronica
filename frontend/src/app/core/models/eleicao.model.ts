// Tipos de eleições, cargos e partidos, iguais aos da API.

export type SituacaoEleicao = 'AGENDADA' | 'ABERTA' | 'ENCERRADA';

export interface Eleicao {
  id: string;
  /** Data no formato AAAA-MM-DD. */
  dataEleicao: string;
  turno: number;
  horarioAbertura: string;
  horarioEncerramento: string;
  situacao: SituacaoEleicao;
  criadoEm: string;
}

export interface EleicaoFormulario {
  dataEleicao: string;
  turno: number;
  horarioAbertura: string;
  horarioEncerramento: string;
}

export interface Cargo {
  id: string;
  nome: string;
}

export interface Partido {
  id: string;
  nome: string;
  sigla: string;
}

export interface PartidoFormulario {
  nome: string;
  sigla: string;
}
