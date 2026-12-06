import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Perfil } from '../models';
import { AuthService } from '../services/auth.service';
import { AvisoService } from '../services/aviso.service';

/**
 * Libera a rota só para os perfis informados.
 *
 * Uso nas rotas:
 *   canActivate: [authGuard, perfilGuard('CHEFE_SECAO')]
 *
 * A API também confere o perfil em cada requisição; este guard serve
 * para o usuário nem conseguir abrir uma tela que não é dele.
 */
export function perfilGuard(...perfis: Perfil[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    if (auth.temPerfil(...perfis)) {
      return true;
    }
    void inject(AvisoService).erro('Seu perfil não tem acesso a esta tela.');
    return inject(Router).createUrlTree(['/inicio']);
  };
}
