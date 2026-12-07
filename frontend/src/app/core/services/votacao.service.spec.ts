import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { environment } from '../../../environments/environment';
import { Cedula, Resultado, VotoRequisicao, VotoResposta } from '../models';
import { VotacaoService } from './votacao.service';

describe('VotacaoService', () => {
  let service: VotacaoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(VotacaoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('consulta a cédula da eleição', () => {
    const cedula: Cedula = {
      eleicaoId: '12',
      situacao: 'ABERTA',
      cargos: [],
    };

    service.consultarCedula('12').subscribe((resposta) => {
      expect(resposta).toEqual(cedula);
    });

    const requisicao = http.expectOne(`${environment.apiUrl}/eleicoes/12/candidaturas`);
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush(cedula);
  });

  it('envia os identificadores da escolha para registrar o voto', () => {
    const dados: VotoRequisicao = {
      eleicaoId: '12',
      cargoId: '4',
      candidaturaId: '25',
    };
    const resposta: VotoResposta = { registrado: true };

    service.registrarVoto(dados).subscribe((resultado) => {
      expect(resultado).toEqual(resposta);
    });

    const requisicao = http.expectOne(`${environment.apiUrl}/votos`);
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual(dados);
    requisicao.flush(resposta);
  });

  it('consulta os resultados da eleição', () => {
    const resultado: Resultado = {
      eleicaoId: '12',
      situacao: 'ENCERRADA',
      resultados: [],
    };

    service.consultarResultados('12').subscribe((resposta) => {
      expect(resposta).toEqual(resultado);
    });

    const requisicao = http.expectOne(`${environment.apiUrl}/eleicoes/12/resultados`);
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush(resultado);
  });
});
