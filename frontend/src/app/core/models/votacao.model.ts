// Tipos da votação (cédula e voto) e dos resultados, iguais aos da API.

import { SituacaoEleicao } from './eleicao.model';

/** GET /eleicoes/{eleicaoId}/candidaturas */
export interface Cedula {
  eleicaoId: string;
  situacao: SituacaoEleicao;
  cargos: CedulaCargo[];
}

export interface CedulaCargo {
  cargoId: string;
  cargoNome: string;
  /** true se o eleitor autenticado já votou neste cargo. */
  jaVotou: boolean;
  candidaturas: CedulaCandidatura[];
}

export interface CedulaCandidatura {
  candidaturaId: string;
  candidatoId: string;
  candidatoNome: string;
  partidoId: string;
  partidoSigla: string;
  partidoNome: string;
  numeroEleitoral: string;
}

/** POST /votos */
export interface VotoRequisicao {
  eleicaoId: string;
  cargoId: string;
  candidaturaId: string;
}

export interface VotoResposta {
  registrado: boolean;
}

/** GET /eleicoes/{eleicaoId}/resultados */
export interface Resultado {
  eleicaoId: string;
  situacao: SituacaoEleicao;
  resultados: ResultadoCandidatura[];
}

export interface ResultadoCandidatura {
  cargoId: string;
  cargoNome: string;
  candidatoId: string;
  candidatoNome: string;
  partidoSigla: string;
  candidaturaId: string;
  numeroEleitoral: string;
  /** Vem como texto da API (ex.: "12"). */
  totalVotos: string;
}
