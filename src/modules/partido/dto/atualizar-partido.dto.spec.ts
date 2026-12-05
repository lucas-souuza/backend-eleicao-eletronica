import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { AtualizarPartidoDto } from './atualizar-partido.dto';

const erros = async (dados: object) =>
  (await validate(plainToInstance(AtualizarPartidoDto, dados))).map(
    (erro) => erro.property,
  );

describe('AtualizarPartidoDto', () => {
  it('aceita alterar só o nome ou só a sigla', async () => {
    await expect(erros({ nome: 'Novo nome' })).resolves.toEqual([]);
    await expect(erros({ sigla: 'NOV' })).resolves.toEqual([]);
  });

  it('mantém os limites do cadastro (sigla de até 15 caracteres)', async () => {
    await expect(erros({ sigla: 'A'.repeat(16) })).resolves.toEqual(['sigla']);
  });
});
