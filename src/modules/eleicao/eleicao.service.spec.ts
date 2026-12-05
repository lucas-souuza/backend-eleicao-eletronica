import {
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, QueryFailedError, Repository } from 'typeorm';

import { EleicaoService } from './eleicao.service';
import { Eleicao } from './entities/eleicao.entity';
import { SituacaoEleicao } from '../situacao-eleicao/entities/situacao-eleicao.entity';
import { InscricaoEleitor } from '../inscricao-eleitor/entities/inscricao-eleitor.entity';
import { Candidatura } from '../candidatura/entities/candidatura.entity';

describe('EleicaoService', () => {
  let service: EleicaoService;
  let eleicaoRepo: {
    find: jest.Mock;
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
    delete: jest.Mock;
  };
  let situacaoRepo: { findOneBy: jest.Mock };
  let inscricaoRepo: { find: jest.Mock };
  let candidaturaRepo: { find: jest.Mock };

  const dtoValido = {
    dataEleicao: '2026-12-06',
    turno: 1,
    horarioAbertura: '08:00',
    horarioEncerramento: '17:00',
  };

  const eleicaoExistente = (situacao: string) => ({
    id: '1',
    dataEleicao: '2026-12-06',
    turno: 1,
    horarioAbertura: '08:00',
    horarioEncerramento: '17:00',
    situacao: { id: '9', nome: situacao },
    criadoEm: new Date('2026-01-01T00:00:00Z'),
  });

  beforeEach(() => {
    eleicaoRepo = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn((dados: unknown) => dados),
      save: jest.fn((dados: unknown) => Promise.resolve(dados)),
      delete: jest.fn().mockResolvedValue({ affected: 1 }),
    };
    inscricaoRepo = { find: jest.fn() };
    candidaturaRepo = { find: jest.fn() };
    situacaoRepo = {
      findOneBy: jest.fn(({ nome }: { nome: string }) =>
        Promise.resolve({ id: '9', nome }),
      ),
    };

    const repositorios = new Map<unknown, unknown>([
      [InscricaoEleitor, inscricaoRepo],
      [Candidatura, candidaturaRepo],
    ]);
    const dataSource = {
      getRepository: jest.fn((entidade: unknown) => repositorios.get(entidade)),
    };

    service = new EleicaoService(
      eleicaoRepo as unknown as Repository<Eleicao>,
      situacaoRepo as unknown as Repository<SituacaoEleicao>,
      dataSource as unknown as DataSource,
    );
  });

  describe('criar', () => {
    it('cria a eleição com situação AGENDADA', async () => {
      eleicaoRepo.save.mockImplementation((e: object) =>
        Promise.resolve({ ...e, id: '1', criadoEm: new Date() }),
      );

      const resultado = await service.criar(dtoValido);

      expect(situacaoRepo.findOneBy).toHaveBeenCalledWith({ nome: 'AGENDADA' });
      expect(eleicaoRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          dataEleicao: '2026-12-06',
          turno: 1,
          situacao: { id: '9', nome: 'AGENDADA' },
        }),
      );
      expect(resultado).toMatchObject({
        id: '1',
        situacao: 'AGENDADA',
        horarioAbertura: '08:00',
        horarioEncerramento: '17:00',
      });
    });

    it('aceita horários com segundos (HH:mm:ss)', async () => {
      await expect(
        service.criar({
          ...dtoValido,
          horarioAbertura: '08:00:00',
          horarioEncerramento: '08:00:01',
        }),
      ).resolves.toBeDefined();
    });

    it.each([
      ['abertura igual ao encerramento', '08:00', '08:00'],
      ['abertura depois do encerramento', '18:00', '17:00'],
      ['diferença apenas nos segundos (invertida)', '08:00:30', '08:00:10'],
    ])(
      'lança BadRequest quando há %s',
      async (_nome, abertura, encerramento) => {
        await expect(
          service.criar({
            ...dtoValido,
            horarioAbertura: abertura,
            horarioEncerramento: encerramento,
          }),
        ).rejects.toThrow(
          new BadRequestException(
            'O horário de abertura deve ser anterior ao de encerramento.',
          ),
        );
        expect(eleicaoRepo.save).not.toHaveBeenCalled();
      },
    );

    it('lança InternalServerError quando a situação AGENDADA não existe', async () => {
      situacaoRepo.findOneBy.mockResolvedValue(null);

      await expect(service.criar(dtoValido)).rejects.toThrow(
        InternalServerErrorException,
      );
      expect(eleicaoRepo.save).not.toHaveBeenCalled();
    });
  });

  describe('listar', () => {
    const eleicaoComData = (id: string, data: string, turno: number) => ({
      ...eleicaoExistente('AGENDADA'),
      id,
      dataEleicao: data,
      turno,
    });

    it('chefe de seção vê todas as eleições, da mais recente para a mais antiga', async () => {
      eleicaoRepo.find.mockResolvedValue([
        eleicaoComData('1', '2026-10-04', 1),
        eleicaoComData('2', '2026-12-06', 1),
        eleicaoComData('3', '2026-12-06', 2),
      ]);

      const resultado = await service.listar('1', 'CHEFE_SECAO');

      expect(eleicaoRepo.find).toHaveBeenCalledWith({
        relations: { situacao: true },
      });
      expect(resultado.map((e) => e.id)).toEqual(['3', '2', '1']);
      expect(resultado[0]).toMatchObject({
        dataEleicao: '2026-12-06',
        turno: 2,
        situacao: 'AGENDADA',
      });
    });

    it('eleitor vê apenas a eleição em que está inscrito', async () => {
      inscricaoRepo.find.mockResolvedValue([
        { id: '5', eleicao: eleicaoComData('2', '2026-12-06', 1) },
      ]);

      const resultado = await service.listar('7', 'ELEITOR');

      expect(inscricaoRepo.find).toHaveBeenCalledWith({
        where: { eleitor: { usuario: { id: '7' } } },
        relations: { eleicao: { situacao: true } },
      });
      expect(eleicaoRepo.find).not.toHaveBeenCalled();
      expect(resultado.map((e) => e.id)).toEqual(['2']);
    });

    it('candidato vê apenas as eleições em que tem candidatura', async () => {
      candidaturaRepo.find.mockResolvedValue([
        { id: '9', eleicao: eleicaoComData('3', '2026-12-06', 2) },
      ]);

      const resultado = await service.listar('8', 'CANDIDATO');

      expect(candidaturaRepo.find).toHaveBeenCalledWith({
        where: { candidato: { usuario: { id: '8' } } },
        relations: { eleicao: { situacao: true } },
      });
      expect(eleicaoRepo.find).not.toHaveBeenCalled();
      expect(resultado.map((e) => e.id)).toEqual(['3']);
    });

    it('devolve lista vazia quando o eleitor não está inscrito em nenhuma eleição', async () => {
      inscricaoRepo.find.mockResolvedValue([]);

      await expect(service.listar('7', 'ELEITOR')).resolves.toEqual([]);
    });

    it('devolve lista vazia para perfis desconhecidos', async () => {
      await expect(service.listar('7', 'VISITANTE')).resolves.toEqual([]);
      expect(eleicaoRepo.find).not.toHaveBeenCalled();
    });
  });

  describe('atualizar', () => {
    it('altera apenas os campos informados em uma eleição agendada', async () => {
      eleicaoRepo.findOne.mockResolvedValue(eleicaoExistente('AGENDADA'));

      const resultado = await service.atualizar('1', {
        dataEleicao: '2026-12-13',
        horarioEncerramento: '18:00',
      });

      expect(eleicaoRepo.save).toHaveBeenCalledTimes(1);
      expect(resultado).toMatchObject({
        id: '1',
        dataEleicao: '2026-12-13',
        turno: 1,
        horarioAbertura: '08:00',
        horarioEncerramento: '18:00',
        situacao: 'AGENDADA',
      });
    });

    it.each(['ABERTA', 'ENCERRADA'])(
      'lança Conflict ao tentar alterar uma eleição %s',
      async (situacao) => {
        eleicaoRepo.findOne.mockResolvedValue(eleicaoExistente(situacao));

        await expect(service.atualizar('1', { turno: 2 })).rejects.toThrow(
          new ConflictException('Só é possível alterar uma eleição agendada.'),
        );
        expect(eleicaoRepo.save).not.toHaveBeenCalled();
      },
    );

    it('lança BadRequest quando nenhum campo é informado', async () => {
      eleicaoRepo.findOne.mockResolvedValue(eleicaoExistente('AGENDADA'));

      await expect(service.atualizar('1', {})).rejects.toThrow(
        new BadRequestException('Informe ao menos um campo para alterar.'),
      );
      expect(eleicaoRepo.save).not.toHaveBeenCalled();
    });

    it('valida os horários combinando o novo valor com o que já estava salvo', async () => {
      // Salvo: 08:00 - 17:00. Novo encerramento 07:00 ficaria antes da abertura.
      eleicaoRepo.findOne.mockResolvedValue(eleicaoExistente('AGENDADA'));

      await expect(
        service.atualizar('1', { horarioEncerramento: '07:00' }),
      ).rejects.toThrow(
        new BadRequestException(
          'O horário de abertura deve ser anterior ao de encerramento.',
        ),
      );
      expect(eleicaoRepo.save).not.toHaveBeenCalled();
    });

    it('lança NotFound quando a eleição não existe', async () => {
      eleicaoRepo.findOne.mockResolvedValue(null);

      await expect(service.atualizar('99', { turno: 2 })).rejects.toThrow(
        NotFoundException,
      );
    });

    it('lança BadRequest para id inválido', async () => {
      await expect(service.atualizar('abc', { turno: 2 })).rejects.toThrow(
        BadRequestException,
      );
      expect(eleicaoRepo.findOne).not.toHaveBeenCalled();
    });
  });

  describe('excluir', () => {
    it('exclui uma eleição agendada', async () => {
      eleicaoRepo.findOne.mockResolvedValue(eleicaoExistente('AGENDADA'));

      await expect(service.excluir('1')).resolves.toBeUndefined();
      expect(eleicaoRepo.delete).toHaveBeenCalledWith('1');
    });

    it.each(['ABERTA', 'ENCERRADA'])(
      'lança Conflict ao tentar excluir uma eleição %s',
      async (situacao) => {
        eleicaoRepo.findOne.mockResolvedValue(eleicaoExistente(situacao));

        await expect(service.excluir('1')).rejects.toThrow(
          new ConflictException('Só é possível excluir uma eleição agendada.'),
        );
        expect(eleicaoRepo.delete).not.toHaveBeenCalled();
      },
    );

    it.each([
      ['23001', 'RESTRICT (o usado nas FKs do projeto)'],
      ['23503', 'NO ACTION'],
    ])(
      'converte a violação de chave estrangeira %s (%s) em Conflict',
      async (codigo) => {
        eleicaoRepo.findOne.mockResolvedValue(eleicaoExistente('AGENDADA'));
        eleicaoRepo.delete.mockRejectedValue(
          new QueryFailedError('DELETE ...', [], {
            code: codigo,
          } as unknown as Error),
        );

        await expect(service.excluir('1')).rejects.toThrow(
          new ConflictException(
            'A eleição possui inscrições ou candidaturas. Remova-as antes de excluir.',
          ),
        );
      },
    );

    it('repassa erros inesperados', async () => {
      eleicaoRepo.findOne.mockResolvedValue(eleicaoExistente('AGENDADA'));
      const erro = new Error('banco fora do ar');
      eleicaoRepo.delete.mockRejectedValue(erro);

      await expect(service.excluir('1')).rejects.toBe(erro);
    });

    it('lança NotFound quando a eleição não existe', async () => {
      eleicaoRepo.findOne.mockResolvedValue(null);

      await expect(service.excluir('99')).rejects.toThrow(NotFoundException);
    });
  });

  describe('abrir', () => {
    it('muda a situação de AGENDADA para ABERTA', async () => {
      eleicaoRepo.findOne.mockResolvedValue(eleicaoExistente('AGENDADA'));

      const resultado = await service.abrir('1');

      expect(situacaoRepo.findOneBy).toHaveBeenCalledWith({ nome: 'ABERTA' });
      expect(resultado.situacao).toBe('ABERTA');
      expect(eleicaoRepo.save).toHaveBeenCalledTimes(1);
    });

    it.each(['ABERTA', 'ENCERRADA'])(
      'lança Conflict ao tentar abrir uma eleição %s',
      async (situacao) => {
        eleicaoRepo.findOne.mockResolvedValue(eleicaoExistente(situacao));

        await expect(service.abrir('1')).rejects.toThrow(
          new ConflictException('Só é possível abrir uma eleição agendada.'),
        );
        expect(eleicaoRepo.save).not.toHaveBeenCalled();
      },
    );
  });

  describe('encerrar', () => {
    it('muda a situação de ABERTA para ENCERRADA', async () => {
      eleicaoRepo.findOne.mockResolvedValue(eleicaoExistente('ABERTA'));

      const resultado = await service.encerrar('1');

      expect(situacaoRepo.findOneBy).toHaveBeenCalledWith({
        nome: 'ENCERRADA',
      });
      expect(resultado.situacao).toBe('ENCERRADA');
    });

    it.each(['AGENDADA', 'ENCERRADA'])(
      'lança Conflict ao tentar encerrar uma eleição %s',
      async (situacao) => {
        eleicaoRepo.findOne.mockResolvedValue(eleicaoExistente(situacao));

        await expect(service.encerrar('1')).rejects.toThrow(
          new ConflictException('Só é possível encerrar uma eleição aberta.'),
        );
        expect(eleicaoRepo.save).not.toHaveBeenCalled();
      },
    );
  });

  describe('validação do identificador', () => {
    it.each(['0', '-1', 'abc', '1.5', '', '01'])(
      'lança BadRequest para o id inválido "%s"',
      async (id) => {
        await expect(service.abrir(id)).rejects.toThrow(
          new BadRequestException('Identificador de eleição inválido.'),
        );
        expect(eleicaoRepo.findOne).not.toHaveBeenCalled();
      },
    );

    it('lança NotFound quando a eleição não existe', async () => {
      eleicaoRepo.findOne.mockResolvedValue(null);

      await expect(service.encerrar('99')).rejects.toThrow(
        new NotFoundException('Eleição não encontrada.'),
      );
    });
  });
});
