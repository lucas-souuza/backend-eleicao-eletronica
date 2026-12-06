import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';
import { AvisoService } from '../services/aviso.service';

/**
 * Trata em um só lugar o erro 401 (token ausente, inválido ou expirado):
 * avisa o usuário, apaga a sessão e volta para o login.
 *
 * O login em si é ignorado aqui, porque lá o 401 significa
 * "e-mail ou senha inválidos" e a própria tela mostra a mensagem.
 *
 * Os demais erros continuam seguindo para quem fez a requisição,
 * que decide o que mostrar (ex.: "eleição não está aberta").
 */
export const erroInterceptor: HttpInterceptorFn = (requisicao, proximo) => {
  const auth = inject(AuthService);
  const aviso = inject(AvisoService);

  return proximo(requisicao).pipe(
    catchError((erro: unknown) => {
      const ehLogin = requisicao.url.endsWith('/auth/login');

      if (erro instanceof HttpErrorResponse && erro.status === 401 && !ehLogin) {
        void aviso.erro('Sua sessão expirou. Faça login novamente.');
        void auth.sair();
      }

      return throwError(() => erro);
    }),
  );
};
