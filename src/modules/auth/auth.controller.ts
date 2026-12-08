// src/autenticacao/autenticacao.controller.ts

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';

import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { CadastrarEleitorDto } from '../eleitor/dto/cadastrar-eleitor.dto';
import { EleitorRespostaDto } from '../eleitor/dto/eleitor-resposta.dto';
import {
  LoginRespostaDto,
  UsuarioAtualRespostaDto,
} from './dto/auth-resposta.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { TAGS } from '../../common/swagger/swagger.constantes';
import {
  ApiAutenticado,
  ApiErroValidacao,
  ApiRespostaErro,
} from '../../common/swagger/api-respostas.decorator';

type RequisicaoAutenticada = Request & {
  user: {
    sub: string;
    perfil: string;
  };
};

@ApiTags(TAGS.autenticacao)
@Controller('auth')
export class AuthController {
  constructor(private readonly autenticacaoService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Fazer login',
    description:
      'Rota pública. Valida e-mail e senha e devolve um token JWT com o ID e o perfil do usuário (CHEFE_SECAO, ELEITOR ou CANDIDATO), o perfil e a validade do token em segundos.',
  })
  @ApiOkResponse({
    description: 'Login realizado. Use o access_token no botão Authorize.',
    type: LoginRespostaDto,
  })
  @ApiErroValidacao([
    'email must be an email',
    'senha must be longer than or equal to 8 characters',
  ])
  @ApiRespostaErro(
    HttpStatus.UNAUTHORIZED,
    'E-mail ou senha incorretos.',
    'E-mail ou senha inválidos.',
  )
  entrar(@Body() dto: LoginDto) {
    return this.autenticacaoService.login(dto);
  }

  @Post('cadastro')
  @ApiOperation({
    summary: 'Criar conta de eleitor',
    description:
      'Rota pública. Cria uma conta com o perfil ELEITOR e seu cadastro de eleitor. O perfil não pode ser escolhido na requisição. O ID retornado pode ser usado pelo chefe de seção em POST /inscricoes-eleitor para inscrever a pessoa em uma eleição agendada.',
  })
  @ApiCreatedResponse({
    description: 'Conta e cadastro de eleitor criados.',
    type: EleitorRespostaDto,
  })
  @ApiErroValidacao(
    'CPF deve conter 11 números.',
    'Título eleitoral deve conter 12 números.',
  )
  @ApiRespostaErro(
    HttpStatus.CONFLICT,
    'E-mail, CPF ou título eleitoral já cadastrado.',
    'Já existe um usuário com esse e-mail, CPF ou título eleitoral.',
  )
  cadastrar(@Body() dto: CadastrarEleitorDto) {
    return this.autenticacaoService.cadastrarEleitor(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Consultar o usuário autenticado',
    description:
      'Devolve o ID, o perfil, o e-mail e o nome do usuário do token (o nome vem do cadastro de eleitor ou candidato; para o chefe de seção é null).',
  })
  @ApiAutenticado()
  @ApiOkResponse({
    description: 'Dados do usuário do token.',
    type: UsuarioAtualRespostaDto,
  })
  usuarioAtual(@Req() requisicao: RequisicaoAutenticada) {
    return this.autenticacaoService.usuarioAtual(
      requisicao.user.sub,
      requisicao.user.perfil,
    );
  }
}
