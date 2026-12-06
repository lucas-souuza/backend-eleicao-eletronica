import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { AtualizarEleicaoDto } from './atualizar-eleicao.dto';

const erros = async (dados: object) =>
  (await validate(plainToInstance(AtualizarEleicaoDto, dados))).map(
    (erro) => erro.property,
  );

describe('AtualizarEleicaoDto', () => {
  it('aceita um corpo vazio (todos os campos são opcionais)', async () => {
    await expect(erros({})).resolves.toEqual([]);
  });

  it('aceita alteração parcial válida', async () => {
    await expect(
      erros({ turno: 2, horarioEncerramento: '18:30' }),
    ).resolves.toEqual([]);
  });

  it('mantém as regras de validação do cadastro nos campos informados', async () => {
    await expect(erros({ turno: 3 })).resolves.toEqual(['turno']);
    await expect(erros({ horarioAbertura: '25:00' })).resolves.toEqual([
      'horarioAbertura',
    ]);
    await expect(erros({ dataEleicao: 'amanhã' })).resolves.toEqual([
      'dataEleicao',
    ]);
  });
});
