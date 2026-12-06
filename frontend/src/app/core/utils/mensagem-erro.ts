import { HttpErrorResponse } from '@angular/common/http';

/**
 * Transforma qualquer erro de requisição em uma mensagem para o usuário.
 *
 * A API devolve erros no formato { statusCode, message, error }, em que
 * message pode ser um texto ou uma lista (erros de validação).
 */
export function mensagemDeErro(erro: unknown): string {
  if (!(erro instanceof HttpErrorResponse)) {
    return 'Ocorreu um erro inesperado. Tente novamente.';
  }

  // status 0 = a requisição nem chegou na API (sem internet, IP errado, servidor desligado)
  if (erro.status === 0) {
    return 'Não foi possível conectar à API. Verifique a internet e se o servidor está ligado.';
  }

  const mensagem = erro.error?.message;
  if (Array.isArray(mensagem) && mensagem.length > 0) {
    return mensagem.join('\n');
  }
  if (typeof mensagem === 'string' && mensagem.length > 0) {
    return traduzirMensagemPadrao(mensagem);
  }

  if (erro.status >= 500) {
    return 'O servidor encontrou um erro. Tente novamente em instantes.';
  }
  return 'Não foi possível concluir a operação.';
}

/** Mensagens padrão do NestJS que vêm em inglês. */
function traduzirMensagemPadrao(mensagem: string): string {
  const traducoes: Record<string, string> = {
    Unauthorized: 'Sessão expirada. Faça login novamente.',
    'Forbidden resource': 'Seu perfil não tem permissão para esta ação.',
    'Internal server error': 'O servidor encontrou um erro. Tente novamente em instantes.',
  };
  return traducoes[mensagem] ?? mensagem;
}
