// src/eleicao/eleicao.service.ts

import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, QueryFailedError, Repository } from 'typeorm';

import { Eleicao } from './entities/eleicao.entity';
import { SituacaoEleicao } from '../situacao-eleicao/entities/situacao-eleicao.entity';
import { InscricaoEleitor } from '../inscricao-eleitor/entities/inscricao-eleitor.entity';
import { Candidatura } from '../candidatura/entities/candidatura.entity';
import { CriarEleicaoDto } from './dto/criar-eleicao.dto';
import { AtualizarEleicaoDto } from './dto/atualizar-eleicao.dto';

@Injectable()
export class EleicaoService {
  constructor(
    @InjectRepository(Eleicao)
    private readonly eleicaoRepository: Repository<Eleicao>,

    @InjectRepository(SituacaoEleicao)
    private readonly situacaoRepository: Repository<SituacaoEleicao>,

    private readonly dataSource: DataSource,
  ) {}

  async criar(dto: CriarEleicaoDto) {
    this.validarHorarios(dto.horarioAbertura, dto.horarioEncerramento);

    const situacaoAgendada = await this.buscarSituacao('AGENDADA');

    const eleicao = this.eleicaoRepository.create({
      dataEleicao: dto.dataEleicao,
      turno: dto.turno,
      horarioAbertura: dto.horarioAbertura,
      horarioEncerramento: dto.horarioEncerramento,
      situacao: situacaoAgendada,
    });

    const salva = await this.eleicaoRepository.save(eleicao);
    return this.formatarResposta(salva);
  }

  /**
   * Lista as eleições visíveis para o usuário:
   * - CHEFE_SECAO: todas;
   * - ELEITOR: apenas a(s) eleição(ões) em que está inscrito;
   * - CANDIDATO: apenas as eleições em que tem candidatura.
   */
  async listar(usuarioId: string, perfil: string) {
    let eleicoes: Eleicao[];

    if (perfil === 'CHEFE_SECAO') {
      eleicoes = await this.eleicaoRepository.find({
        relations: { situacao: true },
      });
    } else if (perfil === 'ELEITOR') {
      const inscricoes = await this.dataSource
        .getRepository(InscricaoEleitor)
        .find({
          where: { eleitor: { usuario: { id: usuarioId } } },
          relations: { eleicao: { situacao: true } },
        });
      eleicoes = inscricoes.map((inscricao) => inscricao.eleicao);
    } else if (perfil === 'CANDIDATO') {
      const candidaturas = await this.dataSource
        .getRepository(Candidatura)
        .find({
          where: { candidato: { usuario: { id: usuarioId } } },
          relations: { eleicao: { situacao: true } },
        });
      eleicoes = candidaturas.map((candidatura) => candidatura.eleicao);
    } else {
      eleicoes = [];
    }

    return eleicoes
      .sort(
        (a, b) =>
          b.dataEleicao.localeCompare(a.dataEleicao) ||
          b.turno - a.turno ||
          Number(b.id) - Number(a.id),
      )
      .map((eleicao) => this.formatarResposta(eleicao));
  }

  async atualizar(id: string, dto: AtualizarEleicaoDto) {
    const eleicao = await this.buscarEleicao(id);

    if (eleicao.situacao.nome !== 'AGENDADA') {
      throw new ConflictException(
        'Só é possível alterar uma eleição agendada.',
      );
    }

    const alteracoes = Object.entries(dto).filter(
      ([, valor]) => valor !== undefined,
    );

    if (alteracoes.length === 0) {
      throw new BadRequestException('Informe ao menos um campo para alterar.');
    }

    const horarioAbertura = dto.horarioAbertura ?? eleicao.horarioAbertura;
    const horarioEncerramento =
      dto.horarioEncerramento ?? eleicao.horarioEncerramento;

    this.validarHorarios(horarioAbertura, horarioEncerramento);

    eleicao.dataEleicao = dto.dataEleicao ?? eleicao.dataEleicao;
    eleicao.turno = dto.turno ?? eleicao.turno;
    eleicao.horarioAbertura = horarioAbertura;
    eleicao.horarioEncerramento = horarioEncerramento;

    await this.eleicaoRepository.save(eleicao);

    // Relê do banco para devolver os horários normalizados (HH:mm:ss), como no GET.
    return this.formatarResposta(await this.buscarEleicao(eleicao.id));
  }

  async excluir(id: string): Promise<void> {
    const eleicao = await this.buscarEleicao(id);

    if (eleicao.situacao.nome !== 'AGENDADA') {
      throw new ConflictException(
        'Só é possível excluir uma eleição agendada.',
      );
    }

    try {
      await this.eleicaoRepository.delete(eleicao.id);
    } catch (erro) {
      // Violação de chave estrangeira (há inscrições ou candidaturas):
      // 23001 = RESTRICT (usado nas FKs do projeto) e 23503 = NO ACTION.
      if (
        erro instanceof QueryFailedError &&
        ['23001', '23503'].includes(
          (erro.driverError as { code?: string }).code ?? '',
        )
      ) {
        throw new ConflictException(
          'A eleição possui inscrições ou candidaturas. Remova-as antes de excluir.',
        );
      }

      throw erro;
    }
  }

  async abrir(id: string) {
    const eleicao = await this.buscarEleicao(id);

    if (eleicao.situacao.nome !== 'AGENDADA') {
      throw new ConflictException('Só é possível abrir uma eleição agendada.');
    }

    eleicao.situacao = await this.buscarSituacao('ABERTA');

    const salva = await this.eleicaoRepository.save(eleicao);
    return this.formatarResposta(salva);
  }

  async encerrar(id: string) {
    const eleicao = await this.buscarEleicao(id);

    if (eleicao.situacao.nome !== 'ABERTA') {
      throw new ConflictException('Só é possível encerrar uma eleição aberta.');
    }

    eleicao.situacao = await this.buscarSituacao('ENCERRADA');

    const salva = await this.eleicaoRepository.save(eleicao);
    return this.formatarResposta(salva);
  }

  private validarHorarios(abertura: string, encerramento: string): void {
    if (
      this.converterHorario(abertura) >= this.converterHorario(encerramento)
    ) {
      throw new BadRequestException(
        'O horário de abertura deve ser anterior ao de encerramento.',
      );
    }
  }

  private async buscarEleicao(id: string): Promise<Eleicao> {
    if (!/^[1-9]\d*$/.test(id)) {
      throw new BadRequestException('Identificador de eleição inválido.');
    }

    const eleicao = await this.eleicaoRepository.findOne({
      where: { id },
      relations: { situacao: true },
    });

    if (!eleicao) {
      throw new NotFoundException('Eleição não encontrada.');
    }

    return eleicao;
  }

  private async buscarSituacao(nome: string): Promise<SituacaoEleicao> {
    const situacao = await this.situacaoRepository.findOneBy({ nome });

    if (!situacao) {
      throw new InternalServerErrorException(
        `Situação ${nome} não encontrada. Confira a migration de dados iniciais.`,
      );
    }

    return situacao;
  }

  private converterHorario(horario: string): number {
    const [horas, minutos, segundos = '0'] = horario.split(':');

    return Number(horas) * 3600 + Number(minutos) * 60 + Number(segundos);
  }

  private formatarResposta(eleicao: Eleicao) {
    return {
      id: eleicao.id,
      dataEleicao: eleicao.dataEleicao,
      turno: eleicao.turno,
      horarioAbertura: eleicao.horarioAbertura,
      horarioEncerramento: eleicao.horarioEncerramento,
      situacao: eleicao.situacao.nome,
      criadoEm: eleicao.criadoEm,
    };
  }
}
