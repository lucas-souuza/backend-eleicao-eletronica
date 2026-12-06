// src/cargo/cargo.controller.ts

import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CargoService } from './cargo.service';
import { CargoRespostaDto } from './dto/cargo-resposta.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TAGS } from '../../common/swagger/swagger.constantes';
import { ApiAutenticado } from '../../common/swagger/api-respostas.decorator';

@ApiTags(TAGS.cargos)
@ApiAutenticado()
@Controller('cargos')
@UseGuards(JwtAuthGuard)
export class CargoController {
  constructor(private readonly cargoService: CargoService) {}

  @Get()
  @ApiOperation({
    summary: 'Listar cargos',
    description:
      'Qualquer usuário autenticado pode consultar. A lista vem ordenada pelo nome do cargo.',
  })
  @ApiOkResponse({
    description: 'Cargos disponíveis para candidatura.',
    type: [CargoRespostaDto],
  })
  listar() {
    return this.cargoService.listar();
  }
}
