// src/eleicao/dto/atualizar-eleicao.dto.ts

import { PartialType } from '@nestjs/swagger';

import { CriarEleicaoDto } from './criar-eleicao.dto';

/**
 * Alteração de eleição: todos os campos do cadastro, porém opcionais.
 * Só é aceita enquanto a eleição está AGENDADA.
 */
export class AtualizarEleicaoDto extends PartialType(CriarEleicaoDto) {}
