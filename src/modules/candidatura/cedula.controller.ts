// src/candidatura/cedula.controller.ts

import {
  Controller,
  Get,
  HttpStatus,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';

import { CandidaturaService } from './candidatura.service';
import { CedulaRespostaDto } from './dto/cedula-resposta.dto';
import { ParseBigIntPipe } from '../../common/pipes/parse-bigint.pipe';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PerfisGuard } from '../auth/guards/perfis.guard';
import { Perfis } from '../auth/decorators/perfis.decorator';
import { PADRAO_ID, TAGS } from '../../common/swagger/swagger.constantes';
import {
  ApiAutenticado,
  ApiPerfisPermitidos,
  ApiRespostaErro,
} from '../../common/swagger/api-respostas.decorator';

type RequisicaoAutenticada = Request & {
  user: { sub: string; perfil: string };
};

@ApiTags(TAGS.votacao)
@ApiAutenticado()
@Controller('eleicoes')
@UseGuards(JwtAuthGuard, PerfisGuard)
@Perfis('CHEFE_SECAO', 'ELEITOR')
export class CedulaController {
  constructor(private readonly candidaturaService: CandidaturaService) {}

  @Get(':eleicaoId/candidaturas')
  @ApiOperation({
    summary: 'Consultar a cédula da eleição',
    description:
      'Perfis permitidos: **CHEFE_SECAO** e **ELEITOR**.\n\n' +
      'Devolve os cargos da eleição com seus candidatos, ordenados pelo número eleitoral. ' +
      'É a lista que o app mostra na hora de votar: o `candidaturaId` escolhido é enviado em **POST /votos**.\n\n' +
      '- O **ELEITOR** precisa estar inscrito na eleição e recebe `jaVotou` em cada cargo.\n' +
      '- **Não há contagem de votos** nesta rota (use a rota de resultados).',
  })
  @ApiParam({
    name: 'eleicaoId',
    description: 'ID da eleição.',
    schema: { type: 'string', pattern: PADRAO_ID },
    example: '1',
  })
  @ApiOkResponse({
    description: 'Cédula da eleição, agrupada por cargo.',
    type: CedulaRespostaDto,
  })
  @ApiRespostaErro(
    HttpStatus.BAD_REQUEST,
    'ID da eleição inválido (deve ser um inteiro positivo).',
    'Identificador inválido.',
  )
  @ApiPerfisPermitidos(
    ['CHEFE_SECAO', 'ELEITOR'],
    'Usuário não é um eleitor.',
    'Eleitor não está inscrito nesta eleição.',
  )
  @ApiRespostaErro(
    HttpStatus.NOT_FOUND,
    'Eleição não existe.',
    'Eleição não encontrada.',
  )
  consultar(
    @Param('eleicaoId', ParseBigIntPipe) eleicaoId: string,
    @Req() requisicao: RequisicaoAutenticada,
  ) {
    return this.candidaturaService.cedula(
      eleicaoId,
      requisicao.user.sub,
      requisicao.user.perfil,
    );
  }
}
