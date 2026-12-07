import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Cedula, CedulaCargo } from '../../core/models';
import { AvisoService } from '../../core/services/aviso.service';
import { VotacaoService } from '../../core/services/votacao.service';
import { VotacaoPage } from './votacao.page';

describe('VotacaoPage', () => {
  const cargo: CedulaCargo = {
    cargoId: '4',
    cargoNome: 'Governador',
    jaVotou: false,
    candidaturas: [
      {
        candidaturaId: '25',
        candidatoId: '8',
        candidatoNome: 'Maria Silva',
        partidoId: '3',
        partidoSigla: 'ABC',
        partidoNome: 'Partido ABC',
        numeroEleitoral: '45',
      },
    ],
  };
  const cedula: Cedula = {
    eleicaoId: '12',
    situacao: 'ABERTA',
    cargos: [cargo],
  };

  let pagina: VotacaoPage;
  let votacaoService: {
    consultarCedula: ReturnType<typeof vi.fn>;
    registrarVoto: ReturnType<typeof vi.fn>;
  };
  let aviso: {
    confirmar: ReturnType<typeof vi.fn>;
    sucesso: ReturnType<typeof vi.fn>;
    erro: ReturnType<typeof vi.fn>;
    erroDaApi: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    votacaoService = {
      consultarCedula: vi.fn(() => of(cedula)),
      registrarVoto: vi.fn(() => of({ registrado: true })),
    };
    aviso = {
      confirmar: vi.fn(async () => true),
      sucesso: vi.fn(async () => undefined),
      erro: vi.fn(async () => undefined),
      erroDaApi: vi.fn(async () => undefined),
    };

    TestBed.configureTestingModule({
      imports: [VotacaoPage],
      providers: [
        provideRouter([]),
        { provide: VotacaoService, useValue: votacaoService },
        { provide: AvisoService, useValue: aviso },
      ],
    });

    const fixture = TestBed.createComponent(VotacaoPage);
    fixture.componentRef.setInput('eleicaoId', '12');
    pagina = fixture.componentInstance;
    pagina.cedula.set(cedula);
    pagina.selecionar(cargo.cargoId, cargo.candidaturas[0].candidaturaId);
  });

  it('confirma antes de enviar o voto para a API', async () => {
    await pagina.registrarVoto(cargo);

    expect(aviso.confirmar).toHaveBeenCalledOnce();
    expect(votacaoService.registrarVoto).toHaveBeenCalledWith({
      eleicaoId: '12',
      cargoId: '4',
      candidaturaId: '25',
    });
  });

  it('não envia um segundo voto para um cargo já votado', async () => {
    const cargoJaVotado = { ...cargo, jaVotou: true };

    await pagina.registrarVoto(cargoJaVotado);

    expect(aviso.confirmar).not.toHaveBeenCalled();
    expect(votacaoService.registrarVoto).not.toHaveBeenCalled();
  });

  it('não envia o voto se a eleição não estiver aberta', async () => {
    pagina.cedula.set({ ...cedula, situacao: 'ENCERRADA' });

    await pagina.registrarVoto(cargo);

    expect(aviso.confirmar).not.toHaveBeenCalled();
    expect(votacaoService.registrarVoto).not.toHaveBeenCalled();
  });

  it('cancela o envio quando a confirmação é recusada', async () => {
    aviso.confirmar.mockResolvedValue(false);

    await pagina.registrarVoto(cargo);

    expect(votacaoService.registrarVoto).not.toHaveBeenCalled();
  });
});
