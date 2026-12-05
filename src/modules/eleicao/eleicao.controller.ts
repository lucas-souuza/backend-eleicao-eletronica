// src/eleicao/eleicao.controller.ts

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';

import { EleicaoService } from './eleicao.service';
import { CriarEleicaoDto } from './dto/criar-eleicao.dto';
import { AtualizarEleicaoDto } from './dto/atualizar-eleicao.dto';
import { EleicaoRespostaDto } from './dto/eleicao-resposta.dto';
import { ParseBigIntPipe } from '../../common/pipes/parse-bigint.pipe';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PerfisGuard } from '../auth/guards/perfis.guard';
import { Perfis } from '../auth/decorators/perfis.decorator';
import { PADRAO_ID, TAGS } from '../../common/swagger/swagger.constantes';
import {
  ApiAutenticado,
  ApiErroValidacao,
  ApiPerfisPermitidos,
  ApiRespostaErro,
} from '../../common/swagger/api-respostas.decorator';

type RequisicaoAutenticada = Request & {
  user: { sub: string; perfil: string };
};

const SOMENTE_CHEFE = ApiPerfisPermitidos(['CHEFE_SECAO']);

const PARAM_ID_ELEICAO = ApiParam({
  name: 'id',
  description: 'ID da eleição.',
  schema: { type: 'string', pattern: PADRAO_ID },
  example: '1',
});

const ERRO_ID_INVALIDO = ApiRespostaErro(
  HttpStatus.BAD_REQUEST,
  'ID da eleição inválido (deve ser um inteiro positivo).',
  'Identificador inválido.',
);

const ERRO_NAO_ENCONTRADA = ApiRespostaErro(
  HttpStatus.NOT_FOUND,
  'Eleição não existe.',
  'Eleição não encontrada.',
);

@ApiTags(TAGS.eleicoes)
@ApiAutenticado()
@Controller('eleicoes')
@UseGuards(JwtAuthGuard, PerfisGuard)
@Perfis('CHEFE_SECAO')
export class EleicaoController {
  constructor(private readonly eleicaoService: EleicaoService) {}

  @Get()
  @Perfis('CHEFE_SECAO', 'ELEITOR', 'CANDIDATO')
  @ApiPerfisPermitidos(['CHEFE_SECAO', 'ELEITOR', 'CANDIDATO'])
  @ApiOperation({
    summary: 'Listar eleições',
    description:
      'Perfis permitidos: **CHEFE_SECAO**, **ELEITOR** e **CANDIDATO**.\n\n' +
      '- **CHEFE_SECAO** vê todas as eleições.\n' +
      '- **ELEITOR** vê apenas a eleição em que está inscrito.\n' +
      '- **CANDIDATO** vê apenas as eleições em que tem candidatura.\n\n' +
      'Ordenadas da mais recente para a mais antiga (data e turno).',
  })
  @ApiOkResponse({
    description: 'Eleições visíveis para o usuário autenticado.',
    type: [EleicaoRespostaDto],
  })
  listar(@Req() requisicao: RequisicaoAutenticada) {
    return this.eleicaoService.listar(
      requisicao.user.sub,
      requisicao.user.perfil,
    );
  }

  @Post()
  @SOMENTE_CHEFE
  @ApiOperation({
    summary: 'Cadastrar eleição',
    description:
      'Perfil permitido: **CHEFE_SECAO**. A eleição é criada com a situação **AGENDADA**.',
  })
  @ApiCreatedResponse({
    description: 'Eleição cadastrada com situação AGENDADA.',
    type: EleicaoRespostaDto,
  })
  @ApiErroValidacao(
    ['turno must not be greater than 2'],
    'O horário de abertura deve ser anterior ao de encerramento.',
  )
  criar(@Body() dto: CriarEleicaoDto) {
    return this.eleicaoService.criar(dto);
  }

  @Patch(':id')
  @SOMENTE_CHEFE
  @ApiOperation({
    summary: 'Alterar eleição',
    description:
      'Perfil permitido: **CHEFE_SECAO**. Altera data, turno e/ou horários. Todos os campos são opcionais, mas é preciso informar ao menos um. Só é possível enquanto a eleição está **AGENDADA**.',
  })
  @PARAM_ID_ELEICAO
  @ApiOkResponse({
    description: 'Eleição alterada.',
    type: EleicaoRespostaDto,
  })
  @ApiErroValidacao(
    ['turno must not be greater than 2'],
    'Informe ao menos um campo para alterar.',
    'O horário de abertura deve ser anterior ao de encerramento.',
  )
  @ERRO_NAO_ENCONTRADA
  @ApiRespostaErro(
    HttpStatus.CONFLICT,
    'A eleição não está AGENDADA.',
    'Só é possível alterar uma eleição agendada.',
  )
  atualizar(
    @Param('id', ParseBigIntPipe) id: string,
    @Body() dto: AtualizarEleicaoDto,
  ) {
    return this.eleicaoService.atualizar(id, dto);
  }

  @Delete(':id')
  @SOMENTE_CHEFE
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Excluir eleição',
    description:
      'Perfil permitido: **CHEFE_SECAO**. Só é possível excluir eleições **AGENDADAS** que ainda não tenham inscrições nem candidaturas.',
  })
  @PARAM_ID_ELEICAO
  @ApiNoContentResponse({ description: 'Eleição excluída.' })
  @ERRO_ID_INVALIDO
  @ERRO_NAO_ENCONTRADA
  @ApiRespostaErro(
    HttpStatus.CONFLICT,
    'A eleição não está AGENDADA ou possui inscrições/candidaturas.',
    'Só é possível excluir uma eleição agendada.',
    'A eleição possui inscrições ou candidaturas. Remova-as antes de excluir.',
  )
  excluir(@Param('id', ParseBigIntPipe) id: string) {
    return this.eleicaoService.excluir(id);
  }

  @Patch(':id/abrir')
  @SOMENTE_CHEFE
  @ApiOperation({
    summary: 'Abrir a votação',
    description:
      'Perfil permitido: **CHEFE_SECAO**. Muda a situação de **AGENDADA** para **ABERTA**. A partir daí os eleitores podem votar.',
  })
  @PARAM_ID_ELEICAO
  @ApiOkResponse({
    description: 'Votação aberta.',
    type: EleicaoRespostaDto,
  })
  @ERRO_ID_INVALIDO
  @ERRO_NAO_ENCONTRADA
  @ApiRespostaErro(
    HttpStatus.CONFLICT,
    'A eleição não está AGENDADA.',
    'Só é possível abrir uma eleição agendada.',
  )
  abrir(@Param('id', ParseBigIntPipe) id: string) {
    return this.eleicaoService.abrir(id);
  }

  @Patch(':id/encerrar')
  @SOMENTE_CHEFE
  @ApiOperation({
    summary: 'Encerrar a votação',
    description:
      'Perfil permitido: **CHEFE_SECAO**. Muda a situação de **ABERTA** para **ENCERRADA**. Nenhum voto novo é aceito depois disso e o resultado final fica disponível.',
  })
  @PARAM_ID_ELEICAO
  @ApiOkResponse({
    description: 'Votação encerrada.',
    type: EleicaoRespostaDto,
  })
  @ERRO_ID_INVALIDO
  @ERRO_NAO_ENCONTRADA
  @ApiRespostaErro(
    HttpStatus.CONFLICT,
    'A eleição não está ABERTA.',
    'Só é possível encerrar uma eleição aberta.',
  )
  encerrar(@Param('id', ParseBigIntPipe) id: string) {
    return this.eleicaoService.encerrar(id);
  }
}
