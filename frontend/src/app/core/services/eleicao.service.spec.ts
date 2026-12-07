import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { environment } from '../../../environments/environment';
import { Eleicao } from '../models';
import { EleicaoService } from './eleicao.service';

describe('EleicaoService', () => {
  let service: EleicaoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(EleicaoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('lista as eleições visíveis para o usuário autenticado', () => {
    const eleicoes: Eleicao[] = [
      {
        id: '12',
        dataEleicao: '2026-12-07',
        turno: 1,
        horarioAbertura: '08:00',
        horarioEncerramento: '17:00',
        situacao: 'ABERTA',
        criadoEm: '2026-12-01T10:00:00.000Z',
      },
    ];

    service.listar().subscribe((resposta) => {
      expect(resposta).toEqual(eleicoes);
    });

    const requisicao = http.expectOne(`${environment.apiUrl}/eleicoes`);
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush(eleicoes);
  });
});
