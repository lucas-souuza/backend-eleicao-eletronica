import { Test, TestingModule } from '@nestjs/testing';
import { CandidatoController } from './candidato.controller';
import { CandidatoService } from './candidato.service';

describe('CandidatoController', () => {
  let controller: CandidatoController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CandidatoController],
      providers: [
        {
          provide: CandidatoService,
          useValue: {},
        },
      ],
    }).compile();

    controller = module.get<CandidatoController>(CandidatoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

describe('CandidatoController (listar)', () => {
  it('devolve a lista do service', async () => {
    const candidatos = [{ id: '2', nome: 'Maria' }];
    const service = { listar: jest.fn().mockResolvedValue(candidatos) };
    const controller = new CandidatoController(
      service as unknown as CandidatoService,
    );

    await expect(controller.listar()).resolves.toBe(candidatos);
  });
});
