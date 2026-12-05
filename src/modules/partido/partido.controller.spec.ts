import { Test, TestingModule } from '@nestjs/testing';
import { PartidoController } from './partido.controller';
import { PartidoService } from './partido.service';

describe('PartidoController', () => {
  let controller: PartidoController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PartidoController],
      providers: [
        {
          provide: PartidoService,
          useValue: {},
        },
      ],
    }).compile();

    controller = module.get<PartidoController>(PartidoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

describe('PartidoController (novas rotas)', () => {
  it('atualizar e excluir repassam o id (e o corpo) ao service', async () => {
    const service = {
      atualizar: jest.fn().mockResolvedValue({ id: '1' }),
      excluir: jest.fn().mockResolvedValue(undefined),
    };
    const controller = new PartidoController(
      service as unknown as PartidoService,
    );

    await controller.atualizar('1', { nome: 'Novo' });
    await controller.excluir('1');

    expect(service.atualizar).toHaveBeenCalledWith('1', { nome: 'Novo' });
    expect(service.excluir).toHaveBeenCalledWith('1');
  });
});
