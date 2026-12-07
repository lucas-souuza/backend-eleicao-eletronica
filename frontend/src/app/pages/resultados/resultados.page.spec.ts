import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Resultado, ResultadoCandidatura } from '../../core/models';
import { VotacaoService } from '../../core/services/votacao.service';
import { ResultadosPage } from './resultados.page';

describe('ResultadosPage', () => {
  let pagina: ResultadosPage;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ResultadosPage],
      providers: [
        {
          provide: VotacaoService,
          useValue: { consultarResultados: vi.fn(() => of(null)) },
        },
      ],
    });

    const fixture = TestBed.createComponent(ResultadosPage);
    fixture.componentRef.setInput('eleicaoId', '12');
    pagina = fixture.componentInstance;
  });

  it('agrupa candidaturas por cargo e identifica o mais votado sem perder precisão', () => {
    const resultados: ResultadoCandidatura[] = [
      {
        cargoId: '4',
        cargoNome: 'Governador',
        candidatoId: '1',
        candidatoNome: 'Ana',
        partidoSigla: 'AAA',
        candidaturaId: '11',
        numeroEleitoral: '10',
        totalVotos: '9007199254740992',
      },
      {
        cargoId: '4',
        cargoNome: 'Governador',
        candidatoId: '2',
        candidatoNome: 'Bia',
        partidoSigla: 'BBB',
        candidaturaId: '12',
        numeroEleitoral: '20',
        totalVotos: '9007199254740993',
      },
      {
        cargoId: '5',
        cargoNome: 'Presidente',
        candidatoId: '3',
        candidatoNome: 'Caio',
        partidoSigla: 'CCC',
        candidaturaId: '13',
        numeroEleitoral: '30',
        totalVotos: '2',
      },
    ];

    pagina.resultado.set({
      eleicaoId: '12',
      situacao: 'ENCERRADA',
      resultados,
    } satisfies Resultado);

    const grupos = pagina.grupos();
    expect(grupos).toHaveLength(2);
    expect(grupos[0].cargoNome).toBe('Governador');
    expect(grupos[0].maisVotadosIds).toEqual(['12']);
    expect(grupos[0].maiorVotos).toBe(9007199254740993n);
    expect(grupos[1].cargoNome).toBe('Presidente');
    expect(grupos[1].maisVotadosIds).toEqual(['13']);
  });

  it('identifica empate na liderança e não declara vencedor sem votos', () => {
    const resultados: ResultadoCandidatura[] = [
      {
        cargoId: '4',
        cargoNome: 'Governador',
        candidatoId: '1',
        candidatoNome: 'Ana',
        partidoSigla: 'AAA',
        candidaturaId: '11',
        numeroEleitoral: '10',
        totalVotos: '3',
      },
      {
        cargoId: '4',
        cargoNome: 'Governador',
        candidatoId: '2',
        candidatoNome: 'Bia',
        partidoSigla: 'BBB',
        candidaturaId: '12',
        numeroEleitoral: '20',
        totalVotos: '3',
      },
      {
        cargoId: '5',
        cargoNome: 'Presidente',
        candidatoId: '3',
        candidatoNome: 'Caio',
        partidoSigla: 'CCC',
        candidaturaId: '13',
        numeroEleitoral: '30',
        totalVotos: '0',
      },
    ];

    pagina.resultado.set({
      eleicaoId: '12',
      situacao: 'ABERTA',
      resultados,
    });

    const grupos = pagina.grupos();
    expect(grupos[0].empate).toBe(true);
    expect(grupos[0].maisVotadosIds).toEqual(['11', '12']);
    expect(grupos[1].semVotos).toBe(true);
    expect(grupos[1].maisVotadosIds).toEqual([]);
  });
});
