// src/partido/partido.service.ts

import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';

import { Partido } from './entities/partido.entity';
import { CadastrarPartidoDto } from './dto/cadastrar-partido.dto';
import { AtualizarPartidoDto } from './dto/atualizar-partido.dto';

// O ID do partido é um inteiro de 32 bits no banco.
const MAIOR_ID_PARTIDO = 2147483647;

@Injectable()
export class PartidoService {
  constructor(
    @InjectRepository(Partido)
    private readonly partidoRepository: Repository<Partido>,
  ) {}

  async cadastrar(dto: CadastrarPartidoDto) {
    const nome = dto.nome.trim();
    const sigla = dto.sigla.trim().toUpperCase();

    if (!nome || !sigla) {
      throw new BadRequestException('Nome e sigla são obrigatórios.');
    }

    try {
      const partido = this.partidoRepository.create({ nome, sigla });
      const salvo = await this.partidoRepository.save(partido);

      return {
        id: String(salvo.id),
        nome: salvo.nome,
        sigla: salvo.sigla,
      };
    } catch (erro) {
      if (
        erro instanceof QueryFailedError &&
        (erro.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException(
          'Já existe um partido cadastrado com essa sigla.',
        );
      }

      throw erro;
    }
  }

  async listar() {
    const partidos = await this.partidoRepository.find({
      select: { id: true, nome: true, sigla: true },
      order: { sigla: 'ASC' },
    });

    // O banco devolve o ID como número (int); a API usa texto em todos os IDs.
    return partidos.map((partido) => ({
      id: String(partido.id),
      nome: partido.nome,
      sigla: partido.sigla,
    }));
  }

  async atualizar(id: string, dto: AtualizarPartidoDto) {
    const partido = await this.buscarPartido(id);

    const nome = dto.nome?.trim();
    const sigla = dto.sigla?.trim().toUpperCase();

    if (dto.nome === undefined && dto.sigla === undefined) {
      throw new BadRequestException('Informe nome ou sigla para alterar.');
    }

    if (nome === '' || sigla === '') {
      throw new BadRequestException('Nome e sigla não podem ficar em branco.');
    }

    partido.nome = nome ?? partido.nome;
    partido.sigla = sigla ?? partido.sigla;

    try {
      const salvo = await this.partidoRepository.save(partido);

      return { id: String(salvo.id), nome: salvo.nome, sigla: salvo.sigla };
    } catch (erro) {
      if (
        erro instanceof QueryFailedError &&
        (erro.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException(
          'Já existe um partido cadastrado com essa sigla.',
        );
      }
      throw erro;
    }
  }

  async excluir(id: string): Promise<void> {
    const partido = await this.buscarPartido(id);

    try {
      await this.partidoRepository.delete(partido.id);
    } catch (erro) {
      // Violação de chave estrangeira (partido usado em candidaturas):
      // 23001 = RESTRICT (usado nas FKs do projeto) e 23503 = NO ACTION.
      if (
        erro instanceof QueryFailedError &&
        ['23001', '23503'].includes(
          (erro.driverError as { code?: string }).code ?? '',
        )
      ) {
        throw new ConflictException(
          'O partido possui candidaturas e não pode ser excluído.',
        );
      }
      throw erro;
    }
  }

  private async buscarPartido(id: string): Promise<Partido> {
    const partido =
      Number(id) > MAIOR_ID_PARTIDO
        ? null
        : await this.partidoRepository.findOneBy({ id });

    if (!partido) {
      throw new NotFoundException('Partido não encontrado.');
    }

    return partido;
  }
}
