// src/candidatura/dto/cedula-resposta.dto.ts
// Formato de resposta da cédula de votação (usado no Swagger).

import { ApiProperty } from '@nestjs/swagger';

import { SITUACOES_ELEICAO } from '../../../common/swagger/swagger.constantes';

export class CedulaCandidaturaDto {
  @ApiProperty({
    description: 'ID da candidatura. É o valor enviado em POST /votos.',
    example: '10',
  })
  candidaturaId!: string;

  @ApiProperty({ description: 'ID do candidato.', example: '1' })
  candidatoId!: string;

  @ApiProperty({ description: 'Nome do candidato.', example: 'Maria Oliveira' })
  candidatoNome!: string;

  @ApiProperty({ description: 'ID do partido.', example: '1' })
  partidoId!: string;

  @ApiProperty({ description: 'Sigla do partido.', example: 'PUNI' })
  partidoSigla!: string;

  @ApiProperty({
    description: 'Nome do partido.',
    example: 'Partido da Universidade',
  })
  partidoNome!: string;

  @ApiProperty({ description: 'Número do candidato na urna.', example: '45' })
  numeroEleitoral!: string;
}

export class CedulaCargoDto {
  @ApiProperty({ description: 'ID do cargo.', example: '4' })
  cargoId!: string;

  @ApiProperty({ description: 'Nome do cargo.', example: 'Governador' })
  cargoNome!: string;

  @ApiProperty({
    description:
      'Para o ELEITOR: true se ele já votou neste cargo (o app deve bloquear um novo voto). Para o chefe de seção é sempre false.',
    example: false,
  })
  jaVotou!: boolean;

  @ApiProperty({
    description: 'Candidaturas do cargo, ordenadas pelo número eleitoral.',
    type: [CedulaCandidaturaDto],
  })
  candidaturas!: CedulaCandidaturaDto[];
}

export class CedulaRespostaDto {
  @ApiProperty({ description: 'ID da eleição.', example: '1' })
  eleicaoId!: string;

  @ApiProperty({
    description: 'Situação da eleição. Só é possível votar com ela ABERTA.',
    enum: SITUACOES_ELEICAO,
    example: 'ABERTA',
  })
  situacao!: string;

  @ApiProperty({
    description: 'Cargos em disputa, ordenados pelo nome.',
    type: [CedulaCargoDto],
  })
  cargos!: CedulaCargoDto[];
}
