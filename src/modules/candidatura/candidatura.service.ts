// src/candidatura/candidatura.service.ts

import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, QueryFailedError } from 'typeorm';

import { Candidatura } from './entities/candidatura.entity';
import { Candidato } from '../candidato/entities/candidato.entity';
import { Eleicao } from '../eleicao/entities/eleicao.entity';
import { Cargo } from '../cargo/entities/cargo.entity';
import { Partido } from '../partido/entities/partido.entity';
import { Eleitor } from '../eleitor/entities/eleitor.entity';
import { InscricaoEleitor } from '../inscricao-eleitor/entities/inscricao-eleitor.entity';
import { ControleVotacao } from '../controle-votacao/entities/controle-votacao.entity';
import { CadastrarCandidaturaDto } from './dto/cadastrar-candidatura.dto';

@Injectable()
export class CandidaturaService {
  constructor(private readonly dataSource: DataSource) {}

  /**
   * Cédula da eleição: candidaturas agrupadas por cargo.
   *
   * Não devolve contagem de votos (a cédula não pode vazar o parcial).
   * Para o ELEITOR, `jaVotou` vem apenas da tabela de controle de votação,
   * que registra a participação sem revelar a escolha (sigilo do voto).
   */
  async cedula(eleicaoId: string, usuarioId: string, perfil: string) {
    const eleicao = await this.dataSource.getRepository(Eleicao).findOne({
      where: { id: eleicaoId },
      relations: { situacao: true },
    });

    if (!eleicao) {
      throw new NotFoundException('Eleição não encontrada.');
    }

    let cargosVotados = new Set<string>();

    if (perfil === 'ELEITOR') {
      const eleitor = await this.dataSource
        .getRepository(Eleitor)
        .findOne({ where: { usuario: { id: usuarioId } } });

      if (!eleitor) {
        throw new ForbiddenException('Usuário não é um eleitor.');
      }

      const inscricao = await this.dataSource
        .getRepository(InscricaoEleitor)
        .findOne({
          where: { eleitor: { id: eleitor.id }, eleicao: { id: eleicao.id } },
        });

      if (!inscricao) {
        throw new ForbiddenException(
          'Eleitor não está inscrito nesta eleição.',
        );
      }

      const controles = await this.dataSource
        .getRepository(ControleVotacao)
        .find({
          where: { eleitor: { id: eleitor.id }, eleicao: { id: eleicao.id } },
          relations: { cargo: true },
        });

      cargosVotados = new Set(controles.map((c) => String(c.cargo.id)));
    } else if (perfil !== 'CHEFE_SECAO') {
      throw new ForbiddenException('Perfil sem acesso à cédula.');
    }

    const candidaturas = await this.dataSource.getRepository(Candidatura).find({
      where: { eleicao: { id: eleicao.id } },
      relations: { candidato: true, cargo: true, partido: true },
    });

    const cargos = new Map<
      string,
      {
        cargoId: string;
        cargoNome: string;
        jaVotou: boolean;
        candidaturas: {
          candidaturaId: string;
          candidatoId: string;
          candidatoNome: string;
          partidoId: string;
          partidoSigla: string;
          partidoNome: string;
          numeroEleitoral: string;
        }[];
      }
    >();

    for (const candidatura of candidaturas) {
      const cargoId = String(candidatura.cargo.id);

      if (!cargos.has(cargoId)) {
        cargos.set(cargoId, {
          cargoId,
          cargoNome: candidatura.cargo.nome,
          jaVotou: cargosVotados.has(cargoId),
          candidaturas: [],
        });
      }

      cargos.get(cargoId)?.candidaturas.push({
        candidaturaId: candidatura.id,
        candidatoId: candidatura.candidato.id,
        candidatoNome: candidatura.candidato.nome,
        partidoId: String(candidatura.partido.id),
        partidoSigla: candidatura.partido.sigla,
        partidoNome: candidatura.partido.nome,
        numeroEleitoral: candidatura.numeroEleitoral,
      });
    }

    const ordenados = [...cargos.values()]
      .sort((a, b) => a.cargoNome.localeCompare(b.cargoNome, 'pt-BR'))
      .map((cargo) => ({
        ...cargo,
        candidaturas: cargo.candidaturas.sort((a, b) =>
          a.numeroEleitoral.localeCompare(b.numeroEleitoral, 'pt-BR', {
            numeric: true,
          }),
        ),
      }));

    return {
      eleicaoId: eleicao.id,
      situacao: eleicao.situacao.nome,
      cargos: ordenados,
    };
  }

