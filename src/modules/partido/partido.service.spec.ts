import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { QueryFailedError, Repository } from 'typeorm';

import { PartidoService } from './partido.service';
import { Partido } from './entities/partido.entity';

describe('PartidoService', () => {
  let service: PartidoService;
  let partidoRepo: {
    create: jest.Mock;
    save: jest.Mock;
    find: jest.Mock;
    findOneBy: jest.Mock;
    delete: jest.Mock;
  };

  const erroDeBanco = (code: string) =>
    new QueryFailedError('...', [], { code } as unknown as Error);

  beforeEach(() => {
    partidoRepo = {
      create: jest.fn((dados: unknown) => dados),
      save: jest.fn((dados: object) => Promise.resolve({ id: '1', ...dados })),
      find: jest.fn(),
      findOneBy: jest.fn(),
      delete: jest.fn().mockResolvedValue({ affected: 1 }),
    };

    service = new PartidoService(partidoRepo as unknown as Repository<Partido>);
  });

  describe('cadastrar', () => {
    it('salva o partido com nome sem espaços e sigla em maiúsculas', async () => {
      const resultado = await service.cadastrar({
        nome: '  Partido da Universidade ',
        sigla: ' puni ',
      });

      expect(partidoRepo.create).toHaveBeenCalledWith({
        nome: 'Partido da Universidade',
        sigla: 'PUNI',
      });
      expect(resultado).toEqual({
        id: '1',
        nome: 'Partido da Universidade',
        sigla: 'PUNI',
      });
    });

    it('devolve o ID do partido recém-criado como texto', async () => {
      partidoRepo.save.mockResolvedValue({ id: 9, nome: 'X', sigla: 'X' });

      const resultado = await service.cadastrar({ nome: 'X', sigla: 'x' });

      expect(resultado.id).toBe('9');
    });

    it('lança BadRequest quando nome ou sigla ficam em branco', async () => {
      await expect(
        service.cadastrar({ nome: '   ', sigla: 'PUNI' }),
      ).rejects.toThrow(BadRequestException);
      expect(partidoRepo.save).not.toHaveBeenCalled();
    });

    it('converte sigla duplicada (23505) em Conflict', async () => {
      partidoRepo.save.mockRejectedValue(erroDeBanco('23505'));

      await expect(
        service.cadastrar({ nome: 'Outro', sigla: 'PUNI' }),
      ).rejects.toThrow(
        new ConflictException(
          'Já existe um partido cadastrado com essa sigla.',
        ),
      );
    });

    it('repassa erros inesperados', async () => {
      const erro = new Error('banco fora do ar');
      partidoRepo.save.mockRejectedValue(erro);

      await expect(
        service.cadastrar({ nome: 'Outro', sigla: 'PUNI' }),
      ).rejects.toBe(erro);
    });
  });

  describe('listar', () => {
    it('lista id, nome e sigla ordenados pela sigla', async () => {
      partidoRepo.find.mockResolvedValue([]);

      await service.listar();

      expect(partidoRepo.find).toHaveBeenCalledWith({
        select: { id: true, nome: true, sigla: true },
        order: { sigla: 'ASC' },
      });
    });

    it('devolve o ID como texto, mesmo quando o banco o entrega como número', async () => {
      partidoRepo.find.mockResolvedValue([
        { id: 7, nome: 'Partido da Universidade', sigla: 'PUNI' },
      ]);

      await expect(service.listar()).resolves.toEqual([
        { id: '7', nome: 'Partido da Universidade', sigla: 'PUNI' },
      ]);
    });
  });

  describe('atualizar', () => {
    const existente = () => ({ id: '1', nome: 'Antigo', sigla: 'ANT' });

    it('altera apenas o nome quando só ele é informado', async () => {
      partidoRepo.findOneBy.mockResolvedValue(existente());

      const resultado = await service.atualizar('1', { nome: ' Novo Nome ' });

      expect(resultado).toEqual({ id: '1', nome: 'Novo Nome', sigla: 'ANT' });
    });

    it('altera a sigla normalizando para maiúsculas', async () => {
      partidoRepo.findOneBy.mockResolvedValue(existente());

      const resultado = await service.atualizar('1', { sigla: ' nov ' });

      expect(resultado).toEqual({ id: '1', nome: 'Antigo', sigla: 'NOV' });
    });

    it('lança BadRequest quando nada é informado', async () => {
      partidoRepo.findOneBy.mockResolvedValue(existente());

      await expect(service.atualizar('1', {})).rejects.toThrow(
        new BadRequestException('Informe nome ou sigla para alterar.'),
      );
      expect(partidoRepo.save).not.toHaveBeenCalled();
    });

    it('lança BadRequest quando o campo informado fica em branco', async () => {
      partidoRepo.findOneBy.mockResolvedValue(existente());

      await expect(service.atualizar('1', { sigla: '   ' })).rejects.toThrow(
        BadRequestException,
      );
    });

    it('lança NotFound quando o partido não existe', async () => {
      partidoRepo.findOneBy.mockResolvedValue(null);

      await expect(service.atualizar('99', { nome: 'X' })).rejects.toThrow(
        new NotFoundException('Partido não encontrado.'),
      );
    });

    it('trata como NotFound um ID maior que o limite do banco (sem consultar)', async () => {
      await expect(
        service.atualizar('99999999999', { nome: 'X' }),
      ).rejects.toThrow(NotFoundException);
      expect(partidoRepo.findOneBy).not.toHaveBeenCalled();
    });

    it('converte sigla duplicada (23505) em Conflict', async () => {
      partidoRepo.findOneBy.mockResolvedValue(existente());
      partidoRepo.save.mockRejectedValue(erroDeBanco('23505'));

      await expect(service.atualizar('1', { sigla: 'PUNI' })).rejects.toThrow(
        new ConflictException(
          'Já existe um partido cadastrado com essa sigla.',
        ),
      );
    });
  });

  describe('excluir', () => {
    it('exclui o partido existente', async () => {
      partidoRepo.findOneBy.mockResolvedValue({ id: '1' });

      await expect(service.excluir('1')).resolves.toBeUndefined();
      expect(partidoRepo.delete).toHaveBeenCalledWith('1');
    });

    it('lança NotFound quando o partido não existe', async () => {
      partidoRepo.findOneBy.mockResolvedValue(null);

      await expect(service.excluir('99')).rejects.toThrow(
        new NotFoundException('Partido não encontrado.'),
      );
      expect(partidoRepo.delete).not.toHaveBeenCalled();
    });

    it.each(['23001', '23503'])(
      'converte a violação de chave estrangeira %s em Conflict',
      async (codigo) => {
        partidoRepo.findOneBy.mockResolvedValue({ id: '1' });
        partidoRepo.delete.mockRejectedValue(erroDeBanco(codigo));

        await expect(service.excluir('1')).rejects.toThrow(
          new ConflictException(
            'O partido possui candidaturas e não pode ser excluído.',
          ),
        );
      },
    );

    it('repassa erros inesperados', async () => {
      partidoRepo.findOneBy.mockResolvedValue({ id: '1' });
      const erro = new Error('falha');
      partidoRepo.delete.mockRejectedValue(erro);

      await expect(service.excluir('1')).rejects.toBe(erro);
    });
  });
});
