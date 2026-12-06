import { Repository } from 'typeorm';

import { CargoService } from './cargo.service';
import { Cargo } from './entities/cargo.entity';

describe('CargoService', () => {
  let service: CargoService;
  let cargoRepo: { find: jest.Mock };

  beforeEach(() => {
    cargoRepo = { find: jest.fn() };
    service = new CargoService(cargoRepo as unknown as Repository<Cargo>);
  });

  it('lista os cargos ordenados pelo nome', async () => {
    cargoRepo.find.mockResolvedValue([]);

    await service.listar();

    expect(cargoRepo.find).toHaveBeenCalledWith({ order: { nome: 'ASC' } });
  });

  it('devolve o ID do cargo como texto, mesmo quando o banco o entrega como número', async () => {
    cargoRepo.find.mockResolvedValue([
      { id: 4, nome: 'Governador' },
      { id: 5, nome: 'Prefeito' },
    ]);

    await expect(service.listar()).resolves.toEqual([
      { id: '4', nome: 'Governador' },
      { id: '5', nome: 'Prefeito' },
    ]);
  });

  it('devolve lista vazia quando não há cargos', async () => {
    cargoRepo.find.mockResolvedValue([]);

    await expect(service.listar()).resolves.toEqual([]);
  });
});
