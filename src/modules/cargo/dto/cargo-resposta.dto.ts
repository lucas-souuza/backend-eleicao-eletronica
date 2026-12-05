// src/cargo/dto/cargo-resposta.dto.ts
// Formato de resposta do módulo de cargos (usado no Swagger).

import { ApiProperty } from '@nestjs/swagger';

export class CargoRespostaDto {
  @ApiProperty({
    description: 'ID do cargo. Usado no cadastro da candidatura.',
    example: '4',
  })
  id!: string;

  @ApiProperty({ description: 'Nome do cargo.', example: 'Governador' })
  nome!: string;
}
