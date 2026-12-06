import { Routes } from '@angular/router';

import { visitanteGuard } from './core/guards/auth.guard';

/**
 * Rotas do app. Cada página é carregada sob demanda (loadComponent).
 *
 * Guards:
 * - visitanteGuard: só para quem NÃO está logado (tela de login);
 * - authGuard: só para quem está logado;
 * - perfilGuard('CHEFE_SECAO', ...): só para os perfis informados.
 */
export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    canActivate: [visitanteGuard],
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    // Pública: pode ser aberta antes ou depois do login
    path: 'integrantes',
    loadComponent: () =>
      import('./pages/integrantes/integrantes.page').then((m) => m.IntegrantesPage),
  },
];
