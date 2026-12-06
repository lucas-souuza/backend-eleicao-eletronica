// src/partido/dto/atualizar-partido.dto.ts

import { PartialType } from '@nestjs/swagger';

import { CadastrarPartidoDto } from './cadastrar-partido.dto';

/** Alteração de partido: nome e/ou sigla (ao menos um). */
export class AtualizarPartidoDto extends PartialType(CadastrarPartidoDto) {}
