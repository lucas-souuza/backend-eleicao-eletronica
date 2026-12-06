import { CargoController } from './cargo.controller';
import { CargoService } from './cargo.service';

describe('CargoController', () => {
  it('delega a listagem ao service e devolve o resultado', async () => {
    const cargos = [{ id: '4', nome: 'Governador' }];
    const service = { listar: jest.fn().mockResolvedValue(cargos) };
    const controller = new CargoController(service as unknown as CargoService);

    await expect(controller.listar()).resolves.toBe(cargos);
    expect(service.listar).toHaveBeenCalledTimes(1);
  });
});
