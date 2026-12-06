import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, QueryFailedError } from 'typeorm';

import { CandidaturaService } from './candidatura.service';
import { Candidatura } from './entities/candidatura.entity';
import { Candidato } from '../candidato/entities/candidato.entity';
import { Eleicao } from '../eleicao/entities/eleicao.entity';
import { Cargo } from '../cargo/entities/cargo.entity';
import { Partido } from '../partido/entities/partido.entity';
import { Eleitor } from '../eleitor/entities/eleitor.entity';
import { InscricaoEleitor } from '../inscricao-eleitor/entities/inscricao-eleitor.entity';
import { ControleVotacao } from '../controle-votacao/entities/controle-votacao.entity';

describe('CandidaturaService', () => {
  const dto = {
    candidatoId: '1',
    eleicaoId: '2',
    cargoId: '4',
    partidoId: '5',
    numeroEleitoral: '45',
  };

  let service: CandidaturaService;
  let candidatoRepo: { findOneBy: jest.Mock };
  let eleicaoRepo: { findOne: jest.Mock };
  let cargoRepo: { findOneBy: jest.Mock };
  let partidoRepo: { findOneBy: jest.Mock };
  let candidaturaRepo: {
    create: jest.Mock;
    save: jest.Mock;
    find: jest.Mock;
    findOne: jest.Mock;
    delete: jest.Mock;
  };
  let eleitorRepo: { findOne: jest.Mock };
  let inscricaoRepo: { findOne: jest.Mock };
  let controleRepo: { find: jest.Mock };

  const erroDeBanco = (constraint: string, code = '23505') =>
    new QueryFailedError('INSERT ...', [], {
      code,
      constraint,
    } as unknown as Error);

  const prepararCaminhoFeliz = () => {
    candidatoRepo.findOneBy.mockResolvedValue({ id: '1' });
    eleicaoRepo.findOne.mockResolvedValue({
      id: '2',
      situacao: { nome: 'AGENDADA' },
    });
    cargoRepo.findOneBy.mockResolvedValue({ id: '4' });
    partidoRepo.findOneBy.mockResolvedValue({ id: '5' });
  };

  beforeEach(() => {
    candidatoRepo = { findOneBy: jest.fn() };
    eleicaoRepo = { findOne: jest.fn() };
    cargoRepo = { findOneBy: jest.fn() };
    partidoRepo = { findOneBy: jest.fn() };
    eleitorRepo = { findOne: jest.fn() };
    inscricaoRepo = { findOne: jest.fn() };
    controleRepo = { find: jest.fn().mockResolvedValue([]) };
    candidaturaRepo = {
      find: jest.fn(),
      findOne: jest.fn(),
      delete: jest.fn().mockResolvedValue({ affected: 1 }),
      create: jest.fn((dados: unknown) => dados),
      save: jest.fn((dados: object) =>
        Promise.resolve({ ...dados, id: '100' }),
      ),
    };

    const repositorios = new Map<unknown, unknown>([
      [Candidato, candidatoRepo],
      [Eleicao, eleicaoRepo],
      [Cargo, cargoRepo],
      [Partido, partidoRepo],
      [Candidatura, candidaturaRepo],
      [Eleitor, eleitorRepo],
      [InscricaoEleitor, inscricaoRepo],
      [ControleVotacao, controleRepo],
    ]);
    const manager = {
      getRepository: jest.fn((entidade: unknown) => repositorios.get(entidade)),
    };
    const dataSource = {
      getRepository: jest.fn((entidade: unknown) => repositorios.get(entidade)),
      transaction: jest.fn((cb: (m: typeof manager) => unknown) => cb(manager)),
    };

    service = new CandidaturaService(dataSource as unknown as DataSource);
  });

  it('cadastra a candidatura e devolve os identificadores', async () => {
    prepararCaminhoFeliz();

    const resultado = await service.cadastrar(dto);

    expect(resultado).toEqual({
      id: '100',
      candidatoId: '1',
      eleicaoId: '2',
      cargoId: '4',
      partidoId: '5',
      numeroEleitoral: '45',
    });
    expect(candidaturaRepo.save).toHaveBeenCalledTimes(1);
  });

  it('devolve cargoId e partidoId como texto, mesmo se o banco os entregar como número', async () => {
    prepararCaminhoFeliz();
    cargoRepo.findOneBy.mockResolvedValue({ id: 4 });
    partidoRepo.findOneBy.mockResolvedValue({ id: 5 });

    const resultado = await service.cadastrar(dto);

    expect(resultado.cargoId).toBe('4');
    expect(resultado.partidoId).toBe('5');
  });

  it('lança NotFound quando o candidato não existe', async () => {
    candidatoRepo.findOneBy.mockResolvedValue(null);

    await expect(service.cadastrar(dto)).rejects.toThrow(
      new NotFoundException('Candidato não encontrado.'),
    );
    expect(candidaturaRepo.save).not.toHaveBeenCalled();
  });

  it('lança NotFound quando a eleição não existe', async () => {
    prepararCaminhoFeliz();
    eleicaoRepo.findOne.mockResolvedValue(null);

    await expect(service.cadastrar(dto)).rejects.toThrow(
      new NotFoundException('Eleição não encontrada.'),
    );
  });

  it.each(['ABERTA', 'ENCERRADA'])(
    'lança Conflict quando a eleição está %s (só AGENDADA aceita candidaturas)',
    async (situacao) => {
      prepararCaminhoFeliz();
      eleicaoRepo.findOne.mockResolvedValue({
        id: '2',
        situacao: { nome: situacao },
      });

      await expect(service.cadastrar(dto)).rejects.toThrow(
        new ConflictException(
          'Só é possível cadastrar candidaturas em eleições agendadas.',
        ),
      );
      expect(candidaturaRepo.save).not.toHaveBeenCalled();
    },
  );

  it('lança NotFound quando o cargo não existe', async () => {
    prepararCaminhoFeliz();
    cargoRepo.findOneBy.mockResolvedValue(null);

    await expect(service.cadastrar(dto)).rejects.toThrow(
      new NotFoundException('Cargo não encontrado.'),
    );
  });

  it('lança NotFound quando o partido não existe', async () => {
    prepararCaminhoFeliz();
    partidoRepo.findOneBy.mockResolvedValue(null);

    await expect(service.cadastrar(dto)).rejects.toThrow(
      new NotFoundException('Partido não encontrado.'),
    );
  });

  it('converte UQ_candidatura_candidato_eleicao em Conflict', async () => {
    prepararCaminhoFeliz();
    candidaturaRepo.save.mockRejectedValue(
      erroDeBanco('UQ_candidatura_candidato_eleicao'),
    );

    await expect(service.cadastrar(dto)).rejects.toThrow(
      new ConflictException(
        'Esse candidato já possui candidatura nesta eleição.',
      ),
    );
  });

  it('converte UQ_candidatura_eleicao_cargo_numero em Conflict', async () => {
    prepararCaminhoFeliz();
    candidaturaRepo.save.mockRejectedValue(
      erroDeBanco('UQ_candidatura_eleicao_cargo_numero'),
    );

    await expect(service.cadastrar(dto)).rejects.toThrow(
      new ConflictException(
        'Esse número eleitoral já está em uso para este cargo nesta eleição.',
      ),
    );
  });

  it('repassa erros de banco de outras constraints', async () => {
    prepararCaminhoFeliz();
    const erro = erroDeBanco('OUTRA_CONSTRAINT');
    candidaturaRepo.save.mockRejectedValue(erro);

    await expect(service.cadastrar(dto)).rejects.toBe(erro);
  });

  it('repassa erros inesperados', async () => {
    prepararCaminhoFeliz();
    const erro = new Error('banco fora do ar');
    candidaturaRepo.save.mockRejectedValue(erro);

    await expect(service.cadastrar(dto)).rejects.toBe(erro);
  });

  describe('cedula', () => {
    const eleicaoAberta = { id: '2', situacao: { nome: 'ABERTA' } };

    const candidatura = (
      id: string,
      cargo: { id: number; nome: string },
      nomeCandidato: string,
      numero: string,
    ) => ({
      id,
      numeroEleitoral: numero,
      cargo,
      candidato: { id: `c${id}`, nome: nomeCandidato },
      partido: { id: 5, sigla: 'PUNI', nome: 'Partido da Universidade' },
    });

    const governador = { id: 4, nome: 'Governador' };
    const prefeito = { id: 5, nome: 'Prefeito' };

    const prepararEleitorInscrito = () => {
      eleicaoRepo.findOne.mockResolvedValue(eleicaoAberta);
      eleitorRepo.findOne.mockResolvedValue({ id: '3' });
      inscricaoRepo.findOne.mockResolvedValue({ id: '9' });
      candidaturaRepo.find.mockResolvedValue([
        candidatura('12', prefeito, 'Zeca', '20'),
        candidatura('11', governador, 'Maria', '45'),
        candidatura('10', governador, 'Ana', '13'),
      ]);
    };

    it('agrupa por cargo, ordena cargos por nome e candidaturas por número', async () => {
      prepararEleitorInscrito();

      const resultado = await service.cedula('2', '7', 'ELEITOR');

      expect(resultado.eleicaoId).toBe('2');
      expect(resultado.situacao).toBe('ABERTA');
      expect(resultado.cargos.map((c) => c.cargoNome)).toEqual([
        'Governador',
        'Prefeito',
      ]);
      expect(
        resultado.cargos[0].candidaturas.map((c) => c.numeroEleitoral),
      ).toEqual(['13', '45']);
      expect(resultado.cargos[0].candidaturas[0]).toEqual({
        candidaturaId: '10',
        candidatoId: 'c10',
        candidatoNome: 'Ana',
        partidoId: '5',
        partidoSigla: 'PUNI',
        partidoNome: 'Partido da Universidade',
        numeroEleitoral: '13',
      });
    });

    it('devolve os IDs de cargo como texto', async () => {
      prepararEleitorInscrito();

      const resultado = await service.cedula('2', '7', 'ELEITOR');

      expect(resultado.cargos.map((c) => c.cargoId)).toEqual(['4', '5']);
    });

    it('ordena números eleitorais de forma numérica (9 antes de 10)', async () => {
      prepararEleitorInscrito();
      candidaturaRepo.find.mockResolvedValue([
        candidatura('1', governador, 'A', '10'),
        candidatura('2', governador, 'B', '9'),
      ]);

      const resultado = await service.cedula('2', '7', 'ELEITOR');

      expect(
        resultado.cargos[0].candidaturas.map((c) => c.numeroEleitoral),
      ).toEqual(['9', '10']);
    });

    it('marca jaVotou apenas nos cargos em que o eleitor já votou', async () => {
      prepararEleitorInscrito();
      controleRepo.find.mockResolvedValue([{ cargo: { id: 4 } }]);

      const resultado = await service.cedula('2', '7', 'ELEITOR');

      expect(resultado.cargos.map((c) => [c.cargoNome, c.jaVotou])).toEqual([
        ['Governador', true],
        ['Prefeito', false],
      ]);
    });

    it('consulta o controle de votação do eleitor, sem tocar nos votos (sigilo)', async () => {
      prepararEleitorInscrito();

      await service.cedula('2', '7', 'ELEITOR');

      expect(controleRepo.find).toHaveBeenCalledWith({
        where: { eleitor: { id: '3' }, eleicao: { id: '2' } },
        relations: { cargo: true },
      });
    });

    it('não devolve contagem de votos na cédula', async () => {
      prepararEleitorInscrito();

      const resultado = await service.cedula('2', '7', 'ELEITOR');

      expect(JSON.stringify(resultado)).not.toMatch(/totalVotos|votos/i);
    });

    it('chefe de seção vê a cédula sem checar inscrição, com jaVotou sempre false', async () => {
      eleicaoRepo.findOne.mockResolvedValue(eleicaoAberta);
      candidaturaRepo.find.mockResolvedValue([
        candidatura('10', governador, 'Ana', '13'),
      ]);

      const resultado = await service.cedula('2', '1', 'CHEFE_SECAO');

      expect(eleitorRepo.findOne).not.toHaveBeenCalled();
      expect(controleRepo.find).not.toHaveBeenCalled();
      expect(resultado.cargos[0].jaVotou).toBe(false);
    });

    it('lança NotFound quando a eleição não existe', async () => {
      eleicaoRepo.findOne.mockResolvedValue(null);

      await expect(service.cedula('99', '7', 'ELEITOR')).rejects.toThrow(
        new NotFoundException('Eleição não encontrada.'),
      );
    });

    it('lança Forbidden quando o usuário não é um eleitor', async () => {
      eleicaoRepo.findOne.mockResolvedValue(eleicaoAberta);
      eleitorRepo.findOne.mockResolvedValue(null);

      await expect(service.cedula('2', '7', 'ELEITOR')).rejects.toThrow(
        new ForbiddenException('Usuário não é um eleitor.'),
      );
    });

    it('lança Forbidden quando o eleitor não está inscrito na eleição', async () => {
      eleicaoRepo.findOne.mockResolvedValue(eleicaoAberta);
      eleitorRepo.findOne.mockResolvedValue({ id: '3' });
      inscricaoRepo.findOne.mockResolvedValue(null);

      await expect(service.cedula('2', '7', 'ELEITOR')).rejects.toThrow(
        new ForbiddenException('Eleitor não está inscrito nesta eleição.'),
      );
      expect(candidaturaRepo.find).not.toHaveBeenCalled();
    });

    it('lança Forbidden para perfis sem acesso à cédula', async () => {
      eleicaoRepo.findOne.mockResolvedValue(eleicaoAberta);

      await expect(service.cedula('2', '8', 'CANDIDATO')).rejects.toThrow(
        new ForbiddenException('Perfil sem acesso à cédula.'),
      );
    });

    it('devolve cargos vazios quando a eleição não tem candidaturas', async () => {
      eleicaoRepo.findOne.mockResolvedValue(eleicaoAberta);
      candidaturaRepo.find.mockResolvedValue([]);

      const resultado = await service.cedula('2', '1', 'CHEFE_SECAO');

      expect(resultado.cargos).toEqual([]);
    });
  });

  describe('excluir', () => {
    const candidaturaDaEleicao = (situacao: string) => ({
      id: '100',
      eleicao: { id: '2', situacao: { nome: situacao } },
    });

    it('exclui a candidatura de uma eleição agendada', async () => {
      candidaturaRepo.findOne.mockResolvedValue(
        candidaturaDaEleicao('AGENDADA'),
      );

      await expect(service.excluir('100')).resolves.toBeUndefined();
      expect(candidaturaRepo.delete).toHaveBeenCalledWith('100');
    });

    it.each(['ABERTA', 'ENCERRADA'])(
      'lança Conflict quando a eleição está %s',
      async (situacao) => {
        candidaturaRepo.findOne.mockResolvedValue(
          candidaturaDaEleicao(situacao),
        );

        await expect(service.excluir('100')).rejects.toThrow(
          new ConflictException(
            'Só é possível excluir candidaturas de eleições agendadas.',
          ),
        );
        expect(candidaturaRepo.delete).not.toHaveBeenCalled();
      },
    );

    it('lança NotFound quando a candidatura não existe', async () => {
      candidaturaRepo.findOne.mockResolvedValue(null);

      await expect(service.excluir('999')).rejects.toThrow(
        new NotFoundException('Candidatura não encontrada.'),
      );
      expect(candidaturaRepo.delete).not.toHaveBeenCalled();
    });
  });
});
