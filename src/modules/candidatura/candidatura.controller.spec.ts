import { Test, TestingModule } from '@nestjs/testing';
import { CandidaturaController } from './candidatura.controller';
import { CandidaturaService } from './candidatura.service';

describe('CandidaturaController', () => {
  let controller: CandidaturaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CandidaturaController],
      providers: [
        {
          provide: CandidaturaService,
          useValue: {},
        },
      ],
    }).compile();

    controller = module.get<CandidaturaController>(CandidaturaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

describe('CandidaturaController (excluir)', () => {
  it('repassa o id ao service', async () => {
    const service = { excluir: jest.fn().mockResolvedValue(undefined) };
    const controller = new CandidaturaController(
      service as unknown as CandidaturaService,
    );

    await controller.excluir('100');

    expect(service.excluir).toHaveBeenCalledWith('100');
  });
});
