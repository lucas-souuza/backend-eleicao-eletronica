import { Test, TestingModule } from '@nestjs/testing';
import { EleicaoController } from './eleicao.controller';
import { EleicaoService } from './eleicao.service';

describe('EleicaoController', () => {
  let controller: EleicaoController;
  let service: {
    listar: jest.Mock;
    atualizar: jest.Mock;
    excluir: jest.Mock;
  };

  beforeEach(async () => {
    service = {
      listar: jest.fn(),
      atualizar: jest.fn(),
      excluir: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [EleicaoController],
      providers: [{ provide: EleicaoService, useValue: service }],
    }).compile();

    controller = module.get<EleicaoController>(EleicaoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('listar repassa ao service o usuário e o perfil do token', async () => {
    const eleicoes = [{ id: '1' }];
    service.listar.mockResolvedValue(eleicoes);

    const resultado = await controller.listar({
      user: { sub: '7', perfil: 'ELEITOR' },
    } as never);

    expect(service.listar).toHaveBeenCalledWith('7', 'ELEITOR');
    expect(resultado).toBe(eleicoes);
  });

  it('atualizar repassa o id e o corpo da requisição', async () => {
    service.atualizar.mockResolvedValue({ id: '1' });

    await controller.atualizar('1', { turno: 2 });

    expect(service.atualizar).toHaveBeenCalledWith('1', { turno: 2 });
  });

  it('excluir repassa o id', async () => {
    service.excluir.mockResolvedValue(undefined);

    await controller.excluir('1');

    expect(service.excluir).toHaveBeenCalledWith('1');
  });
});