  /** Remove uma candidatura. Só é permitido com a eleição ainda AGENDADA. */
  async excluir(id: string): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const repositorio = manager.getRepository(Candidatura);

      const candidatura = await repositorio.findOne({
        where: { id },
        relations: { eleicao: { situacao: true } },
      });

      if (!candidatura) {
        throw new NotFoundException('Candidatura não encontrada.');
      }

      if (candidatura.eleicao.situacao.nome !== 'AGENDADA') {
        throw new ConflictException(
          'Só é possível excluir candidaturas de eleições agendadas.',
        );
      }

      await repositorio.delete(candidatura.id);
    });
  }

  async cadastrar(dto: CadastrarCandidaturaDto) {
    try {
      return await this.dataSource.transaction(async (manager) => {
        const candidato = await manager
          .getRepository(Candidato)
          .findOneBy({ id: dto.candidatoId });

        if (!candidato) {
          throw new NotFoundException('Candidato não encontrado.');
        }

        const eleicao = await manager.getRepository(Eleicao).findOne({
          where: { id: dto.eleicaoId },
          relations: { situacao: true },
        });

        if (!eleicao) {
          throw new NotFoundException('Eleição não encontrada.');
        }

        if (eleicao.situacao.nome !== 'AGENDADA') {
          throw new ConflictException(
            'Só é possível cadastrar candidaturas em eleições agendadas.',
          );
        }

        const cargo = await manager
          .getRepository(Cargo)
          .findOneBy({ id: dto.cargoId });

        if (!cargo) {
          throw new NotFoundException('Cargo não encontrado.');
        }

        const partido = await manager
          .getRepository(Partido)
          .findOneBy({ id: dto.partidoId });

        if (!partido) {
          throw new NotFoundException('Partido não encontrado.');
        }

        const candidaturaRepository = manager.getRepository(Candidatura);

        const candidatura = candidaturaRepository.create({
          candidato,
          eleicao,
          cargo,
          partido,
          numeroEleitoral: dto.numeroEleitoral,
        });

        const salva = await candidaturaRepository.save(candidatura);

        return {
          id: salva.id,
          candidatoId: candidato.id,
          eleicaoId: eleicao.id,
          cargoId: String(cargo.id),
          partidoId: String(partido.id),
          numeroEleitoral: salva.numeroEleitoral,
        };
      });
    } catch (erro) {
      if (erro instanceof QueryFailedError) {
        const erroPostgres = erro.driverError as {
          code?: string;
          constraint?: string;
        };

        if (
          erroPostgres.code === '23505' &&
          erroPostgres.constraint === 'UQ_candidatura_candidato_eleicao'
        ) {
          throw new ConflictException(
            'Esse candidato já possui candidatura nesta eleição.',
          );
        }

        if (
          erroPostgres.code === '23505' &&
          erroPostgres.constraint === 'UQ_candidatura_eleicao_cargo_numero'
        ) {
          throw new ConflictException(
            'Esse número eleitoral já está em uso para este cargo nesta eleição.',
          );
        }
      }

      // As exceções de regra de negócio são repassadas sem alteração.
      if (
        erro instanceof NotFoundException ||
        erro instanceof ConflictException
      ) {
        throw erro;
      }

      throw erro;
    }
  }
}
