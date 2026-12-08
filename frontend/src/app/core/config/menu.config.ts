import { Perfil } from '../models';

export interface ItemMenu {
  titulo: string;
  descricao: string;
  /** Nome do ícone (registre em core/config/icones.ts). */
  icone: string;
  rota: string;
  /** Perfis que veem esta opção na tela inicial. */
  perfis: Perfil[];
}

/**
 * Opções da tela inicial. Cada perfil vê só as opções dele.
 *
 * Ao criar uma tela nova:
 * 1. adicione a rota em app.routes.ts (com perfilGuard);
 * 2. adicione o item aqui, com os mesmos perfis da rota.
 */
export const ITENS_MENU: ItemMenu[] = [
  {
    titulo: 'Eleições',
    descricao: 'Cadastrar uma nova eleição',
    icone: 'calendar-outline',
    rota: '/eleicoes/novo',
    perfis: ['CHEFE_SECAO'],
  },
  {
    titulo: 'Partidos',
    descricao: 'Cadastrar, alterar e excluir partidos',
    icone: 'flag-outline',
    rota: '/partidos',
    perfis: ['CHEFE_SECAO'],
  },
  {
    titulo: 'Candidatos',
    descricao: 'Cadastrar candidatos',
    icone: 'people-outline',
    rota: '/candidatos',
    perfis: ['CHEFE_SECAO'],
  },
  {
    titulo: 'Candidaturas',
    descricao: 'Associar candidatos a eleições, cargos e partidos',
    icone: 'list-outline',
    rota: '/candidaturas',
    perfis: ['CHEFE_SECAO'],
  },
  {
    titulo: 'Eleitores',
    descricao: 'Cadastrar eleitores e fazer inscrições',
    icone: 'person-circle-outline',
    rota: '/eleitores',
    perfis: ['CHEFE_SECAO'],
  },
  {
    titulo: 'Integrantes do grupo',
    descricao: 'Quem desenvolveu o app',
    icone: 'people-outline',
    rota: '/integrantes',
    perfis: ['CHEFE_SECAO', 'ELEITOR', 'CANDIDATO'],
  },
  {
    titulo: 'Votar',
    descricao: 'Escolher uma eleição e registrar seu voto',
    icone: 'checkmark-circle-outline',
    rota: '/votacao',
    perfis: ['ELEITOR'],
  },
  {
    titulo: 'Resultados',
    descricao: 'Acompanhar a apuração e consultar resultados finais',
    icone: 'bar-chart-outline',
    rota: '/resultados',
    perfis: ['CHEFE_SECAO', 'ELEITOR', 'CANDIDATO'],
  },
];
