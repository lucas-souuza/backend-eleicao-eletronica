import { Routes } from '@angular/router';

import { authGuard, visitanteGuard } from './core/guards/auth.guard';
import { perfilGuard } from './core/guards/perfil.guard';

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
    path: 'inicio',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/inicio/inicio.page').then((m) => m.InicioPage),
  },
  // ---- Chefe da Seção ----
  {
    path: 'partidos',
    canActivate: [authGuard, perfilGuard('CHEFE_SECAO')],
    loadComponent: () => import('./pages/partidos/partidos.page').then((m) => m.PartidosPage),
  },
  {
    path: 'partidos/novo',
    canActivate: [authGuard, perfilGuard('CHEFE_SECAO')],
    loadComponent: () =>
      import('./pages/partidos/partido-form.page').then((m) => m.PartidoFormPage),
  },
  {
    path: 'partidos/:id',
    canActivate: [authGuard, perfilGuard('CHEFE_SECAO')],
    loadComponent: () =>
      import('./pages/partidos/partido-form.page').then((m) => m.PartidoFormPage),
  },
  {
    path: 'eleicoes',
    canActivate: [authGuard, perfilGuard('CHEFE_SECAO')],
    loadComponent: () => import('./pages/eleicoes/eleicoes.page').then((m) => m.EleicoesPage),
  },
  {
    path: 'eleicoes/novo',
    canActivate: [authGuard, perfilGuard('CHEFE_SECAO')],
    loadComponent: () =>
      import('./pages/eleicoes/eleicao-form.page').then((m) => m.EleicaoFormPage),
  },
  {
    path: 'eleicoes/:id',
    canActivate: [authGuard, perfilGuard('CHEFE_SECAO')],
    loadComponent: () =>
      import('./pages/eleicoes/eleicao-form.page').then((m) => m.EleicaoFormPage),
  },
  {
    // Pública: pode ser aberta antes ou depois do login
    path: 'integrantes',
    loadComponent: () =>
      import('./pages/integrantes/integrantes.page').then((m) => m.IntegrantesPage),
  },
  // Endereço desconhecido: volta para o início (ou para o login, pelo authGuard)
  { path: '**', redirectTo: 'inicio' },
];
