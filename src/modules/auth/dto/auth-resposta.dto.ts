// src/auth/dto/auth-resposta.dto.ts
// Formatos de resposta do módulo de autenticação (usados no Swagger).

import { ApiProperty } from '@nestjs/swagger';

import { PERFIS_USUARIO } from '../../../common/swagger/swagger.constantes';

export class LoginRespostaDto {
  @ApiProperty({
    description:
      'Token JWT. Envie no cabeçalho Authorization: Bearer <token>. A validade é configurada em JWT_EXPIRES_IN (padrão: 60 minutos).',
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwicGVyZmlsIjoiQ0hFRkVfU0VDQU8ifQ.assinatura',
  })
  access_token!: string;

  @ApiProperty({ description: 'Tipo do token.', example: 'Bearer' })
  token_type!: string;

  @ApiProperty({
    description: 'Perfil do usuário que acabou de entrar.',
    enum: PERFIS_USUARIO,
    example: 'CHEFE_SECAO',
  })
  perfil!: string;

  @ApiProperty({
    description: 'Validade do token, em segundos.',
    example: 3600,
  })
  expires_in!: number;
}

export class UsuarioAtualRespostaDto {
  @ApiProperty({
    description: 'ID do usuário autenticado (tabela usuarios).',
    example: '1',
  })
  usuarioId!: string;

  @ApiProperty({
    description: 'Perfil do usuário autenticado.',
    enum: PERFIS_USUARIO,
    example: 'CHEFE_SECAO',
  })
  perfil!: string;

  @ApiProperty({
    description: 'E-mail de login do usuário autenticado.',
    example: 'maria.oliveira@eleicao.com',
  })
  email!: string;

  @ApiProperty({
    description:
      'Nome do eleitor ou do candidato. É null para o chefe de seção.',
    example: 'Maria Oliveira',
    nullable: true,
    type: String,
  })
  nome!: string | null;
}
