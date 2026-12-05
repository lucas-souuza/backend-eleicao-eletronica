import {
  obterOrigensPermitidas,
  ORIGENS_PADRAO_DESENVOLVIMENTO,
} from './cors.config';

describe('obterOrigensPermitidas', () => {
  it('usa as origens padrão do Ionic quando CORS_ORIGINS não está definida', () => {
    expect(obterOrigensPermitidas(undefined)).toEqual(
      ORIGENS_PADRAO_DESENVOLVIMENTO,
    );
  });

  it('usa as origens padrão quando a variável está vazia ou só com espaços', () => {
    expect(obterOrigensPermitidas('')).toEqual(ORIGENS_PADRAO_DESENVOLVIMENTO);
    expect(obterOrigensPermitidas('  ,  ')).toEqual(
      ORIGENS_PADRAO_DESENVOLVIMENTO,
    );
  });

  it('inclui as origens do Capacitor/Ionic no padrão', () => {
    expect(ORIGENS_PADRAO_DESENVOLVIMENTO).toEqual(
      expect.arrayContaining([
        'http://localhost',
        'https://localhost',
        'capacitor://localhost',
        'http://localhost:8100',
      ]),
    );
  });

  it('separa por vírgula, remove espaços e ignora itens vazios', () => {
    expect(
      obterOrigensPermitidas(
        ' https://app.exemplo.com , http://localhost:8100,, ',
      ),
    ).toEqual(['https://app.exemplo.com', 'http://localhost:8100']);
  });
});
