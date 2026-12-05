import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';

/**
 * Coloca o token JWT em toda requisição para a API:
 * Authorization: Bearer <token>
 *
 * Assim nenhum service precisa se preocupar com o token.
 */
export const authInterceptor: HttpInterceptorFn = (requisicao, proximo) => {
  const token = inject(AuthService).obterToken();

  if (!token || !requisicao.url.startsWith(environment.apiUrl)) {
    return proximo(requisicao);
  }

  return proximo(
    requisicao.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    }),
  );
};
