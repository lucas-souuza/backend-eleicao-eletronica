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
    path: 'cadastro',
    canActivate: [visitanteGuard],
    loadComponent: () =>
      import('./pages/cadastro/cadastro.page').then((m) => m.CadastroPage),
  },
  {
    path: 'inicio',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/inicio/inicio.page').then((m) => m.InicioPage),
  },
  // ---- Chefe da Seção ----
  {
    path: 'eleicoes/novo',
    canActivate: [authGuard, perfilGuard('CHEFE_SECAO')],
    loadComponent: () =>
      import('./pages/eleicoes/eleicao-form.page').then((m) => m.EleicaoFormPage),
  },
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
    path: 'candidatos',
    canActivate: [authGuard, perfilGuard('CHEFE_SECAO')],
    loadComponent: () => import('./pages/candidatos/candidatos.page').then((m) => m.CandidatosPage),
  },
  {
    path: 'candidatos/novo',
    canActivate: [authGuard, perfilGuard('CHEFE_SECAO')],
    loadComponent: () => import('./pages/candidatos/candidato-form.page').then((m) => m.CandidatoFormPage),
  },
  {
    path: 'candidaturas',
    canActivate: [authGuard, perfilGuard('CHEFE_SECAO')],
    loadComponent: () => import('./pages/candidaturas/candidaturas.page').then((m) => m.CandidaturasPage),
  },
  {
    path: 'candidaturas/novo',
    canActivate: [authGuard, perfilGuard('CHEFE_SECAO')],
    loadComponent: () => import('./pages/candidaturas/candidatura-form.page').then((m) => m.CandidaturaFormPage),
  },
  {
    path: 'eleitores',
    canActivate: [authGuard, perfilGuard('CHEFE_SECAO')],
    loadComponent: () => import('./pages/eleitores/eleitores.page').then((m) => m.EleitoresPage),
  },
  {
    path: 'eleitores/novo',
    canActivate: [authGuard, perfilGuard('CHEFE_SECAO')],
    loadComponent: () => import('./pages/eleitores/eleitor-form.page').then((m) => m.EleitorFormPage),
  },
  {
    path: 'inscricoes/novo',
    canActivate: [authGuard, perfilGuard('CHEFE_SECAO')],
    loadComponent: () => import('./pages/inscricoes/inscricao-form.page').then((m) => m.InscricaoFormPage),
  },
  {
    // Pública: pode ser aberta antes ou depois do login
    path: 'integrantes',
    loadComponent: () =>
      import('./pages/integrantes/integrantes.page').then((m) => m.IntegrantesPage),
  },
  {
    path: 'votacao',
    canActivate: [authGuard, perfilGuard('ELEITOR')],
    data: { modo: 'votar' },
    loadComponent: () =>
      import('./pages/selecao-eleicao/selecao-eleicao.page').then((m) => m.SelecaoEleicaoPage),
  },
  {
    path: 'votacao/:eleicaoId',
    canActivate: [authGuard, perfilGuard('ELEITOR')],
    loadComponent: () => import('./pages/votacao/votacao.page').then((m) => m.VotacaoPage),
  },
  {
    path: 'resultados',
    canActivate: [authGuard, perfilGuard('CHEFE_SECAO', 'ELEITOR', 'CANDIDATO')],
    data: { modo: 'resultados' },
    loadComponent: () =>
      import('./pages/selecao-eleicao/selecao-eleicao.page').then((m) => m.SelecaoEleicaoPage),
  },
  {
    path: 'resultados/:eleicaoId',
    canActivate: [authGuard, perfilGuard('CHEFE_SECAO', 'ELEITOR', 'CANDIDATO')],
    loadComponent: () => import('./pages/resultados/resultados.page').then((m) => m.ResultadosPage),
  },
  // Endereço desconhecido: volta para o início (ou para o login, pelo authGuard)
  { path: '**', redirectTo: 'inicio' },
];
