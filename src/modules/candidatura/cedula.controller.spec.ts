import { CedulaController } from './cedula.controller';
import { CandidaturaService } from './candidatura.service';

describe('CedulaController', () => {
  it('consultar repassa a eleição, o usuário e o perfil do token ao service', async () => {
    const cedula = { eleicaoId: '2', situacao: 'ABERTA', cargos: [] };
    const service = { cedula: jest.fn().mockResolvedValue(cedula) };
    const controller = new CedulaController(
      service as unknown as CandidaturaService,
    );

    const resultado = await controller.consultar('2', {
      user: { sub: '7', perfil: 'ELEITOR' },
    } as never);

    expect(service.cedula).toHaveBeenCalledWith('2', '7', 'ELEITOR');
    expect(resultado).toBe(cedula);
  });
});
