// src/partido/partido.controller.ts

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

import { PartidoService } from './partido.service';
import { CadastrarPartidoDto } from './dto/cadastrar-partido.dto';
import { AtualizarPartidoDto } from './dto/atualizar-partido.dto';
import { ParseBigIntPipe } from '../../common/pipes/parse-bigint.pipe';
import { PartidoRespostaDto } from './dto/partido-resposta.dto';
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

@ApiTags(TAGS.partidos)
@ApiAutenticado()
@Controller('partidos')
@UseGuards(JwtAuthGuard)
export class PartidoController {
  constructor(private readonly partidoService: PartidoService) {}

  @Get()
  @ApiOperation({
    summary: 'Listar partidos',
    description:
      'Qualquer usuário autenticado pode consultar. A lista vem ordenada pela sigla.',
  })
  @ApiOkResponse({
    description: 'Lista de partidos cadastrados.',
    type: [PartidoRespostaDto],
  })
  listar() {
    return this.partidoService.listar();
  }

  @Post()
  @UseGuards(PerfisGuard)
  @Perfis('CHEFE_SECAO')
  @ApiOperation({
    summary: 'Cadastrar partido',
    description: 'Perfil permitido: **CHEFE_SECAO**.',
  })
  @ApiCreatedResponse({
    description: 'Partido cadastrado.',
    type: PartidoRespostaDto,
  })
  @ApiErroValidacao(
    ['sigla must be longer than or equal to 1 characters'],
    'Nome e sigla são obrigatórios.',
  )
  @ApiPerfisPermitidos(['CHEFE_SECAO'])
  @ApiRespostaErro(
    HttpStatus.CONFLICT,
    'Sigla já cadastrada.',
    'Já existe um partido cadastrado com essa sigla.',
  )
  cadastrar(@Body() dto: CadastrarPartidoDto) {
    return this.partidoService.cadastrar(dto);
  }

  @Patch(':id')
  @UseGuards(PerfisGuard)
  @Perfis('CHEFE_SECAO')
  @ApiOperation({
    summary: 'Alterar partido',
    description:
      'Perfil permitido: **CHEFE_SECAO**. Altera nome e/ou sigla (informe ao menos um). A sigla continua única e em letras maiúsculas.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do partido.',
    schema: { type: 'string', pattern: PADRAO_ID },
    example: '1',
  })
  @ApiOkResponse({ description: 'Partido alterado.', type: PartidoRespostaDto })
  @ApiErroValidacao(
    ['sigla must be shorter than or equal to 15 characters'],
    'Informe nome ou sigla para alterar.',
  )
  @ApiPerfisPermitidos(['CHEFE_SECAO'])
  @ApiRespostaErro(
    HttpStatus.NOT_FOUND,
    'Partido não existe.',
    'Partido não encontrado.',
  )
  @ApiRespostaErro(
    HttpStatus.CONFLICT,
    'Sigla já cadastrada em outro partido.',
    'Já existe um partido cadastrado com essa sigla.',
  )
  atualizar(
    @Param('id', ParseBigIntPipe) id: string,
    @Body() dto: AtualizarPartidoDto,
  ) {
    return this.partidoService.atualizar(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(PerfisGuard)
  @Perfis('CHEFE_SECAO')
  @ApiOperation({
    summary: 'Excluir partido',
    description:
      'Perfil permitido: **CHEFE_SECAO**. Não é possível excluir um partido que já tenha candidaturas.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do partido.',
    schema: { type: 'string', pattern: PADRAO_ID },
    example: '1',
  })
  @ApiNoContentResponse({ description: 'Partido excluído.' })
  @ApiPerfisPermitidos(['CHEFE_SECAO'])
  @ApiRespostaErro(
    HttpStatus.NOT_FOUND,
    'Partido não existe.',
    'Partido não encontrado.',
  )
  @ApiRespostaErro(
    HttpStatus.CONFLICT,
    'O partido está em uso por candidaturas.',
    'O partido possui candidaturas e não pode ser excluído.',
  )
  excluir(@Param('id', ParseBigIntPipe) id: string) {
    return this.partidoService.excluir(id);
  }
}
