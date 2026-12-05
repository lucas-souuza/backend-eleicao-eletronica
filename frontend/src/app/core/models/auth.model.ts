// Tipos da autenticação, iguais aos da API (POST /auth/login e GET /auth/me).

export type Perfil = 'CHEFE_SECAO' | 'ELEITOR' | 'CANDIDATO';

export interface LoginRequisicao {
  email: string;
  senha: string;
}

export interface LoginResposta {
  access_token: string;
  token_type: string;
  perfil: Perfil;
  /** Validade do token em segundos. */
  expires_in: number;
}

export interface UsuarioAtual {
  usuarioId: string;
  perfil: Perfil;
  email: string;
  /** Nome do eleitor ou candidato. É null para o Chefe da Seção. */
  nome: string | null;
}

/** Nomes amigáveis dos perfis, para mostrar na tela. */
export const NOMES_PERFIL: Record<Perfil, string> = {
  CHEFE_SECAO: 'Chefe da Seção',
  ELEITOR: 'Eleitor',
  CANDIDATO: 'Candidato',
};
